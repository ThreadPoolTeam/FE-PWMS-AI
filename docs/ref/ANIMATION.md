# Chuyển động PWMS-AI

File này sinh tự động khi dựng thư viện mẫu. Không sửa tay, cần đổi thì hỏi Camellya. Xem chạy thật ở trang “Chuyển động” của `pwms-ai-components.html`.

Cách dùng: dựng màn hình nào thì tìm component ở mục 3, đọc cột “Nhịp”, rồi tra nhịp đó ở mục 2 để lấy thời gian và đường cong.

## 1. Đường cong

| Tên | Giá trị | Dùng cho |
|---|---|---|
| Êm | `cubic-bezier(.22,1,.36,1)` | Đi nhanh rồi hãm dần. Dùng cho gần như mọi thứ. |
| Nảy | `cubic-bezier(.34,1.5,.5,1)` | Vượt quá một chút rồi về. Chỉ cho vật nhỏ: icon, dấu tích, ô vuông. |
| Đều | `linear` | Tốc độ không đổi. Chỉ cho đồng hồ, loader, vệt sáng. |
| Chậm hai đầu | `cubic-bezier(.45,0,.2,1)` | Lấy đà rồi hãm. Cho cảnh khối hàng chạy liên tục. |

Quy tắc chung:

- Miếng chọn trong danh sách dọc nở tại chỗ, không trượt lên xuống. Chỉ phân đoạn và tab trượt, theo chiều ngang.
- Chỉ phần thay đổi chuyển động. Không dựng lại cả khối.
- Mở chậm hơn đóng.
- Chạy liên tục chỉ có ở nhóm cuối của mục 2. Các chỗ khác chỉ động khi có thao tác.
- Máy bật giảm chuyển động (`prefers-reduced-motion`) thì mọi thứ hiện ngay ở trạng thái cuối, cảnh đứng yên.

## 2. Các nhịp

### Bấm và chọn

| Nhịp | Xảy ra gì | Khi nào | Thời gian | Đường cong | Gọi bằng |
|---|---|---|---|---|---|
| **Nhích** | Nút nổi lên 1px, gờ dưới dày từ 2px thành 3px. | Rê chuột vào nút, chip, ô mở dropdown | 180ms | Êm | `.b, .ib.o, .chip, .dd.in` |
| **Lún** | Nút tụt xuống đúng bằng gờ, gờ biến mất. Thả tay thì nẩy về. Hàng và mục danh sách thì co nhẹ. | Nhấn giữ chuột hoặc chạm | 50ms xuống, 180ms về | Êm | `:active` |
| **Icon nẩy** | Icon nghiêng, phóng hoặc nhích nhẹ rồi đứng lại. | Rê vào hoặc chọn mục có icon | 350ms | Nảy | `i.fi` |
| **Vẽ tích** | Nền đen phủ ô, sau đó nét tích được vẽ từ trái sang phải, ô phồng 12% rồi về. | Tích checkbox, chọn thẻ, hoàn thành một bước | nền 320ms, nét 280ms, trễ 80ms | Êm | `.ck, TK` |
| **Tích nối nhau** | Các dấu tích hiện lần lượt, cái sau trễ hơn cái trước khoảng 30ms. | Chọn cả nhóm, giữ Shift chọn một dải | mỗi ô trễ 30ms | Êm | `--sd` |
| **Loang** | Nền đen nở tròn từ đúng điểm bấm, phủ kín mục mới. Nền ở mục cũ mờ đi tại chỗ. Không có gì trượt lên xuống. | Đổi mục đang chọn trong thanh bên, cây, thanh công cụ, danh sách | nở 340ms, mờ 160ms | Êm | `glide(h, chọn)` |
| **Trượt ngang** | Miếng chọn trượt sang trái hoặc phải và đổi bề rộng theo chữ. Chỉ dùng theo chiều ngang. | Bấm phân đoạn hoặc tab | 380ms | Êm | `.seg, .tabs` |
| **Công tắc** | Núm chạy sang bên, vượt quá một chút rồi về, nền đổi màu. | Bật hoặc tắt switch | 420ms | Nảy | `.sw` |

### Mở và đóng

| Nhịp | Xảy ra gì | Khi nào | Thời gian | Đường cong | Gọi bằng |
|---|---|---|---|---|---|
| **Popup bung** | Hộp nở từ 95% và hạ xuống 4px từ phía nút gọi. Các dòng bên trong hiện nối nhau, cách 20ms. Đóng thì co lại và mờ đi. | Mở dropdown, menu, lịch, gợi ý | mở 240ms, đóng 130ms | Êm | `pop(), .pop` |
| **Hộp thoại nổi** | Hộp nâng lên 14px và rõ dần, nền sau tối dần. Đóng thì ngược lại, nhanh hơn. | Mở hộp thoại giữa màn hình | mở 350ms, đóng 180ms | Êm | `dialog` |
| **Ngăn kéo vào** | Tấm bên phải trượt vào 48px và rõ dần. Trên điện thoại thì đi từ dưới lên. | Mở ngăn kéo | 340ms, điện thoại 300ms | Êm | `drawer()` |
| **Mở gập** | Khối cao dần từ 0 tới đủ nội dung, phần bên dưới được đẩy theo. Mũi tên xoay. | Mở nhóm, mở chi tiết, thêm hoặc bỏ một dòng | 280ms đến 350ms | Êm | `fold1(), .yex, .acc` |
| **Chuyển trang con** | Nội dung mới trượt vào 14px từ phía sẽ đi tới. Tới thì từ phải, lùi thì từ trái. Chiều cao hộp co giãn theo. | Đổi bước, đổi tháng, vào phần con của thẻ | 320ms | Êm | `.view, .cg.an, --dx` |
| **Thu gọn khung** | Cột bên hẹp lại, chữ mờ đi, icon đứng yên tại chỗ. | Bấm Thu gọn trong thanh bên | 360ms | Êm | `.ysh.min` |

