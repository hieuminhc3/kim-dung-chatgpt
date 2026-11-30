---
name: tao-nhan-vat-2d
description: >-
  End-to-end Kim Dung 2D chibi character creation and Remotion 4.x animation skill: builds
  standardized 512x640 modular PNG/SVG rigs (3/4 right-facing, armless torso, unified head-hair
  block, minimalist floating hands aligned at 28 deg, 6 expressions, circular timeline portraits)
  AND animates them in Remotion (6 expressions, 15+ action states, overlapping action, neck-squash
  lock, hit-stop, organic timing, cel-shaded motion FX, and 5-layer weapon clash FX). Use this
  skill whenever the user asks to create, draw, rig, animate, add action/expression states, build
  combat/cultivation scenes, or verify 2D characters in this project.
---

# Tạo Nhân Vật & Hoạt Ảnh 2D Tách Lớp (`tao-nhan-vat-2d`)

Skill hợp nhất toàn bộ quy trình **tạo nhân vật 2D tách lớp (`SVG → PNG 512×640`)** và **diễn hoạt trạng thái + hiệu ứng võ hiệp trong Remotion 4.x (`1920×1080 @ 30fps`)** đồng bộ tuyệt đối cho dự án hoạt hình Kim Dung.

## Tài liệu & Tài nguyên Tham chiếu

### Phần A — Thiết kế & Dựng Rig Tách Lớp (`512×640`)
- **Bảng quy tắc vẽ & số liệu gốc:** [quy-tac-ve-nhan-vat.md](./references/quy-tac-ve-nhan-vat.md)
- **Danh mục tên tệp và mốc thời gian của ảnh tham chiếu:** [danh-muc-hinh-anh.md](./references/danh-muc-hinh-anh.md)
- **Khung SVG mẫu vẽ chi tiết độc bản (`512×640`):** [custom-part-template.svg](./resources/custom-part-template.svg)
- **File đặc tả mẫu:** [duong-qua.spec.json](./examples/duong-qua.spec.json) · [tieu-long-nu.spec.json](./examples/tieu-long-nu.spec.json) · [kieu-phong.spec.json](./examples/kieu-phong.spec.json)
- **Bộ dựng & Kiểm định Rig:** [render-character.js](./scripts/render-character.js) · [verify-rig.mjs](./scripts/verify-rig.mjs) *(đa nền tảng)* · [verify-rig.ps1](./scripts/verify-rig.ps1)

### Phần B — Hoạt Ảnh Trạng Thái & Hiệu Ứng Remotion (`1920×1080 @ 30fps`)
- **Bảng quy chuẩn animate (`6 biểu cảm × 15 hành động` + VFX):** [quy-tac-animate-nhan-vat.md](./references/quy-tac-animate-nhan-vat.md)
- **Script khởi tạo dự án Remotion từ trắng (zero-config):** [init-remotion.mjs](./scripts/init-remotion.mjs)
- **Bộ cấu hình thông số hoạt ảnh chuẩn:** [characterAnimations.template.ts](./resources/characterAnimations.template.ts)
- **Component `<CharacterRig />` chuẩn (`Z=0..13`):** [CharacterRig.template.tsx](./resources/CharacterRig.template.tsx)
- **Component `<WeaponClashFX />` giao kiếm 5 lớp:** [WeaponClashFX.template.tsx](./resources/WeaponClashFX.template.tsx)
- **Composition mẫu:** [character-states-showcase.example.tsx](./examples/character-states-showcase.example.tsx) *(tự chạy độc lập, chỉ cần nhân vật)* · [cuu-am-chan-kinh-scene.example.tsx](./examples/cuu-am-chan-kinh-scene.example.tsx) *(mẫu nâng cao có thêm nền & âm thanh)*
- **Script kiểm định hoạt ảnh & xuất QC:** [verify-states.mjs](./scripts/verify-states.mjs)

---

## 8 Quy tắc Bất Biến (Hard Constraints)

