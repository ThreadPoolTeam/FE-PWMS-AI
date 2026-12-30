# Thiết kế giao diện

Bắt buộc đọc trước khi làm bất cứ thứ gì người dùng nhìn thấy: trang mới, sửa trang cũ, thêm nút, đổi màu, đổi khoảng cách.

| File                               | Dùng để                                                                                     |
| ---------------------------------- | ------------------------------------------------------------------------------------------- |
| File này                           | Biết cần gì thì dùng component nào, và những gì không được làm                              |
| `docs/ref/pwms-ai-components.html` | Bản chuẩn duy nhất về hình dáng và cách phản hồi. 61 component, mở bằng trình duyệt là chạy |
| `docs/ref/ANIMATION.md`            | Từng component động ra sao, bao lâu, đường cong nào                                         |

## Luật bắt buộc

1. **Chỉ dùng component có trong thư viện.** Không tự nghĩ component mới, không thêm kiểu hay cỡ mới cho component đã có.
2. **Chỉ dùng màu, cỡ chữ, bo góc trong file này.** Màu riêng của một component trong thư viện, như avatar hay đế toast, chỉ dùng trong đúng component đó. Không thêm màu, không pha đậm nhạt, không dùng màu mặc định của Ant Design.
3. **Chỉ dùng chuyển động có tên trong `ANIMATION.md`.**
4. **Không lấy kiểu từ nơi khác:** trang web khác, template, thư viện giao diện khác, skill thiết kế, hay sở thích của agent. Skill nào gợi ý khác thì theo file này.
5. **Không sửa file trong `docs/ref/`.** Đó là bản sao, chỉ Camellya cập nhật.
6. **Trang chưa có mẫu thì ghép từ component đã có**, theo bảng ở mục "Ghép trang".

### Phải dừng lại và hỏi Camellya

Dừng phần đang vướng, nêu rõ đang cần gì, trong thư viện có gì gần nhất, đề xuất của mình, rồi chờ trả lời. Agent không liên hệ được thì báo người giao việc để hỏi. Không làm tạm rồi báo sau. Hỏi khi:

- Không component nào trong thư viện đáp ứng được.
- Cần màu, cỡ chữ, icon, chuyển động hoặc âm thanh chưa có.
- Ant Design không làm được đúng như mẫu, hoặc phải thêm package.
- Cần sơ đồ làm được thứ mà `WarehouseMap` chưa có, như vẽ mặt bằng hay kéo thả lô.
- Yêu cầu nghiệp vụ, file này và trang mẫu nói khác nhau.
- Có hai cách ghép đều hợp lý và kết quả nhìn khác hẳn nhau.

## Cách làm

1. Tìm component ở mục "Cần gì, dùng gì" để lấy `id`.
2. Mở `docs/ref/pwms-ai-components.html#<id>`, bấm thử và chụp ảnh lại. File HTML khoảng 600 KB, đừng đọc cả file. Cần thông số thì tìm theo tên class hoặc `id`.
3. Tìm `<id>` trong `docs/ref/ANIMATION.md` để biết nó phải động ra sao.
4. Dựng bằng Ant Design và chỉnh qua `src/app/theme.ts` cho giống mẫu. Component thư viện có mà Ant Design không có thì tự viết đúng theo mẫu.
5. Không chép HTML, CSS hay JS của trang mẫu vào `src/`. Tên người, công ty, số liệu trong đó đều là giả.
6. Chụp màn hình ở 1440, 820, 390 và 320px, đặt cạnh trang mẫu cùng cỡ, sửa chỗ lệch rồi mới báo xong.

Quy ước code của giao diện, form và trạng thái trang nằm ở [ui.md](ui.md).

## Phong cách

Hiện đại, tinh gọn, bo tròn nhẹ: hơi mềm nhưng vẫn chắc. Trông như người làm tay.

