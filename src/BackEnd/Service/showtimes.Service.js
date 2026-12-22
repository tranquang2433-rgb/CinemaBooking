import { pool } from "../config/database.js";
import {
  findAllShowtimes,
  findShowtimeById,
  findShowtimesByMovieId,
  findShowtimesByRoomId,
  checkConflictsShowtimes,
  checkBookingShowtimeId,
  createShowtime,
  createShowtimeSeats,
  updateShowtime,
  updateShowtimeStatus,
  deleteShowtime,
} from "../Repository/showtimes.Repository.js";
import { findMovieById } from "../Repository/movie.Repository.js";
import { findRoomById } from "../Repository/room.Repository.js";
import { findAllSeatsByRoom } from "../Repository/seat.Repository.js";
import {
  validateShowtimeId,
  validateShowtimeDateQuery,
  validateShowtimeStatus,
  validateCreateShowtimeData,
  validateUpdateShowtimeData,
} from "../validator/showtimes.Validate.js";
import { AppErrors } from "../validator/AppErrors.js";
const getValidId = (id, label = "Ma suat chieu") => {
  const result = validateShowtimeId(id, label);
  if (!result.valid) {
    throw new AppErrors(result.errors.join(", "), 400);
  }
  return Number(id);
};
const formatDateTimeForSql = (dateObj) => {
  const pad = (n) => String(n).padStart(2, "0");
  const year = dateObj.getFullYear();
  const month = pad(dateObj.getMonth() + 1);
  const day = pad(dateObj.getDate());
  const hours = pad(dateObj.getHours());
  const minutes = pad(dateObj.getMinutes());
  const seconds = pad(dateObj.getSeconds());
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};
const normalizeDate = (dateValue) => {
  if (!dateValue) return null;
  if (dateValue instanceof Date) {
    const pad = (n) => String(n).padStart(2, "0");
    return `${dateValue.getFullYear()}-${pad(dateValue.getMonth() + 1)}-${pad(dateValue.getDate())}`;
  }
  return String(dateValue).slice(0, 10);
};
const resolveShowtimeRange = (startTimeInput, endTimeInput, movieDuration) => {
  const startDate = new Date(startTimeInput.trim());
  let endDate;
  if (endTimeInput !== undefined && endTimeInput !== null) {
    endDate = new Date(endTimeInput.trim());
  } else {
    endDate = new Date(startDate.getTime() + Number(movieDuration) * 60 * 1000);
  }
  return {
    startDate,
    endDate,
    formattedStart: formatDateTimeForSql(startDate),
    formattedEnd: formatDateTimeForSql(endDate),
  };
};
//1. lay danh sach suat chieu
export const getAllShowtimes = async () => {
  return await findAllShowtimes();
};
//2. lay suat chieu theo id
export const getShowtimeById = async (id) => {
  const idValidated = getValidId(id);
  const showtime = await findShowtimeById(idValidated);
  if (!showtime) {
    throw new AppErrors("Suat chieu khong ton tai", 404);
  }
  return showtime;
};
//3. lay suat chieu theo phim
export const getShowtimesByMovie = async (movieId, date = null) => {
  const validMovieId = getValidId(movieId, "Ma phim");
  const dateValidation = validateShowtimeDateQuery(date);
  if (!dateValidation.valid) {
    throw new AppErrors(dateValidation.errors.join(", "), 400);
  }
  const movie = await findMovieById(validMovieId);
  if (!movie) {
    throw new AppErrors("Phim khong ton tai", 404);
  }
  const normalizeDate = date && date.trim() !== "" ? date.trim() : null;
  return await findShowtimesByMovieId(validMovieId, normalizeDate);
};
//4. Lay danh sach suat chieu theo phong va ngay
export const getShowtimesByRoom = async (roomId, date = null) => {
  const validRoomId = getValidId(roomId, "Ma phong chieu");

  const dateValidation = validateShowtimeDateQuery(date);
  if (!dateValidation.valid) {
    throw new AppErrors(dateValidation.errors.join(", "), 400);
  }

  const room = await findRoomById(validRoomId);
  if (!room) {
    throw new AppErrors("Phong chieu khong ton tai", 404);
  }

  const normalizedDate = date && date.trim() !== "" ? date.trim() : null;
  return await findShowtimesByRoomId(validRoomId, normalizedDate);
};
//5. Them suat chieu
export const addShowtime = async (showtimeData) => {
  const validation = validateCreateShowtimeData(showtimeData);
  if (!validation.valid) {
    throw new AppErrors(validation.errors.join(", "), 400);
  }
  const validMovieId = Number(showtimeData.movie_id);
  const validRoomId = Number(showtimeData.room_id);
  const ticketPrice = Number(showtimeData.ticket_price);
  const status = showtimeData.status ?? "SCHEDULED";
  //kiem tra phim
  const movie = await findMovieById(validMovieId);
  if (!movie) {
    throw new AppErrors("Phim khong ton tai", 404);
  }
  if (movie.status === "ENDED") {
    throw new AppErrors(
      "Khong the tao suat chieu cho phim da ngung chieu",
      400,
    );
  }
  //kiem tra phong chieu
  const room = await findRoomById(validRoomId);
  if (!room) {
    throw new AppErrors("Khong the tim thay phong", 404);
  }
  if (room.status !== "ACTIVE") {
    throw new AppErrors("PHong chieu da ngung hoat dong", 400);
  }
  //kiem tra phong cheu da co ghe chua
  const roomSeats = await findAllSeatsByRoom(validRoomId);
  if (!roomSeats || roomSeats.length === 0) {
    throw new AppErrors("Phogn chua co ghe,vui long tao ghe truoc", 400);
  }
  //tinh khung gio chieu
  const { startDate, formattedStart, formattedEnd } = resolveShowtimeRange(
    showtimeData.start_time,
    showtimeData.end_time,
    movie.duration,
  );
  if (startDate <= new Date()) {
    throw new AppErrors("Thoi gian bat dau phai lon hon gio hien taij", 400);
  }
  //kiem tra ngay chieu
  const showDateOnly = formattedStart.slice(0, 10);
  const releaseDate = normalizeDate(movie.release_date);
  const endDate = normalizeDate(movie.end_date);

  if (releaseDate && showDateOnly < releaseDate) {
    throw new AppErrors(
      "Ngay chieu khong duoc truoc ngay khoi chieu cua phim",
      400,
    );
  }
  if (endDate && showDateOnly > endDate) {
    throw new AppErrors(
      "Ngay chieu khong duoc sau ngay ket thuc cua phim",
      400,
    );
  }
  //kiem tra trung lich chieu
  const isConflict = await checkConflictsShowtimes(
    validRoomId,
    formattedStart,
    formattedEnd,
  );
  if (isConflict) {
    throw new AppErrors("Phong chieu da co suat chieu trong gio", 409);
  }
  //xai transaction de them
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const showtimeId = await createShowtime(
      {
        movie_id: validMovieId,
        room_id: validRoomId,
        start_time: formattedStart,
        end_time: formattedEnd,
        ticket_price: ticketPrice,
        status,
      },
      conn,
    );
    const createSeatsCount = await createShowtimeSeats(
      showtimeId,
      validRoomId,
      conn,
    );
    if (createSeatsCount === 0) {
      throw new AppErrors("Tao danh sach ghe cho suat chieu that bao", 500);
    }
    await conn.commit();
    return showtimeId;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};
