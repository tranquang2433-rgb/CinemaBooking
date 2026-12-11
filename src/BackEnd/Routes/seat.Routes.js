import express from "express";

import {
  getAllSeatsByRoomController,
  getSeatByIdController,
  getSeatByPositionController,
  addSeatController,
  addMultiSeatsController,
  editSeatController,
  deleteSeatController,
} from "../Controller/seat.Controller.js";

import { authenticate } from "../Middleware/authenticate.middleware.js";
import { authorization } from "../Middleware/authorize.middleware.js";

const router = express.Router();

// Các API quản lý ghế yêu cầu đăng nhập Admin
router.use(authenticate);
router.use(authorization(1));

// 1. Lấy danh sách ghế theo phòng
router.get("/room/:roomId", getAllSeatsByRoomController);

// 2. Tìm ghế theo ID
router.get("/:id", getSeatByIdController);

// 3. Tìm ghế theo vị trí
router.get("/search/position", getSeatByPositionController);

// 4. Thêm ghế
router.post("/", addSeatController);
//
router.post("/multi", addMultiSeatsController);
// 5. Cập nhật ghế
router.put("/:id", editSeatController);

// 6. Xóa ghế
router.delete("/:id", deleteSeatController);

export default router;
