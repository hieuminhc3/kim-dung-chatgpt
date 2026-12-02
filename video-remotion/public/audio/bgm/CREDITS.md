# Nhạc nền (BGM) & Bản quyền — Toàn cảnh 2.200 năm Vũ trụ Kim Dung

Toàn bộ 14 bản nhạc nền trong thư mục `public/audio/bgm/` đều là nhạc cụ thật / hòa âm giao hưởng phong cách kiếm hiệp Á Đông (cổ tranh, nhị hồ, sáo trúc/tiêu, tỳ bà, trống trận, đàn dây Á Đông), thay thế hoàn toàn 11 file nhạc tổng hợp sóng sine cũ từ `scripts/compose-bgm.py`.

## Chuẩn kỹ thuật âm thanh đồng nhất
- **Định dạng:** MP3 CBR `192 kbps`, `48.000 Hz`, Stereo (`2ch`) — đồng bộ gốc với lời bình WAV `48 kHz` và pipeline Remotion/FFmpeg.
- **Chuẩn hóa âm lượng:** Lọc sub-rumble `highpass=35Hz`, cân bằng tuyến tính đồng đều mức **`-23.2` đến `-23.7 LUFS`** (độ lệch tối đa `0.5 LU`) trên toàn bộ 14 track, True Peak **`<= -3.1 dBFS`** (tuyệt đối không clip, giữ trọn dải động nhạc cụ).
- **Tương quan với lời bình:** Lời bình (`SC-01..43.wav`) ở mức `-16.4` đến `-16.0 LUFS` → nhạc nền ở mức `-23.2 LUFS` khi kết hợp `baseVolume` (`0.48–0.64`) và auto-ducking theo khoảng thoại sẽ đảm bảo lời đọc trong rõ, giàu không khí kiếm hiệp.

---

## Danh mục 14 bản nhạc & Ánh xạ theo chương

| # | Tệp (`public/audio/bgm/`) | Tên bản gốc | Tác giả | Giấy phép | Phạm vi sử dụng |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | `bgm_wuxia2_guzheng_pipa.mp3` | Wuxia2 (Guzheng & Pipa) | PeriTune (Sei Mutsuki) | CC BY 4.0 | **Ch00** (`SC-01–02`: Mở đầu A Thanh & Tuyết Sơn); **Ch04** (`SC-25–26`: Tiếu Ngạo Giang Hồ — Độc Cô Cửu Kiếm & Quỳ Hoa) |
| 2 | `bgm_taohua.mp3` | Taohua | PeriTune (Sei Mutsuki) | CC BY 4.0 | **Host Studio Theme**: **Ch00** (`SC-03–04`), **Ch03** (`SC-20`), **Ch04** (`SC-24`) |
| 3 | `bgm_yt_sao_meo.mp3` | Sao Meo | Doug Maxwell / Zac Zinger | YouTube Audio Library | **Ch01** (`SC-05–08`: Việt Nữ Kiếm — Xuân Thu, rừng trúc A Thanh) |
| 4 | `bgm_wuxia.mp3` | Wuxia | PeriTune (Sei Mutsuki) | CC BY 4.0 | **Ch02** (`SC-09–11`: Thiên Long Bát Bộ — Hoàng kim nội lực Bắc Tống) |
| 5 | `bgm_yt_lau_tzu_ehru.mp3` | Lau Tzu Ehru | Doug Maxwell | YouTube Audio Library | **Ch02** (`SC-12–13`: Nhạn Môn Quan & Tĩnh Khang); **Ch03** (`SC-18–19`: Lò rèn Đồ Long & Thành Tương Dương thất thủ) |
| 6 | `bgm_twilight_gallop.mp3` | Twilight Gallop | PeriTune (Sei Mutsuki) | CC BY 4.0 | **Ch03** (`SC-14–17`: Anh Hùng Xạ Điêu & Thần Điêu Hiệp Lữ — Thảo nguyên, Hoa Sơn, Tương Dương 1259) |
| 7 | `bgm_shenxian.mp3` | Shenxian | PeriTune (Sei Mutsuki) | CC BY 4.0 | **Ch04** (`SC-21–23`: Ỷ Thiên Đồ Long Ký — Thiếu Lâm, Võ Đang, Trương Vô Kỵ, lập nhà Minh) |
| 8 | `bgm_eastern_thought.mp3` | Eastern Thought | Kevin MacLeod | CC BY 4.0 | **Ch05** (`SC-27–30`: Hiệp Khách Hành, Liên Thành Quyết, Bạch Mã Khiếu Tây Phong) |
| 9 | `bgm_wuxia2.mp3` | Wuxia2 | PeriTune (Sei Mutsuki) | CC BY 4.0 | **Ch06** (`SC-31–32`: Bích Huyết Kiếm — Đại bác Hồng Y Ninh Viễn & Giáp Thân 1644) |
| 10 | `bgm_folk_chinese.mp3` | Folk Chinese | PeriTune (Sei Mutsuki) | CC BY 4.0 | **Ch06** (`SC-33–35`: Uyên Ương Đao & Lộc Đỉnh Ký — Vi Tiểu Bảo) |
| 11 | `bgm_spirit_steeds.mp3` | Spirit Steeds | PeriTune (Sei Mutsuki) | CC BY 4.0 | **Ch07** (`SC-36–37`: Thư Kiếm Ân Cừu Lục & Phi Hồ Ngoại Truyện — thời Càn Long) |
| 12 | `bgm_ishikari_lore.mp3` | Ishikari Lore | Kevin MacLeod | CC BY 4.0 | **Ch07** (`SC-38–39`: Tuyết Sơn Phi Hồ — tỉ thí trời tuyết, tắt hẳn vào khoảng lặng đóng băng cuối SC-39) |
| 13 | `bgm_wuxia3_healing.mp3` | Wuxia3 (Healing) | PeriTune (Sei Mutsuki) | CC BY 4.0 | **Ch08** (`SC-40–41`: Tổng kết 4 Quy luật Suy tàn; `SC-43`: Chữ Hiệp & lời chào kết Host) |
| 14 | `bgm_wuxia3.mp3` | Wuxia3 | PeriTune (Sei Mutsuki) | CC BY 4.0 | **Ch08** (`SC-42`: Đại cảnh Quần hùng 2.200 năm — cao trào dàn nhạc hào hùng cùng motif với `Wuxia3 Healing`) |

