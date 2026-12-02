# DANH MỤC TÀI NGUYÊN SẢN XUẤT 2D (2D ASSET MANIFEST)
## Dự án: Toàn cảnh 2.200 năm Vũ trụ Kim Dung — Vì sao võ công càng về sau càng suy tàn?

Tài liệu này liệt kê **bối cảnh (`1920×1080`)**, **nhân vật tách lớp (`512×640`), chân dung tròn**, **đạo cụ, đồ họa và VFX/SFX** phục vụ toàn bộ 43 phân cảnh (`SC-01` → `SC-43`) trong [02-bang-phan-canh-storyboard.md](./02-bang-phan-canh-storyboard.md), tuân thủ đồng bộ 3 skill cài sẵn trên máy:
- [`tao-boi-canh-2d`](../.agents/skills/tao-boi-canh-2d/SKILL.md) (`build-background.mjs` + `verify-background.mjs`)
- [`tao-nguoi-dan-ke-chuyen`](../.agents/skills/tao-nguoi-dan-ke-chuyen/SKILL.md) (`build-storyteller-bundle.mjs`)
- [`tao-nhan-vat-2d`](../.agents/skills/tao-nhan-vat-2d/SKILL.md) (`render-character.js` + `verify-rig.mjs`)

> **Tài nguyên trong workspace `kim-dung-chatgpt`**
> - Ba skill ở trên cung cấp script, template và spec mẫu. Các thư mục `nhan-vat/`, `boi-canh/` và `video-remotion/` là đích sản xuất tính từ thư mục gốc workspace.
> - Đây là danh mục sản xuất. “Dùng lại” nghĩa là dùng chung nguồn trong nhiều cảnh. Tình trạng file phụ thuộc vào cột **Trạng thái** hoặc ghi chú trong từng mục.
> - Có thể nhập hai rig `duong-qua`, `tieu-long-nu` từ dự án bên cạnh `../kim-dung/nhan-vat/` hoặc dựng lại bằng spec mẫu [Dương Quá](../.agents/skills/tao-nhan-vat-2d/examples/duong-qua.spec.json) và [Tiểu Long Nữ](../.agents/skills/tao-nhan-vat-2d/examples/tieu-long-nu.spec.json).

---

## 1. DANH MỤC BỐI CẢNH 2D (`boi-canh/`) — Tổng cộng: 26 bối cảnh

### 1.1. Phòng Người dẫn Hiện đại (`Nhóm C`) — Dựng bằng skill `tao-nguoi-dan-ke-chuyen` (2 bộ)
*(Chạy `node .agents/skills/tao-nguoi-dan-ke-chuyen/scripts/build-storyteller-bundle.mjs` — xuất đủ 4 lớp `00_sky_backdrop`, `02_midground_arch`, `04_fg_frame_or_desk` cắt alpha chuẩn `Y_desk = 753 px`, `05_fx_lighting` nón đèn & hơi nước cốc)*

| STT | Slug (`boi-canh/<slug>`) | Nhóm | Thông số cấu hình `studioProps` | Xuất hiện tại cảnh |
| :---: | :--- | :---: | :--- | :--- |
| 1 | `phong-nguoi-dan-ban-may-tinh` | `C` | Tường lam xám `#586375 → #657183`, `centerWallProp: "folding_fan"`, `deskAccentProp: "hourglass"`, `mugBandColor: "#A84638"` | `SC-03`, `SC-20`, `SC-24`, `SC-35`, `SC-43` |
| 2 | `phong-nguoi-dan-ke-sach-go` | `C` | Biến thể tường xám nâu ấm `#5C544E → #696058`, mở rộng giá sách gỗ hậu cảnh, `centerWallProp: "none"` (nhường chỗ Infographic) | `SC-04`, `SC-41` |

### 1.2. Bối cảnh Vector Đồ họa — Chế độ `"procedural_vector"` (6 bộ)
*(Không cần gọi `image-generator`; chạy thẳng `node .agents/skills/tao-boi-canh-2d/scripts/build-background.mjs --spec ...`)*