### Nội dung đổi

| Nhịp | Xảy ra gì | Khi nào | Thời gian | Đường cong | Gọi bằng |
|---|---|---|---|---|---|
| **Số lăn** | Từng chữ số cuộn dọc tới số mới như đồng hồ công tơ. Chữ số không đổi thì đứng yên. | Tổng, số đếm, phần trăm thay đổi | 500ms | Êm | `roll(el, số)` |
| **Chữ thay** | Chữ cũ đẩy lên và mờ, chữ mới lên thay từ dưới. Nút không đổi bề rộng. | Nút đổi nghĩa: Xóa thành Bấm lần nữa | 380ms | Êm | `stk(a, b)` |
| **Hiện vào** | Phần mới rõ dần và dịch 6px vào chỗ. Phần cũ không động đậy. | Dòng mới, lời báo, kết quả, chữ số vừa gõ | 280ms đến 500ms | Êm | `.yin, .nw, .opn, .fade` |
| **Vạch dài ra** | Thanh hoặc đoạn màu co giãn tới tỉ lệ mới, các đoạn bên cạnh nhường chỗ. | Đổi sức chứa, tỉ lệ, tiến độ | 400ms đến 500ms | Êm | `.ymx i, .yar i, .xqb i` |
| **Đếm ô** | Hàng ô vuông nhỏ đổi màu lần lượt, ô vừa đổi nẩy nhẹ. | Đếm kiện, ngày, ký tự, thời gian còn lại | 300ms mỗi ô | Nảy | `sqs(n, f)` |
| **Khối chuyển chỗ** | Khối hàng đi từ chỗ cũ sang chỗ mới, đổi cỡ và màu trên đường đi. | So hai phương án, hoàn tác, đổi ngày | 550ms | Êm | `.ybk, .ygx` |
| **Kéo thả** | Khối nhấc lên khỏi nền, bóng viền chỉ chỗ sẽ đặt và bắt vào ô. Sai chỗ thì đỏ, thả ra thì trả về. | Kéo khối trên lịch dải hoặc mặt bằng | bắt ô 120ms đến 160ms, về chỗ 400ms | Êm | `.dg, .ygo` |
| **Lan vết cọ** | Từng ô nở từ 45% lên đủ cỡ, lan ra từ ô vừa chạm. | Quét chuột tô khu trên mặt bằng | 320ms, mỗi ô trễ dần | Êm | `.pp, --sd` |
| **Thay tại chỗ** | Chỉ phần đổi mới động: màu và bề rộng tự chuyển, chữ mới rõ dần, icon mới nẩy vào. Mọi thứ khác đứng yên, không dựng lại cả khối. | Trạng thái của một dòng, một ô, một nút thay đổi | 240ms chữ, 320ms icon | Êm | `live(h).html = ...` |
| **Co giãn chiều cao** | Khung cao thấp theo nội dung mới, phần bên dưới trôi theo thay vì nhảy. | Nội dung dài ngắn khác nhau thay chỗ cho nhau | 280ms | Êm | `ht(khung, đổi)` |
| **Đổi con số** | Mã cũ trượt ngang và tan, mã mới vào theo hướng vừa chọn, từng số nối nhau. | Đổi mã lỗi trong thư viện | ra 200ms, vào 650ms | Êm | `errP()` |

### Phản hồi

| Nhịp | Xảy ra gì | Khi nào | Thời gian | Đường cong | Gọi bằng |
|---|---|---|---|---|---|
| **Nút ba nhịp** | Chữ đổi thành loader ô vuông, rồi dấu tích tự vẽ, rồi mới đóng hoặc báo. Nút giữ nguyên bề rộng. | Lưu, gửi, duyệt | chạy 650ms, tích 480ms | Êm | `doB(nút, việc)` |
| **Giữ để chạy** | Màu đậm chảy từ trái sang phải theo thời gian giữ. Thả sớm thì rút về. | Nhấn giữ nút xóa hoặc nút duyệt | giữ 900ms, rút 400ms | Đều | `holdB(nút, việc)` |
| **Bấm hai lần** | Lần đầu chữ đổi thành Bấm lần nữa, nền đỏ cạn dần. Hết giờ thì nút trở lại như cũ. | Xóa việc nhỏ | chờ 3,2 giây | Đều | `tapB(nút, việc)` |
| **Toast vào và ra** | Trượt vào từ mép, xếp chồng lên cái trước, cái cũ lùi ra sau. Icon nẩy ra, dải ô vuông tắt dần theo thời gian còn lại. Rê vào thì chồng tách ra và giờ dừng. | Có việc vừa xong hoặc vừa lỗi | vào 500ms, ra 350ms | Êm | `toast()` |
| **Nút i mở hộp thông báo** | Hộp nâng lên giữa màn hình, mã status thật to tự diễn, dấu tích vẽ dần khi thành công. Đồng hồ của toast dừng khi hộp đang mở. | Bấm nút i tròn trên toast | mở 350ms, đóng 180ms | Êm | `toast(), nBox(T)` |
| **Lắc** | Rung ngang 9px, 8px, 5px, 3px rồi đứng. | Mã sai, bước bị lỗi | 420ms | Êm | `.er` |
| **Đóng dấu** | Dấu rơi từ trên xuống, bẹp ra khi chạm, nẩy lại rồi nét tích được vẽ. | Duyệt xong, từ chối xong | 550ms, nét 450ms | Êm | `.yok, .yst_` |
| **Đầu tàu** | Một ô vuông chạy từ bước vừa xong sang bước kế, kéo đường nối theo. Tới nơi, ô bước bẹp nhẹ rồi sáng lên. Bước cuối thì cả dãy nhún nối nhau. | Chuyển sang bước tiếp theo | chạy 420ms, nhún 500ms | Êm | `steps(), .run, .fin` |
| **Lưu tại chỗ** | Dấu tích hiện thay icon bút trong chốc lát rồi trả bút về. | Sửa một ô ngay trong hàng rồi Enter | 1,8 giây | Êm | `.yib.sv` |

