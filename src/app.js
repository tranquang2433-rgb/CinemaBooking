import express from "express";
import cors from "cors";
import accountRoutes from "./BackEnd/Routes/account.Routes.js";
import userRoutes from "./BackEnd/Routes/user.Routes.js";
import movieRoutes from "./BackEnd/Routes/movie.Routes.js";
import roomRoutes from "./BackEnd/Routes/room.Routes.js";
import seatRoutes from "./BackEnd/Routes/seat.Routes.js";
import { errorMiddleware } from "./BackEnd/Middleware/error.middleware.js";
const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CinemaBooking Backend is running!",
  });
});

app.use("/api/admin/accounts", accountRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin/movies", movieRoutes);
app.use("/api/admin/rooms", roomRoutes);
app.use("/api/admin/seats", seatRoutes);
app.use(errorMiddleware);
export default app;
