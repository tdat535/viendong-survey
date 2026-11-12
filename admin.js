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

// Load dữ liệu từ LocalStorage
function loadData() {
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
    tableEmptyState.classList.remove("hidden");
    return;
  }

  tableEmptyState.classList.add("hidden");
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
      ? `<span class="text-slate-800 font-medium leading-relaxed">"${item.comment}"</span>`
      : `<span class="text-slate-400 italic">Không có nhận xét thêm</span>`;

    return `
      <tr class="hover:bg-slate-50/80 transition-colors">
        <td class="py-3 px-4 text-center font-mono text-slate-400 font-semibold">${index + 1}</td>
        <td class="py-3 px-4 text-slate-500 font-medium whitespace-nowrap">${item.time}</td>
        <td class="py-3 px-4">${badgeHTML}</td>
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

  lucide.createIcons();
}

// Xóa một bản ghi
window.deleteRecord = function(id) {
  if (confirm("Bạn có chắc chắn muốn xóa đánh giá này không?")) {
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
  exportCsvBtn.addEventListener("click", exportToCSV);

  // Nạp lại dữ liệu mẫu
  resetDemoBtn.addEventListener("click", () => {
    if (confirm("Khôi phục danh sách đánh giá mẫu của trường?")) {
      evaluations = [...SEED_DATA];
      saveData();
      renderKPIs();
      renderCharts();
      renderTable();
      alert("Đã nạp lại dữ liệu mẫu thành công!");
    }
  });
}

// Xuất file CSV (Tương thích Excel tiếng Việt UTF-8 BOM)
function exportToCSV() {
  if (evaluations.length === 0) {
    alert("Chưa có dữ liệu để xuất file.");
    return;
  }

  let csv = "\uFEFF"; // UTF-8 BOM để Excel hiển thị đúng tiếng Việt
  csv += "STT,Mã Đánh Giá,Thời Gian,Mức Độ,Bộ Phận Liên Quan,Ý Kiến Đóng Góp\n";

  evaluations.forEach((item, index) => {
    let ratingLabel = "Chưa hài lòng";
    if (item.rating === "rat-hai-long") ratingLabel = "Rất hài lòng";
    else if (item.rating === "hai-long") ratingLabel = "Hài lòng";

    const depts = (item.departments || []).join("; ");
    const escape = (str) => `"${(str || "").replace(/"/g, '""')}"`;

    const row = [
      index + 1,
      escape(item.id),
      escape(item.time),
      escape(ratingLabel),
      escape(depts),
      escape(item.comment)
    ].join(",");

    csv += row + "\n";
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Bao_Cao_Danh_Gia_Dich_Vu_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

