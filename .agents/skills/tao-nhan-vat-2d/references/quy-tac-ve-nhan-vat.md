# Bảng quy tắc vẽ nhân vật (Đặc tả kỹ thuật chuẩn hóa sản xuất)

Tài liệu này tổng hợp thông số đo đạc pixel chuẩn hóa (gốc `1280×720 px`), quy đổi chuẩn sang khung dựng **`1920×1080 px` (`×1.5`)**, đồng thời áp dụng **4 quy tắc bắt buộc chuẩn hóa sản xuất**:

1. **Hướng nhìn thống nhất 100%:** Mọi nhân vật đều đứng nghiêng **góc `3/4` (`15°–25°`), mặt hướng sang PHẢI**.
2. **Không vẽ cánh tay:** Thân nhân vật hoàn toàn không có cánh tay hay ống tay áo; **bàn tay rời chỉ xuất hiện lơ lửng cạnh thân** khi cần thao tác (cầm nắm đạo cụ, chỉ trỏ, chưởng lực).
3. **Đủ 6 biểu cảm chuẩn:** Bình thường, Vui, Buồn, Giận, Ngạc nhiên, Sợ hãi.
4. **Tách rời toàn bộ bộ phận & biểu cảm** trên cùng hệ quy chiếu khung xuất (Shared Artboard) để lắp ghép và diễn hoạt độc lập.

---

## 1. Khung xuất chuẩn & Phân loại kích thước nhân vật

| Hạng mục / Dạng nhân vật | Tỉ lệ trên khung hình | Kích thước hiển thị @ `720p` (`Rộng × Cao`) | Kích thước hiển thị @ `1080p` (`Rộng × Cao`) | Khung Artboard xuất file PNG trong suốt (`@ 1080p`) | Quy tắc góc nhìn & hướng |
| --- | --- | --- | --- | --- | --- |
| **1A. Chibi cổ trang chuẩn (đầu tròn)** | Cao `32% – 46%` khung dọc (cảnh rộng `34%`, trung cảnh `44%`) | `140–185 × 230–340 px` *(thân không tay)* | `210–278 × 345–510 px` | **`512 × 640 px`** *(dư biên cho búi tóc, bàn tay lơ lửng & đạo cụ)* | Nghiêng `3/4` (`20°`), **mặt hướng phải** |
| **1B. Chibi trung niên góc cạnh** | Cao `38% – 42%` khung dọc | `135–170 × 280–300 px` | `202–255 × 420–450 px` | **`512 × 640 px`** | Nghiêng `3/4` (`20°`), **mặt hướng phải**, cằm vát |
| **2. Người dẫn / Nhân vật hiện đại** | Cao `42% – 48%` khung dọc | `180–210 × 300–350 px` | `270–315 × 450–525 px` | **`512 × 640 px`** | Chuẩn hóa sang nghiêng `3/4` (`20°`), **mặt hướng phải** *(thay cho góc `0°` của bản gốc)* |
| **3A. Chân dung tròn Timeline (nhỏ/vừa)** | Đường kính `18% – 27%` chiều cao khung | Vòng `Ø 134 px` (nhỏ) / `Ø 196 px` (vừa) + nhãn cao `34–48 px` | Vòng `Ø 201 px` / `Ø 294 px` + nhãn cao `51–72 px` | **`360 × 420 px`** | Đầu & cổ áo nghiêng `3/4`, **mặt hướng phải** |
| **3B. Chân dung tròn Tiêu điểm (lớn)** | Đường kính `38% – 42%` chiều cao khung | Vòng `Ø 278–300 px` + nhãn cao `64–68 px` | Vòng `Ø 417–450 px` + nhãn cao `96–102 px` | **`512 × 600 px`** | Đầu & ngực trên nghiêng `3/4`, **mặt hướng phải** |
| **4. Bóng người (Silhouette sơ đồ)** | Cao `12% – 28%` khung dọc | `90–140 × 110–195 px` | `135–210 × 165–292 px` | **`300 × 360 px`** | Dáng nghiêng `3/4` hướng phải, mảng đặc không tay |

> **Quy tắc đảo hướng trong phần mềm dựng:** Luôn vẽ gốc hướng sang **phải (`+X`)**. Khi kịch bản cần hai nhân vật đối mặt nhau, nhân vật đứng bên phải khung hình dùng phép lật ngang `scaleX(-1)` trên cụm nhân vật (giữ nguyên lớp chữ/nhãn tên không bị lật ngược).

