# Trang quản trị

- **Người làm:** tgbaonguyen-dev
- **Chức năng:** admin
- **PR:** #5

## Đã làm

- Thêm 4 trang dưới `/admin`: Tài khoản, Vai trò, Cấu hình bảo mật, Nhật ký. Cần backend có nhánh `feat/admin-lists` (sắp xếp, đếm, lọc nhiều giá trị, danh sách bộ phận).
- Thanh bên chỉ hiện trang mà tài khoản có quyền. Vào thẳng trang không có quyền thì thấy trang lỗi cả màn hình.
- Đăng nhập xong thì người quản trị tới thẳng trang đầu tiên được phép. Người khác vẫn thấy trang 501.
- Phần dùng chung của các trang danh sách, ngăn kéo và biểu mẫu nằm trong `src/features/admin/{list,filter,details,forms}`.
- Tài khoản, Nhật ký và Lịch sử cấu hình dùng chung một kiểu bảng, bấm hàng thì mở ngăn kéo. Vai trò là một bảng quyền, mỗi cột một vai trò. Cấu hình có khung xem trước. Cách ghép trang mới ghi ở `docs/systemmd/ui.md`.
- Ô tìm, sắp xếp, chọn ngày và bộ lọc nằm chung một khung, dùng biểu tượng. Bộ lọc chọn được nhiều giá trị. Lịch chọn ngày làm theo thư viện mẫu.
- Thanh lưu nằm ở đầu trang, chỉ hiện khi có thay đổi. Ctrl+K tìm nhanh trang và người.
- Khung quản trị dùng thanh cuộn riêng của dự án và có nút về đầu trang.
- Thử lại với dữ liệu lạ và sửa: ngày sai trên đường dẫn làm sập trang Nhật ký, bấm đúp gửi hai lần, chữ đang gõ bị mất khi người khác lưu trước, emoji bị cắt đôi ở ô tên. Đường dẫn có bộ lọc sai thì báo rõ và có nút "Xem tất cả".
- Hai người cùng sửa quyền, vai trò hoặc cấu hình thì giữ thay đổi của cả hai. Rời trang khi chưa lưu thì được hỏi lại. Ô đăng nhập không còn cắt đôi emoji.
- Chạy thử trên Chrome với backend và hộp thư thử ở máy cá nhân, từ 320px đến 1650px.

## Đã chốt

- Ngưng, khóa, đổi vai trò, đổi cấu hình đều phải chọn lý do rồi viết ít nhất 10 ký tự.
- Bảng quyền lưu từng vai trò một, vì backend nhận mỗi lần một vai trò. Nếu hỏng giữa chừng thì phần trước đó đã lưu.
- Thanh bên mờ dần thay cho nhịp Loang, tiêu đề viết hoa mỗi từ. Đã ghi vào `design.md`.
- Gọi là "Bộ phận" cho khớp với tệp Excel mẫu của backend.

## Còn lại

- Các lý do có sẵn do FE tự đặt, nhóm cần xem lại.
- Hồ sơ cá nhân (sửa hồ sơ, đổi mật khẩu, ảnh, phiên đăng nhập) chưa có trang.
- Màn đặt mật khẩu luôn ghi "Từ 10 ký tự" dù cấu hình yêu cầu dài hơn, vì chưa có API công khai trả về quy định. Gửi lên thì backend báo đúng số.
- Chưa thử trên Firefox, Safari và điện thoại thật.
