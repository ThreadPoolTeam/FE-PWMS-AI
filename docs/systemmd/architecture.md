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
- Import qua `@/`, trừ file cùng folder thì dùng `./`. Không dùng `../`, trừ `composes` trong CSS. Thứ tự: package, `@/`, `./`.
- Component chung chỉ đưa vào `shared` khi feature thứ hai thật sự cần.
- Test đặt cạnh file được test, tên `<file>.test.ts` hoặc `.test.tsx`. Test cả một luồng qua nhiều chức năng thì đặt ở `src/test`.
- Tên feature đặt theo module của backend khi trùng nghiệp vụ, ví dụ `placement`, `inventory`.

## Quy định thư mục

- File mới phải nằm đúng folder của nó trước khi commit. Không để tạm ở `src/`, ở gốc repo hay trong folder của chức năng khác.
- Gốc repo chỉ có file cấu hình. Script nằm ở `scripts/`, file phục vụ nguyên trạng nằm ở `public/`.
- Folder dưới khoảng 10 file thì để phẳng, đừng chia sớm. Nhiều hơn thì chia folder con theo việc, ví dụ `forms`, `controls`, `scene`. Không dùng tên chung chung như `components`, `utils`, `common`, `misc`.
- Folder toàn cặp `.tsx` và `.module.css` cùng loại, dễ tìm, thì hơn 10 file một chút cũng được.
- File chỉ phục vụ một component thì nằm cạnh component đó: CSS Module, hook, hàm phụ, test. Ảnh và font nằm trong folder của nơi dùng.
- Dời file thì dùng `git mv`, sửa mọi import và đường dẫn trong `docs/systemmd/` ở cùng commit. Không để lại folder rỗng hay file cũ.
- Dời file và đổi cách chạy là hai commit khác nhau.

Mẫu để theo: `src/features/account/login/` và `src/features/landing/`.

## Thêm chức năng mới

1. Tạo `src/features/<tên>/` với trang, form và file `<tên>-api.ts`.
2. Thêm đường dẫn theo [routes.md](routes.md) vào `src/app/routes.tsx`, trang và quyền cần có vào `src/app/sections.tsx`.
3. Thêm chữ hiển thị vào `src/locales/vi/translation.json`.
