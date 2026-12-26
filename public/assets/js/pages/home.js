// Hiệu ứng đơn giản cho thanh điều hướng.
document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});

const nowShowingContainer = document.getElementById("nowShowingMovies");
const comingSoonContainer = document.getElementById("comingSoonMovies");
const movieDetailModal = document.getElementById("movieDetailModal");
const publicShowtimeList = document.getElementById("publicShowtimeList");
const publicShowtimeDate = document.getElementById("publicShowtimeDate");
const homeMovieSearch = document.getElementById("homeMovieSearch");
let activeDetailMovieId = null;
let showtimeRequestId = 0;
let allPublicMovies = [];

function getLocalPoster(movie) {
  try {
    const posters = JSON.parse(localStorage.getItem("cinemabooking.moviePosters") || "{}");
    return posters[String(movie.movie_id)] || movie.poster_url || "assets/images/banner.jpg";
  } catch {
    return movie.poster_url || "assets/images/banner.jpg";
  }
}

function displayMovieDate(value) {
  if (!value) return "Chưa cập nhật";
  const [year, month, day] = String(value).slice(0, 10).split("-");
  return year && month && day ? `${day}/${month}/${year}` : String(value);
}

function displayShowtimeDateTime(value) {
  const date = new Date(String(value).includes("T") ? value : String(value).replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

async function loadMovieShowtimes(movieId, date) {
  const requestId = ++showtimeRequestId;
  publicShowtimeList.replaceChildren();
  const loading = document.createElement("p");
  loading.className = "public-showtime-message";
  loading.textContent = "Đang tải suất chiếu...";
  publicShowtimeList.append(loading);
  try {
    const query = date ? `?date=${encodeURIComponent(date)}` : "";
    const response = await fetch(`/api/showtimes/movie/${encodeURIComponent(movieId)}${query}`);
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Không tải được suất chiếu.");
    if (requestId !== showtimeRequestId || String(activeDetailMovieId) !== String(movieId)) return;
    const showtimes = result.data || [];
    publicShowtimeList.replaceChildren();
    if (!showtimes.length) {
      const empty = document.createElement("p");
      empty.className = "public-showtime-message";
      empty.textContent = "Ngày này chưa có suất chiếu.";
      publicShowtimeList.append(empty);
      return;
    }
    showtimes.forEach((showtime) => {
      const card = document.createElement("article");
      card.className = "public-showtime-card";
      const details = document.createElement("div");
      const time = document.createElement("p");
      time.className = "public-showtime-time";
      time.textContent = displayShowtimeDateTime(showtime.start_time);
      const room = document.createElement("p");
      room.className = "public-showtime-detail";
      room.textContent = `${showtime.room_name || `Phòng ${showtime.room_id}`} · Kết thúc ${displayShowtimeDateTime(showtime.end_time)}`;
      details.append(time, room);
      const price = document.createElement("span");
      price.className = "public-showtime-price";
      price.textContent = `${new Intl.NumberFormat("vi-VN").format(Number(showtime.ticket_price) || 0)} ₫`;
      const bookLink = document.createElement("a");
      bookLink.className = "button button-primary public-book-button";
      bookLink.href = `booking.html?showtime=${encodeURIComponent(showtime.showtime_id)}`;
      bookLink.textContent = "Chọn ghế";
      card.append(details, price, bookLink);
      publicShowtimeList.append(card);
    });
  } catch (error) {
    if (requestId !== showtimeRequestId) return;
    const message = document.createElement("p");
    message.className = "public-showtime-message";
    message.textContent = error.message || "Không tải được suất chiếu.";
    publicShowtimeList.replaceChildren(message);
  }
}

function showMovieDetails(movie, statusText) {
  activeDetailMovieId = movie.movie_id;
  const poster = document.getElementById("movieDetailPoster");
  poster.src = getLocalPoster(movie);
  poster.alt = `Poster phim ${movie.title || ""}`;
  poster.onerror = () => { poster.onerror = null; poster.src = "assets/images/banner.jpg"; };
  document.getElementById("movieDetailTitle").textContent = movie.title || "Chưa có tên phim";
  document.getElementById("movieDetailMeta").textContent = [statusText, movie.genre, movie.duration ? `${movie.duration} phút` : "", movie.age_rating]
    .filter(Boolean).join(" · ");
  document.getElementById("movieDetailDescription").textContent = movie.description || "Thông tin phim sẽ được cập nhật.";
  const facts = [
    ["Thể loại", movie.genre], ["Thời lượng", movie.duration ? `${movie.duration} phút` : ""],
    ["Độ tuổi", movie.age_rating], ["Ngôn ngữ", movie.language], ["Định dạng", movie.format],
    ["Ngày khởi chiếu", displayMovieDate(movie.release_date)]
  ];
  document.getElementById("movieDetailFacts").replaceChildren(...facts.map(([label, value]) => {
    const item = document.createElement("div");
    const term = document.createElement("dt"); term.textContent = label;
    const description = document.createElement("dd"); description.textContent = value || "Chưa cập nhật";
    item.append(term, description);
    return item;
  }));
  const today = new Date();
  publicShowtimeDate.value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  loadMovieShowtimes(movie.movie_id, publicShowtimeDate.value);
  movieDetailModal.hidden = false;
  document.getElementById("closeMovieDetail").focus();
}

function closeMovieDetails() { movieDetailModal.hidden = true; activeDetailMovieId = null; showtimeRequestId += 1; }

function addMovieCard(container, movie, statusText) {
  const card = document.createElement("article");
  card.className = "public-movie-card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Xem thông tin phim ${movie.title || ""}`);
  card.addEventListener("click", () => showMovieDetails(movie, statusText));
  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      showMovieDetails(movie, statusText);
    }
  });

  const poster = document.createElement("img");
  poster.className = "public-movie-poster";
  poster.alt = `Poster phim ${movie.title || ""}`;
  poster.loading = "lazy";
  poster.src = getLocalPoster(movie);
  poster.addEventListener("error", () => { poster.src = "assets/images/banner.jpg"; }, { once: true });

  const info = document.createElement("div");
  info.className = "public-movie-info";
  const title = document.createElement("h3");
  title.textContent = movie.title || "Chưa có tên phim";
  const meta = document.createElement("p");
  meta.className = "public-movie-meta";
  meta.textContent = [statusText, movie.genre, movie.duration ? `${movie.duration} phút` : "", movie.age_rating]
    .filter(Boolean).join(" · ");
  const description = document.createElement("p");
  description.className = "public-movie-description";
  description.textContent = movie.description || "Thông tin phim sẽ được cập nhật.";

  info.append(title, meta, description);
  card.append(poster, info);
  container.append(card);
}