//6. Cap nhat thon gtin suat chieu
export const editShowtime = async (id, showtimeData) => {
  const validId = getValidId(id);
  const existingShowtime = await findShowtimeById(validId);
  if (!existingShowtime) {
    throw new AppErrors("Suat chieu khong ton tai", 404);
  }
  const validation = validateUpdateShowtimeData(showtimeData);
  if (!validation.valid) {
    throw new AppErrors(validation.errors.join(", "), 400);
  }
  const validMovieId = Number(showtimeData.movie_id);
  const validRoomId = Number(showtimeData.room_id);
  const ticketPrice = Number(showtimeData.ticket_price);
  const { status } = showtimeData;
  //ko cho doi phong chieu hoac lich neu nhu da cos book ve
  const hasBooking = await checkBookingShowtimeId(validId);
  if (hasBooking) {
    throw new AppErrors("Khong the cap nhat suat chieu da cos don dat ve", 409);
  }
  if (validRoomId !== Number(existingShowtime.room_id)) {
    throw new AppErrors(
      "Khong the doi phong chieu cua suat chieu vua tao",
      400,
    );
  }
  const movie = await findMovieById(validMovieId);
  if (!movie) {
    throw new AppErrors("Phim khong ton tai", 404);
  }
  if (movie.status === "ENDED") {
    throw new AppErrors("Phim da ngung chieu", 400);
  }
  const room = await findRoomById(validRoomId);
  if (!room) {
    throw new AppErrors("Phong chieu khong ton tai", 404);
  }
  if (room.status !== "ACTIVE") {
    throw new AppErrors("Phong chieu khong hoat dong", 400);
  }
  const { formattedStart, formattedEnd } = resolveShowtimeRange(
    showtimeData.start_time,
    showtimeData.end_time,
    movie.duration,
  );
  const isConflict = await checkConflictsShowtimes(
    validRoomId,
    formattedStart,
    formattedEnd,
    validId,
  );
  if (isConflict) {
    throw new AppErrors(
      "PHong chieu da co suat chieu trong khung gio nay",
      409,
    );
  }
  await updateShowtime(validId, {
    movie_id: validMovieId,
    room_id: validRoomId,
    start_time: formattedStart,
    end_time: formattedEnd,
    ticket_price: ticketPrice,
    status,
  });
  return true;
};
//7. Cap nhat trang thai suat chieu
export const changeShowtimeStatus = async (id, status) => {
  const validId = getValidId(id);
  const statusValidation = validateShowtimeStatus(status);
  if (!statusValidation.valid) {
    throw new AppErrors(statusValidation.errors.join(", "), 400);
  }
  const existingShowtime = await findShowtimeById(validId);
  if (!existingShowtime) {
    throw new AppErrors("Suat chieu khong ton tai", 404);
  }
  if (status === "CANCELLED") {
    const hasBooking = await checkBookingShowtimeId(validId);
    if (hasBooking) {
      throw new AppErrors("Khong the huy suat chieu da co don dat ve", 409);
    }
  }
  await updateShowtimeStatus(validId, status);
  return true;
};
//8. Xoa suat chieu
export const removeShowtime = async (id) => {
  const validId = getValidId(id);
  const existingShowtime = await findShowtimeById(validId);
  if (!existingShowtime) {
    throw new AppErrors("Khong tim thay suat chieu", 404);
  }
  const hasBooking = await checkBookingShowtimeId(validId);
  if (hasBooking) {
    throw new AppErrors("Khong the xoa suat chieu do cos don dat ve", 409);
  }
  try {
    await deleteShowtime(validId);
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      throw new AppErrors(
        "Khong the xoa suat chieu vi du lieu dang duoc su dung",
        409,
      );
    }
    throw error;
  }
  return true;
};
