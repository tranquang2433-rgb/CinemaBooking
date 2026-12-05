import {
  findAllSeatsByRoom,
  findSeatById,
  findSeatByPosition,
  createSeat,
  updateSeat,
  deleteSeat,
} from "../Repository/seat.Repository.js";

import { findRoomById } from "../Repository/room.Repository.js";

import { AppErrors } from "../validator/AppErrors.js";
import { validateId } from "../validator/account.Validate.js";

import {
  validateCreateSeatData,
  validateUpdateSeatData,
  validateSeatRow,
  validateSeatNumber,
} from "../validator/seat.Validate.js";

// Kiểm tra ID và chuyển thành Number
const getValidId = (id) => {
  const result = validateId(id);

  if (!result.valid) {
    throw new AppErrors(result.errors.join(", "), 400);
  }

  return Number(id);
};

// 1. Lấy danh sách ghế theo phòng
export const getAllSeatsByRoom = async (roomId) => {
  const validRoomId = getValidId(roomId);

  const room = await findRoomById(validRoomId);

  if (!room) {
    throw new AppErrors("Phòng chiếu không tồn tại", 404);
  }

  return await findAllSeatsByRoom(validRoomId);
};

// 2. Tìm ghế theo ID
export const getSeatById = async (id) => {
  const validId = getValidId(id);

  const seat = await findSeatById(validId);

  if (!seat) {
    throw new AppErrors("Ghế không tồn tại", 404);
  }

  return seat;
};

// 3. Tìm ghế theo vị trí
export const getSeatByPosition = async (roomId, seatRow, seatNumber) => {
  const validRoomId = getValidId(roomId);

  const rowValidation = validateSeatRow(seatRow);

  if (!rowValidation.valid) {
    throw new AppErrors(rowValidation.errors.join(", "), 400);
  }

  const numberValidation = validateSeatNumber(seatNumber);

  if (!numberValidation.valid) {
    throw new AppErrors(numberValidation.errors.join(", "), 400);
  }

  const room = await findRoomById(validRoomId);

  if (!room) {
    throw new AppErrors("Phòng chiếu không tồn tại", 404);
  }

  const seat = await findSeatByPosition(
    validRoomId,
    seatRow.trim(),
    Number(seatNumber),
  );

  if (!seat) {
    throw new AppErrors("Ghế không tồn tại", 404);
  }

  return seat;
};

// 4. Thêm ghế
export const addSeat = async (seatData) => {
  const validation = validateCreateSeatData(seatData);

  if (!validation.valid) {
    throw new AppErrors(validation.errors.join(", "), 400);
  }

  const { room_id, seat_row, seat_number, seat_type } = seatData;

  const validRoomId = Number(room_id);

  const room = await findRoomById(validRoomId);

  if (!room) {
    throw new AppErrors("Phòng chiếu không tồn tại", 404);
  }

  const existingSeat = await findSeatByPosition(
    validRoomId,
    seat_row.trim(),
    Number(seat_number),
  );

  if (existingSeat) {
    throw new AppErrors("Vị trí ghế đã tồn tại", 409);
  }

  return await createSeat({
    room_id: validRoomId,
    seat_row: seat_row.trim(),
    seat_number: Number(seat_number),
    seat_type: seat_type ?? "STANDARD",
  });
};

// 5. Cập nhật ghế
export const editSeat = async (id, seatData) => {
  const validId = getValidId(id);

  const seat = await findSeatById(validId);

  if (!seat) {
    throw new AppErrors("Ghế không tồn tại", 404);
  }

  const validation = validateUpdateSeatData(seatData);

  if (!validation.valid) {
    throw new AppErrors(validation.errors.join(", "), 400);
  }

  const { seat_row, seat_number, seat_type } = seatData;

  const existingSeat = await findSeatByPosition(
    seat.room_id,
    seat_row.trim(),
    Number(seat_number),
  );

  if (existingSeat && Number(existingSeat.seat_id) !== validId) {
    throw new AppErrors("Vị trí ghế đã tồn tại", 409);
  }

  await updateSeat(validId, {
    seat_row: seat_row.trim(),
    seat_number: Number(seat_number),
    seat_type: seat_type ?? seat.seat_type,
  });

  return true;
};

// 6. Xóa ghế
export const removeSeat = async (id) => {
  const validId = getValidId(id);

  const seat = await findSeatById(validId);

  if (!seat) {
    throw new AppErrors("Ghế không tồn tại", 404);
  }

  await deleteSeat(validId);

  return true;
};
