import { pool } from "../config/database.js";
//1. lay het ve
export const findAllBookings = async () => {
  const [rows] = await pool.query(
    `SELECT
      b.booking_id,
      b.user_id,
      u.full_name,
      u.email,
      u.phone,
      b.showtime_id,
      m.movie_id,
      m.title AS movie_title,
      m.format,
      r.room_id,
      r.room_name,
      st.start_time,
      st.end_time,
      b.booking_code,
      b.total_amount,
      b.status,
      b.created_at
    FROM bookings b
    JOIN users u ON b.user_id = u.user_id
    JOIN showtimes st ON b.showtime_id = st.showtime_id
    JOIN movies m ON st.movie_id = m.movie_id
    JOIN rooms r ON st.room_id = r.room_id
    ORDER BY b.created_at DESC, b.booking_id DESC`,
  );

  return rows;
};

// 2. Tìm đơn theo ID
export const findBookingById = async (bookingId, conn = pool) => {
  const [rows] = await conn.query(
    `SELECT
      b.booking_id,
      b.user_id,
      u.full_name,
      u.email,
      u.phone,
      b.showtime_id,
      m.movie_id,
      m.title AS movie_title,
      m.format,
      r.room_id,
      r.room_name,
      st.start_time,
      st.end_time,
      b.booking_code,
      b.total_amount,
      b.status,
      b.created_at
    FROM bookings b
    JOIN users u ON b.user_id = u.user_id
    JOIN showtimes st ON b.showtime_id = st.showtime_id
    JOIN movies m ON st.movie_id = m.movie_id
    JOIN rooms r ON st.room_id = r.room_id
    WHERE b.booking_id = ?`,
    [bookingId],
  );

  return rows[0] ?? null;
};

// 3. Tìm đơn theo mã vé
export const findBookingByCode = async (bookingCode, conn = pool) => {
  const [rows] = await conn.query(
    `SELECT
      b.booking_id,
      b.user_id,
      u.full_name,
      u.email,
      u.phone,
      b.showtime_id,
      m.movie_id,
      m.title AS movie_title,
      m.format,
      r.room_id,
      r.room_name,
      st.start_time,
      st.end_time,
      b.booking_code,
      b.total_amount,
      b.status,
      b.created_at
    FROM bookings b
    JOIN users u ON b.user_id = u.user_id
    JOIN showtimes st ON b.showtime_id = st.showtime_id
    JOIN movies m ON st.movie_id = m.movie_id
    JOIN rooms r ON st.room_id = r.room_id
    WHERE b.booking_code = ?`,
    [bookingCode],
  );

  return rows[0] ?? null;
};

// 4. Lấy danh sách đơn theo user
export const findBookingsByUserId = async (userId, conn = pool) => {
  const [rows] = await conn.query(
    `SELECT
      b.booking_id,
      b.user_id,
      b.showtime_id,
      m.movie_id,
      m.title AS movie_title,
      m.format,
      r.room_id,
      r.room_name,
      st.start_time,
      st.end_time,
      b.booking_code,
      b.total_amount,
      b.status,
      b.created_at
    FROM bookings b
    JOIN showtimes st ON b.showtime_id = st.showtime_id
    JOIN movies m ON st.movie_id = m.movie_id
    JOIN rooms r ON st.room_id = r.room_id
    WHERE b.user_id = ?
    ORDER BY b.created_at DESC, b.booking_id DESC`,
    [userId],
  );

  return rows;
};

// 5. Tạo đơn đặt vé mới
export const createBooking = async (
  { user_id, showtime_id, booking_code, total_amount, status = "CONFIRMED" },
  conn = pool,
) => {
  const [result] = await conn.query(
    `INSERT INTO bookings (
      user_id,
      showtime_id,
      booking_code,
      total_amount,
      status
    )
    VALUES (?, ?, ?, ?, ?)`,
    [user_id, showtime_id, booking_code, total_amount, status],
  );

  return result.insertId;
};

// 6. Cập nhật trạng thái đơn (CONFIRMED / CANCELLED)
export const updateBookingStatus = async (bookingId, status, conn = pool) => {
  const [result] = await conn.query(
    `UPDATE bookings
     SET status = ?
     WHERE booking_id = ?`,
    [status, bookingId],
  );

  return result.affectedRows;
};

