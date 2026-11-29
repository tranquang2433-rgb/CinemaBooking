import { pool } from "../config/database.js";

// 1. Lấy danh sách tất cả phòng chiếu
export const findAllRooms = async () => {
  const [rows] = await pool.query(
    `SELECT *
     FROM rooms
     ORDER BY room_id DESC`,
  );

  return rows;
};

// 2. Tìm phòng chiếu theo ID
export const findRoomById = async (id) => {
  const [rows] = await pool.query(
    `SELECT *
     FROM rooms
     WHERE room_id = ?`,
    [id],
  );

  return rows[0];
};

// 3. Tìm phòng chiếu theo tên
export const findRoomByName = async (roomName) => {
  const [rows] = await pool.query(
    `SELECT *
     FROM rooms
     WHERE room_name = ?`,
    [roomName],
  );

  return rows[0];
};

// 4. Thêm phòng chiếu
export const createRoom = async (roomData) => {
  const { room_name, description, status } = roomData;

  const [result] = await pool.query(
    `INSERT INTO rooms (room_name, description, status)
     VALUES (?, ?, ?)`,
    [room_name, description, status || "ACTIVE"],
  );

  return result.insertId;
};

// 5. Cập nhật phòng chiếu
export const updateRoom = async (id, roomData) => {
  const { room_name, description, status } = roomData;

  const [result] = await pool.query(
    `UPDATE rooms
     SET room_name = ?,
         description = ?,
         status = ?
     WHERE room_id = ?`,
    [room_name, description, status, id],
  );

  return result.affectedRows;
};

// 6. Xóa phòng chiếu
export const deleteRoom = async (id) => {
  const [result] = await pool.query(
    `DELETE FROM rooms
     WHERE room_id = ?`,
    [id],
  );

  return result.affectedRows;
};