| STT | Slug (`boi-canh/<slug>`) | Nhóm | Ghi chú thông số JSON & Mẫu tham chiếu | Xuất hiện tại cảnh |
| :---: | :--- | :---: | :--- | :--- |
| 3 | `truc-thoi-gian-xuan-thu` | `D2` | `Y_axis = 736`, nền giấy kem `#EBDDC1`, mốc `494 TCN ➔ 473 TCN ➔ Hán – Đường – Ngũ Đại` | `SC-05`, `SC-08` |
| 4 | `truc-thoi-gian-tong-nguyen` | `D2` | Dùng mẫu [`truc-thoi-gian-tong-nguyen.spec.json`](../.agents/skills/tao-boi-canh-2d/examples/truc-thoi-gian-tong-nguyen.spec.json), mốc `1093 ➔ 1127 (Tĩnh Khang)` | `SC-13` |
| 5 | `truc-thoi-gian-nguyen-minh` | `D2` | `Y_axis = 736`, mốc `1262–1263 ↔ 1273 ➔ 1368 (Lập nhà Minh) ➔ 1500s` | `SC-21` (lùi năm), `SC-23` (tiến đến 1368) |
| 6 | `truc-thoi-gian-minh-thanh` | `D2` | `Y_axis = 736`, mốc `1626 ➔ 1644 (Giáp Thân) ➔ 1689 ➔ 1758 ➔ 1780` | `SC-32`, `SC-36` |
| 7 | `cuon-giay-toan-canh-mat-go` | `D2` | Cuộn giấy mở ngang trên mặt bàn gỗ `#4A3222` (overscan ngang cho zoom toàn cảnh 2.200 năm) | `SC-04`, `SC-40` |
| 8 | `nen-toi-trung-bay-bao-khi` | `E1` | Studio than `#3C363D → #1E1B22` + quầng sáng cam/lam nổi bật bảo khí | `SC-10`, `SC-18`, `SC-22` (cú cắt đao–kiếm), `SC-29`, `SC-33` |

### 1.3. Bối cảnh Minh họa Nét cọ — Chế độ `"illustrated_plate"` (18 bộ)
*(Sinh `raw_plate.png` bằng `image-generator` theo [prompt-templates.md](../.agents/skills/tao-boi-canh-2d/resources/prompt-templates.md) → chạy `build-background.mjs` + `verify-background.mjs`. Mỗi bộ xuất 2 lớp: `00_illustrated_base_plate.png` + `05_fx_lighting.png`)*