- **Đen là đang chọn. Đỏ là nút chính, giá trị hiện hành hoặc nguy hiểm.** Màu khác chỉ để báo trạng thái và phân nhóm trong biểu đồ, sơ đồ.
- Nền gần trắng, thẻ trắng, viền mảnh. Khung giao diện yên, màu nằm ở nội dung.
- **Nút nổi, ô gõ chìm.** Nút có gờ dưới 2px, rê vào nhích lên, bấm thì lún. Ô gõ chữ nền xám rất nhạt, hơi lõm, bấm vào thì trắng lên.
- Dấu ấn riêng là **ô vuông nhỏ bo góc**: chấm trạng thái, loader, đếm giờ, đếm kiện. Không dùng chấm tròn.
- Icon chỉ lấy từ `@ant-design/icons` kiểu Outlined. Riêng mũi tên mở, thu gọn, chuyển trang, hoàn tác dùng nét tròn đầu như ở `#icon`. Loại hàng không có icon.
- Chuyển động ngắn, chỉ để đáp lại thao tác, và chỗ nào bấm được cũng phải có. Trang vừa mở thì nội dung hiện vào nối nhau một lần. Chỉ phần thay đổi mới động, không dựng lại cả khối. Tôn trọng `prefers-reduced-motion`.
- Mục đang chọn trong thanh bên và danh sách dọc **chỉ mờ dần tại chỗ**, 280ms: nền đen hiện lên ở mục mới trong lúc tan đi ở mục cũ, icon đứng yên. Không dùng nhịp Loang cho hai chỗ này, dù `ANIMATION.md` và trang mẫu còn ghi.
- Thanh cuộn của trang ẩn đi, rê chuột sát mép phải mới trượt ra: xám khi hiện, đen khi rê vào, đỏ khi kéo. Dùng chung `PageScrollbar`, đã gắn sẵn trong `app.tsx`.
- Chữ ngắn, bắt đầu bằng động từ, viết hoa chữ đầu câu. Riêng thanh bên, đường dẫn, tiêu đề trang, thẻ, ngăn kéo và bộ lọc viết hoa chữ đầu mỗi từ, như “Cấu Hình Bảo Mật”. Không IN HOA cả nhãn, không dấu chấm than, không gạch dài, không dấu chấm giữa dòng. Tiêu đề, mô tả ngắn, nhãn và thông báo không có dấu chấm ở cuối.

### Màu

| Nhóm            | Giá trị                                                                                                    | Token Ant Design                                                               |
| --------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Mực             | `#17171A`, phụ `#55555E`, mờ `#6A6A73`                                                                     | `colorText`, `colorTextSecondary`, `colorTextTertiary`                         |
| Nền             | trang `#FBFBFB`, thẻ `#FFFFFF`, xám nhạt `#F4F4F5`, xám `#EBEBED`                                          | `colorBgLayout`, `colorBgContainer`, `colorFillTertiary`, `colorFillSecondary` |
| Viền            | thẻ `#E8E8EB`, ô nhập và nút `#D9D9DE`                                                                     | `colorBorderSecondary`, `colorBorder`                                          |
| Đỏ              | `#C8102E`, chữ `#A80D26`, nền `#FCEFF1`                                                                    | `colorPrimary` và `colorError`, `colorErrorText`, `colorErrorBg`               |
| Nút đậm         | `#26262B`                                                                                                  |                                                                                |
| Ổn              | `#23704B`, nền `#EAF5EF`                                                                                   | `colorSuccess`, `colorSuccessBg`                                               |
| Chú ý           | `#8A5A12`, nền `#FBF3E2`                                                                                   | `colorWarning`, `colorWarningBg`                                               |
| Thông tin       | `#2A5CA8`, nền `#EDF3FC`                                                                                   | `colorInfo`, `colorInfoBg`                                                     |
| Biểu đồ         | Thép `#2B66C0`, Gỗ `#E9A21B`, Nông sản `#2F8F52`, Máy móc `#B565C9`, Vật tư `#45B8D8`                      | Chỉ trong biểu đồ                                                              |
| Khối trên sơ đồ | Thép `#7C97BC`, Gỗ `#D9A866`, Nông sản `#84B59B`, Máy móc `#A794CC`, Vật tư `#6FB3BD`, đang khóa `#C8102E` | Chỉ trong sơ đồ 2D, 3D và lịch dải                                             |

