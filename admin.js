// Key lưu trữ dùng chung với Kiosk đánh giá
const STORAGE_KEY = "vinalink_school_evaluations_v2";

// Cấu hình 5 mức độ đánh giá chuẩn Likert (1 → 5 điểm)
const RATING_ORDER = ["rat-tot", "tot", "binh-thuong", "chua-tot", "rat-te"];

const RATING_CONFIG = {
  "rat-tot": {
    label: "Rất tốt",
    score: 5,
    color: "#22c55e",
    badgeClass: "bg-emerald-100 text-emerald-800",
    dotClass: "bg-emerald-500",
    excelFill: "FFDCFCE7"
  },
  "tot": {
    label: "Tốt",
    score: 4,
    color: "#84cc16",
    badgeClass: "bg-lime-100 text-lime-800",
    dotClass: "bg-lime-500",
    excelFill: "FFECFCCB"
  },
  "binh-thuong": {
    label: "Bình thường",
    score: 3,
    color: "#eab308",
    badgeClass: "bg-amber-100 text-amber-800",
    dotClass: "bg-amber-500",
    excelFill: "FFFEF9C3"
  },
  "chua-tot": {
    label: "Chưa tốt",
    score: 2,
    color: "#f97316",
    badgeClass: "bg-orange-100 text-orange-800",
    dotClass: "bg-orange-500",
    excelFill: "FFFFEDD5"
  },
  "rat-te": {
    label: "Rất tệ",
    score: 1,
    color: "#ef4444",
    badgeClass: "bg-red-100 text-red-800",
    dotClass: "bg-red-500",
    excelFill: "FFFEE2E2"
  }
};

// Tương thích ngược dữ liệu cũ (3 mức → 5 mức)
function normalizeRating(rating) {
  if (RATING_CONFIG[rating]) return rating;
  if (rating === "rat-hai-long") return "rat-tot";
  if (rating === "hai-long") return "tot";
  if (rating === "chua-hai-long") return "chua-tot";
  return "binh-thuong";
}

function getRatingInfo(rating) {
  return RATING_CONFIG[normalizeRating(rating)];
}

// Dữ liệu mẫu khởi tạo nếu máy mới chưa có dữ liệu
const SEED_DATA = [
  {
    id: "ev-101",
    rating: "rat-tot",
    departments: ["Phòng Đào Tạo (PĐT)", "Giảng Viên & Giảng Dạy"],
    comment: "Thầy cô bộ môn Chuyên ngành dạy rất nhiệt tình, thủ tục xin bảng điểm nhanh gọn chỉ mất 15 phút.",
    time: "12/11/2026, 09:30"
  },
  {
    id: "ev-102",
    rating: "rat-te",
    departments: ["Cơ Sở Vật Chất (CSVC)"],
    comment: "Mạng Wifi Tòa nhà Alpha tầng 4 liên tục bị mất kết nối trong giờ học môn Thực hành mạng.",
    time: "12/11/2026, 10:15"
  },
  {
    id: "ev-103",
    rating: "tot",
    departments: ["Phòng Tuyển Sinh", "Công Tác Sinh Viên (CTSV)"],
    comment: "Các anh chị tư vấn học bổng doanh nghiệp rất chu đáo, hướng dẫn hồ sơ rõ ràng.",
    time: "12/11/2026, 11:00"
  },
  {
    id: "ev-104",
    rating: "chua-tot",
    departments: ["Phòng Đào Tạo (PĐT)"],
    comment: "Hôm mở cổng đăng ký tín chỉ đợt 1 bị nghẽn mạng hơn 20 phút đầu, mong PĐT tăng tải máy chủ.",
    time: "12/11/2026, 11:45"
  },
  {
    id: "ev-105",
    rating: "binh-thuong",
    departments: ["Cơ Sở Vật Chất (CSVC)", "Dịch Vụ Khác"],
    comment: "Thư viện trường ổn, nhưng giờ cao điểm buổi trưa hơi thiếu bàn học nhóm.",
    time: "12/11/2026, 13:20"
  },
  {
    id: "ev-106",
    rating: "rat-tot",
    departments: ["Giảng Viên & Giảng Dạy"],
    comment: "Thầy cô phản hồi email giải đáp thắc mắc đồ án môn học rất tận tâm.",
    time: "12/11/2026, 14:05"
  }
];

