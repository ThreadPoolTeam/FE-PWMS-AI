# FE-PWMS-AI

PWMS-AI (Port Warehouse Management System) là web quản lý kho cảng: theo dõi hàng nhập, xuất và vị trí từng lô hàng trong kho. AI hỗ trợ lập và so sánh các phương án xếp hàng, người có quyền duyệt rồi mới áp dụng. Mặt bằng kho xem được ở dạng 2D và 3D.

Dự án đang phát triển, hiện mới có phần khung.

| Repo                                                       | Vai trò                                            |
| ---------------------------------------------------------- | -------------------------------------------------- |
| FE-PWMS-AI (repo này)                                      | Giao diện web: React, Vite, TypeScript, Ant Design |
| [BE-PWMS-AI](https://github.com/ThreadPoolTeam/BE-PWMS-AI) | API và database: .NET 10, PostgreSQL 18            |

## Chạy

Cần Node 26 (tối thiểu 24.15).

```bash
npm ci
cp .env.example .env.local   # sửa địa chỉ backend nếu cần
npm run dev                  # http://localhost:5173
```

Để đăng nhập được trên máy mình, chạy một lần trong repo backend rồi khởi động lại API. Không có dòng này, backend từ chối mọi yêu cầu ghi từ `http://localhost:5173`:

```bash
dotnet user-secrets set "Security:AllowedOrigins:0" "http://localhost:5173" --project Pwms.Api
```

| Lệnh                | Việc                      |
| ------------------- | ------------------------- |
| `npm run build`     | Kiểm kiểu rồi đóng gói    |
| `npm run typecheck` | Kiểm kiểu TypeScript      |
| `npm run lint`      | Bắt lỗi code bằng Oxlint  |
| `npm run format`    | Format code bằng Prettier |
| `npm test`          | Chạy test                 |

## Cấu trúc

```
src/
  app/          khung: router, layout, theme, trang lỗi
  features/     mỗi chức năng một folder, file nằm thẳng bên trong
  shared/       dùng chung: http.ts, i18n.ts, date.ts
  locales/vi/   chữ tiếng Việt
  test/         cấu hình test
```

Quy ước code và cách thêm chức năng: [docs/systemmd/architecture.md](docs/systemmd/architecture.md). Quy tắc làm việc, nhánh và PR: [AGENTS.md](AGENTS.md).
