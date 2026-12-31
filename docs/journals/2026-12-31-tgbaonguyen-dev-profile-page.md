# Trang hồ sơ cá nhân

- **Người làm:** tgbaonguyen-dev
- **Chức năng:** account
- **PR:** #7

## Đã làm

- Thêm trang `/me`: xem thông tin, đổi ảnh đại diện, số điện thoại, mật khẩu và đăng xuất các thiết bị khác. Mở từ menu tài khoản hoặc Ctrl+K.
- Ảnh được cắt vuông ở giữa và thu về tối đa 512px ngay trên trình duyệt trước khi gửi, nên không kèm vị trí chụp. Thanh bên hiện ảnh thật.
- Ô mật khẩu và danh sách điều kiện dùng chung với trang đăng nhập, nằm ở `src/features/account/password`.
- Sửa lỗi có sẵn: bật chế độ giảm chuyển động của máy thì menu tài khoản nằm ngoài màn hình, không đăng xuất được.

## Đã chốt

- Người dùng chỉ sửa được ảnh, số điện thoại và mật khẩu của mình. Thông tin còn lại do người quản trị sửa.
- Chữ thay ảnh đại diện lấy hai từ cuối của tên, giống các trang quản trị.

## Còn lại

- Người không có quyền quản trị đăng nhập xong vẫn thấy trang 501, chưa có đường dẫn tới `/me`.
- Chưa thử trên Firefox, Safari và điện thoại thật.