| STT | Slug (`boi-canh/<slug>`) | Nhóm | `Y_horizon`, Biến thể thời gian & VFX tách rời | Xuất hiện tại cảnh |
| :---: | :--- | :---: | :--- | :--- |
| 9 | `chan-nui-tuyet-co-tung` | `A1` | Có sẵn mẫu [`chan-nui-tuyet-co-tung.spec.json`](../.agents/skills/tao-boi-canh-2d/examples/chan-nui-tuyet-co-tung.spec.json); `day`/`sunset`/`night`, VFX `snow` | `SC-16`, `SC-29`, `SC-38` |
| 10 | `thanh-tuong-duong` | `A4` | Có sẵn mẫu [`thanh-tuong-duong.spec.json`](../.agents/skills/tao-boi-canh-2d/examples/thanh-tuong-duong.spec.json); biến thể `day` (Nhạn Môn), `day_siege` (Tương Dương / Ninh Viễn) và `burning_fall`, VFX `embers` | `SC-12`, `SC-17`, `SC-18` (thoáng qua), `SC-19`, `SC-31`; khung hồi chiếu ở `SC-41` |
| 11 | `rung-truc-nang-suong` | `A2` | `Y = 702`, overscan `2160×1215`, VFX `bamboo_leaves` | `SC-06` |
| 12 | `vach-nui-tuyet-bien-may` | `A1` | `Y = 730` (mỏm đá phẳng đứng diễn), overscan `2160×1215`, VFX `snow` | `SC-02`, `SC-38` (mở hồi tưởng), `SC-39` |
| 13 | `dinh-nui-bien-may-hoang-hon` | `A1` | `Y = 652` (Hoa Sơn / Tư Quá Nhai), VFX `mist` | `SC-15`, `SC-17` (Ngũ Tuyệt thế hệ mới), `SC-25` |
| 14 | `vach-da-suong-may-tuyet-tinh` | `A1` | `Y = 720` (Đoạn Trường Nhai / Kiếm Mộ), VFX `mist` | `SC-16` |
| 15 | `dinh-vien-cau-da-ho-sen` | `A3` | `Y = 675` (Cung Ngô Cô Tô / Vương phủ nhà Thanh) | `SC-01`, `SC-07`, `SC-36` |
| 16 | `san-chua-thieu-lam` | `A3` | `Y = 680`, sân đá `#F5E4CB` | `SC-11`, `SC-21` |
| 17 | `san-dai-dien-vo-dang` | `A3` | `Y = 686`, ngói lục `#5D6B5D`, VFX `mist` nhẹ | `SC-21`, `SC-22` |
| 18 | `thao-nguyen-mong-co` | `A5` | `Y = 665`, lều Yurt xa, cỏ thưa | `SC-14` |
| 19 | `thanh-co-sa-mac-tay-vuc` | `A5` | `Y = 725`, cát vàng `#F8D091`, thành đất Cao Xương, thêm cận cửa đá và nội thất mật thất trong cùng bộ | `SC-30` |
| 20 | `noi-that-nha-go-dem-tuyet` | `B1` | `Y = 720`, cửa sổ tuyết xanh lạnh `#465375` | `SC-14`, `SC-31` |
| 21 | `noi-that-lo-ren-anh-lua` | `B3` | `Y = 696`, lò rèn đúc Đồ Long – Ỷ Thiên, VFX `embers` | `SC-18` |
| 22 | `thach-that-bia-da-duoc-lua` | `B3` | `Y = 664`, hang đá Hiệp Khách Đảo, VFX `embers` nhẹ | `SC-27`, `SC-28` |
| 23 | `noi-dien-hac-moc-nhai-dem` | `B4` | `Y = 650`, rèm tím `#5E3848`, đèn lồng cam | `SC-26` |
| 24 | `noi-dien-hoang-cung-nha-thanh` | `B1` | `Y = 720`, biến thể `day` (Khang Hy / Đại hội Chưởng môn) & `night` (Loạn 1644) | `SC-32`, `SC-34`, `SC-37` |
| 25 | `ban-do-lich-su-vung-lanh-tho` | `D3` | Toàn khung overscan `2160×1215` zoom vùng Tống – Liêu – Đại Lý – Tây Hạ – Thổ Phồn | `SC-09` |
| 26 | `dai-canh-nui-may-cam-montage` | `E2` | `Y = 620`, bậc đá cam `#FC7A39` tụ hội quần hùng cuối video | `SC-42` |

---

## 2. DANH MỤC NHÂN VẬT 2D (`nhan-vat/`) — Dựng bằng `render-character.js`

> **Tốc độ sản xuất:** Toàn bộ nhân vật dựng tự động bằng [render-character.js](../.agents/skills/tao-nhan-vat-2d/scripts/render-character.js) + kiểm định bằng [verify-rig.mjs](../.agents/skills/tao-nhan-vat-2d/scripts/verify-rig.mjs) (~2 giây/nhân vật, xuất đồng thời Rig `512×640` đủ 6 biểu cảm và Chân dung tròn `08_chan_dung_tron.png`).

### 2.1. Nhóm Nhân vật Chính Diễn Hoạt Sân Khấu (Tier 1 — 25 Rig chủ lực)

