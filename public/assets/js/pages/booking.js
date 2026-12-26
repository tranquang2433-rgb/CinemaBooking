const token = localStorage.getItem("token");
const accountLabel = document.getElementById("accountLabel");
const showtimeSelect = document.getElementById("showtimeSelect");
const seatLayout = document.getElementById("seatLayout");
const seatGrid = document.getElementById("seatGrid");
const bookingSummary = document.getElementById("bookingSummary");
const bookButton = document.getElementById("bookButton");
const bookingMessage = document.getElementById("bookingMessage");
const ticketsMessage = document.getElementById("ticketsMessage");
const ticketList = document.getElementById("ticketList");
const selectedSeats = new Map();
let activeShowtime = null;

let account = {};
try { account = JSON.parse(localStorage.getItem("account") || "{}"); } catch { account = {}; }
if (!token) window.location.replace("index.html");
accountLabel.textContent = account.name || account.fullname || account.email || "Tài khoản";

function displayDate(value) {
  if (!value) return "Chưa cập nhật";
  const date = new Date(String(value).includes("T") ? value : String(value).replace(" ", "T"));
  return Number.isNaN(date.getTime()) ? String(value) : new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function money(value) {
  return `${new Intl.NumberFormat("vi-VN").format(Number(value) || 0)} ₫`;
}

function showMessage(element, message = "", success = false) {
  element.textContent = message;
  element.classList.toggle("show", Boolean(message));
  element.classList.toggle("success", Boolean(message) && success);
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
  try { result = await response.json(); } catch { /* response may be empty */ }
  if (!response.ok) throw new Error(result.message || "Không thể thực hiện yêu cầu.");
  return result;
}

function updateSummary() {
  const seats = [...selectedSeats.values()];
  document.getElementById("selectedSeatsText").textContent = seats.length
    ? seats.map((seat) => seat.label).sort().join(", ")
    : "Chưa chọn ghế";
  document.getElementById("totalPrice").textContent = money((activeShowtime?.ticket_price || 0) * seats.length);
  bookButton.disabled = !seats.length;
}

async function loadSeats(showtimeId) {
  selectedSeats.clear();
  seatGrid.replaceChildren();
  showMessage(bookingMessage);
  seatLayout.hidden = true;
  bookingSummary.hidden = true;
  if (!showtimeId) return;
  try {
    const result = await request(`/api/bookings/seats/${encodeURIComponent(showtimeId)}`);
    const seats = result.data || [];
    if (!seats.length) {
      showMessage(bookingMessage, "Suất chiếu này chưa có sơ đồ ghế.");
      return;
    }
    const rows = new Map();
    seats.forEach((seat) => {
      const row = String(seat.seat_row || "?");
      if (!rows.has(row)) rows.set(row, []);
      rows.get(row).push(seat);
    });
    const rowNames = [...rows.keys()].sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
    const maxSeats = Math.max(...[...rows.values()].map((row) => row.length));
    seatGrid.style.gridTemplateColumns = `28px repeat(${maxSeats}, 25px)`;
    rowNames.forEach((rowName) => {
      const label = document.createElement("span");
      label.className = "seat-row-label";
      label.textContent = rowName;
      seatGrid.append(label);
      rows.get(rowName).sort((a, b) => Number(a.seat_number) - Number(b.seat_number)).forEach((seat) => {
        const button = document.createElement("button");
        const labelText = `${rowName}${seat.seat_number}`;
        const booked = seat.status !== "AVAILABLE";
        button.type = "button";
        button.className = `seat-button${booked ? " booked" : ""}${String(seat.seat_type || "").toLowerCase().includes("vip") ? " premium" : ""}`;
        button.textContent = seat.seat_number;
        button.title = `${labelText} · ${booked ? "Đã đặt" : "Còn trống"}`;
        button.setAttribute("aria-label", button.title);
        button.disabled = booked;
        button.addEventListener("click", () => {
          if (selectedSeats.has(String(seat.showtime_seat_id))) {
            selectedSeats.delete(String(seat.showtime_seat_id));
            button.classList.remove("selected");
          } else {
            selectedSeats.set(String(seat.showtime_seat_id), { id: seat.showtime_seat_id, label: labelText });
            button.classList.add("selected");
          }
          updateSummary();
        });
        seatGrid.append(button);
      });
    });
    seatLayout.hidden = false;
    bookingSummary.hidden = false;
    updateSummary();
  } catch (error) {
    showMessage(bookingMessage, error.message);
  }
}

async function loadShowtimes() {
  try {
    const result = await request("/api/showtimes");
    const showtimes = (result.data || []).filter((item) => item.status === "SCHEDULED");
    showtimeSelect.replaceChildren();
    if (!showtimes.length) {
      const option = new Option("Hiện chưa có suất chiếu", "");
      showtimeSelect.add(option);
      showtimeSelect.disabled = true;
      return;
    }
    showtimes.forEach((item) => {
      const option = new Option(`${item.movie_title || `Phim ${item.movie_id}`} · ${displayDate(item.start_time)} · ${item.room_name || `Phòng ${item.room_id}`} · ${money(item.ticket_price)}`, item.showtime_id);
      showtimeSelect.add(option);
    });
    const requestedId = new URLSearchParams(window.location.search).get("showtime");
    if (requestedId && showtimes.some((item) => String(item.showtime_id) === requestedId)) showtimeSelect.value = requestedId;
    activeShowtime = showtimes.find((item) => String(item.showtime_id) === showtimeSelect.value) || null;
    await loadSeats(showtimeSelect.value);
  } catch (error) {
    showtimeSelect.replaceChildren(new Option("Không tải được suất chiếu", ""));
    showtimeSelect.disabled = true;
    showMessage(bookingMessage, error.message);
  }
}

function createTicketCard(ticket) {
  const card = document.createElement("article");
  const cancelled = ticket.status === "CANCELLED";
  card.className = `ticket-card${cancelled ? " cancelled" : ""}`;
  const info = document.createElement("div");
  const title = document.createElement("h3");
  title.className = "ticket-title";
  title.textContent = ticket.movie_title || "Vé xem phim";
  const meta = document.createElement("p");
  meta.className = "ticket-meta";
  const seatNames = (ticket.seats || []).map((seat) => `${seat.seat_row}${seat.seat_number}`).join(", ") || "Chưa có thông tin ghế";
  [displayDate(ticket.start_time), ticket.room_name || "Chưa có thông tin phòng", `Ghế ${seatNames}`, money(ticket.total_amount)].forEach((value) => {
    const span = document.createElement("span");
    span.textContent = value;
    meta.append(span);
  });
  const code = document.createElement("span");
  code.className = "ticket-code";
  code.textContent = `MÃ VÉ: ${ticket.booking_code || "—"}`;
  info.append(title, meta, code);
  const actions = document.createElement("div");
  actions.className = "ticket-actions";
  const status = document.createElement("span");
  status.className = "ticket-status";
  status.textContent = cancelled ? "ĐÃ HỦY" : "ĐÃ XÁC NHẬN";
  actions.append(status);
  if (!cancelled) {
    const cancel = document.createElement("button");
    cancel.type = "button";
    cancel.className = "button button-outline";
    cancel.textContent = "Hủy vé";
    cancel.addEventListener("click", async () => {
      if (!window.confirm(`Hủy vé ${ticket.booking_code || "này"}?`)) return;
      cancel.disabled = true;
      try {
        await request(`/api/bookings/${encodeURIComponent(ticket.booking_id)}/cancel`, { method: "PUT" });
        showMessage(ticketsMessage, "Đã hủy vé và giải phóng ghế.", true);
        await loadTickets();
      } catch (error) {
        showMessage(ticketsMessage, error.message);
        cancel.disabled = false;
      }
    });
    actions.append(cancel);
  }
  card.append(info, actions);
  return card;
}

async function loadTickets() {
  showMessage(ticketsMessage);
  ticketList.replaceChildren();
  const loading = document.createElement("p");
  loading.className = "ticket-empty";
  loading.textContent = "Đang tải vé của bạn...";
  ticketList.append(loading);
  try {
    const result = await request("/api/bookings/me");
    const tickets = result.data || [];
    ticketList.replaceChildren();
    if (!tickets.length) {
      const empty = document.createElement("p");
      empty.className = "ticket-empty";
      empty.textContent = "Bạn chưa đặt vé nào. Chọn suất chiếu để bắt đầu.";
      ticketList.append(empty);
      return;
    }
    tickets.forEach((ticket) => ticketList.append(createTicketCard(ticket)));
  } catch (error) {
    ticketList.replaceChildren();
    showMessage(ticketsMessage, error.message);
  }
}

function selectTab(tab) {
  const tickets = tab === "tickets";
  document.getElementById("chooseTab").classList.toggle("active", !tickets);
  document.getElementById("ticketsTab").classList.toggle("active", tickets);
  document.getElementById("chooseTab").setAttribute("aria-selected", String(!tickets));
  document.getElementById("ticketsTab").setAttribute("aria-selected", String(tickets));
  document.getElementById("choosePanel").hidden = tickets;
  document.getElementById("ticketsPanel").hidden = !tickets;
  if (tickets) loadTickets();
}

showtimeSelect.addEventListener("change", () => {
  activeShowtime = null;
  request(`/api/showtimes/${encodeURIComponent(showtimeSelect.value)}`).then((result) => {
    activeShowtime = result.data || null;
    return loadSeats(showtimeSelect.value);
  }).catch((error) => showMessage(bookingMessage, error.message));
});
bookButton.addEventListener("click", async () => {
  if (!activeShowtime || !selectedSeats.size) return;
  bookButton.disabled = true;
  showMessage(bookingMessage);
  try {
    const result = await request("/api/bookings", {
      method: "POST",
      body: JSON.stringify({
        showtime_id: Number(activeShowtime.showtime_id),
        showtime_seat_ids: [...selectedSeats.values()].map((seat) => Number(seat.id)),
      }),
    });
    showMessage(bookingMessage, `Đặt vé thành công! Mã vé: ${result.data?.booking_code || "—"}`, true);
    await loadSeats(showtimeSelect.value);
    selectTab("tickets");
  } catch (error) {
    showMessage(bookingMessage, error.message);
    await loadSeats(showtimeSelect.value);
  } finally {
    bookButton.disabled = selectedSeats.size === 0;
  }
});
document.getElementById("chooseTab").addEventListener("click", () => selectTab("choose"));
document.getElementById("ticketsTab").addEventListener("click", () => selectTab("tickets"));
document.getElementById("refreshTickets").addEventListener("click", loadTickets);
document.getElementById("logoutButton").addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("account");
  window.location.href = "index.html";
});

if (token) loadShowtimes();
