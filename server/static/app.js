const state = {
  children: [],
  groups: [],
  testResults: [],
  ranks: [],
  graduationYears: [],
  graduatedGroupName: "Выпустился",
  currentGraduationYear: new Date().getFullYear(),
  editingId: null,
  managedGroupId: null,
  actionChildId: null,
};

const childForm = document.querySelector("#childForm");
const groupForm = document.querySelector("#groupForm");
const editingIdInput = document.querySelector("#editingId");
const formMessage = document.querySelector("#formMessage");
const groupMessage = document.querySelector("#groupMessage");
const formModeLabel = document.querySelector("#formModeLabel");
const formTitle = document.querySelector("#formTitle");
const submitBtn = document.querySelector("#submitBtn");
const cancelEditBtn = document.querySelector("#cancelEditBtn");
const groupSelect = document.querySelector("#groupId");
const groupRankSelect = document.querySelector("#groupRank");
const groupFilter = document.querySelector("#groupFilter");
const stageFilter = document.querySelector("#stageFilter");
const categoryFilter = document.querySelector("#categoryFilter");
const searchInput = document.querySelector("#searchInput");
const cards = document.querySelector("#childrenCards");
const emptyState = document.querySelector("#emptyState");
const selectedGroupStats = document.querySelector("#selectedGroupStats");
const childrenCount = document.querySelector("#childrenCount");
const activeGroupsCount = document.querySelector("#activeGroupsCount");
const groupStats = document.querySelector("#groupStats");
const refreshBtn = document.querySelector("#refreshBtn");
const groupsStatBtn = document.querySelector("#groupsStatBtn");
const groupsModal = document.querySelector("#groupsModal");
const closeGroupsModal = document.querySelector("#closeGroupsModal");
const manageGroupSelect = document.querySelector("#manageGroupSelect");
const manageGroupForm = document.querySelector("#manageGroupForm");
const manageGroupName = document.querySelector("#manageGroupName");
const manageGroupRank = document.querySelector("#manageGroupRank");
const managedGroupChildren = document.querySelector("#managedGroupChildren");
const groupsManagerEmpty = document.querySelector("#groupsManagerEmpty");
const groupsManagerContent = document.querySelector("#groupsManagerContent");
const deleteChildActions = document.querySelector("#deleteChildActions");
const deleteGroupBtn = document.querySelector("#deleteGroupBtn");
const manageGroupMessage = document.querySelector("#manageGroupMessage");
const childActionModal = document.querySelector("#childActionModal");
const closeChildActionModal = document.querySelector("#closeChildActionModal");
const childActionTitle = document.querySelector("#childActionTitle");
const childActionSubtitle = document.querySelector("#childActionSubtitle");
const actionGroupSelect = document.querySelector("#actionGroupSelect");
const actionGraduationYearField = document.querySelector("#actionGraduationYearField");
const actionGraduationYear = document.querySelector("#actionGraduationYear");
const transferChildBtn = document.querySelector("#transferChildBtn");
const graduateChildBtn = document.querySelector("#graduateChildBtn");
const childActionMessage = document.querySelector("#childActionMessage");
const confirmModal = document.querySelector("#confirmModal");
const confirmTitle = document.querySelector("#confirmTitle");
const confirmText = document.querySelector("#confirmText");
const confirmCancelBtn = document.querySelector("#confirmCancelBtn");
const confirmOkBtn = document.querySelector("#confirmOkBtn");
const logoutBtn = document.querySelector("#logoutBtn");

function formatDate(value) {
  return new Intl.DateTimeFormat("ru-RU").format(new Date(`${value}T00:00:00`));
}

