// Danh sách các bộ phận / hạng mục trường học
const SCHOOL_DEPARTMENTS = [
  {
    id: "pdt",
    name: "Phòng Đào Tạo (PĐT)",
    icon: "file-text",
    desc: "Đăng ký môn, lịch thi, bảng điểm"
  },
  {
    id: "tuyensinh",
    name: "Phòng Tuyển Sinh",
    icon: "user-plus",
    desc: "Tư vấn ngành, thủ tục nhập học"
  },
  {
    id: "giangvien",
    name: "Giảng Viên & Giảng Dạy",
    icon: "graduation-cap",
    desc: "Phương pháp, hỗ trợ sinh viên"
  },
  {
    id: "csvc",
    name: "Cơ Sở Vật Chất (CSVC)",
    icon: "building-2",
    desc: "Wifi, điều hòa, phòng học, thư viện"
  },
  {
    id: "ctsv",
    name: "Công Tác Sinh Viên (CTSV)",
    icon: "users",
    desc: "Học bổng, rèn luyện, bảo hiểm"
  },
  {
    id: "khac",
    name: "Dịch Vụ Khác",
    icon: "sparkles",
    desc: "Căn tin, y tế, bảo vệ, bãi xe"
  }
];

// Cấu hình 5 mức độ đánh giá chuẩn Likert (1 → 5 điểm)
const RATING_META = {
  "rat-te": {
    label: "Rất tệ",
    score: 1,
    statusClass: "bg-red-100 text-red-700",
    placeholder: "3. Ghi rõ phòng / vấn đề chưa hài lòng để Nhà trường xử lý ngay...",
    defaultDept: "Phản ánh chung"
  },
  "chua-tot": {
    label: "Chưa tốt",
    score: 2,
    statusClass: "bg-orange-100 text-orange-700",
    placeholder: "3. Chia sẻ điểm chưa tốt để Nhà trường cải thiện kịp thời...",
    defaultDept: "Cần cải thiện chung"
  },
  "binh-thuong": {
    label: "Bình thường",
    score: 3,
    statusClass: "bg-amber-100 text-amber-800",
    placeholder: "3. Góp ý thêm điều bạn mong muốn Nhà trường làm tốt hơn (không bắt buộc)...",
    defaultDept: "Đánh giá chung toàn trường"
  },
  "tot": {
    label: "Tốt",
    score: 4,
    statusClass: "bg-lime-100 text-lime-800",
    placeholder: "3. Chia sẻ thêm điều bạn hài lòng hoặc nhắn gửi tới thầy cô (không bắt buộc)...",
    defaultDept: "Đánh giá tốt toàn trường"
  },
  "rat-tot": {
    label: "Rất tốt",
    score: 5,
    statusClass: "bg-emerald-100 text-emerald-800",
    placeholder: "3. Chia sẻ lời khen hoặc nhắn gửi tới thầy cô, cán bộ nhà trường (không bắt buộc)...",
    defaultDept: "Đánh giá rất tốt toàn trường"
  }
};

// App State
let currentRating = null; // 'rat-te' | 'chua-tot' | 'binh-thuong' | 'tot' | 'rat-tot'
let selectedDepts = new Set();
let countdownInterval = null;
let feedbackHistory = [];

// DOM Elements
const stepForm = document.getElementById("stepForm");
const stepThanks = document.getElementById("stepThanks");

const ratingSection = document.getElementById("ratingSection");
const ratingGroup = document.getElementById("ratingGroup");
const selectedRatingStatus = document.getElementById("selectedRatingStatus");
const deptsList = document.getElementById("deptsList");
const commentInput = document.getElementById("commentInput");
const commentError = document.getElementById("commentError");
const submitBtn = document.getElementById("submitBtn");

const countdownTimer = document.getElementById("countdownTimer");
const countdownProgressBar = document.getElementById("countdownProgressBar");
const newRatingNowBtn = document.getElementById("newRatingNowBtn");

// Khởi chạy an toàn (kể cả khi Cloudflare Rocket Loader tải script sau DOMContentLoaded)
function initKioskApp() {
  loadStoredHistory();
  renderDepartmentCards();
  setupEventListeners();
  if (typeof lucide !== "undefined") lucide.createIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initKioskApp);
} else {
  initKioskApp();
}