---

## 2. Tỉ lệ hình học cơ thể, Góc 3/4 hướng phải & Bàn tay lơ lửng

| Thành phần | Công thức & Tỉ lệ bắt buộc | Số đo @ `720p` (`H ≈ 280 px`) | Số đo @ `1080p` (`H ≈ 420 px`) | Quy tắc chi tiết |
| --- | --- | --- | --- | --- |
| **Tỉ lệ Đầu : Thân (Nam trưởng thành)** | **`53%–56%` : `44%–47%`** tổng chiều cao *(tính búi tóc cao: đầu `58–60%`)* | Đầu `150 px` : Thân `130 px` | Đầu `225 px` : Thân `195 px` | Thân ngắn gọn kết thúc ngang hông; **0 chân, 0 bàn chân, 0 giày** |
| **Tỉ lệ Đầu : Thân (Nữ / Thiếu niên / Trẻ em)** | **`60%–65%` : `35%–40%`** tổng chiều cao | Đầu `175 px` : Thân `105 px` | Đầu `262 px` : Thân `158 px` | Đầu to tròn chiếm ưu thế để đọc rõ biểu cảm từ cảnh rộng |
| **Hộp sọ (`Rộng : Cao`, trừ búi tóc)** | **`0.98 : 1` đến `1.03 : 1`** *(riêng trung niên góc cạnh `0.66 : 1`)* | `138 × 138 px` | `207 × 207 px` | Trục sống mũi – cằm lệch sang **phải** tâm hộp sọ **`12%–16% W_head`** (`x_trục ≈ 60% W_head` tính từ mép trái đầu) |
| **Tai & Gò má theo góc 3/4 phải** | **Chỉ vẽ 1 tai bên TRÁI** (`x ≈ 16%–28% W_head`); tai phải khuất 100% | Tai trái `24 × 32 px`; má phải nhô tròn `8–12 px` | Tai trái `36 × 48 px`; má phải nhô tròn `12–18 px` | Đường viền má phải uốn cong chữ `S` nhẹ (hõm ngang mắt, phình bầu má dưới, thu về cằm) |
| **Búi tóc / Đuôi tóc** | Cao bằng **`15%–24%`** chiều cao hộp sọ, đặt lệch góc **trên–trái** | Cao `22–38 px`, tâm búi tại `x ≈ 25% W_head` | Cao `33–57 px` | Phù hợp phối cảnh hộp sọ xoay hướng sang phải |
| **Thân không cánh tay (Armless Torso)** | Dạng hình thang cân bo góc mềm; vai rộng **`0.68–0.76 × W_head`**, đáy gấu áo rộng **`0.80–0.90 × W_head`** | Vai `96–105 px`, đáy `112–125 px`, cao `105–130 px` | Vai `144–158 px`, đáy `168–188 px`, cao `158–195 px` | **Tuyệt đối không vẽ cánh tay, không vẽ ống tay áo rủ hai bên sườn hay tay chắp sau lưng.** Hai đường biên sườn nối liền mạch từ vai xuống gấu áo |
| **Cổ áo theo hướng phải** | Cổ ẩn (`0 px`); giao lĩnh chữ `Y` **vạt trái đè lên vạt phải** | Khe cổ chữ `V` cao `12–16 px`, bản nẹp áo `12–16 px` | Khe cổ cao `18–24 px`, bản nẹp áo `18–24 px` | Đường chéo chính kéo từ vai trái xuống eo phải |
| **Đai lưng & Đường cong đáy áo** | Đai đặt tại **`55%–60%`** chiều dài thân từ cổ xuống; đáy áo võng lồi **`7%–10%`** bề ngang đáy | Đai rộng `14–20 px`; đáy võng `8–12 px` | Đai rộng `21–30 px`; đáy võng `12–18 px` | Nút thắt đai đặt lệch nhẹ sang phải (`x ≈ 56%–60%` bề ngang thân) đồng trục với cằm |
| **Bàn tay lơ lửng (Floating Hand — chỉ hiện khi thao tác)** | Đường kính nắm tay = **`20%–25% W_head`**; **mặc định ẩn (`opacity = 0`)** khi đứng yên | `28–35 × 28–36 px` *(ngón trỏ chỉ dài thêm `8–12 px`)* | `42–52 × 42–54 px` *(ngón trỏ dài thêm `12–18 px`)* | Không vẽ cổ tay hay ống tay nối vào người. Đặt lơ lửng cách sườn phải **`10–28 px @ 720p` (`15–42 px @ 1080p`)**, cao ngang ngực–vai (`45%–75%` tổng chiều cao) |

