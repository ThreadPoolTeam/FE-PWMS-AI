# Nhật ký công việc

Đọc để biết ai đã làm gì. Mỗi PR đáng kể có một file, viết khi làm xong và nằm trong chính PR đó. Sửa nhỏ như lỗi chính tả thì không cần.

- Tên file: `<yyyy-mm-dd>-<tên GitHub>-<chủ đề>.md`. Chủ đề bằng tiếng Anh, kebab-case.
- Tối đa khoảng 30 dòng. Ghi kết quả thật, không chép lại kế hoạch hay liệt kê từng file.
- Sửa lại đúng việc đó, như sửa theo review, thì cập nhật nhật ký cũ. Tính năng mới thì PR mới và nhật ký mới.
- Không sửa nhật ký của PR khác hay của người khác. Review mà có sửa code thì người review ghi nhật ký riêng.
- Không lập danh sách nhật ký ở đây, vì file chung sẽ gây conflict.

## Mẫu

```markdown
# <Việc đã làm>

- **Người làm:** <tên GitHub>
- **Chức năng:** <feature>
- **PR:** [#<số>](<link PR>)

## Đã làm

- <Thay đổi gì, để làm gì. Tối đa 5 dòng>

## Đã chốt

- <Quyết định và lý do. Không có thì bỏ mục này>

## Còn lại

- <Việc dở hoặc câu hỏi mở. Không có thì bỏ mục này>
```