| STT | Tên nhân vật | Slug (`nhan-vat/<slug>`) | Archetype | Đạo cụ gắn tay (`prop.type`) | Trạng thái | Cảnh dùng rig hoặc chân dung |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Người dẫn (Host IT) | `nguoi-dan-it` | `modern_host` | `none` *(dựng qua `build-storyteller-bundle.mjs`)* | Cần tạo *(có mẫu spec)* | `SC-03`, `SC-04`, `SC-20`, `SC-24`, `SC-35`, `SC-41`, `SC-43` |
| 2 | A Thanh | `a-thanh` | `female` | `bamboo_staff` *(gậy trúc mảnh)* | Cần tạo | `SC-01`, `SC-06`, `SC-07`, `SC-08`, `SC-42` |
| 3 | Tây Thi | `tay-thi` | `female` | `none` | Cần tạo | `SC-07` |
| 4 | Kiều Phong (Tiêu Phong) | `kieu-phong` | `male` | `bamboo_staff` *(mẫu [`kieu-phong.spec.json`](../.agents/skills/tao-nhan-vat-2d/examples/kieu-phong.spec.json); bổ sung `prop_broken_arrow.png` riêng cho `SC-12`)* | Cần tạo *(có mẫu spec)* | `SC-09`, `SC-11`, `SC-12`, `SC-42` |
| 5 | Đoàn Dự | `doan-du` | `youth` | `folding_fan` | Cần tạo | `SC-09`, `SC-10`, `SC-11`, `SC-12`, `SC-13`, `SC-42` |
| 6 | Hư Trúc | `hu-truc` | `monk` | `none` | Cần tạo | `SC-09`, `SC-11`, `SC-12`, `SC-13`, `SC-42` |
| 7 | Vô Danh Thần Tăng | `vo-danh-than-tang` | `monk` *(râu bạc `long_sage_beard`)* | `customPropSvg` *(chổi tre quét lá)* | Cần tạo | `SC-10` |
| 8 | Quách Tĩnh (Trẻ) | `quach-tinh-tre` | `male` | `none` *(chưởng Hàng Long)* | Cần tạo | `SC-14`, `SC-15`, `SC-42` |
| 9 | Quách Tĩnh (Trấn thủ Tương Dương) | `quach-tinh-gia` | `angular_mature` | `saber_dao` | Cần tạo | `SC-18`, `SC-19` |
| 10 | Hoàng Dung (Trẻ) | `hoang-dung-tre` | `female` | `bamboo_staff` *(Đả Cẩu Bổng)* | Cần tạo | `SC-15`, `SC-42` |
| 11 | Hoàng Dung (Trung niên Tương Dương) | `hoang-dung-gia` | `female` *(búi tóc phu nhân)* | `bamboo_staff` | Cần tạo | `SC-18`, `SC-19` |
| 12 | Dương Quá | `duong-qua` | `male` | `heavy_iron_sword` | Cần nhập hoặc dựng từ spec mẫu | `SC-16`, `SC-17`, `SC-42` |
| 13 | Tiểu Long Nữ | `tieu-long-nu` | `female` | `slender_jade_sword` | Cần nhập hoặc dựng từ spec mẫu | `SC-16`, `SC-42` |
| 14 | Trương Tam Phong | `truong-tam-phong` | `elder` (`long_sage_beard`) | `slender_jade_sword` | Cần tạo | `SC-21`, `SC-42` |
| 15 | Trương Vô Kỵ | `truong-vo-ky` | `male` | `none` *(hào quang Cửu Dương)* | Cần tạo | `SC-22`, `SC-23`, `SC-42` |
| 16 | Lệnh Hồ Xung | `lenh-ho-xung` | `male` | `slender_jade_sword` *(bầu rượu `wine_gourd` xuất riêng hoặc làm đạo cụ tĩnh)* | Cần tạo | `SC-25`, `SC-26`, `SC-42` |
| 17 | Đông Phương Bất Bại | `dong-phuong-bat-bai` | `angular_mature` | `customPropSvg` *(kim thêu chỉ đỏ)* | Cần tạo | `SC-26` |
| 18 | Thạch Phá Thiên | `thach-pha-thien` | `youth` | `none` | Cần tạo | `SC-28` |
| 19 | Địch Vân | `dich-van` | `youth` | `saber_dao` | Cần tạo | `SC-29` |
| 20 | Lý Văn Tú | `ly-van-tu` | `female` | `none` *(khăn trùm đỏ Tây Vực)* | Cần tạo | `SC-30` |
| 21 | Vi Tiểu Bảo | `vi-tieu-bao` | `youth` | `customPropSvg` *(chủy thủ `dagger`)* | Cần tạo | `SC-34`, `SC-35`, `SC-42` |
| 22 | Vua Khang Hy | `vua-khang-hy` | `youth` (`qing_cap`) | `none` | Cần tạo | `SC-34` |
| 23 | Hồ Nhất Đao | `ho-nhat-dao` | `male` (`full_beard`) | `saber_dao` | Cần tạo | `SC-38` |
| 24 | Miêu Nhân Phượng | `mieu-nhan-phuong` | `angular_mature` | `slender_jade_sword` | Cần tạo | `SC-02`, `SC-38`, `SC-39` |
| 25 | Hồ Phỉ | `ho-phi` | `male` (`fur_collar`) | `saber_dao` | Cần tạo | `SC-02`, `SC-37`, `SC-39`, `SC-42` |

