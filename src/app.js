import express from "express";
import cors from "cors";
import path from "node:path";
import { fileURLToPath } from "node:url";

import accountRoutes from "./BackEnd/Routes/account.Routes.js";
import userRoutes from "./BackEnd/Routes/user.Routes.js";
import movieRoutes from "./BackEnd/Routes/movie.Routes.js";
import roomRoutes from "./BackEnd/Routes/room.Routes.js";
import seatRoutes from "./BackEnd/Routes/seat.Routes.js";
import publicMovieRoutes from "./BackEnd/Routes/movie.Public.Routes.js";
import showtimesRoutes from "./BackEnd/Routes/showtimes.Routes.js";
import showtimesPublicRoutes from "./BackEnd/Routes/showtimes.Public.Routes.js";
import bookingsPublicRoutes from "./BackEnd/Routes/bookings.Public.Routes.js";
import bookingsRoutes from "./BackEnd/Routes/bookings.Routes.js";
import { errorMiddleware } from "./BackEnd/Middleware/error.middleware.js";
import { pool } from "./BackEnd/config/database.js";

const app = express();

// Xác định đường dẫn thư mục hiện tại
const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

// Middleware cơ bản
app.use(cors());
app.use(express.json());

// API kiểm tra Backend
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CinemaBooking Backend is running!",
  });
});

// API dành cho khách hàng
app.use("/api/movies", publicMovieRoutes);
app.use("/api/showtimes", showtimesPublicRoutes);
app.use("/api/users", userRoutes);
app.use("/api/bookings", bookingsPublicRoutes);
// API dành cho Admin
app.use("/api/admin/movies", movieRoutes);
app.use("/api/admin/showtimes", showtimesRoutes);
app.use("/api/admin/accounts", accountRoutes);
app.use("/api/admin/rooms", roomRoutes);
app.use("/api/admin/seats", seatRoutes);
app.use("/api/admin/bookings", bookingsRoutes);

// Phục vụ giao diện Frontend
app.use(express.static(path.resolve(dirname, "../public")));

// Middleware xử lý lỗi
app.use(errorMiddleware);

export default app;
