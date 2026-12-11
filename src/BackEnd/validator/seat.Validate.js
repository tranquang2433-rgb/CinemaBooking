import { validationResult } from "./validateResult.js";

const SEAT_TYPES = ["STANDARD", "VIP", "COUPLE"];
const VALID_ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
const MAX_SEATS_PER_ROW = 10;
const MAX_SEATS = 100;
const VIP_ROW = ["I"];
const COUPLE_ROW = ["J"];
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
//Kiểm tra loại ghế
export const defaultSeatTypeByRow = (row) => {
  if (VIP_ROW.includes(row)) return "VIP";
  if (COUPLE_ROW.includes(row)) return "COUPLE";
  return "STANDARD";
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

  if (
    seatType !== undefined &&
    seatType !== null &&
    !SEAT_TYPES.includes(seatType)
  ) {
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
//Kiểm tra dữ liệu của chức năng thêm  1 loạt ghế
export const validateCreateMultiSeatData = (data) => {
  const result = validationResult();

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    result.valid = false;
    result.errors.push("Du lieu ghe khong hop le");
    return { ...result, parsedRows: [], seatsPerRow: 0 };
  }

  const { room_id, rows, seats_per_row } = data;

  if (!isPositiveInteger(room_id)) {
    result.valid = false;
    result.errors.push("Ma phong chieu khong hop le");
  }

  let parsedRows = [...VALID_ROWS];
  if (rows !== undefined) {
    if (!Array.isArray(rows) || rows.length === 0) {
      result.valid = false;
      result.errors.push("Danh sach hang ghe khong hop le");
    } else {
      const seen = new Set();
      let rowsValid = true;
      for (const r of rows) {
        if (typeof r !== "string" || r.trim() === "") {
          rowsValid = false;
          result.errors.push("Hang ghe khong hop le");
          break;
        }
        const upper = r.trim().toUpperCase();
        if (!VALID_ROWS.includes(upper)) {
          rowsValid = false;
          result.errors.push(
            `Hang ghe "${r}" khong hop le (chi chap nhan A-J)`,
          );
          break;
        }
        if (seen.has(upper)) {
          rowsValid = false;
          result.errors.push(`Hang ghe "${r}" bi trung lap`);
          break;
        }
        seen.add(upper);
      }
      if (rowsValid) parsedRows = [...seen];
    }
  }

  let seatsPerRow = MAX_SEATS_PER_ROW;
  if (seats_per_row !== undefined) {
    if (
      !isPositiveInteger(seats_per_row) ||
      Number(seats_per_row) > MAX_SEATS_PER_ROW
    ) {
      result.valid = false;
      result.errors.push(`So ghe moi hang phai tu 1 den ${MAX_SEATS_PER_ROW}`);
    } else {
      seatsPerRow = Number(seats_per_row);
    }
  }

  if (result.valid) {
    const total = parsedRows.length * seatsPerRow;
    if (total > MAX_SEATS) {
      result.valid = false;
      result.errors.push(
        `Tong so ghe khong duoc vuot qua ${MAX_SEATS} (hien tai: ${total})`,
      );
    }
  }

  result.valid = result.errors.length === 0;

  return {
    ...result,
    parsedRows,
    seatsPerRow,
  };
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
