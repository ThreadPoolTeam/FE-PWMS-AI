# Hỏi trước khi tự đăng xuất

- **Người làm:** UGing265
- **Chức năng:** account
- **PR:** [#5](https://github.com/ThreadPoolTeam/FE-PWMS-AI/pull/5)

## Đã làm

- Trước khi phiên tự hết 2 phút, hiện hộp "Bạn còn ở đó không?" kèm đếm ngược. Bấm "Ở lại" thì gia hạn, không phải nhập mật khẩu.
- Đến giới hạn của một lần đăng nhập thì không gia hạn được, hộp chỉ nhắc lưu việc đang làm.
- Hết giờ mà không trả lời thì về trang đăng nhập.
- Gia hạn ở một tab thì các tab khác cũng tắt hộp.

## Đã chốt

- Không cần sửa backend: giờ hết phiên lấy từ `/profile/sessions`.
- Gõ chữ mà không gọi máy chủ vẫn tính là không dùng, vì backend không biết. Hộp này để người đang gõ kịp giữ phiên.

## Còn lại

- Hạn không dùng đang bị chặn tối đa 30 phút. Có nâng lên không thì nhóm chưa chốt.