### Quy chuẩn Hình ảnh & Rig (`1–5`)
1. **Góc `3/4` hướng phải 100%:** Xoay nghiêng `15°–25°` sang **phải (`+X`)**: chỉ vẽ **1 tai bên trái**, mắt phải thu hẹp ngang `82%–88%`, sống mũi móc phải, cổ áo giao lĩnh **vạt trái đè vạt phải**. Khi đứng bên phải sân khấu quay sang trái, dùng `flipX={true}` (`scaleX(-1)`).
2. **Thân không tay & không chân:** `02_torso_armless.png` kết thúc ngang hông bằng đường cong lồi (`sagitta 12–18 px @ 1080p`), hai bên sườn trơn liền mạch, **tuyệt đối không vẽ cánh tay hay ống tay áo**.
3. **Bàn tay lơ lửng chibi tối giản (`hands/`):** Khối rời viền Cấp 1 (`6 px`), đổ bóng 1 cấp (`skinShadow`), **mặc định ẩn**, tách sườn phải `24–32 px` (`handPivot`: `[392, 444]` nam / `[390, 456]` nữ).
   - `hand_front_grip`: khối nắm tròn tối giản 1 nét ngón cái, xoay đồng trục **`28°`** cùng chuôi vũ khí (hộ thủ ở `y ≤ -21` không đè mu tay).
   - `hand_front_point`: khối tròn + 1 ngón trỏ + 1 nét cong nhỏ.
   - `hand_front_palm`: bàn tay mũm mĩm **4 ngón tròn** (1 ngón cái + 3 ngón), không chỉ tay.
   - `hand_front_hold`: khối chén cong trơn kèm bóng 1 cấp.
4. **Đủ 6 biểu cảm tách lớp & Nét màu chuẩn:** `neutral`, `happy`, `sad`, `angry`, `surprised`, `fearful` *(tắt má hồng `0%`, bật bóng trán `#5C5870` + mồ hôi)* kèm `eye_blink` và `mouth_talk_half`. Viền ngoài nâu đen ấm `#3E1D10` dày `6.0 px`, nét trong `3.6 px`, chi tiết `2.4 px`; **0 chấm highlight trắng trong mắt**; áo trắng dùng `#EEE6D1` (cấm `#FFFFFF`), bóng cứng tối đa **1 cấp**.
5. **Khối Đầu–Tóc thống nhất (`unifiedHeadHairBlock`):** Với tóc dài (`wavy_mullet`, `long_silk_chignon`, `loose_long`), bỏ đường viền cắt `6 px` giữa tóc trước (`06_hair_front_hat`) và tóc sau (`01_hair_back`), chỉ vẽ đường bao ngoài liên tục; tóc mai vuốt mềm, tóc sau không thò mảng tối qua bên phải cổ áo. Với **nhân vật không có tóc**, vẽ đỉnh đầu cong tròn, nối mềm xuống thái dương theo góc 3/4 phải và giữ điểm neo khuôn mặt, cằm và cổ.

### Quy chuẩn Hoạt Ảnh Remotion (`6–8`)
6. **Khóa chặt Đầu–Tóc & Bù lún khớp cổ (`neckSquashDropY`):** `01_hair_back.png` (`Z=1`) và cụm đầu (`Z=4..11`) **bắt buộc dùng chung 1 `transformOrigin = headBase` và 1 ma trận `headTransform`**. Mọi pha nén/giãn thân (`torsoScaleY !== 1`) phải cộng bù `neckSquashDropY = (1 - torsoScaleY) × (torso.y - headBase.y)` để cằm không bao giờ tách hở khỏi cổ áo.
7. **Overlapping Action & Nhịp tự nhiên (100% Deterministic):** Áp dụng độ trễ quán tính `1–3 frames` của cả khối Đầu–Tóc theo Thân (kẹp `[-5, +6] px`). Mọi lệch pha thở, chớp mắt (`double-blink`), nhịp thoại (`talkSyllablePattern`), rung (`shiver`) và tia lửa dùng `useCurrentFrame()` + `random(seed)` — **cấm `Math.random()` / `Date.now()`**. Các động tác mạnh phải đủ 3 pha (**Lấy đà → Bùng phát / Hit-stop `2f` / Treo đỉnh `2f` → Hồi thế `spring`**).
8. **Motion FX & Giao kiếm chuẩn nét mực `#3E1D10`:** Hiệu ứng đơn lẻ (`slash_arc`, `shock_burst`, `impact_flash`, `dust_puff`, `shiver_lines`, `point_accent`, bật/tắt qua `showMotionFx`) và hiệu ứng giao kiếm 2 người (`<WeaponClashFX />` 5 lớp: song vệt kiếm khí + ngôi sao 8 cánh + vòng sóng chấn động kép + 16 tia lửa trọng lực + quầng sáng điểm chạm) dùng nét mực `#3E1D10` và bảng màu cel phẳng, không che khuất mặt nhân vật.