function formatAge(years) {
  const lastDigit = years % 10;
  const lastTwo = years % 100;
  if (lastTwo >= 11 && lastTwo <= 14) return `${years} лет`;
  if (lastDigit === 1) return `${years} год`;
  if (lastDigit >= 2 && lastDigit <= 4) return `${years} года`;
  return `${years} лет`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function setMessage(element, text, type = "") {
  element.textContent = text;
  element.className = `message ${type}`.trim();
}

function isGraduatedGroup(group) {
  return Boolean(group?.is_graduated || group?.name === state.graduatedGroupName);
}

function isGraduatedChild(child) {
  return child.group_name === state.graduatedGroupName || isGraduatedGroup(groupById(child.group_id));
}

function groupLabel(group) {
  if (isGraduatedGroup(group)) return state.graduatedGroupName;
  return `${group.name} - ${group.rank_name}`;
}

function activeGroups() {
  return state.groups.filter((group) => !isGraduatedGroup(group));
}

function childGroupLabel(child) {
  if (isGraduatedChild(child)) {
    return child.graduation_year
      ? `${state.graduatedGroupName}, ${child.graduation_year}`
      : state.graduatedGroupName;
  }
  return `${child.group_name} - ${child.group_rank_name}`;
}

function categoryValue(category) {
  const normalized = (category || "").trim().toLowerCase();
  if (normalized === "норма") return "Норма";
  if (normalized === "овз") return "ОВЗ";
  if (normalized === "наблюдение") return "Наблюдение";
  return "";
}

function testUrl(child) {
  const params = new URLSearchParams({
    child_id: String(child.id),
    name: child.full_name,
    age: String(child.age_years),
  });
  return `/testing/?${params.toString()}`;
}

function canStartTesting(child) {
  return child.age_years >= 5 && child.age_years <= 7;
}

function testResultsForChild(childId) {
  return state.testResults.filter((result) => result.child_id === childId);
}

function latestTestResultForChild(childId) {
  return testResultsForChild(childId)[0] || null;
}

function groupById(groupId) {
  return state.groups.find((group) => String(group.id) === String(groupId)) || null;
}

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const contentType = response.headers.get("content-type") || "";
  const text = await response.text();
  const data = text && contentType.includes("application/json") ? JSON.parse(text) : null;

  if (!response.ok) {
    if (response.status === 401) {
      const next = encodeURIComponent(`${window.location.pathname}${window.location.search}`);
      window.location.href = `/login?next=${next}`;
    }
    const detail = Array.isArray(data?.detail)
      ? "Проверьте заполнение полей"
      : (typeof data?.detail === "string" ? data.detail : "Не удалось выполнить действие");
    throw new Error(detail);
  }

  return data;
}

function askConfirmation({ title, text, okText = "Подтвердить" }) {
  return new Promise((resolve) => {
    confirmTitle.textContent = title;
    confirmText.textContent = text;
    confirmOkBtn.textContent = okText;
    confirmModal.hidden = false;

    const finish = (result) => {
      confirmModal.hidden = true;
      confirmOkBtn.removeEventListener("click", onOk);
      confirmCancelBtn.removeEventListener("click", onCancel);
      confirmModal.removeEventListener("click", onBackdrop);
      resolve(result);
    };

    const onOk = () => finish(true);
    const onCancel = () => finish(false);
    const onBackdrop = (event) => {
      if (event.target.matches("[data-confirm-cancel]")) finish(false);
    };

    confirmOkBtn.addEventListener("click", onOk);
    confirmCancelBtn.addEventListener("click", onCancel);
    confirmModal.addEventListener("click", onBackdrop);
  });
}

function getFilteredChildren() {
  const query = searchInput.value.trim().toLowerCase();
  const selectedGroupId = groupFilter.value;
  const selectedStage = stageFilter.value;
  const selectedCategory = categoryFilter.value;

  return state.children.filter((child) => {
    const matchesGroup = !selectedGroupId || String(child.group_id) === selectedGroupId;
    const matchesStage = !selectedStage
      || (selectedStage === "graduated" && isGraduatedChild(child))
      || (String(child.group_rank) === selectedStage && !isGraduatedChild(child));
    const normalizedCategory = (child.category || "").trim().toLowerCase();
    const matchesCategory = !selectedCategory || normalizedCategory.includes(selectedCategory);
    const searchable = `${child.full_name} ${child.category} ${child.group_name} ${child.group_rank_name} ${child.graduation_year || ""}`.toLowerCase();
    const matchesSearch = !query || searchable.includes(query);
    return matchesGroup && matchesStage && matchesCategory && matchesSearch;
  });
}

