// Gọi API cùng máy chủ đang chạy Frontend.
const API = {
  async post(url, data) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });

    let result = {};
    try {
      result = await response.json();
    } catch {
      result = {};
    }

    if (!response.ok) {
      throw new Error(result.message || result.error || "Yêu cầu không thành công.");
    }

    return result;
  }
};

window.API = API;