Ant Design tô mục đang chọn bằng `colorPrimary`. Ở đây mục đang chọn phải là đen, nên chỉnh riêng ở token của từng component.

### Chữ và khối

| Nhóm        | Giá trị                                                                                                     |
| ----------- | ----------------------------------------------------------------------------------------------------------- |
| Font        | Be Vietnam Pro, số dùng `tabular-nums`                                                                      |
| Cỡ chữ      | Thân 14px, dòng 1,5, đậm 500, nhấn 600. Tiêu đề 30, 20, 16px. Không nhỏ hơn 12px. Mỗi màn hình tối đa ba cỡ |
| Bo góc      | 8, 12, 20px. Nút và ô nhập 12px, thẻ 20px                                                                   |
| Nút         | Cao 40px. Nhỏ 32px trong bảng. Lớn 48px cho nút duy nhất của trang                                          |
| Ô nhập      | Cao 44px                                                                                                    |
| Chuyển động | `cubic-bezier(.22,1,.36,1)`, thường 160 đến 300ms                                                           |

## Ghép trang

| Đang làm                        | Ghép từ                                                                                                    |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Khung mọi trang sau đăng nhập   | `thanh-ben`, `chon-kho`, `thong-bao`, `tim-nhanh`                                                          |
| Danh sách                       | `dau-trang`, `bo-loc`, `bang`, `phan-trang`, bấm một dòng thì mở `ngan-keo`                                |
| Chi tiết một đối tượng          | `dau-trang`, `cac-buoc`, `thong-tin`, `tab`, `dong-thoi-gian`                                              |
| Tạo hoặc sửa                    | `bieu-mau`, `o-nhap`, `dropdown`, `lich`, nhiều dòng hàng thì thêm `bang-nhap`                             |
| Bảng điều hành                  | `so-lieu`, `bieu-do`, `dinh-muc`, `the-viec`                                                               |
| Duyệt                           | `phe-duyet`, `so-sanh`, `truoc-sau`, `ly-do`, `han-xu-ly`                                                  |
| Mặt bằng, vị trí hàng           | `so-do`, `mat-bang`, `lich-dai`                                                                            |
| Làm việc tại kho, máy tính bảng | `the-viec`, `kiem-dem`, `tai-tep`                                                                          |
| Đăng nhập, tài khoản            | `o-nhap`, `mat-khau`, `otp`                                                                                |
| Quản trị                        | `phan-quyen`, `ma-tran`, `dich-vu`, `tac-vu`                                                               |
| Trợ lý AI                       | `chat`, `khai-bao`                                                                                         |
| Mọi trang có tải dữ liệu        | `skeleton` khi tải lần đầu, `trong-loi` khi trống hoặc lỗi, `dai-bao` khi mất kết nối, `toast` báo kết quả |

## Trang giới thiệu

`/landing` là ngoại lệ được Camellya duyệt. Trang này có nút, cỡ chữ và chuyển động riêng, nằm trong `src/features/landing/`. Không dùng chúng ở trang khác, và không lấy trang này làm mẫu cho màn hình trong ứng dụng.

- Vẫn theo màu trong `theme.ts` và font Be Vietnam Pro.
- Rê vào nút thì màu thứ hai dâng từ dưới lên phủ kín nút trong 600ms, chữ đứng yên và luôn màu trắng. Phủ xong thì đổi luôn màu nền bên dưới để không lộ viền màu cũ.
- Chuyển động đi theo vị trí cuộn, cuộn ngược thì chạy ngược. Mọi chuyển động đăng ký qua `motion/stage.ts`, không tự gọi `requestAnimationFrame`, để trang đứng yên thì không tốn CPU.
- Không thêm khách hàng, số liệu, giá hay thông tin liên hệ chưa có thật.

