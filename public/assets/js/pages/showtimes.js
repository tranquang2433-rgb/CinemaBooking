const rowsElement = document.getElementById("showtimeRows");
const pageMessage = document.getElementById("pageMessage");
const backdrop = document.getElementById("showtimeBackdrop");
const form = document.getElementById("showtimeForm");
let showtimes = [];
let movies = [];
let rooms = [];
let editingId = null;

function getAccount() {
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
      ...options.headers,
    },
  });
  let result = {};
  try { result = await response.json(); } catch { result = {}; }
  if (!response.ok) throw new Error(result.message || "Không thể thực hiện yêu cầu.");
  return result;
}

function dateParts(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  const text = String(value);
  if (/[zZ]|[+-]\d{2}:\d{2}$/.test(text)) return new Date(text);
  return new Date(text.replace(" ", "T"));
}

function inputDateTime(value) {
  const text = String(value || "");
  if (!/[zZ]|[+-]\d{2}:\d{2}$/.test(text)) return text.replace(" ", "T").slice(0, 16);
  const date = new Date(text);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}T${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function displayDateTime(value) {
  const date = dateParts(value);
  if (!date || Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function displayPrice(value) {
  const price = Number(value);
  return Number.isFinite(price) ? `${new Intl.NumberFormat("vi-VN").format(price)} ₫` : "—";
}

function statusInfo(status) {
  return {
    SCHEDULED: ["scheduled", "SCHEDULED"],
    COMPLETED: ["completed", "COMPLETED"],
    CANCELLED: ["cancelled", "CANCELLED"],
  }[status] || ["", status || "—"];
}

function visibleShowtimes() {
  const date = document.getElementById("filterDate").value;
  const status = document.getElementById("filterStatus").value;
  return showtimes.filter((item) => {
    const start = inputDateTime(item.start_time);
    return (!date || start.slice(0, 10) === date) && (!status || item.status === status);
  }).sort((a, b) => inputDateTime(a.start_time).localeCompare(inputDateTime(b.start_time)));
}

function renderShowtimes() {
  const visible = visibleShowtimes();
  document.getElementById("showtimeCount").textContent = `${visible.length} / ${showtimes.length} suất chiếu`;
  if (!visible.length) {
    rowsElement.innerHTML = '<tr><td colspan="8" class="empty-state">Không có suất chiếu phù hợp.</td></tr>';
    return;
  }

  rowsElement.innerHTML = visible.map((item) => {
    const [statusClass, label] = statusInfo(item.status);
    return `<tr>
      <td>#${item.showtime_id}</td>
      <td>${escapeHtml(item.movie_title || `Phim #${item.movie_id}`)}</td>
      <td>${escapeHtml(item.room_name || `Phòng #${item.room_id}`)}</td>
      <td>${displayDateTime(item.start_time)}</td>
      <td>${displayDateTime(item.end_time)}</td>
      <td>${displayPrice(item.ticket_price)}</td>
      <td><span class="status-chip ${statusClass}">${label}</span></td>
      <td><div class="row-actions"><button class="small-button" type="button" data-edit="${item.showtime_id}">Sửa</button>${item.status !== "CANCELLED" ? `<button class="small-button danger" type="button" data-cancel="${item.showtime_id}">Hủy</button>` : ""}<button class="small-button danger" type="button" data-delete="${item.showtime_id}">Xóa</button></div></td>
    </tr>`;
  }).join("");
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

async function loadShowtimes() {
  pageMessage.classList.remove("show", "success");
  rowsElement.innerHTML = '<tr><td colspan="8" class="empty-state">Đang tải dữ liệu...</td></tr>';
  try {
    const [timeResult, movieResult, roomResult] = await Promise.all([
      request("/api/admin/showtimes"),
      fetch("/api/movies").then(async (response) => { const result = await response.json(); if (!response.ok) throw new Error(result.message || "Không tải được danh sách phim."); return result; }),
      request("/api/admin/rooms"),
    ]);
    showtimes = timeResult.data || [];
    movies = (movieResult.data || []).filter((movie) => movie.status !== "ENDED");
    rooms = roomResult.data || [];
    renderMovieOptions();
    renderRoomOptions();
    renderShowtimes();
  } catch (error) {
    rowsElement.innerHTML = '<tr><td colspan="8" class="empty-state">Không tải được lịch chiếu.</td></tr>';
    document.getElementById("showtimeCount").textContent = "";
    showMessage(pageMessage, error.message);
  }
}

function renderMovieOptions(selectedId = "") {
  form.elements.movie_id.innerHTML = '<option value="">Chọn phim</option>' + movies.map((movie) => `<option value="${movie.movie_id}" ${String(movie.movie_id) === String(selectedId) ? "selected" : ""}>${escapeHtml(movie.title)}</option>`).join("");
}

function renderRoomOptions(selectedId = "") {
  form.elements.room_id.innerHTML = '<option value="">Chọn phòng</option>' + rooms.map((room) => `<option value="${room.room_id}" ${String(room.room_id) === String(selectedId) ? "selected" : ""}>${escapeHtml(room.room_name)}${room.status === "INACTIVE" ? " (ngừng hoạt động)" : ""}</option>`).join("");
}

function closeEditor() {
  backdrop.hidden = true;
  editingId = null;
  form.reset();
  form.elements.room_id.disabled = false;
  document.getElementById("editHint").textContent = "Thời gian bắt đầu phải ở tương lai. Phòng cần có ghế trước khi tạo suất.";
  document.getElementById("formMessage").classList.remove("show", "success");
}

function openEditor(showtime = null) {
  form.reset();
  document.getElementById("formMessage").classList.remove("show", "success");
  editingId = showtime ? showtime.showtime_id : null;
  document.getElementById("showtimeDialogTitle").textContent = showtime ? "Cập nhật suất chiếu" : "Thêm suất chiếu";
  renderMovieOptions(showtime?.movie_id);
  renderRoomOptions(showtime?.room_id);
  form.elements.room_id.disabled = Boolean(showtime);
  if (showtime) {
    form.elements.start_time.value = inputDateTime(showtime.start_time);
    form.elements.end_time.value = inputDateTime(showtime.end_time);
    form.elements.ticket_price.value = Number(showtime.ticket_price);
    form.elements.status.value = showtime.status;
    document.getElementById("editHint").textContent = "Không thể đổi phòng cho suất đã tạo. Nếu suất có đơn đặt vé, backend sẽ từ chối cập nhật.";
  }
  backdrop.hidden = false;
}

document.getElementById("addShowtimeButton").addEventListener("click", () => openEditor());
document.getElementById("closeShowtimeDialog").addEventListener("click", closeEditor);
document.getElementById("cancelShowtimeEdit").addEventListener("click", closeEditor);
backdrop.addEventListener("click", (event) => { if (event.target === backdrop) closeEditor(); });
document.getElementById("filterDate").addEventListener("change", renderShowtimes);
document.getElementById("filterStatus").addEventListener("change", renderShowtimes);

rowsElement.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit]");
  const cancelButton = event.target.closest("[data-cancel]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) {
    const showtime = showtimes.find((item) => String(item.showtime_id) === editButton.dataset.edit);
    if (showtime) openEditor(showtime);
    return;
  }
  if (cancelButton) {
    const showtime = showtimes.find((item) => String(item.showtime_id) === cancelButton.dataset.cancel);
    if (!showtime || !window.confirm(`Hủy suất chiếu #${showtime.showtime_id}?`)) return;
    cancelButton.disabled = true;
    try {
      await request(`/api/admin/showtimes/${showtime.showtime_id}/status`, { method: "PUT", body: JSON.stringify({ status: "CANCELLED" }) });
      await loadShowtimes();
      showMessage(pageMessage, "Đã hủy suất chiếu.", true);
    } catch (error) { showMessage(pageMessage, error.message); cancelButton.disabled = false; }
    return;
  }
  if (deleteButton) {
    const showtime = showtimes.find((item) => String(item.showtime_id) === deleteButton.dataset.delete);
    if (!showtime || !window.confirm(`Xóa suất chiếu #${showtime.showtime_id}?`)) return;
    deleteButton.disabled = true;
    try {
      await request(`/api/admin/showtimes/${showtime.showtime_id}`, { method: "DELETE" });
      await loadShowtimes();
      showMessage(pageMessage, "Đã xóa suất chiếu.", true);
    } catch (error) { showMessage(pageMessage, error.message); deleteButton.disabled = false; }
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const wasEditing = Boolean(editingId);
  const submitButton = form.querySelector('[type="submit"]');
  const values = new FormData(form);
  const startTime = values.get("start_time");
  const endTime = values.get("end_time");
  if (new Date(endTime) <= new Date(startTime)) {
    showMessage(document.getElementById("formMessage"), "Giờ kết thúc phải sau giờ bắt đầu.");
    return;
  }
  const body = {
    movie_id: Number(values.get("movie_id")),
    room_id: Number(editingId ? form.elements.room_id.value : values.get("room_id")),
    start_time: startTime,
    end_time: endTime,
    ticket_price: Number(values.get("ticket_price")),
    status: values.get("status"),
  };
  submitButton.disabled = true;
  try {
    await request(editingId ? `/api/admin/showtimes/${editingId}` : "/api/admin/showtimes", {
      method: editingId ? "PUT" : "POST",
      body: JSON.stringify(body),
    });
    closeEditor();
    await loadShowtimes();
    showMessage(pageMessage, wasEditing ? "Đã cập nhật suất chiếu." : "Đã tạo suất chiếu.", true);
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

const account = getAccount();
if (!localStorage.getItem("token") || Number(account.role) !== 1) {
  window.location.href = "index.html";
} else {
  document.getElementById("accountLabel").textContent = account.name || account.fullname || account.email || "Quản trị viên";
  loadShowtimes();
}