---

## Quy trình Thực hiện Chuẩn (2 Giai đoạn — 6 Bước)

### Giai đoạn 1: Tạo & Kiểm định Rig Nhân vật (`nhan-vat/<slug>/`)

#### Bước 1: Xác định nhận diện & Tạo `<slug>.spec.json`
1. Xác định tối thiểu **2 dấu hiệu nhận diện độc nhất** (kiểu tóc/mũ, màu áo, râu/phụ kiện, vũ khí). *(Nếu dự án có sẵn kho ảnh mẫu, có thể đối chiếu thêm [danh-muc-hinh-anh.md](./references/danh-muc-hinh-anh.md); nếu là dự án mới trống hoàn toàn, lấy trực tiếp từ yêu cầu người dùng).*
2. Chọn `archetype`: `"male" | "female" | "youth" | "angular_mature" | "elder" | "monk" | "modern_host"`.
3. Lưu cấu hình tại `nhan-vat/<slug>/<slug>.spec.json` (tham khảo [duong-qua.spec.json](./examples/duong-qua.spec.json); thư mục `nhan-vat/` sẽ tự được tạo nếu chưa có). Khi vẽ chi tiết độc bản (`customHairFrontSvg`, `customHairBackSvg`, `customTorsoExtraSvg`, `customPropSvg`), tuân theo toạ độ trong [custom-part-template.svg](./resources/custom-part-template.svg).

   - Với nhân vật không có tóc, đặt `hair.frontStyle: "bald_monk"` hoặc `"none"` và `hair.backStyle: "none"`. Có thể bỏ cả hai trường nếu không có SVG tóc tùy chỉnh. Mẫu đã dựng trong dự án là [Hư Trúc](../../../nhan-vat/hu-truc/hu-truc.spec.json).

#### Bước 2: Chạy bộ dựng Vector `SVG → PNG`
```bash
node ".agents/skills/tao-nhan-vat-2d/scripts/render-character.js" \
  --spec "nhan-vat/<slug>/<slug>.spec.json" \
  --out "nhan-vat"
```
Xuất đầy đủ vào `nhan-vat/<slug>/`: `base/`, `expressions/{brows,eyes,mouths,presets}/`, `fx_face/`, `hands/`, `svg/` và `rig-metadata.json`.

#### Bước 3: Kiểm định Rig & Visual QC (Bắt buộc)
```bash
node ".agents/skills/tao-nhan-vat-2d/scripts/verify-rig.mjs" --dir "nhan-vat/<slug>"
```
Sau khi `PASS`, mở `nhan-vat/<slug>/bang-tong-hop-<slug>.png` và xem thêm `expressions/presets/07_thao_tac_dao_cu.png` nếu cần kiểm tra đạo cụ: đủ 6 biểu cảm rõ nét, khối đầu–tóc liền mạch, thân không tay, bàn tay chibi tối giản khớp trục `28°`, chân dung tròn hiển thị trọn đường bao đỉnh đầu và búi tóc nếu có.

---

### Giai đoạn 2: Diễn Hoạt & Hiệu Ứng trong Remotion (`video-remotion/`)

