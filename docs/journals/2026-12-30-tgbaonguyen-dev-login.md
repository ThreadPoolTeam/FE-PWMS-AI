# Trang đăng nhập và trang lỗi

- **Người làm:** tgbaonguyen-dev
- **Chức năng:** account
- **PR:** #4

## Đã làm

- Thêm `/login`, một hộp thoại mở trên trang giới thiệu: đăng nhập, quên mật khẩu bằng mã trong thư, đặt mật khẩu lần đầu từ thư mời, xác thực email.
- Chưa đăng nhập thì mọi trang của ứng dụng chuyển về `/login`, đăng nhập xong quay lại đúng trang đang mở.
- Phiên hết hạn được gia hạn ngầm, người dùng không phải đăng nhập lại giữa chừng.
- 19 trang lỗi chiếm cả màn hình, mã lỗi và các nút gom vào một thẻ ở góc. Bỏ đường kẻ ở cảnh 501, sửa cả trang mẫu trong `docs/ref/`.
- Mất mạng mà tải lại trang thì hiện trang Offline của mình, có mạng lại thì tự tải lại.
- Chạy thử trọn luồng trên Chrome, các bước chính trên Firefox và WebKit, với backend và hộp thư thử ở máy cá nhân, gồm cả thư mời và xác thực email mới.

## Đã chốt

- Làm theo API của backend: đăng nhập bằng email, tự đặt lại mật khẩu bằng mã. SRS còn ghi tên đăng nhập và liên hệ quản trị viên.
- Tên hiện trên trang là 2TY cho khớp trang giới thiệu.
- Proxy của Vite trỏ tới cổng https của backend vì cookie phiên cần https. Cách cài một lần nằm trong `README.md`.

## Còn lại

- Trang chủ đang là trang 501 kèm nút đăng xuất. Khi có trang chủ thật thì thay `src/app/home-page.tsx` và đặt nó trong `AppLayout`.
- Phần còn lại của ứng dụng vẫn ghi PWMS-AI, chưa đổi sang 2TY.
- Safari không giữ cookie phiên trên `http://localhost`, nên khi code thì đăng nhập bằng Chrome hoặc Firefox. Chạy qua https thì đăng nhập được.
- Chưa thử trên điện thoại thật và Safari thật, mới thử nhân WebKit trên Linux.