let evaluations = [];
let pieChartInstance = null;
let barChartInstance = null;

// DOM Elements
const kpiTotal = document.getElementById("kpiTotal");
const kpiAvgScore = document.getElementById("kpiAvgScore");
const barAvg = document.getElementById("barAvg");

const kpiPositiveRate = document.getElementById("kpiPositiveRate");
const kpiPositiveCount = document.getElementById("kpiPositiveCount");
const barPositive = document.getElementById("barPositive");

const kpiNegativeRate = document.getElementById("kpiNegativeRate");
const kpiNegativeCount = document.getElementById("kpiNegativeCount");
const barNegative = document.getElementById("barNegative");

const searchInput = document.getElementById("searchInput");
const ratingFilter = document.getElementById("ratingFilter");
const deptFilter = document.getElementById("deptFilter");
const evalTableBody = document.getElementById("evalTableBody");
const evalMobileCards = document.getElementById("evalMobileCards");
const tableEmptyState = document.getElementById("tableEmptyState");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const resetDemoBtn = document.getElementById("resetDemoBtn");

// Khởi chạy an toàn (kể cả khi Cloudflare Rocket Loader tải script sau DOMContentLoaded)
function initAdminApp() {
  loadData();
  renderKPIs();
  renderCharts();
  renderTable();
  setupEvents();
  if (typeof lucide !== "undefined") lucide.createIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAdminApp);
} else {
  initAdminApp();
}

// Load dữ liệu từ MySQL qua PHP API (fallback LocalStorage)
async function loadData() {
  try {
    const res = await fetch("api/get.php");
    if (res.ok) {
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        evaluations = json.data.map(item => ({
          ...item,
          rating: normalizeRating(item.rating)
        }));
        saveData();
        renderKPIs();
        renderCharts();
        renderTable();
        return;
      }
    }
  } catch (err) {
    // PHP server chưa bật, đọc tạm từ LocalStorage
  }

  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      evaluations = JSON.parse(saved).map(item => ({
        ...item,
        rating: normalizeRating(item.rating)
      }));
    } catch (e) {
      evaluations = [...SEED_DATA];
    }
  } else {
    evaluations = [...SEED_DATA];
    saveData();
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(evaluations));
}

// Tính điểm trung bình của một mảng đánh giá (thang 1 - 5)
function calcAverageScore(list) {
  if (!list || list.length === 0) return 0;
  const sum = list.reduce((acc, item) => acc + getRatingInfo(item.rating).score, 0);
  return sum / list.length;
}

// Tính toán & Render 4 KPI
function renderKPIs() {
  const total = evaluations.length;
  kpiTotal.textContent = total;

  if (total === 0) {
    kpiAvgScore.textContent = "0.0";
    barAvg.style.width = "0%";

    kpiPositiveRate.textContent = "0%";
    kpiPositiveCount.textContent = "(0 lượt)";
    barPositive.style.width = "0%";

    kpiNegativeRate.textContent = "0%";
    kpiNegativeCount.textContent = "(0 lượt)";
    barNegative.style.width = "0%";
    return;
  }

  const avg = calcAverageScore(evaluations);
  const avgPercent = Math.round((avg / 5) * 100);
  kpiAvgScore.textContent = avg.toFixed(2);
  barAvg.style.width = `${avgPercent}%`;

  const positiveCount = evaluations.filter(e => {
    const r = normalizeRating(e.rating);
    return r === "rat-tot" || r === "tot";
  }).length;

  const negativeCount = evaluations.filter(e => {
    const r = normalizeRating(e.rating);
    return r === "chua-tot" || r === "rat-te";
  }).length;

  const positiveRate = Math.round((positiveCount / total) * 100);
  const negativeRate = Math.round((negativeCount / total) * 100);

  kpiPositiveRate.textContent = `${positiveRate}%`;
  kpiPositiveCount.textContent = `(${positiveCount} lượt)`;
  barPositive.style.width = `${positiveRate}%`;

  kpiNegativeRate.textContent = `${negativeRate}%`;
  kpiNegativeCount.textContent = `(${negativeCount} lượt)`;
  barNegative.style.width = `${negativeRate}%`;
}

