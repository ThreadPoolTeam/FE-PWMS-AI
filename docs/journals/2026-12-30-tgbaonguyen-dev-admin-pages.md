# Trang quản trị

- **Người làm:** tgbaonguyen-dev
- **Chức năng:** admin
- **PR:** chưa mở

## Đã làm

- Thêm 4 trang dưới `/admin`: Tài khoản, Vai trò, Cấu hình bảo mật, Nhật ký. Dùng đủ 30 API quản trị của backend.
- Thanh bên chỉ hiện trang mà tài khoản có quyền. Vào thẳng trang không có quyền thì thấy trang lỗi cả màn hình.
- Đăng nhập xong thì người quản trị tới thẳng trang đầu tiên được phép. Người khác vẫn thấy trang 501.
- Phần dùng chung của các trang danh sách, ngăn kéo và biểu mẫu nằm trong `src/features/admin/{list,filter,details,forms}`.
- Tài khoản và vai trò hiện dạng thẻ, nhật ký và lịch sử cấu hình hiện theo dòng thời gian. Chỉ bảng quyền còn là bảng, vì cần so các vai trò với nhau.
- Ô tìm và nút Bộ lọc nằm chung một khung. Mọi điều kiện gộp trong một bảng chọn, chỉ lọc khi bấm Xem.
- Khung quản trị dùng thanh cuộn riêng của dự án và có nút về đầu trang.
- Thông báo tự nâng lên khi có hàng nút ở góc dưới phải, để không che nút.
- Chạy thử trên Chrome với backend và hộp thư thử ở máy cá nhân, từ 320px đến 1440px.

## Đã chốt

- Ngưng, khóa, đổi vai trò, đổi cấu hình đều phải chọn lý do rồi viết ít nhất 10 ký tự.
- Bảng quyền lưu từng vai trò một, vì backend nhận mỗi lần một vai trò. Nếu hỏng giữa chừng thì phần trước đó đã lưu.
- Gọi là "Bộ phận" cho khớp với tệp Excel mẫu của backend.

## Còn lại

- Backend tìm tên phải gõ đủ dấu. Bộ lọc người làm chỉ tìm không dấu được trong 50 người đầu.
- Các lý do có sẵn do FE tự đặt, nhóm cần xem lại.
- Hồ sơ cá nhân (sửa hồ sơ, đổi mật khẩu, ảnh, phiên đăng nhập) chưa có trang.
- Chưa thử trên Firefox, Safari và điện thoại thật.
