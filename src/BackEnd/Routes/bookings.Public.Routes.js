import express from "express";
import {
  getShowtimeSeatsController,
  getMyBookingsController,
  getBookingByCodeController,
  getBookingByIdController,
  addBookingController,
  cancelBookingController,
} from "../Controller/bookings.Controller.js";
import { authenticate } from "../Middleware/authenticate.middleware.js";

const router = express.Router();

// 1. Public: Xem sơ đồ ghế của suất chiếu (không cần đăng nhập để xem)
router.get("/seats/:showtimeId", getShowtimeSeatsController);

// Tất cả các route bên dưới đều yêu cầu đăng nhập
router.use(authenticate);

// 2. Lấy danh sách vé của chính mình (đặt trước /:id để không bị bắt nhầm)
router.get("/me", getMyBookingsController);

// 3. Tra cứu vé theo mã booking_code
router.get("/code/:code", getBookingByCodeController);

// 4. Xem chi tiết một vé theo ID
router.get("/:id", getBookingByIdController);

// 5. Đặt vé mới
router.post("/", addBookingController);

// 6. Hủy vé
router.put("/:id/cancel", cancelBookingController);

export default router;
