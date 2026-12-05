<?php
/**
 * API NẠP LẠI DỮ LIỆU MẪU BAN ĐẦU
 */
require_once __DIR__ . '/db.php';

try {
    // Xóa toàn bộ dữ liệu cũ
    $pdo->exec("TRUNCATE TABLE `evaluations`");

    // Nạp lại danh sách mẫu (thang 5 mức độ)
    $stmt = $pdo->prepare("
        INSERT INTO `evaluations` (`code`, `rating`, `departments`, `comment`, `created_at`) VALUES
        ('ev-101', 'rat-tot', 'Phòng Đào Tạo (PĐT), Giảng Viên & Giảng Dạy', 'Thầy cô phòng đào tạo hướng dẫn đăng ký môn học rất nhiệt tình, thủ tục nhanh chóng.', '2026-11-12 08:30:00'),
        ('ev-102', 'tot', 'Phòng Tuyển Sinh, Công Tác Sinh Viên (CTSV)', 'Các anh chị tư vấn học bổng doanh nghiệp rất chu đáo, hướng dẫn hồ sơ rõ ràng.', '2026-11-12 09:15:00'),
        ('ev-103', 'binh-thuong', 'Cơ Sở Vật Chất (CSVC), Dịch Vụ Khác', 'Thư viện trường ổn, nhưng giờ cao điểm buổi trưa hơi thiếu bàn học nhóm.', '2026-11-12 10:02:00'),
        ('ev-104', 'chua-tot', 'Phòng Đào Tạo (PĐT)', 'Hôm mở cổng đăng ký tín chỉ đợt 1 bị nghẽn mạng hơn 20 phút đầu, mong PĐT tăng tải máy chủ.', '2026-11-12 11:45:00'),
        ('ev-105', 'rat-te', 'Cơ Sở Vật Chất (CSVC)', 'Máy lạnh phòng lý thuyết 402 hôm nay bị chảy nước và không đủ mát.', '2026-11-12 13:20:00'),
        ('ev-106', 'rat-tot', 'Giảng Viên & Giảng Dạy', 'Thầy cô phản hồi email giải đáp thắc mắc đồ án môn học rất tận tâm.', '2026-11-12 14:05:00')
    ");
    $stmt->execute();

    echo json_encode([
        'success' => true,
        'message' => 'Đã khôi phục dữ liệu mẫu thành công!'
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Lỗi khi nạp dữ liệu mẫu: ' . $e->getMessage()
    ], JSON_UNESCAPED_UNICODE);
}