function renderMovieGroup(container, movies, statusText, emptyText = "Chưa có phim trong mục này.") {
  container.replaceChildren();
  if (!movies.length) {
    const message = document.createElement("p");
    message.className = "movie-list-message";
    message.textContent = emptyText;
    container.append(message);
    return;
  }
  movies.forEach((movie) => addMovieCard(container, movie, statusText));
}

function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLocaleLowerCase("vi-VN")
    .trim();
}

function filterPublicMovies() {
  const query = normalizeSearchText(homeMovieSearch.value);
  const matches = allPublicMovies.filter((movie) => {
    const searchableText = normalizeSearchText([
      movie.title,
      movie.genre,
      movie.description,
      movie.language,
      movie.format,
      movie.age_rating,
    ].join(" "));
    return !query || searchableText.includes(query);
  });
  const emptyText = query ? "Không tìm thấy phim phù hợp." : "Chưa có phim trong mục này.";
  renderMovieGroup(nowShowingContainer, matches.filter((movie) => ["SHOWING", "NOW_SHOWING"].includes(movie.status)), "Đang chiếu", emptyText);
  renderMovieGroup(comingSoonContainer, matches.filter((movie) => movie.status === "COMING_SOON"), "Sắp chiếu", emptyText);
}

async function loadPublicMovies() {
  try {
    // API công khai, không cần token đăng nhập.
    const response = await fetch("/api/movies");
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Không tải được danh sách phim.");

    allPublicMovies = result.data || [];
    filterPublicMovies();
  } catch {
    [nowShowingContainer, comingSoonContainer].forEach((container) => {
      container.replaceChildren();
      const message = document.createElement("p");
      message.className = "movie-list-message";
      message.textContent = "Không tải được danh sách phim. Vui lòng thử lại sau.";
      container.append(message);
    });
  }
}

loadPublicMovies();
homeMovieSearch.addEventListener("input", filterPublicMovies);

document.getElementById("closeMovieDetail").addEventListener("click", closeMovieDetails);
publicShowtimeDate.addEventListener("change", () => {
  if (activeDetailMovieId) loadMovieShowtimes(activeDetailMovieId, publicShowtimeDate.value);
});
movieDetailModal.addEventListener("click", (event) => {
  if (event.target === movieDetailModal) closeMovieDetails();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !movieDetailModal.hidden) closeMovieDetails();
});
