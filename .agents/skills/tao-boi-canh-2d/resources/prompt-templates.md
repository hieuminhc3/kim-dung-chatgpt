# Mẫu Brief Chuẩn Cho Subagent `image-generator` (Quy trình Hybrid V2)

Khi tạo tấm nền minh họa gốc (`00_illustrated_base_plate.png`) cho các bối cảnh Nhóm **A** (Ngoại cảnh), **B** (Nội thất), **C** (Phòng người dẫn) hoặc **E2** (Đại cảnh Montage), sử dụng mẫu cấu trúc Prompt dưới đây khi gọi `invoke_subagent` (`TypeName: "image-generator"`).

---

## 1. Mẫu chuẩn Nhóm A — Ngoại cảnh Thiên nhiên, Núi đá, Chùa chiền & Thành trì

```text
Create a high-craft 16:9 widescreen 2D flat cel-shaded animation background illustration (NO characters, NO people, NO animals, NO text labels) for a Wuxia 2D cutout explainer video ("<TÊN BỐI CẢNH>").

First, inspect the target style reference image at `d:\video-2d\kim-dung\hinh-anh\boi-canh\<TÊN_ẢNH_MẪU_CÙNG_NHÓM>.png` (ignore any characters or UI labels in that reference; study ONLY the background art style: warm brown ink line weight, rock/brick facets, foliage clusters, architecture, and flat ground clearing) and also view `d:\video-2d\kim-dung\nhan-vat\duong-qua\bang-tong-hop-duong-qua.png` to match the 2D chibi sprite language.

Strict Art Direction & Composition Specifications:
1. Aspect Ratio & Framing: Wide 16:9 horizontal composition. Completely EMPTY of characters, weapons, or text tags.
2. Mandatory Flat Stage Floor (Bottom ~36% of image, horizon line at ~<61%–66%> from top):
   - The bottom ~36% MUST be a wide, flat, uncluttered stage ground (`<MÃ_MÀU_ĐẤT>`, e.g. `#B4A18E` earth, `#F5E4CB` stone courtyard, or `#8D7664` battle ash-earth) where legless half-body 2D sprites will stand.
   - Keep this ground area very clean: only sparse thin horizontal hand-inked ground contour lines (or faint low-contrast stone tile joints `#D6C5AA`), 3–5 tiny flat pebbles, and a narrow foreground rim strip along the bottom 6% edge.
3. Midground (<MÔ TẢ KIẾN TRÚC / CÂY CỐI / VÁCH ĐÁ ĐỊNH DANH ĐỊA ĐIỂM>):
   - <Chi tiết nhận diện bối cảnh: cổng thành, mái chùa cong, rừng tùng cổ thụ tán mây, rừng trúc, lều Yurt...>.
   - Leave the central visual corridor open enough so two characters standing at X=32% and X=68% read clearly.
4. Far Background & Sky:
   - <Mô tả bầu trời gradient êm + núi xa / biển mây khử bão hòa S <= 15%>.
   - If fire is present, draw stylized 2D S-curved licking flame tongues in 3 crisp hard-edged color bands (`#F46830` outer, `#F89236` middle, `#FFD45C` inner core) — NOT blurry photorealistic fire.
5. Rendering Technique (CRITICAL):
   - Clean, uniform medium-thin warm dark-brown ink outlines (`#3A281C`) — thinner and softer than foreground character outlines.
   - Strictly flat matte colors + 1-step hard-edged cel shading ONLY. NO 3D realism, NO painterly airbrush gradients on solids, NO depth-of-field lens blur, NO heavy grunge noise, NO pure blinding `#FFFFFF` or pure `#000000`.
```

---

## 2. Mẫu chuẩn Nhóm B — Nội thất Cổ trang Phối cảnh 1 Điểm Tụ Tâm

```text
Create a high-craft 16:9 widescreen symmetrical 1-point perspective 2D flat cel-shaded interior background illustration (NO characters, NO people, NO text labels) for a Wuxia 2D cutout explainer video ("<TÊN NỘI THẤT>").

First, inspect the target style reference image at `d:\video-2d\kim-dung\hinh-anh\boi-canh\<17..22_ẢNH_MẪU_NỘI_THẤT>.png` (ignore the characters and speech/name tags; study ONLY the 1-point perspective room geometry, wood/stone linework, warm practical light glow, and clean floor stage).

Strict Art Direction & Composition Specifications:
1. Central 1-Point Perspective: Vanishing point centered horizontally at X=50% and vertically at Y=48%–52%. Flat back wall parallel to camera, symmetrical side walls/pillars converging inward.
2. Mandatory Flat Indoor Stage Floor (Wall-to-floor base line at ~64%–68% from top; bottom 32%–36% is clean floor):
   - Floor planks, stone slabs, or woven carpet (`<MÃ_MÀU_SÀN>`) converge gently toward the center vanishing point using thin low-contrast lines (NO dark black floor grids). Keep the foreground standing zone completely unobstructed by furniture.
3. Back Wall & Practical Lighting:
   - <Mô tả bàn thờ / ngai vàng / lò rèn / cửa sổ mắt cáo / bia đá / đèn lồng treo hai bên>.
   - Warm localized practical light glow (`#FFB347` / `#FFDA60`) from lanterns, candles, torches, or hearth contrasting against muted warm-brown or deep-plum shadows.
4. Rendering Technique: Medium-thin warm dark-brown ink outlines (`#3A281C`), flat matte fills + 1-step hard cel shading ONLY, zero characters, zero lens blur.
```

---

## 3. Mẫu chuẩn Nhóm C — Phòng Người Dẫn Hiện Đại (`Host Studio`)

```text
Create a 16:9 widescreen 2D flat cel-shaded studio room background illustration (NO person, NO chair occupant, NO text) for an animated explainer host ("<TÊN PHÒNG HOST>"), matching the style of `d:\video-2d\kim-dung\hinh-anh\boi-canh\23-phong-nguoi-dan-ban-may-tinh.png`.

Strict Layout Coordinates:
1. Back Wall (Top 0% to 70% of height): Flat cool slate blue-grey wall (`#6B717C`). Keep the central rectangle (X=35%..65%, Y=25%..70%) 100% BLANK and empty so the host's head and glasses stand out cleanly. Arrange wall props (small bookshelf top-left, round wall clock, horizontal mounted sword with red tassel, night city window top-right) strictly in the upper/side bands.
2. Foreground Wooden Desk (Bottom 30% of height, rear desk edge horizontal across 100% width at Y=70%): Flat brown wooden desk (`#6B4934` top, `#473126` front lip) with an articulated yellow-gold desk lamp on the left casting a soft warm amber light cone (`#FFBB65` bright pool on left desk surface), a ceramic mug, and an open sleek grey laptop on the right — leaving X=40%..60% clear for the host behind the desk.
3. Rendering Technique: Crisp uniform dark-brown/charcoal 2D outlines, flat matte colors + 1-step cel shading, zero characters.
```
