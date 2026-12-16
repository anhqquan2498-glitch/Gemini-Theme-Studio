# Gemini Theme Studio

Extension **Manifest V3** cho **Chrome, Edge, Brave, Cốc Cốc, Arc** tùy biến giao diện **Google Gemini** (`https://gemini.google.com`, hỗ trợ cả cửa sổ PWA / Web App) theo phong cách **Antigravity Theme Studio**.

## Cài đặt nhanh (3 bước)

1. Tải file **`Gemini-Theme-Studio-vX.Y.Z.zip`** mới nhất tại trang [**Releases**](https://github.com/anhqquan2498-glitch/Gemini-Theme-Studio/releases/latest) và **giải nén** vào một thư mục cố định trên máy (không xóa thư mục này sau khi cài).
2. Mở **`chrome://extensions`** (trên Chrome/Brave/Cốc Cốc) hoặc **`edge://extensions`** (trên Microsoft Edge) → bật **Developer mode** (*Chế độ dành cho nhà phát triển*).
3. Bấm **Load unpacked** (*Tải tiện ích đã giải nén*) → chọn thư mục vừa giải nén → mở hoặc tải lại **`https://gemini.google.com`**.

## Cập nhật khi có phiên bản mới

1. Tải file `.zip` mới nhất ở trang [**Releases**](https://github.com/anhqquan2498-glitch/Gemini-Theme-Studio/releases/latest) và giải nén **ghi đè** vào đúng thư mục cũ.
2. Vào `chrome://extensions` (hoặc `edge://extensions`) → bấm biểu tượng **Reload (↻)** trên thẻ **Gemini Theme Studio** → tải lại tab Gemini. Toàn bộ cài đặt và hình nền của bạn sẽ được giữ nguyên.

## Cách sử dụng

- Nhấn phím tắt **`Ctrl+Alt+K`** trên trang Gemini, bấm nút nổi **Theme Studio** ở góc phải dưới, hoặc bấm biểu tượng extension trên thanh công cụ trình duyệt.
- Tắt/bật nhanh giao diện bất cứ lúc nào từ Popup của extension.
- Bấm nút **Xem nền** trên thanh tiêu đề Studio để soi trực tiếp giao diện thật khi chỉnh độ mờ và bo góc.

## Tính năng chính

- **15 hình nền WebP tích hợp & tự nén ảnh tải lên**: Kéo-thả, bấm chọn ảnh (≤ 25 MB) hoặc `Ctrl+V` dán trực tiếp trong Studio; ảnh tự thu gọn tối đa `2560px` và nén WebP siêu nhẹ.
- **Kính mờ linh hoạt theo từng vùng**: Chỉnh riêng độ đục và bo góc cho *Khung nền chính*, *Card trả lời AI*, *Sidebar*, *Bong bóng User*, *Composer* kèm 4 chế độ nhanh (*Sắc nét*, *Kính mờ*, *Siêu trong suốt*, *Đậm dễ đọc*).
- **Tự động phối bảng màu (Auto-Palette)**: Tự trích xuất tông màu từ hình nền vừa chọn để phối đồng bộ nền, chữ, card, viền Aura và bong bóng chat.
- **Tự làm dịu kính khi nền sáng (Adaptive Glass)**: Nền tối giữ chế độ mượt nhất (`glassBlur = 0`, không dùng filter nặng), nền sáng tự tăng độ phủ dịu mắt để đảm bảo dễ đọc.
- **Composer Aura 3 trạng thái**: Viền ánh sáng GPU nhẹ quanh khung nhập chat (Idle / Đang gõ / Gemini đang trả lời), tự dừng khi ẩn tab để tiết kiệm pin.
- **Bảng không tràn viền & Reading Width**: Bảng cuộn gọn có tiêu đề cố định; chọn độ rộng khung đọc (`Mặc định`, `920px`, `1140px`, `Toàn khung`).
- **Quyền tối giản & bảo mật**: Chỉ dùng `storage` và `unlimitedStorage` lưu cấu hình cục bộ ngay trên trình duyệt, chỉ chạy trên `https://gemini.google.com/*`, không gửi dữ liệu ra máy chủ ngoài, tương thích hoàn toàn Trusted Types.
