# Quy chuẩn Animate Trạng thái Nhân vật 2D (Remotion 4.x @ 30fps)

Tài liệu kỹ thuật gốc quy định hệ tâm xoay, bảng thông số `6 biểu cảm × 15 hành động` và các nguyên lý diễn hoạt 2D áp dụng cho `<CharacterRig />` trên Artboard `512×640 px` (`1920×1080 @ 30fps`).

---

## 1. Hệ Tâm Xoay (`transform-origin`) & Thứ tự Lớp (`Z = 0..13`)

| Nhóm nhân vật (`archetype`) | `Z=0` Bóng đất (`groundShadow`) | `Z=1` Tóc sau + `Z=4..11` Cụm Đầu *(khóa 1 khối `headBase`)* | `Z=2` Thân không tay (`torso`) | `Z=12` Tay & Đạo cụ (`handFront`) | `Z=13` Motion FX |
| --- | --- | --- | --- | --- | --- |
| `male`, `elder`, `monk`, `modern_host` | `(256, 564)` | **`(248, 378)`** | `(256, 558)` | `(392, 444)` | Khớp cục bộ theo trạng thái |
| `female`, `youth` | `(256, 562)` | **`(248, 394)`** | `(256, 556)` | `(390, 456)` | Khớp cục bộ theo trạng thái |
| `angular_mature` | `(256, 564)` | **`(248, 378)`** | `(256, 558)` | `(388, 446)` | Khớp cục bộ theo trạng thái |

### Công thức Khóa Khớp Cổ & Overlapping Action
- **Độ cao cổ áo:** `torsoNeckHeight = pivots.torso[1] - pivots.headBase[1]` (`180 px` nam / `162 px` nữ).
- **Bù lún khớp cổ:** `neckSquashDropY = (1 - torsoNow.torsoScaleY) * torsoNeckHeight`.
- **Quán tính đầu trễ pha:** Lấy mẫu `torsoForHead` tại `Math.max(0, localFrame - headOverlapLagFrames)` và kẹp biên độ trượt dọc `headOverlapDeltaY = clamp(torsoForHead.torsoTranslateY - torsoNow.torsoTranslateY, -5, +6)` để tạo cảm giác nặng mềm mà **không bao giờ tách khe cổ**.
- **Quy đổi tọa độ sân khấu:** `left = x - 256`, `top = yStand - pivots.groundShadow[1]`. Nhân vật đứng bên phải quay mặt sang trái dùng `flipX={true}` (`scaleX(-1)` quanh `groundShadow`).

---

## 2. Bảng Thông số 6 Biểu cảm (`ExpressionState`)

| Biểu cảm | Má hồng (`blush`) | Lớp FX mặt | Chớp mắt (`autoBlink`) | Góc đầu (`base` / `sway`) | Nhún đầu (`bobY` / chu kỳ) | Rung (`jitter`) | Bật vào (`popOnEntry`) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **`neutral`** | `0.35` | — | `90–110f` (nhắm `4f`, có `double-blink` mỗi chu kỳ thứ 3) | `0°` / `±0.8°` | `±1.5 px` / `64f` | `0` | Không |
| **`happy`** | `0.44` | — | Tắt *(mắt cong `︵`)* | `+1.0°` / `±2.8°` | `±3.6 px` / `26f` | `0` | `spring(11, 190, 0.8)` (`-5 px`) |
| **`sad`** | `0.14` | — | `120–145f` (nhắm `6f`) | `-4.5°` / `±0.8°` | `±1.8 px` / `88f` | `0` | Không |
| **`angry`** | `0.35` | `fx_vein` đập `0.96–1.18×` / `12f` | `105–130f` (nhắm `3f`) | `+3.2°` / `±1.2°` | `±2.0 px` / `18f` | `±1.3 px` | `spring(9, 260, 0.7)` (`-5 px`) |
| **`surprised`** | `0.25` | — | Tắt *(mở to mắt)* | `-2.0°` / `±0.5°` | `±1.0 px` / `45f` | `0` | `spring(10, 280, 0.65)` (`-12 px`, `scaleY +8%`) |
| **`fearful`** | **`0.00`** | `04_gloom_shadow` + `fx_sweat` trượt `+14 px` / `36f` | Tắt | `-3.0°` / `±0.6°` | `±1.0 px` / `30f` | `±2.0 px` | `spring(12, 240, 0.7)` (`-5 px`) |

