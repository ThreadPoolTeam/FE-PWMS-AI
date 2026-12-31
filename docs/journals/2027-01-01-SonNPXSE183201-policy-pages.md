# Trang chính sách và mail liên hệ

- **Người làm:** SonNPXSE183201
- **Chức năng:** landing, account, trang lỗi
- **PR:** chưa mở, nhánh `feat/policy-pages`

## Đã làm

- Ba trang `/privacy`, `/security`, `/terms` mở được khi chưa đăng nhập, dẫn từ chân trang giới thiệu và màn đăng nhập. Có mục lục và in ra được.
- Mail hỗ trợ có ở trang lỗi, màn đăng nhập, liên kết mời hết hạn, phần "Đã có tài khoản?" và câu hỏi về cách có tài khoản. Trang mất mạng sửa theo cho giống.
- Câu hỏi đáp về bảo vệ thông tin chỉ còn nói điều hệ thống đã làm.

## Đã chốt

- Trang chính sách dùng lại đầu trang, chân trang, màu và chữ của trang giới thiệu, không có chuyển động riêng.
- Nội dung ghi rõ là bản dùng cho đồ án, chưa được chuyên gia pháp lý duyệt. Không hứa tự động xóa dữ liệu vì hệ thống chưa làm.
- Câu có mail dùng chung `ContactText` trong `shared`.

## Còn lại

- Đổi `EFFECTIVE_FROM` trong `policies.ts` thành ngày merge.
- Khi có dữ liệu kho và AI thì bổ sung vào chính sách.