### 2.2. Nhóm Nhân vật Phụ, Quân lính & Chân dung Tròn Timeline (Tier 2 — 46 slug)
*(Chạy batch `render-character.js` tự động để lấy `08_chan_dung_tron.png` và `01_binh_thuong.png` đồng nhất 100% nét vẽ, không cần diễn thoại phức tạp)*

- **Tác giả & Xuân Thu (`SC-04`..`SC-08`):** `kim-dung` · `cau-tien` · `pham-lai` · `han-tieu-oanh`
- **Bắc Tống – Nam Tống (`SC-09`..`SC-17`):** `mo-dung-phuc` · `khau-xu-co` · `thiet-moc-chan` · `hoang-duoc-su` · `hong-that-cong` · `nhat-dang` · `chu-ba-thong` · `dai-han-mong-kha` · `au-duong-phong` (`SC-15`) · `vuong-trung-duong` (`SC-15`)
- **Cuối Tống – Nguyên – Minh (`SC-19`..`SC-30`):** `quach-pha-lo` (`SC-19`, chân dung hoặc bóng) · `chu-chi-nhuoc` (`SC-22`, bóng diễn hoạt) · `mai-niem-sinh` và `thich-truong-phat` (`SC-29`, biểu tượng/chân dung cho sơ đồ) · `quach-tuong` · `giac-vien` · `truong-quan-bao` · `su-hoa-long` · `hoang-sam-nu-tu` · `chu-nguyen-chuong` · `trieu-man` · `phong-thanh-duong` · `long-dao-chu` · `moc-dao-chu` · `to-pho`
- **Cuối Minh – Nhà Thanh (`SC-31`..`SC-39`):** `vien-sung-hoan` · `no-nhi-cap-xich` · `hoang-thai-cuc` · `vien-thua-chi` · `sung-trinh` · `cong-chua-truong-binh` (`SC-32`, `SC-34` hồi chiếu) · `cuu-nan-su-thai` (`SC-34`, biến thể cùng góc mặt) · `ly-tu-thanh` · `ngao-bai` · `tran-gia-lac` · `can-long` · `phuc-khang-an` · `mieu-nhuoc-lan`
- **Quân lính sân khấu và bóng đội hình (4 bộ):** `linh-nuoc-ngo` (`SC-01`, nhân thành hai lớp bóng hậu cảnh) · `linh-nuoc-viet` (`SC-06`, hàng bóng tập gậy trúc) · `linh-mong-co` (`SC-17`) · `linh-nha-thanh` (`SC-36`)

---

## 3. ĐẠO CỤ VECTOR (`dao-cu/`) & LINH THÚ (`video-remotion/public/dao-cu/con-vat/`)

Tất cả đạo cụ cận cảnh dựng bằng **SVG vector nét mực `#3E1D10`** (xuất thẳng sang `video-remotion/public/dao-cu/` để sắc nét tuyệt đối ở mọi mức `scale` trong Remotion):

