const authModal = document.getElementById("authModal");
const authMessage = document.getElementById("authMessage");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

function showAuthMessage(message, isSuccess = false) {
  authMessage.textContent = message;
  authMessage.classList.add("show");
  authMessage.classList.toggle("success", isSuccess);
}

function clearAuthMessage() {
  authMessage.textContent = "";
  authMessage.classList.remove("show", "success");
}

function openAuth(type = "login") {
  authModal.classList.add("show");
  authModal.setAttribute("aria-hidden", "false");
  switchAuthTab(type);
  document.body.style.overflow = "hidden";
}

function closeAuth() {
  authModal.classList.remove("show");
  authModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  clearAuthMessage();
}

function switchAuthTab(type) {
  const isLogin = type === "login";
  loginForm.hidden = !isLogin;
  registerForm.hidden = isLogin;

  document.querySelectorAll(".auth-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.authTab === type);
  });

  clearAuthMessage();
}

document.querySelectorAll("[data-open-auth]").forEach((button) => {
  button.addEventListener("click", () => openAuth(button.dataset.openAuth));
});

document.querySelectorAll("[data-auth-tab]").forEach((button) => {
  button.addEventListener("click", () => switchAuthTab(button.dataset.authTab));
});

document.getElementById("closeAuth").addEventListener("click", closeAuth);

authModal.addEventListener("click", (event) => {
  if (event.target === authModal) closeAuth();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && authModal.classList.contains("show")) closeAuth();
});

// Nút hiện / ẩn mật khẩu.
document.querySelectorAll(".password-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const input = button.parentElement.querySelector("input");
    input.type = input.type === "password" ? "text" : "password";
  });
});

// Đăng nhập: Backend trả token và account bên trong result.
loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = loginForm.querySelector('button[type="submit"]');
  const formData = new FormData(loginForm);
  const data = {
    email: formData.get("email").trim(),
    password: formData.get("password")
  };

  submitButton.disabled = true;
  submitButton.textContent = "Đang đăng nhập...";

  try {
    const response = await API.post("/api/users/login", data);
    const result = response.result || {};

    if (!result.token) {
      throw new Error("Đăng nhập phản hồi thành công nhưng không tìm thấy token.");
    }

    localStorage.setItem("token", result.token);
    localStorage.setItem("account", JSON.stringify(result.account || { email: data.email }));
    showAuthMessage("Đăng nhập thành công!", true);
    window.dispatchEvent(new Event("auth:changed"));

    setTimeout(() => {
      closeAuth();
      loginForm.reset();
    }, 700);
  } catch (error) {
    const invalidCredentials = /email khong dung|password khong dung|email không đúng|mật khẩu không đúng/i.test(error.message || "");
    openAuth("login");
    if (invalidCredentials) {
      loginForm.elements.password.value = "";
      showAuthMessage("Email hoặc mật khẩu không đúng. Vui lòng kiểm tra và đăng nhập lại.");
      loginForm.elements.password.focus();
    } else {
      showAuthMessage(error.message || "Đăng nhập chưa thành công. Vui lòng thử lại.");
      loginForm.elements.password.value = "";
      loginForm.elements.password.focus();
    }
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Đăng nhập";
  }
});

// Đăng ký: gửi đúng các trường Backend yêu cầu.
registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = registerForm.querySelector('button[type="submit"]');
  const formData = new FormData(registerForm);
  const data = {
    fullname: formData.get("fullname").trim(),
    email: formData.get("email").trim(),
    phone: formData.get("phone").trim(),
    password: formData.get("password")
  };

  submitButton.disabled = true;
  submitButton.textContent = "Đang tạo tài khoản...";

  try {
    await API.post("/api/users/register", data);
    loginForm.elements.email.value = data.email;
    registerForm.reset();
    switchAuthTab("login");
    showAuthMessage("Đăng ký thành công. Hãy đăng nhập bằng tài khoản vừa tạo.", true);
  } catch (error) {
    showAuthMessage(error.message);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Tạo tài khoản";
  }
});

window.openAuth = openAuth;
