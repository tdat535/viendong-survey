<?php
/**
 * API XÓA MỘT BẢN GHI ĐÁNH GIÁ THEO MÃ
 */
require_once __DIR__ . '/db.php';

$code = trim($_POST['id'] ?? ($_GET['id'] ?? ''));

// Nếu gửi qua raw JSON body
if (empty($code)) {
    $rawInput = file_get_contents('php://input');
    $data = json_decode($rawInput, true);
    $code = trim($data['id'] ?? '');
}

if (empty($code)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Thiếu mã đánh giá cần xóa.'], JSON_UNESCAPED_UNICODE);
    exit;
}

try {
    $stmt = $pdo->prepare("DELETE FROM `evaluations` WHERE `code` = :code OR `id` = :id_num");
    $stmt->execute([
        ':code'   => $code,
        ':id_num' => is_numeric($code) ? (int)$code : -1
    ]);

    if ($stmt->rowCount() > 0) {
        echo json_encode(['success' => true, 'message' => 'Đã xóa bản ghi thành công.'], JSON_UNESCAPED_UNICODE);
    } else {
        echo json_encode(['success' => false, 'message' => 'Không tìm thấy bản ghi cần xóa.'], JSON_UNESCAPED_UNICODE);
    }

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Lỗi khi xóa dữ liệu: ' . $e->getMessage()], JSON_UNESCAPED_UNICODE);
}