- **Đồ họa Phòng Host & Mở đầu (`SC-04`):** `ke-15-bo-truyen-kim-dung.svg`; đôi câu đối đã chuyển sang render bằng TSX/Typography (`CoupletText` / `ParchmentScroll` trong `Ch00ColdOpen.tsx`, thay thế `cau-doi-14-bo-truyen.svg` đã gỡ)
- **Xuân Thu – Tống – Nguyên (`SC-05`..`SC-18`):** `bo-gai-va-mat-dang.svg` (`SC-05`), `giay-chu-tinh-khang.svg` (`SC-14`), `co-mong-co-mat-troi.svg` (`SC-17`); mặt cắt Đồ Long – Ỷ Thiên & 3 bí kíp (`SC-18`, `SC-22`) đã chuyển sang component TSX/SVG `ForgeSecrets.tsx` (thay thế `do-long-dao-doc.svg`, `y-thien-kiem-doc.svg`, `bo-3-bi-kip-trong-dao-kiem.svg` đã gỡ)
- **Minh – Ngoại biên (`SC-26`..`SC-30`):** `sach-quy-hoa-bao-dien.svg` (`SC-26`), `sach-lien-thanh-quyet.svg`, `ruong-kho-bau.svg` (`SC-29`), `ban-do-cao-xuong.svg`, `ban-co-vay-va-am-tra.svg` (`SC-30`)
- **Cuối Minh – Nhà Thanh (`SC-31`..`SC-39`):** `hong-y-dai-phao.svg` (`SC-31`, `SC-35`), `ban-tho-vien-sung-hoan.svg` (`SC-31`), `uyen-uong-dao-va-cuon-tranh.svg` (`SC-33`), `hiep-uoc-nerchinsk.svg` (`SC-35`), `sach-thu-kiem-an-cuu-luc.svg` (`SC-36`), `sach-phi-ho-ngoai-truyen.svg` (`SC-37`), `to-lich-can-long-1780.svg` (`SC-38`, mở hồi tưởng)
- **Cờ hiệu 8 đại môn phái (`SC-21`, `SC-23`, `SC-42`):** `co-phai-thieu-lam.svg`, `co-phai-vo-dang.svg`, `co-phai-hoa-son-kiem.svg`, `co-phai-cai-bang.svg`, `co-phai-minh-giao.svg`, `co-phai-toan-chan.svg`, `co-phai-nhat-nguyet.svg`, `co-phai-nga-mi.svg`
- **Linh thú 2D cel-shaded (`video-remotion/public/dao-cu/con-vat/`):** `bach-vien-vuon-trang.png` (`SC-06`), `de-trang-a-thanh.png` (`SC-06`); rồng vàng Hàng Long (`SC-11`) đã chuyển sang component TSX/SVG `<HangLongPalm />` (`HangLongPalm.tsx`, thay thế `rong-vang-hang-long-bay.png` đã gỡ)

## 4. Tài nguyên cho các cú cắt bổ sung

