import { validationResult } from "./validateResult.js";

const SEAT_TYPES = ["STANDARD", "VIP", "COUPLE"];

// Kiểm tra số nguyên dương
const isPositiveInteger = (value) => {
  if (
    (typeof value !== "number" && typeof value !== "string") ||
    (typeof value === "string" && value.trim() === "")
  ) {
    return false;
  }

  return Number.isSafeInteger(Number(value)) && Number(value) > 0;
};

// Kiểm tra hàng ghế
export const validateSeatRow = (seatRow) => {
  const result = validationResult();

  if (
    typeof seatRow !== "string" ||
    seatRow.trim() === "" ||
    seatRow.trim().length > 5
  ) {
    result.valid = false;
    result.errors.push("Hang ghe khong hop le");
  }

  return result;
};

// Kiểm tra số ghế
export const validateSeatNumber = (seatNumber) => {
  const result = validationResult();

  if (!isPositiveInteger(seatNumber)) {
    result.valid = false;
    result.errors.push("So ghe khong hop le");
  }

  return result;
};

// Kiểm tra loại ghế
export const validateSeatType = (seatType) => {
  const result = validationResult();

  if (seatType != null && !SEAT_TYPES.includes(seatType)) {
    result.valid = false;
    result.errors.push("Loai ghe khong hop le");
  }

  return result;
};

// Kiểm tra dữ liệu thêm ghế
export const validateCreateSeatData = (seatData) => {
  const result = validationResult();

  if (!seatData || typeof seatData !== "object" || Array.isArray(seatData)) {
    result.valid = false;
    result.errors.push("Du lieu ghe khong hop le");
    return result;
  }

  const { room_id, seat_row, seat_number, seat_type } = seatData;

  if (!isPositiveInteger(room_id)) {
    result.valid = false;
    result.errors.push("Ma phong chieu khong hop le");
  }

  const rowResult = validateSeatRow(seat_row);
  const numberResult = validateSeatNumber(seat_number);
  const typeResult = validateSeatType(seat_type);

  result.errors.push(
    ...rowResult.errors,
    ...numberResult.errors,
    ...typeResult.errors,
  );

  result.valid = result.errors.length === 0;

  return result;
};

// Kiểm tra dữ liệu cập nhật ghế
export const validateUpdateSeatData = (seatData) => {
  const result = validationResult();

  if (!seatData || typeof seatData !== "object" || Array.isArray(seatData)) {
    result.valid = false;
    result.errors.push("Du lieu ghe khong hop le");
    return result;
  }

  const { seat_row, seat_number, seat_type } = seatData;

  const rowResult = validateSeatRow(seat_row);
  const numberResult = validateSeatNumber(seat_number);
  const typeResult = validateSeatType(seat_type);

  result.errors.push(
    ...rowResult.errors,
    ...numberResult.errors,
    ...typeResult.errors,
  );

  result.valid = result.errors.length === 0;

  return result;
};
