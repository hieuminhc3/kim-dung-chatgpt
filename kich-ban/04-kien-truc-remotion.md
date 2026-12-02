# KIẾN TRÚC DỰ ÁN DỰNG VIDEO BẰNG REMOTION & VIENEU-TTS
## Dự án: Toàn cảnh 2.200 năm Vũ trụ Kim Dung (`1920×1080 @ 30fps` — `24:00` · `43.204 frames`)

Kiến trúc **Remotion 4.x (React + TypeScript)** dưới đây là cấu trúc đích trong `video-remotion/`, tính từ gốc workspace `kim-dung-chatgpt`. Khởi tạo theo [kế hoạch sản xuất](./05-ke-hoach-san-xuat-vieneu-tts.md). Chạy các lệnh Remotion trong tài liệu này từ `video-remotion/` sau khi khởi tạo và triển khai các composition tương ứng.

---

## 1. Cấu trúc Thư mục Dự án Remotion (macOS)

```text
video-remotion/
├── public/
│   ├── boi-canh/          # Symlink -> ../../boi-canh (mỗi <slug> có layers/ & presets/)
│   ├── nhan-vat/          # Symlink -> ../../nhan-vat (mỗi <slug> có base/, expressions/, fx_face/, hands/, rig-metadata.json)
│   ├── dao-cu/            # Đạo cụ SVG vector, cờ 8 môn phái, linh thú PNG (con-vat/)
│   └── audio/
│       ├── bgm/           # Nhạc nền cổ phong theo từng chương (ch00..ch08)
│       ├── sfx/           # Hiệu ứng kiếm khí, giao kiếm, trống trận, đại bác, bão tuyết
│       └── voiceover/     # WAV 48kHz xuất tự động từ VieNeu-TTS (SC-01.wav .. SC-43.wav + manifest.json)
├── scripts/
│   └── generate-tts.py    # Chạy bằng Python của VieNeu-TTS, sinh WAV + timings.ts
├── src/
│   ├── index.ts           # Entrypoint do script khởi tạo tạo ra
│   ├── Root.tsx           # Đăng ký MasterVideo (43.204 frames) + 9 Sub-Compositions chương + Preview
│   ├── config/
│   │   ├── characterAnimations.ts # Từ template (6 biểu cảm × 15 hành động + pivot chuẩn)
│   │   └── timings.ts             # Bảng quy đổi giây <-> frame (tự cập nhật từ voiceover/manifest.json)
│   ├── components/
│   │   ├── CharacterRig.tsx       # Từ template (Z=0..13, 15 action, neckSquashDropY, overlapping action, motion FX)
│   │   ├── WeaponClashFX.tsx      # Từ template (hiệu ứng giao kiếm 5 lớp dùng cho SC-02, SC-38, SC-39)
│   │   ├── ParallaxStage.tsx      # Sân khấu bối cảnh hỗ trợ 2 chế độ: "plate" (2 lớp) & "multilayer" (4 lớp)
│   │   ├── HostStudio.tsx         # Phòng người dẫn Y_desk=753, Host Y_stand=852 scale=1.08, wallSlot X=680..1240
│   │   ├── TimelineScroll.tsx     # Trục thời gian Y_axis=736 + nảy chân dung tròn spring()
│   │   └── AudioController.tsx    # Quản lý <Audio> Voiceover + BGM tự ducking (-12 dB khi có thoại) + SFX
│   ├── compositions/
│   │   ├── CharacterStatePreview.tsx  # Được tạo khi khởi tạo
│   │   ├── CuuAmChanKinhScene.tsx     # Mẫu trong skill nhân vật
│   │   └── MasterVideo.tsx            # Ghép 9 chương bằng <Series> và điều phối âm thanh
│   └── chapters/
│       ├── Ch00ColdOpen.tsx           # 00:00 – 02:06 (3.789 frames: SC-01 .. SC-04)
│       ├── Ch01VietNuKiem.tsx         # 02:06 – 04:14 (3.841 frames: SC-05 .. SC-08)
│       ├── Ch02ThienLong.tsx          # 04:14 – 06:41 (4.404 frames: SC-09 .. SC-13)
│       ├── Ch03XaDieuThanDieu.tsx     # 06:41 – 09:52 (5.736 frames: SC-14 .. SC-20)
│       ├── Ch04YThienTieuNgao.tsx     # 09:52 – 13:19 (6.199 frames: SC-21 .. SC-26)
│       ├── Ch05OcDaoGiauNghe.tsx      # 13:19 – 16:11 (5.167 frames: SC-27 .. SC-30)
│       ├── Ch06DaiBacLocDinh.tsx      # 16:11 – 19:07 (5.269 frames: SC-31 .. SC-35)
│       ├── Ch07TuyetSonPhiHo.tsx      # 19:07 – 21:29 (4.254 frames: SC-36 .. SC-39)
│       └── Ch08TongKet.tsx            # 21:29 – 24:00 (4.545 frames: SC-40 .. SC-43)
└── remotion.config.ts
```

