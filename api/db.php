<?php
/**
 * CẤU HÌNH KẾT NỐI CƠ SỞ DỮ LIỆU MYSQL (PDO)
 * Trường Cao Đẳng Viễn Đông
 */

// Thiết lập múi giờ Việt Nam
date_default_timezone_set('Asia/Ho_Chi_Minh');

// CORS Headers cho phép gọi API từ Kiosk / Admin
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Thông tin kết nối MySQL (Bạn có thể đổi mật khẩu & port tại đây nếu cần)
$db_host = '127.0.0.1';     // hoặc 'localhost'
$db_name = 'danh_gia_vd';   // tên database
$db_user = 'root';          // user mysql
$db_pass = '';              // mật khẩu mysql (để trống nếu mặc định XAMPP/WAMP)
$db_port = 3306;            // cổng MySQL mặc định

try {
    $dsn = "mysql:host={$db_host};port={$db_port};dbname={$db_name};charset=utf8mb4";
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    $pdo = new PDO($dsn, $db_user, $db_pass, $options);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Không thể kết nối đến MySQL Database: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

