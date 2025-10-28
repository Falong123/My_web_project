// ===================== ⚙️ XỬ LÝ HIỂN THỊ CÁC KHUNG =====================

// Ẩn toàn bộ khung (Profile, Weather, Exchange)
function hideAllBoxes() {
  document.querySelectorAll("#khung1, #khung2, #khung3").forEach(box => {
    box.classList.add("box-hidden");
    box.classList.remove("fade-box");
  });
}

// Hiện khung được chọn
function showBox(id) {
  hideAllBoxes();
  const box = document.getElementById(id);
  box.classList.remove("box-hidden");
  box.classList.add("fade-box");
}

// Gán sự kiện cho các nút
document.getElementById("btnProfile").addEventListener("click", () => showBox("khung1"));
document.getElementById("btnWeather").addEventListener("click", () => showBox("khung2"));
document.getElementById("btnExchange").addEventListener("click", () => showBox("khung3"));
document.getElementById("btnClose").addEventListener("click", hideAllBoxes);

// ===================== 🌦️ CHỨC NĂNG THỜI TIẾT =====================

document.getElementById("checkWeather").addEventListener("click", async () => {
  const city = document.getElementById("cityInput").value.trim();
  if (!city) return alert("Vui lòng nhập tên thành phố!");

  try {
    // 1️⃣ Lấy tọa độ thành phố
    const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=vi&format=json`;
    const geoRes = await fetch(geoURL);
    const geoData = await geoRes.json();

    if (!geoData.results) return alert("Không tìm thấy thành phố!");
    const { latitude, longitude, name, country } = geoData.results[0];

    // 2️⃣ Lấy dữ liệu thời tiết hiện tại
    const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
    const weatherRes = await fetch(weatherURL);
    const weatherData = await weatherRes.json();

    const { temperature, weathercode } = weatherData.current_weather;

    // 3️⃣ Ánh xạ mã thời tiết sang mô tả & màu nền
    const weatherMap = {
      0: ["Trời quang đãng", "☀️", "linear-gradient(135deg,#fef9c3,#fde68a)"],
      1: ["Trời hầu như quang", "🌤️", "linear-gradient(135deg,#fef9c3,#a7f3d0)"],
      2: ["Có mây rải rác", "⛅", "linear-gradient(135deg,#c7d2fe,#f3e8ff)"],
      3: ["U ám", "☁️", "linear-gradient(135deg,#cbd5e1,#94a3b8)"],
      45: ["Sương mù", "🌫️", "linear-gradient(135deg,#e2e8f0,#cbd5e1)"],
      48: ["Sương giá", "🌫️❄️", "linear-gradient(135deg,#e0f2fe,#cbd5e1)"],
      51: ["Mưa phùn nhẹ", "🌦️", "linear-gradient(135deg,#bae6fd,#93c5fd)"],
      61: ["Mưa nhẹ", "🌧️", "linear-gradient(135deg,#93c5fd,#60a5fa)"],
      63: ["Mưa vừa", "🌧️🌧️", "linear-gradient(135deg,#60a5fa,#3b82f6)"],
      65: ["Mưa to", "⛈️", "linear-gradient(135deg,#a5b4fc,#60a5fa)"],
      71: ["Tuyết rơi nhẹ", "🌨️", "linear-gradient(135deg,#e0f2fe,#f0f9ff)"],
      75: ["Tuyết rơi dày", "❄️", "linear-gradient(135deg,#f0f9ff,#e2e8f0)"],
      95: ["Dông nhẹ", "⛈️", "linear-gradient(135deg,#c7d2fe,#a5b4fc)"],
      99: ["Dông mạnh, mưa lớn", "🌩️", "linear-gradient(135deg,#818cf8,#5b21b6)"]
    };

    const [descText, iconEmoji, bg] =
      weatherMap[weathercode] || ["Không xác định", "❓", "linear-gradient(135deg,#e0f2fe,#c7d2fe)"];

    // 4️⃣ Cập nhật giao diện
    const weatherBox = document.getElementById("weatherBox");
    weatherBox.style.display = "flex";
    weatherBox.classList.add("fade-box");

    document.getElementById("place").innerText = `${name}, ${country}`;
    document.getElementById("temp").innerText = `${temperature}°C`;
    document.getElementById("desc").innerText = `${iconEmoji} ${descText}`;

    // 5️⃣ Hiển thị emoji icon lớn thay cho ảnh lỗi
    const iconContainer = document.getElementById("weatherIcon");
    iconContainer.outerHTML = `<div id="weatherIcon" style="font-size:64px">${iconEmoji}</div>`;

    // 6️⃣ Đổi nền trang web theo thời tiết
    document.body.style.setProperty("--bg-color", bg);
  } catch (err) {
    alert("Không thể lấy dữ liệu thời tiết! Vui lòng thử lại.");
    console.error(err);
  }
});

// ===================== 💵 CHỨC NĂNG TỶ GIÁ =====================

async function fetchRate() {
  const rateBox = document.getElementById("rate");
  const timeBox = document.getElementById("updateTime");

  rateBox.textContent = "Đang cập nhật...";
  rateBox.classList.add("loading");

  try {
    const res = await fetch("https://api.exchangerate.host/latest?base=USD&symbols=VND");
    const data = await res.json();
    const rate = data.rates.VND;
    const now = new Date().toLocaleString("vi-VN");

    rateBox.textContent = `1 USD = ${rate.toLocaleString("vi-VN")} VND`;
    rateBox.classList.remove("loading");
    timeBox.textContent = `Cập nhật: ${now}`;
  } catch (error) {
    rateBox.textContent = "Lỗi khi lấy dữ liệu!";
    rateBox.classList.remove("loading");
    console.error(error);
  }
}

// Tự động tải khi mở trang
fetchRate();
document.getElementById("reloadRate").addEventListener("click", fetchRate);