### Chạy liên tục

| Nhịp | Xảy ra gì | Khi nào | Thời gian | Đường cong | Gọi bằng |
|---|---|---|---|---|---|
| **Loader ô vuông** | Ba nhân ba ô vuông sáng lần lượt: chạy vòng, quét ngang hoặc gợn sóng. | Đang chờ chưa biết bao lâu | 1,2 giây một vòng | Đều | `ld('spin' \| 'scan' \| 'wave')` |
| **Vệt sáng** | Một vệt sáng lướt ngang qua mọi khung xám cùng lúc. | Đang tải khi đã biết bố cục | 1,9 giây một lượt | Đều | `.sk` |
| **Nhịp thở** | Bước hiện tại tỏa một viền mờ rồi tan. Đường nối phía sau có vạch chạy chậm. | Có một bước đang diễn ra | viền 2,8 giây, vạch 1,3 giây | Chậm hai đầu | `ol.yst .cu` |
| **Icon báo sống** | Mỗi loại tin một cử chỉ: cảnh báo lắc chuông, mất kết nối chớp tắt, máy gật đầu, bảo trì vặn cờ lê, chỉ xem thì chớp mắt. | Dải báo đang hiện | 2 đến 5 giây một vòng, phần lớn là đứng yên | Chậm hai đầu | `.xbn[data-ic], .xlv` |
| **Con trỏ nháy** | Vạch đứng tắt rồi hiện trong ô đang chờ gõ. | Ô mã OTP đang chờ số | 1 giây | Đều | `.ob .c` |
| **Con số tự diễn** | Chữ số thật to tự kể đúng chuyện của nó: gãy đôi, cạn mực, bị cẩu lên, bị khoanh đỏ. Mỗi mã, mỗi trạng thái một cảnh, lặp chậm, không phụ thuộc vào chuột. | Trang lỗi toàn màn hình, trạng thái trống, chờ, lỗi trong một khung | 2,4 đến 24 giây một vòng | Chậm hai đầu | `erS(khung, mã), numS(khung, chữ, cảnh)` |

## 3. Theo component

### Màu (`mau`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Bấm một màu | Toast gọn báo đã chép mã màu | Toast vào và ra | vào 500ms, ra 350ms |

### Chữ (`chu`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Mở trang | Chữ đứng yên, không có chuyển động | Hiện vào | không |

### Icon (`icon`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Rê vào một icon | Nền ô rõ dần | Hiện vào | 150ms |
| Bấm một icon | Toast gọn báo đã chép tên | Toast vào và ra | vào 500ms, ra 350ms |

### Âm thanh (`am-thanh`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Bấm một tiếng | Icon phát đỏ lên rồi tắt dần theo tiếng | Đếm ô | 500ms |

### Thanh cuộn (`thanh-cuon`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Rê vào vùng cuộn | Thanh cuộn hiện lên rồi đậm hơn | Hiện vào | 200ms |
| Cuộn ngang | Bóng ở mép còn nội dung hiện ra, hết thì mờ đi | Hiện vào | 250ms |
| Bấm mốc bên cạnh | Danh sách cuộn êm tới mốc, vạch của mốc cao lên | Vạch dài ra | 300ms |

### Chuyển động (`chuyen-dong`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Bấm hoặc rê vào một nhịp | Mẫu chạy lại từ đầu | Hiện vào | theo nhịp |

### Thanh bên (`thanh-ben`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Bấm một mục | Nền đen loang ra từ điểm bấm, mục cũ mờ tại chỗ, icon nẩy | Loang | nở 340ms, mờ 160ms |
| Đổi vai trò | Các mục mới hạ vào chỗ nối nhau, cách 18ms | Hiện vào | 300ms |
| Bấm Thu gọn | Cột hẹp lại, chữ mờ, icon đứng yên, mũi tên xoay nửa vòng | Thu gọn khung | 360ms |
| Bấm tên kho | Hộp đổi kho nổi lên, chọn thử rồi bấm Đổi kho mới đóng | Hộp thoại nổi | mở 350ms, đóng 180ms |
| Bấm tên người dùng | Menu bung lên trên | Popup bung | mở 240ms, đóng 130ms |

### Đầu trang (`dau-trang`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đổi tab | Vạch chọn trượt ngang | Trượt ngang | 380ms |
| Mở menu trong đường dẫn dài | Popup bung ra từ dấu ba chấm | Popup bung | mở 240ms, đóng 130ms |

### Chọn kho (`chon-kho`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Bấm một kho | Viền thẻ đậm dần, nhãn Đang mở hiện vào | Thay tại chỗ | 300ms |
| Còn bản nháp mà đổi kho | Hộp hỏi lại nổi lên | Hộp thoại nổi | mở 350ms, đóng 180ms |
| Rê vào thẻ kho | Nền thẻ rõ dần | Hiện vào | 200ms |

### Bộ lọc (`bo-loc`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Mở một bộ lọc | Danh sách bung ra, rộng bằng nút, không lộ thanh cuộn | Popup bung | mở 240ms, đóng 130ms |
| Tích một mục | Dấu tích tự vẽ, số kết quả lăn | Số lăn | 500ms |
| Mở Bộ lọc gom | Hộp ba cột bung ra từ nút | Popup bung | mở 240ms, đóng 130ms |
| Đổi nhóm ở cột trái | Nền đen loang từ điểm bấm, cột giữa thay nội dung | Loang | nở 340ms, mờ 160ms |
| Chọn thêm điều kiện | Dòng mới hiện ở cột phải, số trên nút lăn | Hiện vào | 280ms đến 500ms |
| Bấm Xóa hết | Các dòng co lại rồi mất, số lăn về 0 | Mở gập | 280ms đến 350ms |

