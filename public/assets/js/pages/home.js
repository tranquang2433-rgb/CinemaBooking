// Hiệu ứng đơn giản cho thanh điều hướng.
document.querySelectorAll(".nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.querySelectorAll(".nav-link").forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
  });
});

const nowShowingContainer = document.getElementById("nowShowingMovies");
const comingSoonContainer = document.getElementById("comingSoonMovies");

function addMovieCard(container, movie, statusText) {
  const card = document.createElement("article");
  card.className = "public-movie-card";

  const poster = document.createElement("img");
  poster.className = "public-movie-poster";
  poster.alt = `Poster phim ${movie.title || ""}`;
  poster.loading = "lazy";
  poster.src = movie.poster_url || "assets/images/banner.jpg";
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

function renderMovieGroup(container, movies, statusText) {
  container.replaceChildren();
  if (!movies.length) {
    const message = document.createElement("p");
    message.className = "movie-list-message";
    message.textContent = "Chưa có phim trong mục này.";
    container.append(message);
    return;
  }
  movies.forEach((movie) => addMovieCard(container, movie, statusText));
}

async function loadPublicMovies() {
  try {
    // API công khai, không cần token đăng nhập.
    const response = await fetch("/api/movies");
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Không tải được danh sách phim.");

    const movies = result.data || [];
    renderMovieGroup(nowShowingContainer, movies.filter((movie) => ["SHOWING", "NOW_SHOWING"].includes(movie.status)), "Đang chiếu");
    renderMovieGroup(comingSoonContainer, movies.filter((movie) => movie.status === "COMING_SOON"), "Sắp chiếu");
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