---

## 3. Bảng Thông số 15 Trạng thái Hành động (`ActionState`)

| Hành động | Tay / Đạo cụ | Chu kỳ (`30fps`) | Overlap Đầu (`lag`) | Motion FX | Quỹ đạo & Thông số Chi tiết |
| --- | --- | --- | --- | --- | --- |
| **`idle`** | `none` | `64f` (`2.13s`) | `3f` | — | Thở bất đối xứng (`42%` hít / `58%` thở), `±1.4 px`, `scaleY ±1.4%`, bóng `∓1.5%` |
| **`talk`** | `none` | `16f` (`0.53s`) | `2f` | — | Chuỗi âm tiết `[1,0,1,1,0,1,0,0,1,0,1,0]` (`4f`/nhịp), gật nhấn `+2.2°`, nhún `-2.6 px` |
| **`walk`** | `none` | `28f` (`0.93s`) | `2f` | — | Bước đôi êm `pow(sin, 0.82)` cao `-6.5 px`, tiến `+1.8°`, lắc vai `±3.2°`, bóng `0.94×` |
| **`walk_hop`** | `none` | `18f` (`0.60s`) | `2f` | `dust_puff` | Nén `3f` → bật `-20 px` treo đỉnh `pow(sin, 0.72)` → ép tiếp đất `±8.5%`, bóng `0.78×` |
| **`nod`** | `none` | `30f` (`1.00s`) | `0f` | — | Lấy đà `-2.5°` (`0..5f`) → gật `+12° / +8 px` (`5..11f`) → giữ nhấn (`11..14f`) → hồi & nghỉ (`22..30f`) |
| **`shake_head`** | `none` | `32f` (`1.07s`) | `0f` | — | 2 nhịp lắc (`-11 → +10.5 → -8 → 0 px`), nghiêng `∓5.5°`, co `scaleX -5.5%` + nghỉ `8f` cuối |
| **`shiver`** | `none` | `24f` (`0.80s`) | `1f` | `shiver_lines` | Co người (`scaleY 0.96`, cúi `-2.4°`), rung theo cơn (`burstEnv`) thân `±3.4 px` / đầu `±2.5 px` |
| **`startle`** | `none` | `36f` (`1.20s`) | `2f` | `shock_burst` | Nén `2f` → bật `-28 px`, lùi `-10 px`, ngửa `-6.8°` → treo đỉnh `2f` → tiếp đất `spring(10, 220, 0.7)` ép `±11%` |
| **`enter`** | `none` | `24f` (`0.80s`) | `2f` | — | Trượt `+54 → 0 px`, `scale 0.85 → 1.0`, `opacity 0 → 1` (`0..10f`), `spring(16, 140, 0.9)` |
| **`exit`** | `none` | `18f` (`0.60s`) | `2f` | — | Lấy đà `-9 px` (`0..4f`) → rơi `+42 px`, nghiêng `-3°`, thu `0.84×` & mờ dần `Easing.in(cubic)` |
| **`prop_swing`** | `grip` + **Prop** | `36f` (`1.20s`) | `2f` | `slash_arc` | Tích lực lùi `-8 px / -30°` (`0..10f`) → chém bùng phát `5f` (`+46°`, lao `+14 px`) → hồi `spring(11, 220, 0.75)` |
| **`point`** | `point` | `30f` (`1.00s`) | `2f` | `point_accent` | Bật tay `spring` + nhấn chỉ 2 nhịp (`+10 → +3 → +8.5 → 0 px`) kèm 2 gạch nhấn đỏ `#B83228` |
| **`wave`** | `palm` | `18f` (`0.60s`) | `2f` | — | Bật tay `spring` + vẫy quỹ đạo vòng cung (`rotate ±18°`, `X ±6 px`, `Y -4 px`) |
| **`hold`** | `hold` | `44f` (`1.47s`) | `3f` | — | Bật tay `spring` + nâng lơ lửng êm (`Y ±4 px`, `X ±1.5 px`) |
| **`hit_recoil`** | `none` | `28f` (`0.93s`) | `2f` | `impact_flash` | **Hit-stop 2f** đóng băng đỉnh va chạm (`-22 px`, `-11°`, ép `±11%`) → rung tắt dần `±7.5 px` + hồi `spring(10, 190, 0.75)` |