function renderRankOptions() {
  const options = '<option value="">Выберите этап</option>' + state.ranks
    .map((rank) => `<option value="${rank.rank}">${escapeHtml(rank.name)}</option>`)
    .join("");
  groupRankSelect.innerHTML = options;
  manageGroupRank.innerHTML = options;

  stageFilter.innerHTML = '<option value="">Все этапы</option>' + state.ranks
    .map((rank) => `<option value="${rank.rank}">${escapeHtml(rank.name)}</option>`)
    .join("") + '<option value="graduated">Выпустился</option>';
}

function renderGraduationYearOptions(select, selectedYear = state.currentGraduationYear) {
  select.innerHTML = state.graduationYears
    .map((year) => `<option value="${year}">${year}</option>`)
    .join("");
  select.value = String(selectedYear || state.currentGraduationYear);
}

function renderGroupOptions() {
  const currentChildGroup = groupSelect.value;
  const currentFilter = groupFilter.value;
  const groups = activeGroups();

  groupSelect.innerHTML = '<option value="">Выберите группу</option>' + groups
    .map((group) => `<option value="${group.id}">${escapeHtml(groupLabel(group))}</option>`)
    .join("");

  groupFilter.innerHTML = '<option value="">Все группы</option>' + groups
    .map((group) => `<option value="${group.id}">${escapeHtml(groupLabel(group))}</option>`)
    .join("");

  if (groups.some((group) => String(group.id) === currentChildGroup)) {
    groupSelect.value = currentChildGroup;
  }
  if (groups.some((group) => String(group.id) === currentFilter)) {
    groupFilter.value = currentFilter;
  }
}

function renderSummary() {
  const groups = activeGroups();
  childrenCount.textContent = state.children.length;
  activeGroupsCount.textContent = groups.length;

  groupStats.innerHTML = groups.map((group) => {
    const count = state.children.filter((child) => child.group_id === group.id).length;
    const selected = groupFilter.value === String(group.id) ? " active" : "";
    return `<button class="group-chip${selected}" type="button" data-group-id="${group.id}">
      <span>
        <strong>${escapeHtml(group.name)}</strong>
        <small>${escapeHtml(isGraduatedGroup(group) ? "Выпускники" : group.rank_name)}</small>
      </span>
      <b>${count}</b>
    </button>`;
  }).join("");
}

function renderTransferOptions(child) {
  const options = state.groups
    .filter((group) => group.id !== child.group_id)
    .filter((group) => !isGraduatedGroup(group))
    .map((group) => `<option value="${group.id}">${escapeHtml(groupLabel(group))}</option>`)
    .join("");

  if (!options) {
    return '<option value="">Нет другой группы</option>';
  }
  return `<option value="">Выберите группу</option>${options}`;
}

function renderChildren() {
  const children = getFilteredChildren();
  renderSummary();

  emptyState.classList.toggle("visible", children.length === 0);
  cards.innerHTML = children.map((child) => `
    <article class="child-card">
      <div class="card-top">
        <div class="avatar" aria-hidden="true">${escapeHtml(child.full_name.trim()[0] || "?")}</div>
        <div>
          <h3>${escapeHtml(child.full_name)}</h3>
          <p>${escapeHtml(childGroupLabel(child))}</p>
        </div>
      </div>
      <div class="card-facts">
        <span><strong>${formatAge(child.age_years)}</strong> возраст</span>
        <span><strong>${formatDate(child.birth_date)}</strong> дата рождения</span>
        <span><strong>${escapeHtml(childGroupLabel(child))}</strong> группа</span>
        <span><strong>${child.category && child.category !== "выпустился" ? escapeHtml(child.category) : "Без категории"}</strong> категория</span>
      </div>
      ${renderTestResults(child)}
      <div class="card-actions">
        ${renderTestingAction(child)}
        <button class="small-btn" type="button" data-action="move" data-id="${child.id}">Перевод / выпуск</button>
        <button class="small-btn" type="button" data-action="edit" data-id="${child.id}">Редактировать</button>
        <button class="small-btn danger-btn" type="button" data-action="delete" data-id="${child.id}">Удалить</button>
      </div>
    </article>
  `).join("");
  renderSelectedGroupStats();
}

function renderTestingAction(child) {
  if (canStartTesting(child)) {
    return `<a class="small-btn test-btn" href="${testUrl(child)}">Пройти тест</a>`;
  }

  return '<button class="small-btn test-btn" type="button" disabled>Тест недоступен</button>';
}