// 7. Lấy danh sách ghế của một đơn
export const findSeatsByBookingId = async (bookingId, conn = pool) => {
  const [rows] = await conn.query(
    `SELECT
      bs.booking_seat_id,
      bs.booking_id,
      bs.showtime_seat_id,
      bs.price,
      ss.seat_id,
      ss.status AS seat_status,
      s.seat_row,
      s.seat_number,
      s.seat_type
    FROM booking_seats bs
    JOIN showtime_seats ss ON bs.showtime_seat_id = ss.showtime_seat_id
    JOIN seats s ON ss.seat_id = s.seat_id
    WHERE bs.booking_id = ?
    ORDER BY s.seat_row ASC, s.seat_number ASC`,
    [bookingId],
  );

  return rows;
};

// 8. Thêm nhiều ghế vào booking_seats
export const createBookingSeats = async (bookingSeats, conn = pool) => {
  if (!bookingSeats || bookingSeats.length === 0) {
    return 0;
  }

  const placeholders = bookingSeats.map(() => "(?, ?, ?)").join(", ");
  const values = bookingSeats.flatMap((bs) => [
    bs.booking_id,
    bs.showtime_seat_id,
    bs.price,
  ]);

  const [result] = await conn.query(
    `INSERT INTO booking_seats (booking_id, showtime_seat_id, price)
     VALUES ${placeholders}`,
    values,
  );

  return result.affectedRows;
};

// 9. Lấy toàn bộ ghế của một suất chiếu (để hiển thị sơ đồ ghế)
export const findShowtimeSeatsByShowtimeId = async (
  showtimeId,
  conn = pool,
) => {
  const [rows] = await conn.query(
    `SELECT
      ss.showtime_seat_id,
      ss.showtime_id,
      ss.seat_id,
      ss.status,
      ss.current_booking_id,
      s.seat_row,
      s.seat_number,
      s.seat_type
    FROM showtime_seats ss
    JOIN seats s ON ss.seat_id = s.seat_id
    WHERE ss.showtime_id = ?
    ORDER BY s.seat_row ASC, s.seat_number ASC`,
    [showtimeId],
  );

  return rows;
};

// Lấy các ghế theo danh sách showtime_seat_id
export const findShowtimeSeatsByIds = async (
  showtimeId,
  showtimeSeatIds,
  conn = pool,
) => {
  if (!showtimeSeatIds || showtimeSeatIds.length === 0) {
    return [];
  }

  const placeholders = showtimeSeatIds.map(() => "?").join(", ");

  const [rows] = await conn.query(
    `SELECT
      ss.showtime_seat_id,
      ss.showtime_id,
      ss.seat_id,
      ss.status,
      ss.current_booking_id,
      s.seat_row,
      s.seat_number,
      s.seat_type
    FROM showtime_seats ss
    JOIN seats s ON ss.seat_id = s.seat_id
    WHERE ss.showtime_id = ?
      AND ss.showtime_seat_id IN (${placeholders})`,
    [showtimeId, ...showtimeSeatIds],
  );

  return rows;
};

// 11. Đánh dấu ghế là BOOKED và gán current_booking_id
export const markSeatsAsBooked = async (
  showtimeId,
  showtimeSeatIds,
  bookingId,
  conn = pool,
) => {
  if (!showtimeSeatIds || showtimeSeatIds.length === 0) {
    return 0;
  }

  const placeholders = showtimeSeatIds.map(() => "?").join(", ");

  const [result] = await conn.query(
    `UPDATE showtime_seats
     SET status = 'BOOKED',
         current_booking_id = ?
     WHERE showtime_id = ?
       AND showtime_seat_id IN (${placeholders})
       AND status = 'AVAILABLE'`,
    [bookingId, showtimeId, ...showtimeSeatIds],
  );

  return result.affectedRows;
};

// 12. Nhả toàn bộ ghế khi hủy đơn
export const releaseSeatsByBookingId = async (bookingId, conn = pool) => {
  const [result] = await conn.query(
    `UPDATE showtime_seats
     SET status = 'AVAILABLE',
         current_booking_id = NULL
     WHERE current_booking_id = ?`,
    [bookingId],
  );

  return result.affectedRows;
};