## Đăng nhập

`/login` cũng được Camellya duyệt riêng. Đây là hộp thoại mở đè lên trang giới thiệu, nằm trong `src/features/account/login/`.

- Không dùng ảnh. Nền đỏ là một hình tròn rất lớn, chỉ lộ một phần. Đăng nhập thì đỏ nằm bên trái, form bên phải. Sang quên mật khẩu hoặc xác thực email thì đỏ trượt qua phải trong 1 giây, form đổi lúc đỏ đang phủ kín. Màn hẹp thì đỏ nằm trên, trượt xuống dưới.
- Trên nền đỏ chỉ có tên 2TY cỡ lớn và một câu ngắn, trượt cùng mảng đỏ. Không đặt nút hay việc phụ như quên mật khẩu lên đó, chúng nằm trong form. Nút đóng nằm trên đỏ thì dấu trắng, rê vào có nền trắng mờ.
- Ô nhập, nút, OTP theo `o-nhap`, `mat-khau`, `otp`, `nut`. Từng ký tự hiện dần và nhích lên 3px trong 240ms, ô đứng yên, mật khẩu hiện bằng ô vuông nhỏ.
- Sai thì ô lắc một nhịp, viền đỏ, lời nhắc mở ra dưới ô mà không làm nút nhảy chỗ.
- Đang chờ máy chủ thì mép đỏ trắng khẽ sóng. Sai thì lặng lại thành hai màu tách bạch. Đăng nhập được thì hai màu xoáy vào nhau, tan thành nền trắng, tên 2TY hiện ra rồi vào ứng dụng. Không phủ đỏ cả hộp. Phần này nằm trong `red-side/`, máy không có WebGL hoặc tắt chuyển động thì đỏ chỉ mờ đi.
- Tiêu đề mọi bước nằm cùng một độ cao, việc phụ nằm sát đáy.
- Nút chữ không gạch chân, rê vào thì có nền xám nhạt.

## Trang lỗi

Mọi mã dùng chung `StatusPage` trong `src/app/status-pages/status-pages.tsx`.

- Con số tự diễn, tiêu đề và một câu giải thích nằm chính giữa màn hình. Nền là canvas chấm mờ, rải đều cả trang. Không có đường kẻ trang trí trên nền, quanh con số hay trong thẻ ở góc.
- Mã lỗi, đường dẫn, mã yêu cầu và tất cả các nút nằm trong một thẻ cố định ở góc dưới bên trái. Không đặt nút hay mã ở chỗ khác. Góc phải để cho toast. Màn hẹp thì thẻ nằm dưới cùng.
- Chỉ đặt nút làm được thật: thử lại, quay lại, đăng nhập lại, về trang chủ. Nút có ích nhất màu đỏ và đứng đầu. Tab vừa mở thì không có "Quay lại".
- Mất mạng mà mở hoặc tải lại trang thì ứng dụng không chạy được, nên `public/sw.js` hiện `public/offline.html`. File này tự chứa mọi thứ và phải giống `StatusPage`. Sửa nó thì tăng số trong `sw.js`.

## Cần gì, dùng gì

`id` là phần sau dấu `#` khi mở trang mẫu.

### Nền tảng

| `id`          | Component   | Dùng khi                                                                    |
| ------------- | ----------- | --------------------------------------------------------------------------- |
| `mau`         | Màu         | Tra màu, bấm để chép mã                                                     |
| `chu`         | Chữ         | Tra cỡ và độ đậm. Nhấn bằng độ đậm trước khi tăng cỡ                        |
| `icon`        | Icon        | Hình quen thuộc hơn chữ. Đứng một mình thì phải có `aria-label`             |
| `am-thanh`    | Âm thanh    | Tiếng xác nhận thao tác. Có nút tắt, không thay cho thông báo trên màn hình |
| `thanh-cuon`  | Thanh cuộn  | Mọi vùng cuộn. Mảnh 4px, menu và thanh bên chỉ hiện khi rê                  |
| `chuyen-dong` | Chuyển động | Xem thử từng nhịp, tra theo tên component                                   |

