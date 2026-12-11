import { pool } from "../config/database.js";

// 1. Lấy danh sách ghế theo phòng
export const findAllSeatsByRoom = async (roomId) => {
  const [rows] = await pool.query(
    `SELECT *
     FROM seats
     WHERE room_id = ?
     ORDER BY seat_row ASC, seat_number ASC`,
    [roomId],
  );

  return rows;
};

// 2. Tìm ghế theo ID
export const findSeatById = async (id) => {
  const [rows] = await pool.query(
    `SELECT *
     FROM seats
     WHERE seat_id = ?`,
    [id],
  );

  return rows[0];
};

// 3. Tìm ghế theo vị trí
export const findSeatByPosition = async (roomId, seatRow, seatNumber) => {
  const [rows] = await pool.query(
    `SELECT *
     FROM seats
     WHERE room_id = ?
       AND seat_row = ?
       AND seat_number = ?`,
    [roomId, seatRow, seatNumber],
  );

  return rows[0];
};

// 4. Kiểm tra vị trí ghế đã tồn tại
export const checkSeat = async (roomId, seatRow, seatNumber) => {
  const [rows] = await pool.query(
    `SELECT seat_id
     FROM seats
     WHERE room_id = ?
       AND seat_row = ?
       AND seat_number = ?`,
    [roomId, seatRow, seatNumber],
  );

  return rows.length > 0;
};

// 5. Thêm một ghế
export const createSeat = async ({
  room_id,
  seat_row,
  seat_number,
  seat_type = "STANDARD",
}) => {
  const [result] = await pool.query(
    `INSERT INTO seats (
        room_id,
        seat_row,
        seat_number,
        seat_type
     )
     VALUES (?, ?, ?, ?)`,
    [room_id, seat_row, seat_number, seat_type],
  );

  return result.insertId;
};

// 6. Thêm nhiều ghế
export const createMultiSeats = async (seats) => {
  if (!seats || seats.length === 0) {
    return { affectedRows: 0, firstInsertId: null };
  }
  const placeholders = seats.map(() => "(?,?,?,?)").join(", ");
  const values = seats.flatMap((s) => [
    s.room_id,
    s.seat_row,
    s.seat_number,
    s.seat_type,
  ]);
  const [result] = await pool.query(
    `INSERT INTO seats (room_id, seat_row, seat_number, seat_type)
     VALUES ${placeholders}`,
    values,
  );
  return {
    affectedRows: result.affectedRows,
    firstInsertId: result.insertId,
  };
};
// 7. Cập nhật ghế
export const updateSeat = async (id, { seat_row, seat_number, seat_type }) => {
  const [result] = await pool.query(
    `UPDATE seats
     SET seat_row = ?,
         seat_number = ?,
         seat_type = ?
     WHERE seat_id = ?`,
    [seat_row, seat_number, seat_type, id],
  );

  return result.affectedRows;
};

// 8. Cập nhật loại ghế
export const updateSeatType = async (id, seatType) => {
  const [result] = await pool.query(
    `UPDATE seats
     SET seat_type = ?
     WHERE seat_id = ?`,
    [seatType, id],
  );

  return result.affectedRows;
};

// 9. Xóa toàn bộ ghế trong phòng
export const deleteSeatsByRoomId = async (roomId) => {
  const [result] = await pool.query(
    `DELETE FROM seats
     WHERE room_id = ?`,
    [roomId],
  );

  return result.affectedRows;
};

// 10. Xóa một ghế
export const deleteSeat = async (id) => {
  const [result] = await pool.query(
    `DELETE FROM seats
     WHERE seat_id = ?`,
    [id],
  );

  return result.affectedRows;
};
