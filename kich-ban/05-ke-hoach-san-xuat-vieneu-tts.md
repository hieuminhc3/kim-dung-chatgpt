# KẾ HOẠCH SẢN XUẤT CHI TIẾT — TOÀN CẢNH 2.200 NĂM VŨ TRỤ KIM DUNG
## Pipeline Audio-First trên macOS: VieNeu-TTS v3 Turbo (`Hải Đăng` 48 kHz) + 2D Skills + Remotion 4.x

- **Sản phẩm đầu ra:** Video YouTube `1920 × 1080 px`, `30 fps`, thời lượng **`~24:00`** (`43.204 frames`, đồng bộ tự động theo độ dài WAV thực tế; bản nháp ban đầu ước tính `~34:00`), âm thanh `48 kHz · -16 LUFS`, chuẩn **Bản Tam Liên**.
- **Hạ tầng sản xuất**
  - **VieNeu-TTS:** Môi trường Python và cache mô hình nằm trong thư mục bên cạnh `../vieneu-tts/`. Mẫu giọng Hải Đăng được lưu tại `../vieneu-tts/thuyet-minh-vieneu-tts-hai-dang.wav`.
  - **Remotion 4.x:** Khởi tạo tại `video-remotion/` trong workspace `kim-dung-chatgpt`, theo [kiến trúc Remotion](./04-kien-truc-remotion.md).
  - **Tài nguyên 2D:** Script, template và spec mẫu nằm trong `.agents/skills/`. Xem [danh mục tài nguyên](./03-danh-muc-nhan-vat-boi-canh-2d.md) để nhập hoặc dựng lại rig.
- Chạy lệnh khởi tạo, lệnh TTS thử và các script tạo 2D từ gốc workspace. Các lệnh FFmpeg xử lý WAV theo cảnh, lệnh Studio và lệnh render chạy từ `video-remotion/`.

---

## TỔNG QUAN 6 GIAI ĐOẠN (AUDIO-FIRST WORKFLOW)

> **Nguyên tắc vàng:** **Làm Giọng đọc (VieNeu-TTS) TRƯỚC khi khóa animation Remotion.** Khi đã có WAV từng cảnh `SC-01.wav .. SC-43.wav` và `manifest.json` ghi chính xác mili-giây từng câu thoại, toàn bộ `timings.ts`, mốc dựng hình/SFX và nhép miệng `talking` trên `<CharacterRig />` sẽ khớp `100%` tự động — không bao giờ phải cắt ghép hay căn chỉnh thủ công.

| Giai đoạn | Mục tiêu chính | Đầu ra bàn giao (Deliverables) | Ước lượng công sức |
| :--- | :--- | :--- | :--- |
| **GĐ 0** | Dựng hạ tầng & Script tự động TTS | `scripts/generate-tts.py`, bộ từ điển chuẩn hóa Hán–Việt, symlink `public/` | ~0.5 buổi |
| **GĐ 1** | **Audio-First:** Tạo trọn bộ giọng `Hải Đăng` (43 cảnh) | `SC-01.wav .. SC-43.wav` (`-16 LUFS`), `manifest.json`, `timings.ts` | ~1 buổi |
| **GĐ 2** | Sản xuất toàn bộ Asset 2D (Nhân vật, Phòng Host, Bối cảnh, Đạo cụ) | 2 Phòng Host, 25 Rig Tier 1, 32 Tier 2, 24 Bối cảnh, ~27 Đạo cụ SVG & 3 Linh thú | ~3–4 buổi |
| **GĐ 3** | Chuẩn bị BGM & SFX theo 9 chương | 9 track BGM cổ phong + ~25 SFX chuẩn hóa âm lượng | ~0.5 buổi |
| **GĐ 4** | Lập trình Remotion & Dựng **Vertical Slice (`Ch00`)** → `Ch01..Ch08` | 6 Component mới + 9 Chapter TSX + `MasterVideo.tsx` | ~3–4 buổi |
| **GĐ 5** | QC hình/tiếng & Render từng chương → Ghép Master | `out/ch00.mp4 .. ch08.mp4` + `out/kim-dung-2200-nam-1080p.mp4` + Chapters YouTube | ~1 buổi |

