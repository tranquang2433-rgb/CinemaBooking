import { pool } from "../config/database.js";

// 1. Lấy danh sách tất cả phòng
export const findAllRooms = async () => {
  const [rows] = await pool.query(
    `SELECT *
     FROM rooms
     ORDER BY room_id DESC`,
  );

  return rows;
};

// 2. Lấy danh sách phòng kèm tổng số ghế
export const findAllRoomsAndSeats = async () => {
  const [rows] = await pool.query(
    `SELECT
        r.room_id,
        r.room_name,
        r.description,
        r.status,
        COUNT(s.seat_id) AS total_seats
     FROM rooms r
     LEFT JOIN seats s ON r.room_id = s.room_id
     GROUP BY
        r.room_id,
        r.room_name,
        r.description,
        r.status
     ORDER BY r.room_id ASC`,
  );

  return rows;
};

// 3. Tìm phòng theo ID
export const findRoomById = async (id) => {
  const [rows] = await pool.query(
    `SELECT *
     FROM rooms
     WHERE room_id = ?`,
    [id],
  );

  return rows[0];
};

// 4. Tìm phòng theo tên
export const findRoomByName = async (room_name) => {
  const [rows] = await pool.query(
    `SELECT *
     FROM rooms
     WHERE room_name = ?`,
    [room_name],
  );

  return rows[0];
};

// 5. Thêm phòng
export const createRoom = async ({
  room_name,
  description,
  status = "ACTIVE",
}) => {
  const [result] = await pool.query(
    `INSERT INTO rooms (
        room_name,
        description,
        status
     )
     VALUES (?, ?, ?)`,
    [room_name, description ?? null, status],
  );

  return result.insertId;
};

// 6. Cập nhật phòng
export const updateRoom = async (id, { room_name, description, status }) => {
  const [result] = await pool.query(
    `UPDATE rooms
     SET room_name = ?,
         description = ?,
         status = ?
     WHERE room_id = ?`,
    [room_name, description ?? null, status, id],
  );

  return result.affectedRows;
};

// 7. Cập nhật trạng thái phòng
export const updateRoomStatus = async (id, status) => {
  const [result] = await pool.query(
    `UPDATE rooms
     SET status = ?
     WHERE room_id = ?`,
    [status, id],
  );

  return result.affectedRows;
};

// 8. Xóa phòng
export const deleteRoom = async (id) => {
  const [result] = await pool.query(
    `DELETE FROM rooms
     WHERE room_id = ?`,
    [id],
  );

  return result.affectedRows;
};
