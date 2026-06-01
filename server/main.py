import hashlib
import hmac
import json
import os
import secrets
import sqlite3
from datetime import date
from pathlib import Path
from typing import Any, Optional
from urllib.parse import quote

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.responses import FileResponse, JSONResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, field_validator


BASE_DIR = Path(__file__).resolve().parent
DB_PATH = Path(os.getenv("CHILDREN_DB_PATH") or BASE_DIR / "children.db")
DEFAULT_TEST_SITE_DIR = BASE_DIR / "testing"
if not DEFAULT_TEST_SITE_DIR.exists():
    DEFAULT_TEST_SITE_DIR = BASE_DIR.parent.parent / "children-test-site"
TEST_SITE_DIR = Path(os.getenv("CHILDREN_TEST_SITE_DIR") or DEFAULT_TEST_SITE_DIR)
OLD_TEST_NAME = "Павлова, Л.Г. Руденко. ЭКСПРЕСС-ДИАГНОСТИКА. В ДЕТСКОМ САДУ. (для детей 6-7 лет)"
TEST_NAME = "Н.Н. Павлова, Л.Г. Руденко. ЭКСПРЕСС-ДИАГНОСТИКА. В ДЕТСКОМ САДУ."
TEST_METHOD_AGE = "для детей 6-7 лет"
AUTH_COOKIE_NAME = "galaktika_auth"
PRIVACY_COOKIE_NAME = "galaktika_privacy_accepted"
AUTH_USERNAME = os.getenv("GALAKTIKA_AUTH_USERNAME", "галактика")
AUTH_PASSWORD = os.getenv("GALAKTIKA_AUTH_PASSWORD", "515")
AUTH_SECRET = os.getenv("GALAKTIKA_AUTH_SECRET", f"{AUTH_USERNAME}:{AUTH_PASSWORD}:{DB_PATH}")
AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 30
PUBLIC_PATHS = {"/login", "/privacy.html", "/api/login", "/api/logout"}
PUBLIC_STATIC_PATHS = {"/static/login.css", "/static/login.js"}
CHILD_CATEGORIES = {
    "норма": "Норма",
    "овз": "ОВЗ",
    "наблюдение": "Наблюдение",
}
GROUP_RANKS = {
    1: "Младшая",
    2: "Средняя",
    3: "Старшая",
    4: "Подготовительная",
}
GRADUATED_GROUP_NAME = "Выпустился"
GROUP_NAME_TO_RANK = {name: rank for rank, name in GROUP_RANKS.items()}
MAX_GROUP_RANK = max(GROUP_RANKS)


app = FastAPI(title="Детский сад Галактика - психологическая диагностика детей")


def auth_cookie_value() -> str:
    signature = hmac.new(AUTH_SECRET.encode("utf-8"), b"authenticated", hashlib.sha256).hexdigest()
    return f"v1.{signature}"


def compare_text(actual: str, expected: str, *, casefold: bool = False) -> bool:
    if casefold:
        actual = actual.casefold()
        expected = expected.casefold()
    return secrets.compare_digest(actual.encode("utf-8"), expected.encode("utf-8"))


def is_authenticated_request(request: Request) -> bool:
    token = request.cookies.get(AUTH_COOKIE_NAME) or ""
    return secrets.compare_digest(token, auth_cookie_value())


def is_public_path(path: str) -> bool:
    return path in PUBLIC_PATHS or path in PUBLIC_STATIC_PATHS


def login_url_for(request: Request) -> str:
    next_url = request.url.path
    if request.url.query:
        next_url = f"{next_url}?{request.url.query}"
    return f"/login?next={quote(next_url, safe='')}"


def add_no_store_headers(response: Response) -> Response:
    response.headers["Cache-Control"] = "no-store, max-age=0"
    response.headers["Pragma"] = "no-cache"
    response.headers["Expires"] = "0"
    return response