---

## GIAI ĐOẠN 0: CHUẨN BỊ HẠ TẦNG & SYMLINK TÀI NGUYÊN

1. **Tạo cấu trúc thư mục & symlink cho Remotion:**
   - Khởi tạo Remotion bằng `node .agents/skills/tao-nhan-vat-2d/scripts/init-remotion.mjs --project video-remotion`. Script tạo `video-remotion/public/boi-canh` → `../../boi-canh` và `video-remotion/public/nhan-vat` → `../../nhan-vat`.
   - Tạo `boi-canh/` và `nhan-vat/` tại gốc workspace trước khi xuất tài nguyên.
   - Tạo sẵn các thư mục `video-remotion/public/dao-cu`, `video-remotion/public/audio/{bgm,sfx,voiceover}`, `video-remotion/scripts`, `video-remotion/src/chapters`, `video-remotion/src/config`.
2. **Xác thực nhanh VieNeu-TTS (Smoke Test 1 câu):**
   Chạy kiểm tra bằng Python của VieNeu-TTS sau khi tạo thư mục đích ở bước 1. Đặt `VIENEU_TTS_DIR` theo nơi cài nếu môi trường nằm ở vị trí khác.
   ```bash
   VIENEU_TTS_DIR="${VIENEU_TTS_DIR:-$(cd ../vieneu-tts && pwd)}"
   HF_HOME="$VIENEU_TTS_DIR/.hf-cache" \
   "$VIENEU_TTS_DIR/.venv/bin/python" -c '
   from vieneu import Vieneu
   tts = Vieneu(mode="v3turbo")
   voice = tts.get_preset_voice("Hải Đăng")
   audio = tts.infer(text="Năm bốn trăm bảy mươi ba trước Công nguyên, hành trình hai ngàn hai trăm năm võ học Kim Dung chính thức bắt đầu.", voice=voice, max_chars=256, silence_p=0.15)
   tts.save(audio, "video-remotion/public/audio/voiceover/_smoke_test.wav")
   '
   ```

---

## GIAI ĐOẠN 1: PIPELINE TẠO GIỌNG ĐỌC `HẢI ĐĂNG` BẰNG VIENEU-TTS (`48 kHz`)

