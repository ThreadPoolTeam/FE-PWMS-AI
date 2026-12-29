# Kiến trúc

Ứng dụng một trang: React 19, Vite, TypeScript, Ant Design. Code chia theo chức năng.

| Folder               | Chứa                                                             | Không được import                  |
| -------------------- | ---------------------------------------------------------------- | ---------------------------------- |
| `src/app`            | Khung: router, layout, theme, provider, trang lỗi                |                                    |
| `src/features/<tên>` | Mỗi chức năng một folder: trang, form, `<tên>-api.ts`            | `app`, file bên trong feature khác |
| `src/shared`         | Thứ từ hai feature trở lên dùng: `http.ts`, `date.ts`, `i18n.ts` | `features`, `app`                  |
| `src/locales/vi`     | Chữ tiếng Việt                                                   |                                    |
| `src/test`           | Thiết lập test và test đi qua nhiều chức năng                    |                                    |

Oxlint chỉ kiểm phần của `shared`. Các dòng còn lại phải tự kiểm khi review.

## Quy ước

- Tên file kebab-case (`customer-form.tsx`), tên component PascalCase (`CustomerForm`).
- Import qua `@/`, trừ file cùng folder thì dùng `./`. Thứ tự: package, `@/`, `./`.
- File nằm thẳng trong folder của feature. Quá khoảng 10 file thì mới chia folder con.
- Component chung chỉ đưa vào `shared` khi feature thứ hai thật sự cần.
- Test đặt cạnh file được test, tên `<file>.test.ts` hoặc `.test.tsx`. Test cả một luồng qua nhiều chức năng thì đặt ở `src/test`.
- Tên feature đặt theo module của backend khi trùng nghiệp vụ, ví dụ `placement`, `inventory`.

## Thêm chức năng mới

1. Tạo `src/features/<tên>/` với trang, form và file `<tên>-api.ts`.
2. Thêm đường dẫn vào `src/app/routes.tsx`, menu vào mảng `items` trong `src/app/layout/app-layout.tsx`.
3. Thêm chữ hiển thị vào `src/locales/vi/translation.json`.
