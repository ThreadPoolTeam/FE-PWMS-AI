# Trang giới thiệu 2TY

- **Người làm:** tgbaonguyen-dev
- **Chức năng:** landing
- **PR:** #3

## Đã làm

- Thêm trang giới thiệu ở `/landing`, chỉ tải khi mở nên không làm nặng ứng dụng.
- Container xoay và di chuyển theo vị trí cuộn, kéo ngang để xoay bằng tay.
- Chân trang có liên kết tới từng phần, câu hỏi về tài khoản và bảo vệ thông tin.
- Giả lập CPU chậm 6 lần trên Chrome: trung bình 16,7 ms mỗi khung khi cuộn, bản HTML mẫu là 21,9 ms. Đứng yên gần như không tốn CPU.

## Đã chốt

- Trang giới thiệu có nút, cỡ chữ và chuyển động riêng, khác thư viện mẫu. Xem mục "Trang giới thiệu" trong `design.md`.
- Tên hiển thị trên trang này là 2TY, chưa có logo. Phần còn lại của ứng dụng vẫn là PWMS-AI.
- Container là bộ ảnh dựng sẵn theo góc, không dùng Three.js, để máy yếu vẫn mượt. Mỗi cỡ màn hình gộp thành một file bằng `scripts/pack-frames.mjs`, nên chỉ tốn một yêu cầu thay vì 63.

## Còn lại

- Nút Đăng nhập trỏ tới `/login`, hiện ra trang 404 vì chưa có trang đăng nhập.
- Chân trang chưa có email, số điện thoại hay địa chỉ vì chưa có thông tin thật.
- Chưa thử trên điện thoại thật, Safari và Firefox.
