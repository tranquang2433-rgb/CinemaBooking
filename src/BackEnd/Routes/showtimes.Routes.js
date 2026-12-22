import express from "express";
import {
  getAllShowtimesController,
  getShowtimesByIdController,
  getShowtimesByMovieController,
  getShowtimesByRoomController,
  addShowtimeController,
  editShowtimeController,
  editShowtimeStatusController,
  removeShowtimeController,
} from "../Controller/showtime.Controller.js";

import { authenticate } from "../Middleware/authenticate.middleware.js";
import { authorization } from "../Middleware/authorize.middleware.js";

const router = express.Router();

router.use(authenticate);
router.use(authorization(1));
//getall
router.get("/", getAllShowtimesController);
//by movie
router.get("/movie/:movieId", getShowtimesByMovieController);
//by room
router.get("/room/:roomId", getShowtimesByRoomController);
//by id
router.get("/:id", getShowtimesByIdController);
//thme]]e
router.post("/", addShowtimeController);
//cap nhat
router.put("/:id", editShowtimeController);
//cap nhat status
router.put("/:id/status", editShowtimeStatusController);
//xoa
router.delete("/:id", removeShowtimeController);

export default router;
