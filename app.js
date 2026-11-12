// Danh sách các bộ phận / hạng mục trường học theo yêu cầu của bạn
const SCHOOL_DEPARTMENTS = [
  {
    id: "pdt",
    name: "Phòng Đào Tạo (PĐT)",
    icon: "file-text",
    desc: "Đăng ký môn học, lịch thi, cấp bảng điểm & giấy tờ"
  },
  {
    id: "tuyensinh",
    name: "Phòng Tuyển Sinh",
    icon: "user-plus",
    desc: "Tư vấn chương trình học, thủ tục nhập học, hướng nghiệp"
  },
  {
    id: "giangvien",
    name: "Giảng Viên & Giảng Dạy",
    icon: "graduation-cap",
    desc: "Tác phong lên lớp, phương pháp truyền đạt, hỗ trợ sinh viên"
  },
  {
    id: "csvc",
    name: "Cơ Sở Vật Chất (CSVC)",
    icon: "building-2",
    desc: "Mạng Wifi, điều hòa, phòng học, máy chiếu, bãi xe, thư viện"
  },
  {
    id: "ctsv",
    name: "Công Tác Sinh Viên (CTSV)",
    icon: "users",
    desc: "Chế độ học bổng, rèn luyện, bảo hiểm, câu lạc bộ"
  },
  {
    id: "khac",
    name: "Dịch Vụ Khác",
    icon: "sparkles",
    desc: "Căng tin, phòng y tế, bảo vệ, bãi đỗ xe..."
  }
];

// App State
let currentRating = null; // 'rat-hai-long' | 'hai-long' | 'chua-hai-long'
let selectedSatisfiedDepts = new Set();
let selectedUnsatisfiedDepts = new Set();
let countdownInterval = null;
let feedbackHistory = [];

// DOM Elements
const stepRating = document.getElementById("stepRating");
const stepSatisfied = document.getElementById("stepSatisfied");
const stepUnsatisfied = document.getElementById("stepUnsatisfied");
const stepThanks = document.getElementById("stepThanks");

const satisfiedDeptsList = document.getElementById("satisfiedDeptsList");
const satisfiedCommentInput = document.getElementById("satisfiedCommentInput");
const backFromSatisfiedBtn = document.getElementById("backFromSatisfiedBtn");
const submitSatisfiedBtn = document.getElementById("submitSatisfiedBtn");

const unsatisfiedDeptsList = document.getElementById("unsatisfiedDeptsList");
const unsatisfiedCommentInput = document.getElementById("unsatisfiedCommentInput");
const backFromUnsatisfiedBtn = document.getElementById("backFromUnsatisfiedBtn");
const submitUnsatisfiedBtn = document.getElementById("submitUnsatisfiedBtn");

const countdownTimer = document.getElementById("countdownTimer");
const countdownProgressBar = document.getElementById("countdownProgressBar");
const newRatingNowBtn = document.getElementById("newRatingNowBtn");

// Modal Elements
const openReportBtn = document.getElementById("openReportBtn");
const closeReportBtn = document.getElementById("closeReportBtn");
const reportModal = document.getElementById("reportModal");
const statGreatCount = document.getElementById("statGreatCount");
const statGoodCount = document.getElementById("statGoodCount");
const statBadCount = document.getElementById("statBadCount");
const recentFeedbacksList = document.getElementById("recentFeedbacksList");
const clearDataBtn = document.getElementById("clearDataBtn");

// Khởi chạy
document.addEventListener("DOMContentLoaded", () => {
  loadStoredHistory();
  renderDepartmentCards();
  setupEventListeners();
  lucide.createIcons();
});