---

## 2. Đặc tả Các Component Cốt lõi trong Remotion

### 2.1. `<ParallaxStage />` — Sân khấu Bối cảnh Đa chế độ (`plate` & `multilayer`)
Do `tao-boi-canh-2d` và `tao-nguoi-dan-ke-chuyen` xuất số lượng lớp khác nhau, `<ParallaxStage />` hỗ trợ 2 chế độ rõ ràng:
- **`layerMode="plate"`** *(dành cho 18 bối cảnh `illustrated_plate` & 6 nền `procedural_vector`)*:
  - Lớp nền: `layers/00_illustrated_base_plate.png` (hoặc `presets/preview_<variant>.png` khi đổi `sunset` / `night` / `burning_fall`) kích thước `1920×1080` hoặc overscan `2160×1215` để áp dụng `panX`, `zoom`, `shake` mượt mà không lộ mép.
  - Lớp sân khấu: `children` (Nhân vật `<CharacterRig />`, `<WeaponClashFX />`, đạo cụ SVG).
  - Lớp VFX trên cùng: `layers/05_fx_lighting.png` + hệ hạt rời tất định dùng `random(seed)` của Remotion (`snow`, `embers`, `bamboo_leaves`, `mist`) di chuyển nhanh hơn nền `1.25×` để tạo chiều sâu thị giác.
- **`layerMode="multilayer"`** *(dành cho Phòng Người dẫn Nhóm C từ `tao-nguoi-dan-ke-chuyen`)*:
  - `Z=0`: `layers/00_sky_backdrop.png` (`0.0×`)
  - `Z=1`: `layers/02_midground_arch.png` (`0.1×`)
  - `Z=2`: `wallSlot` (bìa sách, đạo cụ, thẻ 4 quy luật)
  - `Z=3`: `<CharacterRig slug="nguoi-dan-it" />`
  - `Z=4`: `layers/04_fg_frame_or_desk.png` (mặt bàn cắt alpha che gọn đáy thân Host)
  - `Z=5`: `layers/05_fx_lighting.png` (nón sáng đèn bàn & hơi nước miệng cốc)

### 2.2. `<CharacterRig />` & `<WeaponClashFX />` — Tái sử dụng template từ skill nhân vật
- Khởi tạo `src/components/CharacterRig.tsx` từ [CharacterRig.template.tsx](../.agents/skills/tao-nhan-vat-2d/resources/CharacterRig.template.tsx) (`Z = 0..13`) và `src/config/characterAnimations.ts` từ [characterAnimations.template.ts](../.agents/skills/tao-nhan-vat-2d/resources/characterAnimations.template.ts):
  - Hỗ trợ đầy đủ `archetype`, `x`, `yStand` (`950` ngoài sân khấu; `852` sau bàn Host), `scale`, `flipX`, `expression` (6 biểu cảm), `action` (15 trạng thái gồm `idle`, `talk`, `walk`, `walk_hop`, `nod`, `shake_head`, `shiver`, `startle`, `hit_recoil`, `enter`, `exit`, `prop_swing`, `point`, `wave`, `hold`), `handPose` (`none | grip | point | palm | hold`), `propType`, `showProp`, `talking`, `hasBeard`, `showMotionFx`, `stateStartFrame`, `stateDurationFrames`.
  - Đã có sẵn khóa đầu–tóc `unifiedHeadHairBlock`, bù lún cổ `neckSquashDropY`, độ trễ quán tính `headOverlapLagFrames`, chớp mắt `double-blink` lệch pha theo `random(slug)` và nhép thoại theo nhịp âm tiết.
- Cảnh giao đấu binh khí (`SC-02`, `SC-38`, `SC-39`): tắt `showMotionFx={false}` đúng pha chạm lưỡi và chèn `WeaponClashFX` (xem [WeaponClashFX.template.tsx](../.agents/skills/tao-nhan-vat-2d/resources/WeaponClashFX.template.tsx)) tại giao điểm lưỡi đao/kiếm kèm camera micro-shake `±5 px`.

