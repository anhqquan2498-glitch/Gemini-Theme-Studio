# Changelog — Gemini Theme Studio

## v1.7.0
- **Sửa lỗi nền đen lồng bên trong bong bóng tin nhắn người dùng**:
  - Đổi bộ gắn `[data-gts-user-bubble="1"]` sang duyệt theo từng `<user-query>` và ưu tiên trực tiếp `.user-query-bubble-with-background` (thay vì bắt nhầm lớp bọc ngoài `.query-content` theo thứ tự DOM).
  - Làm trong suốt toàn bộ lớp bọc và các phần tử con văn bản bên trong bong bóng người dùng, loại bỏ hoàn toàn khối nền đen đặc nằm lồng bên trong viền kính.

## v1.6.0
- **Chặn triệt để chữ hiển thị dưới/sau thanh nhập chat `+ Ask Gemini`**:
  - Tách riêng bộ dò `infinite-scroller[data-test-id="chat-history-container"]` theo thứ tự ưu tiên rõ ràng, sửa lỗi `querySelector` bắt nhầm phần tử cha `#chat-history` (`overflow: visible`) ở bản `v1.5.0`.
  - Cắt mặt nạ chuẩn sát `4px` ngay phía trên mép trên `+ Ask Gemini` với vệt mờ gọn `22px`, tối đa hóa không gian đọc mà tuyệt đối không để chữ lọt xuống sau/dưới thanh chat.
  - Tự đồng bộ lại tọa độ mép cắt sau animation trượt thanh chat (`450ms`), khi gõ nhiều dòng (`input`), khi đổi kích thước cửa sổ (`resize`) và trong chu kỳ kiểm tra nhẹ.

## v1.5.0
- **Sửa triệt để lỗi bị cắt ngắn phạm vi hiển thị nội dung chat**:
  - Loại bỏ mức cắt sàn cố định `92px` trên mặt nạ cuộn (`[data-gts-scroll-fade="1"]`): chỉ cắt đúng phần thực sự bị khung `+ Ask Gemini` chồng lên (`rawOverlap > 0`), còn khi vùng cuộn đã dừng sẵn phía trên Composer thì chỉ tạo vệt mờ mềm `22px` sát mép dưới để tận dụng tối đa chiều cao đọc.
  - Chỉ bật mặt nạ cuộn khi đang ở cuộc trò chuyện có tin nhắn và Composer nằm ở đáy màn hình, tránh cắt mất danh sách gợi ý ở màn hình *New Chat*.
  - Thu gọn phạm vi `padding-bottom` về đúng vùng chat (`--gts-scroll-pad-bottom`), không ảnh hưởng tới danh sách cuộn của Sidebar và tự tính lại khi thay đổi kích thước cửa sổ (`resize`).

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
