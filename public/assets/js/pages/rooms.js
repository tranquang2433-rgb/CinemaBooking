const roomRows = document.getElementById("roomRows");
const pageMessage = document.getElementById("pageMessage");
const editBackdrop = document.getElementById("editBackdrop");
const roomForm = document.getElementById("roomForm");
let rooms = [];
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
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      ...options.headers
    }
  });
  let result = {};
  try { result = await response.json(); } catch { result = {}; }
  if (!response.ok) throw new Error(result.message || result.error || "Không thể thực hiện yêu cầu.");
  return result;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function renderRooms() {
  document.getElementById("roomCount").textContent = `${rooms.length} phòng`;
  if (!rooms.length) {
    roomRows.innerHTML = '<tr><td colspan="5" class="empty-state">Chưa có phòng chiếu nào.</td></tr>';
    return;
  }
  roomRows.innerHTML = rooms.map((room) => {
    const inactive = room.status === "INACTIVE";
    return `<tr>
      <td>#${escapeHtml(room.room_id)}</td><td>${escapeHtml(room.room_name || "—")}</td>
      <td>${escapeHtml(room.description || "—")}</td>
      <td><span class="status-chip ${inactive ? "inactive" : ""}">${inactive ? "Ngừng hoạt động" : "Đang hoạt động"}</span></td>
      <td><div class="row-actions"><button class="small-button" type="button" data-edit="${escapeHtml(room.room_id)}">Sửa</button><button class="small-button danger" type="button" data-delete="${escapeHtml(room.room_id)}">Xóa</button></div></td>
    </tr>`;
  }).join("");
}

async function loadRooms() {
  pageMessage.classList.remove("show", "success");
  roomRows.innerHTML = '<tr><td colspan="5" class="empty-state">Đang tải dữ liệu...</td></tr>';
  try {
    const response = await request("/api/admin/rooms");
    rooms = response.data || [];
    renderRooms();
  } catch (error) {
    roomRows.innerHTML = '<tr><td colspan="5" class="empty-state">Không tải được danh sách phòng.</td></tr>';
    document.getElementById("roomCount").textContent = "";
    showMessage(pageMessage, error.message);
  }
}

function closeEditor() {
  editBackdrop.hidden = true;
  editingId = null;
  roomForm.reset();
  document.getElementById("formMessage").classList.remove("show", "success");
}

function openEditor(room = null) {
  roomForm.reset();
  document.getElementById("formMessage").classList.remove("show", "success");
  editingId = room ? room.room_id : null;
  document.getElementById("editTitle").textContent = room ? "Cập nhật phòng" : "Thêm phòng";
  if (room) {
    roomForm.elements.room_name.value = room.room_name || "";
    roomForm.elements.description.value = room.description || "";
    roomForm.elements.status.value = room.status || "ACTIVE";
  }
  editBackdrop.hidden = false;
}

document.getElementById("addRoomButton").addEventListener("click", () => openEditor());
document.getElementById("closeEdit").addEventListener("click", closeEditor);
document.getElementById("cancelEdit").addEventListener("click", closeEditor);
editBackdrop.addEventListener("click", (event) => { if (event.target === editBackdrop) closeEditor(); });
document.getElementById("refreshButton").addEventListener("click", loadRooms);

roomRows.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) {
    const room = rooms.find((item) => String(item.room_id) === editButton.dataset.edit);
    if (room) openEditor(room);
  }
  if (deleteButton) {
    const room = rooms.find((item) => String(item.room_id) === deleteButton.dataset.delete);
    if (!room || !window.confirm(`Xóa phòng “${room.room_name}”?`)) return;
    deleteButton.disabled = true;
    try {
      await request(`/api/admin/rooms/${room.room_id}`, { method: "DELETE" });
      await loadRooms();
      showMessage(pageMessage, "Đã xóa phòng.", true);
    } catch (error) {
      showMessage(pageMessage, error.message);
      deleteButton.disabled = false;
    }
  }
});

roomForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = roomForm.querySelector('[type="submit"]');
  const wasEditing = Boolean(editingId);
  const values = new FormData(roomForm);
  const room = {
    room_name: values.get("room_name").trim(),
    description: values.get("description").trim() || null,
    status: values.get("status")
  };
  submitButton.disabled = true;
  try {
    const path = editingId ? `/api/admin/rooms/${editingId}` : "/api/admin/rooms";
    await request(path, { method: editingId ? "PUT" : "POST", body: JSON.stringify(room) });
    closeEditor();
    await loadRooms();
    showMessage(pageMessage, wasEditing ? "Phòng đã được cập nhật." : "Đã thêm phòng.", true);
  } catch (error) {
    showMessage(document.getElementById("formMessage"), error.message);
  } finally {
    submitButton.disabled = false;
  }
});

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
  loadRooms();
}
