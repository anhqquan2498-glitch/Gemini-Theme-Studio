# Changelog — Gemini Theme Studio

## v1.4.0
- **Xóa triệt để vùng sáng xanh giữa màn hình New Chat**:
  - Ẩn hoàn toàn lớp ambient glow `.lm-glow` (`::before` / `::after`) bên trong `<chat-window class="show-lm-background">` và vô hiệu hóa các token `--bard-color-lm-glow-*` để hình nền hiển thị sạch sẽ, không còn quầng xanh ở giữa trang.

## v1.3.0
- **Sửa lỗi vỡ khung nhập chat (Composer) trên màn hình New Chat**:
  - Khóa bộ dò Composer vào đúng phần tử `.text-input-field`, loại trừ tuyệt đối `<fieldset>`, `<input-area-v2>` và `.input-area-container` (khối đang định vị `position: absolute; bottom: 50vh` và chứa nút `Chat | Task`).
  - Gỡ `data-gts-composer-shell` và bỏ ép `position: relative` lên các phần tử con bên trong Composer, giữ nguyên kích thước 660px và vị trí căn giữa của thanh nhập chat.
- **Sửa lỗi mờ toàn màn hình & lệch trạng thái khi đổi hình nền**:
  - Nâng cấp `extractWallpaperPalette` dùng `fetch` + `createImageBitmap` (fallback `Image`) để trích xuất bảng màu ổn định cho mọi ảnh WebP tích hợp.
  - Sửa `buildAdaptiveGlassTuning` không còn tự bật `panelOpacity > 0` hay làm kẹt `glassBlur` khi chuyển từ nền sáng sang nền tối; tự đưa `blur` & `glassBlur` về `0px` sắc nét với nền tối.
  - Bỏ `backdrop-filter`, `margin` và `position: relative` trên `<chat-window>` (`[data-gts-main-canvas="1"]`) để không bao giờ làm mờ nền toàn trang hoặc phá bố cục New Chat.
  - Khử lỗi tranh chấp closure/storage echo trong Studio khi bấm đổi hình nền liên tiếp.
- **Sửa Sidebar không bị cắt logo `Gemini` & chân trang tài khoản**:
  - Giữ nguyên chiều cao tự nhiên của `<bard-sidenav>` (bỏ `margin`/`height: calc(100% - 12px)`), bo góc gọn ở cạnh phải để hiển thị đầy đủ cả phần đầu lẫn hồ sơ tài khoản cuối sidebar.

## v1.2.0
- **Tách riêng kính từng khu vực linh hoạt như Antigravity**:
  - Thêm `Khung nền chính (Main Canvas — panelOpacity, mặc định 0% trong suốt hoàn toàn)` tách khỏi từng thẻ trả lời AI (`chatOpacity`), loại bỏ tình trạng phủ mảng kính mờ kín nửa phải màn hình.
  - Bọc từng câu trả lời Gemini (`data-gts-ai-card="1"`) thành thẻ card bo góc căn giữa gọn gàng với ảnh nền sắc nét hai bên.
  - Làm Sidebar trái dạng nổi bo góc (`panelRadius`), đồng bộ toàn bộ 4 nút **Kiểu bề mặt nhanh** (*Sắc nét*, *Kính mờ*, *Siêu trong suốt*, *Đậm dễ đọc*) và 4 thanh chỉnh **Bo góc** riêng (*Panel & Sidebar*, *Card AI*, *Bong bóng User*, *Composer*).
  - Thêm nút **👁 Xem nền (Peek)** trên thanh tiêu đề Studio để soi trực tiếp giao diện thật.
- **Sửa nhận diện Composer & mặt nạ mép dưới trên Gemini 2026**:
  - Mở rộng bộ dò sang mọi kiểu `[contenteditable]` (bao gồm `plaintext-only`), `[role="textbox"]` và cấu trúc hộp chứa nút hành động để gắn chuẩn **Composer Aura** quanh `+ Ask Gemini`.
  - Tính tự động mép cắt mặt nạ mờ (`--gts-fade-cut`) theo đúng tọa độ mép trên của khung nhập chat để chữ cuộn mờ hẳn ngay phía trên thanh nhập.
- **Hiển thị phiên bản trực tiếp**: Thêm huy hiệu `v1.2.0` (đọc từ `manifest.json`) trên cả thanh tiêu đề Theme Studio và Popup.

## v1.1.0
- Cập nhật đủ **15 hình nền WebP** từ kho Antigravity (tổng ~3.5 MB).
- Nâng cấp dò DOM tự động cho card trả lời, bong bóng người dùng, sidebar, inline code và vùng cuộn.

## v1.0.0
- Phát hành bản đầu tiên Manifest V3 cho `gemini.google.com` với Theme Studio trong Shadow DOM, nén WebP tự động, Auto-Palette, Adaptive Glass, Reading Width và Composer Aura 3 trạng thái.
