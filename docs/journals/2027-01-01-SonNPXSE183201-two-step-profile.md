# Thiết bị đã nhớ và mã dự phòng trên trang Hồ sơ

- **Người làm:** SonNPXSE183201
- **Chức năng:** account
- **PR:** chưa mở, đi cùng PR `feat/two-step-profile` của backend

## Đã làm

- Người nhận mã trong thư xem và quên được từng thiết bị đã nhớ, hoặc quên tất cả.
- Quản trị viên thấy số mã dự phòng còn lại, được nhắc khi còn 3 mã, và tạo bộ mới bằng mã trong ứng dụng.
- Danh sách thiết bị và bảng mã dự phòng tách thành phần dùng chung trong `account`. Folder `profile` chia thêm `devices` và `two-step`.

## Đã chốt

- Mã mới hiện ngay trong thẻ, không nằm trong hộp thoại, để không lỡ tay đóng mất. Rời trang khi chưa bấm Xong thì được hỏi lại.
- Quên thiết bị không đăng xuất phiên đang mở.

## Còn lại

- Các trang trong `account` vẫn dùng khung thẻ và hộp thoại của `admin`. Nên dời sang `shared` ở PR riêng.
