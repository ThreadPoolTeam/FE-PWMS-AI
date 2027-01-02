# Âm thanh nghe được trên loa laptop

- **Người làm:** SonNPXSE183201
- **Chức năng:** shared
- **PR:** chưa mở, nhánh `fix/sound-volume`

## Đã làm

- Âm lượng chung tăng từ 0,8 lên 1,8. Hai tiếng nhỏ nhất là mở form và gõ phím tăng thêm.
- Đo bằng `OfflineAudioContext`: từng tiếng và mọi cặp tiếng phát cùng lúc đều dưới 1 nên không vỡ tiếng.

## Đã chốt

- Giữ nguyên giai điệu và cao độ. Nếu loa laptop vẫn khó nghe thì mới nâng cao độ, và phải hỏi Camellya.

## Còn lại

- Nghe thử trên loa laptop ở mức âm lượng Windows khoảng 50%.
