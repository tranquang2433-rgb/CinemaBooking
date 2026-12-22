const roomRows = document.getElementById("roomRows");
const pageMessage = document.getElementById("pageMessage");
const editBackdrop = document.getElementById("editBackdrop");
const roomForm = document.getElementById("roomForm");
let rooms = [];
let editingId = null;
let activeRoom = null;
let seats = [];
let editingSeatId = null;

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
      <td><div class="row-actions"><button class="small-button" type="button" data-seats="${escapeHtml(room.room_id)}">Quản lý ghế</button><button class="small-button" type="button" data-edit="${escapeHtml(room.room_id)}">Sửa</button><button class="small-button danger" type="button" data-delete="${escapeHtml(room.room_id)}">Xóa</button></div></td>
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

const seatBackdrop = document.getElementById("seatBackdrop");
const seatEditBackdrop = document.getElementById("seatEditBackdrop");
const bulkSeatBackdrop = document.getElementById("bulkSeatBackdrop");
const seatForm = document.getElementById("seatForm");

function seatTypeLabel(type) {
  return ({ STANDARD: "Thường", VIP: "VIP", COUPLE: "Đôi" })[type] || type || "Thường";
}

function renderSeats() {
  const map = document.getElementById("seatMap");
  document.getElementById("seatSummary").textContent = `${seats.length} ghế · ${activeRoom?.room_name || ""}`;
  map.replaceChildren();
  if (!seats.length) {
    const empty = document.createElement("p");
    empty.className = "seat-empty";
    empty.textContent = "Phòng này chưa có ghế. Hãy thêm ghế hoặc tạo sơ đồ nhanh.";
    map.append(empty);
    return;
  }
  const grouped = new Map();
  seats.forEach((seat) => {
    const row = String(seat.seat_row || "?");
    if (!grouped.has(row)) grouped.set(row, []);
    grouped.get(row).push(seat);
  });
  [...grouped.keys()].sort((a, b) => a.localeCompare(b, "vi", { numeric: true })).forEach((rowName) => {
    const row = document.createElement("div");
    row.className = "seat-row";
    const label = document.createElement("span");
    label.className = "seat-row-label";
    label.textContent = rowName;
    row.append(label);
    grouped.get(rowName).sort((a, b) => Number(a.seat_number) - Number(b.seat_number)).forEach((seat) => {
      const button = document.createElement("button");
      const type = String(seat.seat_type || "STANDARD").toUpperCase();
      button.type = "button";
      button.className = `seat-tile seat-${type.toLowerCase()}`;
      button.textContent = seat.seat_number;
      button.title = `${rowName}${seat.seat_number} · ${seatTypeLabel(type)} · bấm để chỉnh sửa`;
      button.setAttribute("aria-label", button.title);
      button.dataset.seatId = seat.seat_id;
      row.append(button);
    });
    map.append(row);
  });
}

async function loadSeats() {
  document.getElementById("seatMessage").classList.remove("show", "success");
  document.getElementById("seatSummary").textContent = "Đang tải ghế...";
  try {
    const response = await request(`/api/admin/seats/room/${activeRoom.room_id}`);
    seats = response.data || [];
    renderSeats();
  } catch (error) {
    seats = [];
    renderSeats();
    showMessage(document.getElementById("seatMessage"), error.message || "Không tải được sơ đồ ghế.");
  }
}

async function openSeatManager(room) {
  activeRoom = room;
  document.getElementById("seatDialogTitle").textContent = `Ghế · ${room.room_name}`;
  seatBackdrop.hidden = false;
  await loadSeats();
}

function closeSeatEditor() {
  seatEditBackdrop.hidden = true;
  editingSeatId = null;
  seatForm.reset();
  document.getElementById("seatFormMessage").classList.remove("show", "success");
}

function openSeatEditor(seat = null) {
  seatForm.reset();
  document.getElementById("seatFormMessage").classList.remove("show", "success");
  editingSeatId = seat ? seat.seat_id : null;
  document.getElementById("deleteCurrentSeat").hidden = !seat;
  document.getElementById("seatEditTitle").textContent = seat ? `Sửa ghế ${seat.seat_row}${seat.seat_number}` : "Thêm ghế";
  if (seat) {
    seatForm.elements.seat_row.value = seat.seat_row || "";
    seatForm.elements.seat_number.value = seat.seat_number || "";
    seatForm.elements.seat_type.value = seat.seat_type || "STANDARD";
  }
  seatEditBackdrop.hidden = false;
}

