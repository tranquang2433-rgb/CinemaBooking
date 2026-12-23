import express from "express";
import {
  getAllBookingsController,
  getBookingByCodeController,
  getBookingByIdController,
  cancelBookingController,
} from "../Controller/bookings.Controller.js";
import { authenticate } from "../Middleware/authenticate.middleware.js";
import { authorization } from "../Middleware/authorize.middleware.js";

const router = express.Router();

// Toàn bộ route quản lý đơn đặt vé yêu cầu đăng nhập Admin (role_id = 1)
router.use(authenticate);
router.use(authorization(1));

// 1. Lấy danh sách tất cả đơn đặt vé
router.get("/", getAllBookingsController);

// 2. Tra cứu đơn theo mã vé
router.get("/code/:code", getBookingByCodeController);

// 3. Xem chi tiết đơn theo ID
router.get("/:id", getBookingByIdController);

// 4. Admin hủy đơn đặt vé
router.put("/:id/cancel", cancelBookingController);

export default router;