Với nhân vật không có tóc, đường bao đỉnh đầu là một vòm cong liên tục, nối mềm xuống thái dương. Giữ hình má, cằm, tai và vị trí ngũ quan theo archetype để các lớp biểu cảm và điểm neo `headBase` tiếp tục khớp. Dùng cùng đường bao cho lớp đầu, mặt nạ hiệu ứng và chân dung tròn.

### 4 tư thế chuẩn của Bàn tay lơ lửng (`hands/` — Phong cách Chibi tối giản)
1. **`hand_front_grip` (Cầm đạo cụ):** Khối nắm tròn bo mềm (`40×38 px @ 1080p`) với **1 nét cong ngón cái** và 1 mảng bóng cứng `skinShadow`, xoay đồng trục **`28°`** khớp theo chuôi vũ khí; tâm `(0, 0)` nằm chính giữa cán cầm, hộ thủ đặt gọn phía trên (`y ≤ -21`) để không đè vào mu tay.
2. **`hand_front_point` (Chỉ trỏ):** Khối tròn gọn + 1 ngón trỏ duỗi sang phải/chéo nhẹ kèm 1 nét cong nhỏ và bóng cứng 1 cấp.
3. **`hand_front_palm` (Chưởng / Xòe vẫy):** Bàn tay mở chubby tối giản gồm **1 ngón cái + 3 ngón ngắn đầu tròn**, không vẽ đường chỉ tay bên trong, có bóng cứng 1 cấp ở đáy lòng bàn tay.
4. **`hand_front_hold` (Bưng / Đỡ vật):** Bàn tay ngửa hình chén cong trơn (`rộng ~50 × cao ~28 px @ 1080p`) kèm bóng 1 cấp dùng để nâng sách, bát cơm, bầu rượu, thẻ bài.

---

## 3. Quy tắc định vị khuôn mặt & Bảng thông số 6 biểu cảm bắt buộc

### 3.1. Toạ độ chuẩn trên vùng da mặt (`H_face` tính từ chân tóc trán `0%` → đáy cằm `100%`)
- **Đường chân tóc trán:** `0%` (cách đỉnh hộp sọ `25%–32%`). Tóc mai chỉ vẽ ở **thái dương trái**, rủ xuống `45%–55% H_face`, rộng `12–18 px @ 720p` (`18–27 px @ 1080p`).
- **Trục lông mày chuẩn:** `26% – 34% H_face`.
- **Trục tâm 2 mắt:** `45% – 50% H_face`. **Mắt trái (gần)** rộng `100%`; **mắt phải (xa)** thu hẹp ngang còn **`82%–88%`**, cách viền má phải **`6–10 px @ 720p` (`9–15 px @ 1080p`)**. Khoảng hở giữa 2 mắt = `1.1–1.4 ×` chiều rộng mắt trái. **Tuyệt đối không vẽ chấm sáng trắng phản quang (no anime highlight)** trong con ngươi.
- **Mũi:** `48% – 62% H_face`, cao `14–22 px @ 720p` (`21–33 px @ 1080p`), móc chữ `L` ngược hướng mũi nhọn sang **phải**.
- **Má hồng 3 điểm:** `55% – 64% H_face` — gồm má trái (`26×16 px`), sống mũi (`14×18 px`), má phải sát rìa mặt (`14×16 px` bị cắt gọn theo viền má phải) @ `720p`.
- **Trục miệng:** `74% – 82% H_face`.

### 3.2. Bảng thông số kỹ thuật 6 biểu cảm bắt buộc

*(Số đo ghi theo chuẩn `@ 720p` / trong ngoặc là `@ 1080p`)*