function renderTestResults(child) {
  const results = testResultsForChild(child.id);
  if (results.length === 0) return "";

  return `<div class="test-results">
    <strong>Результаты тестирования</strong>
    <div class="test-result-list">
      ${results.map((result) => `<div class="test-result-row">
        <a href="/testing/?result_id=${result.id}">
          <span>${formatDate(result.test_date)}</span>
          <b>${escapeHtml(result.total_score)}/24</b>
          <small>${escapeHtml(result.overall_level)}</small>
          <small>${escapeHtml(result.method_age || "")}</small>
        </a>
        <button class="tiny-danger-btn" type="button" data-action="delete-result" data-result-id="${result.id}">Удалить</button>
      </div>`).join("")}
    </div>
  </div>`;
}

function readinessKey(result) {
  const level = (result?.overall_level || "").toLowerCase();
  if (level.includes("высок")) return "high";
  if (level.includes("сред")) return "medium";
  if (level.includes("низ")) return "low";
  return "unknown";
}

function readinessLabel(key) {
  if (key === "high") return "Высокая готовность";
  if (key === "medium") return "Средняя готовность";
  if (key === "low") return "Низкая готовность";
  return "Не определено";
}

function renderSelectedGroupStats() {
  const group = groupById(groupFilter.value);
  if (!group || isGraduatedGroup(group)) {
    selectedGroupStats.hidden = true;
    selectedGroupStats.innerHTML = "";
    return;
  }

  const groupChildren = state.children.filter((child) => child.group_id === group.id);
  const latestResults = groupChildren
    .map((child) => latestTestResultForChild(child.id))
    .filter(Boolean);
  const untestedChildren = groupChildren.filter((child) => !latestTestResultForChild(child.id));
  const readinessCounts = { high: 0, medium: 0, low: 0, unknown: 0 };

  latestResults.forEach((result) => {
    readinessCounts[readinessKey(result)] += 1;
  });

  const testedCount = latestResults.length;
  const percent = (count) => testedCount ? Math.round((count / testedCount) * 100) : 0;
  const notTestedBlock = groupChildren.length === 0
    ? '<div class="stats-warning"><strong>В группе пока нет детей.</strong></div>'
    : untestedChildren.length
    ? `<div class="stats-warning">
        <strong>Не прошли тестирование: ${untestedChildren.length}</strong>
        <span>${untestedChildren.map((child) => escapeHtml(child.full_name)).join(", ")}</span>
      </div>`
    : "";

  selectedGroupStats.hidden = false;
  selectedGroupStats.innerHTML = `
    <div class="stats-header">
      <p class="panel-kicker">Статистика группы</p>
      <h2>${escapeHtml(group.name)}</h2>
      <p>${escapeHtml(group.rank_name)}. Детей в группе: ${groupChildren.length}. С результатами: ${testedCount}.</p>
    </div>
    ${notTestedBlock}
    <div class="readiness-stats">
      ${["high", "medium", "low"].map((key) => `<div class="readiness-item readiness-item--${key}">
        <span>${readinessLabel(key)}</span>
        <strong>${percent(readinessCounts[key])}%</strong>
        <small>${readinessCounts[key]} из ${testedCount || 0}</small>
      </div>`).join("")}
    </div>
  `;
}

function selectedManagedGroup() {
  return state.groups.find((group) => group.id === state.managedGroupId) || null;
}

function childrenInGroup(groupId) {
  return state.children.filter((child) => child.group_id === groupId);
}

function selectedActionChild() {
  return state.children.find((child) => child.id === state.actionChildId) || null;
}

function openChildActions(child) {
  state.actionChildId = child.id;
  childActionTitle.textContent = child.full_name;
  childActionSubtitle.textContent = `Текущая группа: ${childGroupLabel(child)}`;
  actionGroupSelect.innerHTML = renderTransferOptions(child);
  renderGraduationYearOptions(actionGraduationYear, state.currentGraduationYear);
  toggleActionGraduationYearField();
  setMessage(childActionMessage, "");
  childActionModal.hidden = false;
}

function closeChildActions() {
  state.actionChildId = null;
  childActionModal.hidden = true;
}

