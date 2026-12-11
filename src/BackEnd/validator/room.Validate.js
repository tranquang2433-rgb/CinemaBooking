import { validationResult } from "./validateResult.js";

export const validateRoomData = (roomData) => {
  const result = validationResult();

  if (!roomData || typeof roomData !== "object" || Array.isArray(roomData)) {
    result.valid = false;
    result.errors.push("Du lieu phong chieu khong hop le");
    return result;
  }

  const { room_name, description, status } = roomData;

  // Kiểm tra tên phòng
  if (typeof room_name !== "string" || room_name.trim() === "") {
    result.valid = false;
    result.errors.push("Ten phong khong duoc de trong");
  } else if (room_name.trim().length > 100) {
    result.valid = false;
    result.errors.push("Ten phong toi da 100 ky tu");
  }

  // Kiểm tra mô tả
  if (
    description !== undefined &&
    description !== null &&
    typeof description !== "string"
  ) {
    result.valid = false;
    result.errors.push("Mo ta phong khong hop le");
  }

  // Kiểm tra trạng thái
  if (
    status !== undefined &&
    status !== null &&
    !["ACTIVE", "INACTIVE"].includes(status)
  ) {
    result.valid = false;
    result.errors.push("Trang thai phong khong hop le");
  }

  return result;
};
