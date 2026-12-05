-- ========================================================
-- DATABASE SCHEMA: HỆ THỐNG ĐÁNH GIÁ DỊCH VỤ CAO ĐẲNG VIỄN ĐÔNG (THANG 5 MỨC)
-- ========================================================

CREATE DATABASE IF NOT EXISTS `danh_gia_vd` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `danh_gia_vd`;

-- Bảng lưu trữ chi tiết các lượt đánh giá (Thang Likert 1 → 5)
CREATE TABLE IF NOT EXISTS `evaluations` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(64) NOT NULL UNIQUE COMMENT 'Mã đánh giá duy nhất (vd: ev-1731405234567)',
    `rating` ENUM('rat-te', 'chua-tot', 'binh-thuong', 'tot', 'rat-tot') NOT NULL COMMENT 'Mức độ đánh giá (1: Rất tệ → 5: Rất tốt)',
    `departments` TEXT NULL COMMENT 'Danh sách bộ phận liên quan',
    `comment` TEXT NULL COMMENT 'Ý kiến đóng góp / phản ánh cụ thể của sinh viên',
    `ip_address` VARCHAR(45) NULL COMMENT 'Địa chỉ IP của thiết bị Kiosk gửi lên',
    `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Thời gian đánh giá',
    INDEX `idx_rating` (`rating`),
    INDEX `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ========================================================
-- NẾU SERVER ĐÃ TẠO BẢNG CŨ (3 MỨC) -> CHẠY ĐOẠN NÀY ĐỂ NÂNG CẤP KHÔNG MẤT DỮ LIỆU:
-- ========================================================
-- ALTER TABLE `evaluations`
--   MODIFY COLUMN `rating` VARCHAR(32) NOT NULL;
-- UPDATE `evaluations` SET `rating` = 'rat-tot'  WHERE `rating` = 'rat-hai-long';
-- UPDATE `evaluations` SET `rating` = 'tot'      WHERE `rating` = 'hai-long';
-- UPDATE `evaluations` SET `rating` = 'chua-tot' WHERE `rating` = 'chua-hai-long';
-- ALTER TABLE `evaluations`
--   MODIFY COLUMN `rating` ENUM('rat-te', 'chua-tot', 'binh-thuong', 'tot', 'rat-tot') NOT NULL;

-- ========================================================
-- DỮ LIỆU MẪU BAN ĐẦU (SEED DATA)
-- ========================================================
INSERT INTO `evaluations` (`code`, `rating`, `departments`, `comment`, `created_at`) VALUES
('ev-101', 'rat-tot', 'Phòng Đào Tạo (PĐT), Giảng Viên & Giảng Dạy', 'Thầy cô phòng đào tạo hướng dẫn đăng ký môn học rất nhiệt tình, thủ tục nhanh chóng.', '2026-11-12 08:30:00'),
('ev-102', 'tot', 'Phòng Tuyển Sinh, Công Tác Sinh Viên (CTSV)', 'Các anh chị tư vấn học bổng doanh nghiệp rất chu đáo, hướng dẫn hồ sơ rõ ràng.', '2026-11-12 09:15:00'),
('ev-103', 'binh-thuong', 'Cơ Sở Vật Chất (CSVC), Dịch Vụ Khác', 'Thư viện trường ổn, nhưng giờ cao điểm buổi trưa hơi thiếu bàn học nhóm.', '2026-11-12 10:02:00'),
('ev-104', 'chua-tot', 'Phòng Đào Tạo (PĐT)', 'Hôm mở cổng đăng ký tín chỉ đợt 1 bị nghẽn mạng hơn 20 phút đầu, mong PĐT tăng tải máy chủ.', '2026-11-12 11:45:00'),
('ev-105', 'rat-te', 'Cơ Sở Vật Chất (CSVC)', 'Máy lạnh phòng lý thuyết 402 hôm nay bị chảy nước và không đủ mát.', '2026-11-12 13:20:00'),
('ev-106', 'rat-tot', 'Giảng Viên & Giảng Dạy', 'Thầy cô phản hồi email giải đáp thắc mắc đồ án môn học rất tận tâm.', '2026-11-12 14:05:00');
