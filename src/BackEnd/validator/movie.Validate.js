import { validationResult } from "./validateResult.js";

// Kiểm tra ngày có đúng định dạng YYYY-MM-DD và tồn tại hay không
const isValidDate = (date) => {
  if (typeof date !== "string") {
    return false;
  }

  const regex = /^\d{4}-\d{2}-\d{2}$/;

  if (!regex.test(date)) {
    return false;
  }

  const [year, month, day] = date.split("-").map(Number);

  const parsedDate = new Date(Date.UTC(year, month - 1, day));

  return (
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day
  );
};

// Kiểm tra dữ liệu phim
export const validateMovieData = (movieData) => {
  const result = validationResult();

  // Kiểm tra dữ liệu có phải object không
  if (!movieData || typeof movieData !== "object" || Array.isArray(movieData)) {
    result.valid = false;
    result.errors.push("Du lieu phim khong hop le");
    return result;
  }

  // Kiểm tra tên phim
  if (typeof movieData.title !== "string" || movieData.title.trim() === "") {
    result.valid = false;
    result.errors.push("Ten phim khong duoc de trong");
  } else if (movieData.title.trim().length > 255) {
    result.valid = false;
    result.errors.push("Ten phim toi da 255 ky tu");
  }

  // Kiểm tra thời lượng
  if (!Number.isInteger(movieData.duration) || movieData.duration <= 0) {
    result.valid = false;
    result.errors.push("Thoi luong phim phai la so nguyen duong");
  }

  // Kiểm tra mô tả
  if (
    movieData.description != null &&
    typeof movieData.description !== "string"
  ) {
    result.valid = false;
    result.errors.push("Mo ta phim khong hop le");
  }

  // Kiểm tra giới hạn độ tuổi
  if (
    movieData.age_rating != null &&
    (typeof movieData.age_rating !== "string" ||
      movieData.age_rating.length > 20)
  ) {
    result.valid = false;
    result.errors.push("Gioi han do tuoi khong hop le");
  }

  // Kiểm tra ngôn ngữ
  if (
    movieData.language != null &&
    (typeof movieData.language !== "string" || movieData.language.length > 50)
  ) {
    result.valid = false;
    result.errors.push("Ngon ngu khong hop le");
  }

  // Kiểm tra định dạng phim
  if (movieData.format != null && !["2D", "3D"].includes(movieData.format)) {
    result.valid = false;
    result.errors.push("Dinh dang phim chi duoc la 2D hoac 3D");
  }

  // Kiểm tra trạng thái phim
  if (!["NOW_SHOWING", "COMING_SOON", "ENDED"].includes(movieData.status)) {
    result.valid = false;
    result.errors.push("Trang thai phim khong hop le");
  }

  // Kiểm tra ngày bắt đầu chiếu
  if (movieData.release_date != null && !isValidDate(movieData.release_date)) {
    result.valid = false;
    result.errors.push("Ngay bat dau chieu phim khong hop le");
  }

  // Kiểm tra ngày kết thúc chiếu
  if (movieData.end_date != null && !isValidDate(movieData.end_date)) {
    result.valid = false;
    result.errors.push("Ngay ket thuc chieu phim khong hop le");
  }

  // Ngày kết thúc phải sau hoặc bằng ngày bắt đầu
  if (
    isValidDate(movieData.release_date) &&
    isValidDate(movieData.end_date) &&
    movieData.end_date < movieData.release_date
  ) {
    result.valid = false;
    result.errors.push("Ngay ket thuc phai sau ngay bat dau");
  }
  // Kiểm tra thể loại phim
  if (
    movieData.genre != null &&
    (typeof movieData.genre !== "string" ||
      movieData.genre.trim() === "" ||
      movieData.genre.length > 100)
  ) {
    result.valid = false;
    result.errors.push("The loai phim khong hop le");
  }

  return result;
};