### 2.3. `<HostStudio />` — Phòng Người Dẫn Hiện Đại
- Gói `<ParallaxStage layerMode="multilayer" />` cho `phong-nguoi-dan-ban-may-tinh` và `phong-nguoi-dan-ke-sach-go`.
- Đặt `<CharacterRig slug="nguoi-dan-it" archetype="modern_host" x={430} yStand={852} scale={1.08} />` nằm đúng kẹp sau lớp bàn `04_fg_frame_or_desk.png` (`Y_desk = 753 px`) theo [quy-chuan-nguoi-dan-va-phong-studio.md](../.agents/skills/tao-nguoi-dan-ke-chuyen/references/quy-chuan-nguoi-dan-va-phong-studio.md).
- Cung cấp prop `wallSlot` cố định vào vùng tường sạch **`X = 680..1240, Y = 248..753 px`**.

### 2.4. Trục thời gian và thẻ mở cảnh
- **`<TimelineScroll />`:** Khóa trục ngang tại `Y_axis = 736 px`, cuộn nền giấy kem `#EBDDC1`, hiển thị dải triều đại (Xuân Thu ➔ Bắc Tống ➔ Nam Tống ➔ Nguyên ➔ Minh ➔ Thanh) và nảy chân dung tròn `08_chan_dung_tron.png` bằng `spring()`.
- Đặt tên tác phẩm và niên đại trên trục, trên đạo cụ hoặc ở vùng giữa khung khi mở cảnh theo storyboard.

---

## 3. Pipeline Giọng Đọc Tự Động với VieNeu-TTS (Giọng Hải Đăng trên Mac) & Render

1. **Sinh Audio theo từng phân cảnh (Audio-First Workflow):**
   - Dùng `"$VIENEU_TTS_DIR/.venv/bin/python"` và `HF_HOME="$VIENEU_TTS_DIR/.hf-cache"` theo [kế hoạch sản xuất](./05-ke-hoach-san-xuat-vieneu-tts.md).
   - Gọi `Vieneu(mode="v3turbo")` (`48 kHz`) + `voice = tts.get_preset_voice("Hải Đăng")`.
   - Tách từng câu trong [kịch bản lời bình](./01-kich-ban-loi-binh-2200-nam.md) tại `../kich-ban/01-kich-ban-loi-binh-2200-nam.md` tính từ `video-remotion/`, lọc bỏ thẻ `[BGM]`, `[SFX]`, `*(ghi chú)*`, chuẩn hóa phát âm số năm & tên riêng Hán–Việt (vd: `473 TCN` → `"bốn trăm bảy mươi ba trước Công nguyên"`), chèn đúng khoảng lặng `[Ngắt Xs]` bằng buffer `0` ở `48 kHz`, xuất ra:
     - `public/audio/voiceover/SC-01.wav` .. `SC-43.wav` (chuẩn hóa độ lớn `-16 LUFS`, true peak `-1.5 dBTP` bằng `ffmpeg`).
     - `public/audio/voiceover/manifest.json` ghi chính xác `startMs`, `endMs`, `durationFrames` của từng câu thoại và từng cảnh.
2. **Tự động Đồng bộ `timings.ts`, mốc dựng & Nhép miệng (`talking`):**
   - Từ `manifest.json`, script tự sinh `src/config/timings.ts`; mốc từng câu trong manifest dùng để kích hoạt hình và SFX theo storyboard.
   - Cờ `talking={isSpeechActive(localFrame)}` trên `<CharacterRig />` tự bật/tắt đúng từng câu có tiếng nói (tắt miệng ngay khi vào khoảng `[Ngắt]`), giúp nhép miệng khớp khít `100%` với WAV mà không cần căn thủ công!
3. **Kiểm định Khung hình Tĩnh (`Still QC`) & Duyệt Studio:**
   - Preview độc lập từng chương: `npm run studio` (`Ch00ColdOpen` → `Ch08TongKet`).
   - Soi khung hình đỉnh động tác bằng [verify-states.mjs](../.agents/skills/tao-nhan-vat-2d/scripts/verify-states.mjs) hoặc `npx remotion still <CompId> --frame=<N>`.
4. **Xuất Video Hoàn chỉnh (`Render`):**
   - Render thử từng chương: `npx remotion render src/index.ts Ch01VietNuKiem out/ch01.mp4 --codec=h264 --crf=18`
   - Render bản Master `~24 phút`: `npx remotion render src/index.ts MasterVideo out/kim-dung-2200-nam-1080p.mp4 --codec=h264 --crf=18` *(hoặc render rời 9 chương rồi ghép `ffmpeg -f concat` không nén lại để an toàn bộ nhớ và dễ sửa lẻ từng chương)*.
