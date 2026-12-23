function updateHeaderAccount() {
  const token = localStorage.getItem("token");
  const accountLabel = document.getElementById("accountLabel");
  const logoutButton = document.getElementById("logoutButton");
  const loginButton = document.querySelector('[data-open-auth="login"]');
  const registerButton = document.querySelector('[data-open-auth="register"]');
  const manageAccountsLink = document.getElementById("manageAccountsLink");
  const manageMoviesLink = document.getElementById("manageMoviesLink");
  const manageRoomsLink = document.getElementById("manageRoomsLink");
  const manageShowtimesLink = document.getElementById("manageShowtimesLink");
  const profileLink = document.getElementById("profileLink");

  if (token) {
    let account = {};
    try {
      account = JSON.parse(localStorage.getItem("account") || "{}");
    } catch {
      account = {};
    }

    accountLabel.textContent = account.name || account.fullname || account.email || "Tài khoản";
    if (manageAccountsLink) manageAccountsLink.hidden = Number(account.role) !== 1;
    if (manageMoviesLink) manageMoviesLink.hidden = Number(account.role) !== 1;
    if (manageRoomsLink) manageRoomsLink.hidden = Number(account.role) !== 1;
    if (manageShowtimesLink) manageShowtimesLink.hidden = Number(account.role) !== 1;
    if (profileLink) profileLink.hidden = false;
    accountLabel.hidden = false;
    logoutButton.hidden = false;
    loginButton.hidden = true;
    registerButton.hidden = true;
  } else {
    if (manageAccountsLink) manageAccountsLink.hidden = true;
    if (manageMoviesLink) manageMoviesLink.hidden = true;
    if (manageRoomsLink) manageRoomsLink.hidden = true;
    if (manageShowtimesLink) manageShowtimesLink.hidden = true;
    if (profileLink) profileLink.hidden = true;
    accountLabel.hidden = true;
    logoutButton.hidden = true;
    loginButton.hidden = false;
    registerButton.hidden = false;
  }
}

document.getElementById("logoutButton").addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("account");
  updateHeaderAccount();
});

window.addEventListener("auth:changed", updateHeaderAccount);
document.addEventListener("DOMContentLoaded", updateHeaderAccount);
updateHeaderAccount();
