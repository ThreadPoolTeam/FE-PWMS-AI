# Giao diện

Hình dáng, màu và cách phản hồi theo [design.md](design.md), bắt buộc đọc trước. File này chỉ ghi quy ước code.

- Dựng bằng component của Ant Design, chỉnh cho giống thư viện mẫu. Chỉ tự viết khi component có trong thư viện mẫu mà Ant Design không có. Không thêm thư viện giao diện khác.
- Màu, cỡ chữ, bo góc nằm ở `src/app/theme.ts`, không ghi cứng mã màu trong component. Cần màu trong code thì lấy qua `theme.useToken()` của Ant Design, trong file CSS thì dùng biến `--pw-*` sinh từ `palette`.
- Font nằm sẵn trong `src/app/styles/fonts/`, không nạp từ mạng ngoài. `src/app/styles/global.css` và `src/app/styles/controls.css` chỉ chứa thứ Ant Design không có token. Component tự viết dùng CSS Modules đặt cạnh nó.
- Mọi chữ hiển thị lấy qua `t()`, không viết thẳng trong component.
- Ngày giờ hiển thị bằng `formatDateTime()`, luôn theo giờ của kho.
- Báo kết quả một việc bằng `useToast()` trong `src/shared/toast/`, không dùng `message` hay `notification` của Ant Design. Có `ApiError` thì truyền vào `error` để tự lấy mã status và mã yêu cầu.
- Việc chạy lâu thì gọi `toast.loading()`, xong gọi `success()` hoặc `error()` trên chính nó để đổi tại chỗ.
- Nút, ô nhập, công tắc của Ant Design tự có tiếng nhờ `src/shared/sound/`. Component không tự phát tiếng, trừ sơ đồ kho ở mục "2D và 3D".
- Chuyện còn kéo dài và ảnh hưởng cả trang dùng `Banner`, nhiều tin cùng lúc dùng `BannerStack`, trong `src/shared/banner/`.
- Hộp thoại lấy từ `App.useApp()`, không gọi `Modal.confirm` trực tiếp, để nhận đúng theme.

## Trang

- Trang tải dữ liệu phải có đủ trạng thái: đang tải, không có dữ liệu, lỗi kèm nút thử lại.
- Không hiện UUID, mã lỗi kỹ thuật hay JSON lỗi của backend. Ngoại lệ: mã status HTTP trên toast, hộp thông báo và trang lỗi, cùng mã yêu cầu để báo hỗ trợ, theo mẫu trong `design.md`. Thiếu tên thì hiện "Chưa cập nhật".
- Thao tác khó hoàn tác, như xóa hay duyệt, phải hỏi xác nhận.
- Dùng được bằng bàn phím. Nút chỉ có icon phải có `aria-label`. Không chỉ dùng màu để phân biệt trạng thái.

## Form

- Dùng `react-hook-form` với `zod`. Kiểm ở frontend để báo sớm, backend vẫn là nơi quyết định.
- Lỗi hiện ngay dưới ô nhập. Lỗi 422 từ backend gắn về đúng ô.
- Khóa nút gửi khi đang gửi.

## 2D và 3D

- Sơ đồ kho dùng `WarehouseMap` trong `src/shared/warehouse-map/`, dựng bằng Three.js, giống mẫu `so-do` trong thư viện. Không thêm thư viện 3D khác, không tự dựng sơ đồ riêng.
- `DayTimeline` truyền vào `timeline`, `LotCard` truyền vào `side`. Các component này không tự gọi API, trang lo dữ liệu và quyền.
- Danh sách lô chưa đổi thì truyền lại đúng mảng cũ, vì mảng mới làm sơ đồ dựng lại các khối.
- Vị trí và kích thước tính bằng ô, mỗi ô 2 x 2 m.
- Three.js chỉ tải khi mở sơ đồ. Trang không import `three` hay `warehouse-scene`, vì sẽ làm nặng lần tải đầu.
- Máy không chạy được WebGL thì tự chuyển sang mặt bằng 2D với cùng các lô đó.
- Canvas và thanh ngày tự phát tiếng, vì bộ âm thanh chung không nghe được hai chỗ này.
