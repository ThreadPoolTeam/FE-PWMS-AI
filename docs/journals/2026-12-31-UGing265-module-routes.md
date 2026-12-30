# Đường dẫn theo module

- **Người làm:** UGing265
- **Chức năng:** admin
- **PR:** [#5](https://github.com/ThreadPoolTeam/FE-PWMS-AI/pull/5)

## Đã làm

- Quy tắc đặt đường dẫn theo module backend nằm ở `docs/systemmd/routes.md`.
- `/me` và 8 module nghiệp vụ có sẵn đường dẫn, tạm hiện trang 501.
- Bốn trang quản trị chuyển từ `/admin/...` sang `/system/...`. Folder `src/features/admin/` giữ nguyên.

## Đã chốt

- UUID được nằm trên đường dẫn để tải lại trang, gửi link và mở tab mới vẫn đúng chỗ. Quyền do backend kiểm.
- Không chuyển hướng từ `/admin/...`, vì các trang này chưa vào `dev`.

## Còn lại

- Chưa có trang thật cho `/me` và 8 module trên. Làm trang nào thì bỏ nó khỏi `notReady` trong `routes.tsx`.
- Quyền riêng của các module nghiệp vụ chưa chốt.
