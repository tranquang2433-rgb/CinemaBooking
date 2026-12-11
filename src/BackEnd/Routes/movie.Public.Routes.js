import express from "express";

import {
  getAllMoviesController,
  getMovieByIdController,
  searchMoviesController,
} from "../Controller/movie.Controller.js";

const router = express.Router();

// 1. Lấy danh sách phim
router.get("/", getAllMoviesController);

// 2. Tìm kiếm phim
router.get("/search", searchMoviesController);

// 3. Xem chi tiết phim
router.get("/:id", getMovieByIdController);

export default router;
