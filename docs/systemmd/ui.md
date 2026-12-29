# Giao diện

Hình dáng, màu và cách phản hồi theo [design.md](design.md), bắt buộc đọc trước. File này chỉ ghi quy ước code.

- Dựng bằng component của Ant Design, chỉnh cho giống thư viện mẫu. Chỉ tự viết khi component có trong thư viện mẫu mà Ant Design không có. Không thêm thư viện giao diện khác.
- Màu, cỡ chữ, bo góc nằm ở `src/app/theme.ts`, không ghi cứng mã màu trong component. Cần màu trong code thì lấy qua `theme.useToken()` của Ant Design.
- Font nằm sẵn trong `src/app/fonts/`, không nạp từ mạng ngoài. `src/app/global.css` chỉ chứa thứ Ant Design không có token.
- Mọi chữ hiển thị lấy qua `t()`, không viết thẳng trong component.
- Ngày giờ hiển thị bằng `formatDateTime()`, luôn theo giờ của kho.
- Thông báo và hộp thoại lấy từ `App.useApp()`, không gọi `message` hay `Modal.confirm` trực tiếp, để nhận đúng theme.

## Trang

- Trang tải dữ liệu phải có đủ trạng thái: đang tải, không có dữ liệu, lỗi kèm nút thử lại.
- Không hiện UUID, mã lỗi kỹ thuật hay JSON lỗi của backend. Ngoại lệ: mã status HTTP trên toast, hộp thông báo và trang lỗi, cùng mã yêu cầu để báo hỗ trợ, theo mẫu trong `design.md`. Thiếu tên thì hiện "Chưa cập nhật".
- Thao tác khó hoàn tác, như xóa hay duyệt, phải hỏi xác nhận.
- Dùng được bằng bàn phím. Nút chỉ có icon phải có `aria-label`. Không chỉ dùng màu để phân biệt trạng thái.

## Form

- Dùng `react-hook-form` với `zod`. Kiểm ở frontend để báo sớm, backend vẫn là nơi quyết định.
- Lỗi hiện ngay dưới ô nhập. Lỗi 422 từ backend gắn về đúng ô.
- Khóa nút gửi khi đang gửi.

## 2D và 3D

Hình dáng đã chốt trong `design.md`, thư viện để dựng thì chưa. Cần thì đưa lựa chọn và chờ Camellya duyệt trước khi thêm package.
