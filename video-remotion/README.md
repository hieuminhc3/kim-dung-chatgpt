# Toàn cảnh 2.200 năm vũ trụ Kim Dung

Project Remotion 4.x dựng 43 cảnh trong 9 chương từ kịch bản [lời bình](../kich-ban/01-kich-ban-loi-binh-2200-nam.md) và [storyboard](../kich-ban/02-bang-phan-canh-storyboard.md). `public/nhan-vat` và `public/boi-canh` trỏ đến các bộ tài nguyên ở gốc workspace.

## Giọng Hải Đăng và mốc dựng

Từ gốc workspace, dùng môi trường VieNeu-TTS cục bộ. `VIENEU_TTS_DIR` có thể trỏ sang một bản cài khác. Mặc định là `../vieneu-tts/`.

```bash
tts_dir="${VIENEU_TTS_DIR:-$PWD/../vieneu-tts}"
HF_HOME="$tts_dir/.hf-cache" "$tts_dir/.venv/bin/python" video-remotion/scripts/generate-tts.py \
  --glossary-test --scenes all --tempo 0.94 --preview-chapters
"$tts_dir/.venv/bin/python" video-remotion/scripts/check-audio.py
```

`generate-tts.py` ghi kịch bản đã tách trong `cache_tts/voiceover-script.json` và xuất WAV 48 kHz cùng `manifest.json`. `timings.ts` và mốc từng chương được tính từ số mẫu thật. Khi cần đọc lại một câu, thêm `--refresh-chunk SC-04_005` và chọn `--scenes SC-04` với cùng tham số tốc độ. Cache MD5 cho phép tái sử dụng các câu còn lại.

`align-voiceover.py` là bước QC tùy chọn bằng Faster Whisper cục bộ. Chạy trong Python có `faster-whisper` và mô hình `small` đã tải. Script ghi mốc từ đã nhận dạng vào `src/config/word-timings.json` và bản nhận dạng để đối chiếu trong `out/voiceover-transcription.json`. Với từ chưa khớp, mốc dựng được nội suy trong câu tương ứng. Tên riêng và sắc thái cần nghe trực tiếp ở các bản nghe `_preview_ch00.wav` đến `_preview_ch08.wav`.

Mười một bản nhạc nền stereo dùng tiếng guzheng và erhu mô phỏng, với giai điệu gốc trong `scripts/compose-bgm.py`. Bản *Tuyết Sơn* dùng trong SC-38 và SC-39. Bản *Chữ Hiệp* nhắc lại giai điệu người dẫn ở SC-43. Chạy script bằng cùng Python VieNeu-TTS để dựng lại các bản MP3.

Hai bản từ Thư viện âm thanh YouTube được cân âm lượng trước khi đưa vào timeline. *Sao Meo* của Doug Maxwell và Zac Zinger phát liền qua bốn cảnh trong chương Việt Nữ Kiếm (SC-05–SC-08). *Lau Tzu Ehru* của Doug Maxwell dùng cho cảnh Lò rèn Đồ Long Đao (SC-18).

## Studio và xuất video

Chạy từ `video-remotion/` sau khi có WAV. `npm ci` cài các phiên bản khóa trong `package-lock.json` nếu thư mục `node_modules` chưa có.

```bash
npm run typecheck
npm run studio
npm run qc:stills
npm run render:ch00
npm run chapters
```

Sau khi duyệt Ch00, `npm run render:master` render chín chương và ghép bằng FFmpeg với `-c copy`. Lệnh xuất `out/kim-dung-2200-nam-1080p.mp4`, tạo `out/youtube-chapters.txt` từ số frame của từng chương và đo âm lượng bản master.
