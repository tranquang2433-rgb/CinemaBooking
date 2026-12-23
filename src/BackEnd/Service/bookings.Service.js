import { pool } from "../config/database.js";
import {
  findAllBookings,
  findBookingById,
  findBookingByCode,
  findBookingsByUserId,
  createBooking,
  updateBookingStatus,
  findSeatsByBookingId,
  createBookingSeats,
  findShowtimeSeatsByShowtimeId,
  findShowtimeSeatsByIds,
  markSeatsAsBooked,
  releaseSeatsByBookingId,
} from "../Repository/bookings.Repository.js";
import { findShowtimeById } from "../Repository/showtimes.Repository.js";
import {
  validateBookingId,
  validateBookingCode,
  validateCreateBookingData,
} from "../validator/bookings.Validate.js";
import { AppErrors } from "../validator/AppErrors.js";

const getValidId = (id, label = "Ma don dat ve") => {
  const result = validateBookingId(id, label);
  if (!result.valid) {
    throw new AppErrors(result.errors.join(", "), 400);
  }
  return Number(id);
};

const getUserId = (user) => {
  const userId = Number(user?.id);
  if (!Number.isSafeInteger(userId) || userId <= 0) {
    throw new AppErrors("Thong tin nguoi dung khong hop le", 401);
  }
  return userId;
};

const generateBookingCode = () =>
  `BK${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

// 1. Lấy tất cả đơn (dùng cho admin hoặc demo)
export const getAllBookings = async () => findAllBookings();

// 2. Lấy chi tiết đơn kèm ghế
export const getBookingById = async (id) => {
  const validId = getValidId(id);
  const booking = await findBookingById(validId);
  if (!booking) throw new AppErrors("Don dat ve khong ton tai", 404);

  const seats = await findSeatsByBookingId(validId);
  return { ...booking, seats };
};

// 3. Lấy đơn theo mã vé kèm ghế
export const getBookingByCode = async (bookingCode) => {
  const codeCheck = validateBookingCode(bookingCode);
  if (!codeCheck.valid) {
    throw new AppErrors(codeCheck.errors.join(", "), 400);
  }
  const booking = await findBookingByCode(bookingCode.trim());
  if (!booking) throw new AppErrors("Khong tim thay don dat ve", 404);

  const seats = await findSeatsByBookingId(booking.booking_id);
  return { ...booking, seats };
};

// 4. Lấy đơn của chính người dùng đang đăng nhập
export const getMyBookings = async (user) => {
  const userId = getUserId(user);
  const bookings = await findBookingsByUserId(userId);

  const result = [];
  for (const booking of bookings) {
    const seats = await findSeatsByBookingId(booking.booking_id);
    result.push({ ...booking, seats });
  }
  return result;
};

// 5. Lấy sơ đồ ghế của suất chiếu (cho FE vẽ sơ đồ)
export const getShowtimeSeats = async (showtimeId) => {
  const validShowtimeId = getValidId(showtimeId, "Ma suat chieu");
  const showtime = await findShowtimeById(validShowtimeId);
  if (!showtime) throw new AppErrors("Suat chieu khong ton tai", 404);

  return await findShowtimeSeatsByShowtimeId(validShowtimeId);
};

// 6. Tạo đơn đặt vé (đơn giản: kiểm tra ghế AVAILABLE rồi cập nhật)
export const addBooking = async (user, bookingData) => {
  const userId = getUserId(user);

  const validation = validateCreateBookingData(bookingData);
  if (!validation.valid) {
    throw new AppErrors(validation.errors.join(", "), 400);
  }

  const showtimeId = Number(bookingData.showtime_id);
  const showtimeSeatIds = bookingData.showtime_seat_ids.map(Number);

  const showtime = await findShowtimeById(showtimeId);
  if (!showtime) throw new AppErrors("Suat chieu khong ton tai", 404);
  if (showtime.status !== "SCHEDULED") {
    throw new AppErrors("Suat chieu khong con nhan dat ve", 400);
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Kiểm tra ghế (không khóa FOR UPDATE)
    const seats = await findShowtimeSeatsByIds(
      showtimeId,
      showtimeSeatIds,
      conn,
    );

    if (seats.length !== showtimeSeatIds.length) {
      throw new AppErrors("Mot so ghe khong ton tai trong suat chieu", 400);
    }
    if (seats.some((s) => s.status !== "AVAILABLE")) {
      throw new AppErrors(
        "Mot so ghe da duoc dat, vui long chon ghe khac",
        409,
      );
    }

    const unitPrice = Number(showtime.ticket_price);
    const totalAmount = unitPrice * showtimeSeatIds.length;
    const bookingCode = generateBookingCode();

    const bookingId = await createBooking(
      {
        user_id: userId,
        showtime_id: showtimeId,
        booking_code: bookingCode,
        total_amount: totalAmount,
        status: "CONFIRMED",
      },
      conn,
    );

    await createBookingSeats(
      seats.map((s) => ({
        booking_id: bookingId,
        showtime_seat_id: s.showtime_seat_id,
        price: unitPrice,
      })),
      conn,
    );

    // Cập nhật ghế BOOKED, nếu không đủ số ghế thì rollback
    const affected = await markSeatsAsBooked(
      showtimeId,
      showtimeSeatIds,
      bookingId,
      conn,
    );
    if (affected !== showtimeSeatIds.length) {
      throw new AppErrors("Khong the giu ghe, vui long thu lai", 409);
    }

    await conn.commit();
    return {
      booking_id: bookingId,
      booking_code: bookingCode,
      total_amount: totalAmount,
      status: "CONFIRMED",
    };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

// 7. Hủy đơn + nhả ghế
export const cancelBooking = async (id) => {
  const validId = getValidId(id);
  const booking = await findBookingById(validId);
  if (!booking) throw new AppErrors("Don dat ve khong ton tai", 404);
  if (booking.status === "CANCELLED") {
    throw new AppErrors("Don dat ve da bi huy", 400);
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await updateBookingStatus(validId, "CANCELLED", conn);
    await releaseSeatsByBookingId(validId, conn);

    await conn.commit();
    return true;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};
