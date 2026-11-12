<?php
/**
 * API LẤY DANH SÁCH TẤT CẢ ĐÁNH GIÁ (DÀNH CHO TRANG QUẢN TRỊ ADMIN)
 */
require_once __DIR__ . '/db.php';

try {
    $stmt = $pdo->query("
        SELECT `id`, `code`, `rating`, `departments`, `comment`, `created_at`
        FROM `evaluations`
        ORDER BY `created_at` DESC, `id` DESC
    ");

    $rows = $stmt->fetchAll();
    $result = [];

    foreach ($rows as $row) {
        // Tách chuỗi departments thành mảng
        $rawDepts = trim($row['departments'] ?? '');
        $deptsArray = [];
        if (!empty($rawDepts)) {
            $deptsArray = array_map('trim', explode(',', $rawDepts));
        }

        // Định dạng thời gian dd/mm/yyyy, HH:MM
        $timeFormatted = date('d/m/Y, H:i', strtotime($row['created_at']));

        $result[] = [
            'id'          => $row['code'] ?: ('ev-' . $row['id']),
            'rating'      => $row['rating'],
            'departments' => $deptsArray,
            'comment'     => $row['comment'] ?? '',
            'time'        => $timeFormatted
        ];
    }

    echo json_encode([
        'success' => true,
        'total'   => count($result),
        'data'    => $result
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Lỗi khi truy vấn dữ liệu từ MySQL: ' . $e->getMessage(),
        'data'    => []
    ], JSON_UNESCAPED_UNICODE);
}

