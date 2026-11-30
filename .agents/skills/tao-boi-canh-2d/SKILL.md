---
name: tao-boi-canh-2d
description: >-
  Creates standardized 1080p 2D flat cel-shaded Wuxia background scenes, timelines, host studios,
  and separated VFX layers following the Kim Dung 2D animation specification: flat 32%-40% stage
  floor (Y_horizon 60%-68% H) synchronized with 512x640 legless character rigs, 4-tier brown ink
  outlines (< 6px), 1-step cel shading, clamped luminance L in [12%, 93%], Day/Sunset/Night
  relighting, and mandatory 50% character-composited QC sheets. Use this skill whenever the user
  asks to create, draw, generate, design, or verify 2D backgrounds, environments, stages, rooms,
  timelines, or historical maps for this project.
---

# Tạo Ảnh Nền Bối Cảnh 2D Chuẩn Hóa (`tao-boi-canh-2d`)

Skill này đóng gói quy trình **Hybrid V2 (Minh họa 2D nét cọ tay / Vector chuẩn xác + Hậu kỳ khóa dải sáng C# + Tách lớp hạt VFX + Kiểm định ghép nhân vật `50%`)** để tạo ảnh nền bối cảnh `1920×1080` đồng bộ tuyệt đối với bộ nhân vật nửa thân không chân (`tao-nhan-vat-2d`).

## Tài liệu & Tài nguyên Tham chiếu

- **Bảng quy tắc kỹ thuật & số liệu gốc:** [quy-tac-tao-boi-canh.md](./references/quy-tac-tao-boi-canh.md)
- **Danh mục 29 ảnh nền mẫu từ video gốc (`hinh-anh/boi-canh/`):** [danh-muc-boi-canh-mau.md](./references/danh-muc-boi-canh-mau.md)
- **Khung tọa độ Sân khấu & Đặt nhân vật (`1920×1080`):** [stage-layout-guide.svg](./resources/stage-layout-guide.svg)
- **Mẫu Brief chuẩn cho Subagent `image-generator`:** [prompt-templates.md](./resources/prompt-templates.md)
- **File cấu hình mẫu:** [chan-nui-tuyet-co-tung.spec.json](./examples/chan-nui-tuyet-co-tung.spec.json) · [thanh-tuong-duong.spec.json](./examples/thanh-tuong-duong.spec.json) · [truc-thoi-gian-tong-nguyen.spec.json](./examples/truc-thoi-gian-tong-nguyen.spec.json)

---

## 6 Quy tắc Bất Biến (Hard Constraints)

1. **Chừa "Sân khấu phẳng" ở `32%–40%` đáy khung:** Đặt đường chân trời / chân tường tại **`Y_horizon = 648–735 px @ 1080p` (`60%–68% H`)**; phần đáy là mặt phẳng êm ít chi tiết để đặt nhân vật cụt chân (`512×640`) tại **`Y_stand = 918–982 px` (`85%–91% H`)**.
2. **Viền nền mảnh hơn viền nhân vật (`< 6.0 px`):** Nét nâu ấm `#3A281C` mảnh đều (`≤ 4.5 px @ 1080p`); mạch gạch xây, khe lát đá sân và vân gỗ dùng màu cùng tông tối hơn `ΔL = -10% đến -18%` (**cấm kẻ lưới đen**).
3. **Mảng màu lì + Đổ bóng cứng 1 cấp (`1-Step Cel Shading`):** Không vẽ 3D tả thực, không tô bóng airbrush nhiều cấp trên đá/cây/gỗ, **không làm mờ nhòe ống kính (`No Depth-of-Field Blur`)**.
4. **Không vẽ sẵn người, con vật hay chữ UI lên tấm nền gốc:** Tấm nền (`00_illustrated_base_plate.png`) phải trống `100%` chủ thể động để lắp ghép sprite trong Remotion. *(Ở cảnh phòng Host Nhóm C, vùng tường trung tâm `X = 680..1240, Y = 270..753 px` bắt buộc để trống hoàn toàn).*
5. **Khóa giới hạn độ sáng `L ∈ [12%, 93%]`:** `0` pixel trắng chói `#FFFFFF` và `0` pixel đen đặc `#000000` để nhân vật và tia sáng VFX luôn thắng tương phản.
6. **Tách rời lớp hạt VFX động (`05_fx_lighting.png`):** Tuyết rơi (`snow`), tàn lửa (`embers`), sương mù (`mist`), lá trúc (`bamboo_leaves`) hoặc nón đèn bàn (`desk_lamp`) luôn xuất ra layer PNG trong suốt riêng.

---

## Quy trình Thực hiện Chuẩn (4 Bước)

### Bước 1: Phân nhóm bối cảnh & Đối chiếu ảnh mẫu
1. Xác định bối cảnh thuộc nhóm nào trong 5 nhóm chuẩn:
   - **`A1..A5` (Ngoại cảnh):** Núi tuyết, vách mây, rừng trúc, sân chùa, thành trì chiến trường, thảo nguyên/sa mạc.
   - **`B1..B4` (Nội thất 1 điểm tụ tâm):** Nhà gỗ, đại trướng, thạch thất/lò rèn, đại điện đêm.
   - **`C` (Phòng Người dẫn):** Bàn máy tính tường lam xám `#6B717C` hoặc bàn đọc sách kệ gỗ (`Y_desk = 753 px`).
   - **`D1..D3` (Đồ họa Nền giấy):** Giấy kem `#EBDDC1`, Trục thời gian (`Y_axis = 736 px`), Bản đồ cổ.
   - **`E1..E2` (Studio tối & Montage):** Studio tối tôn bảo khí (`#3C363D`) hoặc đại cảnh núi mây cam (`#FFC264`).
2. Tra [danh-muc-boi-canh-mau.md](./references/danh-muc-boi-canh-mau.md) và mở xem ảnh mẫu tương ứng trong `hinh-anh/boi-canh/` bằng `read_file` để khóa bảng màu & tỷ lệ mặt đất.

### Bước 2: Tạo file `<slug>.spec.json` & Sinh tấm nền gốc
Lưu file cấu hình tại `boi-canh/<slug>/<slug>.spec.json` (tham khảo mẫu trong [examples/](./examples/)):
- **Chế độ 1 — `"mode": "illustrated_plate"` *(Áp dụng cho Nhóm A, B, C, D3, E2)*:**
  Gọi subagent `image-generator` theo đúng mẫu trong [prompt-templates.md](./resources/prompt-templates.md), truyền đường dẫn ảnh mẫu `hinh-anh/boi-canh/<mau>.png` để sinh tấm nền minh họa 2D nét cọ tay `16:9` (không nhân vật, không chữ, chưa phủ hạt rời).
- **Chế độ 2 — `"mode": "procedural_vector"` *(Áp dụng cho Nhóm D1 Giấy kem, D2 Trục thời gian, E1 Studio tối)*:**
  Không cần gọi `image-generator`; chuyển thẳng sang Bước 3 để dựng vector chính xác tuyệt đối từ thông số JSON.

### Bước 3: Chạy bộ dựng VFX, Khóa dải sáng 1080p & Tạo biến thể thời gian
Chạy script [build-background.ps1](./scripts/build-background.ps1) (tự động căn khung `1920×1080` hoặc `2160×1215` nếu bật `overscan`, chạy C# `LockBits` kẹp sáng `L ∈ [12%, 93%]`, phủ lớp hạt VFX và sinh các biến thể `sunset` / `night` kèm trăng sao):

```powershell
# Với chế độ illustrated_plate (truyền ảnh thô vừa tạo vào -RawPlate):
powershell -ExecutionPolicy Bypass -File ".agents/skills/tao-boi-canh-2d/scripts/build-background.ps1" `
  -Spec "boi-canh/<slug>/<slug>.spec.json" `
  -RawPlate "<duong-dan-anh-tho-tu-image-generator>" `
  -OutRoot "boi-canh"

# Với chế độ procedural_vector (Timeline / Giấy kem / Studio tối):
powershell -ExecutionPolicy Bypass -File ".agents/skills/tao-boi-canh-2d/scripts/build-background.ps1" `
  -Spec "boi-canh/<slug>/<slug>.spec.json" `
  -OutRoot "boi-canh"
```

Lệnh này xuất ra:
- Ảnh nền hoàn chỉnh sẵn sàng dùng ngay tại `boi-canh/<slug>.png`
- `boi-canh/<slug>/layers/00_illustrated_base_plate.png` *(nền sạch chưa phủ hạt)* & `05_fx_lighting.png` *(lớp hạt/ánh sáng trong suốt)*
- `boi-canh/<slug>/presets/` (`preview_primary.png`, và `preview_sunset.png` / `preview_night.png` nếu khai báo trong `timeVariants`)

### Bước 4: Kiểm định Pixel tự động & Duyệt trực quan QC `50%` (Bắt buộc)
Chạy script [verify-background.ps1](./scripts/verify-background.ps1) để kiểm tra kích thước, xác nhận `#FFFFFF = 0` & `#000000 = 0`, ghép thử 2 nhân vật chuẩn (`512×640`) tại đúng `Y_stand` và xuất bảng tổng hợp:

```powershell
powershell -ExecutionPolicy Bypass -File ".agents/skills/tao-boi-canh-2d/scripts/verify-background.ps1" `
  -BackgroundDir "boi-canh/<slug>"
```

Sau khi script báo `PASS`, **bắt buộc dùng `read_file` mở xem trực tiếp** 2 tệp:
1. `boi-canh/<slug>/bang-tong-hop-<slug>.png`
2. `boi-canh/<slug>/presets/qc_with_character_50pct.png`

Chỉ bàn giao khi kiểm tra bằng mắt đạt đủ: (1) Mặt đất đứng diễn sạch thoáng, không có vật cản cắt ngang thân nhân vật cụt chân; (2) Viền nền mảnh hơn viền nhân vật, đầu và thân nhân vật tách nổi rõ ràng ở cỡ thu nhỏ `50%`; (3) Không có bóng người thừa, chữ lỗi hay hiệu ứng làm mờ ống kính.
