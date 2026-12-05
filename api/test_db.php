<?php
/**
 * TRANG KIỂM TRA KẾT NỐI MYSQL DÀNH CHO QUẢN TRỊ VIÊN
 * Truy cập qua trình duyệt: http://<ip_hoặc_domain>/api/test_db.php
 */

header('Content-Type: text/html; charset=utf-8');

// Thông tin kết nối lấy từ file api/db.php
$db_host = '127.0.0.1';
$db_name = 'danh_gia_vd';
$db_user = 'root';
$db_pass = '';
$db_port = 3306;

?>
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kiểm tra kết nối MySQL - Cao Đẳng Viễn Đông</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;600;700&display=swap" rel="stylesheet">
    <style>body { font-family: 'Be Vietnam Pro', sans-serif; }</style>
</head>
<body class="bg-slate-50 min-h-screen flex items-center justify-center p-4">

<div class="max-w-lg w-full bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
    <div class="bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-white text-center">
        <h1 class="text-lg font-bold">KIỂM TRA KẾT NỐI MYSQL DATABASE</h1>
        <p class="text-xs text-slate-300 mt-1">Hệ thống khảo sát Trường Cao Đẳng Viễn Đông</p>
    </div>

    <div class="p-6 space-y-4">
        <?php
        try {
            $dsn = "mysql:host={$db_host};port={$db_port};dbname={$db_name};charset=utf8mb4";
            $pdo = new PDO($dsn, $db_user, $db_pass, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
            ]);

            // Đếm số bản ghi trong bảng evaluations
            $countStmt = $pdo->query("SELECT COUNT(*) as total FROM `evaluations`");
            $total = $countStmt->fetch()['total'];

            // Lấy phiên bản MySQL
            $versionStmt = $pdo->query("SELECT VERSION() as ver");
            $version = $versionStmt->fetch()['ver'];

            ?>
            <div class="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-2">
                <div class="flex items-center gap-2 font-bold text-base text-emerald-700">
                    <span class="text-xl">✅</span> KẾT NỐI MYSQL THÀNH CÔNG RỰC RỠ!
                </div>
                <p class="text-xs text-emerald-600">
                    Website đã kết nối thông suốt với cơ sở dữ liệu trên máy chủ Windows.
                </p>
            </div>

            <div class="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-xs space-y-2 text-slate-700 font-mono">
                <div class="flex justify-between py-1 border-b border-slate-200">
                    <span class="font-bold text-slate-500 font-sans">Máy chủ (Host):</span>
                    <span><?= htmlspecialchars($db_host) ?>:<?= $db_port ?></span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-200">
                    <span class="font-bold text-slate-500 font-sans">Tên Database:</span>
                    <span class="text-indigo-600 font-bold"><?= htmlspecialchars($db_name) ?></span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-200">
                    <span class="font-bold text-slate-500 font-sans">Phiên bản MySQL:</span>
                    <span><?= htmlspecialchars($version) ?></span>
                </div>
                <div class="flex justify-between py-1">
                    <span class="font-bold text-slate-500 font-sans">Số đánh giá hiện có trong DB:</span>
                    <span class="text-emerald-600 font-bold font-sans text-sm"><?= $total ?> lượt</span>
                </div>
            </div>

            <div class="text-center pt-2">
                <a href="../index.html" class="inline-block px-5 py-2.5 rounded-full bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-all shadow-sm">
                    👉 Vào màn hình Kiosk đánh giá
                </a>
            </div>

            <?php
        } catch (PDOException $e) {
            ?>
            <div class="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 space-y-2">
                <div class="flex items-center gap-2 font-bold text-base text-rose-700">
                    <span class="text-xl">❌</span> KẾT NỐI THẤT BẠI
                </div>
                <div class="text-xs text-rose-700 font-mono bg-white p-3 rounded-xl border border-rose-200 break-words">
                    <?= htmlspecialchars($e->getMessage()) ?>
                </div>
            </div>

            <div class="bg-amber-50 rounded-2xl p-4 border border-amber-200 text-xs text-amber-800 space-y-1.5">
                <p class="font-bold">Gợi ý cách khắc phục nhanh:</p>
                <ul class="list-disc list-inside space-y-1 text-[11px] text-amber-700">
                    <li>Dịch vụ MySQL Server đã được BẬT (Start) chưa?</li>
                    <li>Đã chạy file <code class="font-bold">database.sql</code> để tạo CSDL <code class="font-bold">danh_gia_vd</code> chưa?</li>
                    <li>Kiểm tra lại <code class="font-bold">user</code> và <code class="font-bold">password</code> trong file <code class="font-bold">api/db.php</code>.</li>
                </ul>
            </div>
            <?php
        }
        ?>
    </div>
</div>

</body>
</html>