### Điều hướng

| `id`        | Component           | Dùng khi                                                                                                    |
| ----------- | ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `thanh-ben` | Thanh bên           | Khung chung sau đăng nhập. Mỗi vai trò chỉ thấy mục mình được dùng                                          |
| `dau-trang` | Đầu trang           | Tên trang, số lượng và đúng một nút tạo mới. Trang chi tiết có thêm đường dẫn, việc phụ gom vào nút ba chấm |
| `chon-kho`  | Chọn kho            | Người được phân nhiều kho. Đang có bản nháp thì hỏi trước khi đổi                                           |
| `bo-loc`    | Bộ lọc              | Mọi danh sách dài. Từ năm nhóm điều kiện thì dùng bộ lọc gom                                                |
| `cay`       | Cây                 | Dữ liệu cha con: kho, khu, dãy. Có kiểu để đi tới và kiểu để chọn nhiều                                     |
| `ngan-keo`  | Ngăn kéo, sửa nhanh | Từ sáu ô hoặc xem chi tiết dài thì ngăn kéo. Hai đến năm ô thì hộp vừa nội dung. Một ô thì sửa tại chỗ      |

### Nhập liệu

| `id`        | Component      | Dùng khi                                                                       |
| ----------- | -------------- | ------------------------------------------------------------------------------ |
| `nut`       | Nút            | Chọn kiểu theo mức quan trọng. Xóa ít thì bấm hai lần, xóa nhiều thì giữ nút   |
| `checkbox`  | Checkbox       | Chọn nhiều mục, hoặc thẻ chọn một trong 2 đến 4 cách cần giải thích            |
| `switch`    | Switch         | Có hiệu lực ngay khi gạt. Còn phải bấm Lưu thì dùng checkbox                   |
| `o-nhap`    | Ô nhập         | Chữ, số có đơn vị, đoạn dài. Lỗi nằm ngay dưới ô                               |
| `dropdown`  | Dropdown       | 5 đến 10 lựa chọn. Hơn 10 thì có tìm kiếm. Ít hơn 5 thì dùng phân đoạn ở `tab` |
| `lich`      | Chọn ngày      | Một ngày, ngày kèm giờ, khoảng ngày. Có nút Hủy và Xong, bấm Xong mới nhận     |
| `otp`       | Mã OTP         | Đăng nhập, xác nhận việc quan trọng                                            |
| `thanh-keo` | Thanh kéo      | Áng chừng một khoảng, vài mức cố định, hoặc xem dữ liệu đổi theo ngày          |
| `tai-tep`   | Tải tệp và ảnh | Chứng từ, bản vẽ, ảnh hiện trường. Lỗi báo trên đúng dòng tệp đó               |
| `bieu-mau`  | Biểu mẫu       | Mọi trang tạo, sửa. Chỉ đỏ ô sai, không có khung liệt kê lỗi                   |
| `bang-nhap` | Bảng nhập      | Nhiều dòng hàng giống nhau, cần tổng ngay, dán được từ Excel                   |
| `ly-do`     | Lý do          | Từ chối, hủy, sửa số, báo lệch. Chọn mã trước rồi viết ít nhất 10 ký tự        |
| `mat-khau`  | Mật khẩu       | Đổi mật khẩu, cấp mật khẩu tạm                                                 |

### Hiển thị