| Mã & Tên biểu cảm | Lông mày (Góc nghiêng, Khoảng cách tới mắt, Nếp nhăn) | Mắt & Đồng tử (Kích thước, Biến dạng mí & Lòng trắng) | Miệng (Hình dáng & Kích thước `Rộng × Cao`) | Lớp hiệu ứng mặt đi kèm (`Má hồng`, `Mồ hôi`, `Bóng trán`) |
| --- | --- | --- | --- | --- |
| **1. `neutral`<br>Bình thường** | Ngang hoặc hơi cong nhẹ **`0° đến -4°`**; cách đỉnh mắt **`7 px` (`11 px`)**; **0** nếp nhăn | Mở `100%` chuẩn:<br>• Kiểu A (có lòng trắng): mắt trái `24×26 px` (`36×39 px`), đồng tử chiếm **`80%`**<br>• Kiểu B (hạt đậu đặc): `13×20 px` (`20×30 px`) | Nét ngang hơi cong êm dài **`22–26 px` (`33–39 px`)**, dày nét Cấp 2 `2.5 px` (`3.8 px`) | Má hồng 3 điểm chuẩn (**`Opacity 30%`**) |
| **2. `happy`<br>Vui** | Nâng cao **`+5 px` (`+8 px`)** so với chuẩn; uốn vòm cung tròn mềm (**`+8° đến +12°`**) | **Mắt cười cong hình vòm chữ `︵`** (`rộng 22–26 × cao 9 px` / `33–39 × 14 px`, nét dày `3.8 px` / `5.7 px`), đuôi mắt hơi cụp vui | Cười mở chữ `D` ngửa **`30 × 20 px` (`45 × 30 px`)** lộ nền họng `#5E211E` + lưỡi hồng `#E06D65` *(hoặc cười mỉm chữ `◡` võng `8 px`)* | Má hồng tăng nhẹ **`Opacity 40%`**, đẩy cao lên `+2 px` (`+3 px`) |
| **3. `sad`<br>Buồn** | Đầu mày nhíu cao, đuôi mày cụp sâu chữ `八` (**`-18° đến -25°`**); 2 đầu mày xích gần nhau `4 px` (`6 px`) | Mí trên sụp che **`30%–35%`** mắt (chiều cao mắt giảm còn `65–70%`); có thể thêm ngấn lệ `6×4 px` (`9×6 px`) ở khóe mắt dưới | Nét cong úp ngược chữ `︵` hoặc hơi gợn mếu **`18–22 × 5 px` (`27–33 × 8 px`)**, hạ thấp xuống `+2 px` | Giảm má hồng xuống **`Opacity 12%–15%`** |
| **4. `angry`<br>Giận** | Ép sát mắt (cách `0–2 px`, đè lấp `15%` đỉnh mắt); xếch chữ `V` gắt (**`+20° đến +28°`**); kèm **2 vạch nhăn ấn đường** cao `8 px` (`12 px`) | Cạnh trên mắt bị cắt vát chéo theo lông mày; đồng tử giữ `80%` nhìn găm thẳng về bên phải | Quát lớn hình thang bo góc **`30–34 × 24 px` (`45–51 × 36 px`)**: răng trên trắng `#FAF6EE` cao `4.5 px` (`7 px`), họng `#5E211E`, lưỡi `#E06D65` | Má hồng giữ `30%`; tùy chọn bật dấu gân giận ở thái dương trái (`18×18 px` / `27×27 px`) |
| **5. `surprised`<br>Ngạc nhiên** | Nhướng vọt lên cao **`+9–12 px` (`+14–18 px`)** so với chuẩn; cong vòm tròn cao | Khung mắt mở to **`120%` chiều cao**; **đồng tử thu nhỏ còn `50%–55%`** đặt lọt giữa, lộ lòng trắng `#F9F7F1` bao quanh cả 4 phía *(áp dụng cho cả nhân vật vốn dùng mắt Kiểu B)* | Mở tròn chữ `O` / bầu dục đứng **`18 × 24 px` (`27 × 36 px`)**, không lộ răng, chỉ tô họng tối `#5E211E` + đáy lưỡi nhỏ | Má hồng giữ `25%` |
| **6. `fearful`<br>Sợ hãi** | Đầu mày nhíu cao, thân mày lượn sóng chữ `~` cụp đuôi sâu (**`-22° đến -28°`**); kèm **1–2 vạch nhăn mảnh** giữa trán | Mắt mở lớn `115%`, mí dưới co nhẹ lên `2 px`; **đồng tử co cực nhỏ còn `35%–42%`** diện tích mắt, lộ nhiều lòng trắng `#F9F7F1` | Mở méo lượn sóng hạt đậu ngược **`28 × 18 px` (`42 × 27 px`)**, lộ hàm răng nghiến hoặc họng tối | **Tắt má hồng (`0%`)** + bật **bóng xám tím trán** (`#5C5870`, `Opacity 24%`, phủ `0%–48% H_face`) + **1 giọt mồ hôi** `8×14 px` (`12×21 px`) ở thái dương trái |

