import express from "express";

import {
  getAllShowtimesController,
  getShowtimesByMovieController,
  getShowtimesByIdController,
} from "../Controller/showtime.Controller.js";

const router = express.Router();

//getAll
router.get("/", getAllShowtimesController);
//theo phim
router.get("/movie/:movieId", getShowtimesByMovieController);
//them id
router.get("/:id", getShowtimesByIdController);

export default router;