// Render danh sách bộ phận cho cả 2 màn hình Hài lòng & Chưa hài lòng
function renderDepartmentCards() {
  // 1. Màn hình Hài lòng
  satisfiedDeptsList.innerHTML = "";
  selectedSatisfiedDepts.clear();
  satisfiedCommentInput.value = "";

  SCHOOL_DEPARTMENTS.forEach(dept => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "dept-pill";
    card.innerHTML = `
      <div class="flex items-center gap-3.5">
        <div class="w-10 h-10 rounded-xl bg-orange-50 text-brand-600 flex items-center justify-center shrink-0">
          <i data-lucide="${dept.icon}" class="w-5 h-5"></i>
        </div>
        <div>
          <h4 class="font-bold text-slate-900 text-sm sm:text-base leading-tight">${dept.name}</h4>
          <p class="text-xs text-slate-500 font-normal mt-0.5">${dept.desc}</p>
        </div>
      </div>
      <span class="pill-check">
        <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </span>
    `;

    card.addEventListener("click", () => {
      if (selectedSatisfiedDepts.has(dept.name)) {
        selectedSatisfiedDepts.delete(dept.name);
        card.classList.remove("selected");
      } else {
        selectedSatisfiedDepts.add(dept.name);
        card.classList.add("selected");
      }
    });

    satisfiedDeptsList.appendChild(card);
  });

  // 2. Màn hình Chưa hài lòng
  unsatisfiedDeptsList.innerHTML = "";
  selectedUnsatisfiedDepts.clear();
  unsatisfiedCommentInput.value = "";

  SCHOOL_DEPARTMENTS.forEach(dept => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "dept-pill";
    card.innerHTML = `
      <div class="flex items-center gap-3.5">
        <div class="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
          <i data-lucide="${dept.icon}" class="w-5 h-5"></i>
        </div>
        <div>
          <h4 class="font-bold text-slate-900 text-sm sm:text-base leading-tight">${dept.name}</h4>
          <p class="text-xs text-slate-500 font-normal mt-0.5">${dept.desc}</p>
        </div>
      </div>
      <span class="pill-check">
        <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </span>
    `;

    card.addEventListener("click", () => {
      if (selectedUnsatisfiedDepts.has(dept.name)) {
        selectedUnsatisfiedDepts.delete(dept.name);
        card.classList.remove("selected");
      } else {
        selectedUnsatisfiedDepts.add(dept.name);
        card.classList.add("selected");
      }
    });

    unsatisfiedDeptsList.appendChild(card);
  });

  lucide.createIcons();
}