*(Lưu ý phụ trợ diễn hoạt thoại: Ngoài 6 miệng biểu cảm trên, mỗi nhân vật chuẩn bị thêm `mouth_talk_half` kích thước `20×11 px @ 720p` / `30×16 px @ 1080p` và `eye_blink` nét nhắm ngang `22 px` để chớp mắt `3–5 frame` và nhép lời).*

---

## 4. Phân cấp độ dày nét vẽ & Bảng màu 1 cấp bóng

### 4.1. Độ dày nét vẽ (`round cap`, `round join`, liền mạch, không cọ hạt)
| Cấp độ nét | Vùng áp dụng | Độ dày @ `720p` | Độ dày @ `1080p` | Tỉ lệ | Mã màu chuẩn (`HEX`) |
| --- | --- | --- | --- | --- | --- |
| **Cấp 1 — Viền bao ngoài** | Viền tổng thể đầu, mặt, tai trái, thân không tay, bàn tay lơ lửng | **`4.0 px`** (`3.8–4.5 px`) | **`6.0 px`** (`5.7–6.8 px`) | `100%` | Cổ trang: Nâu đen ấm **`#3A1A06` – `#4D2717`**<br>Hiện đại: Đen mực **`#0E0807` – `#140D0C`** |
| **Cấp 2 — Nét cấu trúc trong** | Cổ áo chữ `Y`, đai lưng, ranh giới búi/mảng tóc, miệng, sống mũi | **`2.4 px`** (`2.2–2.8 px`) | **`3.6 px`** (`3.3–4.2 px`) | `60%` | Nâu sẫm **`#4D2719` – `#552821`** |
| **Cấp 3 — Nét chi tiết phụ** | Vân xoăn mặt tóc, nếp nhăn ấn đường, lòng tai, nếp vải nhỏ dưới đai | **`1.6 px`** (`1.5–2.0 px`) | **`2.4 px`** (`2.2–3.0 px`) | `40%` | Nâu trung tính / màu nền tối hơn `35%` |
| **Khung Chân dung tròn** | Vòng khung avatar trên Timeline / Sơ đồ | Nhỏ: **`6.0 px`** · Lớn: **`9.5 px`** | Nhỏ: **`9.0 px`** · Lớn: **`14.2 px`** | — | Vòng đỏ gạch **`#7D2620` – `#862A22`** + viền tối **`#392112`** |

### 4.2. Bảng màu chuẩn & Đổ bóng phẳng 1 cấp (`1-Step Cel Shading`)
- **Da nam cổ trang:** Nền `#E5B09A` – `#F6C1A7` · Bóng cổ/tai `#CC9D8B` (`ΔL = -10%`).
- **Da nữ / trẻ nhỏ:** Nền `#F0C1AF` – `#F6C9B8` · Bóng cổ `#D9ABA0` (`ΔL = -9%`).
- **Da nhân vật hiện đại:** Nền `#FFE3D0` · Bóng cổ `#D8BEB0`. (Gọng kính nếu có: đen `#0A0504`, dày `8 px @ 720p` / `12 px @ 1080p`, mắt kính phải thu hẹp `85%` theo góc `3/4`).
- **Má hồng & Đỏ mũi:** `#D57666` – `#EE9076` (nam) / `#DB8E85` – `#EB9587` (nữ), biên mềm, không viền.
- **Mắt & Miệng:** Lòng trắng `#F9F7F1` · Đồng tử `#271C1C` – `#310F0E` · Họng `#5E211E` · Lưỡi `#E06D65` · Răng `#FAF6EE`.
- **Tóc:** Đen ấm `#393234` · Nâu `#503E37` · Bạc `#D0CFCD` (bóng gáy giảm sáng `ΔL = -10%`, **không vẽ vệt bóng trắng trên tóc**).
- **Trang phục:** 1 màu nền lì + tối đa 1 mảng bóng cứng giảm sáng **`ΔL = 9%–14%`** đặt ở vạt khuất và dưới đai lưng. **Áo trắng luôn tô trắng ngà `#EEE6D1`** (bóng `#CFC6B2` / `#AC9389`), tuyệt đối không dùng `#FFFFFF` tinh khiết.

---

## 5. Quy chuẩn tách bộ phận & biểu cảm (Modular Rigging Spec)