function toggleActionGraduationYearField() {
  const group = groupById(actionGroupSelect.value);
  const show = isGraduatedGroup(group);
  actionGraduationYearField.hidden = !show;
  actionGraduationYear.disabled = !show;
  if (show && !actionGraduationYear.value) {
    actionGraduationYear.value = String(state.currentGraduationYear);
  }
}

function renderGroupsManager() {
  const hasGroups = state.groups.length > 0;
  groupsManagerEmpty.hidden = hasGroups;
  groupsManagerContent.hidden = !hasGroups;

  if (!hasGroups) {
    state.managedGroupId = null;
    return;
  }

  if (!state.groups.some((group) => group.id === state.managedGroupId)) {
    state.managedGroupId = state.groups[0].id;
  }

  const group = selectedManagedGroup();
  const groupChildren = childrenInGroup(group.id);
  const otherGroups = state.groups.filter((item) => item.id !== group.id);

  manageGroupSelect.innerHTML = state.groups
    .map((item) => `<option value="${item.id}">${escapeHtml(groupLabel(item))}</option>`)
    .join("");
  manageGroupSelect.value = String(group.id);

  manageGroupName.value = group.name;
  manageGroupRank.value = String(group.rank);
  const isSystemGroup = isGraduatedGroup(group);
  manageGroupName.disabled = isSystemGroup;
  manageGroupRank.disabled = isSystemGroup;
  manageGroupForm.querySelector("button[type='submit']").disabled = isSystemGroup;
  deleteGroupBtn.disabled = isSystemGroup;

  managedGroupChildren.innerHTML = `
    <strong>Дети в группе: ${groupChildren.length}</strong>
    ${groupChildren.length
      ? `<div class="managed-child-list">${groupChildren.map((child) => `<span>${escapeHtml(child.full_name)}</span>`).join("")}</div>`
      : '<p>В этой группе нет детей.</p>'}
  `;

  deleteChildActions.innerHTML = groupChildren.length
    ? groupChildren.map((child) => {
        const groupOptions = otherGroups
          .filter((item) => !isGraduatedGroup(item))
          .map((item) => `<option value="group:${item.id}">Перевести в ${escapeHtml(groupLabel(item))}</option>`)
          .join("");
        return `
          <label class="delete-child-row">
            <span>${escapeHtml(child.full_name)}</span>
            <select data-delete-child-action data-child-id="${child.id}">
              <option value="">Выберите действие</option>
              ${groupOptions}
              <option value="graduated">Выпустился</option>
            </select>
          </label>
        `;
      }).join("")
    : '<div class="delete-child-empty">В группе нет детей, можно удалить без перевода.</div>';
}

function openGroupsManager() {
  setMessage(manageGroupMessage, "");
  renderGroupsManager();
  groupsModal.hidden = false;
}

function closeGroupsManager() {
  groupsModal.hidden = true;
}

function resetChildForm() {
  state.editingId = null;
  editingIdInput.value = "";
  childForm.reset();
  formModeLabel.textContent = "";
  formTitle.textContent = "Добавить ребенка";
  submitBtn.textContent = "Создать ребенка";
  cancelEditBtn.hidden = true;
}

