# Bảng quy tắc tạo ảnh nền bối cảnh (Đặc tả kỹ thuật chuẩn hóa sản xuất)

Tài liệu này tổng hợp thông số đo đạc pixel trực tiếp từ 48 khung hình bối cảnh của video gốc [`kim-dung-2200-nam-tg8akwUwxX0.mp4`](file:///d:/video-2d/kim-dung/tham-chieu-kim-dung/kim-dung-2200-nam-tg8akwUwxX0.mp4) (`1280×720 px`, `30 fps`, hệ màu `BT.709`), đối chiếu với bộ 29 ảnh mẫu trong [`boi-canh/`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh), quy đổi chuẩn xác sang khung sản xuất **`1920×1080 px` (`×1.5`)** và đồng bộ tuyệt đối với chuẩn nhân vật nửa thân không tay [`quy-tac-ve-nhan-vat.md`](file:///d:/video-2d/kim-dung/hinh-anh/quy-tac-ve-nhan-vat.md) (`Artboard 512×640 px`).

---

## 6 Quy tắc Bất Biến (Hard Constraints)

1. **Chừa "Sân khấu phẳng" ở `32%–40%` đáy khung hình:** Vì nhân vật chibi kết thúc ngang hông (không vẽ chân), mọi bối cảnh hoạt cảnh bắt buộc đặt đường chân trời / chân tường tại **`Y = 60%–68% H` (`648–735 px @ 1080p`)**, dành phần dưới làm mặt đất/sàn phẳng ít chi tiết (`ΔL nội tại ≤ 12%`) để đặt đáy nhân vật tại **`Y_stand = 85%–91% H` (`918–982 px @ 1080p`)**.
2. **Viền nền mảnh và nhạt hơn viền nhân vật:** Viền bao ngoài nhân vật là `6.0 px @ 1080p` (`#3E1D10`). Mọi nét viền bối cảnh bắt buộc **`≤ 4.5 px @ 1080p` (`≤ 75%` nét nhân vật)**: khối tiền cảnh `3.8–4.5 px`, kiến trúc/cây trung cảnh `2.7–3.3 px`, vân gạch/lát sân/gợn đất `1.5–2.2 px` (dùng màu cùng tông tối hơn `ΔL = -10% đến -18%`, cấm viền đen), viễn cảnh `0–2.0 px`.
3. **Mảng màu lì + Đổ bóng cứng tối đa 1 cấp (`1-Step Cel Shading`):** Núi đá, kiến trúc, thân cây, nội thất dùng mảng màu phẳng mịn (`độ nhiễu độ sáng stdL ≤ 0.9%`) kèm tối đa **1 mảng bóng cứng giảm sáng `ΔL = -10% đến -18%`**. Chỉ dùng chuyển sắc mềm (`Gradient`) cho 4 hạng mục: bầu trời, chùm sáng đèn/lửa/nắng, sương mù và tối góc giấy (`Vignette`).
4. **Phân tách chiều sâu bằng độ sáng `L` & độ bão hòa `S` (Không dùng Blur ống kính):** Càng lùi xa về hậu cảnh, độ bão hòa giảm dần về **`S ≤ 15%`** và độ sáng kéo gần màu chân trời (**mỗi lớp chiều sâu cách nhau `ΔL = 10%–14%`**). Tuyệt đối không dùng `Gaussian Blur` làm nhòe hậu cảnh cổ trang.
5. **Khóa giới hạn Trắng – Đen để bảo toàn tương phản cho nhân vật & VFX:** Mảng sáng nhất của nền (tuyết nắng, mây sáng, giấy kem) không vượt quá **`L = 93%` (`#FBF1DF`)** — cấm dùng `#FFFFFF`; mảng tối nhất của nền đêm/studio không thấp hơn **`L = 12%` (`#0F1733` / `#1E1B22`)** — cấm phủ đen `#000000` đặc.
6. **Tách tối thiểu 4–5 lớp PNG độc lập (`Parallax Ready`):** Tách riêng bầu trời (`0.0×`), viễn cảnh (`0.2×`), trung cảnh (`0.55×`), mặt đất đứng diễn (`1.0×`), tiền cảnh khung vòm / mặt bàn che thân (`1.25×`) và lớp hạt khí quyển (`tuyết, lửa, khói, hơi nước`) để lia máy và đổi thời điểm Ngày – Hoàng hôn – Đêm trên cùng một bộ vẽ.

---

## 1. Khung Xuất Chuẩn, Dư Biên Camera (Overscan) & Khớp Tọa Độ Nhân Vật

### 1.1. Kích thước khung xuất theo chuyển động máy quay

| Kiểu khung cảnh | Chuyển động Camera trong Remotion | Khung gốc `@ 720p` | Khung sản xuất `@ 1080p` (`×1.5`) | Biên an toàn (`Safe Margin`) @ `1080p` | Định dạng xuất |
| --- | --- | --- | --- | --- | --- |
| **1A. Cảnh tĩnh / Cắt thẳng** *(Phòng người dẫn, Nội thất tĩnh, Studio tối)* | Cố định `(0, 0)` hoặc rung nhẹ `±8 px` khi va chạm | `1280 × 720 px` | **`1920 × 1080 px`** | Cách mép `96 × 64 px` cho nhãn chữ & thẻ tên | PNG 24-bit (lớp đáy) + PNG 32-bit RGBA (các lớp tách) |
| **1B. Hoạt cảnh có Lia / Zoom nhẹ & Parallax** *(Ngoại cảnh, Chiến trường, Bản đồ vùng)* | `scale: 1.00 → 1.12` hoặc `panX: ±120 → ±240 px` | `1440 × 810 px` (`+12.5%`) đến `1600 × 900 px` (`+25%`) | **`2160 × 1215 px`** *(chuẩn `+12.5%`)* hoặc **`2400 × 1350 px`** *(lia rộng `+25%`)* | Vùng diễn chính giữ trong khung trung tâm `1920 × 1080 px` | Bộ 4–5 lớp PNG 32-bit đồng kích thước |
| **1C. Cuộn Trục Thời Gian dài** *(Lia ngang vượt thế kỷ, ví dụ `04:50`, `26:00`)* | Trượt ngang liên tục `translateX` dọc trục năm | Cao `720 px` × Rộng `2560–6400 px` | **Cao `1080 px` × Rộng `3840–9600 px`** *(ghép từ tile giấy lặp ngang liền mạch `1920 × 1080 px`)* | Trục ngang khóa cứng tại **`Y = 736 px`** suốt chiều dài cuộn | Nền giấy tile PNG + Trục & núi SVG/PNG |

### 1.2. Công thức đặt nhân vật `512×640` lên ảnh nền `1920×1080`

Theo [`custom-part-template.svg`](file:///d:/video-2d/kim-dung/.agents/skills/tao-nhan-vat-2d/resources/custom-part-template.svg) của bộ nhân vật chuẩn:
- Trên Artboard `512 × 640 px` (`@ 1080p`, `scale = 1.0`): Đỉnh đầu nhân vật nằm quanh `y = 188 px`, đáy vạt áo cong tại **`y_hem = 564 px`** (chiều cao hiển thị `≈ 376–430 px`), tâm bóng đổ elip dưới đất tại **`(256, 575)`**.
- Khi ghép lên khung nền **`1920 × 1080 px`**:
  - Đặt tâm đáy nhân vật tại **`Y_stand = 918 – 982 px`** (`85% – 91% H`) đối với nhân vật chính hàng tiền cảnh (`scale = 0.95 – 1.05`). Tương ứng tọa độ `top` của khung `512×640` là **`top = Y_stand - 564 = 354 – 418 px`**.
  - Khi đó: **65%–75% dưới của nhân vật** (thân áo và cằm) nằm gọn trên mảng sáng/phẳng của mặt đất sân khấu (`Y = 680 → 1080 px`), còn **25%–35% trên (hộp sọ, mắt, lông mày)** nhô lên giao thoa với vùng chân trời trung cảnh (`Y = 500 → 680 px`), giúp biểu cảm đọc rõ ngay cả khi thu nhỏ khung hình còn `50%`.
  - Với cảnh đối thoại/giao đấu 2 người: Nhân vật trái đặt tâm tại **`X_left = 520 – 680 px`** (`27%–35% W`, hướng gốc sang phải), nhân vật phải đặt tâm tại **`X_right = 1240 – 1400 px`** (`65%–73% W`, lật ngang `scaleX(-1)` hướng sang trái), chừa khoảng trống trung tâm rộng **`560 – 720 px`** (`30%–38% W`) cho đạo cụ giao nhau, tia chưởng lực hoặc vật thể trung cảnh.

---

## 2. Quy Tắc Bố Cục "Sân Khấu Phẳng" & Cấu Trúc Tách 5 Lớp Chiều Sâu

### 2.1. Tọa độ phân vùng dọc chuẩn của bối cảnh hoạt cảnh

| Phân vùng dọc (Từ trên xuống) | Tỉ lệ `%` chiều cao khung | Tọa độ `Y` @ `720p` (`H = 720`) | Tọa độ `Y` @ `1080p` (`H = 1080`) | Chức năng thị giác & Mật độ chi tiết |
| --- | --- | --- | --- | --- |
| **Vùng 1 — Bầu trời / Trần & Dải nhãn góc** | `0% – 25% H` | `0 → 180 px` | **`0 → 270 px`** | Mảng thoáng cho trời, mây thưa, mái hiên hoặc xà nhà. Góc trên–trái (`X = 48..520, Y = 42..145 @ 1080p`) giữ sạch để đặt thẻ địa danh / năm khi cần. |
| **Vùng 2 — Viễn cảnh & Trung cảnh định danh** | `15% – 64% H` | `108 → 460 px` | **`162 → 690 px`** | Đặt dãy núi, biển mây, tường thành, cổng chùa, lều trại, bia đá, cửa sổ để khán giả nhận biết địa điểm trong `1.5 giây` đầu. |
| **Đường Chân Trời / Chân Tường (`Y_horizon`)** | **`60% – 68% H`** *(dải mở rộng `55%–75%`)* | `432 – 490 px` *(thực đo trung vị `455 px`)* | **`648 – 735 px`** *(trung vị **`682 px`**)* | Ranh giới tách phần dựng đứng (tường/núi/cây) và mặt phẳng ngang (đất/sàn/sân). Vẽ bằng nét Cấp 1–2 hơi lượn tự nhiên hoặc bậc thềm phẳng. |
| **Vùng 3 — Mặt phẳng Sân khấu Đứng diễn (`Stage Floor`)** | **`64% – 93% H`** *(chiếm `32%–40%` đáy)* | `460 → 670 px` | **`690 → 1005 px`** | **Vùng cấm chi tiết rối:** Mảng màu phẳng êm (`stdL < 1%`), chỉ điểm xuyết `5–10` vệt gợn đất ngang, sỏi dẹt hoặc khe lát đá mờ để định vị mặt đất. |
| **Vùng 4 — Gờ Tiền cảnh khóa đáy (`Rim Strip` - tùy chọn)** | `92% – 100% H` | `662 → 720 px` | **`994 → 1080 px`** *(cao `60–86 px`)* | Dải cỏ thấp, mép bậc đá hoặc dải đất sẫm (`ΔL = -10% đến -15%`) chạy sát mép dưới khung giúp tạo độ dày mặt cắt sân khấu mà không chạm đáy nhân vật (`≤ 982 px`). |

### 2.2. Cấu trúc tách 5 lớp Parallax & Quy luật Phối cảnh Khí quyển

Thực đo trên cảnh rừng 3 lớp cây ([`07-duong-rung-xanh-3-lop.png`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/07-duong-rung-xanh-3-lop.png)) cho thấy thân cây lùi xa tăng sáng đều đặn từ `L = 39.6%` (`#5E7357` tiền cảnh) → `L = 54.1%` (`#9E8D76` trung cảnh, `ΔL = +14.5%`) → `L = 64.9%` (`#C3B088` hậu cảnh, `ΔL = +10.8%`). Quy chuẩn hóa thành 5 mặt phẳng tách file như sau:

| Thứ tự `Z` | Tên tệp chuẩn xuất lẻ | Hệ số trượt `Parallax` | Độ bão hòa `S%` cho phép | Độ sáng `L%` & Tương phản nội bộ | Quy tắc thiết kế |
| --- | --- | --- | --- | --- | --- |
| **`Z = 0`** | `00_sky_backdrop.png` | **`0.00×`** *(cố định)* | `5% – 55%` *(tùy thời điểm)* | Ban ngày `L = 78%–88%` · Đêm `L = 13%–23%` | Gradient dọc 2 điểm màu mượt; không viền. |
| **`Z = 1`** | `01_far_vista.png` | **`0.15× – 0.25×`** | **`4% – 18%`** *(khử bão hòa mạnh)* | Cách nền trời chỉ **`|ΔL| = 8% – 18%`** | Dãy núi xa, biển mây tầng thấp, bóng kinh thành mờ sương. Khối lớn giản lược, không vẽ chi tiết nhỏ dưới `24 px @ 1080p`. |
| **`Z = 2`** | `02_midground_arch.png` | **`0.50× – 0.65×`** | **`15% – 45%`** | `L = 35% – 70%`; bóng khối `ΔL = -12% đến -18%` | Kiến trúc chính, hàng cây, vách đá, tường thành. Giữ trung tâm thông thoáng tại cao độ mặt nhân vật. |
| **`Z = 3`** | `03_stage_floor.png` | **`1.00×`** *(khóa cùng nhân vật)* | **`15% – 38%`** *(ấm trung tính)* | Ban ngày `L = 60% – 88%` · Đêm/Tối `L = 27% – 55%` | Lệch sáng tối thiểu **`|ΔL| ≥ 18%`** so với áo nhân vật chính. Đặt ngay dưới lớp `00_ground_shadow.png` của nhân vật. |
| *(Diễn hoạt)* | *(Cụm Nhân vật + Đạo cụ + VFX)* | **`1.00×`** | `S` cao hơn nền `10%–25%` | Viền đậm `6.0 px @ 1080p` `#3E1D10` | Nổi bật hoàn toàn khỏi `02_midground` và `03_stage_floor`. |
| **`Z = 4`** | `04_fg_frame_or_desk.png` | **`1.18× – 1.35×`** *(hoặc `1.00×` nếu là bàn)* | `15% – 40%` | Tối hơn trung cảnh **`ΔL = -10% đến -15%`** | Cành thông/bụi trúc rìa trái–phải (`rộng ≤ 15% W` mỗi bên, cấm che vùng `X = 280..1640 px`) hoặc mặt bàn che ngang hông nhân vật. |
| **`Z = 5`** | `05_fx_atmosphere.png` *(hoặc Particle)* | **`1.20× – 1.50×`** | Tùy hiệu ứng | Tuyết/Sương `Screen` · Khói `Multiply/Normal` | Tuyết rơi, lá trúc bay, sương là là, tro lửa, nón sáng đèn bàn. |

---

## 3. Phân Cấp Độ Dày Nét Vẽ & Quy Chuẩn Tô Bóng Nền

### 3.1. Bảng 4 cấp độ dày nét của bối cảnh (So chiếu với viền nhân vật `6.0 px @ 1080p`)

Mọi nét vẽ bối cảnh dùng đầu cọ tròn liền mạch (`stroke-linecap: round`, `stroke-linejoin: round`), **không dùng cọ sần phấn hay cọ rách hạt**:

| Cấp nét nền | Vùng áp dụng trong bối cảnh | Độ dày thực đo `@ 720p` | Độ dày chuẩn `@ 1080p` (`×1.5`) | Tỉ lệ so với viền nhân vật (`6.0 px`) | Mã màu nét chuẩn (`HEX`) |
| --- | --- | --- | --- | --- | --- |
| **Cấp Nền 1 — Viền bao khối chính** | Mép mặt bàn người dẫn, gờ đá tiền cảnh nơi nhân vật đứng, đường chân trời gần, cột tiền cảnh | **`2.5 – 3.0 px`** | **`3.8 – 4.5 px`** | `63% – 75%` | Cổ trang: Nâu đen trầm **`#24170B` – `#372A20`**<br>Hiện đại: Đen nâu **`#130905` – `#1E1410`** |
| **Cấp Nền 2 — Viền kiến trúc & Trung cảnh** | Mái ngói, tường thành, cổng vòm, thân cây trung cảnh, lều trại, viền cuộn mây cách điệu | **`1.8 – 2.2 px`** | **`2.7 – 3.3 px`** | `45% – 55%` | Nâu xám ấm **`#423025` – `#5A4A3F`** *(hoặc màu mảng gốc giảm sáng `ΔL = -30%`)* |
| **Cấp Nền 3 — Vân vật liệu & Mặt đất** | Mạch gạch tường thành, khe lát đá sân chùa, thớ gỗ bàn/sàn, vệt gợn đất, bụi cỏ chữ `w`/`m`, vết nứt tường | **`1.0 – 1.5 px`** *(mạch sàn `2.0 px` màu nhạt)* | **`1.5 – 2.2 px`** *(mạch sàn `3.0 px` màu nhạt)* | `25% – 38%` | **Cấm viền đen!** Dùng màu cùng tông tối hơn mảng nền **`ΔL = -10% đến -18%`** *(ví dụ gạch `#A69884` → mạch `#786A56`; sân `#F5E4CB` → mạch `#D6C5AA`)* |
| **Cấp Nền 4 — Viễn cảnh & Thủy mặc** | Dãy núi xa mờ sương, đồi cỏ hậu cảnh, núi chìm trên nền giấy Timeline, tia nắng xiên | **`0 px`** *(không viền)* hoặc **`1.0 – 1.3 px`** | **`0 px`** hoặc **`1.5 – 2.0 px`** | `0% – 33%` | Nếu có viền (đỉnh núi tuyết xa): Xám nâu nhạt **`#8C8275` – `#A2A09C`** (`Opacity 55%–75%`) |

### 3.2. Quy tắc Đổ bóng 1 cấp (`1-Step Cel Shading`) vs Chuyển sắc (`Gradient`)
- **Đổ bóng cứng 1 cấp (`Hard-Edge 1-Step Shadow`):**
  - Áp dụng cho **100% vật thể rắn**: sườn núi khuất sáng, vách đá gãy khúc, tán thông xếp lớp, thân cột gỗ, gầm mái hiên, bậc tam cấp, tường gạch, bàn ghế.
  - Công thức màu bóng: Lấy màu mảng sáng gốc (`Base`), **giảm độ sáng `ΔL = -10% đến -18%`** và dịch nhẹ sắc độ:
    - Cảnh nắng ban ngày / sa mạc: bóng dịch nhẹ sang nâu ấm hoặc xanh lam xám lạnh (`ví dụ tuyết sáng #FBF1DF → bóng tuyết #B0B5B7, ΔL = -22.5%`; `tán thông #7D8E7F → bóng dưới #3C4C3D`).
    - Cảnh hoàng hôn / lửa cháy: bóng dịch sang nâu đỏ tím (`ví dụ đá cam #FC7A39 → bóng vách đá #8C381F, ΔL = -27%`).
- **4 vùng duy nhất được dùng Gradient mượt:**
  1. **Bầu trời (`Sky`):** Linear gradient dọc từ đỉnh trời xuống `Y_horizon` (`ΔL = +6% đến +15%`).
  2. **Nguồn sáng cục bộ (`Practical Light Glow`):** Radial / Conical gradient từ đèn bàn, đèn lồng, đuốc, bếp lửa, lò rèn (`Opacity 20%–45%`, chế độ `Screen` hoặc `Add`).
  3. **Sương mù / Khói tầng thấp (`Mist Band`):** Linear gradient trắng ngà `#F2E9D8` (`Opacity 0% → 45%`) xóa chân núi xa hoặc đáy vách vực.
  4. **Tối góc nền giấy (`Parchment Vignette`):** Radial gradient từ tâm ra 4 góc giảm sáng `ΔL = -14% đến -15%`.

---

## 4. Đặc Tả Kỹ Thuật & Bảng Mã Màu Thực Đo Cho 5 Nhóm Bối Cảnh Chuẩn

### 4.1. Nhóm A — Ngoại cảnh Hoạt cảnh Cổ trang (`Outdoor Staging`)

| Tiểu cảnh & Ảnh mẫu đối chiếu | Tỉ lệ bố cục đặc trưng (`@ 1080p`) | Bảng màu thực đo chuẩn (`HEX` & `S% / L%`) | Quy tắc chi tiết tạo hình |
| --- | --- | --- | --- |
| **A1. Núi tuyết & Vách đá biển mây**<br>[`01-chan-nui-tuyet`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/01-chan-nui-tuyet-ban-ngay.png) · [`04-vach-nui-tuyet`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/04-vach-nui-tuyet-bien-may.png) · [`05-vach-da-suong`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/05-vach-da-suong-may-tuyet-tinh.png) · [`06-dinh-nui-hoang-hon`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/06-dinh-nui-bien-may-hoang-hon.png) | • Đỉnh núi xa: `Y = 180–260 px`<br>• Đồi/thông trung cảnh: `Y = 240–640 px`<br>• Mặt đất / Mỏm đá đứng: `Y = 640–1080 px` *(vách vực chéo chiếm `55%–68% W` bên trái hoặc phải)* | • Trời ngày lạnh: `#D1CEC4` (`L=79%`) → chân trời `#F4DFC1` (`L=86%`)<br>• Tuyết sáng: **`#FBF1DF`** (`L=93%`) · Bóng tuyết: **`#B0B5B7`** (`L=70%`)<br>• Đá núi trung cảnh: `#9E9485` · Vách đá sẫm: `#6B6259` / `#524A42`<br>• Tán thông: `#7D8E7F` / bóng `#3C4C3D` · Thân thông: `#5A4032`<br>• Đất sân đấu: **`#B4A18E`** (`L=63%`) · Vệt đất sẫm: `#86705E`<br>• Biển mây cuộn: Kem sáng `#F2ECE1` (hoàng hôn `#FCE6C2`), bóng mây `#D5CFC4`, viền cung mây Cấp 2 | Tán tùng/thông vẽ thành các đĩa bầu dục dẹt xếp tầng bậc thang; mây biển vẽ bằng các đường cong tròn nối tiếp kiểu mây cổ phong; mỏm đá phẳng mặt trên để đặt nhân vật. |
| **A2. Rừng cây, Rừng trúc & Bờ sông**<br>[`07-duong-rung-xanh`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/07-duong-rung-xanh-3-lop.png) · [`08-rung-truc`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/08-rung-truc-nang-suong.png) · [`09-bo-song-dong-co`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/09-bo-song-dong-co-chan-de.png) | • Thân cây chạy dọc `Y = 0 → 714 px` chia **3 lớp sâu**<br>• Lối mòn đất phẳng: `Y = 714 → 1080 px` (`33.9% H`)<br>• Cảnh sông: Đồi xa `Y = 210–450`, mặt sông `Y = 450–700`, bờ cỏ dốc nhẹ `Y = 650–1080` | • Ánh sáng khe rừng: `#EDE6C8` / `#D8DFB8`<br>• Thân cây 3 lớp: Gần `#5E7357` (`L=40%`) → Giữa `#9E8D76` (`L=54%`) → Xa `#C3B088` (`L=65%`)<br>• Lá chuối/bụi gần: `#4D6B45` / `#404D3A` · Tán xa: `#8FA376`<br>• Thân trúc: `#5F6E52` / đốt `#3E4A35` · Lá trúc rụng nâu `#8C7254`<br>• Đường đất rừng: **`#CFB999`** (`L=71%`)<br>• Nước sông: `#E4D1BC` (vệt lấp lánh ngang `#F7EFE2` không viền) · Đồi xa `#888C70` | Mỗi thân cây chỉ điểm `3–5` vạch ngang ngắn làm vỏ cây; rừng trúc chừa luồng sáng vàng ấm `#F7E8BE` ở chính giữa (`X = 640..1280 px`) để gom điểm nhìn vào cuộc tỉ thí. |
| **A3. Đình viện, Sân chùa & Đạo quán**<br>[`12-dinh-vien-ho-sen`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/12-dinh-vien-cau-da-ho-sen.png) · [`13-san-chua-thieu-lam`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/13-san-chua-thieu-lam.png) · [`14-san-dai-dien-vo-dang`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/14-san-dai-dien-vo-dang.png) | • Chính điện đặt cân tâm hoặc lệch `3/4`, mái cong thu trong `Y = 0 → 360 px`<br>• Bậc thềm & lan can đá kết thúc tại `Y = 670–690 px`<br>• Sân lát đá phẳng rộng: `Y = 675 → 1080 px` (`37.5% H`) | • Trời kem ấm: `#F2DFBA` → `#FAEBD0`<br>• Ngói xám cổ: `#525659` / `#3E4245` · Ngói lưu ly Võ Đang: **`#5D6B5D`**<br>• Cột gỗ sơn son: **`#8C4A3B`** / bóng **`#724035`**<br>• Tường chùa vàng: **`#FFD997`** / tường vôi cổ `#EAE0CE`<br>• Sân lát đá: **`#F5E4CB`** (`L=88%`) · Mạch lát đá: **`#D6C5AA`** / `#C7AF85`<br>• Nước hồ sen: `#839B96` · Lá sen `#98AD7E` · Đỉnh đồng `#C99D52` | Khe gạch lát sân kẻ theo lưới phối cảnh hội tụ nhẹ, dùng nét mảnh `3.0 px @ 1080p` màu be sẫm (`ΔL = -13%`), tuyệt đối không tô viền nâu đen làm rối chân nhân vật. |
| **A4. Thành trì, Công thành & Biển lửa**<br>[`15-thanh-tuong-duong-ngay`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/15-thanh-tuong-duong-ban-ngay.png) · [`16-thanh-tuong-duong-lua`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/16-thanh-tuong-duong-bien-lua.png) | • Lầu thành trung tâm: `X = 640..1280, Y = 0..260 px`<br>• Tường thành ngang chạy suốt khung: `Y = 255 → 720 px` (cổng vòm giữa `Ø 240 px`)<br>• Hào nước *(nếu có)*: `Y = 690–818 px`<br>• Bãi đất tiền cảnh: `Y = 720 → 1080 px` (`33.3% H`) | **Ban ngày (`15`):** Trời khói chiến trường `#CCB193` · Gạch thành **`#A69884`** (mạch `#786A56`) · Hào nước `#ACA48B` · Bãi cát **`#E6BF81`**<br>**Thành thất thủ cháy (`16`):** Khói đen nâu `#734A31` · Trời rực lửa `#B35D38` · Tường thành ám khói **`#726B64`** · Sân đất tro **`#8D7664`**<br>**Lửa 3 lớp mảng cứng:** Ngoài đỏ cam **`#F46830`** → Giữa cam **`#F89236`** → Lõi vàng **`#FFD45C`** | Khi thành thất thủ, **không dùng chung ảnh thành ngày đem nhuộm tối**, mà phải tách riêng lớp ngọn lửa vector thành từng lưỡi cao `120–240 px @ 1080p` sau răng tường thành, cổng vòm rực lửa, cờ rách và vết nứt tường. |
| **A5. Thảo nguyên, Doanh trại & Sa mạc**<br>[`10-thao-nguyen`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/10-thao-nguyen-mong-co-may-tang.png) · [`11-sa-mac-tay-vuc`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/11-thanh-co-sa-mac-tay-vuc.png) | • Đường chân trời mở thoáng tại `Y = 580 – 755 px`<br>• Mây tầng lớn hoặc cồn cát chiếm `40%–55%` trên<br>• Đồng cỏ / bãi cát phẳng: `Y = 650 → 1080 px` | **Thảo nguyên (`10`):** Trời lam xám `#87A0B2` · Mây kem `#F6E8CF` (bóng đáy mây `#DECBB0`) · Đồng cỏ `#8E996A` / `#7A8558` · Lều Yurt `#EFE7D6`<br>**Sa mạc (`11`):** Trời mù cát `#DDDDDA → #F0DEC2` · Cát sáng **`#F8D091`** · Bóng cồn cát **`#E6BB7C`** · Thành đất nung **`#F7B46D`** | Cỏ trên mặt đất chỉ vẽ bằng các cụm chữ `w` / `m` nhọn cao `10–18 px @ 1080p`, rải thưa `8–14` cụm toàn cảnh để giữ mặt phẳng sạch. |

---

### 4.2. Nhóm B — Nội thất Cổ trang Phối cảnh 1 Điểm Tụ (`Indoor 1-Point Perspective`)

Áp dụng cho đại trướng, nhà gỗ, chùa chiền, mật thất, lò rèn, linh đường và cung điện:
- **Hệ trục Phối cảnh 1 Điểm Tụ Tâm (`Central Vanishing Point`):**
  - Tâm tụ **`VP = (960 ± 40, 520 ± 60) px @ 1080p`** (`X = 48%–52% W`, `Y = 42%–54% H`).
  - **Mảng tường hậu phẳng (`Back Wall`):** Nằm song song mặt phẳng máy quay, giới hạn ngang `X = 260 → 1660 px` (`73% W`), chân tường đặt tại **`Y_wall_base = 640 – 820 px @ 1080p`** (`59% – 76% H`).
  - **Hai tường bên / Hàng cột bên (`Side Walls & Pillars`):** Hội tụ đối xứng từ mép khung vào `VP`, đóng khung tự nhiên hai rìa trái–phải (`X = 0..260 px` và `1660..1920 px`).
  - **Sàn nội thất (`Indoor Stage Floor`):** Trải từ `Y_wall_base` xuống `1080 px`; các đường khe ván gỗ, thảm trải hoặc gạch lát hội tụ thẳng về `VP` với nét mảnh Cấp 3 (`1.8–2.5 px @ 1080p`).

| Kiểu nội thất & Ảnh mẫu đối chiếu | Nguồn sáng chính (`Practical Light`) | Bảng màu chuẩn (`HEX`) | Quy tắc chi tiết |
| --- | --- | --- | --- |
| **B1. Nhà gỗ đêm / Linh đường / Thư phòng**<br>[`17-nha-go-dem-tuyet`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/17-noi-that-nha-go-dem-tuyet.png) · [`22-noi-dien-nha-thanh`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/22-noi-dien-hoang-cung-nha-thanh.png) | Bếp sưởi vàng cam dưới gầm bàn trung tâm hoặc ánh nắng xiên `35°` qua cửa sổ mắt cáo (`Opacity 20%`) | • Vách ván gỗ: `#7A5C43` – `#9E7F63` (vân elip gỗ mảnh `#5E4430`)<br>• Khung cửa sổ tuyết đêm ngoài trời: `#465375` + bông tuyết `#F5F3EB`<br>• Sàn đất nện / chiếu / gạch: **`#B59574`** – **`#EFE3CA`**<br>• Quầng lửa ấm: `#FFB347` → `#E67E22` | Đối lập nhiệt độ màu: bên ngoài cửa sổ xanh lạnh `#465375`, bên trong phòng cam gỗ ấm `#FFB347`. |
| **B2. Đại trướng Mông Cổ**<br>[`18-dai-truong-mong-co`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/18-noi-that-dai-truong-mong-co.png) | Chùm nắng xiên từ giếng trời đỉnh lều chiếu chéo xuống ngai trung tâm | • Vách nỉ kem: `#EAE0C8` (bóng `#C9BBA0`, khung nan gỗ `#6E4E36`)<br>• Thảm hoa văn đỏ gạch: **`#C95B3C`** / viền vàng `#E5B96E` / xanh `#4E6B58`<br>• Sàn cát tiền cảnh (`Y = 900..1080`): **`#D9BF8C`** | Thảm dệt vẽ phẳng theo mặt cắt hình thang cân tụ về ngai vàng ở tâm `(960, 560) @ 1080p`. |
| **B3. Thạch thất, Mật thất gạch & Lò rèn**<br>[`19-thach-that`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/19-thach-that-bia-da-duoc-lua.png) · [`20-lo-ren`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/20-noi-that-lo-ren-anh-lua.png) | 2 ngọn đuốc gắn đối xứng trên hai trụ bên (`X ≈ 140` & `1780 @ 1080p`) hoặc lò lửa vòm chính giữa | • Đá bia Hiệp Khách Đảo: Tường `#9C968E`, ô bia sáng `#D8CFC0`, sàn đá `#EDE2CE`<br>• Gạch mật thất Cao Xương: `#B87844` / `#9E6234`, cửa vòm tối `#140E0A`<br>• Lò rèn: Lửa lò **`#FFDA60`** → `#FF9A3C`, đá hắt sáng `#D2A26B`, gờ tối đáy `#9B7D60` | Ánh lửa lò rèn tạo vùng sáng tâm `L = 69%` và giảm sáng dần ra 2 biên tường `L = 38%` để hút mắt vào trung tâm. |
| **B4. Đại điện Ban đêm / Ma giáo**<br>[`21-hac-moc-nhai`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/21-noi-dien-hac-moc-nhai-dem.png) | Đèn lồng giấy cam đỏ treo dọc hai hàng cột (`Y = 60..320 px @ 1080p`) | • Hốc tối hậu cảnh: **`#2F1829`** (`L=14%`)<br>• Rèm lụa tím đỏ: **`#5E3848`** / bóng **`#411C27`**<br>• Cột gỗ tối: `#5A2818` · Sàn ván gỗ tối: **`#543936`** (`L=27%`)<br>• Đèn lồng: **`#F48128`** / tâm đèn `#FFE07D` | Giữ toàn bộ nửa dưới sàn tối trầm (`L = 22%–28%`) để tia kim châm, ánh kiếm và da mặt nhân vật nổi bật. |

---

### 4.3. Nhóm C — Phòng Người dẫn Hiện đại (`Host Studio`)

Đây là bối cảnh lặp lại xuyên suốt video ([`23-phong-nguoi-dan-ban-may-tinh.png`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/23-phong-nguoi-dan-ban-may-tinh.png) và biến thể [`24-phong-nguoi-dan-ke-sach-go.png`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/24-phong-nguoi-dan-ke-sach-go.png)), có hệ tọa độ khóa cứng để lắp vừa khít nhân vật người dẫn (`modern_host`):

| Thành phần cấu trúc | Tọa độ & Kích thước `@ 720p` | Tọa độ & Kích thước `@ 1080p` (`×1.5`) | Mã màu chuẩn (`HEX`) | Quy tắc sắp đặt & Tách lớp |
| --- | --- | --- | --- | --- |
| **1. Tường nền phẳng (`01_wall.png`)** | `X = 0..1280`, `Y = 0..502 px` (`69.7% H`) | **`X = 0..1920`, `Y = 0..753 px`** | Tường máy tính: Lam xám **`#6B717C`** (`S=7.4%, L=45.3%`)<br>Biến thể kệ sách: Gỗ nâu `#5A4638` / sách `#7D6552`, `#8F7A66`, `#4E5861` | **Vùng cấm treo đồ vật:** Khu vực trung tâm **`X = 680..1240 px, Y = 270..753 px @ 1080p`** bắt buộc để tường trơn `100%` làm nền sạch sau đầu và kính gọng đen của người dẫn. |
| **2. Đạo cụ treo tường (`02_wall_props.png`)** | Đặt gọn trong dải trên `Y = 0..270 px`:<br>• Kệ sách trái: `X=0..252, Y=24..272`<br>• Đồng hồ tròn: tâm `(450, 124), Ø 120`<br>• Kiếm ngang: `X=546..828, Y=76..148`<br>• Cửa sổ đêm: `X=850..1124, Y=0..248` | Đặt trong dải **`Y = 0..405 px`**:<br>• Kệ sách trái: `X=0..378, Y=36..408`<br>• Đồng hồ tròn: tâm **`(675, 186), Ø 180 px`**<br>• Kiếm ngang: `X=819..1242, Y=114..222`<br>• Cửa sổ đêm: `X=1275..1686, Y=0..372` | • Mặt đồng hồ `#C9BFB0`, viền gỗ `#6E4730`<br>• Lưỡi kiếm `#D2D9DF`, tua đỏ `#D93B2B`<br>• Trời đêm cửa sổ `#3A4959`, nhà cao tầng `#2A2F36`, ô cửa sáng `#F2D685` | Có thể thêm 2–3 tờ giấy ghi chú dán tường (`#CFC3AD`, nghiêng `±6°`) ở dưới kệ sách/đồng hồ nhưng không chạm vào đầu người dẫn. |
| **3. Vị trí Người dẫn & Ghế xoay (`Z_host`)** | Người dẫn đặt gần tâm `X ≈ 585 px`, đáy áo bị cắt tại `Y = 502 px` | Tâm người dẫn tại **`X = 880 – 960 px`**, lưng ghế nâu `#4A3B34` nhô nhẹ sau vai, đáy thân bị mặt bàn che tại **`Y = 753 px`** | Áo xanh nhạt `#B8D6EC` nổi trên tường `#6B717C` (`ΔL = +38%`) | Lớp nhân vật người dẫn luôn đặt **dưới** lớp mặt bàn (`Z_host < Z_desk`). |
| **4. Bàn làm việc tiền cảnh (`04_desk_fg.png`)** | • Mép sau bàn: **`Y = 502 px`**<br>• Mặt trên bàn: `Y = 502..540 px` (`dày 38 px`)<br>• Gờ mũi bàn: `Y = 540..565 px` (`dày 25 px`)<br>• Yếm & chân bàn: `Y = 565..720 px` | • Mép sau bàn: **`Y = 753 px`** (`69.7% H`)<br>• Mặt trên bàn: **`Y = 753..810 px`** (`cao 57 px`)<br>• Gờ mũi bàn: **`Y = 810..848 px`** (`cao 38 px`)<br>• Yếm & chân bàn: **`Y = 848..1080 px`** | • Mặt bàn gỗ: **`#6B4934`** (`L=31%`)<br>• Gờ tối mũi bàn: **`#473126`** (`L=21%`)<br>• Yếm bàn dưới: **`#614532`** (`L=29%`)<br>• Viền mép bàn Cấp 1: **`4.5 px`** `#120502` | Vân gỗ trên mặt bàn chỉ vẽ `4–6` đường cong mảnh `2.0 px` màu `#3E281B`. Trên bàn đặt: Đèn bàn trái (`X = 150..510`), Cốc bốc hơi (`X = 440..565`), Vịt vàng (`X = 625..760`), Laptop mở bên phải (`X = 1020..1540`). |
| **5. Nón sáng Đèn bàn vàng (`05_lamp_glow.png`)** | Chao đèn tại `(285, 310)` chiếu chéo góc `38°` xuống mặt bàn | Tâm chao đèn `(428, 465)`, nón sáng mở rộng xuống elip sáng trên bàn rộng **`420 × 46 px`** tại `(400, 783)` | • Chao đèn vàng đồng: **`#B17A28`** / lõi bóng đèn `#FFF2C2`<br>• Quầng sáng trong không khí: `#F6C868` (`Opacity 24%`, pha trộn tường thành `#C2996A`)<br>• Elip sáng mặt bàn: **`#FFBB65`** (`S=100%, L=70%`) | Tạo điểm nhấn ấm (`35°`) đối lập với tường lam xám lạnh (`219°`), kết hợp 2 làn hơi nước trắng kem (`Opacity 45%`) uốn sóng chậm trên miệng cốc để cảnh tĩnh vẫn có sức sống. |

---

### 4.4. Nhóm D — Đồ họa Nền Giấy, Trục Thời gian (Timeline) & Bản đồ Lịch sử

Nhóm này chiếm khoảng **40% tổng thời lượng video**, đóng vai trò bản lề kết nối các thời đại lịch sử và tiểu thuyết.

#### D1. Công thức tạo Nền Giấy Kem Chuẩn (`Standard Parchment Canvas`)
- **Màu tâm sáng (`Center Fill`, bán kính `45% W`):** **`#EBDDC1`** (`H = 40°, S = 51.2%, L = 83.9%`) — biến thể ấm nhẹ `#EADCC0` / `#ECDEC2`.
- **Cạnh trên/dưới giữa (`Top/Bottom Mid Edge`):** **`#E2D4B9`** (`L = 80.6%`, `ΔL = -3.3%`).
- **Cạnh trái/phải giữa (`Left/Right Mid Edge`):** **`#DBCEB4`** (`L = 78.2%`, `ΔL = -5.7%`).
- **4 Góc khung (`Corner Vignette`):** **`#C1B39D` – `#C6BAA2`** (`H = 38°, S = 23%, L = 68.6%–70.6%`, **tối hơn tâm đúng `ΔL = -13.5% đến -15.3%`**).
- **Độ nhám sợi giấy (`Paper Fiber Grain`):** Độ lệch chuẩn độ sáng thực đo **`stdL = 0.3% – 1.2%`** (chỉ phủ lớp vân giấy sợi mịn `Opacity 5%–8%` ở chế độ `Multiply`, **cấm dùng ảnh giấy nhàu nát, vết ố cà phê đậm hay rách viền đen**).

#### D2. Quy chuẩn Trục Thời Gian (`Timeline Scroll` — đối chiếu [`25-nen-giay-truc-thoi-gian.png`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/25-nen-giay-truc-thoi-gian.png) & [`26-cuon-giay-toan-canh-mat-go.png`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/26-cuon-giay-toan-canh-mat-go.png))

| Thành phần trên nền Timeline | Thông số thực đo `@ 720p` | Thông số chuẩn `@ 1080p` (`×1.5`) | Mã màu chuẩn (`HEX`) | Quy tắc dựng hình |
| --- | --- | --- | --- | --- |
| **1. Dáng núi thủy mặc chìm (`Ink-Wash Mountains`)** | 2–3 lớp sườn núi lượn sóng êm tại `Y = 200 → 720 px` | **`Y = 300 → 1080 px`** | Lớp xa `#E1D5BB` (`ΔL = -3%`) · Lớp gần **`#DACCB5`** (`ΔL = -5.8%`) | **Không viền (`0 px`)**, cạnh trên sắc vừa phải, chân núi tan dần vào màu giấy (`linear fade`). Tạo chiều sâu cổ phong mà không gây nhiễu chữ. |
| **2. Trục ngang chính (`Main Axis Line`)** | Tâm tại **`Y = 491 px`** (`68.2% H`), dày **`9.0 px`** chạy suốt chiều ngang | Tâm tại **`Y = 736 px`** (`Y = 729..743 px`), dày **`14.0 px`** | Nâu đen mực **`#2D1E14`** – **`#302117`** | Vạch chia thế kỷ tròn (ví dụ `1300`, `1400`) là nét dọc dày `4.5 px @ 1080p`, cao `36 px` cắt vuông góc qua trục. |
| **3. Thanh tên bộ truyện (`Book Span Bar`)** | Nằm ngay **trên** trục tại `Y = 433..485 px` (cao `36–52 px`, cách trục `2–4 px`) | Nằm tại **`Y = 650..728 px`** (cao **`54 – 78 px`**, cách mép trên trục `4–6 px`), bo góc `R = 12 px` | Đỏ nâu `#9E4B3B` (viền sáng trong `#C98272`), Tím than `#6A4B6E`, Xanh rêu `#3E6B52` | Chiều dài thanh tỷ lệ thuận với khoảng năm diễn ra bộ truyện; chữ trắng ngà `#FAF4E8` căn giữa. |
| **4. Dải triều đại (`Dynasty Strip`)** | Cách mép dưới trục `3 px` khe sáng (`Y = 497..499`), trải từ **`Y = 501..524 px`** (`cao 24 px`) | Cách trục **`4.5 px`** khe kem `#EDE3D1`, trải từ **`Y = 751..787 px`** (**cao `36.0 px`**) | • Bắc/Nam Tống: Lam xám **`#55708A`**<br>• Nguyên: Xám rêu **`#948B72`**<br>• Minh: Đỏ gạch **`#9E4739`**<br>• Thanh: Vàng đất **`#C49A52`** | Nơi giao chuyển hai triều đại có thể đặt vết rách chuyển tiếp rộng `18–24 px` màu nâu `#6E5239`. |
| **5. Thẻ mốc năm đỏ & Dây nối dọc** | Thẻ chữ nhật rộng `70–84 × cao 38 px`, dây nối dọc dày **`3.0 px`** cắm xuống trục | Thẻ rộng **`105–126 × cao 57 px`** (`R = 4 px`), dây nối dọc dày **`4.5 px`**, nút tròn trên trục `Ø 12 px` | • Nền thẻ đỏ: **`#BD4533`** – **`#C14E3B`**<br>• Khung mảnh bên trong thẻ: `#F2E5CE` (`2.0 px`)<br>• Dây nối dọc: `#8C3A2B` / `#73533D` | Chân dung tròn nhân vật (`Ø 201 px` hoặc `Ø 294 px @ 1080p`) đặt ngay trên đỉnh thẻ năm đỏ để khóa nhân vật vào mốc thời gian. |
| **6. Biến thể Cuộn giấy thu nhỏ trên mặt gỗ (`26:00`)** | Mặt bàn gỗ toàn khung `1280×720`; cuộn giấy mở ngang cao `94 px` tại giữa khung (`Y = 323..417`) | Mặt gỗ `1920×1080`; dải cuộn giấy cao **`140 px`** (`Y = 485..625 px`), rộng `1820 px` (`X = 50..1870`), hai đầu gắn trục gỗ đứng `18 × 168 px` | • Mặt bàn gỗ sẫm: **`#4A3222`** (vân ngang `#3B2618`, tối góc `#2B1B11`)<br>• Bóng đổ dưới cuộn giấy: `drop-shadow(0, 8px, 14px, rgba(0,0,0,0.45))` | Dùng khi cần zoom-out tổng kết toàn bộ chiều dài lịch sử (ví dụ ngoặc nhọn trắng kem `#F5E6CE` ghi `"hơn 2.200 năm"` phía trên cuộn giấy). |

#### D3. Quy chuẩn Bản đồ Lịch sử (`Historical Map` — đối chiếu [`27-ban-do-lich-su-vung-lanh-tho.png`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/27-ban-do-lich-su-vung-lanh-tho.png))
- **Khung viền kép cổ điển (`Double Cartographic Frame`):**
  - Cách mép khung `1920×1080` đúng **`12 px`** (`8 px @ 720p`) → Nét khung ngoài dày **`3.0 px`** màu nâu đậm **`#3E2C1F`** → Khe hở **`3.0 px`** → Nét khung trong dày **`2.0 px`** màu nâu nhạt **`#987C6B`**. Bốn góc đặt 4 ô vuông trang trí **`15 × 15 px`** có chấm đỏ giữa.
- **Mặt biển & Đường bờ biển:**
  - Mặt biển: Xanh xám trầm **`#B1B9B1` – `#9FB0B3`** (`S = 5%–12%, L = 70%`). Dọc bờ biển phủ dải sáng/tối nhẹ rộng `18–28 px @ 1080p` để tách đất liền.
  - Nét bờ biển: Nâu xám **`#4A3B31`** dày **`2.5 – 3.0 px @ 1080p`**.
- **Đất liền, Sông ngòi & Ký hiệu núi:**
  - Vùng đất trung lập (chưa tô quốc gia): Giấy sẫm nhẹ **`#D8CCB4` – `#C9BEA6`**.
  - Sông lớn (Hoàng Hà, Trường Giang): Xanh thép trầm **`#5D7687`**, dày **`2.2 – 3.0 px @ 1080p`**.
  - Ký hiệu dãy núi: Cụm `3–6` đỉnh nhọn chữ `∧` (`cao 24–36 px, rộng mỗi đỉnh 28–40 px @ 1080p`), nét sườn `#6E665A` (`2.2 px`), không kẻ đáy, tô bóng 1 bên sườn phải bằng màu xám nâu `#9E9585` (`Opacity 45%`).
- **Lớp phủ màu lãnh thổ & Biên giới:**
  - Tô mảng bán trong suốt (`Opacity 38% – 48%` chế độ `Multiply` trên nền đất để giữ nguyên sông/núi bên dưới):
    - Tống: Xanh lam xám **`#9FB2C2`** (pha nền ra `#CFC7B8`).
    - Liêu / Kim: Đỏ đất nung **`#C97A6A`** (pha nền ra `#D0A78F`).
    - Tây Hạ: Vàng cát **`#E6D3AE`**.
    - Thổ Phồn / Đại Lý: Nâu xám tím nhạt **`#D0C2B2`** / Lục nhạt `#BFC9B2`.
  - Đường biên giới quốc gia: Nét đứt đỏ gạch **`#9B3D23` – `#B83B2E`**, dày **`3.0 px @ 1080p`**, chu kỳ **`nét 12 px – hở 8 px`**.
  - Tên nước trên bản đồ: Chữ in hoa không chân đậm (`42–58 px @ 1080p`), màu nâu đen `#3D291E` kèm viền sáng ngoài (`outer glow / stroke #F7EFE0` dày `6–8 px`) để đọc rõ đè lên núi/sông.

---

### 4.5. Nhóm E — Nền Trưng bày Tối (`Dark Studio`) & Đại cảnh Montage Cao trào

| Phân loại & Ảnh mẫu đối chiếu | Bố cục & Ánh sáng | Bảng màu chuẩn (`HEX` & `L%`) | Quy tắc ứng dụng |
| --- | --- | --- | --- |
| **E1. Studio Tối Tôn Bảo Khí / Võ Công**<br>[`28-nen-toi-trung-bay-bao-khi.png`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/28-nen-toi-trung-bay-bao-khi.png) | Không vẽ đường chân trời hay vật thể phụ (hoặc chỉ để sàn mờ tối `Opacity 20%`). Đặt 1–2 quầng sáng Radial đối xứng sau chủ thể | • Nền gốc: Than tím sẫm **`#3C363D` → `#1E1B22`** (`L = 12%–25%`)<br>• Quầng nóng (Đồ Long Đao / Hỏa công): **`#B86B35`** (`Opacity 40%`)<br>• Quầng lạnh (Ỷ Thiên Kiếm / Lục Mạch): **`#6D8FB5`** (`Opacity 40%`)<br>• Quầng lục (Đả Cẩu Bổng): `#284A3E` | Dùng khi tách riêng bảo đao, bảo kiếm, câu thơ chữ Hán hoặc chiêu thức phát sáng, đảm bảo tỷ lệ tương phản **`> 8 : 1`** với lõi sáng trắng `#FFFFFF`. |
| **E2. Đại Cảnh Núi Mây Cam Montage**<br>[`29-dai-canh-nui-may-cam-montage.png`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/29-dai-canh-nui-may-cam-montage.png) | • Mây cuộn lớn lấp đầy `Y = 0 → 560 px`<br>• Bậc đá xếp 2–3 tầng từ `Y = 560 → 1080 px` để xếp hàng ngang `8–16` nhân vật | • Mây vàng cam sáng: **`#FFC264`** → cam rực **`#FFA84E`** (`S=100%, L=65%–70%`)<br>• Viền cung mây đậm: **`#7A2E18`** (`dày 4.5–6.0 px @ 1080p`)<br>• Mặt bậc đá: Cam đất **`#FC7A39`** (`L=61%`)<br>• Vách bóng đá & thân tùng: **`#8C381F`** / `#4A1A0E` | Chỉ xuất hiện ở cao trào tổng kết cuối video (`Montage`), đẩy độ bão hòa lên `95%–100%` để tạo cảm xúc hào hùng khác biệt hẳn với bảng màu dịu của phần giải thích. |

---

## 5. Công Thức Chuyển Đổi Thời Gian (`Ngày → Hoàng Hôn → Đêm`) & Lớp Hạt Môi Trường

### 5.1. Công thức đổi thời điểm trên cùng 1 bộ vector ngoại cảnh
Đối chiếu trực tiếp 3 khung hình liên tiếp tại chân núi tuyết ([`01-ngay`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/01-chan-nui-tuyet-ban-ngay.png) → [`02-hoang-hon`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/02-chan-nui-tuyet-hoang-hon.png) → [`03-ban-dem`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/03-chan-nui-tuyet-ban-dem.png)), không cần vẽ lại hình học mà áp dụng đúng bảng biến đổi sau:

| Hạng mục biến đổi | Trạng thái 1: Ban Ngày (`Day` - Gốc) | Trạng thái 2: Hoàng Hôn (`Sunset`) | Trạng thái 3: Ban Đêm (`Night`) |
| --- | --- | --- | --- |
| **Lớp `00_sky_backdrop`** | Gradient kem xám `#D1CEC4` (đỉnh) → vàng kem `#F4DFC1` (chân trời) | Thay bằng tím khói **`#A5A0B4`** (đỉnh, `H=255°`) → cam đào **`#F1BE9C`** (chân trời, `H=24°, S=75%`) | Thay bằng chàm thẫm **`#0F1733`** (`L=13%`) → lam tối **`#232A52`** (`L=23%`) + Mặt trăng `#FBF6E2` (`Ø 63 px @ 1080p`) + `60–90` ngôi sao `Ø 2–4 px` (`Opacity 40%–85%`) |
| **Lớp phủ màu trên `01..04` (`Color Grade Overlay`)** | Không phủ (`Opacity 0%`) | Phủ lớp `Multiply` hồng đất **`#E2A48E` (`Opacity 22%`)** + quầng sáng `Screen` chân trời `#F5BA8E` (`Opacity 16%`) | Phủ lớp `Multiply` xanh chàm **`#3B4772` (`Opacity 50%`)** lên toàn bộ núi, cây và mặt đất *(kéo mặt đất từ `L=63%` xuống `L=48%` `#686E8B`, tuyết từ `L=93%` xuống `#7A88A8`)* |
| **Lớp phủ nhân vật (`Character Tint`)** | Giữ nguyên màu chuẩn `100%` | Phủ `Multiply` cam ấm `#F0B89A` (`Opacity 12%`) | Phủ `Multiply` chàm lạnh `#4A5580` (`Opacity 32%` — nhẹ hơn nền `18%` để nhân vật vẫn nổi hơn nền đêm!) |

### 5.2. Thông số kỹ thuật các lớp Hạt & Hiệu ứng môi trường (`@ 1080p`)
- **Tuyết rơi (`Snow Particles`):** Hình tròn mềm nhẹ `#FFFFFF` / `#F5F7FA`, kích thước phân bố 2 cỡ: hạt xa `Ø 4–6 px` (`Opacity 45%–65%`, rơi `90–130 px/s`) và hạt gần `Ø 8–13 px` (`Opacity 75%–92%`, rơi `160–220 px/s`, lắc ngang sin `±18 px`), tổng mật độ **`80 – 140` hạt/khung**.
- **Tro lửa chiến trường (`Fire Embers`):** Hạt bầu dục dẹt xoay theo hướng gió `6×3 px` đến `14×6 px`, màu `#FFD45C` và `#FF7733` (`Screen`, `Opacity 70%–95%`), bay chéo lên trên với vận tốc `120–200 px/s`, mật độ `35–60` hạt/khung.
- **Khói & Sương mù (`Smoke & Mist`):** Vẽ thành mảng mây dài ngang không viền (`Opacity 18%–35%`), dịch chuyển ngang rất chậm **`12 – 28 px/s`** để không gây xao nhãng lời dẫn.
- **Hơi nước cốc nóng / Lư hương (`Rising Steam`):** 2 dải đường cong chữ `S` cao `65–95 px @ 1080p`, rộng `10–16 px` thu nhọn hai đầu, màu `#FAF0DC` (`Opacity 42%`), chu kỳ uốn sóng `2.5 – 3.5 giây`.

---

## 6. Cấu Trúc Thư Mục Xuất Tài Nguyên, Danh Mục Ảnh Mẫu & Checklist QC

### 6.1. Cấu trúc thư mục chuẩn cho mỗi bối cảnh mới (`boi-canh/<slug>/`)

```text
boi-canh/<ten-boi-canh>/
├── boi-canh.spec.json             (metadata: kích thước, Y_horizon, Y_stand, bảng màu, biến thể giờ)
├── svg/                           (nguồn vector tách lớp đồng kích thước 1920x1080 hoặc 2160x1215)
├── layers/
│   ├── 00_sky_backdrop.png        (bầu trời gradient, Parallax 0.0x)
│   ├── 01_far_vista.png           (núi xa / mây biển / bóng thành mờ, Parallax 0.2x)
│   ├── 02_midground_arch.png      (kiến trúc / cây cối / tường nội thất, Parallax 0.55x)
│   ├── 03_stage_floor.png         (mặt đất / sàn đứng diễn phẳng, Parallax 1.0x)
│   ├── 04_fg_frame_or_desk.png    (cành cây khung vòm hoặc mặt bàn che thân, Parallax 1.25x / 1.0x)
│   └── 05_fx_lighting.png         (nón sáng đèn, ánh lửa, nắng xiên — chế độ Screen/Add)
└── presets/                       (ảnh ghép phẳng kiểm tra nhanh)
    ├── preview_day.png
    ├── preview_sunset.png         (nếu kịch bản cần đổi giờ)
    ├── preview_night.png          (nếu kịch bản cần đổi giờ)
    └── qc_with_character_50pct.png (ảnh đặt thử nhân vật 512x640 thu nhỏ 50% = 960x540 để duyệt QC)
```

### 6.2. Danh mục 29 ảnh nền mẫu đối chiếu trong [`hinh-anh/boi-canh/`](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh)

| Nhóm | Tệp ảnh mẫu (`1280×720`) | Mốc video | Thông số điển hình đối chiếu |
| --- | --- | --- | --- |
| **A1** | [01-chan-nui-tuyet-ban-ngay.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/01-chan-nui-tuyet-ban-ngay.png) | `00:01` | Chuẩn sân đất `Y_horizon = 59.3% H`, núi tuyết + thông + tuyết rơi |
| **A1** | [02-chan-nui-tuyet-hoang-hon.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/02-chan-nui-tuyet-hoang-hon.png) | `00:07,8` | Biến thể hoàng hôn `#A5A0B4 → #F1BE9C` trên cùng bản vẽ `01` |
| **A1** | [03-chan-nui-tuyet-ban-dem.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/03-chan-nui-tuyet-ban-dem.png) | `00:06,8` | Biến thể ban đêm `#0F1733 → #232A52` + trăng tròn & sao |
| **A1** | [04-vach-nui-tuyet-bien-may.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/04-vach-nui-tuyet-bien-may.png) | `25:40` | Mỏm vách đá phủ tuyết chéo trên biển mây trắng xám |
| **A1** | [05-vach-da-suong-may-tuyet-tinh.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/05-vach-da-suong-may-tuyet-tinh.png) | `11:02` | Bố cục 2 cao độ vách vực đối diện qua biển mây (Dương Quá – Tiểu Long Nữ) |
| **A1** | [06-dinh-nui-bien-may-hoang-hon.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/06-dinh-nui-bien-may-hoang-hon.png) | `17:28` | Đỉnh Hoa Sơn đá tảng phẳng + mây cuộn vàng ấm + tùng cổ thụ |
| **A2** | [07-duong-rung-xanh-3-lop.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/07-duong-rung-xanh-3-lop.png) | `00:56` | Chuẩn phối cảnh khí quyển 3 lớp thân cây (`L = 40% → 54% → 65%`) |
| **A2** | [08-rung-truc-nang-suong.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/08-rung-truc-nang-suong.png) | `03:40` | Luồng sáng vàng trung tâm giữa rừng trúc + sương mờ hai bên |
| **A2** | [09-bo-song-dong-co-chan-de.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/09-bo-song-dong-co-chan-de.png) | `03:16` | Khung vòm trúc hai rìa (`Repoussoir`), sông lấp lánh, đồi xa không viền |
| **A5** | [10-thao-nguyen-mong-co-may-tang.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/10-thao-nguyen-mong-co-may-tang.png) | `08:55` | Chân trời thấp thoáng, mây tầng lớn kem ấm, lều Yurt xa |
| **A5** | [11-thanh-co-sa-mac-tay-vuc.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/11-thanh-co-sa-mac-tay-vuc.png) | `18:52` | Thành đất nung Cao Xương giữa đồi cát vàng `#F8D091` / `#E6BB7C` |
| **A3** | [12-dinh-vien-cau-da-ho-sen.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/12-dinh-vien-cau-da-ho-sen.png) | `04:10` | Cầu đá vòm, hồ sen, hành lang ngói xám, sân đá sáng `#F5E4CB` |
| **A3** | [13-san-chua-thieu-lam.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/13-san-chua-thieu-lam.png) | `13:30` | Chính điện đối xứng, đỉnh đồng, gác chuông, sân lát đá phẳng |
| **A3** | [14-san-dai-dien-vo-dang.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/14-san-dai-dien-vo-dang.png) | `15:54` | Mái ngói lưu ly xanh `#5D6B5D`, lan can đá trắng, biển mây sau điện |
| **A4** | [15-thanh-tuong-duong-ban-ngay.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/15-thanh-tuong-duong-ban-ngay.png) | `12:00` | Tường gạch xám `#A69884`, hào nước `#ACA48B`, bãi cát tiền cảnh `#E6BF81` |
| **A4** | [16-thanh-tuong-duong-bien-lua.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/16-thanh-tuong-duong-bien-lua.png) | `13:58` | Chuẩn lửa vector 3 lớp (`#F46830 / #F89236 / #FFD45C`), khói & tro |
| **B1** | [17-noi-that-nha-go-dem-tuyet.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/17-noi-that-nha-go-dem-tuyet.png) | `07:50` | Tương phản lạnh–ấm: cửa sổ tuyết đêm xanh vs bếp lửa vàng trong nhà |
| **B2** | [18-noi-that-dai-truong-mong-co.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/18-noi-that-dai-truong-mong-co.png) | `08:44` | Phối cảnh 1 điểm tụ tâm vào ngai vàng, thảm đỏ, chùm nắng xiên |
| **B3** | [19-thach-that-bia-da-duoc-lua.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/19-thach-that-bia-da-duoc-lua.png) | `18:30` | Tường ô bia đá khắc chữ Hiệp Khách Đảo + 2 đuốc treo đối xứng |
| **B3** | [20-noi-that-lo-ren-anh-lua.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/20-noi-that-lo-ren-anh-lua.png) | `14:12` | Lò lửa trung tâm `#FFDA60` chiếu sáng đe rèn và bệ đá |
| **B4** | [21-noi-dien-hac-moc-nhai-dem.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/21-noi-dien-hac-moc-nhai-dem.png) | `18:05` | Nội điện tối `#2F1829`, rèm tím đỏ `#411C27`, đèn lồng cam `#F48128` |
| **B1** | [22-noi-dien-hoang-cung-nha-thanh.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/22-noi-dien-hoang-cung-nha-thanh.png) | `21:40` | Thư phòng cột đỏ, cửa nan chéo hắt nắng, giá binh khí hai bên |
| **C** | [23-phong-nguoi-dan-ban-may-tinh.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/23-phong-nguoi-dan-ban-may-tinh.png) | `00:14` | Chuẩn phòng Host: tường `#6B717C`, bàn `Y = 69.7% H`, nón đèn `#FFBB65` |
| **C** | [24-phong-nguoi-dan-ke-sach-go.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/24-phong-nguoi-dan-ke-sach-go.png) | `01:04` | Biến thể bàn đọc sách trước kệ gỗ đầy sách, đèn bàn đặt bên phải |
| **D2** | [25-nen-giay-truc-thoi-gian.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/25-nen-giay-truc-thoi-gian.png) | `15:06` | Chuẩn giấy `#EBDDC1`, núi chìm, trục `Y = 68.2% H`, dải Tống–Nguyên |
| **D2** | [26-cuon-giay-toan-canh-mat-go.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/26-cuon-giay-toan-canh-mat-go.png) | `26:00` | Mặt bàn gỗ sẫm `#4A3222` trải toàn bộ cuộn thời gian 2.200 năm |
| **D3** | [27-ban-do-lich-su-vung-lanh-tho.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/27-ban-do-lich-su-vung-lanh-tho.png) | `07:25` | Chuẩn bản đồ cổ: viền kép, biển `#B1B9B1`, núi chữ `∧`, biên giới nét đứt đỏ |
| **E1** | [28-nen-toi-trung-bay-bao-khi.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/28-nen-toi-trung-bay-bao-khi.png) | `14:42` | Studio tối `#3C363D` kèm hai quầng sáng nóng–lạnh tôn bảo đao & kiếm |
| **E2** | [29-dai-canh-nui-may-cam-montage.png](file:///d:/video-2d/kim-dung/hinh-anh/boi-canh/29-dai-canh-nui-may-cam-montage.png) | `27:52` | Đại cảnh mây vàng cam `#FFC264` + bậc đá cam `#FC7A39` tụ hội quần hùng |

---

### 6.3. Checklist Kiểm Định Chất Lượng Bắt Buộc (Background QC Checklist)

Trước khi đưa bất kỳ ảnh nền nào vào cảnh dựng, kiểm tra đủ 6 tiêu chí sau (bao gồm bài test ghép thử 1 nhân vật `512×640` và thu nhỏ khung hình còn `50%` = `960×540 px`):
- [ ] **1. Tọa độ Sân khấu Phẳng:** Đường chân trời / chân tường nằm trong vùng `Y = 60%–68% H` (`648–735 px @ 1080p`); vùng đáy `Y = 700–1000 px` hoàn toàn phẳng, không có chi tiết sắc nét cắt ngang thân nhân vật không chân.
- [ ] **2. Tỷ lệ Nét Nền < Nét Nhân Vật:** Không có bất kỳ nét viền kiến trúc, cây hay đá nào dày ngang viền nhân vật (`6.0 px @ 1080p`). Mạch gạch, khe lát đá sân và vân gỗ dùng màu cùng tông tối hơn `ΔL ≤ 18%`, không bị bết đen khi thu nhỏ `50%`.
- [ ] **3. Tách biệt Giá trị Sáng Tối (`Value Separation`):** Khi chuyển ảnh ghép nhân vật + nền sang thang xám (`Grayscale`), đầu nhân vật và thân nhân vật tách bạch khỏi nền phía sau tối thiểu **`|ΔL| ≥ 18%`**.
- [ ] **4. Không Màu Cấm & Không Blur Điện Ảnh:** Không có mảng nền nào chạm `#FFFFFF` (`L ≤ 93%`) hoặc `#000000` (`L ≥ 12%`); không dùng tô bóng airbrush nhiều cấp trên đá/gỗ/cây; không làm mờ nhòe `Gaussian Blur` ở hậu cảnh cổ trang.
- [ ] **5. Vùng Sạch Cho Chữ & Người Dẫn:** Ở cảnh phòng người dẫn, vùng tường `X = 680..1240, Y = 270..753 px @ 1080p` trống `100%`; ở cảnh hoạt cảnh có nhãn địa danh/năm, góc đặt thẻ có nền êm để chữ đọc rõ ngay lập tức trên màn hình điện thoại.
- [ ] **6. Khớp Khít Tách Lớp Parallax:** Tất cả các file `00_sky` → `05_fx` của cùng một bối cảnh có cùng kích thước pixel (`1920×1080` hoặc `2160×1215`), khi xếp chồng tại `(0, 0)` khớp khít `100%` và khi trượt ngang `panX = ±80 px` không lộ khe hở trắng ở rìa lớp.
