# FE-PWMS-AI

Giao diện web của PWMS-AI: React, Vite, TypeScript, Ant Design.

## Chạy

Cần Node 26 (tối thiểu 24.15).

```bash
npm ci
cp .env.example .env.local   # sửa địa chỉ backend nếu cần
npm run dev                  # http://localhost:5173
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

- Tên file kebab-case (`customer-form.tsx`), tên component PascalCase (`CustomerForm`).
- `shared` không import `features` hoặc `app`. Các feature không import file bên trong của nhau.
- Feature quá khoảng 10 file thì mới chia folder con.
- Gọi backend qua `http()` trong `src/shared/http.ts`, không gọi `fetch` trực tiếp.
- Không lưu token hay dữ liệu cá nhân trong `localStorage`.

## Thêm chức năng mới

1. Tạo `src/features/<ten>/` với trang, form và file `<ten>-api.ts`.
2. Thêm đường dẫn vào `src/app/routes.tsx`, menu vào `src/app/app-layout.tsx`.
3. Thêm chữ hiển thị vào `src/locales/vi/translation.json`.
