import {
  findAllRooms,
  findRoomById,
  findRoomByName,
  createRoom,
  updateRoom,
  deleteRoom,
} from "../Repository/room.Repository.js";

import { AppErrors } from "../validator/AppErrors.js";
import { validateId } from "../validator/account.Validate.js";
import { validateRoomData } from "../validator/room.Validate.js";

// 1. Lấy danh sách phòng
export const getAllRooms = async () => {
  return await findAllRooms();
};

// 2. Thêm phòng
export const addRoom = async (roomData) => {
  // Kiểm tra dữ liệu đầu vào
  const validation = validateRoomData(roomData);

  if (!validation.valid) {
    throw new AppErrors(validation.errors.join(", "), 400);
  }

  const { room_name, description, status } = roomData;

  // Chuẩn hóa tên phòng
  const roomName = room_name.trim();

  // Kiểm tra tên phòng đã tồn tại
  const existingRoom = await findRoomByName(roomName);

  if (existingRoom) {
    throw new AppErrors("Tên phòng đã tồn tại", 409);
  }

  // Trạng thái mặc định
  const roomStatus = status || "ACTIVE";

  // Truyền object xuống Repository
  return await createRoom({
    room_name: roomName,
    description: description?.trim() || null,
    status: roomStatus,
  });
};

// 3. Sửa phòng
export const editRoom = async (id, roomData) => {
  // Kiểm tra ID
  const idResult = validateId(id);

  if (!idResult.valid) {
    throw new AppErrors(idResult.errors.join(", "), 400);
  }

  const validId = Number(id);

  // Kiểm tra phòng có tồn tại không
  const room = await findRoomById(validId);

  if (!room) {
    throw new AppErrors("Phòng chiếu không tồn tại", 404);
  }

  // Kiểm tra dữ liệu phòng
  const validation = validateRoomData(roomData);

  if (!validation.valid) {
    throw new AppErrors(validation.errors.join(", "), 400);
  }

  const { room_name, description, status } = roomData;

  const roomName = room_name.trim();

  // Kiểm tra tên phòng có bị trùng không
  const existingRoom = await findRoomByName(roomName);

  if (existingRoom && Number(existingRoom.room_id) !== validId) {
    throw new AppErrors("Tên phòng đã tồn tại", 409);
  }

  // Chuẩn hóa mô tả
  const roomDescription =
    description === undefined ? room.description : description.trim() || null;

  // Giữ trạng thái cũ nếu không gửi status
  const roomStatus =
    status === undefined || status === null ? room.status : status;

  // Cập nhật phòng
  await updateRoom(validId, {
    room_name: roomName,
    description: roomDescription,
    status: roomStatus,
  });

  return true;
};

// 4. Xóa phòng
export const removeRoom = async (id) => {
  // Kiểm tra ID
  const idResult = validateId(id);

  if (!idResult.valid) {
    throw new AppErrors(idResult.errors.join(", "), 400);
  }

  const validId = Number(id);

  // Kiểm tra phòng có tồn tại không
  const room = await findRoomById(validId);

  if (!room) {
    throw new AppErrors("Phòng chiếu không tồn tại", 404);
  }

  await deleteRoom(validId);

  return true;
};
