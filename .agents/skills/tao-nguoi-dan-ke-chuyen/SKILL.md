---
name: tao-nguoi-dan-ke-chuyen
description: >-
  Creates a complete 2D animated storyteller/narrator package for the Kim Dung 2D project:
  a modular 512x640 chibi narrator character rig (modern_host with 3/4 black-rimmed glasses,
  layered sweater-vest over collared shirt, clip-on lapel mic, 6 expressions, floating hands,
  and circular portrait) paired with a synchronized 1920x1080 multi-layer Host Studio room
  (Y_desk = 753px, true alpha-cut foreground desk + props, separated desk lamp & mug steam VFX,
  and 50% character-behind-desk Visual QC). Use this skill whenever the user asks to create,
  customize, restyle, or package a narrator, storyteller, host character, or host studio room.
---

# Tạo Nhân Vật Người Dẫn Kể Chuyện & Phòng Studio (`tao-nguoi-dan-ke-chuyen`)

Skill này đóng gói trọn bộ quy chuẩn tạo **Nhân vật Người Dẫn Kể Chuyện (`modern_host`, `512×640`)** đồng bộ màu sắc và tọa độ với **Phòng Studio Người Dẫn (`Nhóm C`, `1920×1080`, `Y_desk = 753 px`)**, sẵn sàng gắn thẳng vào component `<HostStudio />` và `<CharacterRig />` trong Remotion.

## Tài nguyên & Tài liệu Tham chiếu

- **Quy chuẩn phối màu, bố cục & thứ tự lớp Remotion:** [quy-chuan-nguoi-dan-va-phong-studio.md](./references/quy-chuan-nguoi-dan-va-phong-studio.md)
- **Script dựng & kiểm định trọn gói (Character + Studio Room):** [build-storyteller-bundle.mjs](./scripts/build-storyteller-bundle.mjs)
- **Cấu hình mẫu chuẩn (Golden Specs):**
  - Nhân vật: [nguoi-dan-it.character.spec.json](./examples/nguoi-dan-it.character.spec.json)
  - Phòng Studio: [phong-nguoi-dan.room.spec.json](./examples/phong-nguoi-dan.room.spec.json)

---

## 6 Nguyên tắc Cốt lõi (Hard Constraints)

1. **Tương phản nóng–lạnh giữa Áo nhân vật và Tường phòng:** Tường studio giữ tông lạnh trầm (mặc định lam xám `#586375 → #657183`); trang phục người dẫn dùng tông ấm tương phản (mặc định gile đỏ đất `#A84638` + sơ mi trắng ngà `#EEE6D1` + micro cài áo + bút vàng túi ngực) để nhân vật tách nổi rõ ở cỡ thu nhỏ `50%`.
2. **Kính gọng `3/4` không che lông mày & sống mũi:** Dùng `archetype: "modern_host"` và `headAccessory: "glasses_3q"` (tròng kính có độ trong nhẹ `16%`, không vệt lóa anime); chân mày tự động nâng lên `by = ly - 36` giúp đọc rõ cả 6 biểu cảm (`neutral`, `happy`, `sad`, `angry`, `surprised`, `fearful`).
3. **Thân không tay + Bàn tay lơ lửng tối giản:** Tuân thủ 100% chuẩn `tao-nhan-vat-2d` (góc `3/4` hướng phải, thân không cánh tay, 4 pose tay `grip`/`point`/`palm`/`hold`, `neutral` cười nhẹ thân thiện).
4. **Mép bàn khóa cứng tại `Y_desk = 753 px` (`69.7% H`) và vùng tường giữa trống `100%`:** Vùng `X = 680..1240, Y = 248..753` luôn để trống sạch phía sau đầu nhân vật (vừa giúp nổi bật gương mặt, vừa làm vùng `wallSlot` hiển thị biểu đồ / sách trong Remotion).
5. **Tách lớp tiền cảnh bàn thật (`04_fg_frame_or_desk.png`):** Mặt bàn cùng toàn bộ đạo cụ đặt trên bàn (đèn bàn, cốc trà, đồng hồ cát, laptop, chồng sách & cốc bút) được xuất thành lớp PNG trong suốt riêng, đảm bảo nhân vật luôn kẹp sạch phía sau bàn (`Z_host < Z_desk`) dù đứng giữa hay trượt sang trái.
6. **Khóa sáng `L ∈ [12%, 93%]` & Viền nền `< 6.0 px`:** Viền nền `3.0–4.2 px` luôn mảnh hơn viền nhân vật `6.6 px`; `0` pixel `#FFFFFF` và `0` pixel `#000000`; lớp `05_fx_lighting.png` tách riêng nón sáng đèn bàn và 2 làn hơi nước bốc đúng miệng cốc.

