# Dữ liệu và API

- Gọi backend qua `http()` trong `src/shared/http.ts`, không gọi `fetch` trực tiếp. Đường dẫn không ghi `/api/v1` vì `http()` tự thêm.
- Hàm gọi API và kiểu dữ liệu của một chức năng nằm trong `<tên>-api.ts` của feature đó.
- Dữ liệu từ server giữ trong TanStack Query, không chép sang state khác. Ghi xong thì làm mới query liên quan.
- Bộ lọc và số trang để trên URL, tải lại trang không mất.
- Không tự gửi lại request ghi dữ liệu, tránh nhập xuất trùng. Ngoại lệ duy nhất nằm trong `http()`, khi backend từ chối vì hết phiên hoặc sai CSRF và chưa xử lý gì. Mất mạng thì báo lỗi ngay, không giữ lại để gửi sau.

## Đăng nhập

- Dùng cookie phiên, trình duyệt tự gửi. `http()` tự thêm header `X-CSRF-TOKEN` khi ghi.
- Cookie truy cập chỉ sống vài phút. Gặp `UNAUTHENTICATED`, `http()` tự gia hạn phiên rồi gửi lại đúng một lần. Các request đang chờ dùng chung một lượt gia hạn. Feature không tự gọi `/auth/refresh`.
- `SessionWarning` hỏi trước khi phiên tự hết 2 phút, hoặc một phần ba hạn nếu hạn quá ngắn. Giờ hết phiên lấy từ `/profile/sessions`, so theo `serverNow()` vì đồng hồ máy có thể sai. Các tab báo nhau khi phiên được gia hạn.
- Trang cần đăng nhập nằm trong `RequireLogin` ở `routes.tsx`. Chưa đăng nhập, phiên bị thu hồi hoặc email chưa xác thực thì về `/login`, đăng nhập xong quay lại trang cũ.
- `/login` gồm cả quên mật khẩu, đặt mật khẩu lần đầu từ thư mời và xác thực email. Mã đặt lại, khóa cài ứng dụng và mã dự phòng chỉ giữ trong bộ nhớ, không để trên URL.
- Đúng mật khẩu mà backend trả `403 MFA_REQUIRED` thì chưa có phiên. `method` cho biết bước tiếp theo: `EMAIL`, `APP` hoặc `APP_SETUP`. Quá `expiresAt` hoặc gặp `LOGIN_STEP_INVALID` thì đăng nhập lại từ đầu.
- `VITE_TURNSTILE_SITE_KEY` là khóa công khai của Turnstile, phải có ở môi trường mà backend có `Security:TurnstileSecretKey`. Mỗi mã xác minh dùng một lần, nên sau mỗi lần gửi không thành công phải lấy mã mới.
- Gọi `resetCsrfToken()` sau khi đăng nhập và đăng xuất.
- Không lưu token hay dữ liệu cá nhân trong `localStorage`, `sessionStorage`.
- Ẩn nút theo quyền chỉ để dễ dùng. Backend mới là nơi chặn.

## Lỗi

`http()` ném `ApiError`. Xét theo `status` và `problem.code`, không so câu chữ.

| Mã            | Xử lý                                |
| ------------- | ------------------------------------ |
| 401           | Tự về trang đăng nhập                |
| 403           | Trang không có quyền                 |
| 404           | Báo không tìm thấy                   |
| 409           | Báo dữ liệu đã thay đổi, cho tải lại |
| 422           | Hiện lỗi ở từng ô                    |
| 423, 429      | Báo phải chờ bao lâu, `Retry-After`  |
| 5xx, mất mạng | Báo lỗi chung, cho thử lại           |

Backend đổi field, route hay `code` thì sửa frontend cùng đợt.
