// Key lưu trữ dùng chung với Kiosk đánh giá
const STORAGE_KEY = "vinalink_school_evaluations_v2";

// Dữ liệu mẫu khởi tạo nếu máy mới chưa có dữ liệu
const SEED_DATA = [
  {
    id: "ev-101",
    rating: "rat-hai-long",
    departments: ["Phòng Đào Tạo (PĐT)", "Giảng Viên & Giảng Dạy"],
    comment: "Thầy cô bộ môn Chuyên ngành dạy rất nhiệt tình, thủ tục xin bảng điểm nhanh gọn chỉ mất 15 phút.",
    time: "12/11/2026, 09:30"
  },
  {
    id: "ev-102",
    rating: "chua-hai-long",
    departments: ["Cơ Sở Vật Chất (CSVC)"],
    comment: "Mạng Wifi Tòa nhà Alpha tầng 4 liên tục bị mất kết nối trong giờ học môn Thực hành mạng.",
    time: "12/11/2026, 10:15"
  },
  {
    id: "ev-103",
    rating: "hai-long",
    departments: ["Phòng Tuyển Sinh", "Công Tác Sinh Viên (CTSV)"],
    comment: "Các anh chị tư vấn học bổng doanh nghiệp rất chu đáo, hướng dẫn hồ sơ rõ ràng.",
    time: "12/11/2026, 11:00"
  },
  {
    id: "ev-104",
    rating: "chua-hai-long",
    departments: ["Phòng Đào Tạo (PĐT)"],
    comment: "Hôm mở cổng đăng ký tín chỉ đợt 1 bị nghẽn mạng hơn 20 phút đầu, mong PĐT tăng tải máy chủ.",
    time: "12/11/2026, 11:45"
  },
  {
    id: "ev-105",
    rating: "rat-hai-long",
    departments: ["Cơ Sở Vật Chất (CSVC)", "Dịch Vụ Khác"],
    comment: "Thư viện trường tầng 2 mới sửa lại không gian học nhóm rất yên tĩnh và hiện đại.",
    time: "12/11/2026, 13:20"
  },
  {
    id: "ev-106",
    rating: "rat-hai-long",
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
const kpiGreatRate = document.getElementById("kpiGreatRate");
const kpiGreatCount = document.getElementById("kpiGreatCount");
const barGreat = document.getElementById("barGreat");

const kpiGoodRate = document.getElementById("kpiGoodRate");
const kpiGoodCount = document.getElementById("kpiGoodCount");
const barGood = document.getElementById("barGood");

const kpiBadRate = document.getElementById("kpiBadRate");
const kpiBadCount = document.getElementById("kpiBadCount");
const barBad = document.getElementById("barBad");

const searchInput = document.getElementById("searchInput");
const ratingFilter = document.getElementById("ratingFilter");
const deptFilter = document.getElementById("deptFilter");
const evalTableBody = document.getElementById("evalTableBody");
const evalMobileCards = document.getElementById("evalMobileCards");
const tableEmptyState = document.getElementById("tableEmptyState");
const exportCsvBtn = document.getElementById("exportCsvBtn");
const resetDemoBtn = document.getElementById("resetDemoBtn");

// Khởi chạy khi load trang
document.addEventListener("DOMContentLoaded", () => {
  loadData();
  renderKPIs();
  renderCharts();
  renderTable();
  setupEvents();
  lucide.createIcons();
});

// Load dữ liệu từ MySQL qua PHP API (fallback LocalStorage)
async function loadData() {
  try {
    const res = await fetch("api/get.php");
    if (res.ok) {
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        evaluations = json.data;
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
      evaluations = JSON.parse(saved);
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

// Tính toán & Render 4 KPI
function renderKPIs() {
  const total = evaluations.length;
  kpiTotal.textContent = total;

  if (total === 0) {
    kpiGreatRate.textContent = "0%";
    kpiGreatCount.textContent = "(0 lượt)";
    barGreat.style.width = "0%";

    kpiGoodRate.textContent = "0%";
    kpiGoodCount.textContent = "(0 lượt)";
    barGood.style.width = "0%";

    kpiBadRate.textContent = "0%";
    kpiBadCount.textContent = "(0 lượt)";
    barBad.style.width = "0%";
    return;
  }

  const greatCount = evaluations.filter(e => e.rating === "rat-hai-long").length;
  const goodCount = evaluations.filter(e => e.rating === "hai-long").length;
  const badCount = evaluations.filter(e => e.rating === "chua-hai-long").length;

  const greatRate = Math.round((greatCount / total) * 100);
  const goodRate = Math.round((goodCount / total) * 100);
  const badRate = Math.round((badCount / total) * 100);

  kpiGreatRate.textContent = `${greatRate}%`;
  kpiGreatCount.textContent = `(${greatCount} lượt)`;
  barGreat.style.width = `${greatRate}%`;

  kpiGoodRate.textContent = `${goodRate}%`;
  kpiGoodCount.textContent = `(${goodCount} lượt)`;
  barGood.style.width = `${goodRate}%`;

  kpiBadRate.textContent = `${badRate}%`;
  kpiBadCount.textContent = `(${badCount} lượt)`;
  barBad.style.width = `${badRate}%`;
}

// Khởi tạo và Render Biểu đồ Chart.js
function renderCharts() {
  const greatCount = evaluations.filter(e => e.rating === "rat-hai-long").length;
  const goodCount = evaluations.filter(e => e.rating === "hai-long").length;
  const badCount = evaluations.filter(e => e.rating === "chua-hai-long").length;

  // 1. Biểu đồ tròn: Phân bổ cảm xúc
  const pieCtx = document.getElementById("satisfactionPieChart");
  if (pieCtx) {
    if (pieChartInstance) pieChartInstance.destroy();

    pieChartInstance = new Chart(pieCtx, {
      type: "doughnut",
      data: {
        labels: ["Rất hài lòng", "Hài lòng", "Chưa hài lòng"],
        datasets: [{
          data: [greatCount, goodCount, badCount],
          backgroundColor: ["#22c55e", "#facc15", "#ef4444"],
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
              label: (context) => ` ${context.label}: ${context.raw} lượt`
            }
          }
        },
        cutout: "68%"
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

// Render Bảng Dữ Liệu Chi Tiết
function renderTable() {
  const search = searchInput.value.toLowerCase().trim();
  const selectedRating = ratingFilter.value;
  const selectedDept = deptFilter.value;

  const filtered = evaluations.filter(item => {
    // Lọc rating
    const matchRating = (selectedRating === "all" || item.rating === selectedRating);

    // Lọc bộ phận
    let matchDept = true;
    if (selectedDept !== "all") {
      matchDept = (item.departments || []).some(d => d.toLowerCase().includes(selectedDept.toLowerCase()));
    }

    // Tìm kiếm từ khóa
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
    let badgeHTML = "";
    if (item.rating === "rat-hai-long") {
      badgeHTML = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
        <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Rất hài lòng
      </span>`;
    } else if (item.rating === "hai-long") {
      badgeHTML = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
        <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Hài lòng
      </span>`;
    } else {
      badgeHTML = `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
        <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Chưa hài lòng
      </span>`;
    }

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
      let badgeHTML = "";
      if (item.rating === "rat-hai-long") {
        badgeHTML = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Rất hài lòng
        </span>`;
      } else if (item.rating === "hai-long") {
        badgeHTML = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
          <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Hài lòng
        </span>`;
      } else {
        badgeHTML = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
          <span class="w-1.5 h-1.5 rounded-full bg-rose-500"></span> Chưa hài lòng
        </span>`;
      }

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

  // Xuất CSV / Excel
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
const RATING_LABELS = {
  "rat-hai-long": "Rất hài lòng",
  "hai-long": "Hài lòng",
  "chua-hai-long": "Chưa hài lòng"
};

const RATING_FILLS = {
  "rat-hai-long": "FFDCFCE7", // xanh lá nhạt
  "hai-long": "FFFEF9C3",     // vàng nhạt
  "chua-hai-long": "FFFEE2E2" // đỏ nhạt
};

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
  const count = (r) => evaluations.filter(e => e.rating === r).length;
  const exportedAt = new Date().toLocaleString("vi-VN");

  // ---------- Sheet 1: Tổng hợp ----------
  const ws1 = wb.addWorksheet("Tổng hợp", { views: [{ showGridLines: false }] });
  ws1.columns = [{ width: 32 }, { width: 16 }, { width: 14 }, { width: 14 }, { width: 16 }];

  ws1.mergeCells("A1:E1");
  ws1.getCell("A1").value = "TRƯỜNG CAO ĐẲNG VIỄN ĐÔNG";
  ws1.getCell("A1").font = { bold: true, size: 14, color: { argb: ORANGE } };
  ws1.mergeCells("A2:E2");
  ws1.getCell("A2").value = "BÁO CÁO TỔNG HỢP ĐÁNH GIÁ CHẤT LƯỢNG DỊCH VỤ";
  ws1.getCell("A2").font = { bold: true, size: 13 };
  ws1.mergeCells("A3:E3");
  ws1.getCell("A3").value = `Ngày xuất: ${exportedAt}  •  Tổng số lượt đánh giá: ${total}`;
  ws1.getCell("A3").font = { italic: true, color: { argb: "FF71717A" } };

  // Bảng mức độ hài lòng
  ws1.addRow([]);
  styleHeaderRow(ws1.addRow(["Mức độ hài lòng", "Số lượt", "Tỷ lệ"]));
  ["rat-hai-long", "hai-long", "chua-hai-long"].forEach(r => {
    const c = count(r);
    const row = ws1.addRow([RATING_LABELS[r], c, total ? c / total : 0]);
    row.getCell(3).numFmt = "0.0%";
    row.eachCell(cell => {
      cell.border = THIN_BORDER;
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: RATING_FILLS[r] } };
    });
  });
  const totalRow = ws1.addRow(["Tổng cộng", total, 1]);
  totalRow.getCell(3).numFmt = "0.0%";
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
  styleHeaderRow(ws1.addRow(["Bộ phận", "Rất hài lòng", "Hài lòng", "Chưa hài lòng", "Tổng lượt"]));
  DEPTS.forEach(d => {
    const related = evaluations.filter(e => (e.departments || []).some(x => x.includes(d.key)));
    const g = related.filter(e => e.rating === "rat-hai-long").length;
    const h = related.filter(e => e.rating === "hai-long").length;
    const b = related.filter(e => e.rating === "chua-hai-long").length;
    const row = ws1.addRow([d.label, g, h, b, related.length]);
    row.eachCell((cell, col) => {
      cell.border = THIN_BORDER;
      if (col > 1) cell.alignment = { horizontal: "center" };
    });
    if (b > 0) row.getCell(4).font = { bold: true, color: { argb: "FFDC2626" } };
  });

  // ---------- Sheet 2: Chi tiết ----------
  const ws2 = wb.addWorksheet("Chi tiết đánh giá", {
    views: [{ state: "frozen", ySplit: 1 }]
  });
  ws2.columns = [
    { header: "STT", key: "stt", width: 6 },
    { header: "Thời gian", key: "time", width: 20 },
    { header: "Mức độ", key: "rating", width: 16 },
    { header: "Bộ phận liên quan", key: "depts", width: 38 },
    { header: "Ý kiến đóng góp / Phản ánh", key: "comment", width: 70 }
  ];
  styleHeaderRow(ws2.getRow(1));

  evaluations.forEach((item, i) => {
    const row = ws2.addRow({
      stt: i + 1,
      time: item.time,
      rating: RATING_LABELS[item.rating] || item.rating,
      depts: (item.departments || []).join(", "),
      comment: item.comment || ""
    });
    row.eachCell((cell, col) => {
      cell.border = THIN_BORDER;
      cell.alignment = { vertical: "top", wrapText: true, horizontal: col === 1 ? "center" : "left" };
    });
    row.getCell(3).fill = { type: "pattern", pattern: "solid", fgColor: { argb: RATING_FILLS[item.rating] || "FFFFFFFF" } };
    row.getCell(3).font = { bold: true };
  });
  ws2.autoFilter = { from: "A1", to: "E1" };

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

