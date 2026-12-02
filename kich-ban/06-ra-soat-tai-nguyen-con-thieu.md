# Rà soát tài nguyên còn thiếu cho video 2.200 năm vũ trụ Kim Dung

Bản dựng Remotion hiện có **9 chương, 43 cảnh, 43.204 khung hình ở 30 fps**, dài **24 phút và 4 khung hình**. Mốc 34 phút trong storyboard là thời lượng dự kiến. Các mốc bên dưới lấy từ timeline hiện hành. [Bản dựng Remotion](../video-remotion/src/compositions/MasterVideo.tsx) · [Mốc dựng theo WAV](../video-remotion/src/config/timings.ts) · [Storyboard](./02-bang-phan-canh-storyboard.md)

Kho đã có **26/26 bộ bối cảnh**, **71/71 bộ nhân vật** kèm spec, metadata và chân dung, **24/28 SVG** và **2/3 linh thú** theo danh mục gốc (tổng kho hiện có 40 thư mục bối cảnh và 29 SVG đạo cụ; 4 SVG và 1 linh thú đã gỡ là `cau-doi-14-bo-truyen.svg`, `do-long-dao-doc.svg`, `y-thien-kiem-doc.svg`, `bo-3-bi-kip-trong-dao-kiem.svg`, `rong-vang-hang-long-bay.png` vì đã được thay thế trực tiếp bằng component TSX/SVG `CoupletText` / `ForgeSecrets.tsx` / `HangLongPalm.tsx`). Trong thư mục âm thanh có đủ **43 WAV lời bình, 13 BGM và 42 SFX**. Các dòng “Cần tạo” ở danh mục nhân vật phản ánh kế hoạch ban đầu. [Danh mục sản xuất](./03-danh-muc-nhan-vat-boi-canh-2d.md) · [Manifest lời bình](../video-remotion/public/audio/voiceover/manifest.json)

## P0 — Việc cần chốt trước khi xuất bản

| Hạng mục | Hiện trạng và việc cần làm |
| --- | --- |
| Nhạc nền toàn video | Các composition đang phát WAV lời bình, ambience và SFX. Gắn nhạc từ `public/audio/bgm` ở cấp chương để giữ nhạc liền qua các cảnh và để cả `MasterVideo` lẫn lệnh xuất từng chương có cùng bản mix. Dùng khoảng lời bình trong `timings.ts` để hạ nhạc khi có giọng, rồi đo âm lượng bản mix sau khi ghép. |
| Phụ đề tiếng Việt | Dữ liệu đã đủ 43 cảnh và có component `SubtitleTrack`. Có thể xuất một tệp SRT theo mốc toàn video từ `CHAPTER_SUBTITLES`. Nếu cần phụ đề trên hình, gắn component ở cấp chương và kiểm tra va chạm với thẻ chữ, đặc biệt dải Hàng Long ở SC-19/22. |
| Khoảng lặng Tuyết Sơn, SC-39 | Lời “Lưỡi đao…” bắt đầu ở frame cảnh 700. Khung hình đóng băng từ 709, nhưng nền tuyết và gió tiếp tục từ 805. Khoảng nghỉ cuối WAV bắt đầu khoảng frame 1223 và kéo dài 2 giây. Khóa lại hình và tuyết trong khoảng nghỉ cuối, đồng thời hạ gió và nhạc để giữ khoảng lặng theo storyboard. |
| Bản xuất và kiểm tra cuối | Thư mục `out/` hiện chưa có MP4 chương, MP4 master hay tệp mốc YouTube. Sau khi duyệt hình và mix, dùng pipeline xuất 9 chương rồi ghép. Kiểm tra nối chương, đủ 43.204 frame, 1080p30, audio 48 kHz và mức âm lượng master theo cấu hình dự án. |

