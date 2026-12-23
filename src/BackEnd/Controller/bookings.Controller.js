import {
  getAllBookings,
  getBookingById,
  getBookingByCode,
  getMyBookings,
  getShowtimeSeats,
  addBooking,
  cancelBooking,
} from "../Service/bookings.Service.js";

// 1. Admin: Lấy danh sách tất cả đơn đặt vé
export const getAllBookingsController = async (req, res, next) => {
  try {
    const bookings = await getAllBookings();
    return res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Lấy chi tiết đơn đặt vé theo ID
export const getBookingByIdController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await getBookingById(id);
    return res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Lấy chi tiết đơn đặt vé theo mã vé
export const getBookingByCodeController = async (req, res, next) => {
  try {
    const { code } = req.params;
    const booking = await getBookingByCode(code);
    return res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Lấy danh sách đơn đặt vé của chính người dùng đang đăng nhập
export const getMyBookingsController = async (req, res, next) => {
  try {
    const bookings = await getMyBookings(req.user);
    return res.status(200).json({
      success: true,
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

// 5. Lấy sơ đồ ghế của một suất chiếu
export const getShowtimeSeatsController = async (req, res, next) => {
  try {
    const { showtimeId } = req.params;
    const seats = await getShowtimeSeats(showtimeId);
    return res.status(200).json({
      success: true,
      data: seats,
    });
  } catch (error) {
    next(error);
  }
};

// 6. Tạo đơn đặt vé mới
export const addBookingController = async (req, res, next) => {
  try {
    const result = await addBooking(req.user, req.body);
    return res.status(201).json({
      success: true,
      message: "Dat ve thanh cong",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// 7. Hủy đơn đặt vé
export const cancelBookingController = async (req, res, next) => {
  try {
    const { id } = req.params;
    await cancelBooking(id);
    return res.status(200).json({
      success: true,
      message: "Huy don dat ve thanh cong",
    });
  } catch (error) {
    next(error);
  }
};
