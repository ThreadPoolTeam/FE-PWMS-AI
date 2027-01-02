# Đường dẫn trang

Đoạn đầu của đường dẫn là tên module backend, viết kebab-case.

| Module backend        | Đường dẫn                                            |
| --------------------- | ---------------------------------------------------- |
| Authentication, Audit | `/system/...` cho quản trị, `/me` cho hồ sơ của mình |
| MasterData            | `/master-data/...`                                   |
| Layout                | `/layout/...`                                        |
| Contracts             | `/contracts/...`                                     |
| Inventory             | `/inventory/...`                                     |
| Placement             | `/placement/...`                                     |
| Reporting             | `/reporting/...`                                     |
| AiAssistant           | `/ai-assistant/...`                                  |
| Notifications         | `/notifications/...`                                 |

- Sau tên module là danh từ số nhiều, ví dụ `/master-data/customers`. Trang chính của module dùng luôn `/<module>`.
- Trang chi tiết và bộ lọc dùng `id` như API, ví dụ `/contracts/<id>` và `/system/users?role=<id>`. UUID chỉ nằm trên đường dẫn, trên trang thì hiện tên hoặc mã nghiệp vụ.
- Không đưa hành động hay tên vai trò vào đường dẫn. Các vai trò được cấp quyền dùng chung một trang.
- Trang cần quyền thì khai báo quyền đó trong `sections.tsx`. Quyền phải có ở backend trước. `/me` chỉ cần đăng nhập.
- `/` đưa tới trang đầu tiên trong `sections.tsx` mà người đó có quyền, không có trang nào thì tới `/me`.
- `/`, `/landing`, `/login`, `/forbidden`, `/privacy`, `/security` và `/terms` không thuộc module nào. Ba trang cuối là chính sách, ai cũng mở được.