---

## Mẫu ghi nguồn bắt buộc (Attribution cho mô tả YouTube / Credits)

> **Lưu ý chỉnh sửa theo CC BY 4.0 (Mục 3(a)(1)(C)):** Toàn bộ 12 bản nhạc CC BY 4.0 đã được hậu kỳ lọc tần số siêu trầm (`highpass=35Hz`), chuẩn hóa âm lượng về `-23.5 LUFS` (192 kbps MP3, 48 kHz stereo), cắt đoạn/lặp và trộn hạ âm lượng tự động (ducking) dưới lời bình video.

### 1. PeriTune (CC BY 4.0)
Tất cả 10 bản nhạc của **PeriTune (Sei Mutsuki)** phát hành trước tháng 02/2026 theo giấy phép **Creative Commons Attribution 4.0 International (CC BY 4.0)** (`https://peritune.com/about/`). Lưu ý: Không đăng ký Content ID cho bản nhạc gốc.

```text
Music by PeriTune (Sei Mutsuki) — https://peritune.com/
Tracks: Wuxia, Wuxia2, Wuxia2 (Guzheng & Pipa), Wuxia3, Wuxia3 (Healing), Taohua, Shenxian, Folk Chinese, Twilight Gallop, Spirit Steeds
Licensed under Creative Commons: By Attribution 4.0 International (CC BY 4.0)
https://creativecommons.org/licenses/by/4.0/
Modifications: Filtered (highpass 35Hz), loudness-normalized (-23.5 LUFS), trimmed and ducked for narration.
```

Nguồn trực tiếp:
- `Wuxia`: https://peritune.com/wuxia/
- `Wuxia2` & `Wuxia2 (Guzheng & Pipa)`: https://peritune.com/wuxia2/
- `Wuxia3` & `Wuxia3 (Healing)`: https://peritune.com/wuxia3/
- `Taohua`: https://peritune.com/taohua/
- `Shenxian`: https://peritune.com/shenxian/
- `Folk Chinese`: https://peritune.com/folk_chinese/
- `Twilight Gallop`: https://peritune.com/twilight_gallop
- `Spirit Steeds`: https://peritune.com/spirit_steeds

### 2. Kevin MacLeod / Incompetech (CC BY 4.0)
```text
"Eastern Thought", "Ishikari Lore"
Kevin MacLeod (incompetech.com)
Licensed under Creative Commons: By Attribution 4.0 License
http://creativecommons.org/licenses/by/4.0/
Modifications: Filtered (highpass 35Hz), loudness-normalized (-23.5 LUFS), trimmed and ducked for narration.
```

### 3. YouTube Audio Library
```text
"Sao Meo" — Doug Maxwell / Zac Zinger (YouTube Audio Library)
"Lau Tzu Ehru" — Doug Maxwell (YouTube Audio Library)
```
