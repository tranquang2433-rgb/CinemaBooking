import { validationResult } from "./validateResult.js";
const SHOWTIME_STATUSES = ["SCHEDULED", "COMPLETED", "CANCELLED"];
//Kiem tra so nguyen duong
const isPositiveInteger = (value) => {
  if (
    (typeof value !== "number" && typeof value !== "string") ||
    (typeof value === "string" && value.trim() === "")
  ) {
    return false;
  }
  const num = Number(value);
  return Number.isSafeInteger(num) && num > 0;
};
//Kiem tra gia ve
const isValidTicketPrice = (value) => {
  if (
    (typeof value !== "number" && typeof value !== "string") ||
    (typeof value === "string" && value.trim() === "")
  ) {
    return false;
  }
  const price = Number(value);
  return Number.isFinite(price) && price > 0;
};
//kierm tra dinh dang ngay YYYY-MM-DD
const isValidDate = (date) => {
  if (typeof date !== "string") {
    return false;
  }
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(date.trim())) {
    return false;
  }
  const [year, month, day] = date.trim().split("-").map(Number);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));
  return (
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day
  );
};
//kiem tra ngay gio
const isValidDateTime = (value) => {
  if (typeof value !== "string" || value.trim() === "") {
    return false;
  }
  const regex =
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})?$/;
  const match = value.trim().match(regex);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = match[6] ? Number(match[6]) : 0;
  if (hour > 23 || minute > 59 || second > 59) {
    return false;
  }
  const checkDate = new Date(Date.UTC(year, month - 1, day));
  if (
    checkDate.getUTCFullYear() !== year ||
    checkDate.getUTCMonth() !== month - 1 ||
    checkDate.getUTCDate() !== day
  ) {
    return false;
  }
  return !Number.isNaN(new Date(value.trim()).getTime());
};
//1.Kiem tra id suat chieu
export const validateShowtimeId = (id, label = "Ma suat chieu") => {
  const result = validationResult();
  if (!isPositiveInteger(id)) {
    result.valid = false;
    result.errors.push(`${label} khong hop le`);
  }
  return result;
};
//2. kiem tra ngay trong sql
export const validateShowtimeDateQuery = (date) => {
  const result = validationResult();
  if (
    date !== undefined &&
    date !== null &&
    date !== "" &&
    !isValidDate(date)
  ) {
    result.valid = false;
    result.errors.push("Ngay loc suat chieu khong hop le(YYYY-MM-DD)");
  }
  return result;
};
//3. kiem tra trang thai  suat chieu
export const validateShowtimeStatus = (status) => {
  const result = validationResult();
  if (!SHOWTIME_STATUSES.includes(status)) {
    result.valid = false;
    result.errors.push("Trang thai suat chieu khong hop le");
  }
  return result;
};
//4. kiem tra du lieu suat chieu
export const validateCreateShowtimeData = (showtimeData) => {
  const result = validationResult();
  if (
    !showtimeData ||
    typeof showtimeData !== "object" ||
    Array.isArray(showtimeData)
  ) {
    result.valid = false;
    result.errors.push("Du lieu suat chieu khong hop le");
    return result;
  }
  const { movie_id, room_id, start_time, end_time, ticket_price, status } =
    showtimeData;
  if (!isPositiveInteger(movie_id)) {
    result.valid = false;
    result.errors.push("Ma phim khong hop le");
  }
  if (!isPositiveInteger(room_id)) {
    result.valid = false;
    result.errors.push("Ma phong chieu khong hop le");
  }
  const startValid = isValidDateTime(start_time);
  if (!startValid) {
    result.valid = false;
    result.errors.push("Thoi gian bat dau chieu khong hop le");
  }
  const endValid = isValidDateTime(end_time);
  if (!endValid) {
    result.valid = false;
    result.errors.push("Thoi gian ket thuc khong hop le");
  }

  if (startValid && endValid) {
    if (new Date(end_time).getTime() <= new Date(start_time).getTime()) {
      result.valid = false;
      result.errors.push("Thoi gian ket thuc phai sau thoi gian bat dau");
    }
  }
  if (!isValidTicketPrice(ticket_price)) {
    result.valid = false;
    result.errors.push("Gia ve phai la so duong");
  }
  if (
    status !== undefined &&
    status !== null &&
    !SHOWTIME_STATUSES.includes(status)
  ) {
    result.valid = false;
    result.errors.push("Trang thai suat chieu khong hop le");
  }
  result.valid = result.errors.length === 0;
  return result;
};
//5. Kiem tra du lieu cap nhat suat chieu
export const validateUpdateShowtimeData = (showtimeData) => {
  const result = validationResult();

  if (
    !showtimeData ||
    typeof showtimeData !== "object" ||
    Array.isArray(showtimeData)
  ) {
    result.valid = false;
    result.errors.push("Du lieu suat chieu khong hop le");
    return result;
  }

  const { movie_id, room_id, start_time, end_time, ticket_price, status } =
    showtimeData;

  if (!isPositiveInteger(movie_id)) {
    result.valid = false;
    result.errors.push("Ma phim khong hop le");
  }

  if (!isPositiveInteger(room_id)) {
    result.valid = false;
    result.errors.push("Ma phong chieu khong hop le");
  }

  const startValid = isValidDateTime(start_time);
  if (!startValid) {
    result.valid = false;
    result.errors.push("Thoi gian bat dau chieu khong hop le");
  }

  const endValid = isValidDateTime(end_time);
  if (!endValid) {
    result.valid = false;
    result.errors.push("Thoi gian ket thuc chieu khong hop le");
  }
  if (startValid && endValid) {
    if (new Date(end_time).getTime() <= new Date(start_time).getTime()) {
      result.valid = false;
      result.errors.push("Thoi gian ket thuc phai sau thoi gian bat dau");
    }
  }

  if (!isValidTicketPrice(ticket_price)) {
    result.valid = false;
    result.errors.push("Gia ve phai la so duong");
  }

  // Khi cập nhật toàn bộ bản ghi (PUT), bắt buộc trạng thái phải hợp lệ
  if (!SHOWTIME_STATUSES.includes(status)) {
    result.valid = false;
    result.errors.push("Trang thai suat chieu khong hop le");
  }

  result.valid = result.errors.length === 0;
  return result;
};