Cột cảnh liệt kê nơi sử dụng theo [mốc lời bình trong storyboard](./02-bang-phan-canh-storyboard.md#mốc-lời-bình-cho-các-cú-cắt-bổ-sung). Lớp đồ họa và hiệu ứng dựng chung có thể nằm trong cùng một cảnh hoặc component.

| Tài nguyên | Cần bổ sung | Dùng ở cảnh |
| :--- | :--- | :--- |
| Đội hình và binh khí thời Xuân Thu | Hai lớp bóng từ `linh-nuoc-ngo`, một lớp binh khí đồng rơi và SFX kim loại có độ sâu. Hàng bóng `linh-nuoc-viet` cầm trúc theo tư thế A Thanh, chuyển động lệch nhịp. | `SC-01` (quân Ngô), `SC-06` (quân Việt, dùng lại động tác và mẫu gậy trúc của A Thanh). |
| Kiếm khí vô hình ở cung Ngô | Gợn mặt hồ, lớp vạt áo Tây Thi và cue tiếng khí chấn. | `SC-07`; dùng lại nền cung Ngô từ `SC-01`. |
| Ngũ Tuyệt và thẻ Song Thủ Hỗ Bác | Sơ đồ ngũ giác với năm chân dung, có thể bật riêng từng đỉnh. Thẻ Song Thủ Hỗ Bác dùng chân dung Chu Bá Thông. | `SC-15`; dùng lại nền Hoa Sơn ở `SC-17` khi chuyển sang thế hệ mới. |
| Cờ đổ và cổng thành trong lửa | Tách cờ Mông Cổ để diễn đổ, cho chân dung Mông Kha tối đi. Đặt lớp lửa, tàn lửa và SFX lửa thành các cue riêng để nối về lò rèn. | Cờ ở `SC-17`; lửa cổng thành ở `SC-18`, `SC-19`; dùng lại khung cổng ở `SC-41`. |
| Lò rèn và hình cắt lớp đao–kiếm | Tinh thiết, kim loại nóng chảy, hai khuôn. Cắt lớp Đồ Long Đao với Vũ Mục Di Thư và Ỷ Thiên Kiếm với Cửu Âm Chân Kinh, Hàng Long Thập Bát Chưởng. Cho ba lớp sách và nhãn bật riêng; thêm biến thể đao–kiếm gãy để lộ sách. | `SC-18` (đúc và giấu sách), `SC-22` (mở khoang lấy bí kíp). |
| Dải 18 ô Hàng Long | Một bộ 18 ô có trạng thái sáng/mờ để chạy `18 → 14 → 12`. | `SC-19` (`14/18`), `SC-22` (toàn chuỗi), `SC-41` (hồi chiếu truyền thừa). |
| Dải kinh Cửu Dương | Hai phần chữ kinh tách từ Giác Viễn; dùng lại chân dung và cờ Nga Mi – Võ Đang để kết thúc hai nhánh. | `SC-21`. |
| Trang kinh và động tác Cửu Âm | Trang Cửu Âm, bóng Chu Chỉ Nhược và Hoàng Sam Nữ Tử, hai lớp vệt trảo/hóa giải cùng góc nhìn. | `SC-22`, nối trực tiếp từ hình cắt lớp dùng chung với `SC-18`. |
| Cầm, tiêu và kiếm đặt xuống | Cận dây đàn cầm, ống tiêu, bóng Nhậm Doanh Doanh nếu xuất hiện và một câu nhạc cầm–tiêu ngắn. | `SC-26`; dùng lại kiếm và bóng Lệnh Hồ Xung từ `SC-25`. |
| Mặt bia Hiệp Khách Đảo | Cùng một bố cục với lớp nét chữ khắc và lớp chú giải bật/tắt riêng. Thêm mặt nạ nét nòng nọc, đường kinh mạch và tiếng đá rạn. | `SC-27` (chữ và chú giải), `SC-28` (nòng nọc và kinh mạch). |
| Trang kiếm phổ bị sửa | Lớp gạch sửa “Đường Thi” thành “Thảng Thi” trên sách *Liên Thành Quyết*, hai vệt kiếm để đối chiếu cùng một chiêu. | `SC-29`; dùng lại `sach-lien-thanh-quyet.svg`. |
| Cửa đá và hiện vật Cao Xương | Viền cửa khớp nét bản đồ, lớp bụi, sách cổ, nhạc phổ và tiếng cửa đá trượt. | `SC-30`; dùng lại `ban-do-cao-xuong.svg` và bàn cờ từ `ban-co-vay-va-am-tra.svg`. |
| Chân dung Trường Bình – Cửu Nạn | Biến thể Cửu Nạn giữ góc mặt và tỉ lệ của chân dung Trường Bình để chuyển hình. | `SC-32` (Trường Bình), `SC-34` (hồi chiếu Trường Bình rồi chuyển sang Cửu Nạn). |
| Nhịp chạy Thần Hành Bách Biến | Bố cục cận nhịp di chuyển và nhân vật thoát khung; dùng rig Vi Tiểu Bảo và nền ngự thư phòng. | `SC-34`; rig dùng tiếp ở `SC-35`. |
| Góc cận đao, tuyết và âm thanh Tuyết Sơn | Lưu hướng vung và bố cục cận lưỡi đao. Tách lớp tuyết, tiếng gió và va kim loại để giữ hình và tắt gió theo từng cue. | `SC-01` (hướng vung trúc), `SC-02` (khớp sang đao), `SC-38` (1780 → 1753), `SC-39` (về 1780, giữ hình trong khoảng nghỉ WAV 2 giây). Dùng va kim loại ở `SC-02`, `SC-38`. |
| Trục và thẻ tác phẩm | Tái dùng cuộn giấy cùng bộ 15 thẻ tác phẩm. Dùng bốn thẻ đầu để tóm tắt hành trình đến Tương Dương. | `SC-04` (giới thiệu), `SC-20` (bốn thẻ đầu), `SC-40` (toàn cảnh). |
| Khung hồi chiếu mở đầu | Lấy lại hình nhành trúc, đao Tuyết Sơn và bóng súng hỏa mai từ các cảnh đã dựng. | `SC-03`; lấy nguồn từ `SC-01`, `SC-02`, `SC-36`. |
| Bốn khung hồi chiếu và tiếng trống | Lấy khung đã dựng của dải chưởng (`SC-22`), cổng Tương Dương (`SC-19`), cốc ngọc (`SC-37`) và cờ Thần Long trong khói (`SC-35`). Giữ lớp cốc ngọc, lớp cờ và lớp khói tách rời ở cảnh nguồn. | `SC-41`, mỗi nguyên nhân dùng một khung và một cue trống. |
