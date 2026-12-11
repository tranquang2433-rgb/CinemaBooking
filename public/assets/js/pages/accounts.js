const rowsElement = document.getElementById("accountRows");
const pageMessage = document.getElementById("pageMessage");
const editBackdrop = document.getElementById("editBackdrop");
const editForm = document.getElementById("editForm");
let accounts = [];
let editingId = null;

function getSavedAccount() {
  try { return JSON.parse(localStorage.getItem("account") || "{}"); }
  catch { return {}; }
}

function showMessage(element, message, success = false) {
  element.textContent = message;
  element.classList.add("show");
  element.classList.toggle("success", success);
}

async function request(path, options = {}) {
  const token = localStorage.getItem("token");
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers
    }
  });
  let result = {};
  try { result = await response.json(); } catch { result = {}; }
  if (!response.ok) throw new Error(result.message || result.error || "Không thể thực hiện yêu cầu.");
  return result;
}

function closeEditor() {
  editBackdrop.hidden = true;
  editingId = null;
  editForm.reset();
  document.getElementById("editMessage").classList.remove("show", "success");
}

function renderAccounts() {
  document.getElementById("accountCount").textContent = `${accounts.length} tài khoản`;
  if (!accounts.length) {
    rowsElement.innerHTML = '<tr><td colspan="6" class="empty-state">Chưa có tài khoản nào.</td></tr>';
    return;
  }

  rowsElement.innerHTML = accounts.map((account) => {
    const id = account.user_id;
    const name = account.full_name || account.fullname || "—";
    const role = Number(account.role_id) === 1 ? "Quản trị viên" : (account.role_name || "Thành viên");
    return `<tr>
      <td>#${id}</td><td>${escapeHtml(name)}</td><td>${escapeHtml(account.email || "—")}</td>
      <td>${escapeHtml(account.phone || "—")}</td><td><span class="role-chip">${escapeHtml(role)}</span></td>
      <td><div class="row-actions"><button class="small-button" type="button" data-edit="${id}">Sửa</button><button class="small-button danger" type="button" data-delete="${id}">Xóa</button></div></td>
    </tr>`;
  }).join("");
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

async function loadAccounts() {
  pageMessage.classList.remove("show", "success");
  rowsElement.innerHTML = '<tr><td colspan="6" class="empty-state">Đang tải dữ liệu...</td></tr>';
  try {
    const response = await request("/api/admin/accounts");
    accounts = response.data || [];
    renderAccounts();
  } catch (error) {
    rowsElement.innerHTML = '<tr><td colspan="6" class="empty-state">Không tải được danh sách.</td></tr>';
    document.getElementById("accountCount").textContent = "";
    showMessage(pageMessage, error.message);
    if (/quyền|quyen|token|đăng nhập|dang nhap|cap phep/i.test(error.message)) {
      setTimeout(() => { localStorage.removeItem("token"); localStorage.removeItem("account"); window.location.href = "index.html"; }, 1200);
    }
  }
}

rowsElement.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) {
    const account = accounts.find((item) => String(item.user_id) === editButton.dataset.edit);
    if (!account) return;
    editingId = account.user_id;
    editForm.elements.fullname.value = account.full_name || account.fullname || "";
    editForm.elements.email.value = account.email || "";
    editForm.elements.phone.value = account.phone || "";
    editBackdrop.hidden = false;
  }
  if (deleteButton) {
    const id = deleteButton.dataset.delete;
    const account = accounts.find((item) => String(item.user_id) === id);
    if (!account || !window.confirm(`Xóa tài khoản ${account.email || `#${id}`}?`)) return;
    deleteButton.disabled = true;
    try {
      await request(`/api/admin/accounts/${id}`, { method: "DELETE" });
      showMessage(pageMessage, "Đã xóa tài khoản.", true);
      await loadAccounts();
    } catch (error) { showMessage(pageMessage, error.message); deleteButton.disabled = false; }
  }
});

editForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = editForm.querySelector('[type="submit"]');
  const values = new FormData(editForm);
  submitButton.disabled = true;
  try {
    await request(`/api/admin/accounts/${editingId}`, {
      method: "PUT",
      body: JSON.stringify({ fullname: values.get("fullname").trim(), email: values.get("email").trim(), phone: values.get("phone").trim() })
    });
    closeEditor();
    showMessage(pageMessage, "Đã cập nhật tài khoản.", true);
    await loadAccounts();
  } catch (error) { showMessage(document.getElementById("editMessage"), error.message); }
  finally { submitButton.disabled = false; }
});

document.getElementById("closeEdit").addEventListener("click", closeEditor);
document.getElementById("cancelEdit").addEventListener("click", closeEditor);
editBackdrop.addEventListener("click", (event) => { if (event.target === editBackdrop) closeEditor(); });
document.getElementById("refreshButton").addEventListener("click", loadAccounts);
document.getElementById("logoutButton").addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("account");
  window.location.href = "index.html";
});

const currentAccount = getSavedAccount();
if (!localStorage.getItem("token") || Number(currentAccount.role) !== 1) {
  window.location.href = "index.html";
} else {
  document.getElementById("accountLabel").textContent = currentAccount.name || currentAccount.fullname || currentAccount.email || "Quản trị viên";
  loadAccounts();
}