@app.middleware("http")
async def require_auth_and_prevent_stale_browser_cache(request: Request, call_next):
    path = request.url.path
    if request.method == "OPTIONS" or is_public_path(path) or is_authenticated_request(request):
        response = await call_next(request)
        return add_no_store_headers(response)

    if path.startswith("/api/"):
        return add_no_store_headers(JSONResponse({"detail": "Требуется авторизация"}, status_code=401))

    return add_no_store_headers(RedirectResponse(url=login_url_for(request), status_code=302))


app.mount("/static", StaticFiles(directory=BASE_DIR / "static"), name="static")
if TEST_SITE_DIR.exists():
    app.mount("/testing", StaticFiles(directory=TEST_SITE_DIR, html=True), name="testing")


class GroupCreate(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    rank: int = Field(ge=1, le=MAX_GROUP_RANK)

    @field_validator("name", mode="before")
    @classmethod
    def strip_name(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value


class LoginRequest(BaseModel):
    username: str = Field(default="", max_length=120)
    password: str = Field(default="", max_length=200)
    responsible_name: str = Field(default="", max_length=200)
    responsible_position: str = Field(default="", max_length=200)
    written_consent_confirmed: bool = False
    privacy_accepted: bool = False

    @field_validator("username", "password", "responsible_name", "responsible_position", mode="before")
    @classmethod
    def strip_login_text(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value


class Group(GroupCreate):
    id: int
    rank_name: str
    is_graduated: bool
    last_promoted_year: int
    created_at: str


class ChildGroupAction(BaseModel):
    target_group_id: Optional[int] = Field(default=None, gt=0)
    mark_graduated: bool = False
    graduation_year: Optional[int] = Field(default=None, ge=2000, le=2100)


class GroupDeleteChildAction(ChildGroupAction):
    child_id: int = Field(gt=0)


class GroupDeleteRequest(BaseModel):
    child_actions: list[GroupDeleteChildAction] = Field(default_factory=list)


class ChildCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=200)
    birth_date: date
    group_id: int = Field(gt=0)
    category: str = Field(min_length=1, max_length=200)
    graduation_year: Optional[int] = Field(default=None, ge=2000, le=2100)

    @field_validator("full_name", "category", mode="before")
    @classmethod
    def strip_text(cls, value):
        if value is None:
            return ""
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("category")
    @classmethod
    def category_is_known(cls, value: str):
        normalized = value.casefold()
        if normalized not in CHILD_CATEGORIES:
            raise ValueError("Выберите категорию: Норма, ОВЗ или Наблюдение")
        return CHILD_CATEGORIES[normalized]

    @field_validator("birth_date")
    @classmethod
    def birth_date_not_in_future(cls, value: date):
        if value > date.today():
            raise ValueError("Дата рождения не может быть в будущем")
        return value


class Child(BaseModel):
    id: int
    full_name: str
    birth_date: date
    group_id: Optional[int]
    group_name: str
    group_rank: int
    group_rank_name: str
    category: str
    graduation_year: Optional[int]
    age_years: int
    created_at: str


class TestResultCreate(BaseModel):
    child_id: int = Field(gt=0)
    test_date: date
    total_score: int = Field(ge=0, le=24)
    overall_level: str = Field(min_length=1, max_length=160)
    high_percent: int = Field(ge=0, le=100)
    medium_percent: int = Field(ge=0, le=100)
    low_percent: int = Field(ge=0, le=100)
    answers: list[dict[str, Any]] = Field(min_length=13)
    conclusion_text: str = Field(default="", max_length=12000)
    test_name: str = Field(default=TEST_NAME, max_length=240)
    method_age: str = Field(default=TEST_METHOD_AGE, max_length=80)


class TestResult(BaseModel):
    id: int
    child_id: int
    child_name: str
    child_age: int
    test_date: date
    total_score: int
    overall_level: str
    high_percent: int
    medium_percent: int
    low_percent: int
    answers: list[dict[str, Any]]
    conclusion_text: str
    test_name: str
    method_age: str
    created_at: str


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def has_column(conn: sqlite3.Connection, table_name: str, column_name: str) -> bool:
    rows = conn.execute(f"PRAGMA table_info({table_name})").fetchall()
    return any(row[1] == column_name for row in rows)


def current_promotion_year(today: Optional[date] = None) -> int:
    today = today or date.today()
    if (today.month, today.day) >= (9, 1):
        return today.year
    return today.year - 1


def current_graduation_year(today: Optional[date] = None) -> int:
    today = today or date.today()
    return today.year


def calculate_age_years(birth_date: date, today: Optional[date] = None) -> int:
    today = today or date.today()
    years = today.year - birth_date.year
    if (today.month, today.day) < (birth_date.month, birth_date.day):
        years -= 1
    return years


def rank_name(rank: int) -> str:
    return GROUP_RANKS.get(rank, "Не указано")


def is_graduated_group_row(row: sqlite3.Row) -> bool:
    return row["name"].casefold() == GRADUATED_GROUP_NAME.casefold()


def ensure_graduated_group(conn: sqlite3.Connection) -> int:
    row = conn.execute(
        "SELECT id, name, rank, last_promoted_year, created_at FROM groups WHERE name = ?",
        (GRADUATED_GROUP_NAME,),
    ).fetchone()
    if row:
        conn.execute(
            "UPDATE groups SET rank = ?, last_promoted_year = ? WHERE id = ?",
            (MAX_GROUP_RANK, current_promotion_year(), row["id"]),
        )
        return row["id"]

    cursor = conn.execute(
        """
        INSERT INTO groups (name, rank, last_promoted_year)
        VALUES (?, ?, ?)
        """,
        (GRADUATED_GROUP_NAME, MAX_GROUP_RANK, current_promotion_year()),
    )
    return cursor.lastrowid


def get_group_row(conn: sqlite3.Connection, group_id: int):
    return conn.execute(
        """
        SELECT id, name, rank, last_promoted_year, created_at
        FROM groups
        WHERE id = ?
        """,
        (group_id,),
    ).fetchone()


def get_child_row(conn: sqlite3.Connection, child_id: int):
    return conn.execute(
        """
        SELECT
            c.id,
            c.full_name,
            c.birth_date,
            c.group_id,
            COALESCE(g.name, c.group_name) AS group_name,
            COALESCE(g.rank, 0) AS group_rank,
            c.category,
            c.graduation_year,
            c.created_at
        FROM children c
        LEFT JOIN groups g ON g.id = c.group_id
        WHERE c.id = ?
        """,
        (child_id,),
    ).fetchone()


def transfer_child_to_group(
    conn: sqlite3.Connection,
    child_id: int,
    target_group_id: int,
    graduation_year: Optional[int] = None,
):
    target_group = get_group_row(conn, target_group_id)
    if target_group is None:
        raise HTTPException(status_code=404, detail="Новая группа не найдена")

    if is_graduated_group_row(target_group):
        mark_child_graduated(conn, child_id, graduation_year)
        return

    cursor = conn.execute(
        """
        UPDATE children
        SET group_id = ?,
            group_name = ?,
            category = CASE WHEN category = 'выпустился' THEN '' ELSE category END,
            graduation_year = NULL
        WHERE id = ?
        """,
        (target_group_id, target_group["name"], child_id),
    )
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Ребенок не найден")


def mark_child_graduated(conn: sqlite3.Connection, child_id: int, graduation_year: Optional[int] = None):
    graduated_group_id = ensure_graduated_group(conn)
    cursor = conn.execute(
        """
        UPDATE children
        SET group_id = ?, group_name = ?, graduation_year = ?
        WHERE id = ?
        """,
        (graduated_group_id, GRADUATED_GROUP_NAME, graduation_year or current_graduation_year(), child_id),
    )
    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Ребенок не найден")


def apply_child_group_action(conn: sqlite3.Connection, child_id: int, action: ChildGroupAction):
    if action.mark_graduated and action.target_group_id:
        raise HTTPException(status_code=400, detail="Выберите перевод в группу или выпуск, не оба действия")

    if action.mark_graduated:
        mark_child_graduated(conn, child_id, action.graduation_year)
        return

    if action.target_group_id:
        transfer_child_to_group(conn, child_id, action.target_group_id, action.graduation_year)
        return

    raise HTTPException(status_code=400, detail="Выберите новую группу или “Выпустился”")


def get_or_create_group(conn: sqlite3.Connection, name: str, rank: int) -> int:
    existing = conn.execute(
        "SELECT id FROM groups WHERE name = ? COLLATE NOCASE",
        (name,),
    ).fetchone()
    if existing:
        return existing["id"]

    cursor = conn.execute(
        """
        INSERT INTO groups (name, rank, last_promoted_year)
        VALUES (?, ?, ?)
        """,
        (name, rank, current_promotion_year()),
    )
    return cursor.lastrowid


def ensure_group_promotions(conn: sqlite3.Connection):
    graduated_group_id = ensure_graduated_group(conn)
    target_year = current_promotion_year()
    rows = conn.execute("SELECT id, rank, last_promoted_year FROM groups").fetchall()

    for row in rows:
        if row["id"] == graduated_group_id:
            continue

        last_promoted_year = row["last_promoted_year"]
        if last_promoted_year is None or last_promoted_year >= target_year:
            continue

        years_to_promote = target_year - last_promoted_year
        new_rank = min(MAX_GROUP_RANK, row["rank"] + years_to_promote)
        conn.execute(
            """
            UPDATE groups
            SET rank = ?, last_promoted_year = ?
            WHERE id = ?
            """,
            (new_rank, target_year, row["id"]),
        )


def migrate_db(conn: sqlite3.Connection):
    graduated_group_id = ensure_graduated_group(conn)

    if not has_column(conn, "children", "group_id"):
        conn.execute("ALTER TABLE children ADD COLUMN group_id INTEGER")
    if not has_column(conn, "children", "graduation_year"):
        conn.execute("ALTER TABLE children ADD COLUMN graduation_year INTEGER")

    legacy_rows = conn.execute(
        """
        SELECT DISTINCT COALESCE(group_name, '') AS legacy_name
        FROM children
        WHERE group_id IS NULL OR group_id = 0
        """
    ).fetchall()

    for row in legacy_rows:
        legacy_name = row["legacy_name"]
        group_name = legacy_name.strip() or "Без группы"
        group_rank = GROUP_NAME_TO_RANK.get(group_name, 1)
        group_id = get_or_create_group(conn, group_name, group_rank)
        conn.execute(
            """
            UPDATE children
            SET group_id = ?, group_name = ?
            WHERE (group_id IS NULL OR group_id = 0)
              AND COALESCE(group_name, '') = ?
            """,
            (group_id, group_name, legacy_name),
        )

    conn.execute(
        """
        UPDATE children
        SET group_id = ?,
            group_name = ?,
            category = CASE WHEN category = 'выпустился' THEN '' ELSE category END,
            graduation_year = COALESCE(graduation_year, ?)
        WHERE group_name = ? OR category = 'выпустился'
        """,
        (graduated_group_id, GRADUATED_GROUP_NAME, current_graduation_year(), GRADUATED_GROUP_NAME),
    )


def migrate_test_results(conn: sqlite3.Connection):
    if not has_column(conn, "test_results", "method_age"):
        conn.execute(
            "ALTER TABLE test_results ADD COLUMN method_age TEXT NOT NULL DEFAULT 'для детей 6-7 лет'"
        )

    conn.execute(
        "UPDATE test_results SET test_name = ? WHERE test_name = ?",
        (TEST_NAME, OLD_TEST_NAME),
    )


def init_db():
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS groups (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL UNIQUE COLLATE NOCASE,
                rank INTEGER NOT NULL CHECK (rank BETWEEN 1 AND 4),
                last_promoted_year INTEGER NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS children (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                birth_date TEXT NOT NULL,
                group_id INTEGER,
                group_name TEXT NOT NULL DEFAULT '',
                category TEXT NOT NULL DEFAULT '',
                graduation_year INTEGER,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (group_id) REFERENCES groups(id)
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS test_results (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                child_id INTEGER NOT NULL,
                child_name TEXT NOT NULL,
                child_age INTEGER NOT NULL,
                test_name TEXT NOT NULL,
                method_age TEXT NOT NULL DEFAULT 'для детей 6-7 лет',
                test_date TEXT NOT NULL,
                total_score INTEGER NOT NULL,
                overall_level TEXT NOT NULL,
                high_percent INTEGER NOT NULL,
                medium_percent INTEGER NOT NULL,
                low_percent INTEGER NOT NULL,
                answers_json TEXT NOT NULL,
                conclusion_text TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
            )
            """
        )
        migrate_test_results(conn)
        migrate_db(conn)
        ensure_group_promotions(conn)


def row_to_group(row: sqlite3.Row) -> Group:
    return Group(
        id=row["id"],
        name=row["name"],
        rank=row["rank"],
        rank_name=rank_name(row["rank"]),
        is_graduated=is_graduated_group_row(row),
        last_promoted_year=row["last_promoted_year"],
        created_at=row["created_at"],
    )


def row_to_child(row: sqlite3.Row) -> Child:
    birth_date = date.fromisoformat(row["birth_date"])
    group_rank = row["group_rank"] if row["group_rank"] is not None else GROUP_NAME_TO_RANK.get(row["group_name"], 0)
    return Child(
        id=row["id"],
        full_name=row["full_name"],
        birth_date=birth_date,
        group_id=row["group_id"],
        group_name=row["group_name"],
        group_rank=group_rank,
        group_rank_name=rank_name(group_rank),
        category=row["category"],
        graduation_year=row["graduation_year"],
        age_years=calculate_age_years(birth_date),
        created_at=row["created_at"],
    )


def row_to_test_result(row: sqlite3.Row) -> TestResult:
    return TestResult(
        id=row["id"],
        child_id=row["child_id"],
        child_name=row["child_name"],
        child_age=row["child_age"],
        test_date=date.fromisoformat(row["test_date"]),
        total_score=row["total_score"],
        overall_level=row["overall_level"],
        high_percent=row["high_percent"],
        medium_percent=row["medium_percent"],
        low_percent=row["low_percent"],
        answers=json.loads(row["answers_json"]),
        conclusion_text=row["conclusion_text"],
        test_name=row["test_name"],
        method_age=row["method_age"],
        created_at=row["created_at"],
    )


@app.on_event("startup")
def on_startup():
    init_db()


@app.get("/")
def index():
    return FileResponse(BASE_DIR / "static" / "index.html")


@app.get("/login")
def login_page():
    return FileResponse(BASE_DIR / "static" / "login.html")


@app.get("/privacy.html")
def privacy_page():
    return FileResponse(BASE_DIR / "privacy.html")


@app.post("/api/login")
def login(request: LoginRequest, response: Response):
    if not compare_text(request.username, AUTH_USERNAME, casefold=True) or not compare_text(request.password, AUTH_PASSWORD):
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")
    if not request.responsible_name:
        raise HTTPException(status_code=400, detail="Введите ФИО ответственного лица")
    if not request.responsible_position:
        raise HTTPException(status_code=400, detail="Введите должность ответственного лица")
    if not request.written_consent_confirmed:
        raise HTTPException(status_code=400, detail="Подтвердите наличие письменного согласия законного представителя")
    if not request.privacy_accepted:
        raise HTTPException(status_code=400, detail="Подтвердите согласие с политикой конфиденциальности")

    response.set_cookie(
        AUTH_COOKIE_NAME,
        auth_cookie_value(),
        max_age=AUTH_COOKIE_MAX_AGE,
        httponly=True,
        samesite="lax",
        path="/",
    )
    response.set_cookie(
        PRIVACY_COOKIE_NAME,
        "1",
        max_age=AUTH_COOKIE_MAX_AGE,
        httponly=True,
        samesite="lax",
        path="/",
    )
    return {"authenticated": True}


@app.post("/api/logout")
def logout(response: Response):
    response.delete_cookie(AUTH_COOKIE_NAME, path="/")
    response.delete_cookie(PRIVACY_COOKIE_NAME, path="/")
    return {"authenticated": False}


@app.get("/api/auth")
def get_auth():
    return {"authenticated": True}


@app.get("/api/meta")
def get_meta():
    graduation_year = current_graduation_year()
    return {
        "group_ranks": [
            {"rank": rank, "name": name}
            for rank, name in GROUP_RANKS.items()
        ],
        "graduated_group_name": GRADUATED_GROUP_NAME,
        "current_graduation_year": graduation_year,
        "graduation_years": list(range(graduation_year, graduation_year - 16, -1)),
    }


@app.get("/api/groups", response_model=list[Group])
def list_groups():
    with get_db() as conn:
        ensure_group_promotions(conn)
        rows = conn.execute(
            """
            SELECT id, name, rank, last_promoted_year, created_at
            FROM groups
            ORDER BY rank, name COLLATE NOCASE
            """
        ).fetchall()
    return [row_to_group(row) for row in rows]


@app.post("/api/groups", response_model=Group, status_code=201)
def create_group(group: GroupCreate):
    if group.name.casefold() == GRADUATED_GROUP_NAME.casefold():
        raise HTTPException(status_code=409, detail="Системная группа “Выпустился” уже существует")

    with get_db() as conn:
        ensure_group_promotions(conn)
        try:
            cursor = conn.execute(
                """
                INSERT INTO groups (name, rank, last_promoted_year)
                VALUES (?, ?, ?)
                """,
                (group.name, group.rank, current_promotion_year()),
            )
        except sqlite3.IntegrityError as exc:
            raise HTTPException(status_code=409, detail="Группа с таким названием уже существует") from exc

        row = get_group_row(conn, cursor.lastrowid)

    if row is None:
        raise HTTPException(status_code=500, detail="Не удалось создать группу")
    return row_to_group(row)


@app.put("/api/groups/{group_id}", response_model=Group)
def update_group(group_id: int, group: GroupCreate):
    with get_db() as conn:
        ensure_group_promotions(conn)
        existing = get_group_row(conn, group_id)
        if existing is None:
            raise HTTPException(status_code=404, detail="Группа не найдена")
        if is_graduated_group_row(existing):
            raise HTTPException(status_code=400, detail="Системную группу “Выпустился” нельзя редактировать")
        if group.name.casefold() == GRADUATED_GROUP_NAME.casefold():
            raise HTTPException(status_code=409, detail="Системная группа “Выпустился” уже существует")

        try:
            conn.execute(
                """
                UPDATE groups
                SET name = ?, rank = ?
                WHERE id = ?
                """,
                (group.name, group.rank, group_id),
            )
        except sqlite3.IntegrityError as exc:
            raise HTTPException(status_code=409, detail="Группа с таким названием уже существует") from exc

        conn.execute(
            "UPDATE children SET group_name = ? WHERE group_id = ?",
            (group.name, group_id),
        )
        row = get_group_row(conn, group_id)

    if row is None:
        raise HTTPException(status_code=500, detail="Не удалось обновить группу")
    return row_to_group(row)


@app.delete("/api/groups/{group_id}", status_code=204)
def delete_group(group_id: int, request: GroupDeleteRequest = GroupDeleteRequest()):
    with get_db() as conn:
        ensure_group_promotions(conn)
        group_row = get_group_row(conn, group_id)
        if group_row is None:
            raise HTTPException(status_code=404, detail="Группа не найдена")
        if is_graduated_group_row(group_row):
            raise HTTPException(status_code=400, detail="Системную группу “Выпустился” нельзя удалить")

        child_count = conn.execute(
            "SELECT COUNT(*) AS count FROM children WHERE group_id = ?",
            (group_id,),
        ).fetchone()["count"]

        if child_count > 0:
            child_rows = conn.execute(
                "SELECT id FROM children WHERE group_id = ?",
                (group_id,),
            ).fetchall()
            child_ids = {row["id"] for row in child_rows}
            action_ids = [action.child_id for action in request.child_actions]
            action_id_set = set(action_ids)

            if len(action_ids) != len(action_id_set):
                raise HTTPException(status_code=400, detail="Для ребенка выбрано несколько действий")

            if action_id_set != child_ids:
                raise HTTPException(
                    status_code=400,
                    detail="Для каждого ребенка в группе выберите новую группу или “Выпустился”",
                )

            for action in request.child_actions:
                if action.target_group_id == group_id:
                    raise HTTPException(status_code=400, detail="Нельзя перевести ребенка в удаляемую группу")
                apply_child_group_action(conn, action.child_id, action)

        conn.execute("DELETE FROM groups WHERE id = ?", (group_id,))


@app.get("/api/children", response_model=list[Child])
def list_children():
    with get_db() as conn:
        ensure_group_promotions(conn)
        rows = conn.execute(
            """
            SELECT
                c.id,
                c.full_name,
                c.birth_date,
                c.group_id,
                COALESCE(g.name, c.group_name) AS group_name,
                COALESCE(g.rank, 0) AS group_rank,
                c.category,
                c.graduation_year,
                c.created_at
            FROM children c
            LEFT JOIN groups g ON g.id = c.group_id
            ORDER BY g.rank, g.name COLLATE NOCASE, c.full_name
            """
        ).fetchall()
    return [row_to_child(row) for row in rows]


@app.post("/api/children", response_model=Child, status_code=201)
def create_child(child: ChildCreate):
    with get_db() as conn:
        ensure_group_promotions(conn)
        group_row = get_group_row(conn, child.group_id)
        if group_row is None:
            raise HTTPException(status_code=404, detail="Группа не найдена")

        if is_graduated_group_row(group_row):
            category = child.category or ""
            graduation_year = child.graduation_year or current_graduation_year()
        else:
            category = child.category or ""
            graduation_year = None

        cursor = conn.execute(
            """
            INSERT INTO children (full_name, birth_date, group_id, group_name, category, graduation_year)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                child.full_name,
                child.birth_date.isoformat(),
                child.group_id,
                group_row["name"],
                category,
                graduation_year,
            ),
        )
        row = conn.execute(
            """
            SELECT
                c.id,
                c.full_name,
                c.birth_date,
                c.group_id,
                COALESCE(g.name, c.group_name) AS group_name,
                COALESCE(g.rank, 0) AS group_rank,
                c.category,
                c.graduation_year,
                c.created_at
            FROM children c
            LEFT JOIN groups g ON g.id = c.group_id
            WHERE c.id = ?
            """,
            (cursor.lastrowid,),
        ).fetchone()

    if row is None:
        raise HTTPException(status_code=500, detail="Не удалось создать запись")
    return row_to_child(row)


@app.put("/api/children/{child_id}", response_model=Child)
def update_child(child_id: int, child: ChildCreate):
    with get_db() as conn:
        ensure_group_promotions(conn)
        existing = conn.execute("SELECT id FROM children WHERE id = ?", (child_id,)).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Ребенок не найден")

        group_row = get_group_row(conn, child.group_id)
        if group_row is None:
            raise HTTPException(status_code=404, detail="Группа не найдена")

        if is_graduated_group_row(group_row):
            category = child.category or ""
            graduation_year = child.graduation_year or current_graduation_year()
        else:
            category = child.category or ""
            graduation_year = None

        conn.execute(
            """
            UPDATE children
            SET full_name = ?, birth_date = ?, group_id = ?, group_name = ?, category = ?, graduation_year = ?
            WHERE id = ?
            """,
            (
                child.full_name,
                child.birth_date.isoformat(),
                child.group_id,
                group_row["name"],
                category,
                graduation_year,
                child_id,
            ),
        )
        row = conn.execute(
            """
            SELECT
                c.id,
                c.full_name,
                c.birth_date,
                c.group_id,
                COALESCE(g.name, c.group_name) AS group_name,
                COALESCE(g.rank, 0) AS group_rank,
                c.category,
                c.graduation_year,
                c.created_at
            FROM children c
            LEFT JOIN groups g ON g.id = c.group_id
            WHERE c.id = ?
            """,
            (child_id,),
        ).fetchone()

    if row is None:
        raise HTTPException(status_code=500, detail="Не удалось обновить запись")
    return row_to_child(row)


@app.patch("/api/children/{child_id}/group", response_model=Child)
def update_child_group(child_id: int, action: ChildGroupAction):
    with get_db() as conn:
        ensure_group_promotions(conn)
        existing = conn.execute("SELECT id FROM children WHERE id = ?", (child_id,)).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Ребенок не найден")

        apply_child_group_action(conn, child_id, action)
        row = get_child_row(conn, child_id)

    if row is None:
        raise HTTPException(status_code=500, detail="Не удалось обновить запись")
    return row_to_child(row)


@app.delete("/api/children/{child_id}", status_code=204)
def delete_child(child_id: int):
    with get_db() as conn:
        cursor = conn.execute("DELETE FROM children WHERE id = ?", (child_id,))
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Ребенок не найден")


@app.get("/api/test-results", response_model=list[TestResult])
def list_test_results(child_id: Optional[int] = None):
    query = """
        SELECT id, child_id, child_name, child_age, test_name, method_age, test_date, total_score,
               overall_level, high_percent, medium_percent, low_percent,
               answers_json, conclusion_text, created_at
        FROM test_results
    """
    params: tuple[Any, ...] = ()

    if child_id is not None:
        query += " WHERE child_id = ?"
        params = (child_id,)

    query += " ORDER BY test_date DESC, id DESC"

    with get_db() as conn:
        rows = conn.execute(query, params).fetchall()
    return [row_to_test_result(row) for row in rows]


@app.get("/api/test-results/{result_id}", response_model=TestResult)
def get_test_result(result_id: int):
    with get_db() as conn:
        row = conn.execute(
            """
            SELECT id, child_id, child_name, child_age, test_name, method_age, test_date, total_score,
                   overall_level, high_percent, medium_percent, low_percent,
                   answers_json, conclusion_text, created_at
            FROM test_results
            WHERE id = ?
            """,
            (result_id,),
        ).fetchone()

    if row is None:
        raise HTTPException(status_code=404, detail="Результат тестирования не найден")
    return row_to_test_result(row)


@app.post("/api/test-results", response_model=TestResult, status_code=201)
def create_test_result(result: TestResultCreate):
    with get_db() as conn:
        child_row = get_child_row(conn, result.child_id)
        if child_row is None:
            raise HTTPException(status_code=404, detail="Ребенок не найден")

        child_age = calculate_age_years(date.fromisoformat(child_row["birth_date"]), result.test_date)
        if child_age not in (5, 6, 7):
            raise HTTPException(status_code=400, detail="Тестирование доступно для детей 5-7 лет")

        cursor = conn.execute(
            """
            INSERT INTO test_results (
                child_id, child_name, child_age, test_name, method_age, test_date, total_score,
                overall_level, high_percent, medium_percent, low_percent,
                answers_json, conclusion_text
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                result.child_id,
                child_row["full_name"],
                child_age,
                TEST_NAME,
                TEST_METHOD_AGE,
                result.test_date.isoformat(),
                result.total_score,
                result.overall_level,
                result.high_percent,
                result.medium_percent,
                result.low_percent,
                json.dumps(result.answers, ensure_ascii=False),
                result.conclusion_text,
            ),
        )
        row = conn.execute(
            """
            SELECT id, child_id, child_name, child_age, test_name, method_age, test_date, total_score,
                   overall_level, high_percent, medium_percent, low_percent,
                   answers_json, conclusion_text, created_at
            FROM test_results
            WHERE id = ?
            """,
            (cursor.lastrowid,),
        ).fetchone()

    if row is None:
        raise HTTPException(status_code=500, detail="Не удалось сохранить результат")
    return row_to_test_result(row)


@app.delete("/api/test-results/{result_id}", status_code=204)
def delete_test_result(result_id: int):
    with get_db() as conn:
        cursor = conn.execute("DELETE FROM test_results WHERE id = ?", (result_id,))
        if cursor.rowcount == 0:
            raise HTTPException(status_code=404, detail="Результат тестирования не найден")