### Cây (`cay`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Mở một nhánh | Nhánh cao dần, mũi tên xoay | Mở gập | 280ms đến 350ms |
| Chọn một chỗ | Nền đen loang từ điểm bấm | Loang | nở 340ms, mờ 160ms |
| Tích nhánh cha | Dấu tích ở các mục con hiện nối nhau | Tích nối nhau | mỗi ô trễ 30ms |

### Ngăn kéo, sửa nhanh (`ngan-keo`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Mở ngăn kéo | Tấm trượt vào từ phải | Ngăn kéo vào | 340ms, điện thoại 300ms |
| Điền từng ô | Ô vuông đếm số ô đã điền sáng lên | Đếm ô | 300ms mỗi ô |
| Bấm Lưu | Loader, dấu tích, rồi ngăn đóng | Nút ba nhịp | chạy 650ms, tích 480ms |
| Mở hộp vừa nội dung | Hộp nổi giữa màn hình | Hộp thoại nổi | mở 350ms, đóng 180ms |
| Sửa tại chỗ rồi Enter | Dấu tích hiện thay icon bút | Lưu tại chỗ | 1,8 giây |

### Nút (`nut`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Rê vào | Nút nổi lên, gờ dày thêm | Nhích | 180ms |
| Nhấn xuống | Nút lún hết gờ | Lún | 50ms xuống, 180ms về |
| Bấm Lưu | Loader, dấu tích, trở lại chữ | Nút ba nhịp | chạy 650ms, tích 480ms |
| Giữ để xóa | Màu chảy từ trái sang phải | Giữ để chạy | giữ 900ms, rút 400ms |
| Bấm hai lần để xóa | Chữ thay, nền cạn dần | Bấm hai lần | chờ 3,2 giây |

### Checkbox (`checkbox`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Tích một ô | Nền phủ, nét tích được vẽ | Vẽ tích | nền 320ms, nét 280ms, trễ 80ms |
| Tích cả nhóm | Các ô hiện dấu tích nối nhau | Tích nối nhau | mỗi ô trễ 30ms |
| Chọn thẻ | Viền đậm dần, dấu tích tự vẽ | Vẽ tích | nền 320ms, nét 280ms, trễ 80ms |
| Tích ở hàng liền nhau | Nền hai hàng nối thành một mảng | Hiện vào | 300ms |

### Switch (`switch`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Bật hoặc tắt | Núm chạy sang bên và nẩy, nền đổi màu | Công tắc | 420ms |

### Ô nhập (`o-nhap`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đặt con trỏ vào ô | Ô đang chìm nổi sáng lên, viền đậm, icon nẩy | Icon nẩy | 200ms viền, 350ms icon |
| Bấm cộng hoặc trừ | Nút lún, số đổi | Lún | 50ms xuống, 180ms về |
| Nhập sai | Viền đỏ, dòng báo hiện bên dưới | Hiện vào | 280ms đến 500ms |

### Dropdown (`dropdown`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Mở danh sách | Hộp bung từ nút, các dòng hiện nối nhau, mũi tên xoay | Popup bung | mở 240ms, đóng 130ms |
| Rê từng dòng | Nền dòng rõ dần | Hiện vào | 150ms |
| Chọn nhiều | Dấu tích tự vẽ, số đã chọn đổi | Vẽ tích | nền 320ms, nét 280ms, trễ 80ms |
| Đóng | Hộp co lại và mờ | Popup bung | 130ms |

### Chọn ngày (`lich`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đổi tháng | Lưới ngày trượt vào từ phía sẽ tới | Chuyển trang con | 300ms |
| Bấm một ngày | Ô đen nở ra tại đúng ngày đó, cả lưới đứng yên | Loang | 300ms |
| Mở chọn năm | Bảng năm bung ra | Popup bung | 250ms |
| Chọn khoảng | Dải nền nối hai đầu rõ dần | Hiện vào | 200ms |
| Bấm nút lịch cạnh ô nhập | Hộp lịch nổi lên. Chọn thử bao nhiêu ngày cũng được, hộp vẫn mở | Hộp thoại nổi | mở 350ms, đóng 180ms |
| Bấm Xong | Hộp đóng, ngày mới rõ dần trong ô. Bấm Hủy thì giữ ngày cũ | Hộp thoại nổi | đóng 180ms |

### Mã OTP (`otp`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Gõ một số | Số nẩy lên vào ô, con trỏ sang ô kế | Hiện vào | 320ms |
| Đang chờ gõ | Con trỏ nháy | Con trỏ nháy | 1 giây |
| Mã sai | Cả dãy lắc rồi xóa | Lắc | 420ms |
| Mã đúng | Các ô gom lại, dấu xong hiện ra | Khối chuyển chỗ | 500ms |

### Thanh kéo (`thanh-keo`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Kéo tay nắm | Tay nắm phồng, ô vuông sáng theo | Đếm ô | 300ms mỗi ô |
| Nhấn giữ thanh tiến trình | Cả thanh nhấc lên 3px, bóng đậm hơn | Kéo thả | 350ms |
| Bấm chạy | Tay nắm tự đi theo ngày, số lăn | Số lăn | 500ms |

### Tải tệp và ảnh (`tai-tep`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Kéo tệp vào vùng thả | Viền và nền đổi màu, icon nhích lên | Icon nẩy | 350ms |
| Thả tệp | Dòng mới hiện vào, thanh tiến độ dài dần | Vạch dài ra | 400ms đến 500ms |
| Bỏ một tệp | Dòng gập lại, các dòng dưới dồn lên | Mở gập | 280ms đến 350ms |
| Bỏ một ảnh | Ảnh co lại rồi mất | Hiện vào | 150ms |