// Event Listeners
function setupEventListeners() {
  // Chọn 1 trong 3 mức độ ở Bước 1
  document.querySelectorAll(".rating-card").forEach(card => {
    card.addEventListener("click", () => {
      const rating = card.dataset.rating;
      currentRating = rating;

      stepRating.classList.add("hidden");

      if (rating === "chua-hai-long") {
        renderDepartmentCards();
        stepUnsatisfied.classList.remove("hidden");
        stepUnsatisfied.classList.add("flex");
      } else {
        renderDepartmentCards();
        stepSatisfied.classList.remove("hidden");
        stepSatisfied.classList.add("flex");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  // Nút Quay lại từ màn hình Hài lòng
  backFromSatisfiedBtn.addEventListener("click", resetToStartScreen);

  // Nút Quay lại từ màn hình Chưa hài lòng
  backFromUnsatisfiedBtn.addEventListener("click", resetToStartScreen);

  // Gửi đánh giá Hài lòng
  submitSatisfiedBtn.addEventListener("click", () => {
    const deptsArray = Array.from(selectedSatisfiedDepts);
    const comment = satisfiedCommentInput.value.trim();

    saveEvaluationRecord({
      departments: deptsArray.length > 0 ? deptsArray : ["Hài lòng chung toàn trường"],
      comment: comment
    });

    goToThankYouScreen();
  });

  // Gửi đánh giá Chưa hài lòng
  submitUnsatisfiedBtn.addEventListener("click", () => {
    const deptsArray = Array.from(selectedUnsatisfiedDepts);
    const comment = unsatisfiedCommentInput.value.trim();

    saveEvaluationRecord({
      departments: deptsArray.length > 0 ? deptsArray : ["Chưa rõ bộ phận"],
      comment: comment
    });

    goToThankYouScreen();
  });

  // Đánh giá lượt mới ngay lập tức
  newRatingNowBtn.addEventListener("click", resetToStartScreen);

  // Modal Báo cáo (nếu có trên trang)
  if (openReportBtn) {
    openReportBtn.addEventListener("click", () => {
      window.location.href = "admin.html";
    });
  }
  if (closeReportBtn) {
    closeReportBtn.addEventListener("click", closeReportModal);
  }
  if (reportModal) {
    reportModal.addEventListener("click", (e) => {
      if (e.target === reportModal) closeReportModal();
    });
  }
  if (clearDataBtn) {
    clearDataBtn.addEventListener("click", () => {
      if (confirm("Xóa toàn bộ dữ liệu lịch sử đánh giá test?")) {
        feedbackHistory = [];
        saveStoredHistory();
        renderReportStats();
      }
    });
  }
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
  stepSatisfied.classList.add("hidden");
  stepSatisfied.classList.remove("flex");
  stepUnsatisfied.classList.add("hidden");
  stepUnsatisfied.classList.remove("flex");

  stepThanks.classList.remove("hidden");
  stepThanks.classList.add("flex");
  window.scrollTo({ top: 0, behavior: "smooth" });

  // Đếm ngược 5 giây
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

// Reset về Màn hình Đánh giá ban đầu
function resetToStartScreen() {
  if (countdownInterval) clearInterval(countdownInterval);

  currentRating = null;
  selectedSatisfiedDepts.clear();
  selectedUnsatisfiedDepts.clear();
  satisfiedCommentInput.value = "";
  unsatisfiedCommentInput.value = "";

  stepThanks.classList.add("hidden");
  stepThanks.classList.remove("flex");
  stepSatisfied.classList.add("hidden");
  stepSatisfied.classList.remove("flex");
  stepUnsatisfied.classList.add("hidden");
  stepUnsatisfied.classList.remove("flex");

  stepRating.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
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
        rating: "rat-hai-long",
        departments: ["Phòng Đào Tạo (PĐT)", "Giảng Viên & Giảng Dạy"],
        comment: "Thầy cô bộ môn Chuyên ngành dạy rất nhiệt tình, thủ tục xin bảng điểm nhanh gọn.",
        time: "12/11/2026, 09:30"
      },
      {
        id: "ev-2",
        rating: "chua-hai-long",
        departments: ["Cơ Sở Vật Chất (CSVC)"],
        comment: "Mạng Wifi Tầng 4 liên tục bị mất kết nối trong giờ học.",
        time: "12/11/2026, 10:15"
      },
      {
        id: "ev-3",
        rating: "hai-long",
        departments: ["Phòng Tuyển Sinh", "Công Tác Sinh Viên (CTSV)"],
        comment: "Các anh chị tư vấn học bổng rất chu đáo.",
        time: "12/11/2026, 11:00"
      }
    ];
    saveStoredHistory();
  }
}

function saveStoredHistory() {
  localStorage.setItem("vinalink_school_evaluations_v2", JSON.stringify(feedbackHistory));
}

// Modal Thống kê
function openReportModal() {
  if (!reportModal) return;
  renderReportStats();
  reportModal.classList.add("open");
}

function closeReportModal() {
  if (!reportModal) return;
  reportModal.classList.remove("open");
}

function renderReportStats() {
  if (!statGreatCount || !recentFeedbacksList) return;
  const total = feedbackHistory.length;
  const great = feedbackHistory.filter(f => f.rating === "rat-hai-long").length;
  const good = feedbackHistory.filter(f => f.rating === "hai-long").length;
  const bad = feedbackHistory.filter(f => f.rating === "chua-hai-long").length;

  statGreatCount.textContent = great;
  statGoodCount.textContent = good;
  statBadCount.textContent = bad;

  if (total === 0) {
    recentFeedbacksList.innerHTML = `<div class="py-6 text-center text-xs text-slate-400">Chưa có đánh giá nào.</div>`;
    return;
  }

  recentFeedbacksList.innerHTML = feedbackHistory.slice(0, 15).map(f => {
    let ratingBadge = "";
    if (f.rating === "rat-hai-long") {
      ratingBadge = `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Rất hài lòng</span>`;
    } else if (f.rating === "hai-long") {
      ratingBadge = `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">Hài lòng</span>`;
    } else {
      ratingBadge = `<span class="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">Chưa hài lòng</span>`;
    }

    return `
      <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="font-bold text-slate-800">Đánh giá</span>
            <span class="text-slate-400">•</span>
            <span class="text-slate-500">${f.time}</span>
          </div>
          ${ratingBadge}
        </div>
        ${f.departments.length > 0 ? `
          <div class="flex flex-wrap gap-1">
            ${f.departments.map(d => `<span class="inline-block bg-white border border-slate-200 px-2.5 py-0.5 rounded-md font-semibold text-brand-700 text-[11px]">${d}</span>`).join("")}
          </div>
        ` : ''}
        ${f.comment ? `<p class="text-slate-700 font-normal">"${f.comment}"</p>` : `<span class="text-slate-400 italic">Không để lại nhận xét thêm</span>`}
      </div>
    `;
  }).join("");
}