#### Bước 4: Khởi tạo Hạ tầng Remotion (từ dự án trắng) & Danh mục Trạng thái
1. Nếu dự án chưa có `video-remotion/`, chạy **1 lệnh duy nhất** bằng [init-remotion.mjs](./scripts/init-remotion.mjs) — tự tạo trọn bộ `package.json`, `tsconfig.json`, `remotion.config.ts`, symlink `public/nhan-vat`, chép `characterAnimations.ts`, `CharacterRig.tsx`, `WeaponClashFX.tsx`, tạo sẵn Composition xem thử `CharacterStatePreview` (tự nhận diện nhân vật đầu tiên trong `nhan-vat/`) và cài gói Remotion:

```bash
node ".agents/skills/tao-nhan-vat-2d/scripts/init-remotion.mjs" --project "video-remotion"
```

Preview mặc định dài **30 giây ở 30 fps**, mỗi hành động chiếm **60 khung hình**. Thứ tự là `enter`, `idle`, `talk`, `point`, `wave`, `hold`, `walk`, `walk_hop`, `nod`, `shake_head`, `startle`, `shiver`, `prop_swing`, `hit_recoil`, `exit`. Khi duyệt, chọn composition `CharacterStatePreview`. Đoạn `exit` chừa 4 khung hình cuối sau khi nhân vật biến mất.

Nếu chạy lại, script giữ các tệp đã có và giữ symlink trỏ đúng đích. Nếu đường dẫn tài nguyên đã chứa thư mục thật hoặc symlink trỏ nơi khác, script dừng để bạn kiểm tra và chọn cách bố trí tài nguyên.

2. Sử dụng sẵn **6 biểu cảm** (`neutral`, `happy`, `sad`, `angry`, `surprised`, `fearful`) và **15 hành động chuẩn**:
   - Nền & thoại: `idle`, `talk`
   - Di chuyển: `walk`, `walk_hop`
   - Cảm xúc & phản ứng: `nod`, `shake_head`, `shiver`, `startle`, `hit_recoil`
   - Sân khấu: `enter`, `exit`
   - Tay & binh khí: `prop_swing`, `point`, `wave`, `hold`
3. Khi cần thêm trạng thái mới, khai báo đồng bộ trong `ActionState`, `ACTION_ANIM_SPECS`, `FX_ANIM_SPECS` và nhánh `sampleActionMotion()` của `CharacterRig.tsx`.

#### Bước 5: Dựng Cảnh, Hiệu Ứng & Âm Thanh Đồng Bộ
- Đặt `<CharacterRig />` trong `<Sequence>` để `localFrame` reset chính xác cho `spring()`.
- Khi 2 nhân vật giao kiếm (`prop_swing`), tắt `showMotionFx={false}` trên từng rig trong pha chạm kiếm và gắn `<WeaponClashFX frame={frame} clashStartFrame={...} x={...} y={...} />` tại đúng giao điểm lưỡi kiếm kèm camera micro-shake `±5 px` và SFX đồng bộ (`<Audio>`).
- Tham khảo đầy đủ tại [character-states-showcase.example.tsx](./examples/character-states-showcase.example.tsx) và [cuu-am-chan-kinh-scene.example.tsx](./examples/cuu-am-chan-kinh-scene.example.tsx).

#### Bước 6: Kiểm định Hoạt Ảnh & Soi Khung Đỉnh (Bắt buộc)
```bash
node ".agents/skills/tao-nhan-vat-2d/scripts/verify-states.mjs" \
  --project "video-remotion" \
  --composition "<CompositionId>" \
  --frames "<f1,f2,f3>"
```
*(Thêm `--render-mp4` để xuất video MP4 `1080p @ 30fps`.)*

Mở xem trực tiếp các ảnh QC tại frame đỉnh động tác: kiểm tra không hở khe cổ khi nén mạnh, không tách tóc–đầu khi gật/lắc/nhảy, điểm giao kiếm & tia lửa khớp đúng lưỡi vũ khí và không che mặt nhân vật.