Mọi layer của cùng một nhân vật đều xuất ra file **PNG nền trong suốt cùng kích thước Artboard `512 × 640 px` (`@ 1080p`)** (hoặc `360 × 450 px @ 720p`) đã căn sẵn đúng vị trí lắp ghép — khi xếp chồng tại tọa độ `(0, 0)` sẽ khớp khít tuyệt đối `100%`:

| Thứ tự Z (Dưới → Trên) | Thư mục / Tên tệp chuẩn | Nội dung trên Layer (Đã tách độc lập) | Tâm xoay `Pivot (x, y)` @ `1080p` | Quy tắc bật / tắt & tái sử dụng |
| --- | --- | --- | --- | --- |
| **`Z = 0`** | `base/00_ground_shadow.png` | Hình elip đen nâu mờ (`Opacity 22%`) dưới đáy thân | `(256, 575)` — tâm elip | Luôn bật ở cảnh đứng đất; co giãn theo nhịp nhún |
| **`Z = 1`** | `base/01_hair_back.png` | Búi tóc sau / mảng tóc dài xõa sau lưng *(nếu nhân vật có)* | **Khóa chung `headBase`**: `(248, 378)` nam · `(248, 394)` nữ | Xếp dưới thân `Z = 2` để giấu sau cổ áo, nhưng **khóa chặt chung 1 khối chuyển động với `03_head_base`**; với tóc dài nối liền đường bao ngoài, bỏ đường viền cắt `6 px` ở vùng giao nhau với `06_hair_front_hat` |
| **`Z = 2`** | `base/02_torso_armless.png` | Thân nửa trên **không cánh tay**, cổ áo chữ `Y`, đai lưng, vạt cong đáy | `(256, 558)` nam · `(256, 556)` nữ | Cố định hoặc nghiêng nhẹ `±3°` khi hành động |
| **`Z = 3`** | `hands/hand_back_*.png` | Bàn tay lơ lửng phía xa (bên phải màn hình, `scale 90%`) *(hiếm dùng, chỉ bật khi cầm song đao/2 tay)* | Tâm nắm tay | **Mặc định ẩn (`false`)**; chỉ bật khi thao tác 2 tay |
| **`Z = 4`** | `base/03_head_base.png` | Hộp sọ, da mặt hướng phải `3/4`, tai trái, sống mũi *(trống mày, mắt, miệng)* | `(248, 378)` nam · `(248, 394)` nữ | Dùng chung 1 file duy nhất cho cả 6 biểu cảm; hợp nhất cùng `01_hair_back` và `06_hair_front_hat` thành 1 khối đầu–tóc |
| **`Z = 5`** | `fx_face/04_gloom_shadow.png` | Mảng tối tím xám `#5C5870` phủ nửa trên mặt | Khóa theo `03_head_base` | **Chỉ bật ở biểu cảm `fearful`** (hoặc cảnh suy sụp) |
| **`Z = 6`** | `base/05_blush_3pt.png` | 2 đốm má hồng + 1 đốm đỏ sống mũi | Khóa theo `03_head_base` | `neutral/angry: 30%` · `happy: 40%` · `sad: 15%` · `fearful: 0%` |
| **`Z = 7`** | `expressions/eyes/eye_<6_state>.png` | 6 bộ mắt (`neutral`, `happy`, `sad`, `angry`, `surprised`, `fearful`) + `eye_blink.png` | Khóa theo `03_head_base` | Chỉ bật **1 file mắt** tại một thời điểm |
| **`Z = 8`** | `expressions/mouths/mouth_<6_state>.png` | 6 bộ miệng (`neutral`, `happy`, `sad`, `angry`, `surprised`, `fearful`) + `mouth_talk_half.png` | Khóa theo `03_head_base` | Chỉ bật **1 file miệng** tại một thời điểm *(nếu có râu quanh miệng thì đặt `08b_beard.png` ngay dưới viền môi)* |
| **`Z = 9`** | `base/06_hair_front_hat.png` | Tóc mái, tóc mai thái dương trái, băng trán / mũ / mão | Khóa theo `03_head_base` | Che chân trán & rìa trên thái dương; nằm dưới lông mày để đọc rõ biểu cảm |
| **`Z = 10`** | `expressions/brows/brow_<6_state>.png` | 6 bộ lông mày (đã gộp sẵn nếp nhăn ấn đường ở `angry` & `fearful`) | Khóa theo `03_head_base` | Vẽ đè lên tóc mái/băng trán giúp đọc cảm xúc rõ từ cảnh rộng |
| **`Z = 11`** | `fx_face/07_sweat_or_vein.png` | `fx_sweat.png` (giọt mồ hôi `fearful`) / `fx_vein.png` (gân giận `angry`) | Thái dương trái `(175, 215)` | Bật theo biểu cảm tương ứng |
| **`Z = 12`** | `hands/hand_front_<pose>.png` + `prop` | 4 pose bàn tay lơ lửng chibi tối giản (`grip`, `point`, `palm`, `hold`) + lớp đạo cụ gắn đồng trục `28°` tại tâm `hand_front_grip` | `(392, 444)` nam · `(390, 456)` nữ · `(388, 446)` trung niên | **Mặc định ẩn (`false`)**; tách sườn phải `24–32 px`, chỉ xuất hiện khi cầm vật, chỉ trỏ hoặc ra chiêu |

