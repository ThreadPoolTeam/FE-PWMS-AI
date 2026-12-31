# Bảo vệ đăng nhập và đăng nhập hai bước

- **Người làm:** SonNPXSE183201
- **Chức năng:** account, admin
- **PR:** chưa mở, đi cùng PR `feat/login-protection` của backend

## Đã làm

- Đăng nhập hai bước: mã 8 ký tự trong thư, mã trong ứng dụng, mã dự phòng và màn cài ứng dụng bằng mã QR.
- Báo rõ khi tài khoản bị khóa tạm, đã ngưng, hoặc cả mạng bị chặn. Đang dùng mà bị ngưng thì màn đăng nhập nói lý do.
- Mã đặt lại mật khẩu đổi sang 8 ký tự, dán cả mã có gạch nối được. Mã xác thực email vẫn 6 số.
- Turnstile ở đăng nhập và quên mật khẩu, khóa công khai đọc từ `VITE_TURNSTILE_SITE_KEY`. Để trống thì không hiện.
- Cấu hình bảo mật có thêm nhóm chặn mạng và thư cảnh báo. Trang Tài khoản có nút đặt lại xác thực hai bước.

## Đã chốt

- Turnstile không tải được thì vẫn cho gửi, để backend quyết định.
- Ô nhớ thiết bị nằm trên ô mã, vì gõ xong ký tự cuối là mã được gửi ngay.
- Khóa cài ứng dụng và mã dự phòng chỉ nằm trong bộ nhớ của trang, không lưu vào trình duyệt.
- Camellya đồng ý mã QR, khung Turnstile và ô mã 8 ký tự, ghép từ mẫu `otp` và màu có sẵn.

## Còn lại

- Chưa thử Turnstile bằng khóa thật và Microsoft Authenticator trên điện thoại.
- `use-liquid.test.tsx` hỏng trên một máy Windows, có sẵn từ trước, CI vẫn qua.
