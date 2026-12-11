import {
  getAllSeatsByRoom,
  getSeatById,
  getSeatByPosition,
  addSeat,
  addMultiSeats,
  editSeat,
  removeSeat,
} from "../Service/seat.Service.js";

// 1. Lấy danh sách ghế theo phòng
export const getAllSeatsByRoomController = async (req, res, next) => {
  try {
    const { roomId } = req.params;

    const seats = await getAllSeatsByRoom(roomId);

    return res.status(200).json({
      message: "Lấy danh sách ghế thành công",
      data: seats,
    });
  } catch (error) {
    next(error);
  }
};

// 2. Tìm ghế theo ID
export const getSeatByIdController = async (req, res, next) => {
  try {
    const { id } = req.params;

    const seat = await getSeatById(id);

    return res.status(200).json({
      message: "Lấy thông tin ghế thành công",
      data: seat,
    });
  } catch (error) {
    next(error);
  }
};

// 3. Tìm ghế theo vị trí
export const getSeatByPositionController = async (req, res, next) => {
  try {
    const { roomId, seatRow, seatNumber } = req.query;

    const seat = await getSeatByPosition(roomId, seatRow, seatNumber);

    return res.status(200).json({
      message: "Tìm ghế thành công",
      data: seat,
    });
  } catch (error) {
    next(error);
  }
};

// 4. Thêm ghế
export const addSeatController = async (req, res, next) => {
  try {
    const seatId = await addSeat(req.body);

    return res.status(201).json({
      message: "Thêm ghế thành công",
      data: { seat_id: seatId },
    });
  } catch (error) {
    next(error);
  }
};
//
export const addMultiSeatsController = async (req, res, next) => {
  try {
    const result = await addMultiSeats(req.body);
    return res.status(201).json({
      message: `Thêm ${result.inserted} ghế thành công`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
// 5. Cập nhật ghế
export const editSeatController = async (req, res, next) => {
  try {
    const { id } = req.params;

    await editSeat(id, req.body);

    return res.status(200).json({
      message: "Cập nhật ghế thành công",
    });
  } catch (error) {
    next(error);
  }
};

// 6. Xóa ghế
export const deleteSeatController = async (req, res, next) => {
  try {
    const { id } = req.params;

    await removeSeat(id);

    return res.status(200).json({
      message: "Xóa ghế thành công",
    });
  } catch (error) {
    next(error);
  }
};
