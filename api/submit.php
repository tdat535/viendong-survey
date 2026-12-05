<?php
/**
 * API LƯU LƯỢT ĐÁNH GIÁ MỚI TỪ MÁY KIOSK
 */
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Phương thức không hợp lệ. Chỉ chấp nhận POST.'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Đọc dữ liệu JSON gửi lên từ client
$rawInput = file_get_contents('php://input');
$data = json_decode($rawInput, true);

if (!$data) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Dữ liệu JSON không hợp lệ.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$rating = trim($data['rating'] ?? '');
$validRatings = ['rat-te', 'chua-tot', 'binh-thuong', 'tot', 'rat-tot'];

if (!in_array($rating, $validRatings, true)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Mức độ đánh giá không hợp lệ.'], JSON_UNESCAPED_UNICODE);
    exit;
}

// Xử lý mã đánh giá
$code = trim($data['id'] ?? '');
if (empty($code)) {
    $code = 'ev-' . round(microtime(true) * 1000);
}

// Xử lý danh sách bộ phận
$departments = $data['departments'] ?? [];
if (is_array($departments)) {
    $deptString = implode(', ', array_filter(array_map('trim', $departments)));
} else {
    $deptString = trim((string)$departments);
}

// Ý kiến đóng góp
$comment = trim($data['comment'] ?? '');

// Lấy IP client
$ip = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';

try {
    $stmt = $pdo->prepare("
        INSERT INTO `evaluations` (`code`, `rating`, `departments`, `comment`, `ip_address`, `created_at`)
        VALUES (:code, :rating, :departments, :comment, :ip, NOW())
    ");

    $stmt->execute([
        ':code'        => $code,
        ':rating'      => $rating,
        ':departments' => $deptString,
        ':comment'     => $comment,
        ':ip'          => $ip
    ]);

    echo json_encode([
        'success' => true,
        'message' => 'Lưu đánh giá thành công!',
        'code'    => $code
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Lỗi khi ghi dữ liệu vào MySQL: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}