---

## 4. Hiệu ứng Giao Kiếm 5 Lớp (`<WeaponClashFX />`)

Khi 2 nhân vật cùng `action="prop_swing"` đối mặt nhau (`flipX` cho nhân vật phải), tắt `showMotionFx={false}` trên từng rig trong pha chạm kiếm và đặt `<WeaponClashFX />` tại đúng giao điểm lưỡi kiếm (mặc định `(960, 770)` khi 2 nhân vật đứng ở `X=665` & `X=1255`, `yStand=925`, `scale=1.08`):

| Lớp VFX | Khung hoạt động (`localF`) | Thông số tạo hình chuẩn mực `#3E1D10` |
| --- | --- | --- |
| **1. Song vệt kiếm khí** | `-2..9f` | 2 dải lưỡi liềm màu tương phản (`leftTrailColor: #F9C96B`, `rightTrailColor: #88DFE8`) quét cong hội tụ thẳng vào điểm chạm, lõi sáng `#FFF8DC` / `#F0FEFF` |
| **2. Ngôi sao lóe sáng 8 cánh** | `0..9f` | 4 cánh thép chính (`-132..+132 px`, `#FFE699`) + 4 cánh phụ chéo 45° (`#A8F0F6`) + lõi `#FFFDF2`, scale `0.55 → 1.28 → 0.35`, xoay `-12° → +18°` |
| **3. Vòng sóng chấn động kép** | `0..15f` | Elip vàng ngà (`rx: 22 → 164 px`) + vòng tròn lam ngọc nét đứt (`r: 30 → 200 px`, xoay `95°`) |
| **4. 16 tia lửa & hạt thoi** | `0..18f` | 10 tia kim bắn tỏa có lực cản khí + 6 hạt thoi rơi cong theo trọng lực `0.55·t²`, 100% tất định bằng `random(seed)` |
| **5. Quầng sáng & Rung camera** | `0..7f` | Radial bloom nóng–lạnh tại điểm chạm kết hợp camera micro-shake `±5.0–5.5 px` tắt dần trong `7f` và âm thanh `sfx-sword-ki.wav` |

---

## 5. Checklist QC Trực quan Bắt buộc

- [ ] **Không tách tóc–đầu:** Kiểm tra ở `nod`, `shake_head`, `startle` và `hit_recoil` — tóc sau không trượt khỏi hộp sọ hay búi tóc.
- [ ] **Không hở khe cổ:** Kiểm tra ở đỉnh nén `hit_recoil` và `walk_hop` — cằm luôn bám khít cổ áo.
- [ ] **Bóng tiếp đất đồng bộ vật lý:** Khi nhân vật bật lên không trung (`walk_hop`, `startle`), bóng `00_ground_shadow` thu nhỏ và mờ nhẹ tỷ lệ thuận với độ cao.
- [ ] **Motion FX sạch nét:** Vệt kiếm khí (`slash_arc`) vuốt nhọn 2 đầu bám theo đường chém, không cắt mặt; tia `shock_burst` và `impact_flash` nằm gọn trong khung an toàn.