function startEdit(child) {
  state.editingId = child.id;
  editingIdInput.value = child.id;
  childForm.full_name.value = child.full_name;
  childForm.birth_date.value = child.birth_date;
  groupSelect.value = child.group_id ? String(child.group_id) : "";
  childForm.category.value = categoryValue(child.category);
  formModeLabel.textContent = "";
  formTitle.textContent = "Изменить карточку";
  submitBtn.textContent = "Сохранить изменения";
  cancelEditBtn.hidden = false;
  setMessage(formMessage, `Редактируется: ${child.full_name}`, "success");
  childForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function loadMeta() {
  const meta = await requestJson("/api/meta");
  state.ranks = meta.group_ranks;
  state.graduationYears = meta.graduation_years;
  state.graduatedGroupName = meta.graduated_group_name;
  state.currentGraduationYear = meta.current_graduation_year;
  renderRankOptions();
  renderGraduationYearOptions(actionGraduationYear);
}

async function loadGroups() {
  state.groups = await requestJson("/api/groups");
  renderGroupOptions();
  renderChildren();
  if (!groupsModal.hidden) renderGroupsManager();
  if (!childActionModal.hidden) {
    const child = selectedActionChild();
    if (child) actionGroupSelect.innerHTML = renderTransferOptions(child);
  }
}

async function loadChildren() {
  state.children = await requestJson("/api/children");
  renderChildren();
  if (!groupsModal.hidden) renderGroupsManager();
  if (!childActionModal.hidden) {
    const child = selectedActionChild();
    if (child) openChildActions(child);
    else closeChildActions();
  }
}

async function loadTestResults() {
  state.testResults = await requestJson("/api/test-results");
  renderChildren();
}

async function refreshData() {
  await loadGroups();
  await loadChildren();
  await loadTestResults();
}

childForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage(formMessage, "");

  const payload = Object.fromEntries(new FormData(childForm).entries());
  const isEditing = Boolean(state.editingId);
  const url = isEditing ? `/api/children/${state.editingId}` : "/api/children";
  const method = isEditing ? "PUT" : "POST";

  try {
    const child = await requestJson(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    resetChildForm();
    setMessage(formMessage, "Изменение сохранено", "success");
    await refreshData();
  } catch (error) {
    setMessage(formMessage, error.message, "error");
  }
});

groupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage(groupMessage, "");

  const payload = Object.fromEntries(new FormData(groupForm).entries());
  payload.rank = Number(payload.rank);

  try {
    const group = await requestJson("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    groupForm.reset();
    groupRankSelect.value = "";
    setMessage(groupMessage, `Группа "${group.name}" создана.`, "success");
    await loadGroups();
    groupSelect.value = String(group.id);
  } catch (error) {
    setMessage(groupMessage, error.message, "error");
  }
});

manageGroupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const group = selectedManagedGroup();
  if (!group) return;

  const payload = Object.fromEntries(new FormData(manageGroupForm).entries());
  payload.rank = Number(payload.rank);

  try {
    const updatedGroup = await requestJson(`/api/groups/${group.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    state.managedGroupId = updatedGroup.id;
    setMessage(manageGroupMessage, "Изменение сохранено", "success");
    await refreshData();
  } catch (error) {
    setMessage(manageGroupMessage, error.message, "error");
  }
});

cards.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  if (button.dataset.action === "delete-result") {
    const resultId = Number(button.dataset.resultId);
    const result = state.testResults.find((item) => item.id === resultId);
    if (!result) return;

    const shouldDeleteResult = await askConfirmation({
      title: "Удалить результат?",
      text: `Результат тестирования от ${formatDate(result.test_date)} будет удален.`,
      okText: "Удалить",
    });
    if (!shouldDeleteResult) return;

    try {
      await requestJson(`/api/test-results/${resultId}`, { method: "DELETE" });
      setMessage(formMessage, "Результат тестирования удален", "success");
      await loadTestResults();
    } catch (error) {
      setMessage(formMessage, error.message, "error");
    }
    return;
  }

  const id = Number(button.dataset.id);
  const child = state.children.find((item) => item.id === id);
  if (!child) return;

  if (button.dataset.action === "move") {
    openChildActions(child);
    return;
  }

  if (button.dataset.action === "edit") {
    startEdit(child);
    return;
  }

  const shouldDelete = await askConfirmation({
    title: "Удалить карточку?",
    text: `Карточка ребенка “${child.full_name}” будет удалена из базы.`,
    okText: "Удалить",
  });
  if (!shouldDelete) return;

  try {
    await requestJson(`/api/children/${id}`, { method: "DELETE" });
    if (state.editingId === id) resetChildForm();
    setMessage(formMessage, "Карточка удалена", "success");
    await refreshData();
  } catch (error) {
    setMessage(formMessage, error.message, "error");
  }
});

deleteGroupBtn.addEventListener("click", async () => {
  const group = selectedManagedGroup();
  if (!group) return;

  const groupChildren = childrenInGroup(group.id);
  const payload = { child_actions: [] };

  if (groupChildren.length > 0) {
    for (const child of groupChildren) {
      const select = deleteChildActions.querySelector(`[data-delete-child-action][data-child-id="${child.id}"]`);
      const value = select?.value || "";

      if (!value) {
        setMessage(manageGroupMessage, `Выберите действие для: ${child.full_name}`, "error");
        return;
      }

      if (value === "graduated") {
        payload.child_actions.push({
          child_id: child.id,
          mark_graduated: true,
          graduation_year: state.currentGraduationYear,
        });
      } else if (value.startsWith("group:")) {
        payload.child_actions.push({ child_id: child.id, target_group_id: Number(value.slice(6)) });
      }
    }
  }

  const shouldDelete = await askConfirmation({
    title: "Удалить группу?",
    text: `Группа “${group.name}” будет удалена. Выбранные действия для детей будут применены.`,
    okText: "Удалить группу",
  });
  if (!shouldDelete) return;

  try {
    await requestJson(`/api/groups/${group.id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    state.managedGroupId = null;
    setMessage(groupMessage, `Группа "${group.name}" удалена`, "success");
    setMessage(manageGroupMessage, "Группа удалена", "success");
    await refreshData();
  } catch (error) {
    setMessage(manageGroupMessage, error.message, "error");
  }
});