### Bước 1.1. Tách kịch bản thành dữ liệu cấu trúc (`voiceover-script.json`)
Viết script `video-remotion/scripts/generate-tts.py` đọc trực tiếp từ [01-kich-ban-loi-binh-2200-nam.md](./01-kich-ban-loi-binh-2200-nam.md) ở `../kich-ban/` tính từ `video-remotion/`. Xác định đường dẫn đầu vào theo vị trí script để có thể chạy từ thư mục bất kỳ. Ánh xạ từng đoạn vào đúng 43 cảnh (`SC-01` → `SC-43`):
- **Lọc sạch thẻ điều khiển:** Xóa `[BGM: ...]`, `[SFX: ...]`, ghi chú sắc thái `*(Trầm giọng)*` và ký tự Markdown (`**`, `*`, `` ` ``).
- **Tách câu tối ưu cho VieNeu-TTS:**
  - Mỗi câu đầu vào giữ gọn **`≤ 220 ký tự`** (an toàn dưới ngưỡng `max_chars=256` của `v3turbo` để tránh hiện tượng nuốt chữ hoặc lặp âm cuối câu).
  - Bảo toàn đúng vị trí từng thẻ `[Ngắt Xs]` thành đối tượng `{ "type": "pause", "seconds": X }` (sẽ chèn buffer `np.zeros(int(48000 * X))` khi ghép WAV cảnh).
- **Bộ từ điển chuẩn hóa phát âm tiếng Việt (`pronunciation_map`) — Rất quan trọng với truyện Kim Dung:**
  - **Năm & Số liệu:**
    - `473 TCN` → `"bốn trăm bảy mươi ba trước Công nguyên"`, `494 TCN` → `"bốn trăm chín mươi tư trước Công nguyên"`
    - `2.200 năm` → `"hai ngàn hai trăm năm"`, `1.500 năm` → `"một ngàn năm trăm năm"`
    - `1090`, `1093`, `1127`, `1259`, `1273`, `1368`, `1630`, `1644`, `1669`, `1753`, `1758`, `1770`, `1780` → chuyển sang chữ tiếng Việt đầy đủ (vd: `"một nghìn hai trăm bảy mươi ba"`) để TTS không đọc rời từng chữ số.
    - `100 / 100` → `"một trăm trên một trăm"`, `14/18` → `"mười bốn trên mười tám"`, `12/18` → `"mười hai trên mười tám"`.
  - **Từ vay mượn & Tên riêng dễ đọc lệch:**
    - `Nerchinsk` → `"Nơ-chin-xcơ"` (hoặc `"Niết-bố-sở"` nếu muốn thuần Hán–Việt cổ phong)
    - `lo-fi` → bỏ vì nằm trong thẻ `[BGM]`
    - `Thảng Thi Kiếm Pháp`, `Tây Tử phủ tâm`, `Tĩnh Khang chi sỉ`, `Lục Mạch Thần Kiếm`, `Bát Hoang Lục Hợp Duy Ngã Độc Tôn Công`, `Vũ Mục Di Thư`, `Hồng Y Đại Pháo`: kiểm tra nghe thử riêng 1 file `_glossary_test.wav` trước khi chạy batch toàn bộ 43 cảnh!

### Bước 1.2. Sinh WAV từng câu & Ghép theo từng Phân cảnh (`SC-01.wav .. SC-43.wav`)
- **Thông số `tts.infer()` khuyến nghị cho giọng kể chuyện truyền cảm `Hải Đăng`:**
  - `voice = tts.get_preset_voice("Hải Đăng")`
  - `temperature = 0.72` *(ổn định, giảm biến thiên giọng thất thường giữa các câu dài)*
  - `top_k = 25`, `top_p = 0.92`, `repetition_penalty = 1.2`, `denoise = True`
  - `max_chars = 256`, `silence_p = 0.12` *(khoảng lặng nhẹ tự nhiên giữa mệnh đề)*
  - **Điều chỉnh nhịp độ nếu giọng đọc hơi nhanh:** Vì mẫu thử `thuyet-minh-vieneu-tts-hai-dang.wav` đạt `~250 wpm` khi đọc liền mạch, áp dụng 2 kỹ thuật giữ nhịp kể chuyện trầm rãi (`~160–175 wpm` hiệu dụng):
    1. Thêm dấu phẩy/chấm lửng hợp lý ở các vế dài & chèn nghỉ `0.35s` giữa hai câu liền kề + giữ đủ `[Ngắt 0.8s..2.0s]` giữa các ý.
    2. Nếu cần chậm thêm nhẹ (`0.93× – 0.95×`) mà không méo cao độ, dùng filter `ffmpeg -af "atempo=0.94"` ở bước hậu kỳ (hoặc nghe mẫu `Ch00` trước để quyết định giữ `1.0×` nguyên bản hay `0.94×`).
- **Cơ chế Cache & Tái sinh cục bộ (Incremental Cache):**
  - Lưu file từng câu dạng `cache_tts/SC-01_001.wav` kèm mã băm MD5 của câu text.
  - Khi nghe QC thấy 1 câu đọc vấp/lệch ngữ điệu, chỉ cần sửa đúng câu đó (hoặc đổi `seed`/dấu câu) rồi chạy lại script → chỉ mất **3 giây** sinh lại đúng 1 câu, không bao giờ phải chạy lại cả 24 phút!

### Bước 1.3. Chuẩn hóa Âm lượng Broadcast (`FFmpeg 8.0`) & Tự sinh `timings.ts`
1. **Chuẩn hóa âm thanh từng cảnh (`48 kHz`, chuẩn YouTube `-16 LUFS`):**
   ```bash
   ffmpeg -y -i raw/SC-01.wav \
     -af "highpass=f=60,loudnorm=I=-16:TP=-1.5:LRA=9" \
     -ar 48000 -ac 1 -c:a pcm_s16le public/audio/voiceover/SC-01.wav
   ```
2. **Tự động xuất dữ liệu khớp khung hình cho Remotion:**
   Script đọc độ dài thực tế (mili-giây) của từng `SC-XX_YYY.wav` và các khoảng `[Ngắt]`, tự động ghi hai tệp:
   - `public/audio/voiceover/manifest.json`: danh sách `SC-01..SC-43` gồm `durationMs`, `durationFrames = Math.ceil(durationMs / 1000 * 30)`, và mảng `utterances: [{ text, startFrame, endFrame }]`.
   - `src/config/timings.ts`: hằng số `SCENE_DURATIONS` và `CHAPTER_DURATIONS` chính xác đến từng frame.

### Bước 1.4. Kiểm định Giọng đọc (Audio QC — Bắt buộc trước khi qua GĐ 4)
- Nghe kiểm tra toàn bộ 9 file nối thử theo chương (`_preview_ch00.wav .. _preview_ch08.wav`).
- Kiểm tra 4 tiêu chí: (1) Không sai phát âm tên riêng/tuyệt học Kim Dung; (2) Không có tiếng rè/lặp từ cuối câu (`babble`); (3) Khoảng nghỉ chuyển cảnh đủ độ lắng (đặc biệt đoạn Tương Dương 1273 và Freeze-frame Tuyết Sơn 1780); (4) Độ lớn giọng đọc đồng đều xuyên suốt 9 chương.

---

## GIAI ĐOẠN 2: SẢN XUẤT TÀI NGUYÊN 2D (3 LUỒNG SONG SONG)

> **Lưu ý quan trọng:** Do dự án chạy theo tiến độ **Vertical Slice**, ưu tiên dựng **Lô 1 (Phục vụ `Ch00ColdOpen` — 4 cảnh đầu)** trước để sớm ghép với WAV `SC-01..SC-04` và duyệt trọn bộ chất lượng hình–tiếng trên Remotion Studio.

### Luồng 2A: Bộ Người dẫn & 2 Phòng Studio (`tao-nguoi-dan-ke-chuyen`)
1. Chép [mẫu người dẫn](../.agents/skills/tao-nguoi-dan-ke-chuyen/examples/nguoi-dan-it.character.spec.json) và [mẫu phòng](../.agents/skills/tao-nguoi-dan-ke-chuyen/examples/phong-nguoi-dan.room.spec.json) sang các đường dẫn sau tại gốc workspace.
   - `nhan-vat/nguoi-dan-it/nguoi-dan-it.spec.json`
   - `boi-canh/phong-nguoi-dan-ban-may-tinh/phong-nguoi-dan-ban-may-tinh.spec.json`
   - `boi-canh/phong-nguoi-dan-ke-sach-go/phong-nguoi-dan-ke-sach-go.spec.json` (tông tường xám nâu ấm, `centerWallProp: "none"`).
2. Chạy `node .agents/skills/tao-nguoi-dan-ke-chuyen/scripts/build-storyteller-bundle.mjs --char-spec ... --room-spec ...` cho cả 2 phòng.
3. **Visual QC bắt buộc:** Mở xem `bang-tong-hop-nguoi-dan-it.png` và `qc_with_character_50pct.png` xác nhận Host ngồi gọn sau bàn `Y_desk = 753 px` tại `Y_stand = 852, scale = 1.08`.

### Luồng 2B: Bộ Nhân vật 2D (`tao-nhan-vat-2d`)
- **Lô 1 (cho `Ch00`):** `a-thanh`, `linh-nuoc-ngo`, `ho-phi`, `mieu-nhan-phuong`, `kim-dung` (Tier 2).
- **Lô 2 (Ch1–Ch3):** `tay-thi`, `kieu-phong` (dùng sẵn mẫu [kieu-phong.spec.json](../.agents/skills/tao-nhan-vat-2d/examples/kieu-phong.spec.json) + bổ sung `prop_broken_arrow.png`), `doan-du`, `hu-truc`, `vo-danh-than-tang`, `quach-tinh-tre`, `quach-tinh-gia`, `hoang-dung-tre`, `hoang-dung-gia` + `duong-qua`, `tieu-long-nu` (nhập hoặc dựng từ spec mẫu) + 11 chân dung tròn Tier 2 + `linh-mong-co`.
- **Lô 3 (Ch4–Ch8):** `truong-tam-phong`, `truong-vo-ky`, `lenh-ho-xung`, `dong-phuong-bat-bai`, `thach-pha-thien`, `dich-van`, `ly-van-tu`, `vi-tieu-bao`, `vua-khang-hy`, `ho-nhat-dao` + 20 chân dung tròn Tier 2 + `linh-nha-thanh`.
- Chạy batch `render-character.js` + `verify-rig.mjs` và kiểm tra trực quan từng `bang-tong-hop-<slug>.png` cho 25 nhân vật Tier 1.

### Luồng 2C: Bộ 24 Bối cảnh còn lại (`tao-boi-canh-2d`) + Đạo cụ SVG & 3 Linh thú
1. **6 bối cảnh `procedural_vector` (nhanh, chạy 1 lượt ~1 phút):**
   Tạo 6 `.spec.json` (`truc-thoi-gian-xuan-thu`, `truc-thoi-gian-tong-nguyen`, `truc-thoi-gian-nguyen-minh`, `truc-thoi-gian-minh-thanh`, `cuon-giay-toan-canh-mat-go`, `nen-toi-trung-bay-bao-khi`) → chạy `build-background.mjs` + `verify-background.mjs`.
2. **18 bối cảnh `illustrated_plate` (chia 4 lô, mỗi lô 4–5 cảnh):**
   - **Lô 1 (cho `Ch00` & `Ch01`):** `dinh-vien-cau-da-ho-sen`, `vach-nui-tuyet-bien-may`, `rung-truc-nang-suong`.
   - **Lô 2 (Ch2–Ch3):** `ban-do-lich-su-vung-lanh-tho`, `san-chua-thieu-lam`, `thanh-tuong-duong` (`day_siege` + `burning_fall`), `noi-that-nha-go-dem-tuyet`, `thao-nguyen-mong-co`, `dinh-nui-bien-may-hoang-hon`, `vach-da-suong-may-tuyet-tinh`, `chan-nui-tuyet-co-tung`, `noi-that-lo-ren-anh-lua`.
   - **Lô 3 (Ch4–Ch5):** `san-dai-dien-vo-dang`, `noi-dien-hac-moc-nhai-dem`, `thach-that-bia-da-duoc-lua`, `thanh-co-sa-mac-tay-vuc`.
   - **Lô 4 (Ch6–Ch8):** `noi-dien-hoang-cung-nha-thanh` (`day` + `night`), `dai-canh-nui-may-cam-montage`.
   - Với mỗi cảnh: gọi `image-generator` theo [prompt-templates.md](../.agents/skills/tao-boi-canh-2d/resources/prompt-templates.md) → chạy `build-background.mjs` + `verify-background.mjs` → **Visual QC `qc_with_character_50pct.png`**.
3. **Đạo cụ & Linh thú:** Dựng đạo cụ SVG (kệ 15 bộ truyện, Hồng Y Đại Pháo, 8 lá cờ môn phái...) lưu vào `video-remotion/public/dao-cu/`; sinh 2 linh thú PNG cho `video-remotion/public/dao-cu/con-vat/` (`bach-vien-vuon-trang.png`, `de-trang-a-thanh.png`). Riêng câu đối `SC-04`, mặt cắt Đồ Long – Ỷ Thiên & 3 bí kíp (`SC-18`, `SC-22`), và rồng vàng Hàng Long (`SC-11`) đã được dựng trực tiếp bằng component TSX/SVG (`ParchmentScroll`, `ForgeSecrets.tsx`, `HangLongPalm.tsx`), thay thế 5 file tĩnh đã gỡ (`cau-doi-14-bo-truyen.svg`, `do-long-dao-doc.svg`, `y-thien-kiem-doc.svg`, `bo-3-bi-kip-trong-dao-kiem.svg`, `rong-vang-hang-long-bay.png`).

---

## GIAI ĐOẠN 3: BGM & SFX (ÂM THANH NỀN & HIỆU ỨNG)

- **9 bản nhạc nền (BGM) không bản quyền / cổ phong chuẩn hóa `-26 LUFS` (tự duck xuống `-32 LUFS` khi giọng Hải Đăng đọc):**
  1. `bgm_cold_open.mp3` (gió tuyết + đàn tranh kịch tính)
  2. `bgm_host_lofi.mp3` (tiêu trúc + guitar mộc ấm áp cho phòng Host)
  3. `bgm_xuan_thu.mp3` (sáo trúc cổ đại trong trẻo)
  4. `bgm_bac_tong_epic.mp3` (trống trận sử thi + chuông chùa)
  5. `bgm_bi_thuong.mp3` (nhị hồ solo cho Nhạn Môn Quan & Đêm Tương Dương)
  6. `bgm_xa_dieu.mp3` (hào sảng thảo nguyên & Hoa Sơn)
  7. `bgm_tieu_ngao.mp3` (hợp tấu cầm – tiêu phóng khoáng)
  8. `bgm_bi_an_u_toi.mp3` (thạch thất Hiệp Khách Đảo & Liên Thành Quyết)
  9. `bgm_thanh_tri_va_ket.mp3` (cung đình châm biếm Lộc Đỉnh Ký → giao hưởng cao trào Đại cảnh kết)
- **Nhóm SFX cốt lõi (`public/audio/sfx/`, chuẩn hóa `-14 dB` peak):** kiếm/trúc xé gió, giao kiếm kim loại, rồng gầm, chuông chùa, trống trận, lửa cháy & cổng thành sập, búa rèn, đại bác Hồng Y nổ, xúc xắc lách cách, bão tuyết rít, tiếng lật giấy & bật công tắc đèn bàn.

---

## GIAI ĐOẠN 4: LẬP TRÌNH REMOTION & DỰNG CẢNH THEO CHƯƠNG

### Bước 4.1. Xây dựng 4 Component Lõi (Mở rộng `video-remotion/src/components/`)
1. `ParallaxStage.tsx`: hỗ trợ `layerMode="plate"` (2 lớp + overscan pan/zoom/shake + hạt VFX tất định `random(seed)`) và `layerMode="multilayer"` (4 lớp phòng Host).
2. `HostStudio.tsx`: khóa `Y_desk = 753 px`, đặt `nguoi-dan-it` tại `Y_stand = 852, scale = 1.08`, cung cấp `wallSlot` tại `X = 680..1240, Y = 248..753`.
3. `TimelineScroll.tsx`: trục ngang `Y_axis = 736 px`, dải triều đại, chân dung tròn `spring()`.
4. `AudioController.tsx`: phát `SC-XX.wav` giọng Hải Đăng, tự duck BGM `-12 dB` theo `speechIntervals` và kích nổ SFX đúng frame.

Đối chiếu mốc câu trong `manifest.json` với bảng kích hoạt của storyboard để chốt frame cho hình và SFX. Đặt thẻ chữ trong bố cục chính của cảnh.

### Bước 4.2. Cột mốc kiểm định quan trọng — **Vertical Slice (`Ch00ColdOpen`)**
- Lắp ráp hoàn chỉnh **Chương Mở đầu (`SC-01`..`SC-04`, ~3 phút)** trước tiên (bao gồm đủ 4 dạng cảnh đại diện của cả video: sân khấu cổ trang `A3`, giao đấu `<WeaponClashFX />` + tuyết `A1`, Phòng Host `C` và các khung hồi chiếu, và Cuộn giấy `D2`).
- Chạy `npm run studio` + render `out/ch00.mp4` để bạn **xem và duyệt trực tiếp** giọng `Hải Đăng`, nhịp lời bình, độ nổi nhân vật và chuyển động camera.
- Chốt xong phong cách ở `Ch00` rồi mới nhân bản lắp ráp nhanh 8 chương còn lại (`Ch01VietNuKiem` → `Ch08TongKet`) và ghép vào `MasterVideo.tsx`.

---

## GIAI ĐOẠN 5: KIỂM ĐỊNH CHẤT LƯỢNG (QC) & RENDER MASTER

1. **Kiểm tra TypeScript & Still QC tự động:**
   - Chạy `npm run typecheck` đảm bảo `0` lỗi kiểu.
   - Trích xuất ít nhất **2 khung hình tĩnh/cảnh** (~86 ảnh QC) bằng `npx remotion still` tại các frame đỉnh động tác (đặc biệt `SC-02`, `SC-03`, `SC-11`, `SC-19`, `SC-26`, `SC-31`, `SC-38`, `SC-39`, `SC-42`) để soi: không hở khớp cổ, Host không chìm sau bàn, thẻ chữ nằm trong vùng an toàn, không vỡ hình overscan.
2. **Chiến lược Render an toàn trên macOS (Render theo từng chương → Ghép Lossless):**
   Thay vì render liền 1 lệnh `43.204 frames` dễ gặp rủi ro bộ nhớ hoặc phải render lại từ đầu khi sửa 1 lỗi nhỏ ở cuối video, ta render độc lập từng chương rồi ghép tức thì bằng `ffmpeg`:
   ```bash
   mkdir -p out
   : > out/concat_list.txt
   # Render từng chương theo thứ tự và ghi tên file tương đối với out/
   for comp in Ch00ColdOpen Ch01VietNuKiem Ch02ThienLong Ch03XaDieuThanDieu Ch04YThienTieuNgao Ch05OcDaoGiauNghe Ch06DaiBacLocDinh Ch07TuyetSonPhiHo Ch08TongKet; do
     chapter=$(printf '%.4s' "$comp" | tr '[:upper:]' '[:lower:]')
     npx remotion render src/index.ts "$comp" "out/$chapter.mp4" \
       --codec=h264 --crf=18 --audio-codec=aac --audio-bitrate=256k || exit 1
     printf "file '%s.mp4'\n" "$chapter" >> out/concat_list.txt
   done

   # Ghép 9 chương thành bản Master 1080p không nén lại (chỉ mất ~5 giây)
   ffmpeg -f concat -safe 0 -i out/concat_list.txt -c copy out/kim-dung-2200-nam-1080p.mp4
   ```
3. **Bàn giao Xuất bản YouTube:**
   - Tự động xuất file `out/youtube-chapters.txt` từ `timings.ts` (đúng mốc `00:00` → `24:00` thực tế sau khi có WAV) để dán thẳng vào mô tả YouTube.
   - Kiểm tra 1 lượt âm thanh cuối bằng `ffprobe` & `ffmpeg -af ebur128` xác nhận bản Master đạt chuẩn `1920×1080 @ 30fps`, `48 kHz`, `-16 ± 1 LUFS`.

---

## HÀNH ĐỘNG TIẾP THEO ĐỀ XUẤT (BẮT ĐẦU NGAY)

1. **Bước 1 ngay lập tức:** Viết script `video-remotion/scripts/generate-tts.py` và chạy **test giọng `Hải Đăng` trên bộ từ điển Hán–Việt + `Ch00ColdOpen` (`SC-01..SC-04`)** để bạn nghe duyệt chất lượng giọng, tốc độ và cách đọc tên riêng Kim Dung.
2. **Bước 2:** Dựng **Lô 1 Asset 2D** (Host `nguoi-dan-it` + 2 Phòng Studio + 4 nhân vật `Ch00` + 3 bối cảnh `Ch00`).
3. **Bước 3:** Lắp ráp & render thử **Vertical Slice `out/ch00.mp4` (~3 phút)** làm chuẩn vàng trước khi chạy hàng loạt cho 8 chương còn lại.
