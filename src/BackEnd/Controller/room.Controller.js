import {
  getAllRooms,
  addRoom,
  editRoom,
  removeRoom,
} from "../Service/room.Service.js";

// Lấy danh sách phòng
export const getAllRoomsController = async (req, res, next) => {
  try {
    const rooms = await getAllRooms();

    return res.status(200).json({
      success: true,
      data: rooms,
    });
  } catch (error) {
    next(error);
  }
};

// Thêm phòng
export const addRoomController = async (req, res, next) => {
  try {
    const roomId = await addRoom(req.body);

    return res.status(201).json({
      success: true,
      message: "Thêm phòng chiếu thành công",
      data: { room_id: roomId },
    });
  } catch (error) {
    next(error);
  }
};

// Sửa phòng
export const editRoomController = async (req, res, next) => {
  try {
    const { id } = req.params;

    await editRoom(id, req.body);

    return res.status(200).json({
      success: true,
      message: "Cập nhật phòng chiếu thành công",
    });
  } catch (error) {
    next(error);
  }
};

// Xóa phòng
export const deleteRoomController = async (req, res, next) => {
  try {
    const { id } = req.params;

    await removeRoom(id);

    return res.status(200).json({
      success: true,
      message: "Xóa phòng chiếu thành công",
    });
  } catch (error) {
    next(error);
  }
};
