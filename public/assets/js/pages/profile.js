const profileForm = document.getElementById("profileForm");
const profileMessage = document.getElementById("profileMessage");
const token = localStorage.getItem("token");
let account = {};

try {
  account = JSON.parse(localStorage.getItem("account") || "{}");
} catch {
  account = {};
}

function showMessage(message, success = false) {
  profileMessage.textContent = message;
  profileMessage.classList.add("show");
  profileMessage.classList.toggle("success", success);
}

async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  let result = {};
  try {
    result = await response.json();
  } catch {
    result = {};
  }
  if (!response.ok)
    throw new Error(result.message || "Không thể thực hiện yêu cầu.");
  return result;
}

async function loadProfile() {
  if (!token || !account.id) {
    window.location.href = "index.html";
    return;
  }

  try {
    const result = await request(
      `/api/users/${encodeURIComponent(account.id)}`,
    );
    const user = result.data || {};
    profileForm.elements.fullname.value = user.full_name || user.fullname || "";
    profileForm.elements.email.value = user.email || "";
    profileForm.elements.phone.value = user.phone || "";
    account = {
      ...account,
      id: user.user_id || account.id,
      name: user.full_name || user.fullname || "",
      fullname: user.full_name || user.fullname || "",
      email: user.email || "",
      phone: user.phone || "",
    };
    localStorage.setItem("account", JSON.stringify(account));
    document.getElementById("accountLabel").textContent =
      account.name || account.email || "Tài khoản";
  } catch (error) {
    showMessage(error.message);
    if (/token|quyen|quyền|cấp phép/i.test(error.message)) {
      localStorage.removeItem("token");
      localStorage.removeItem("account");
      window.location.href = "index.html";
    }
  }
}

profileForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  profileMessage.classList.remove("show", "success");
  const submitButton = profileForm.querySelector('[type="submit"]');
  const values = new FormData(profileForm);
  const updated = {
    fullname: values.get("fullname").trim(),
    email: values.get("email").trim(),
    phone: values.get("phone").trim(),
  };

  submitButton.disabled = true;
  try {
    await request(`/api/users/${encodeURIComponent(account.id)}`, {
      method: "PUT",
      body: JSON.stringify(updated),
    });
    account = {
      ...account,
      name: updated.fullname,
      fullname: updated.fullname,
      email: updated.email,
      phone: updated.phone,
    };
    localStorage.setItem("account", JSON.stringify(account));
    document.getElementById("accountLabel").textContent = updated.fullname;
    showMessage("Đã cập nhật thông tin tài khoản.", true);
  } catch (error) {
    showMessage(error.message);
  } finally {
    submitButton.disabled = false;
  }
});

document.getElementById("logoutButton").addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("account");
  window.location.href = "index.html";
});

loadProfile();