// Render 6 thẻ chọn bộ phận (All-in-One gọn đẹp trên iPad)
function renderDepartmentCards() {
  deptsList.innerHTML = "";
  selectedDepts.clear();

  SCHOOL_DEPARTMENTS.forEach(dept => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "dept-pill";
    card.innerHTML = `
      <div class="flex items-center gap-2.5 min-w-0">
        <div class="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-orange-50 text-brand-600 flex items-center justify-center shrink-0">
          <i data-lucide="${dept.icon}" class="w-4 h-4"></i>
        </div>
        <div class="min-w-0">
          <h4 class="font-bold text-slate-900 text-xs sm:text-sm leading-tight truncate">${dept.name}</h4>
          <p class="text-[10px] sm:text-[11px] text-slate-500 font-normal mt-0.5 truncate hidden sm:block">${dept.desc}</p>
        </div>
      </div>
      <span class="pill-check">
        <svg viewBox="0 0 24 24" width="13" height="13" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </span>
    `;

    card.addEventListener("click", () => {
      if (selectedDepts.has(dept.name)) {
        selectedDepts.delete(dept.name);
        card.classList.remove("selected");
      } else {
        selectedDepts.add(dept.name);
        card.classList.add("selected");
      }
    });

    deptsList.appendChild(card);
  });

  if (typeof lucide !== "undefined") lucide.createIcons();
}

// Event Listeners
function setupEventListeners() {
  // Chọn 1 trong 5 nút tròn 3D
  document.querySelectorAll(".rating-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const rating = btn.dataset.rating;
      currentRating = rating;

      // Highlight nút được chọn
      document.querySelectorAll(".rating-btn").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      ratingGroup.classList.add("has-selection");
      ratingSection.classList.remove("shake-error");

      // Cập nhật badge trạng thái
      const meta = RATING_META[rating];
      if (meta) {
        selectedRatingStatus.className = `text-xs font-bold px-2.5 py-1 rounded-full ${meta.statusClass}`;
        selectedRatingStatus.textContent = `Đã chọn: ${meta.label} (${meta.score}/5)`;
      }
    });
  });

  // Nút Gửi đánh giá
  submitBtn.addEventListener("click", handleSubmit);

  // Xóa trạng thái lỗi khi người dùng bắt đầu gõ ý kiến
  commentInput.addEventListener("input", () => {
    if (commentInput.value.trim().length > 0) {
      commentInput.classList.remove("shake-error");
      if (commentError) commentError.classList.add("hidden");
    }
  });

  // Cho phép nhấn Enter trong ô input để gửi luôn
  commentInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }
  });

  // Đánh giá lượt mới ngay lập tức
  newRatingNowBtn.addEventListener("click", resetToStartScreen);
}

function handleSubmit() {
  if (!currentRating) {
    // Nhắc nhẹ người dùng chọn 1 mức cảm xúc trước khi gửi
    ratingSection.classList.remove("shake-error");
    void ratingSection.offsetWidth; // trigger reflow
    ratingSection.classList.add("shake-error");
    selectedRatingStatus.className = "text-xs font-bold px-2.5 py-1 rounded-full bg-red-100 text-red-700";
    selectedRatingStatus.textContent = "Vui lòng chọn 1 mức độ!";
    return;
  }

  const comment = commentInput.value.trim();
  if (!comment) {
    // Bắt buộc nhập ý kiến đóng góp
    commentInput.classList.remove("shake-error");
    void commentInput.offsetWidth;
    commentInput.classList.add("shake-error");
    if (commentError) commentError.classList.remove("hidden");
    commentInput.focus();
    return;
  }

  const meta = RATING_META[currentRating] || RATING_META["binh-thuong"];
  const deptsArray = Array.from(selectedDepts);

  saveEvaluationRecord({
    departments: deptsArray.length > 0 ? deptsArray : [meta.defaultDept],
    comment: comment
  });

  goToThankYouScreen();
}