### Biểu mẫu (`bieu-mau`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Gửi khi còn lỗi | Các ô sai đỏ viền cùng lúc, con trỏ vào ô sai đầu tiên, cách sửa rõ dần dưới ô đó | Hiện vào | 200ms |
| Sửa đúng | Viền đỏ và lời nhắc mờ đi tại chỗ | Hiện vào | 200ms |
| Bấm Lưu | Loader, dấu tích, dòng Đã lưu | Nút ba nhịp | chạy 650ms, tích 480ms |

### Bảng nhập (`bang-nhap`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Thêm dòng | Dòng cao dần từ 0 | Mở gập | 280ms đến 350ms |
| Bỏ dòng | Dòng co về 0, có hoàn tác | Mở gập | 280ms đến 350ms |
| Đổi số lượng | Tổng lăn, dải tỉ lệ co giãn, ô vuông nẩy | Số lăn | 500ms |
| Shift chọn dải | Số thứ tự đổi thành ô tích | Tích nối nhau | mỗi ô trễ 30ms |

### Lý do (`ly-do`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Chọn một lý do | Nền đổi, dấu tích tự vẽ | Vẽ tích | nền 320ms, nét 280ms, trễ 80ms |
| Bấm câu gợi ý | Câu tự gõ vào ô, ô cao dần theo chữ | Hiện vào | theo độ dài câu |
| Gõ đủ mười ký tự | Mười ô vuông sáng dần rồi hiện Đủ rồi | Đếm ô | 300ms mỗi ô |

### Mật khẩu (`mat-khau`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đạt một điều kiện | Ô vuông của điều kiện đó sáng và nẩy | Đếm ô | 300ms mỗi ô |
| Hiện hoặc ẩn mật khẩu tạm | Mã và nút thay tại chỗ | Thay tại chỗ | 240ms chữ, 320ms icon |

### Bảng (`bang`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Bấm một hàng | Dấu tích tự vẽ, nền hàng đổi, hàng liền nhau nối thành mảng | Vẽ tích | nền 320ms, nét 280ms, trễ 80ms |
| Chọn từ một dòng | Thanh tìm trượt lên, thanh thao tác vào thay | Chữ thay | 400ms |
| Sắp xếp cột | Mũi tên xoay nửa vòng | Icon nẩy | 300ms |
| Bấm Xóa | Chữ thay, nền cạn dần | Bấm hai lần | chờ 3,2 giây |

### Phân trang (`phan-trang`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đổi trang | Số trang nẩy nhẹ khi bấm | Lún | 50ms xuống, 180ms về |
| Bấm dấu ba chấm | Ô gõ số hiện tại chỗ | Hiện vào | 280ms đến 500ms |
| Tải thêm | Dòng mới hiện nối nhau, ô vuông đếm đã xem dài ra | Hiện vào | 450ms |

### Tab và mục gập (`tab`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đổi phân đoạn hoặc tab | Miếng chọn trượt ngang theo bề rộng chữ | Trượt ngang | 380ms |
| Mở mục gập | Nội dung cao dần, icon xoay | Mở gập | 350ms |

### Nhãn và avatar (`nhan`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Gỡ một thẻ | Thẻ co lại rồi mất | Hiện vào | 140ms |
| Rê vào thẻ | Thẻ nổi lên 1px | Nhích | 180ms |

### Hồ sơ (`ho-so`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Mở thẻ | Thẻ bung từ avatar | Popup bung | mở 240ms, đóng 130ms |
| Vào Soạn mail | Trang con trượt vào từ phải, chiều cao thẻ đổi theo | Chuyển trang con | 320ms |
| Quay lại | Trượt về từ trái | Chuyển trang con | 320ms |
| Gửi | Loader, dấu tích, rồi báo | Nút ba nhịp | chạy 650ms, tích 480ms |

### Thẻ xem trước (`xem-truoc`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Gõ vào ô nhập | Phần tương ứng trong thẻ đổi tại chỗ, số lăn | Số lăn | 500ms |
| Đang lưu | Loader ô vuông chạy | Loader ô vuông | 1,2 giây một vòng |

### Biểu đồ (`bieu-do`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Rê vào điểm | Vạch dọc và nhãn đi theo chuột | Hiện vào | 150ms |
| Bấm chú thích | Đường được bật lại thì rõ dần | Hiện vào | 300ms |
| Rê vào một phần của vòng | Phần đó dày lên, phần khác mờ đi | Vạch dài ra | 300ms |
| Rê ô nhiệt | Ô phồng nhẹ | Icon nẩy | 300ms |

### Thẻ số liệu (`so-lieu`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Rê vào một ô số | Nền ô rõ dần | Hiện vào | 160ms |
| Mở cách tính | Phần giải thích cao dần | Mở gập | 280ms đến 350ms |

### Thanh định mức (`dinh-muc`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Nhận thêm một đợt | Đoạn màu dài ra, dòng của đợt mới hiện vào | Vạch dài ra | 400ms đến 500ms |
| Bấm Làm lại | Đoạn màu rút về, dòng thêm mất đi | Vạch dài ra | 400ms đến 500ms |

### Bảng thông tin (`thong-tin`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Bấm nút chép | Toast gọn báo đã chép | Toast vào và ra | vào 500ms, ra 350ms |

### Dòng thời gian (`dong-thoi-gian`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Lọc theo loại việc | Dòng không khớp gập lại, dòng khớp mở ra | Mở gập | 280ms đến 350ms |
| Rê sổ biến động | Nền dòng đi theo chuột, ô vuông tồn kho bật tắt | Đếm ô | 300ms mỗi ô |
| Kéo dọc vòng đời lô | Vạch của ngày cao lên, tên sự kiện hiện vào, số kiện lăn | Số lăn | 500ms |