| `id`             | Component      | Dùng khi                                                                                        |
| ---------------- | -------------- | ----------------------------------------------------------------------------------------------- |
| `bang`           | Bảng           | So sánh nhiều dòng, xử lý hàng loạt. Bấm cả hàng để tích, giữ Shift chọn một dải                |
| `phan-trang`     | Phân trang     | Dưới bảng thì dùng bản đầy đủ, gõ được số trang. Đọc lướt thì tải thêm                          |
| `tab`            | Tab và mục gập | Phân đoạn đổi cách xem cùng dữ liệu. Tab cho các phần khác nhau. Mục gập cho nội dung phụ       |
| `nhan`           | Nhãn và avatar | Trạng thái luôn kèm chữ. Người thì dùng avatar, quá bốn thì gộp số                              |
| `ho-so`          | Hồ sơ          | Bấm vào tên hoặc avatar để liên hệ nhanh                                                        |
| `xem-truoc`      | Thẻ xem trước  | Kết quả khó hình dung trước khi gửi, hoặc bấm vào một lô trên sơ đồ                             |
| `bieu-do`        | Biểu đồ        | Đường cho xu hướng, vòng cho tỷ lệ tối đa 5 phần, cột chồng cho từng kỳ, nhiệt cho giờ cao điểm |
| `so-lieu`        | Thẻ số liệu    | Đầu bảng điều hành, tối đa bốn số. Nói so với kỳ nào, số lúc mấy giờ                            |
| `dinh-muc`       | Thanh định mức | Tồn và khả dụng, hạn mức hợp đồng, nhận nhiều đợt                                               |
| `thong-tin`      | Bảng thông tin | Thuộc tính của một đối tượng. Thiếu thì ghi "Chưa cập nhật"                                     |
| `dong-thoi-gian` | Dòng thời gian | Lịch sử xử lý, sổ biến động, vòng đời một lô                                                    |
| `cac-buoc`       | Các bước       | Trạng thái phiếu, hoặc biểu mẫu dài chia ba đến năm phần                                        |
| `truoc-sau`      | Trước và sau   | Lịch sử cấu hình, duyệt thay đổi, so hai mặt bằng                                               |
| `lich-dai`       | Lịch dải       | Ô nào trống lúc nào, giữ ô theo ngày                                                            |
| `ma-tran`        | Ma trận cặp    | Quy tắc giữa từng cặp nhóm hàng                                                                 |
| `han-xu-ly`      | Hạn xử lý      | Việc có hạn. Còn dưới một phần tư thì vàng, quá hạn thì đỏ                                      |
| `the-viec`       | Thẻ việc       | Việc được giao, xem trên máy tính bảng khi đang đứng                                            |

### Phản hồi

| `id`        | Component           | Dùng khi                                                                                                             |
| ----------- | ------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `toast`     | Toast               | Báo kết quả mà không chặn việc đang làm. Một dòng, mã status, thao tác là icon. Chi tiết nằm trong hộp mở bằng nút i |
| `hop-thoai` | Hộp thoại           | Phải trả lời mới đi tiếp. Mất càng nhiều thì xác nhận càng chậm                                                      |
| `loader`    | Loader              | Chờ trên một giây. Đo được thì hiện phần trăm                                                                        |
| `skeleton`  | Skeleton            | Tải lần đầu, đã biết trước bố cục                                                                                    |
| `dai-bao`   | Dải báo             | Điều ảnh hưởng cả trang và còn kéo dài. Xảy ra một lần thì dùng toast                                                |
| `thong-bao` | Trung tâm thông báo | Mở từ chuông trên đầu trang                                                                                          |
| `tac-vu`    | Tác vụ nền          | Việc chạy lâu, người dùng rời trang được                                                                             |
| `dich-vu`   | Tình trạng dịch vụ  | Quản trị xem kết nối. Không hiện khóa hay mật khẩu                                                                   |
| `trong-loi` | Trạng thái          | 15 cảnh nằm trong thẻ: trống, lọc không ra, tải lỗi, thiếu quyền, mất kết nối, chờ duyệt, bảo trì                    |

### Mẫu lớn

