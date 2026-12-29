# Đưa thiết kế đã chốt vào frontend

- **Người làm:** tgbaonguyen-dev
- **Chức năng:** chung
- **PR:** #2

## Đã làm

- Thêm thư viện mẫu 61 component vào `docs/ref/`, bảng tra và luật dùng ở `docs/systemmd/design.md`.
- Điền `theme.ts` theo thiết kế: màu, cỡ chữ, bo góc, kích thước, kiểu riêng của từng component.
- Đưa font Be Vietnam Pro vào repo, không tải từ mạng ngoài.
- Nút nhích lên khi rê, lún khi bấm. Ô nhập lõm xuống, dropdown nổi như nút.
- Làm lại thanh bên và trang lỗi theo mẫu. Thêm toast và dải báo dùng chung.
- Thêm test báo lỗi khi màu chính, font hoặc cỡ chuẩn bị đổi.

## Đã chốt

- Giao diện chỉ ghép từ thư viện mẫu. Thiếu component, màu hay chuyển động thì hỏi Camellya.
- Đen là đang chọn, đỏ dành cho nút chính, lỗi và ngày đang chọn trong lịch.
- Được hiện mã status HTTP trên toast, hộp thông báo và trang lỗi.

## Còn lại

- Thanh bên chưa có nút đổi kho và người dùng, chờ chức năng đăng nhập.
- Số trên trang lỗi mới động ở 403, 404 và 500. Mã khác hiện số đứng yên.
- Toast chưa có kiểu đang tải, làm khi có việc chạy lâu đầu tiên.
- Chưa chọn cách làm âm thanh, sơ đồ 2D và 3D.