---

## 6. Cấu trúc thư mục xuất tài nguyên cho mỗi nhân vật & Checklist QC

```text
<ten-nhan-vat>/
├── base/
│   ├── 00_ground_shadow.png
│   ├── 01_hair_back.png          (tùy nhân vật)
│   ├── 02_torso_armless.png      (bắt buộc không cánh tay)
│   ├── 03_head_base.png          (góc 3/4 hướng phải, trống ngũ quan động)
│   ├── 05_blush_3pt.png
│   └── 06_hair_front_hat.png     (+ beard.png nếu có râu)
├── expressions/
│   ├── brows/   (brow_neutral, brow_happy, brow_sad, brow_angry, brow_surprised, brow_fearful)
│   ├── eyes/    (eye_neutral, eye_happy, eye_sad, eye_angry, eye_surprised, eye_fearful, eye_blink)
│   ├── mouths/  (mouth_neutral, mouth_happy, mouth_sad, mouth_angry, mouth_surprised, mouth_fearful, mouth_talk_half)
│   └── presets/ (6 ảnh ghép sẵn kiểm tra nhanh: 01_binh_thuong ... 06_so_hai.png)
├── fx_face/
│   ├── 04_gloom_shadow.png
│   ├── fx_sweat.png
│   └── fx_vein.png
└── hands/                        (chỉ bật khi thao tác, lơ lửng không cẳng tay)
    ├── hand_front_grip.png
    ├── hand_front_point.png
    ├── hand_front_palm.png
    └── hand_front_hold.png
```

### Checklist kiểm định chất lượng (QC)
- [ ] **Hướng & Phối cảnh:** Mặt xoay đúng `3/4` sang **phải**, chỉ có **1 tai bên trái**, mắt phải hẹp hơn mắt trái `12%–18%`, cổ áo vạt trái đè vạt phải.
- [ ] **Khối Đầu–Tóc thống nhất & khung chân dung:** Tóc trước, tóc sau và hộp sọ hợp thành 1 khối liền mạch (không có viền cắt `6 px` giữa tóc trước–tóc sau, khóa chung pivot `headBase` khi diễn hoạt), mai tóc vuốt mềm, tóc sau không thò mảng tối qua bên phải cổ áo; chân dung tròn hiển thị đủ búi tóc trên đỉnh nếu có. Với đầu trọc, kiểm tra vòm đầu tròn đều, nối mềm xuống thái dương và nằm trọn trong khung chân dung.
- [ ] **Không tay & Bàn tay lơ lửng tối giản:** `02_torso_armless.png` hoàn toàn trơn hai bên sườn (không ống tay, không cánh tay), đáy bo cong lồi `12–18 px @ 1080p`. Bàn tay trong `hands/` tối giản gọn nét viền Cấp 1 (`6 px @ 1080p`), cách sườn phải `24–32 px`, khớp trục `28°` với chuôi vũ khí (hộ thủ không đè bàn tay).
- [ ] **Đủ 6 biểu cảm tách lớp:** Chuyển đổi mượt cả 6 trạng thái (`neutral`, `happy`, `sad`, `angry`, `surprised`, `fearful`) trên cùng 1 `03_head_base.png` mà không hở nét hay lệch vị trí.
- [ ] **Kiểm tra thu nhỏ 50%:** Cả 6 biểu cảm phân biệt được ngay lập tức ở kích thước hiển thị nhỏ mà không có chấm sáng trắng anime trong mắt.
