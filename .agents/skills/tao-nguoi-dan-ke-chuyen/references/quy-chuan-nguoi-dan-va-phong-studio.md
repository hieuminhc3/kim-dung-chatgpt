# Quy chuẩn Thiết kế Nhân vật Người Dẫn & Phòng Studio (`tao-nguoi-dan-ke-chuyen`)

Tài liệu tham chiếu nhanh về phối màu tương phản, tọa độ lắp ghép và cấu trúc lớp dành cho Remotion (`1920×1080 @ 30 fps`).

---

## 1. Bảng phối màu gợi ý (Người dẫn vs. Tường phòng)

Nguyên tắc cốt lõi: **Tường phòng giữ độ bão hòa thấp (`S ≤ 16%`) và tông lạnh/trầm**; **Áo nhân vật dùng màu ấm hoặc tương phản rõ (`|ΔL| ≥ 12%`, đối lập nhiệt độ màu)** để khuôn mặt và phần thân trên luôn là tâm điểm thị giác.

| Phong cách | Áo gile / Áo ngoài (`robe` / `robeShadow`) | Cổ sơ mi (`lapel`) | Tường phòng (`wallTop` → `wallMid`) | Viền cốc đồng bộ (`mugBandColor`) |
| --- | --- | --- | --- | --- |
| **Kim Dung Đỏ Đất (Mặc định)** | `#A84638` / `#843227` *(viền cổ `#6D2820`)* | `#EEE6D1` | `#586375` → `#657183` *(lam xám)* | `#A84638` |
| **Học giả Xanh Rêu Ấm** | `#4E6E58` / `#395442` *(viền cổ `#2D4234`)* | `#EEE6D1` | `#66626E` → `#736E7A` *(tím xám nhẹ)* | `#4E6E58` |
| **Kể chuyện Vàng Hổ Phách** | `#C0883C` / `#9A6A28` *(viền cổ `#7A511D`)* | `#EEE6D1` | `#4D5B6E` → `#5A6A80` *(xanh chàm trầm)* | `#C0883C` |
| **Hiện đại IT Cổ điển** | `#8BB0CC` / `#6C90AE` *(sơ mi + dây thẻ, `storytellerVest: false`)* | `#A6C5DC` | `#5C544E` → `#696058` *(xám nâu ấm)* | `#5C82A0` |

---

## 2. Thứ tự xếp lớp trong Remotion (`<HostStudio />`)

Toàn bộ các lớp phòng đều có kích thước đồng bộ **`1920×1080 px`**, xếp chồng trực tiếp tại `(0, 0)`:

| Thứ tự `Z` | Tệp tài nguyên | Vai trò | Ghi chú diễn hoạt |
| --- | --- | --- | --- |
| `Z = 0` | `layers/00_sky_backdrop.png` | Tường studio & lam chân tường | Cố định (`0.0×`) |
| `Z = 1` | `layers/02_midground_arch.png` | Kệ sách, bảng ghim, đồng hồ, quạt xếp, cửa sổ đêm, tranh núi | Cố định hoặc parallax cực nhẹ (`0.1×`) |
| `Z = 2` | *(Slot đồ họa Remotion)* | Biểu đồ, bìa sách, thẻ 4 quy luật | Đặt trong vùng trống `X = 680..1240, Y = 248..753` (khi host lệch trái `X ≈ 430`) |
| `Z = 3` | `<CharacterRig slug="nguoi-dan-it" />` | Nhân vật Người Dẫn (`512×640`) | Ngồi giữa `X = 960, Y_stand = 852, scale = 1.08` (hoặc lệch trái `X = 430` khi nhường tường cho infographic) |
| `Z = 4` | `layers/04_fg_frame_or_desk.png` | Mặt bàn gỗ (`Y_desk = 753`) + đèn, cốc trà, đồng hồ cát, laptop, sách | Tách nền trong suốt hoàn chỉnh để che gọn phần đáy thân nhân vật |
| `Z = 5` | `layers/05_fx_lighting.png` | Nón sáng đèn bàn ấm & 2 làn hơi nước miệng cốc | Có thể tách/animation dao động nhẹ `opacity` hoặc `translateY` cho hơi nước |

---

## 3. Danh mục đạo cụ tùy chọn (`studioProps` trong `.room.spec.json`)

- **`centerWallProp`** *(vật treo tường chính giữa `X = 960, Y = 88..246`)*:
  - `"folding_fan"` *(mặc định)*: Quạt xếp giấy cổ trang vẽ núi thủy mặc + mặt trời đỏ trầm.
  - `"wuxia_sword"`: Kiếm cổ trang đặt ngang trên 2 giá gỗ, kèm tua đỏ.
  - `"none"`: Để trống tường trên (phù hợp khi cần treo tiêu đề chương lớn ở giữa).
- **`deskAccentProp`** *(vật trang trí trên bàn cạnh cốc trà, `X = 566..644`)*:
  - `"hourglass"` *(mặc định)*: Đồng hồ cát gỗ – đồng cổ điển đang chảy cát vàng.
  - `"rubber_duck"`: Vịt cao su vàng lì kiểu lập trình viên IT.
  - `"mini_plant"`: Chậu sen đá nhỏ ấm cúng.
  - `"none"`: Để trống mặt bàn cạnh cốc.