### Các bước (`cac-buoc`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Sang bước kế | Ô vuông chạy dọc đường nối, tới nơi ô bước nẩy, dấu tích tự vẽ | Đầu tàu | chạy 420ms, nhún 500ms |
| Đang ở một bước | Viền thở, vạch trên đường nối chạy chậm | Nhịp thở | viền 2,8 giây, vạch 1,3 giây |
| Tới bước cuối | Cả dãy nhún lần lượt, cách 70ms | Đầu tàu | 500ms |
| Bước bị trả lại | Ô bước lắc rồi đỏ | Lắc | 420ms |
| Đổi phần điền | Biểu mẫu trượt theo hướng đi | Chuyển trang con | 320ms |

### Trước và sau (`truoc-sau`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Lấy lại bản cũ | Bản mới mờ đi, bản cũ rõ lên, vạch mức chạy về mức cũ | Vạch dài ra | 400ms |
| Bật tắt Chỉ phần thay đổi | Các hàng giữ nguyên mở ra hoặc gập lại | Mở gập | 280ms đến 350ms |
| Kéo vạch so | Mặt bằng lộ dần theo tay | Kéo thả | theo tay |

### Lịch dải (`lich-dai`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Kéo một thanh | Thanh nhấc lên và bắt theo ngày | Kéo thả | bắt ô 120ms đến 160ms, về chỗ 400ms |
| Thả vào chỗ đã có hàng | Thanh đỏ, trả về chỗ cũ | Kéo thả | bắt ô 120ms đến 160ms, về chỗ 400ms |
| Đổi số ngày xem | Các thanh co giãn cùng lúc | Khối chuyển chỗ | 400ms |

### Ma trận cặp (`ma-tran`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Bấm đổi mức | Icon cũ thay bằng icon mới và nẩy, nền ô chuyển màu, các ô khác đứng yên | Thay tại chỗ | 240ms chữ, 320ms icon |
| Rê vào ô | Ô phồng nhẹ 5% | Icon nẩy | 300ms |

### Hạn xử lý (`han-xu-ly`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Thời gian trôi | Ô vuông tắt dần, sát hạn thì đổi màu | Đếm ô | 300ms mỗi ô |

### Thẻ việc (`the-viec`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Nhận hoặc trả việc | Viền thẻ đậm dần, nút thay chữ tại chỗ | Thay tại chỗ | 240ms chữ, 320ms icon |
| Rê vào nút | Nút nổi lên | Nhích | 180ms |

### Toast (`toast`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Có tin mới | Toast trượt vào, tin cũ lùi ra sau | Toast vào và ra | vào 500ms, ra 350ms |
| Còn thời gian | Mười hai ô vuông ở góc phải đế tắt dần, không có chữ | Đếm ô | 300ms mỗi ô |
| Bấm nút i | Hộp thông báo mở ra, đồng hồ dừng | Nút i mở hộp thông báo | mở 350ms, đóng 180ms |
| Bấm icon thử lại | Icon đổi thành loader rồi thành dấu tích, toast đứng yên chỗ cũ | Toast vào và ra | vào 500ms, ra 350ms |
| Đang tải tệp | Ô vuông sáng dần, phần trăm cạnh tên đổi | Đếm ô | 300ms mỗi ô |
| Đang chạy, chưa biết bao giờ xong | Đốm sáng chạy dọc hàng ô vuông, lặp lại | Đếm ô | 1800ms một vòng |
| Vuốt hoặc bấm đóng | Toast trượt ra, các tin khác dồn lại | Toast vào và ra | vào 500ms, ra 350ms |

### Hộp thoại (`hop-thoai`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Mở | Hộp nâng lên, nền tối dần | Hộp thoại nổi | mở 350ms, đóng 180ms |
| Giữ để xóa | Màu chảy theo thời gian giữ | Giữ để chạy | giữ 900ms, rút 400ms |
| Bấm hai lần để xóa | Chữ thay, nền cạn dần | Bấm hai lần | chờ 3,2 giây |
| Đóng | Hộp hạ xuống và mờ | Hộp thoại nổi | 180ms |

### Loader (`loader`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đang chờ | Chín ô vuông sáng lần lượt | Loader ô vuông | 1,2 giây một vòng |
| Có phần trăm | Từng chấm vuông sáng theo tiến độ, số đổi | Đếm ô | 300ms mỗi ô |

### Skeleton (`skeleton`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đang tải | Vệt sáng lướt qua cả trang cùng nhịp | Vệt sáng | 1,9 giây một lượt |
| Tải xong | Nội dung thật hiện vào thay khung xám | Hiện vào | 500ms |

### Dải báo (`dai-bao`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đang hiện | Icon làm cử chỉ của loại tin đó, phần lớn thời gian đứng yên | Icon báo sống | 2 đến 5 giây một vòng, phần lớn là đứng yên |
| Bấm việc cần làm | Dải đổi sang xanh, dấu tích tự vẽ | Vẽ tích | 400ms |
| Đóng | Dải co lại, phần dưới dồn lên | Mở gập | 280ms đến 350ms |
| Nhiều tin cùng lúc | Các dải xếp chồng, bấm thì tách ra | Khối chuyển chỗ | 450ms |

### Trung tâm thông báo (`thong-bao`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đọc một tin | Nền tin và ô vuông đỏ mất dần | Hiện vào | 200ms |
| Đổi bộ lọc | Miếng chọn trượt ngang, tin không khớp gập lại | Mở gập | 280ms đến 350ms |
| Bấm Đọc hết | Mọi tin đổi nền cùng lúc, số trên tiêu đề mất | Thay tại chỗ | 240ms chữ, 320ms icon |

### Tác vụ nền (`tac-vu`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đang xuất tệp | Thanh tiến độ dài dần, phần trăm đổi số | Vạch dài ra | 200ms |
| Xong hoặc hủy | Nhãn và nút thay tại chỗ, dòng khác đứng yên | Thay tại chỗ | 240ms chữ, 320ms icon |

