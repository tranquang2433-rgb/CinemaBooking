import { pool } from "../config/database.js";
//1. Tim het suat chieu
export const findAllShowtimes = async () => {
  const [rows] = await pool.query(
    `
        SELECT
        st.showtime_id,
        st.movie_id,
        m.title AS movie_title,
        m.duration,
        m.format,
        m.age_rating,
        st.room_id,
        r.room_name,
        st.start_time,
        st.end_time,
        st.ticket_price,
        st.status,
        st.created_at
        FROM showtimes st
        JOIN movies m ON st.movie_id=m.movie_id
        JOIN rooms r ON st.room_id = r.room_id
        ORDER BY st.start_time DESC
        `,
  );
  return rows;
};
//2. TIm suat chieu theo Id
export const findShowtimeById = async (id) => {
  const [rows] = await pool.query(
    `SELECT 
      st.showtime_id,
      st.movie_id,
      m.title AS movie_title,
      m.duration,
      m.format,
      m.age_rating,
      st.room_id,
      r.room_name,
      st.start_time,
      st.end_time,
      st.ticket_price,
      st.status,
      st.created_at
    FROM showtimes st
    JOIN movies m ON st.movie_id = m.movie_id
    JOIN rooms r ON st.room_id = r.room_id
    WHERE st.showtime_id = ?`,
    [id],
  );

  return rows[0];
};
//3. Tim suat chieu theo id phim
export const findShowtimesByMovieId = async (movieId, date = null) => {
  let query = `
  SELECT
    st.showtime_id,
      st.movie_id,
      st.room_id,
      r.room_name,
      st.start_time,
      st.end_time,
      st.ticket_price,
      st.status
    FROM showtimes st
    JOIN rooms r ON st.room_id = r.room_id
    WHERE st.movie_id = ?
      AND st.status != 'CANCELLED'
    `;
  const params = [movieId];
  if (date) {
    query += ` AND DATE(st.start_time)=?`;
    params.push(date);
  }
  query += ` ORDER BY st.start_time ASC`;
  const [rows] = await pool.query(query, params);
  return rows;
};
//4. Tim suat chieu thep phong
export const findShowtimesByRoomId = async (roomId, date = null) => {
  let query = `
    SELECT 
      st.showtime_id,
      st.movie_id,
      m.title AS movie_title,
      m.duration,
      st.room_id,
      st.start_time,
      st.end_time,
      st.ticket_price,
      st.status
    FROM showtimes st
    JOIN movies m ON st.movie_id = m.movie_id
    WHERE st.room_id = ?
  `;
  const params = [roomId];
  if (date) {
    query += ` AND DATE(st.start_time)=?`;
    params.push(date);
  }
  query += ` ORDER BY st.start_time ASC`;
  const [rows] = await pool.query(query, params);
  return rows;
};
//5. Kiem tra trung suat chieu
export const checkConflictsShowtimes = async (
  roomId,
  startTime,
  endTime,
  excludeShowtimeId = null,
) => {
  let query = `
    SELECT showtime_id
    FROM showtimes 
    WHERE room_id=?
    AND status!='CANCELLED'
    AND start_time<?
    AND end_time>?
    `;
  const params = [roomId, endTime, startTime];
  if (excludeShowtimeId) {
    query += ` AND showtime_id!=?`;
    params.push(excludeShowtimeId);
  }
  const [rows] = await pool.query(query, params);
  return rows.length > 0;
};
//6. Tao suat chieu moi
export const createShowtime = async (
  {
    movie_id,
    room_id,
    start_time,
    end_time,
    ticket_price,
    status = "SCHEDULED",
  },
  conn = pool,
) => {
  const [result] = await conn.query(
    `
        INSERT INTO showtimes(
        movie_id,
        room_id,
        start_time,
        end_time,
        ticket_price,
        status
        )
        VALUES(?,?,?,?,?,?)
        `,
    [movie_id, room_id, start_time, end_time, ticket_price, status],
  );
  return result.insertId;
};
//7. Tao ghe cho suat chieu
export const createShowtimeSeats = async (showtimeId, roomId, conn = pool) => {
  const [result] = await conn.query(
    `
        INSERT INTO showtime_seats (showtime_id,seat_id,status)
        SELECT ?,seat_id,'AVAILABLE'
        FROM seats
        WHERE room_id=?
        `,
    [showtimeId, roomId],
  );
  return result.affectedRows;
};
//8. Cap nhat suat chieu
export const updateShowtime = async (
  id,
  { movie_id, room_id, start_time, end_time, ticket_price, status },
  conn = pool,
) => {
  const [result] = await conn.query(
    `
        UPDATE showtimes
        SET movie_id=?,
        room_id=?,
        start_time=?,
        end_time=?,
        ticket_price=?,
        status=?
        WHERE showtime_id=?
        `,
    [movie_id, room_id, start_time, end_time, ticket_price, status, id],
  );
  return result.affectedRows;
};
//9. cap nhat trang thai status suat chieu
export const updateShowtimeStatus = async (id, status, conn = pool) => {
  const [result] = await conn.query(
    `
        UPDATE showtimes
        SET status=?
        WHERE showtime_id=?
        `,
    [status, id],
  );
  return result.affectedRows;
};
//10.Kiem tra suat chieu co don dat ve chua truoc khi xoa, sua
export const checkBookingShowtimeId = async (showtimeId) => {
  const [rows] = await pool.query(
    `
        SELECT booking_id
        FROM bookings
        WHERE showtime_id=?
        AND status!='CANCELLED'
        LIMIT 1
        `,
    [showtimeId],
  );
  return rows.length > 0;
};
//11. Xoa suat chieu
export const deleteShowtime = async (id, conn = pool) => {
  const [result] = await conn.query(
    `
        DELETE FROM showtimes WHERE showtime_id=?
        `,
    [id],
  );
  return result.affectedRows;
};
