import { validationResult } from "./validateResult.js";

const BOOKING_STATUSES = ["CONFIRMED", "CANCELLED"];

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

const isValidBookingCode = (code) => {
  if (typeof code !== "string") {
    return false;
  }
  const trimmedCode = code.trim();
  return trimmedCode.length > 0 && trimmedCode.length <= 50;
};

export const validateBookingId = (id, label = "Ma don dat ve") => {
  const result = validationResult();
  if (!isPositiveInteger(id)) {
    result.valid = false;
    result.errors.push(`${label} khong hop le`);
  }
  return result;
};

export const validateBookingCode = (bookingCode) => {
  const result = validationResult();
  if (!isValidBookingCode(bookingCode)) {
    result.valid = false;
    result.errors.push("Ma dat ve khong hop le");
  }
  return result;
};

export const validateBookingStatus = (status) => {
  const result = validationResult();
  if (!BOOKING_STATUSES.includes(status)) {
    result.valid = false;
    result.errors.push("Trang thai don dat ve khong hop le");
  }
  return result;
};

export const validateCreateBookingData = (bookingData) => {
  const result = validationResult();

  if (
    !bookingData ||
    typeof bookingData !== "object" ||
    Array.isArray(bookingData)
  ) {
    result.valid = false;
    result.errors.push("Du lieu dat ve khong hop le");
    return result;
  }

  const { showtime_id, showtime_seat_ids } = bookingData;

  if (!isPositiveInteger(showtime_id)) {
    result.valid = false;
    result.errors.push("Ma suat chieu khong hop le");
  }

  if (!Array.isArray(showtime_seat_ids) || showtime_seat_ids.length === 0) {
    result.valid = false;
    result.errors.push("Danh sach ghe khong hop le");
  } else {
    const allValidIds = showtime_seat_ids.every((id) => isPositiveInteger(id));
    if (!allValidIds) {
      result.valid = false;
      result.errors.push("Danh sach ghe chua ma ghe khong hop le");
    }

    const uniqueIds = new Set(showtime_seat_ids.map((id) => Number(id)));
    if (uniqueIds.size !== showtime_seat_ids.length) {
      result.valid = false;
      result.errors.push("Danh sach ghe bi trung lap");
    }
  }

  result.valid = result.errors.length === 0;
  return result;
};

export const validateUpdateBookingStatusData = (bookingData) => {
  const result = validationResult();

  if (
    !bookingData ||
    typeof bookingData !== "object" ||
    Array.isArray(bookingData)
  ) {
    result.valid = false;
    result.errors.push("Du lieu cap nhat trang thai khong hop le");
    return result;
  }

  const { status } = bookingData;

  if (!BOOKING_STATUSES.includes(status)) {
    result.valid = false;
    result.errors.push("Trang thai don dat ve khong hop le");
  }

  result.valid = result.errors.length === 0;
  return result;
};
