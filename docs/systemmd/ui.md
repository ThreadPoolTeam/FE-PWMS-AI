# Giao diện

- Dùng component của Ant Design trước. Thiếu mới tự viết, không thêm thư viện giao diện khác.
- Màu, font, bo góc chỉnh ở `src/app/theme.ts`, không ghi cứng mã màu trong component.
- Mọi chữ hiển thị lấy qua `t()`, không viết thẳng trong component.
- Ngày giờ hiển thị bằng `formatDateTime()`, luôn theo giờ của kho.
- Thông báo và hộp thoại lấy từ `App.useApp()`, không gọi `message` hay `Modal.confirm` trực tiếp, để nhận đúng theme.

## Trang

- Trang tải dữ liệu phải có đủ trạng thái: đang tải, không có dữ liệu, lỗi kèm nút thử lại.
- Không hiện UUID, mã lỗi kỹ thuật hay JSON lỗi của backend. Thiếu tên thì hiện "Chưa cập nhật".
- Thao tác khó hoàn tác, như xóa hay duyệt, phải hỏi xác nhận.
- Dùng được bằng bàn phím. Nút chỉ có icon phải có `aria-label`. Không chỉ dùng màu để phân biệt trạng thái.

## Form

- Dùng `react-hook-form` với `zod`. Kiểm ở frontend để báo sớm, backend vẫn là nơi quyết định.
- Lỗi hiện ngay dưới ô nhập. Lỗi 422 từ backend gắn về đúng ô.
- Khóa nút gửi khi đang gửi.

## 2D và 3D

Chưa chọn thư viện. Cần thì đưa lựa chọn và chờ duyệt trước khi thêm package.
