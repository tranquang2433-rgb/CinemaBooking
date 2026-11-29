const grid = document.querySelector("#movie-grid");
const note = document.querySelector("#catalog-note");
const search = document.querySelector("#search");
const palette = [
  "#76202f",
  "#214341",
  "#7b1c48",
  "#55545a",
  "#20334a",
  "#9a142b",
];
let movies = [];

function renderMovies(list) {
  grid.innerHTML = "";
  for (const [index, movie] of list.entries()) {
    const card = document.createElement("article");
    card.className = "movie-card";
    const poster = document.createElement("div");
    poster.className = "movie-poster";
    poster.style.backgroundColor = palette[index % palette.length];
    if (movie.poster_url)
      poster.style.backgroundImage = `linear-gradient(#0002,#0005),url("${String(movie.poster_url).replaceAll('"', "%22")}")`;
    const age = document.createElement("span");
    age.className = "age";
    age.textContent = movie.age_rating || "T13";
    const title = document.createElement("span");
    title.textContent = movie.title || "Phim mới";
    poster.append(age, title);
    const heading = document.createElement("h3");
    heading.textContent = movie.title || "Phim mới";
    const genre = document.createElement("p");
    genre.textContent = movie.genre || movie.format || "Đang cập nhật";
    const times = document.createElement("div");
    times.className = "times";
    times.textContent = "Xem lịch chiếu";
    card.append(poster, heading, genre, times);
    grid.append(card);
  }
  note.hidden = list.length > 0;
  if (!list.length)
    note.textContent = movies.length
      ? "Không tìm thấy phim phù hợp."
      : "Chưa có phim trong danh sách. Hãy quay lại sau nhé!";
}

try {
  const response = await fetch("/api/movies");
  if (!response.ok) throw new Error("Không thể tải phim");
  const payload = await response.json();
  movies = Array.isArray(payload.data) ? payload.data : [];
  renderMovies(movies);
} catch {
  note.textContent = "Chưa tải được danh sách phim. Vui lòng thử lại sau.";
}

search.addEventListener("input", () => {
  const query = search.value.trim().toLocaleLowerCase("vi");
  renderMovies(
    movies.filter((movie) =>
      String(movie.title || "")
        .toLocaleLowerCase("vi")
        .includes(query),
    ),
  );
});

const dialog = document.querySelector("#auth-dialog");
const form = document.querySelector("#auth-form");
const title = document.querySelector("#dialog-title");
const registerFields = document.querySelector("#register-fields");
const message = form.querySelector(".form-message");
const submit = form.querySelector(".submit-button");
const usersButton = document.querySelector("#users-button");
const usersDialog = document.querySelector("#users-dialog");
const profileMessage = document.querySelector(".profile-message");
let mode = "login";
let signedInAccount = null;

function setSignedIn(account) {
  signedInAccount = account;
  document.querySelectorAll("[data-open]").forEach((button) => {
    button.hidden = Boolean(account);
  });
  usersButton.hidden = !account;
  document.querySelector("#movie-management-button").hidden =
    !account || Number(account.role) !== 1;
  if (!account || Number(account.role) !== 1) {
    document.querySelector("#movie-management").hidden = true;
  }
}

const savedToken = localStorage.getItem("cinemini_token");
const savedAccount = localStorage.getItem("cinemini_account");
if (savedToken && savedAccount) {
  try {
    setSignedIn(JSON.parse(savedAccount));
  } catch {
    localStorage.removeItem("cinemini_token");
    localStorage.removeItem("cinemini_account");
  }
}

function setMode(next) {
  mode = next;
  const registering = mode === "register";
  title.textContent = registering ? "Đăng ký" : "Đăng nhập";
  submit.textContent = title.textContent;
  registerFields.hidden = !registering;
  registerFields.querySelectorAll("input").forEach((input) => {
    input.required = registering;
  });
  form.querySelector('[name="password"]').autocomplete = registering
    ? "new-password"
    : "current-password";
  form.querySelector(".switch-mode").innerHTML = registering
    ? 'Đã có tài khoản? <button type="button" data-switch="login">Đăng nhập</button>'
    : 'Chưa có tài khoản? <button type="button" data-switch="register">Đăng ký</button>';
  message.textContent = "";
}

document.querySelectorAll("[data-open]").forEach((button) =>
  button.addEventListener("click", () => {
    setMode(button.dataset.open);
    dialog.showModal();
  }),
);
form
  .querySelector(".dialog-close")
  .addEventListener("click", () => dialog.close());
usersDialog
  .querySelector(".dialog-close")
  .addEventListener("click", () => usersDialog.close());
