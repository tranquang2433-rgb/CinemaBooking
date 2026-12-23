const movieRows = document.getElementById("movieRows");
const pageMessage = document.getElementById("pageMessage");
const editBackdrop = document.getElementById("editBackdrop");
const movieForm = document.getElementById("movieForm");
let movies = [];
let editingId = null;
let selectedPoster = null;
let posterWasCleared = false;
const POSTER_STORAGE_KEY = "cinemabooking.moviePosters";
let posterDirectoryHandle = null;

function getPosterStore() {
  try {
    return JSON.parse(localStorage.getItem(POSTER_STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function getPoster(movie) {
  return (
    getPosterStore()[String(movie.movie_id)] ||
    movie.poster_url ||
    "assets/images/banner.jpg"
  );
}

function savePoster(movieId, dataUrl) {
  const posters = getPosterStore();
  if (dataUrl) posters[String(movieId)] = dataUrl;
  else delete posters[String(movieId)];
  try {
    localStorage.setItem(POSTER_STORAGE_KEY, JSON.stringify(posters));
    return true;
  } catch {
    return false;
  }
}

async function writePosterFile(movieId, dataUrl) {
  if (!posterDirectoryHandle) {
    throw new Error(
      "Hãy chọn thư mục public/assets/images trước khi lưu poster.",
    );
  }

  const filename = `movie-${movieId}.jpg`;
  const imageBlob = await (await fetch(dataUrl)).blob();
  const fileHandle = await posterDirectoryHandle.getFileHandle(filename, {
    create: true,
  });
  const writable = await fileHandle.createWritable();
  await writable.write(imageBlob);
  await writable.close();
  return `/assets/images/${filename}`;
}

function getSavedAccount() {
  try {
    return JSON.parse(localStorage.getItem("account") || "{}");
  } catch {
    return {};
  }
}

function showMessage(element, message, success = false) {
  element.textContent = message;
  element.classList.add("show");
  element.classList.toggle("success", success);
}

async function request(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${localStorage.getItem("token")}`,
      ...options.headers,
    },
  });
  let result = {};
  try {
    result = await response.json();
  } catch {
    result = {};
  }
  if (!response.ok)
    throw new Error(
      result.message || result.error || "Không thể thực hiện yêu cầu.",
    );
  return result;
}

function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

function normalizeMovieTitle(title) {
  return String(title || "")
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("vi");
}

function displayDate(value) {
  if (!value) return "—";
  const date = String(value).slice(0, 10);
  const [year, month, day] = date.split("-");
  return year && month && day ? `${day}/${month}/${year}` : date;
}

function statusLabel(status) {
  if (status === "SHOWING" || status === "NOW_SHOWING") return "Đang chiếu";
  if (status === "COMING_SOON") return "Sắp chiếu";
  if (status === "ENDED") return "Đã kết thúc";
  return status || "—";
}

function renderMovies() {
  document.getElementById("movieCount").textContent = `${movies.length} phim`;
  if (!movies.length) {
    movieRows.innerHTML =
      '<tr><td colspan="9" class="empty-state">Không có phim phù hợp.</td></tr>';
    return;
  }
  movieRows.innerHTML = movies
    .map((movie) => {
      const statusClass =
        movie.status === "SHOWING" || movie.status === "NOW_SHOWING"
          ? "showing"
          : movie.status === "COMING_SOON"
            ? "coming"
            : "";
      return `<tr>
      <td>#${escapeHtml(movie.movie_id)}</td><td><img class="movie-poster-thumb" src="${escapeHtml(getPoster(movie))}" alt="Poster ${escapeHtml(movie.title || "phim")}" /></td><td>${escapeHtml(movie.title || "—")}</td>
      <td>${escapeHtml(movie.genre || "—")}</td><td>${escapeHtml(movie.duration)} phút</td>
      <td>${displayDate(movie.release_date)}</td><td>${escapeHtml(movie.format || "—")}</td>
      <td><span class="status-chip ${statusClass}">${escapeHtml(statusLabel(movie.status))}</span></td>
      <td><div class="row-actions"><button class="small-button" type="button" data-edit="${escapeHtml(movie.movie_id)}">Sửa</button><button class="small-button danger" type="button" data-delete="${escapeHtml(movie.movie_id)}">Xóa</button></div></td>
    </tr>`;
    })
    .join("");
}

async function loadMovies(title = "") {
  pageMessage.classList.remove("show", "success");
  movieRows.innerHTML =
    '<tr><td colspan="9" class="empty-state">Đang tải dữ liệu...</td></tr>';
  try {
    const url = title
      ? `/api/admin/movies/search?title=${encodeURIComponent(title)}`
      : "/api/admin/movies";
    const response = await request(url);
    movies = response.data || [];
    renderMovies();
  } catch (error) {
    movieRows.innerHTML =
      '<tr><td colspan="9" class="empty-state">Không tải được danh sách phim.</td></tr>';
    document.getElementById("movieCount").textContent = "";
    showMessage(pageMessage, error.message);
  }
}

function closeEditor() {
  editBackdrop.hidden = true;
  editingId = null;
  movieForm.reset();
  selectedPoster = null;
  posterWasCleared = false;
  document.getElementById("posterPreview").src = "assets/images/banner.jpg";
  document.getElementById("formMessage").classList.remove("show", "success");
}

function openEditor(movie = null) {
  movieForm.reset();
  document.getElementById("formMessage").classList.remove("show", "success");
  editingId = movie ? movie.movie_id : null;
  selectedPoster = null;
  posterWasCleared = false;
  document.getElementById("posterPreview").src = movie
    ? getPoster(movie)
    : "assets/images/banner.jpg";
  document.getElementById("editTitle").textContent = movie
    ? "Cập nhật phim"
    : "Thêm phim";
  if (movie) {
    for (const field of [
      "title",
      "description",
      "genre",
      "duration",
      "release_date",
      "end_date",
      "age_rating",
      "language",
      "format",
      "status",
    ]) {
      if (movie[field] != null && movieForm.elements[field]) {
        const value =
          field === "status" && movie[field] === "NOW_SHOWING"
            ? "SHOWING"
            : movie[field];
        movieForm.elements[field].value = field.includes("date")
          ? String(value).slice(0, 10)
          : value;
      }
    }
  }
  editBackdrop.hidden = false;
}

async function makeCompactPoster(file) {
  if (!file.type.startsWith("image/"))
    throw new Error("Vui lòng chọn một tệp hình ảnh.");
  if (file.size > 8 * 1024 * 1024) throw new Error("Ảnh phải nhỏ hơn 8 MB.");
  const source = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Không đọc được tệp ảnh."));
    reader.readAsDataURL(file);
  });
  const image = await new Promise((resolve, reject) => {
    const element = new Image();
    element.onload = () => resolve(element);
    element.onerror = () => reject(new Error("Tệp ảnh không hợp lệ."));
    element.src = source;
  });
  const scale = Math.min(1, 700 / image.width, 1000 / image.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.78);
}

document
  .getElementById("posterFile")
  .addEventListener("change", async (event) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    try {
      selectedPoster = await makeCompactPoster(file);
      posterWasCleared = false;
      document.getElementById("posterPreview").src = selectedPoster;
      document
        .getElementById("formMessage")
        .classList.remove("show", "success");
    } catch (error) {
      event.currentTarget.value = "";
      showMessage(document.getElementById("formMessage"), error.message);
    }
  });

document
  .getElementById("choosePosterFolder")
  .addEventListener("click", async () => {
    if (!window.showDirectoryPicker) {
      showMessage(
        document.getElementById("formMessage"),
        "Trình duyệt này chưa hỗ trợ ghi tệp vào thư mục. Hãy dùng Chrome hoặc Edge trên localhost.",
      );
      return;
    }

    try {
      posterDirectoryHandle = await window.showDirectoryPicker({
        mode: "readwrite",
      });
      document.getElementById("posterFolderStatus").textContent =
        `Đã chọn thư mục: ${posterDirectoryHandle.name}. Hãy chọn public/assets/images.`;
      document
        .getElementById("formMessage")
        .classList.remove("show", "success");
    } catch (error) {
      if (error.name !== "AbortError") {
        showMessage(
          document.getElementById("formMessage"),
          "Không thể mở thư mục để ghi poster.",
        );
      }
    }
  });

document.getElementById("clearPoster").addEventListener("click", () => {
  selectedPoster = null;
  posterWasCleared = true;
  document.getElementById("posterFile").value = "";
  document.getElementById("posterPreview").src = "assets/images/banner.jpg";
});

document
  .getElementById("addMovieButton")
  .addEventListener("click", () => openEditor());
document.getElementById("closeEdit").addEventListener("click", closeEditor);
document.getElementById("cancelEdit").addEventListener("click", closeEditor);
editBackdrop.addEventListener("click", (event) => {
  if (event.target === editBackdrop) closeEditor();
});

document.getElementById("searchForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const title = new FormData(event.currentTarget).get("title").trim();
  if (title) loadMovies(title);
  else loadMovies();
});
document.getElementById("showAllButton").addEventListener("click", () => {
  document.getElementById("searchForm").reset();
  loadMovies();
});

movieRows.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit]");
  const deleteButton = event.target.closest("[data-delete]");
  if (editButton) {
    const movie = movies.find(
      (item) => String(item.movie_id) === editButton.dataset.edit,
    );
    if (movie) openEditor(movie);
  }
  if (deleteButton) {
    const movie = movies.find(
      (item) => String(item.movie_id) === deleteButton.dataset.delete,
    );
    if (!movie || !window.confirm(`Xóa phim “${movie.title}”?`)) return;
    deleteButton.disabled = true;
    try {
      await request(`/api/admin/movies/${movie.movie_id}`, {
        method: "DELETE",
      });
      savePoster(movie.movie_id, null);
      await loadMovies(
        document.querySelector('#searchForm input[name="title"]').value.trim(),
      );
      showMessage(pageMessage, "Đã xóa phim.", true);
    } catch (error) {
      showMessage(pageMessage, error.message);
      deleteButton.disabled = false;
    }
  }
});

movieForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (selectedPoster && !posterDirectoryHandle) {
    showMessage(
      document.getElementById("formMessage"),
      "Hãy chọn thư mục public/assets/images trước khi lưu poster.",
    );
    return;
  }
  const submitButton = movieForm.querySelector('[type="submit"]');
  const wasEditing = Boolean(editingId);
  const values = new FormData(movieForm);
  const movie = {
    title: values.get("title").trim(),
    description: values.get("description").trim() || null,
    genre: values.get("genre").trim() || null,
    duration: Number(values.get("duration")),
    release_date: values.get("release_date") || null,
    end_date: values.get("end_date") || null,
    age_rating: values.get("age_rating").trim() || null,
    language: values.get("language").trim() || null,
    format: values.get("format"),
    status: values.get("status"),
  };
  submitButton.disabled = true;
  try {
    const matches = await request(
      `/api/admin/movies/search?title=${encodeURIComponent(movie.title)}`,
    );
    const duplicate = (matches.data || []).find(
      (item) =>
        normalizeMovieTitle(item.title) === normalizeMovieTitle(movie.title) &&
        String(item.movie_id) !== String(editingId),
    );
    if (duplicate) {
      showMessage(
        document.getElementById("formMessage"),
        `Phim “${duplicate.title}” đã tồn tại. Hãy nhập tên khác.`,
      );
      return;
    }

    const path = editingId
      ? `/api/admin/movies/${editingId}`
      : "/api/admin/movies";
    const result = await request(path, {
      method: editingId ? "PUT" : "POST",
      body: JSON.stringify(movie),
    });
    const movieId = editingId || result.data?.movie_id;
    let posterSaved = true;
    if (movieId && selectedPoster) {
      const posterPath = await writePosterFile(movieId, selectedPoster);
      posterSaved = savePoster(movieId, posterPath);
    } else if (movieId && posterWasCleared) {
      posterSaved = savePoster(movieId, null);
    }
    closeEditor();
    await loadMovies(
      document.querySelector('#searchForm input[name="title"]').value.trim(),
    );
    showMessage(
      pageMessage,
      posterSaved
        ? wasEditing
          ? "Phim đã được cập nhật."
          : "Đã thêm phim."
        : "Đã lưu ảnh nhưng không lưu được đường dẫn poster trong trình duyệt này.",
      posterSaved,
    );
  } catch (error) {
    showMessage(document.getElementById("formMessage"), error.message);
  } finally {
    submitButton.disabled = false;
  }
});

document.getElementById("logoutButton").addEventListener("click", () => {
  localStorage.removeItem("token");
  localStorage.removeItem("account");
  window.location.href = "index.html";
});

const currentAccount = getSavedAccount();
if (!localStorage.getItem("token") || Number(currentAccount.role) !== 1) {
  window.location.href = "index.html";
} else {
  document.getElementById("accountLabel").textContent =
    currentAccount.name ||
    currentAccount.fullname ||
    currentAccount.email ||
    "Quản trị viên";
  loadMovies();
}
