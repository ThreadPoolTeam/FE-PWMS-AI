# Giao diện

Hình dáng, màu và cách phản hồi theo [design.md](design.md), bắt buộc đọc trước. File này chỉ ghi quy ước code.

- Dựng bằng component của Ant Design, chỉnh cho giống thư viện mẫu. Chỉ tự viết khi component có trong thư viện mẫu mà Ant Design không có. Không thêm thư viện giao diện khác.
- Màu, cỡ chữ, bo góc nằm ở `src/app/theme.ts`, không ghi cứng mã màu trong component. Cần màu trong code thì lấy qua `theme.useToken()` của Ant Design, trong file CSS thì dùng biến `--pw-*` sinh từ `palette`.
- Font nằm sẵn trong `src/app/styles/fonts/`, không nạp từ mạng ngoài. `global.css` và `controls.css` trong `src/app/styles/` chỉ chứa thứ Ant Design không có token. Component tự viết dùng CSS Modules đặt cạnh nó.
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

## Trang quản trị

Bốn trang trong `src/features/admin/` là mẫu cho các trang sau. Trang mới ghép từ các phần dưới đây, không tự làm bảng, bộ lọc hay ngăn kéo riêng.

- Thứ tự trên trang: `PageHeader`, rồi `Card` chứa `Toolbar`, `FilterChips` và `RecordList`. Xem `users-page.tsx`.
- Danh sách nào cũng dùng `DataTable`. Cột đầu là `Person` cho người, `TitleCell` cho thứ khác. Bấm một hàng thì mở `SideDrawer`. Cột ít quan trọng khai báo `from` để ẩn khi hẹp.
- `Toolbar`: bên trái là `QuickTabs` hoặc `CardTitle`, bên phải là `SearchBar` gồm ô tìm, sắp xếp, ngày, bộ lọc theo đúng thứ tự đó.
- `FilterMenu` cho chọn nhiều giá trị trong một điều kiện. Giá trị nằm trong URL, lặp lại tên tham số như `?role=a&role=b`, đọc bằng `list.all()`.
- Có nhiều ô cần đổi rồi lưu một lần thì dùng `SaveBar`.
- Tiêu đề trang, tiêu đề thẻ, tiêu đề ngăn kéo, đường dẫn và thanh bên viết hoa chữ đầu mỗi từ, do CSS của component dùng chung lo. File dịch vẫn viết hoa chữ đầu câu. Nút, nhãn, cột và trạng thái chỉ viết hoa chữ đầu câu.
- Chuyển động dùng chung nằm ở `src/app/styles/motion.css`: gắn `data-motion="rise"`, `"pop"` hoặc `"grow"` cho phần mới hiện, thêm `--order` khi cần nối nhau. Mục đang chọn trong danh sách dọc chỉ mờ dần bằng `--pw-fade`. Số thay đổi dùng `Rolling`, ô tích dùng `Tick`.

## Form

- Dùng `react-hook-form` với `zod`. Kiểm ở frontend để báo sớm, backend vẫn là nơi quyết định.
- Lỗi hiện ngay dưới ô nhập. Lỗi 422 từ backend gắn về đúng ô.
- Khóa nút gửi khi đang gửi. Lệnh ghi dùng `useChange` hoặc `useSingleMutation`, vì `isPending` đổi chậm hơn cú bấm đúp.
- Người khác lưu trước thì giữ chữ đang gõ, chỉ cập nhật ô chưa sửa (`keepDirtyValues`). Đang gõ dở thì Esc không đóng biểu mẫu.
- Danh sách ô tích và cấu hình chỉ giữ phần người dùng vừa đổi (`Picks`, `applyPicks`), không giữ bản sao cả danh sách, vì lưu lại sẽ ghi đè thay đổi của người khác.
- `SaveBar`, `FitDialog` và `SideDrawer` tự hỏi trước khi rời trang, bấm Lùi hay tải lại lúc còn thay đổi chưa lưu. Hộp thoại truyền `edited`, ngăn kéo truyền `closeOnOutside`. Chỗ khác thì gọi `useLeaveGuard`, không gọi thẳng `useBlocker` vì router chỉ nhận một cái mỗi lúc.
- Ngăn chi tiết không tải được thì dùng `LoadFailed`: mục không có thật thì cho đóng, lỗi máy chủ thì cho thử lại.
- Lấy chữ cái đầu hoặc cắt ngắn chữ thì dùng `letters()`, không dùng `slice`, `charAt` hay `split('')`, vì chúng cắt đôi emoji.

## 2D và 3D

- Sơ đồ kho dùng `WarehouseMap` trong `src/shared/warehouse-map/`, dựng bằng Three.js, giống mẫu `so-do` trong thư viện. Không thêm thư viện 3D khác, không tự dựng sơ đồ riêng.
- `DayTimeline` truyền vào `timeline`, `LotCard` truyền vào `side`. Các component này không tự gọi API, trang lo dữ liệu và quyền.
- Danh sách lô chưa đổi thì truyền lại đúng mảng cũ, vì mảng mới làm sơ đồ dựng lại các khối.
- Vị trí và kích thước tính bằng ô, mỗi ô 2 x 2 m.
- Three.js chỉ tải khi mở sơ đồ. Trang không import `three` hay `warehouse-scene`, vì sẽ làm nặng lần tải đầu.
- Máy không chạy được WebGL thì tự chuyển sang mặt bằng 2D với cùng các lô đó.
- Canvas và thanh ngày tự phát tiếng, vì bộ âm thanh chung không nghe được hai chỗ này.
