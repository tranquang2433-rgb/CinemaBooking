import express from "express";

import {
  getAllRoomsController,
  addRoomController,
  editRoomController,
  deleteRoomController,
  getRoomByIdController,
} from "../Controller/room.Controller.js";

import { authenticate } from "../Middleware/authenticate.middleware.js";
import { authorization } from "../Middleware/authorize.middleware.js";

const router = express.Router();

// Tất cả API quản lý phòng chiếu yêu cầu đăng nhập Admin
router.use(authenticate);
router.use(authorization(1));

// Lấy danh sách phòng
router.get("/", getAllRoomsController);
router.get("/:id", getRoomByIdController);
// Thêm phòng
router.post("/", addRoomController);

// Sửa phòng
router.put("/:id", editRoomController);

// Xóa phòng
router.delete("/:id", deleteRoomController);

export default router;