transferChildBtn.addEventListener("click", async () => {
  const child = selectedActionChild();
  if (!child) return;

  if (!actionGroupSelect.value) {
    setMessage(childActionMessage, "Выберите группу для перевода", "error");
    return;
  }

  try {
    const payload = { target_group_id: Number(actionGroupSelect.value) };
    const selectedGroup = groupById(actionGroupSelect.value);
    if (isGraduatedGroup(selectedGroup)) {
      payload.graduation_year = Number(actionGraduationYear.value || state.currentGraduationYear);
    }

    await requestJson(`/api/children/${child.id}/group`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    closeChildActions();
    setMessage(formMessage, `Ребенок переведен: ${child.full_name}`, "success");
    await refreshData();
  } catch (error) {
    setMessage(childActionMessage, error.message, "error");
  }
});

graduateChildBtn.addEventListener("click", async () => {
  const child = selectedActionChild();
  if (!child) return;
  const shouldGraduate = await askConfirmation({
    title: "Отметить выпуск?",
    text: `Ребенок “${child.full_name}” будет переведен в группу “${state.graduatedGroupName}” с текущим годом выпуска.`,
    okText: "Выпустился",
  });
  if (!shouldGraduate) return;

  try {
    await requestJson(`/api/children/${child.id}/group`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mark_graduated: true,
        graduation_year: state.currentGraduationYear,
      }),
    });
    closeChildActions();
    setMessage(formMessage, `Ребенок переведен в группу “${state.graduatedGroupName}”: ${child.full_name}`, "success");
    await refreshData();
  } catch (error) {
    setMessage(childActionMessage, error.message, "error");
  }
});

groupStats.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-group-id]");
  if (!button) return;
  groupFilter.value = groupFilter.value === button.dataset.groupId ? "" : button.dataset.groupId;
  renderChildren();
});

manageGroupSelect.addEventListener("change", () => {
  state.managedGroupId = Number(manageGroupSelect.value);
  setMessage(manageGroupMessage, "");
  renderGroupsManager();
});

cancelEditBtn.addEventListener("click", () => {
  resetChildForm();
  setMessage(formMessage, "Изменения отменены", "success");
});

actionGroupSelect.addEventListener("change", toggleActionGraduationYearField);
groupsStatBtn.addEventListener("click", openGroupsManager);
closeGroupsModal.addEventListener("click", closeGroupsManager);
groupsModal.addEventListener("click", (event) => {
  if (event.target.matches("[data-close-groups]")) closeGroupsManager();
});
closeChildActionModal.addEventListener("click", closeChildActions);
childActionModal.addEventListener("click", (event) => {
  if (event.target.matches("[data-close-child-actions]")) closeChildActions();
});
if (refreshBtn) refreshBtn.addEventListener("click", refreshData);
if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await fetch("/api/logout", { method: "POST" });
    window.location.href = "/login";
  });
}
searchInput.addEventListener("input", renderChildren);
groupFilter.addEventListener("change", renderChildren);
stageFilter.addEventListener("change", renderChildren);
categoryFilter.addEventListener("change", renderChildren);

Promise.all([loadMeta(), refreshData()]).catch((error) => {
  setMessage(formMessage, error.message, "error");
});
