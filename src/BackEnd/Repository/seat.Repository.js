import { pool } from "../config/database.js";

// 1. Lấy danh sách tất cả ghế theo phòng chiếu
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

// 4. Thêm ghế
export const createSeat = async ({
  room_id,
  seat_row,
  seat_number,
  seat_type,
}) => {
  const [result] = await pool.query(
    `INSERT INTO seats (room_id, seat_row, seat_number, seat_type)
     VALUES (?, ?, ?, ?)`,
    [room_id, seat_row, seat_number, seat_type],
  );

  return result.insertId;
};

// 5. Cập nhật ghế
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

// 6. Xóa ghế
export const deleteSeat = async (id) => {
  const [result] = await pool.query(
    `DELETE FROM seats
     WHERE seat_id = ?`,
    [id],
  );

export const findAllSeatsByRoomId = async (room_id) => {
  const [rows] = await pool.query(
    `
        SELECT seat_id,room_id,seat_row,seat_number,seat_type
        FROM seats
        WHERE room_id=?
        ORDER BY seat_row ASC, seat_number ASC
        `,
    [room_id],
  );
  return rows;
};

export const findSeatById = async (seat_id) => {
  const [rows] = await pool.query(
    `
        SELECT seat_id,room_id,seat_row,seat_number,seat_type
        FROM seats
        WHERE seat_id=?
        `,
    [seat_id],
  );
  return rows[0];
};

export const checkSeat = async (room_id, seat_row, seat_number) => {
  const [rows] = await pool.query(
    `
    SELECT seat_id FROM seats WHERE room_id=? AND seat_row=? AND seat_number=?
    `,
    [room_id, seat_row, seat_number],
  );
  return rows.length > 0;
};

export const createSingleSeat = async ({
  room_id,
  seat_row,
  seat_number,
  seat_type = "STANDARD",
}) => {
  const [result] = await pool.query(
    `
    INSERT INTO seats(room_id,seat_row,seat_number,seat_type)
    VALUES(?,?,?,?)
    `,
    [room_id, seat_row, seat_number, seat_type],
  );
  return result.insertId;
};

export const createMultiSeats = async (seatsList) => {
  const list = seatsList.map(
    ({ room_id, seat_row, seat_number, seat_type }) => [
      room_id,
      seat_row,
      seat_number,
      seat_type,
    ],
  );
  const [result] = await pool.query(
    `
        INSERT INTO seats(room_id,seat_row,seat_number,seat_type)
        VALUES ?
        `,
    [room_id, seat_row, seat_number, seat_type],
  );
  return result.affectedRows;
};

export const updateSeat = async (
  seat_id,
  { seat_row, seat_number, seat_type },
) => {
  const [result] = await pool.query(
    `
        UPDATE seats SET 
        seat_row=?,
        seat_number=?,
        seat_type=?
        WHERE seat_id=?
        `,
    [seat_row, seat_number, seat_type, seat_id],
  );
  return result.affectedRows;
};

export const updateSeatType = async (seat_id, seat_type) => {
  const [result] = await pool.query(
    `
        UPDATE seats SET seat_type = ?
        WHERE seat_id=?
        `,
    [seat_type, seat_id],
  );
  return result.affectedRows;
};

export const deleteSeatsByRoomId = async (room_id) => {
  const [result] = await pool.query(
    `
        DELETE FROM seats WHERE room_id=?
        `,
    [room_id],
  );
  return result.affectedRows;
};

export const deleteSeat = async (seat_id) => {
  const [result] = await pool.query(
    `
        DELETE FROM seats WHERE seat_id=?
        `,
    [seat_id],
  );
  return result.affectedRows;
};