usersButton.addEventListener("click", async () => {
  usersDialog.showModal();
  profileMessage.textContent = "Đang tải thông tin...";
  const token = localStorage.getItem("cinemini_token");
  try {
    const response = await fetch(
      `/api/users/${encodeURIComponent(signedInAccount.id)}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    const payload = await response.json();
    if (!response.ok)
      throw new Error(payload.message || "Không thể tải thông tin người dùng.");
    const user = payload.data || {};
    document.querySelector("#profile-name").textContent =
      user.full_name || user.fullname || signedInAccount.name || "—";
    document.querySelector("#profile-email").textContent =
      user.email || signedInAccount.email || "—";
    document.querySelector("#profile-phone").textContent =
      user.phone || "Chưa cập nhật";
    document.querySelector("#profile-role").textContent =
      user.role_name ||
      signedInAccount.role_name ||
      signedInAccount.role ||
      "—";
    profileMessage.textContent = "";
  } catch (error) {
    profileMessage.textContent = error.message;
  }
});
document.querySelector("#logout-button").addEventListener("click", () => {
  localStorage.removeItem("cinemini_token");
  localStorage.removeItem("cinemini_account");
  setSignedIn(null);
  usersDialog.close();
  document.querySelector("#management-search").value = "";
  window.location.hash = "#home";
  document.querySelector("#home").scrollIntoView({ behavior: "smooth", block: "start" });
});
form.addEventListener("click", (event) => {
  const switchButton = event.target.closest("[data-switch]");
  if (switchButton) setMode(switchButton.dataset.switch);
});
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  message.textContent = "";
  submit.disabled = true;
  const values = Object.fromEntries(new FormData(form));
  const body =
    mode === "register"
      ? {
          fullname: values.fullname.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          password: values.password,
        }
      : { email: values.email.trim(), password: values.password };
  try {
    const response = await fetch(`/api/users/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok)
      throw new Error(
        result.message || result.error || "Có lỗi xảy ra, vui lòng thử lại.",
      );
    if (mode === "login" && result.result?.token) {
      localStorage.setItem("cinemini_token", result.result.token);
      const account = result.result.account;
      if (!account?.id)
        throw new Error(
          "Đăng nhập thành công nhưng thiếu mã người dùng trong phản hồi API.",
        );
      localStorage.setItem("cinemini_account", JSON.stringify(account));
      setSignedIn(account);
    }
    message.style.color = "#72d9a0";
    message.textContent = result.message || "Thành công!";
    if (mode === "register") {
      setMode("login");
      message.style.color = "#72d9a0";
      message.textContent = "Đăng ký thành công. Bạn có thể đăng nhập.";
    } else setTimeout(() => dialog.close(), 800);
  } catch (error) {
    message.style.color = "";
    message.textContent = error.message;
  } finally {
    submit.disabled = false;
  }
});

const managementButton = document.querySelector("#movie-management-button");
const managementSection = document.querySelector("#movie-management");
const managementList = document.querySelector("#management-movie-list");
const managementMessage = document.querySelector("#management-message");
const managementEmpty = document.querySelector("#management-empty");
const managementSearch = document.querySelector("#management-search");
const managementCount = document.querySelector("#management-count");
const editor = document.querySelector("#movie-editor");
const movieForm = document.querySelector("#movie-form");
const movieFormMessage = movieForm.querySelector(".form-message");
const movieFormTitle = document.querySelector("#movie-editor-title");
let managedMovies = [];

async function adminRequest(path = "", options = {}) {
  const token = localStorage.getItem("cinemini_token");
  const response = await fetch(`/api/admin/movies${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok)
    throw new Error(payload.message || "Không thể thực hiện thao tác phim.");
  return payload;
}

function prettyStatus(status) {
  return (
    { SHOWING: "Đang chiếu", COMING_SOON: "Sắp chiếu", ENDED: "Đã kết thúc" }[
      status
    ] ||
    status ||
    "—"
  );
}

function renderManagedMovies() {
  const query = managementSearch.value.trim().toLocaleLowerCase("vi");
  const filtered = managedMovies.filter((movie) =>
    String(movie.title || "")
      .toLocaleLowerCase("vi")
      .includes(query),
  );
  managementList.replaceChildren();
  for (const movie of filtered) {
    const row = document.createElement("tr");
    const titleCell = document.createElement("td");
    titleCell.className = "managed-title";
    const title = document.createElement("strong");
    title.textContent = movie.title || "Phim chưa đặt tên";
    const id = document.createElement("small");
    id.textContent = `Mã phim #${movie.movie_id}`;
    titleCell.append(title, id);
    row.append(titleCell);
    const values = [
      `${movie.duration || "—"} phút`,
      movie.release_date
        ? String(movie.release_date).slice(0, 10)
        : "Chưa cập nhật",
      movie.end_date ? String(movie.end_date).slice(0, 10) : "Chưa cập nhật",
      movie.format || "Chưa cập nhật",
      movie.age_rating || "Mọi lứa tuổi",
    ];
    for (const value of values) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    status.className = `status-pill status-${String(movie.status || "").toLowerCase()}`;
    status.textContent = prettyStatus(movie.status);
    statusCell.append(status);
    row.append(statusCell);
    const actions = document.createElement("td");
    actions.className = "movie-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "text-button";
    edit.dataset.editMovie = movie.movie_id;
    edit.textContent = "Sửa";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "text-button danger";
    remove.dataset.deleteMovie = movie.movie_id;
    remove.textContent = "Xóa";
    actions.append(edit, remove);
    row.append(actions);
    managementList.append(row);
  }
  managementCount.textContent = `${filtered.length} / ${managedMovies.length} phim`;
  managementEmpty.hidden = filtered.length > 0;
  managementEmpty.querySelector("strong").textContent =
    managedMovies.length && query ? "Không tìm thấy phim" : "Chưa có phim nào";
  managementEmpty.querySelector("p").textContent =
    managedMovies.length && query
      ? "Thử từ khóa khác để tìm phim."
      : "Bấm “Thêm phim” để tạo phim đầu tiên trong danh mục.";
  document.querySelector("#movie-stat-total").textContent =
    managedMovies.length;
  document.querySelector("#movie-stat-showing").textContent =
    managedMovies.filter((movie) => movie.status === "SHOWING").length;
  document.querySelector("#movie-stat-upcoming").textContent =
    managedMovies.filter((movie) => movie.status === "COMING_SOON").length;
}

