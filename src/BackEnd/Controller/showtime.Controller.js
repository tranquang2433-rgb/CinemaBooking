import {
  getAllShowtimes,
  getShowtimeById,
  getShowtimesByMovie,
  getShowtimesByRoom,
  addShowtime,
  editShowtime,
  changeShowtimeStatus,
  removeShowtime,
} from "../Service/showtimes.Service.js";
//1. get all
export const getAllShowtimesController = async (req, res, next) => {
  try {
    const showtimes = await getAllShowtimes();
    return res.status(200).json({
      success: true,
      data: showtimes,
    });
  } catch (error) {
    next(error);
  }
};
//2. lay showime chi tiets
export const getShowtimesByIdController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const showtime = await getShowtimeById(id);
    return res.status(200).json({
      success: true,
      data: showtime,
    });
  } catch (error) {
    next(error);
  }
};
//3. lay suat chieu theo phim
export const getShowtimesByMovieController = async (req, res, next) => {
  try {
    const { movieId } = req.params;
    const date = req.query.date ?? null;
    const showtimes = await getShowtimesByMovie(movieId, date);
    return res.status(200).json({
      success: true,
      data: showtimes,
    });
  } catch (error) {
    next(error);
  }
};
//4. lay suat chieu theo phong
export const getShowtimesByRoomController = async (req, res, next) => {
  try {
    const { roomId } = req.params;
    const date = req.query.date ?? null;
    const showtimes = await getShowtimesByRoom(roomId, date);
    return res.status(200).json({
      success: true,
      data: showtimes,
    });
  } catch (error) {
    next(error);
  }
};
//5. them suat chieu moi
export const addShowtimeController = async (req, res, next) => {
  try {
    const showtimeId = await addShowtime(req.body);
    return res.status(201).json({
      success: true,
      message: "Tao suat chieu thanh cong",
      data: { showtime_id: showtimeId },
    });
  } catch (error) {
    next(error);
  }
};
//6. Cap nhat thogn tin suat chieu
export const editShowtimeController = async (req, res, next) => {
  try {
    const { id } = req.params;
    await editShowtime(id, req.body);
    return res.status(200).json({
      success: true,
      message: "Cap nhat suat chieu thanh cong",
    });
  } catch (error) {
    next(error);
  }
};
//7. Cap hat trang thai suat chieu
export const editShowtimeStatusController = async (req, res, next) => {
  try {
    const { id } = req.params;
    const status = req.body?.status;
    await changeShowtimeStatus(id, status);
    return res.status(200).json({
      success: true,
      message: "Cap nhat trang thai suat chieu thanh cong",
    });
  } catch (error) {
    next(error);
  }
};
//8. Xoa suat chieu
export const removeShowtimeController = async (req, res, next) => {
  try {
    const { id } = req.params;
    await removeShowtime(id);
    return res.status(200).json({
      success: true,
      message: "Xoa suat chieu thanh cong",
    });
  } catch (error) {
    next(error);
  }
};
