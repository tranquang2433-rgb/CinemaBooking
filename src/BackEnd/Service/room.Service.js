import {
  findAllRooms,
  findRoomById,
  findRoomByName,
  createRoom,
  updateRoom,
  deleteRoom,
} from "../Repository/room.Repository.js";
import { validateId } from "../validator/account.Validate.js";

import { AppErrors } from "../validator/AppErrors.js";

// 1. Lấy danh sách phòng
export const getAllRooms = async () => {
  return await findAllRooms();
};
export const getRoomById = async (id) => {
  const idValidated = validateId(id);
  if (!idValidated.valid) {
    throw new AppErrors(idValidated.errors.join(","), 400);
  }
  const room = findRoomById(id);
  if (!room) {
    throw new AppErrors("KHong tim thay phong", 404);
  }
  return room;
};
// 2. Thêm phòng
export const addRoom = async (roomData) => {
  if (!roomData.room_name || !roomData.room_name.trim()) {
    throw new AppErrors("Vui lòng nhập tên phòng", 400);
  }

  const existingRoom = await findRoomByName(roomData.room_name.trim());

  if (existingRoom) {
    throw new AppErrors("Tên phòng đã tồn tại", 409);
  }

  const status = roomData.status || "ACTIVE";

  if (!["ACTIVE", "INACTIVE"].includes(status)) {
    throw new AppErrors("Trạng thái phòng không hợp lệ", 400);
  }

  return await createRoom({
    ...roomData,
    room_name: roomData.room_name.trim(),
    status,
  });
};

// 3. Sửa phòng
export const editRoom = async (id, roomData) => {
  const room = await findRoomById(id);

  if (!room) {
    throw new AppErrors("Phòng chiếu không tồn tại", 404);
  }

  if (!roomData.room_name || !roomData.room_name.trim()) {
    throw new AppErrors("Vui lòng nhập tên phòng", 400);
  }

  const existingRoom = await findRoomByName(roomData.room_name.trim());

  if (existingRoom && existingRoom.room_id !== Number(id)) {
    throw new AppErrors("Tên phòng đã tồn tại", 409);
  }

  if (!["ACTIVE", "INACTIVE"].includes(roomData.status)) {
    throw new AppErrors("Trạng thái phòng không hợp lệ", 400);
  }

  await updateRoom(id, {
    ...roomData,
    room_name: roomData.room_name.trim(),
  });

  return true;
};

// 4. Xóa phòng -> chinh sua lai xoa phong sau khi hoanf thanh showtime.
export const removeRoom = async (id) => {
  const room = await findRoomById(id);

  if (!room) {
    throw new AppErrors("Phòng chiếu không tồn tại", 404);
  }
  await deleteRoom(id);

  return true;
};