// Khởi tạo và Render Biểu đồ Chart.js
function renderCharts() {
  const counts = RATING_ORDER.map(key =>
    evaluations.filter(e => normalizeRating(e.rating) === key).length
  );

  // 1. Biểu đồ tròn: Phân bổ 5 mức độ đánh giá
  const pieCtx = document.getElementById("satisfactionPieChart");
  if (pieCtx) {
    if (pieChartInstance) pieChartInstance.destroy();

    pieChartInstance = new Chart(pieCtx, {
      type: "doughnut",
      data: {
        labels: RATING_ORDER.map(k => `${RATING_CONFIG[k].label} (${RATING_CONFIG[k].score}đ)`),
        datasets: [{
          data: counts,
          backgroundColor: RATING_ORDER.map(k => RATING_CONFIG[k].color),
          borderWidth: 2,
          borderColor: "#ffffff"
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context) => {
                const total = evaluations.length || 1;
                const pct = Math.round((context.raw / total) * 100);
                return ` ${context.label}: ${context.raw} lượt (${pct}%)`;
              }
            }
          }
        },
        cutout: "66%"
      }
    });
  }

  // 2. Biểu đồ cột: Thống kê số lượt theo Bộ Phận
  const deptStats = {
    "Phòng Đào Tạo": 0,
    "Phòng Tuyển Sinh": 0,
    "Giảng Viên": 0,
    "Cơ Sở Vật Chất": 0,
    "Công Tác Sinh Viên": 0,
    "Khác": 0
  };

  evaluations.forEach(ev => {
    (ev.departments || []).forEach(d => {
      if (d.includes("Đào Tạo")) deptStats["Phòng Đào Tạo"]++;
      else if (d.includes("Tuyển Sinh")) deptStats["Phòng Tuyển Sinh"]++;
      else if (d.includes("Giảng Viên")) deptStats["Giảng Viên"]++;
      else if (d.includes("Cơ Sở Vật Chất")) deptStats["Cơ Sở Vật Chất"]++;
      else if (d.includes("Công Tác Sinh Viên")) deptStats["Công Tác Sinh Viên"]++;
      else deptStats["Khác"]++;
    });
  });

  const barCtx = document.getElementById("departmentsBarChart");
  if (barCtx) {
    if (barChartInstance) barChartInstance.destroy();

    barChartInstance = new Chart(barCtx, {
      type: "bar",
      data: {
        labels: ["P. Đào Tạo", "Tuyển Sinh", "Giảng Viên", "CSVC", "CTSV", "Khác"],
        datasets: [{
          label: "Số lượt phản hồi",
          data: Object.values(deptStats),
          backgroundColor: "#ea580c",
          borderRadius: 8,
          barPercentage: 0.55
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.raw} lượt đánh giá liên quan`
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1, color: "#94a3b8", font: { size: 11 } },
            grid: { color: "#f1f5f9" }
          },
          x: {
            ticks: { color: "#475569", font: { size: 11, weight: "600" } },
            grid: { display: false }
          }
        }
      }
    });
  }
}

// Tạo HTML badge cho 5 mức độ
function buildRatingBadge(rating, compact = false) {
  const info = getRatingInfo(rating);
  const sizeClass = compact ? "gap-1 px-2 py-0.5 text-[11px]" : "gap-1.5 px-2.5 py-1 text-xs";
  return `<span class="inline-flex items-center ${sizeClass} rounded-full font-bold ${info.badgeClass}">
    <span class="w-1.5 h-1.5 rounded-full ${info.dotClass}"></span> ${info.label} (${info.score}đ)
  </span>`;
}

// Render Bảng Dữ Liệu Chi Tiết
function renderTable() {
  const search = searchInput.value.toLowerCase().trim();
  const selectedRating = ratingFilter.value;
  const selectedDept = deptFilter.value;

  const filtered = evaluations.filter(item => {
    const normRating = normalizeRating(item.rating);
    const matchRating = (selectedRating === "all" || normRating === selectedRating);

    let matchDept = true;
    if (selectedDept !== "all") {
      matchDept = (item.departments || []).some(d => d.toLowerCase().includes(selectedDept.toLowerCase()));
    }

    let matchSearch = true;
    if (search) {
      const deptsText = (item.departments || []).join(" ").toLowerCase();
      const commentText = (item.comment || "").toLowerCase();
      matchSearch = deptsText.includes(search) || commentText.includes(search);
    }

    return matchRating && matchDept && matchSearch;
  });

  if (filtered.length === 0) {
    evalTableBody.innerHTML = "";
    if (evalMobileCards) evalMobileCards.innerHTML = "";
    tableEmptyState.classList.remove("hidden");
    return;
  }

  tableEmptyState.classList.add("hidden");

  // Render Table Desktop
  evalTableBody.innerHTML = filtered.map((item, index) => {
    const badgeHTML = buildRatingBadge(item.rating, false);

    const deptsHTML = (item.departments && item.departments.length > 0)
      ? item.departments.map(d => `<span class="inline-block bg-slate-100 border border-slate-200 text-slate-700 px-2 py-0.5 rounded-md font-semibold text-[11px] mr-1 mb-1">${d}</span>`).join("")
      : `<span class="text-slate-400 italic">Đánh giá chung</span>`;

    const commentHTML = item.comment
      ? `<span class="text-slate-800 font-medium leading-relaxed break-words">"${item.comment}"</span>`
      : `<span class="text-slate-400 italic">Không có nhận xét thêm</span>`;

    return `
      <tr class="hover:bg-slate-50/80 transition-colors">
        <td class="py-3 px-4 text-center font-mono text-slate-400 font-semibold">${index + 1}</td>
        <td class="py-3 px-4 text-slate-500 font-medium whitespace-nowrap">${item.time}</td>
        <td class="py-3 px-4 whitespace-nowrap">${badgeHTML}</td>
        <td class="py-3 px-4">${deptsHTML}</td>
        <td class="py-3 px-4">${commentHTML}</td>
        <td class="py-3 px-4 text-center">
          <button onclick="deleteRecord('${item.id}')" class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors" title="Xóa bản ghi này">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </td>
      </tr>
    `;
  }).join("");

  // Render Mobile Cards (Dạng thẻ cho điện thoại & màn hình nhỏ)
  if (evalMobileCards) {
    evalMobileCards.innerHTML = filtered.map((item, index) => {
      const badgeHTML = buildRatingBadge(item.rating, true);

      const deptsHTML = (item.departments && item.departments.length > 0)
        ? item.departments.map(d => `<span class="inline-block bg-white border border-slate-200 text-slate-700 px-2 py-0.5 rounded-md font-semibold text-[11px]">${d}</span>`).join("")
        : `<span class="text-slate-400 italic text-[11px]">Đánh giá chung</span>`;

      const commentHTML = item.comment
        ? `<p class="text-slate-800 text-xs font-medium leading-relaxed break-words">"${item.comment}"</p>`
        : `<p class="text-slate-400 italic text-xs">Không có nhận xét thêm</p>`;

      return `
        <div class="p-3.5 space-y-2 hover:bg-slate-50/60 transition-colors">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">#${index + 1}</span>
              ${badgeHTML}
            </div>
            <div class="flex items-center gap-2">
              <span class="text-[11px] text-slate-400 font-medium">${item.time}</span>
              <button onclick="deleteRecord('${item.id}')" class="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 active:scale-95 transition-all" title="Xóa đánh giá này">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          ${item.departments && item.departments.length > 0 ? `
            <div class="flex flex-wrap gap-1 pt-0.5">
              ${deptsHTML}
            </div>
          ` : ''}

          <div class="bg-slate-50 border border-slate-200/70 rounded-xl p-2.5">
            ${commentHTML}
          </div>
        </div>
      `;
    }).join("");
  }

  lucide.createIcons();
}

// Xóa một bản ghi
window.deleteRecord = async function(id) {
  if (confirm("Bạn có chắc chắn muốn xóa đánh giá này không?")) {
    try {
      await fetch("api/delete.php?id=" + encodeURIComponent(id), { method: "POST" });
    } catch (e) {}

    evaluations = evaluations.filter(e => e.id !== id);
    saveData();
    renderKPIs();
    renderCharts();
    renderTable();
  }
};

// Cài đặt sự kiện tìm kiếm & lọc
function setupEvents() {
  searchInput.addEventListener("input", renderTable);
  ratingFilter.addEventListener("change", renderTable);
  deptFilter.addEventListener("change", renderTable);

  // Xuất Excel (.xlsx)
  exportCsvBtn.addEventListener("click", exportToExcel);

  // Nạp lại dữ liệu mẫu
  resetDemoBtn.addEventListener("click", async () => {
    if (confirm("Khôi phục danh sách đánh giá mẫu của trường?")) {
      try {
        await fetch("api/seed.php", { method: "POST" });
      } catch (e) {}

      evaluations = [...SEED_DATA];
      saveData();
      renderKPIs();
      renderCharts();
      renderTable();
      alert("Đã nạp lại dữ liệu mẫu thành công!");
    }
  });
}

// ================= XUẤT FILE EXCEL (.xlsx) =================
const ORANGE = "FFEA580C";
const THIN_BORDER = {
  top: { style: "thin", color: { argb: "FFD4D4D8" } },
  left: { style: "thin", color: { argb: "FFD4D4D8" } },
  bottom: { style: "thin", color: { argb: "FFD4D4D8" } },
  right: { style: "thin", color: { argb: "FFD4D4D8" } }
};

function styleHeaderRow(row) {
  row.eachCell(cell => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ORANGE } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = THIN_BORDER;
  });
  row.height = 24;
}

async function exportToExcel() {
  if (evaluations.length === 0) {
    alert("Chưa có dữ liệu để xuất file.");
    return;
  }
  if (typeof ExcelJS === "undefined") {
    alert("Không tải được thư viện Excel. Vui lòng kiểm tra kết nối mạng rồi thử lại.");
    return;
  }

  const wb = new ExcelJS.Workbook();
  wb.creator = "Cao Đẳng Viễn Đông";
  wb.created = new Date();

  const total = evaluations.length;
  const avgScore = calcAverageScore(evaluations);
  const count = (r) => evaluations.filter(e => normalizeRating(e.rating) === r).length;
  const exportedAt = new Date().toLocaleString("vi-VN");

  // ---------- Sheet 1: Tổng hợp ----------
  const ws1 = wb.addWorksheet("Tổng hợp", { views: [{ showGridLines: false }] });
  ws1.columns = [
    { width: 30 }, { width: 12 }, { width: 12 }, { width: 14 },
    { width: 12 }, { width: 12 }, { width: 12 }, { width: 12 }
  ];

  ws1.mergeCells("A1:H1");
  ws1.getCell("A1").value = "TRƯỜNG CAO ĐẲNG VIỄN ĐÔNG";
  ws1.getCell("A1").font = { bold: true, size: 14, color: { argb: ORANGE } };
  ws1.mergeCells("A2:H2");
  ws1.getCell("A2").value = "BÁO CÁO TỔNG HỢP ĐÁNH GIÁ CHẤT LƯỢNG DỊCH VỤ (THANG 5 MỨC)";
  ws1.getCell("A2").font = { bold: true, size: 13 };
  ws1.mergeCells("A3:H3");
  ws1.getCell("A3").value = `Ngày xuất: ${exportedAt}  •  Tổng số lượt: ${total}  •  Điểm trung bình: ${avgScore.toFixed(2)} / 5.0`;
  ws1.getCell("A3").font = { italic: true, color: { argb: "FF71717A" } };

  // Bảng 5 mức độ đánh giá
  ws1.addRow([]);
  styleHeaderRow(ws1.addRow(["Mức độ đánh giá", "Thang điểm", "Số lượt", "Tỷ lệ"]));
  RATING_ORDER.forEach(r => {
    const info = RATING_CONFIG[r];
    const c = count(r);
    const row = ws1.addRow([info.label, info.score, c, total ? c / total : 0]);
    row.getCell(2).alignment = { horizontal: "center" };
    row.getCell(3).alignment = { horizontal: "center" };
    row.getCell(4).numFmt = "0.0%";
    row.eachCell(cell => {
      cell.border = THIN_BORDER;
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: info.excelFill } };
    });
  });
  const totalRow = ws1.addRow(["Tổng cộng / Điểm trung bình", Number(avgScore.toFixed(2)), total, 1]);
  totalRow.getCell(2).alignment = { horizontal: "center" };
  totalRow.getCell(3).alignment = { horizontal: "center" };
  totalRow.getCell(4).numFmt = "0.0%";
  totalRow.eachCell(cell => { cell.font = { bold: true }; cell.border = THIN_BORDER; });

  // Bảng theo bộ phận
  const DEPTS = [
    { key: "Đào Tạo", label: "Phòng Đào Tạo (PĐT)" },
    { key: "Tuyển Sinh", label: "Phòng Tuyển Sinh" },
    { key: "Giảng Viên", label: "Giảng Viên & Giảng Dạy" },
    { key: "Cơ Sở Vật Chất", label: "Cơ Sở Vật Chất (CSVC)" },
    { key: "Công Tác Sinh Viên", label: "Công Tác Sinh Viên (CTSV)" },
    { key: "Khác", label: "Dịch Vụ Khác" }
  ];

  ws1.addRow([]);
  styleHeaderRow(ws1.addRow(["Bộ phận", "Rất tốt (5)", "Tốt (4)", "Bình thường (3)", "Chưa tốt (2)", "Rất tệ (1)", "Điểm TB", "Tổng lượt"]));
  DEPTS.forEach(d => {
    const related = evaluations.filter(e => (e.departments || []).some(x => x.includes(d.key)));
    const c5 = related.filter(e => normalizeRating(e.rating) === "rat-tot").length;
    const c4 = related.filter(e => normalizeRating(e.rating) === "tot").length;
    const c3 = related.filter(e => normalizeRating(e.rating) === "binh-thuong").length;
    const c2 = related.filter(e => normalizeRating(e.rating) === "chua-tot").length;
    const c1 = related.filter(e => normalizeRating(e.rating) === "rat-te").length;
    const deptAvg = related.length > 0 ? Number(calcAverageScore(related).toFixed(2)) : "-";

    const row = ws1.addRow([d.label, c5, c4, c3, c2, c1, deptAvg, related.length]);
    row.eachCell((cell, col) => {
      cell.border = THIN_BORDER;
      if (col > 1) cell.alignment = { horizontal: "center" };
    });
    if (c1 > 0) row.getCell(6).font = { bold: true, color: { argb: "FFDC2626" } };
    if (typeof deptAvg === "number") row.getCell(7).font = { bold: true };
  });

  // ---------- Sheet 2: Chi tiết ----------
  const ws2 = wb.addWorksheet("Chi tiết đánh giá", {
    views: [{ state: "frozen", ySplit: 1 }]
  });
  ws2.columns = [
    { header: "STT", key: "stt", width: 6 },
    { header: "Thời gian", key: "time", width: 20 },
    { header: "Mức độ", key: "rating", width: 15 },
    { header: "Điểm", key: "score", width: 8 },
    { header: "Bộ phận liên quan", key: "depts", width: 38 },
    { header: "Ý kiến đóng góp / Phản ánh", key: "comment", width: 68 }
  ];
  styleHeaderRow(ws2.getRow(1));

  evaluations.forEach((item, i) => {
    const info = getRatingInfo(item.rating);
    const row = ws2.addRow({
      stt: i + 1,
      time: item.time,
      rating: info.label,
      score: info.score,
      depts: (item.departments || []).join(", "),
      comment: item.comment || ""
    });
    row.eachCell((cell, col) => {
      cell.border = THIN_BORDER;
      cell.alignment = { vertical: "top", wrapText: true, horizontal: (col === 1 || col === 4) ? "center" : "left" };
    });
    row.getCell(3).fill = { type: "pattern", pattern: "solid", fgColor: { argb: info.excelFill } };
    row.getCell(3).font = { bold: true };
    row.getCell(4).font = { bold: true };
  });
  ws2.autoFilter = { from: "A1", to: "F1" };

  // ---------- Tải xuống ----------
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Bao_Cao_Danh_Gia_CDVD_${new Date().toISOString().slice(0, 10)}.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
