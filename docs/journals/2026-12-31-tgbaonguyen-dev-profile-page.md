# Trang hồ sơ cá nhân

- **Người làm:** tgbaonguyen-dev
- **Chức năng:** account
- **PR:** #7

## Đã làm

- Thêm trang `/me`: xem thông tin, đổi ảnh đại diện, số điện thoại, mật khẩu và đăng xuất các thiết bị khác. Mở từ menu tài khoản hoặc Ctrl+K.
- Ảnh được cắt vuông ở giữa và thu về tối đa 512px ngay trên trình duyệt trước khi gửi, nên không kèm vị trí chụp. Thanh bên hiện ảnh thật.
- Hiệu ứng hiện từng ký tự của trang đăng nhập tách ra `src/shared/typed-input`, dùng cho ô mật khẩu, số điện thoại và các ô chữ trong biểu mẫu tài khoản, vai trò. Mật khẩu dài hơn ô thì hiện 10 ô vuông và số ký tự còn lại, như “+25”. Danh sách điều kiện mật khẩu nằm ở `src/features/account/password`.
- Sửa lỗi có sẵn: bật chế độ giảm chuyển động của máy thì menu tài khoản nằm ngoài màn hình, không đăng xuất được.
- Sửa lỗi có sẵn: số trên nút lọc tràn ra ngoài khung ở trang Tài khoản.
- Thử mọi trang với chữ dài hết mức backend nhận (tên 150, vai trò 100, lý do 500 ký tự) và sửa các chỗ bị tràn trong ngăn kéo, hộp đổi vai trò và bộ lọc.

## Đã chốt

- Các ô mật khẩu kiểm từ trên xuống, nhập ô nào trước cũng vậy. Ô trên chưa đạt thì chưa so ô “Nhập lại”. Áp dụng cả màn đặt lại mật khẩu.
- Người dùng chỉ sửa được ảnh, số điện thoại và mật khẩu của mình. Thông tin còn lại do người quản trị sửa.
- Mỗi lần đăng nhập là một dòng trong danh sách thiết bị, nên trang chỉ hiện 4 dòng đầu, bấm nút mới hiện hết.
- Chữ thay ảnh đại diện lấy hai từ cuối của tên, giống các trang quản trị.
- Mọi người dùng chung một khung, thanh bên chỉ hiện trang được cấp quyền. Ai chưa có trang nào thì đăng nhập xong vào `/me`, không còn thấy trang 501.

## Còn lại

- `PUT /profile` chỉ nhận số điện thoại. Muốn cho người dùng tự đổi tên thì backend phải thêm, nhóm chưa quyết.
- Chưa thử trên Firefox, Safari và điện thoại thật.