### Tình trạng dịch vụ (`dich-vu`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Bấm Kiểm lại | Loader ô vuông thay chữ trong nút | Loader ô vuông | 1,2 giây một vòng |
| Có kết quả | Dòng giờ kiểm hiện vào | Hiện vào | 280ms đến 500ms |
| Rê ô vuông của một ngày | Ô cao thêm 15% | Icon nẩy | 200ms |

### Trạng thái (`trong-loi`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đang hiện | Chữ lớn tự kể đúng tình trạng đó, lặp chậm | Con số tự diễn | 2,4 đến 24 giây một vòng |
| Bấm Thử lại | Loader, rồi báo kết quả | Nút ba nhịp | chạy 650ms, tích 480ms |

### Sơ đồ 3D (`so-do`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Kéo hoặc bấm xoay | Mặt bằng xoay êm rồi hãm lại, nền chấm trôi theo | Khối chuyển chỗ | khoảng 500ms |
| Bấm một khối | Khối nhấc lên, khối khác nhạt đi, nhãn hiện | Khối chuyển chỗ | khoảng 400ms |
| Kéo ngày | Khối mọc lên hoặc hạ xuống theo ngày có hàng | Khối chuyển chỗ | khoảng 400ms |

### Chat (`chat`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Gửi câu đầu | Nền chấm ở giữa mờ đi, còn hai bên | Hiện vào | 600ms |
| Có tin mới | Tin hạ vào chỗ | Hiện vào | 400ms |
| Máy đang nghĩ | Loader ô vuông kèm số giây | Loader ô vuông | 1,2 giây một vòng |
| Chọn phương án | Khối hiện nối nhau trên sơ đồ | Hiện vào | 280ms đến 500ms |

### Phân quyền (`phan-quyen`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Bấm ô quyền | Hai ô vuông sáng hoặc tắt và nẩy | Đếm ô | 350ms |
| Đổi cách xem | Miếng chọn trượt ngang | Trượt ngang | 380ms |

### Tìm nhanh (`tim-nhanh`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Bấm Ctrl K | Hộp nổi giữa màn hình | Hộp thoại nổi | mở 350ms, đóng 180ms |
| Gõ chữ | Danh sách thay tại chỗ, không chớp | Hiện vào | 280ms đến 500ms |

### Mặt bằng 2D (`mat-bang`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Tô khu | Từng ô nở ra theo vết cọ | Lan vết cọ | 320ms, mỗi ô trễ dần |
| Đổi cọ | Nền đen loang từ điểm bấm | Loang | nở 340ms, mờ 160ms |
| Kéo khối | Khối nhấc lên, bóng viền chỉ chỗ đặt | Kéo thả | bắt ô 120ms đến 160ms, về chỗ 400ms |
| Hoàn tác | Khối về chỗ cũ | Khối chuyển chỗ | 550ms |

### So sánh phương án (`so-sanh`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đổi phương án | Khối đi sang chỗ mới, số lăn | Khối chuyển chỗ | 550ms |
| Kéo ưu tiên | Điểm lăn, cột co giãn | Vạch dài ra | 450ms |
| Chọn phương án | Dấu tích tự vẽ | Vẽ tích | nền 320ms, nét 280ms, trễ 80ms |

### Phê duyệt (`phe-duyet`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Chọn Duyệt, Trả lại hoặc Từ chối | Phần bên dưới đổi, khung co giãn theo | Chuyển trang con | 300ms |
| Bấm câu gợi ý | Câu tự gõ vào ô lý do | Hiện vào | theo độ dài câu |
| Giữ nút Duyệt | Màu xanh chảy theo thời gian giữ | Giữ để chạy | giữ 900ms, rút 400ms |
| Xong | Con dấu rơi xuống khối hàng, khối đổi màu | Đóng dấu | 550ms, nét 450ms |

### Kiểm đếm (`kiem-dem`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Gõ một số | Số đếm chớp nhẹ sang số mới, phím lún | Thay tại chỗ | 240ms chữ, 320ms icon |
| Xác nhận một dòng | Số thứ tự thay bằng dấu tích, chuyển dòng kế | Thay tại chỗ | 240ms chữ, 320ms icon |
| Chọn ô trên mặt bằng | Dấu tích nẩy vào ô, lời báo đổi | Thay tại chỗ | 240ms chữ, 320ms icon |

### Khai báo bằng lời (`khai-bao`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đang đọc câu | Loader ô vuông | Loader ô vuông | 1,2 giây một vòng |
| Có kết quả | Cụm chữ được tô, biểu mẫu hiện ra | Hiện vào | 280ms đến 500ms |
| Rê vào ô | Cụm chữ nguồn đậm lên | Hiện vào | 160ms |

### Trang lỗi (`trang-loi`)

| Khi nào | Xảy ra gì | Nhịp | Thời gian |
|---|---|---|---|
| Đang hiện | Con số diễn cảnh riêng của mã lỗi, lặp chậm | Con số tự diễn | 2,4 đến 24 giây một vòng |
| Đổi mã | Mã cũ trượt đi, mã mới vào thay | Đổi con số | ra 200ms, vào 650ms |
| Tự thử lại | Số giây đếm lùi về 0 rồi đếm lại | Thay tại chỗ | mỗi giây |
| Bấm Thử lại | Loader, dấu tích, rồi báo kết quả | Nút ba nhịp | chạy 650ms, tích 480ms |

## 4. Cảnh trang lỗi