async function loadManagedMovies() {
  managementMessage.textContent = "Đang tải danh sách phim...";
  try {
    const payload = await adminRequest();
    managedMovies = Array.isArray(payload.data) ? payload.data : [];
    renderManagedMovies();
    managementMessage.textContent = "";
  } catch (error) {
    managementMessage.textContent = error.message;
  }
}

managementButton.addEventListener("click", () => {
  managementSection.hidden = false;
  managementSection.scrollIntoView({ behavior: "smooth", block: "start" });
  loadManagedMovies();
});
managementSearch.addEventListener("input", renderManagedMovies);

document.querySelector("#add-movie-button").addEventListener("click", () => {
  movieForm.reset();
  movieForm.elements.movie_id.value = "";
  movieForm.elements.status.value = "SHOWING";
  movieForm.elements.end_date.min = "";
  movieFormTitle.textContent = "Thêm phim";
  movieFormMessage.textContent = "";
  editor.showModal();
});

movieForm.elements.release_date.addEventListener("change", () => {
  movieForm.elements.end_date.min = movieForm.elements.release_date.value;
});

movieForm
  .querySelector(".dialog-close")
  .addEventListener("click", () => editor.close());
document
  .querySelector("#cancel-movie")
  .addEventListener("click", () => editor.close());

managementList.addEventListener("click", async (event) => {
  const editButton = event.target.closest("[data-edit-movie]");
  const deleteButton = event.target.closest("[data-delete-movie]");
  if (editButton) {
    const movie = managedMovies.find(
      (item) => String(item.movie_id) === editButton.dataset.editMovie,
    );
    let record = movie;
    try {
      record =
        (
          await adminRequest(
            `/${encodeURIComponent(editButton.dataset.editMovie)}`,
          )
        ).data || movie;
    } catch (error) {
      managementMessage.textContent = error.message;
      return;
    }
    movieForm.reset();
    for (const field of movieForm.elements) {
      if (field.name && Object.hasOwn(record || {}, field.name)) {
        let value = record[field.name] ?? "";
        if (["release_date", "end_date"].includes(field.name) && value)
          value = String(value).slice(0, 10);
        field.value = value;
      }
    }
    movieForm.elements.end_date.min = movieForm.elements.release_date.value;
    movieForm.elements.movie_id.value = editButton.dataset.editMovie;
    movieFormTitle.textContent = "Cập nhật phim";
    movieFormMessage.textContent = "";
    editor.showModal();
  }
  if (deleteButton && window.confirm("Bạn có chắc muốn xóa phim này?")) {
    try {
      await adminRequest(
        `/${encodeURIComponent(deleteButton.dataset.deleteMovie)}`,
        { method: "DELETE" },
      );
      await loadManagedMovies();
      const response = await fetch("/api/movies");
      const payload = await response.json();
      movies = Array.isArray(payload.data) ? payload.data : [];
      renderMovies(movies);
      managementMessage.textContent = "Đã xóa phim.";
    } catch (error) {
      managementMessage.textContent = error.message;
    }
  }
});

movieForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(movieForm));
  const id = values.movie_id;
  delete values.movie_id;
  values.duration = Number(values.duration);
  for (const key of [
    "description",
    "release_date",
    "end_date",
    "age_rating",
    "language",
    "format",
  ]) {
    if (!values[key]) values[key] = null;
  }
  const saveButton = movieForm.querySelector("[type=submit]");
  saveButton.disabled = true;
  movieFormMessage.textContent = "";
  try {
    const payload = await adminRequest(id ? `/${encodeURIComponent(id)}` : "", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(values),
    });
    editor.close();
    await loadManagedMovies();
    const response = await fetch("/api/movies");
    const catalog = await response.json();
    movies = Array.isArray(catalog.data) ? catalog.data : [];
    renderMovies(movies);
    managementMessage.textContent =
      payload.message || (id ? "Đã cập nhật phim." : "Đã thêm phim.");
  } catch (error) {
    movieFormMessage.textContent = error.message;
  } finally {
    saveButton.disabled = false;
  }
});