async function closeBulkEditor() {
  bulkSeatBackdrop.hidden = true;
  document.getElementById("bulkSeatMessage").classList.remove("show", "success");
}

document.getElementById("closeSeats").addEventListener("click", () => { seatBackdrop.hidden = true; });
seatBackdrop.addEventListener("click", (event) => { if (event.target === seatBackdrop) seatBackdrop.hidden = true; });
document.getElementById("closeSeatEdit").addEventListener("click", closeSeatEditor);
document.getElementById("cancelSeatEdit").addEventListener("click", closeSeatEditor);
seatEditBackdrop.addEventListener("click", (event) => { if (event.target === seatEditBackdrop) closeSeatEditor(); });
document.getElementById("addSingleSeat").addEventListener("click", () => openSeatEditor());
document.getElementById("openBulkSeats").addEventListener("click", () => { document.getElementById("bulkSeatMessage").classList.remove("show", "success"); bulkSeatBackdrop.hidden = false; });
document.getElementById("closeBulkSeats").addEventListener("click", closeBulkEditor);
document.getElementById("cancelBulkSeats").addEventListener("click", closeBulkEditor);
bulkSeatBackdrop.addEventListener("click", (event) => { if (event.target === bulkSeatBackdrop) closeBulkEditor(); });

document.getElementById("seatMap").addEventListener("click", async (event) => {
  const button = event.target.closest("[data-seat-id]");
  if (!button) return;
  const seat = seats.find((item) => String(item.seat_id) === button.dataset.seatId);
  if (!seat) return;
  openSeatEditor(seat);
});

document.getElementById("deleteCurrentSeat").addEventListener("click", async () => {
  const seat = seats.find((item) => String(item.seat_id) === String(editingSeatId));
  if (!seat || !window.confirm(`Xóa ghế ${seat.seat_row}${seat.seat_number}?`)) return;
  try {
    await request(`/api/admin/seats/${seat.seat_id}`, { method: "DELETE" });
    closeSeatEditor();
    await loadSeats();
    showMessage(document.getElementById("seatMessage"), "Đã xóa ghế.", true);
  } catch (error) { showMessage(document.getElementById("seatFormMessage"), error.message); }
});

seatForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submit = seatForm.querySelector('[type="submit"]');
  const wasEditing = Boolean(editingSeatId);
  const values = new FormData(seatForm);
  const body = { seat_row: values.get("seat_row").trim().toUpperCase(), seat_number: Number(values.get("seat_number")), seat_type: values.get("seat_type") };
  if (!body.seat_row || body.seat_number < 1) { showMessage(document.getElementById("seatFormMessage"), "Hãy nhập hàng ghế và số ghế hợp lệ."); return; }
  if (!editingSeatId) body.room_id = activeRoom.room_id;
  submit.disabled = true;
  try {
    await request(editingSeatId ? `/api/admin/seats/${editingSeatId}` : "/api/admin/seats", { method: editingSeatId ? "PUT" : "POST", body: JSON.stringify(body) });
    closeSeatEditor();
    await loadSeats();
    showMessage(document.getElementById("seatMessage"), wasEditing ? "Đã cập nhật ghế." : "Đã thêm ghế.", true);
  } catch (error) { showMessage(document.getElementById("seatFormMessage"), error.message); }
  finally { submit.disabled = false; }
});

document.getElementById("bulkSeatForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = form.querySelector('[type="submit"]');
  const values = new FormData(form);
  const rows = values.get("rows").split(",").map((row) => row.trim().toUpperCase()).filter(Boolean);
  const body = { room_id: activeRoom.room_id, rows, seats_per_row: Number(values.get("seats_per_row")) };
  if (!rows.length || body.seats_per_row < 1 || rows.length * body.seats_per_row > 100) { showMessage(document.getElementById("bulkSeatMessage"), "Số hàng và số ghế mỗi hàng không hợp lệ (tối đa 100 ghế). "); return; }
  submit.disabled = true;
  try {
    const result = await request("/api/admin/seats/multi", { method: "POST", body: JSON.stringify(body) });
    await closeBulkEditor();
    await loadSeats();
    showMessage(document.getElementById("seatMessage"), result.message || "Đã tạo sơ đồ ghế.", true);
  } catch (error) { showMessage(document.getElementById("bulkSeatMessage"), error.message); }
  finally { submit.disabled = false; }
});

roomRows.addEventListener("click", async (event) => {
  const seatsButton = event.target.closest("[data-seats]");
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (seatsButton) {
    const room = rooms.find((item) => String(item.room_id) === seatsButton.dataset.seats);
    if (room) await openSeatManager(room);
    return;
  }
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
