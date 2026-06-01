const loginForm = document.querySelector("#loginForm");
const usernameInput = document.querySelector("#usernameInput");
const passwordInput = document.querySelector("#passwordInput");
const responsibleNameInput = document.querySelector("#responsibleNameInput");
const responsiblePositionInput = document.querySelector("#responsiblePositionInput");
const writtenConsentConfirmed = document.querySelector("#writtenConsentConfirmed");
const privacyAccepted = document.querySelector("#privacyAccepted");
const loginMessage = document.querySelector("#loginMessage");

function nextUrl() {
  const params = new URLSearchParams(window.location.search);
  const next = params.get("next") || "/";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

function responseErrorMessage(data) {
  if (typeof data?.detail === "string") {
    return data.detail;
  }
  return "Проверьте заполнение обязательных полей";
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  loginMessage.textContent = "";
  const button = loginForm.querySelector("button[type='submit']");
  button.disabled = true;

  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: usernameInput.value,
        password: passwordInput.value,
        responsible_name: responsibleNameInput.value,
        responsible_position: responsiblePositionInput.value,
        written_consent_confirmed: writtenConsentConfirmed.checked,
        privacy_accepted: privacyAccepted.checked,
      }),
    });
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(responseErrorMessage(data));
    }

    window.location.href = nextUrl();
  } catch (error) {
    loginMessage.textContent = error.message;
    button.disabled = false;
  }
});
