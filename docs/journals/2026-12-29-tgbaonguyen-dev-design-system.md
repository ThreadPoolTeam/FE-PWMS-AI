# Đưa thiết kế đã chốt vào frontend

- **Người làm:** tgbaonguyen-dev
- **Chức năng:** chung
- **PR:** #2

## Đã làm

- Thêm thư viện mẫu 61 component vào `docs/ref/`, bảng tra và luật dùng ở `docs/systemmd/design.md`.
- Điền `theme.ts` theo thiết kế: màu, cỡ chữ, bo góc, kích thước, kiểu riêng của từng component.
- Đưa font Be Vietnam Pro vào repo, không tải từ mạng ngoài.
- Nút nhích lên khi rê, lún khi bấm. Ô nhập lõm xuống, dropdown nổi như nút.
- Làm lại thanh bên và 19 trang lỗi theo mẫu. Thêm toast và dải báo dùng chung.
- Thanh bên hiện người đang đăng nhập và nút đăng xuất, lấy từ `/profile`.
- Thêm âm thanh cho thao tác, tạo bằng Web Audio nên không cần package hay tệp tiếng. Có nút tắt ở đầu trang.
- Thêm sơ đồ kho 3D và thanh kéo ngày. Máy không chạy được 3D thì hiện mặt bằng 2D.
- Thêm test báo lỗi khi màu chính, font hoặc cỡ chuẩn bị đổi.

## Đã chốt

- Giao diện chỉ ghép từ thư viện mẫu. Thiếu component, màu hay chuyển động thì hỏi Camellya.
- Đen là đang chọn, đỏ dành cho nút chính, lỗi và ngày đang chọn trong lịch.
- Sơ đồ 3D dùng Three.js, chỉ tải khi mở sơ đồ.
- Được hiện mã status HTTP trên toast, hộp thông báo và trang lỗi.

## Còn lại

- Chưa có nút đổi kho vì backend chưa có API kho.
- Chưa có trang đăng nhập, nên chưa thử nút tài khoản với backend thật.
- Chưa trang nào dùng sơ đồ kho, chờ backend có API kho. Chưa có phần vẽ mặt bằng và kéo thả lô.
