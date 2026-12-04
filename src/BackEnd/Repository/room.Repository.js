import { pool } from "../config/database.js";
export const findAllRoomsAndSeats = async () => {
  const [rows] = await pool.query(
    `
    SELECT 
    r.room_id,
    r.room_name,
    r.description,
    r.status,
    COUNT(s.seat_id) AS total_seats
    FROM rooms r LEFT JOIN seats s ON r.room_id = s.room_id
    GROUP BY r.room_id, r.room_name, r.description, r.status
    ORDER BY r.room_id ASC
    `,
  );
  return rows;
};
export const findRoomById = async (id) => {
  const [rows] = await pool.query(
    `SELECT*FROM rooms
        WHERE room_id=?
        `,
    [id],
  );
  return rows[0];
};

export const findRoomByName = async (room_name) => {
  const result = await pool.query(
    `
        SELECT * FROM rooms
        WHERE room_name=?
        `,
    [room_name],
  );
  return result;
};

export const createRooms = async ({
  room_name,
  description,
  status = "ACTIVE",
}) => {
  const result = await pool.query(
    `
        INSERT INTO rooms
        (
            room_name,
            description,
            status
        )
        VALUES(?,?,?)
        `,
    [room_name, description || null, status],
  );
  return result.insertId;
};

export const updateRoom = async (id, { room_name, description, status }) => {
  const result = await pool.query(
    `
        UPDATE rooms SET
        room_name=?,
        description=?,
        status=?
        WHERE room_id=?
        `,
    [room_name, description || null, status, id],
  );
  return result.affectedRows;
};

export const updateRoomStatus = async (id, { status }) => {
  const result = await pool.query(
    `
        UPDATE rooms SET
        status = ?
        WHERE room_id=?
        `,
    [status, id],
  );
  return result.affectedRows;
};

export const deleteRoom = async (id) => {
  const result = await pool.query(
    `
        DELETE FROM rooms WHERE room_id=?
        `,
    [id],
  );
  return result.affectedRows;
};