// Lưu đánh giá vào MySQL qua PHP API (kèm fallback LocalStorage)
function saveEvaluationRecord({ departments, comment }) {
  const now = new Date();
  const timeStr = now.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" }) +
    ", " + now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

  const record = {
    id: "ev-" + Date.now(),
    rating: currentRating,
    departments: departments || [],
    comment: comment || "",
    time: timeStr
  };

  // 1. Luôn lưu vào LocalStorage dự phòng
  feedbackHistory.unshift(record);
  saveStoredHistory();

  // 2. Gửi API đến PHP backend để lưu vào MySQL Database
  fetch("api/submit.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record)
  })
  .then(res => res.json())
  .then(data => {
    if (!data.success) {
      console.warn("Lưu MySQL chưa thành công:", data.message);
    }
  })
  .catch(() => {
    // Khi đang test file tĩnh không qua PHP server, giữ chạy êm bằng LocalStorage
  });
}

// Chuyển tới màn hình Cảm ơn và đếm ngược tự động quay lại
function goToThankYouScreen() {
  stepForm.classList.add("hidden");
  stepForm.classList.remove("flex");

  stepThanks.classList.remove("hidden");
  stepThanks.classList.add("flex");
  window.scrollTo({ top: 0, behavior: "instant" });

  let remainingSeconds = 5;
  countdownTimer.textContent = `${remainingSeconds}s`;
  countdownProgressBar.style.width = "100%";

  if (countdownInterval) clearInterval(countdownInterval);

  countdownInterval = setInterval(() => {
    remainingSeconds--;
    countdownTimer.textContent = `${remainingSeconds}s`;
    countdownProgressBar.style.width = `${(remainingSeconds / 5) * 100}%`;

    if (remainingSeconds <= 0) {
      clearInterval(countdownInterval);
      resetToStartScreen();
    }
  }, 1000);
}

// Reset về Màn hình All-in-One sạch sẽ cho lượt đánh giá tiếp theo
function resetToStartScreen() {
  if (countdownInterval) clearInterval(countdownInterval);

  currentRating = null;
  selectedDepts.clear();
  commentInput.value = "";
  commentInput.placeholder = "Nhập nội dung góp ý của bạn tại đây...";
  commentInput.classList.remove("shake-error");
  if (commentError) commentError.classList.add("hidden");

  document.querySelectorAll(".rating-btn").forEach(b => b.classList.remove("selected"));
  ratingGroup.classList.remove("has-selection");
  ratingSection.classList.remove("shake-error");
  selectedRatingStatus.className = "text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-500";
  selectedRatingStatus.textContent = "Chưa chọn";

  document.querySelectorAll(".dept-pill").forEach(c => c.classList.remove("selected"));

  stepThanks.classList.add("hidden");
  stepThanks.classList.remove("flex");

  stepForm.classList.remove("hidden");
  stepForm.classList.add("flex");
  window.scrollTo({ top: 0, behavior: "instant" });
}

// LocalStorage
function loadStoredHistory() {
  const saved = localStorage.getItem("vinalink_school_evaluations_v2");
  if (saved) {
    try {
      feedbackHistory = JSON.parse(saved);
    } catch (e) {
      feedbackHistory = [];
    }
  } else {
    feedbackHistory = [
      {
        id: "ev-1",
        rating: "rat-tot",
        departments: ["Phòng Đào Tạo (PĐT)", "Giảng Viên & Giảng Dạy"],
        comment: "Thầy cô bộ môn Chuyên ngành dạy rất nhiệt tình, thủ tục xin bảng điểm nhanh gọn.",
        time: "12/11/2026, 09:30"
      },
      {
        id: "ev-2",
        rating: "chua-tot",
        departments: ["Cơ Sở Vật Chất (CSVC)"],
        comment: "Mạng Wifi Tầng 4 liên tục bị mất kết nối trong giờ học.",
        time: "12/11/2026, 10:15"
      },
      {
        id: "ev-3",
        rating: "binh-thuong",
        departments: ["Phòng Tuyển Sinh", "Công Tác Sinh Viên (CTSV)"],
        comment: "Thủ tục ổn nhưng giờ cao điểm phải đợi hơi lâu một chút.",
        time: "12/11/2026, 11:00"
      }
    ];
    saveStoredHistory();
  }
}

function saveStoredHistory() {
  localStorage.setItem("vinalink_school_evaluations_v2", JSON.stringify(feedbackHistory));
}
