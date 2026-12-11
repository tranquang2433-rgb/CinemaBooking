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
  const validation = validateRoomData(roomData);

  if (!validation.valid) {
    throw new AppErrors(validation.errors.join(", "), 400);
  }

  const roomName = roomData.room_name.trim();

  const existingRoom = await findRoomByName(roomName);

  if (existingRoom) {
    throw new AppErrors("Tên phòng đã tồn tại", 409);
  }

  return await createRoom({
    room_name: roomName,
    description: roomData.description?.trim() || null,
    status: roomData.status ?? "ACTIVE",
  });
};

// 3. Cập nhật phòng
export const editRoom = async (id, roomData) => {
  const idResult = validateId(id);

  if (!idResult.valid) {
    throw new AppErrors(idResult.errors.join(", "), 400);
  }

  const validId = Number(id);

  const room = await findRoomById(validId);

  if (!room) {
    throw new AppErrors("Phòng chiếu không tồn tại", 404);
  }

  const validation = validateRoomData(roomData);

  if (!validation.valid) {
    throw new AppErrors(validation.errors.join(", "), 400);
  }

  const roomName = roomData.room_name.trim();

  const existingRoom = await findRoomByName(roomName);

  if (existingRoom && Number(existingRoom.room_id) !== validId) {
    throw new AppErrors("Tên phòng đã tồn tại", 409);
  }

  const roomDescription =
    roomData.description === undefined
      ? room.description
      : roomData.description?.trim() || null;

  const roomStatus =
    roomData.status === undefined || roomData.status === null
      ? room.status
      : roomData.status;

  await updateRoom(validId, {
    room_name: roomName,
    description: roomDescription,
    status: roomStatus,
  });

  return true;
};

// 4. Xóa phòng
export const removeRoom = async (id) => {
  const idResult = validateId(id);

  if (!idResult.valid) {
    throw new AppErrors(idResult.errors.join(", "), 400);
  }

  const validId = Number(id);

  const room = await findRoomById(validId);

  if (!room) {
    throw new AppErrors("Phòng chiếu không tồn tại", 404);
  }

  try {
    await deleteRoom(validId);
  } catch (error) {
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      throw new AppErrors(
        "Không thể xóa phòng vì dữ liệu đang được sử dụng",
        409,
      );
    }

    throw error;
  }

  return true;
};