| `id`         | Component         | Dùng khi                                                                    |
| ------------ | ----------------- | --------------------------------------------------------------------------- |
| `so-do`      | Sơ đồ 3D          | Cần thấy vị trí và độ đầy cùng lúc, kéo ngày để xem trước                   |
| `mat-bang`   | Mặt bằng 2D       | Vẽ mặt bằng, sửa tay phương án. Cũng là bản thay khi máy không chạy được 3D |
| `so-sanh`    | So sánh phương án | Chọn giữa hai phương án. Chỉ lô khác chỗ mới có màu                         |
| `phe-duyet`  | Phê duyệt         | Căn cứ bên trái, quyết định bên phải. Dữ liệu cũ thì khóa nút duyệt         |
| `kiem-dem`   | Kiểm đếm          | Nhập số trên máy tính bảng, đối chiếu ô đã đặt                              |
| `khai-bao`   | Khai báo bằng lời | Đổi tin nhắn của khách thành biểu mẫu, người dùng xác nhận từng ô           |
| `chat`       | Chat              | Trang trợ lý AI                                                             |
| `phan-quyen` | Phân quyền        | Quyền theo vai trò trước, chỉnh riêng từng người khi có ngoại lệ            |
| `tim-nhanh`  | Tìm nhanh         | Mở bằng Ctrl K ở bất cứ trang nào                                           |
| `trang-loi`  | Trang lỗi         | 19 mã, chiếm cả màn hình, xem mục "Trang lỗi"                               |

## Đã bị loại, không làm lại

- Bóng bẩy, phát sáng, gradient trang trí, emoji, đen trắng nặng nề, khối 3D thô.
- Nút phẳng không có cảm giác bấm. Mũi tên nhọn. Trộn nhiều bộ icon.
- Miếng chọn trượt lên xuống. Chỉ phân đoạn và tab được trượt, theo chiều ngang.
- Hộp mở ra to hơn nút mở nó, trừ bộ lọc gom. Hộp chọn tự đóng ngay khi bấm một lựa chọn.
- Nút lịch nằm trong ô nhập.
- Khung "Còn 3 chỗ cần sửa" phía trên biểu mẫu.
- Bộ lọc xếp nhãn làm vỡ hàng. Ngăn kéo để trống quá nửa.
- Toast nhiều chữ, có nút chữ, có chữ trên đế màu, hoặc ô vuông dàn đều hết bề ngang.
- Viền màu mảnh lộ ra quanh góc bo của phần trắng, như ở đế toast. Hai lớp cùng bo góc thì không xếp trùng khít lên nhau: lớp màu bên dưới chỉ bắt đầu từ chỗ nó cần lộ ra. Viền ngoài của thẻ dùng màu mực trong suốt, không dùng xám đặc vì trên nền tối nó thành viền trắng. Phóng ảnh 3 lần để kiểm tra góc, trên cả nền sáng lẫn nền tối.
- Dải báo nền nhạt phẳng. Gạch chân bước hiện tại.
- Trang lỗi chạy theo chuột, xếp số bằng khối hàng, hoặc ghi "Mất mạng". Dùng "Offline" hoặc "Mất kết nối".
- Trang lỗi nằm trong khung có thanh bên. Trang lỗi, kể cả trang chưa làm xong, luôn chiếm cả màn hình.
- Bắt bấm trúng ô tích mới chọn được hàng.

## Màn hẹp

- Chạy được từ 320px, không cuộn ngang cả trang. Bảng và sơ đồ được cuộn ngang trong khung của nó.
- Thanh thao tác hàng loạt xuống hai hàng để đủ nút. Thanh bên mở ra thì đè lên nội dung.
- Đổi cỡ cửa sổ không được làm mất chữ đang nhập, dòng đang chọn hay hộp đang mở.
- Vùng chạm trên máy tính bảng tối thiểu 44 × 44px.

## Trước khi báo xong

- [ ] Mọi thứ trên màn hình đều chỉ ra được `id` trong thư viện. Ghi danh sách `id` vào mô tả PR.
- [ ] Không có màu, cỡ chữ, bo góc nào trái luật số 2.
- [ ] Đã so ảnh với trang mẫu ở 1440, 820, 390 và 320px.
- [ ] Bấm, rê, kéo và dùng bàn phím đều có phản hồi như mẫu.
- [ ] Không còn chỗ nào đang chờ Camellya trả lời.