[Bộ phát lời bình và SFX](../video-remotion/src/components/AudioController.tsx) · [Dữ liệu phụ đề](../video-remotion/src/config/subtitles/index.ts) · [Cảnh đóng băng](../video-remotion/src/chapters/Ch07TuyetSonPhiHo.tsx#L211) · [Pipeline xuất video](../video-remotion/scripts/build-video.mjs)

Áp dụng các bản nhạc README đã chỉ định trước. *Sao Meo* phát liền SC-05–08, *Lau Tzu Ehru* vào SC-18, *Tuyết Sơn* vào SC-38–39 và *Chữ Hiệp* vào SC-43. Các đoạn còn lại dùng bản nhạc sẵn có theo không khí từng chương. [Ghi chú nhạc nền](../video-remotion/README.md#giọng-hải-đăng-và-mốc-dựng)

## P1 — Tài nguyên cần tạo hoặc tách lớp

Mốc trong cột cuối là frame tính từ đầu cảnh ở 30 fps. Các mốc lấy theo lời bình và có thể đặt sớm vài frame nếu hình cần lấy đà trước từ khóa.

| Gói | Tạo hoặc tách lớp | Vị trí ghép và điều kiện duyệt |
| --- | --- | --- |
| A. Lò rèn và bí kíp dùng chung | Vẽ cận tinh thiết, kim loại nóng chảy và hai khuôn. Dựa trên SVG hiện có để làm hai mặt cắt đao–kiếm có khoang, phiên bản mở hoặc gãy, ba cuốn sách và nhãn bật riêng. Tạo trang Cửu Âm mở để chuyển sang màn đối chiếu chiêu thức. | **SC-18** vào lò ở 343, cận nung ở 455, chuyển sang đao–kiếm ở 653, mở ba bí kíp ở 737/832/865 theo lời đọc. Đặt Vũ Mục Di Thư trong Đồ Long Đao, hai bộ võ học trong Ỷ Thiên Kiếm. **SC-22** mở khoang ở 952 rồi sang trang Cửu Âm và hai rig đã diễn trảo/hóa giải. |
| B. Mật thất Cao Xương | Tạo nền nội thất Cao Xương và hai cánh cửa đá alpha riêng có đường ron khớp bản đồ. Tách bụi, sách cổ và nhạc phổ. Dùng lại bàn cờ và bản đồ. Bổ sung tiếng đá trượt hoặc dựng từ kho tiếng đá. | **SC-30** nối nét bản đồ với ron cửa ở 529. Lần lượt hiện sách, nhạc phổ và bàn cờ từ 630. Hiện cảnh dùng nền Cổ Mộ Cửu Âm, cửa CSS, tiếng sập và ảnh bàn cờ có nhãn chung. |
| C. Đội hình quân Thanh có súng kíp | Tạo bản đạo cụ minh họa góc nghiêng tương thích tay nắm của rig `linh-nha-thanh`. Dùng lại bóng hỏa mai của đoạn mở đầu làm mẫu tạo hình. Dùng lại SFX loạt súng, tách thêm tiếng lên đạn nếu cần nhấn nhịp đội hình. | **SC-36** đổi từ quyền cước sang đội hình giương súng khi tới “súng kíp vây khốn” ở 933. Cảnh hiện dựng ba lính với bàn tay mở và phát tiếng súng. Chốt tư thế cả đội trong một khung rộng. |
| D. Cung Ngô và dấu vết Tiêu Dao | Làm gợn nước bám mặt hồ và lớp vạt áo Tây Thi lay nhẹ. Tạo biểu tượng Tiêu Dao riêng từ bộ cờ vector của dự án. | **SC-07** cho gợn nước chạy từ cue “luồng kiếm khí vô hình” ở 562 rồi mới tới phản ứng Tây Thi. **SC-08** thay hình cờ Toàn Chân đang mang nhãn Tiêu Dao. |
| E. Kiếm Mộ và dải truyền kinh | Vẽ bóng Kiếm Ma và chữ khắc đá tách lớp trên cảnh Kiếm Mộ. Làm dải Cửu Dương có hai nhánh và dùng lại chân dung, cờ Nga Mi và Võ Đang. | **SC-16** đưa bóng và chữ khắc vào nhịp giới thiệu Kiếm Ma ở 208. **SC-21** tách dải kinh từ Giác Viễn ở 644, mở hai nhánh ở 845/897. Hiện đã có thẻ Kiếm Mộ, ba chân dung, nhãn chữ và cờ phái. |
| F. Các cú cận kể chuyện | Tách đàn cầm, ống tiêu và dây đàn từ SVG có sẵn. Tạo bóng Nhậm Doanh Doanh cùng góc với Lệnh Hồ Xung. Tách hai lưỡi Uyên Ương Đao để diễn ghép. Làm lớp đao có vệt độc và điểm đao chạm tuyết bằng rig và đạo cụ Tuyết Sơn hiện có. | **SC-26** nối sợi chỉ đỏ sang dây đàn ở 1135, cho Lệnh Hồ Xung đặt kiếm xuống ở 1242, dùng lại `sfx_cam_tieu.wav`. **SC-33** cho lưỡi di chuyển và chạm nhau ở 319 trước minh văn ở 437. **SC-38** thêm góc cận đao nối từ SC-02 khi vào hồi tưởng ở 312, rồi làm rõ vệt độc từ 889. |

[Cue lời bình](../video-remotion/src/config/sceneCues.ts) · [Chương Việt Nữ Kiếm](../video-remotion/src/chapters/Ch01VietNuKiem.tsx) · [Chương Tương Dương](../video-remotion/src/chapters/Ch03XaDieuThanDieu.tsx) · [Chương Ỷ Thiên và Tiếu Ngạo](../video-remotion/src/chapters/Ch04YThienTieuNgao.tsx) · [Chương Ngoại biên](../video-remotion/src/chapters/Ch05OcDaoGiauNghe.tsx) · [Chương Tuyết Sơn](../video-remotion/src/chapters/Ch07TuyetSonPhiHo.tsx)

## Đối chiếu 43 cảnh theo chương

Cột cuối ghi các phần chỉnh dựng hoặc nâng cấp còn lại. Những hạng mục đã giao thành gói ở trên được dẫn bằng ký hiệu gói.

| Chương và mốc bắt đầu | Cảnh | Tình trạng và việc còn lại |
| --- | --- | --- |
| 00 · 00:00 | SC-01–04 | Đã có đội hình rơi binh khí, cú tua năm và cận đao, ba khung hồi chiếu, Host, câu đối và `BookTimeline` 15 tác phẩm. Duyệt điểm cắt trúc → đao khi lắp nhạc mở. Nếu theo sát chỉ dẫn tiếng đặt cốc ở SC-03, thêm một cue ngắn ở nhịp vào studio. |
| 01 · 02:06 | SC-05–08 | SC-05 đã có trục Xuân Thu và đạo cụ nếm mật. SC-06 có Bạch Viên, dê và đội hình quân Việt tập trúc lệch nhịp. SC-07/08 bổ sung gói D, căn biểu tượng Thiếu Lâm và Tiêu Dao với lời bình. |
| 02 · 04:14 | SC-09–13 | SC-09 đã hiện năm địa danh và Mộ Dung Phục. Có thể gắn ba chân dung Đoàn Dự, Kiều Phong, Hư Trúc vào bản đồ từ kho sẵn có nếu bám đủ storyboard. SC-10–13 đã có ba minh họa nội công, Hàng Long, Nhạn Môn với tên gãy và trục Tĩnh Khang. Duyệt đồng bộ tiếng tên gãy với phản ứng ở SC-12. |
| 03 · 06:41 | SC-14–20 | SC-14/15 có giấy Tĩnh–Khang, năm chân dung theo lời đọc và thẻ Song Thủ Hỗ Bác. SC-16 bổ sung gói E. SC-17 đã có cờ đổ và cut Hoa Sơn, hiện dùng hai chân dung đại diện cho Ngũ Tuyệt đời mới. SC-18 bổ sung gói A. SC-19/20 đã có Quách Phá Lỗ, dải 14/18, bốn thẻ sách và khung cổng. |
| 04 · 09:52 | SC-21–26 | SC-21/22 bổ sung gói E và A. SC-22 đã có dải 18 → 14 → 12 và cặp rig Chu Chỉ Nhược, Hoàng Sam Nữ Tử. SC-23 hiện chỉ làm mờ cờ Minh Giáo khi phát tiếng đóng ấn. Nếu giữ hình tượng trong storyboard, thêm ấn ngọc vào đúng cue. SC-24 đã có hai ô Khí Tông và Kiếm Tông. SC-25 có kiếm và hiệu ứng, có thể gắn bầu rượu từ `prop_wine_gourd.png`. SC-26 bổ sung gói F. |
| 05 · 13:18 | SC-27–30 | SC-27/28 đã dùng chung mặt bia có lớp chữ, chú giải, nòng nọc và kinh mạch. Có thể thêm bóng chưởng môn đọc bia ở SC-27 và một tiếng nứt khô ở SC-28 trước tiếng sập. SC-29 đã có thẻ chữ bị sửa và hai vệt kiếm. Ghép thêm chân dung Mai Niệm Sinh, Thích Trường Phát và Địch Vân thành chuỗi truyền nghề. SC-30 bổ sung gói B. |
| 06 · 16:11 | SC-31–35 | SC-31 đã có nền Ninh Viễn, pháo và linh đường. SC-32 có Trường Bình và mốc 1644. Nếu nhấn nhịp Viên Thừa Chí ra khơi, dùng tiếng nước từ `ambience_shore.wav` và thêm bóng thuyền. SC-33 bổ sung gói F. SC-34 đã có hai chân dung nối tiếp và chuyển động Vi Tiểu Bảo chạy khỏi khung. Dựng thêm lớp vôi bột và phản ứng Ngao Bái cho cú bắt, rồi thêm nhịp cận chân bằng một lớp riêng nếu cần. SC-35 đã có cờ, pháo, khói và thẻ đồ nghề. Làm mờ cờ vào nhịp khói phủ để dùng khung đó ở SC-41. |
| 07 · 19:06 | SC-36–39 | SC-36 bổ sung gói C. SC-37 đã có cốc ngọc vỡ và tiếng vỡ. Có thể thêm vài bóng chưởng môn, dây rối và tiếng bàn ghế ở đoạn tranh cốc. SC-38 bổ sung gói F, dùng lại lịch, hai nền tuyết và giao đấu có sẵn. SC-39 sửa giữ hình và tiếng như mục P0. |
| 08 · 21:28 | SC-40–43 | SC-40 đã có cuộn giấy và 15 thẻ. Có thể lấy hình đôi đao từ SC-33 để thay ô minh họa chung của thẻ Uyên Ương Đao. SC-41 đã có bốn thẻ và bốn tiếng trống, có thể đưa phiên bản thu gọn của `PalmTransmission` và khung cờ trong khói vào thẻ 1 và 4. SC-42 đã đủ 13 nhân vật, 8 cờ và nền kết. SC-43 có CTA và fade, cần chốt khoảng trống màn hình kết và nghe đoạn hạ nhạc sau khi lắp BGM. |

## Tài nguyên của composition xem thử

`CuuAmChanKinhScene` được đăng ký riêng trong Studio. Bốn đường dẫn WAV dưới `public/audio/cuu-am/` đang thiếu là `sfx-stone-glow.wav`, `sfx-qi-gather.wav`, `sfx-sword-ki.wav` và `sfx-breakthrough.wav`. Có thể sửa đường dẫn của bản xem thử để tận dụng tiếng đá, tụ khí, kiếm khí và va chấn trong `public/audio/sfx`, rồi kiểm tra lại mốc từng cue. Lệnh xuất master sử dụng chín composition chương. [Đường dẫn WAV của composition](../video-remotion/src/compositions/CuuAmChanKinhScene.tsx#L557) · [Danh sách composition](../video-remotion/src/Root.tsx)

## Thứ tự ghép và kiểm tra

1. Gắn nhạc và chốt cách xuất phụ đề theo mốc WAV. Duyệt bản mở đầu, đoạn chuyển SC-18 → SC-19 và khoảng lặng SC-39 để lấy chuẩn mix.
2. Dựng gói **A → B → C** trước. Gói A phục vụ hai chương và cần chốt một thiết kế đao–kiếm dùng chung. Sau đó làm **D → E → F** và các chỉnh sửa còn lại theo chương. Dùng SVG hoặc lớp alpha riêng cho đạo cụ chuyển động. Nền mới theo chuẩn 1080p của dự án và kiểm tra với rig ở 50%.
3. Ghép theo cue tại từng chapter. Soi khung trước, đúng và sau cue có hiệu ứng. Khóa thứ tự lớp, kiểm tra vùng an toàn của chữ và cân nhạc, SFX với lời bình. Tạo mốc chương và xuất bản master từ cùng một manifest.

Kiểm tra ngày 30/11/2026. TypeScript đạt. Cả 43 WAV khớp kịch bản đã tách, manifest và khoảng nghỉ. Mức lời bình đo được từ −16,4 đến −16,0 LUFS, true peak cao nhất −1,4 dBFS. FFmpeg đọc được cả 13 MP3 và 42 WAV SFX. Remotion xuất thành công 129 ảnh đại diện toàn bộ 43 cảnh và 47 ảnh tại các mốc bổ sung. Việc nghe duyệt tên riêng, đánh giá bản mix và xem liên tục bản xuất vẫn thuộc lượt QC cuối. [Lời bình](./01-kich-ban-loi-binh-2200-nam.md) · [Quy trình sản xuất](./05-ke-hoach-san-xuat-vieneu-tts.md)