| Mã | Lời báo | Cảnh lặp lại |
|---|---|---|
| 400 | Yêu cầu bị thiếu dữ liệu | Số 0 cuối bị mất một góc. Mảnh đỏ trượt tới ướm thử, lệch, rồi lùi ra. |
| 401 | Phiên đăng nhập đã hết | Mực trong con số cạn dần từ trên xuống, chỉ còn nét viền, rồi đầy lại. |
| 403 | Bạn không có quyền vào đây | Thanh chắn đỏ hạ xuống ngang con số, nhấc lên một chút rồi lại hạ. |
| 404 | Không tìm thấy trang này | Con số mờ nhạt, kính lúp đi chậm qua từng số để tìm. |
| 405 | Không làm được thao tác này | Số 0 lấy đà đẩy số 5, bị ép bẹp rồi bật ngược về. Số 5 đứng yên. |
| 406 | Không mở được định dạng này | Số 6 lăn qua hết kiểu này đến kiểu khác mà vẫn chưa đúng kiểu. |
| 408 | Chờ quá lâu không thấy trả lời | Số 0 là mặt đồng hồ. Kim đỏ quay tới đâu, nét số nhạt đi tới đó. |
| 409 | Có người vừa sửa chỗ này | Hai bản của cùng một số trôi ngược chiều nhau, lúc chồng khít lúc lệch. |
| 410 | Trang này đã được gỡ | Con số bị rút đi từng dải ngang, chỉ còn vệt mờ, rồi các dải quay lại. |
| 413 | Tệp này quá lớn | Số 3 phồng to dần, ép hai số bên cạnh gầy lại, rồi xẹp về. |
| 415 | Chưa đọc được loại tệp này | Vệt quét đỏ đi qua, con số hóa thành mã vạch. Quét ngược lại thì trở về. |
| 422 | Còn chỗ chưa hợp lệ | Bút đỏ khoanh tròn số 2 cuối như người chấm bài, rồi nét khoanh mờ đi. |
| 429 | Bạn gửi hơi nhanh | Nhiều bản của con số xếp hàng phía sau, mỗi nhịp chỉ một bản được vào. |
| 500 | Máy chủ đang gặp lỗi | Con số gãy làm đôi theo đường chéo, nửa trên trượt ra để lộ lõi đỏ, rồi khớp lại. |
| 501 | Tính năng này chưa có | Con số còn là bản vẽ nét đứt. Số 5 vừa được đặt vào thì lại nhấc ra. |
| 502 | Hai máy chủ chưa nói chuyện được | Con số tách đôi ngay giữa số 0. Một chấm đỏ mang tin chạy qua chạy lại trong khe, chưa bên nào nhận, rồi hai nửa khép lại. |
| 503 | Kho đang bảo trì | Số 0 được cẩu lên khỏi hàng, đung đưa trên dây rồi hạ về chỗ cũ. |
| 504 | Máy chủ kho trả lời quá chậm | Con số đầy dần từ trái sang như thanh tải, càng về cuối càng chậm, không bao giờ đầy. |
| Offline | Bạn vẫn xem được số liệu lúc 16:04 | Từng chữ nhạt dần từ cuối về đầu, chữ O đỏ lên, rồi tất cả sáng lại. |

## 5. Cảnh trạng thái

| Trạng thái | Khi nào dùng | Cảnh lặp lại |
|---|---|---|
| Chưa có gì | Lần đầu dùng. Nói sẽ có gì ở đây và cho nút tạo. | Số 0 vẽ nét đứt chạy chậm, dấu cộng đỏ ở giữa xoay từng góc một để mời thêm. |
| Lọc không ra | Bộ lọc loại hết. Nhắc lại đang lọc gì. | Con số đi qua vạch lọc đỏ, qua khỏi vạch thì chỉ còn nét viền. |
| Tìm không thấy | Gõ từ khóa mà không có gì. Gợi ý cách gõ khác. | Từ khóa mờ nhạt, kính lúp đi chậm qua từng chữ để tìm. |
| Tải lỗi | Nói nguyên nhân dễ hiểu, trấn an và cho thử lại. | Mực đổ tới gần cuối thì khựng lại, rung vài nhịp rồi tụt về đầu. |
| Thiếu quyền | Không nêu số liệu bị ẩn. Chỉ người cần liên hệ. | Ba dấu chấm che số liệu lần lượt khép lại như mắt nhắm, gạch đỏ kéo ngang qua. |
| Mất kết nối | Vẫn cho xem bản đã lưu, khóa việc ghi. | Giờ lưu cuối cùng đứng yên, từng số nhạt dần từ phải sang, dấu hai chấm đỏ nhấp nháy. |
| Đang tải lần đầu | Lần mở đầu tiên, chưa có khung để vẽ skeleton. | Tên hệ thống được rót đầy từ dưới lên, mặt mực gợn sóng. |
| Đang đồng bộ | Hai nơi đang trao đổi. Người dùng vẫn làm việc được. | Con số bị cắt ngang, nửa trên và nửa dưới trượt lại cho khớp nhau. |
| Máy đang xếp phương án | Việc chạy lâu, kết quả sẽ hiện tại chỗ. | Ba con số nhảy qua đầu nhau để đổi chỗ, thử hết thứ tự này tới thứ tự khác. |
| Chờ duyệt | Đã gửi đi, đang đợi người khác. | Thời gian còn lại vơi dần như mực rút, vạch đỏ chỉ mức đang còn. |
| Đã làm hết | Trống là tin tốt, không cần nút. | Dấu tích xanh tự vẽ bên cạnh số 0, số 0 nhún một cái. |
| Đang bảo trì | Tắt có hẹn trước. Nói giờ mở lại. | Số 0 cuối được cẩu lên, đung đưa trên dây rồi hạ về chỗ cũ. |
| Phiên sắp hết | Đếm ngược khi còn dưới 5 phút. | Kim đỏ quay trên số 0, đi tới đâu nét số nhạt đi tới đó. |
| Kho đầy | Không còn chỗ. Chỉ cách giải phóng ô. | Dấu phần trăm đỏ cố chen vào, dãy số bị ép lại rồi đẩy nó bật ra. |
| Đã gửi | Xong một việc dài, nói bước kế tiếp. | Số lô được gửi đi từng dải về bên phải, rồi bản mới vào từ bên trái. |