---

## Quy trình Thực hiện Chuẩn (4 Bước)

### Bước 1: Chuẩn bị cặp file `.spec.json`
1. Sao chép và tùy biến từ bộ mẫu trong `examples/`:
   - File nhân vật: `nhan-vat/<char-slug>/<char-slug>.spec.json` (xem [nguoi-dan-it.character.spec.json](./examples/nguoi-dan-it.character.spec.json)).
   - File phòng studio: `boi-canh/<room-slug>/<room-slug>.spec.json` (xem [phong-nguoi-dan.room.spec.json](./examples/phong-nguoi-dan.room.spec.json)).
2. Tùy biến nhanh qua khối `studioProps` trong file phòng nếu người dùng muốn đổi đạo cụ hoặc tông màu:
   - `centerWallProp`: `"folding_fan"` *(quạt xếp cổ trang — mặc định)* | `"wuxia_sword"` *(kiếm cổ trang tua đỏ)* | `"none"` *(tường trống hoàn toàn)*.
   - `deskAccentProp`: `"hourglass"` *(đồng hồ cát gỗ–đồng — mặc định)* | `"rubber_duck"` *(vịt vàng)* | `"mini_plant"` *(chậu sen đá mini)* | `"none"`.
   - `mugBandColor`: đặt trùng màu áo gile nhân vật (mặc định `"#A84638"`) để gắn kết bảng màu phòng – người.
   - `wallTop`, `wallMid`, `wallBottom`, `wainscot`, `deskWood`, `deskLip`, `deskPanel`: tùy chỉnh bảng màu tường & gỗ bàn.

### Bước 2: Chạy bộ dựng & kiểm định trọn gói
Chạy [build-storyteller-bundle.mjs](./scripts/build-storyteller-bundle.mjs) (hỗ trợ dựng cả 2 cùng lúc hoặc chỉ dựng riêng `--char-spec` / `--room-spec`):

```bash
node ".agents/skills/tao-nguoi-dan-ke-chuyen/scripts/build-storyteller-bundle.mjs" \
  --char-spec "nhan-vat/<char-slug>/<char-slug>.spec.json" \
  --room-spec "boi-canh/<room-slug>/<room-slug>.spec.json"
```

Lệnh này tự động thực hiện toàn bộ chuỗi:
1. Biên dịch 33 lớp PNG `512×640` + 8 preset + `rig-metadata.json` bằng `tao-nhan-vat-2d/scripts/render-character.js`.
2. Chạy `tao-nhan-vat-2d/scripts/verify-rig.mjs` để xác thực kích thước, đủ 6 biểu cảm và xuất `bang-tong-hop-<char-slug>.png`.
3. Biên dịch các lớp vector phòng studio `1920×1080` (`00_sky_backdrop`, `02_midground_arch`, `04_fg_frame_or_desk` alpha-cut chuẩn, `05_fx_lighting`), chạy khóa sáng `build-background.mjs` và xuất ảnh hoàn chỉnh `boi-canh/<room-slug>.png`.
4. Chạy `tao-boi-canh-2d/scripts/verify-background.mjs` ghép thử chính nhân vật người dẫn vừa tạo vào phía sau lớp mặt bàn `04_fg_frame_or_desk.png` để xuất `qc_with_character_50pct.png` và `bang-tong-hop-<room-slug>.png`.

### Bước 3: Kiểm định bằng mắt bắt buộc (Visual QC)
Sau khi script báo `PASS` cả nhân vật và bối cảnh, **bắt buộc dùng `read_file` mở xem trực tiếp** 2 ảnh sau:
1. `nhan-vat/<char-slug>/bang-tong-hop-<char-slug>.png` — xác nhận cả 6 biểu cảm lông mày rõ trên gọng kính, áo tương phản đẹp, chân dung tròn cân đối.
2. `boi-canh/<room-slug>/presets/qc_with_character_50pct.png` — xác nhận người dẫn ngồi gọn sau mép bàn `Y_desk = 753 px`, không va chạm đạo cụ hai bên hay vật trang trí phía trên, hơi nước bốc đúng miệng cốc, nón sáng phát ra mượt từ chao đèn.

### Bước 4: Tinh chỉnh (nếu cần) & Bàn giao
Nếu có chi tiết lệch bố cục, màu áo chưa đủ nổi hoặc cần đổi đạo cụ, chỉnh `.spec.json` (hoặc tùy biến SVG trong `scripts/build-storyteller-bundle.mjs`) và chạy lại Bước 2–3 cho đến khi đạt chuẩn rồi bàn giao kèm đường dẫn các tệp xuất và ảnh QC.
