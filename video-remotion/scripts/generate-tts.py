#!/usr/bin/env python3
"""
Pipeline sinh giọng đọc VieNeu-TTS v3 Turbo (giọng Hải Đăng, 48 kHz) cho 43 cảnh
của dự án Toàn cảnh 2.200 năm Vũ trụ Kim Dung.

Chức năng chính:
1. Đọc trực tiếp kịch bản 01-kich-ban-loi-binh-2200-nam.md và ánh xạ sang SC-01..SC-43.
2. Lọc bỏ [BGM], [SFX], *(ghi chú sắc thái)*, Markdown; giữ nguyên [Ngắt Xs].
3. Chuẩn hóa phát âm Hán-Việt, năm lịch sử, phân số, từ vay mượn (pronunciation_map).
4. Tách câu an toàn <= 220 ký tự (dưới ngưỡng max_chars=256 của v3turbo).
5. Cache MD5 tăng dần theo từng câu trong cache_tts/ (sửa 1 câu chỉ chạy lại ~3s).
6. Ghép WAV từng cảnh, chuẩn hóa FFmpeg (highpass=f=60, loudnorm -16 LUFS, 48kHz mono pcm_s16le).
7. Xuất tự động:
   - public/audio/voiceover/manifest.json
   - src/config/timings.ts
   - src/config/subtitles/ch00.ts .. ch08.ts + index.ts (<= 14 âm tiết/dòng)
"""

from __future__ import annotations

from contextlib import contextmanager
import argparse
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import wave
from pathlib import Path
from typing import Any

try:
    import fcntl
except ImportError:
    fcntl = None  # type: ignore[assignment]

try:
    import msvcrt
except ImportError:
    msvcrt = None  # type: ignore[assignment]

import numpy as np

SCRIPT_DIR = Path(__file__).resolve().parent
REMOTION_DIR = SCRIPT_DIR.parent
PROJECT_ROOT = REMOTION_DIR.parent
VIENEU_TTS_DIR = Path(os.environ.get("VIENEU_TTS_DIR", PROJECT_ROOT.parent / "vieneu-tts"))
os.environ.setdefault("HF_HOME", str(VIENEU_TTS_DIR / ".hf-cache"))

SCRIPT_MD_PATH = PROJECT_ROOT / "kich-ban" / "01-kich-ban-loi-binh-2200-nam.md"
VOICEOVER_DIR = REMOTION_DIR / "public" / "audio" / "voiceover"
RAW_DIR = REMOTION_DIR / "cache_tts" / "raw_scenes"
CACHE_DIR = REMOTION_DIR / "cache_tts"
TIMINGS_TS_PATH = REMOTION_DIR / "src" / "config" / "timings.ts"
SUBTITLES_DIR = REMOTION_DIR / "src" / "config" / "subtitles"
MANIFEST_PATH = VOICEOVER_DIR / "manifest.json"
PARSED_SCRIPT_PATH = CACHE_DIR / "voiceover-script.json"

SAMPLE_RATE = 48000
FPS = 30
VOICE_PRESET = "Hải Đăng"
INTER_SENTENCE_PAUSE_SEC = 0.35
MAX_TTS_CHARS = 220
MAX_SUB_SYLLABLES = 14

TTS_PARAMS: dict[str, Any] = {
    "mode": "v3turbo",
    "voice": VOICE_PRESET,
    "temperature": 0.72,
    "top_k": 25,
    "top_p": 0.92,
    "repetition_penalty": 1.2,
    "denoise": True,
    "max_chars": 256,
    "silence_p": 0.12,
}

CHAPTER_META = [
    ("ch00", "Ch00ColdOpen", "Mở đầu: Nghịch lý 2.200 năm", ["SC-01", "SC-02", "SC-03", "SC-04"]),
    ("ch01", "Ch01VietNuKiem", "Chương 1: Bình minh thần thoại — Việt Nữ Kiếm", ["SC-05", "SC-06", "SC-07", "SC-08"]),
    ("ch02", "Ch02ThienLong", "Chương 2: Đỉnh cao nội lực Bắc Tống — Thiên Long Bát Bộ", ["SC-09", "SC-10", "SC-11", "SC-12", "SC-13"]),
    ("ch03", "Ch03XaDieuThanDieu", "Chương 3: Nam Tống – Mông Cổ & Đêm lửa Tương Dương", ["SC-14", "SC-15", "SC-16", "SC-17", "SC-18", "SC-19", "SC-20"]),
    ("ch04", "Ch04YThienTieuNgao", "Chương 4: Bình minh cuối Nguyên & Tà dương Đại Minh", ["SC-21", "SC-22", "SC-23", "SC-24", "SC-25", "SC-26"]),
    ("ch05", "Ch05OcDaoGiauNghe", "Chương 5: Nhóm tác phẩm ngoại biên", ["SC-27", "SC-28", "SC-29", "SC-30"]),
    ("ch06", "Ch06DaiBacLocDinh", "Chương 6: Đại bác Hồng Y & Lộc Đỉnh Ký", ["SC-31", "SC-32", "SC-33", "SC-34", "SC-35"]),
    ("ch07", "Ch07TuyetSonPhiHo", "Chương 7: Khúc vĩ thanh trên đỉnh Tuyết Sơn", ["SC-36", "SC-37", "SC-38", "SC-39"]),
    ("ch08", "Ch08TongKet", "Chương 8: Tổng kết 4 quy luật & Chữ Hiệp", ["SC-40", "SC-41", "SC-42", "SC-43"]),
]

# Thời lượng fallback theo bảng phân cảnh 02-bang-phan-canh-storyboard.md (giây)
STORYBOARD_FALLBACK_SEC: dict[str, int] = {
    "SC-01": 28, "SC-02": 27, "SC-03": 60, "SC-04": 65,
    "SC-05": 45, "SC-06": 45, "SC-07": 45, "SC-08": 45,
    "SC-09": 50, "SC-10": 55, "SC-11": 55, "SC-12": 45, "SC-13": 35,
    "SC-14": 50, "SC-15": 60, "SC-16": 50, "SC-17": 35, "SC-18": 30, "SC-19": 15, "SC-20": 30,
    "SC-21": 55, "SC-22": 55, "SC-23": 30, "SC-24": 55, "SC-25": 45, "SC-26": 45,
    "SC-27": 60, "SC-28": 50, "SC-29": 60, "SC-30": 55,
    "SC-31": 60, "SC-32": 55, "SC-33": 35, "SC-34": 50, "SC-35": 55,
    "SC-36": 50, "SC-37": 45, "SC-38": 50, "SC-39": 50,
    "SC-40": 35, "SC-41": 80, "SC-42": 65, "SC-43": 30,
}

# Ánh xạ từng đoạn thoại trong 01-kich-ban-loi-binh-2200-nam.md sang đúng SC-01..SC-43
# Mỗi tuple: (scene_id, expected_substring_anchors) -> khớp chính xác theo thứ tự xuất hiện
GLOSSARY_TEST_LINES = [
    "Năm bốn trăm bảy mươi ba trước Công nguyên, hành trình hai ngàn hai trăm năm võ học Kim Dung chính thức bắt đầu.",
    "Đoàn Dự sở hữu Lục Mạch Thần Kiếm, còn Tiêu Dao phái có Bát Hoang Lục Hợp Duy Ngã Độc Tôn Công.",
    "Sự kiện Tĩnh Khang chi sỉ năm một nghìn một trăm hai mươi bảy và điển tích Tây Tử phủ tâm.",
    "Bên trong Đồ Long Đao và Ỷ Thiên Kiếm cất giấu binh pháp Vũ Mục Di Thư.",
    "Thích Trường Phát xuyên tạc Đường Thi Kiếm Pháp thành Thảng Thi Kiếm Pháp để lừa đồ đệ Địch Vân.",
    "Hồng Y Đại Pháo nổ vang ngoài đảo Thần Long, rồi Vi Tiểu Bảo ký Hiệp ước Nơ-chin-xcơ năm một nghìn sáu trăm tám mươi chín.",
]


# ---------------------------------------------------------------------------
# Bộ chuyển đổi số, năm, phân số & từ điển phát âm tiếng Việt
# ---------------------------------------------------------------------------

VI_DIGITS = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"]


def read_two_digits(n: int, is_year_tail: bool = False) -> str:
    tens = n // 10
    ones = n % 10
    if tens == 0:
        return VI_DIGITS[ones]
    if tens == 1:
        if ones == 0:
            return "mười"
        if ones == 5:
            return "mười lăm"
        return f"mười {VI_DIGITS[ones]}"
    base = f"{VI_DIGITS[tens]} mươi"
    if ones == 0:
        return base
    if ones == 1:
        return f"{base} mốt"
    if ones == 4:
        return f"{base} tư"
    if ones == 5:
        return f"{base} lăm"
    return f"{base} {VI_DIGITS[ones]}"


def read_three_digits(n: int, full_hundreds: bool = False) -> str:
    hundreds = n // 100
    rem = n % 100
    parts: list[str] = []
    if hundreds > 0 or full_hundreds:
        parts.append(f"{VI_DIGITS[hundreds]} trăm")
    if rem == 0:
        return " ".join(parts) if parts else "không"
    if rem < 10:
        if parts:
            parts.append(f"linh {VI_DIGITS[rem]}" if not full_hundreds else f"lẻ {VI_DIGITS[rem]}")
        else:
            parts.append(VI_DIGITS[rem])
    else:
        parts.append(read_two_digits(rem))
    return " ".join(parts)


def num_to_vietnamese(n: int, thousand_word: str = "nghìn") -> str:
    if n < 0:
        return f"âm {num_to_vietnamese(-n, thousand_word)}"
    if n < 100:
        return read_two_digits(n)
    if n < 1000:
        return read_three_digits(n, full_hundreds=False)
    thousands = n // 1000
    rem = n % 1000
    head = f"{num_to_vietnamese(thousands, thousand_word)} {thousand_word}"
    if rem == 0:
        return head
    hundreds = rem // 100
    rem2 = rem % 100
    if hundreds == 0:
        tail = f"không trăm {read_two_digits(rem2)}" if rem2 >= 10 else f"không trăm linh {VI_DIGITS[rem2]}"
    else:
        tail = read_three_digits(rem, full_hundreds=True)
    return f"{head} {tail}"


EXPLICIT_PRONUNCIATION_MAP: dict[str, str] = {
    "473 TCN": "bốn trăm bảy mươi ba trước Công nguyên",
    "494 TCN": "bốn trăm chín mươi tư trước Công nguyên",
    "2.200 năm": "hai ngàn hai trăm năm",
    "1.500 năm": "một ngàn năm trăm năm",
    "100 / 100": "một trăm trên một trăm",
    "14/18": "mười bốn trên mười tám",
    "12/18": "mười hai trên mười tám",
    "Nerchinsk": "Nơ-chin-xcơ",
    "video": "vi-đê-ô",
    "logic": "lô-gích",
}


def apply_pronunciation_map(text: str) -> str:
    out = text
    # Thay thế từ điển tường minh trước (dài -> ngắn)
    for src in sorted(EXPLICIT_PRONUNCIATION_MAP.keys(), key=len, reverse=True):
        out = out.replace(src, EXPLICIT_PRONUNCIATION_MAP[src])

    # Số dạng phân số A/B
    out = re.sub(
        r"\b(\d+)\s*/\s*(\d+)\b",
        lambda m: f"{num_to_vietnamese(int(m.group(1)))} trên {num_to_vietnamese(int(m.group(2)))}",
        out,
    )

    # Số có dấu chấm hàng nghìn (vd: 2.200, 1.500)
    out = re.sub(
        r"\b(\d{1,3})\.(\d{3})\b",
        lambda m: num_to_vietnamese(int(m.group(1) + m.group(2)), thousand_word="ngàn"),
        out,
    )

    # Các số nguyên còn lại (năm 1090..1972, điểm 100, 95, 80, 28...)
    out = re.sub(
        r"\b(\d+)\b",
        lambda m: num_to_vietnamese(int(m.group(1)), thousand_word="nghìn"),
        out,
    )

    # Chuẩn hóa dấu câu cho VieNeu-TTS v3turbo
    out = out.replace(" — ", ", ").replace("—", ", ")
    out = out.replace(" – ", ", ").replace("–", ", ")
    out = out.replace("...", ",")
    out = re.sub(r'[“”"«»]', "", out)
    out = re.sub(r"\s+([,.;:!?])", r"\1", out)
    out = re.sub(r",\s*,+", ", ", out)
    out = re.sub(r"\s+", " ", out).strip()
    return out


def clean_display_text(text: str) -> str:
    out = text
    # Xóa [BGM: ...], [SFX: ...], *(ghi chú)*
    out = re.sub(r"\[(?:BGM|SFX):[^\]]*\]", "", out)
    out = re.sub(r"\*\([^)]+\)\*", "", out)
    # Xóa ký tự Markdown giữ lại nội dung chữ (kể cả dấu gạch đầu dòng ở từng dòng)
    out = re.sub(r"(?m)^\s*-\s+", "", out)
    out = re.sub(r"\s+-\s+(?=[A-ZÀ-Ỹ])", " ", out)
    out = out.replace("**", "").replace("*", "").replace("`", "")
    out = re.sub(r"\s+", " ", out).strip()
    return out


# ---------------------------------------------------------------------------
# Phân tích 01-kich-ban-loi-binh-2200-nam.md -> 43 cảnh SC-01..SC-43
# ---------------------------------------------------------------------------

def extract_raw_paragraphs(md_path: Path) -> list[str]:
    lines = md_path.read_text(encoding="utf-8").splitlines()
    paragraphs: list[str] = []
    in_body = False
    for raw in lines:
        s = raw.strip()
        if s.startswith("## MỞ ĐẦU"):
            in_body = True
            continue
        if not in_body or not s:
            continue
        if s.startswith("---") or s.startswith("## ") or s.startswith("**["):
            continue
        if s.startswith("**Tác phẩm:**") or s.startswith("**Chỉ số") or s.startswith("**Thời lượng:**"):
            continue
        if re.fullmatch(r"`?\[(?:BGM|SFX):[^\]]*\]`?", s):
            continue
        paragraphs.append(s)
    return paragraphs


def split_sentence_at_marker(text: str, marker: str, include_marker_in_first: bool = True) -> tuple[str, str]:
    idx = text.find(marker)
    if idx == -1:
        raise ValueError(f"Không tìm thấy điểm tách '{marker}' trong đoạn:\n{text}")
    if include_marker_in_first:
        cut = idx + len(marker)
        return text[:cut].strip(), text[cut:].strip()
    return text[:idx].strip(), text[idx:].strip()


def build_scene_script_mapping(paragraphs: list[str]) -> dict[str, str]:
    """
    Ánh xạ chính xác các đoạn văn trong 01-kich-ban-loi-binh-2200-nam.md vào SC-01..SC-43
    đúng thứ tự thời gian và đồng bộ với 02-bang-phan-canh-storyboard.md.
    """
    if len(paragraphs) < 70:
        raise RuntimeError(f"Số đoạn đọc bất thường ({len(paragraphs)} đoạn). Kiểm tra file kịch bản.")

    def find_idx(prefix_or_substr: str, start: int = 0) -> int:
        for i in range(start, len(paragraphs)):
            if prefix_or_substr in paragraphs[i]:
                return i
        raise ValueError(f"Không tìm thấy đoạn chứa: {prefix_or_substr}")

    # Xác minh từng đoạn theo thứ tự từ đầu đến cuối
    p_sc01 = find_idx("Năm 473 trước Công nguyên")
    p_sc02 = find_idx("Thế nhưng... hãy tua nhanh", p_sc01 + 1)
    p_sc03a = find_idx("Xin chào các bạn!", p_sc02 + 1)
    p_sc03b = find_idx("Triều đại càng lùi về cổ xưa", p_sc03a + 1)
    p_sc04a = find_idx("Từ năm 1955 đến năm 1972", p_sc03b + 1)
    p_sc04b = find_idx("Trong video ngày hôm nay", p_sc04a + 1)

    p_sc05 = find_idx("Hành trình 2.200 năm bắt đầu", p_sc04b + 1)
    p_sc06a = find_idx("Giữa lúc Phạm Lãi đang bế tắc", p_sc05 + 1)
    p_sc06b = find_idx("Chính sự phản xạ hồn nhiên", p_sc06a + 1)
    p_sc07a = find_idx("Thế nhưng đỉnh cao võ học đầu tiên ấy", p_sc06b + 1)
    p_sc07b = find_idx("Ngay khoảnh khắc vẻ đẹp tuyệt trần", p_sc07a + 1)
    p_sc08a = find_idx("Bạn hãy để ý chi tiết này", p_sc07b + 1)
    p_sc08b = find_idx("Từ thời Xuân Thu sang Hán", p_sc08a + 1)

    p_sc09 = find_idx("Bước sang thế kỷ thứ mười một", p_sc08b + 1)
    p_sc10a = find_idx("Chính sự cạnh tranh sống còn", p_sc09 + 1)
    p_sc10b = find_idx("Hoàng tộc Đại Lý sở hữu", p_sc10a + 1)
    p_sc10c = find_idx("Phái Tiêu Dao nắm giữ", p_sc10b + 1)
    p_sc10d = find_idx("Còn tại Tàng Kinh Các chùa Thiếu Lâm", p_sc10c + 1)
    p_sc11 = find_idx("Đứng ở tâm chấn thời đại ấy", p_sc10d + 1)
    p_sc12a = find_idx("vết nứt đầu tiên của sự suy tàn", p_sc11 + 1)
    p_sc12b = find_idx("Năm 1093, trước bờ vực chiến tranh", p_sc12a + 1)
    p_sc13 = find_idx("Đoàn Dự lên ngôi vua Đại Lý", p_sc12b + 1)

    p_sc14 = find_idx("Gần một thế kỷ sau thời", p_sc13 + 1)
    p_sc15a = find_idx("Hãy nhìn vào đỉnh cao võ lâm thời Nam Tống", p_sc14 + 1)
    p_sc15b = find_idx("Ở thời Bắc Tống, Đoàn Dự phất ngón tay", p_sc15a + 1)
    p_sc16 = find_idx("Sang đến **Thần Điêu Hiệp Lữ**", p_sc15b + 1)
    p_sc17 = find_idx("Năm 1259, dưới chân thành Tương Dương", p_sc16 + 1)
    p_sc18a = find_idx("Nhưng lịch sử thật thì không có phép màu", p_sc17 + 1)
    p_sc18b_raw = find_idx("Biết trước ngày thành vỡ", p_sc18a + 1)
    sc18_part2, sc19_part1 = split_sentence_at_marker(
        paragraphs[p_sc18b_raw], "Đêm Tương Dương chìm trong biển lửa", include_marker_in_first=False
    )
    p_sc19b = find_idx("cú đại đứt gãy lớn nhất", p_sc18b_raw + 1)
    p_sc20 = find_idx("Hãy dừng lại một nhịp ở cột mốc năm 1273", p_sc19b + 1)

    p_sc21 = find_idx("Ngược lại khoảng mười năm trước", p_sc20 + 1)
    p_sc22a = find_idx("Trong bối cảnh cuối thời nhà Nguyên", p_sc21 + 1)
    p_sc22b = find_idx("Ngoài Trương Tam Phong trăm tuổi", p_sc22a + 1)
    p_sc22c = find_idx("Chu Chỉ Nhược vì nôn nóng báo thù", p_sc22b + 1)
    p_sc23 = find_idx("Và đáng buồn hơn cả:", p_sc22c + 1)
    p_sc24 = find_idx("Bước vào giữa triều đại nhà Minh", p_sc23 + 1)
    p_sc25a = find_idx("Hai đỉnh cao võ học của *Tiếu Ngạo Giang Hồ*", p_sc24 + 1)
    p_sc25b = find_idx("Một bên là **Độc Cô Cửu Kiếm**", p_sc25a + 1)
    p_sc26a = find_idx("Bên kia là **Quỳ Hoa Bảo Điển**", p_sc25b + 1)
    p_sc26b = find_idx("Bạn thấy đấy!", p_sc26a + 1)

    p_sc27a = find_idx("Trước khi bước sang tiếng đại bác", p_sc26b + 1)
    p_sc27b = find_idx("Có một câu hỏi rất thú vị", p_sc27a + 1)
    p_sc27c = find_idx("Câu trả lời của Kim Dung cực kỳ tinh tế", p_sc27b + 1)
    p_sc28 = find_idx("Cuối cùng, chỉ có cậu thanh niên chất phác", p_sc27c + 1)
    p_sc29 = find_idx("Nếu *Hiệp Khách Hành* nói về sự sai lệch", p_sc28 + 1)
    p_sc30 = find_idx("Còn nơi sa mạc cát vàng Tây Vực", p_sc29 + 1)

    p_sc31a = find_idx("Thế kỷ mười bảy gõ cửa", p_sc30 + 1)
    p_sc31b = find_idx("Thế nhưng vua Sùng Trinh đa nghi", p_sc31a + 1)
    p_sc32 = find_idx("Nhưng một Minh chủ võ lâm vào năm 1644", p_sc31b + 1)
    p_sc33 = find_idx("Bước sang triều đại nhà Thanh, đoản thiên **Uyên Ương Đao**", p_sc32 + 1)
    p_sc34a = find_idx("Và rồi đến năm 1669", p_sc33 + 1)
    p_sc34b = find_idx("Xuất thân từ kỹ viện Lệ Xuân Viện", p_sc34a + 1)
    p_sc35a = find_idx("Vậy bằng cách nào một kẻ", p_sc34b + 1)
    p_sc35b = find_idx("Câu trả lời nằm gọn trong bộ đồ nghề", p_sc35a + 1)

    p_sc36 = find_idx("Hơn bảy mươi năm sau thời Khang Hy", p_sc35b + 1)
    p_sc37 = find_idx("Đến **Phi Hồ Ngoại Truyện**", p_sc36 + 1)
    p_sc38a = find_idx("Và rồi tất cả dừng lại ở cột mốc cuối cùng", p_sc37 + 1)
    p_sc38b = find_idx("Hai mươi bảy năm trước, tức năm 1753", p_sc38a + 1)
    p_sc39a = find_idx("Hai mươi bảy năm sau, năm 1780", p_sc38b + 1)
    p_sc39b = find_idx("Lưỡi đao của Hồ Phỉ vung lên", p_sc39a + 1)

    p_sc40 = find_idx("Trở lại phòng làm việc ngày hôm nay", p_sc39b + 1)
    p_sc41a = find_idx("Thứ nhất — Hiệu ứng", p_sc40 + 1)
    p_sc41b = find_idx("Thứ hai — Những đại thảm họa", p_sc41a + 1)
    p_sc41c = find_idx("Thứ ba — Bàn tay sắt", p_sc41b + 1)
    p_sc41d = find_idx("Và thứ tư — Sự lên ngôi tất yếu", p_sc41c + 1)
    p_sc42a = find_idx("Nhưng nghĩ cho cùng", p_sc41d + 1)
    p_sc42b = find_idx("Thuở ban đầu với *Việt Nữ Kiếm*", p_sc42a + 1)
    p_sc42c = find_idx("Võ công có thể thất truyền theo khói lửa", p_sc42b + 1)
    p_sc43 = find_idx("Cảm ơn bạn đã đồng hành trọn vẹn", p_sc42c + 1)

    if p_sc43 != len(paragraphs) - 1:
        raise RuntimeError(f"Còn đoạn chưa được ánh xạ sau SC-43: {paragraphs[p_sc43 + 1:]}")

    def join_paras(*indices: int) -> str:
        return "\n".join(paragraphs[i] for i in indices)

    mapping = {
        "SC-01": join_paras(p_sc01),
        "SC-02": join_paras(p_sc02),
        "SC-03": join_paras(p_sc03a, p_sc03b),
        "SC-04": join_paras(p_sc04a, p_sc04b),
        "SC-05": join_paras(p_sc05),
        "SC-06": join_paras(p_sc06a, p_sc06b),
        "SC-07": join_paras(p_sc07a, p_sc07b),
        "SC-08": join_paras(p_sc08a, p_sc08b),
        "SC-09": join_paras(p_sc09),
        "SC-10": join_paras(p_sc10a, p_sc10b, p_sc10c, p_sc10d),
        "SC-11": join_paras(p_sc11),
        "SC-12": join_paras(p_sc12a, p_sc12b),
        "SC-13": join_paras(p_sc13),
        "SC-14": join_paras(p_sc14),
        "SC-15": join_paras(p_sc15a, p_sc15b),
        "SC-16": join_paras(p_sc16),
        "SC-17": join_paras(p_sc17),
        "SC-18": f"{paragraphs[p_sc18a]} {sc18_part2}",
        "SC-19": f"{sc19_part1} {paragraphs[p_sc19b]}",
        "SC-20": join_paras(p_sc20),
        "SC-21": join_paras(p_sc21),
        "SC-22": join_paras(p_sc22a, p_sc22b, p_sc22c),
        "SC-23": join_paras(p_sc23),
        "SC-24": join_paras(p_sc24),
        "SC-25": join_paras(p_sc25a, p_sc25b),
        "SC-26": join_paras(p_sc26a, p_sc26b),
        "SC-27": join_paras(p_sc27a, p_sc27b, p_sc27c),
        "SC-28": join_paras(p_sc28),
        "SC-29": join_paras(p_sc29),
        "SC-30": join_paras(p_sc30),
        "SC-31": join_paras(p_sc31a, p_sc31b),
        "SC-32": join_paras(p_sc32),
        "SC-33": join_paras(p_sc33),
        "SC-34": join_paras(p_sc34a, p_sc34b),
        "SC-35": join_paras(p_sc35a, p_sc35b),
        "SC-36": join_paras(p_sc36),
        "SC-37": join_paras(p_sc37),
        "SC-38": join_paras(p_sc38a, p_sc38b),
        "SC-39": join_paras(p_sc39a, p_sc39b),
        "SC-40": join_paras(p_sc40),
        "SC-41": join_paras(p_sc41a, p_sc41b, p_sc41c, p_sc41d),
        "SC-42": join_paras(p_sc42a, p_sc42b, p_sc42c),
        "SC-43": join_paras(p_sc43),
    }
    normalize_space = lambda text: re.sub(r"\s+", " ", text).strip()
    if normalize_space(" ".join(mapping.values())) != normalize_space(" ".join(paragraphs)):
        raise ValueError("Ánh xạ cảnh bỏ sót hoặc lặp đoạn lời bình. Kiểm tra các điểm tách cảnh.")
    return mapping


# ---------------------------------------------------------------------------
# Tách câu <= 220 ký tự & bảo toàn [Ngắt Xs]
# ---------------------------------------------------------------------------

NGAT_PATTERN = re.compile(r"`?\[Ngắt\s+([0-9]+(?:\.[0-9]+)?)s[^\]]*\]`?")


def split_clause_pair(display_chunk: str, max_tts_chars: int = MAX_TTS_CHARS) -> list[tuple[str, str]]:
    """
    Tách 1 câu văn bản hiển thị thành 1 hoặc nhiều cặp (display_text, spoken_text)
    sao cho len(spoken_text) <= max_tts_chars.
    """
    display_chunk = display_chunk.strip()
    if not display_chunk:
        return []
    spoken = apply_pronunciation_map(display_chunk)
    if len(spoken) <= max_tts_chars:
        return [(display_chunk, spoken)]

    # Ưu tiên tách tại dấu chấm phẩy, hai chấm, gạch ngang dài, rồi mới đến dấu phẩy
    for sep_pattern in [r"(?<=[;:])\s+", r"\s+[—–]\s+", r"(?<=,)\s+"]:
        parts = [p.strip() for p in re.split(sep_pattern, display_chunk) if p.strip()]
        if len(parts) > 1:
            # Gom lại các mảnh nhỏ để không bị vụn (< 20 ký tự)
            grouped: list[str] = []
            buf = ""
            for p in parts:
                candidate = f"{buf} {p}".strip() if buf else p
                if len(apply_pronunciation_map(candidate)) <= max_tts_chars:
                    buf = candidate
                else:
                    if buf:
                        grouped.append(buf)
                    buf = p
            if buf:
                grouped.append(buf)

            # Kiểm tra đệ quy nếu vẫn còn mảnh vượt quá max_tts_chars
            if len(grouped) > 1 or all(len(apply_pronunciation_map(g)) <= max_tts_chars for g in grouped):
                res: list[tuple[str, str]] = []
                for g in grouped:
                    res.extend(split_clause_pair(g, max_tts_chars))
                return res

    # Fallback tách theo từ nếu không có dấu câu phù hợp
    words = display_chunk.split()
    if len(words) == 1:
        raise ValueError(f"Một từ vượt giới hạn VieNeu-TTS ({max_tts_chars} ký tự): {display_chunk!r}")
    mid = len(words) // 2
    left = " ".join(words[:mid]).strip()
    right = " ".join(words[mid:]).strip()
    return split_clause_pair(left, max_tts_chars) + split_clause_pair(right, max_tts_chars)


def tokenize_scene_events(raw_scene_text: str) -> list[dict[str, Any]]:
    """
    Trả về danh sách sự kiện theo thứ tự:
      - {"type": "speech", "display_text": ..., "spoken_text": ...}
      - {"type": "pause", "seconds": float}
    """
    events: list[dict[str, Any]] = []
    pos = 0
    for m in NGAT_PATTERN.finditer(raw_scene_text):
        before = raw_scene_text[pos:m.start()]
        events.extend(_extract_speech_events(before))
        events.append({"type": "pause", "seconds": float(m.group(1))})
        pos = m.end()
    tail = raw_scene_text[pos:]
    events.extend(_extract_speech_events(tail))
    return events


def _extract_speech_events(fragment: str) -> list[dict[str, Any]]:
    cleaned = clean_display_text(fragment)
    if not cleaned:
        return []
    # Tách theo ranh giới câu (. ! ?) nhưng giữ "..." dính vào câu nếu mở đầu kiểu "Thế nhưng..."
    # Bảo vệ "..." bằng placeholder tạm thời
    protected = cleaned.replace("...", "<ELLIPSIS>")
    raw_sentences = [
        s.replace("<ELLIPSIS>", "...").strip()
        for s in re.split(r"(?<=[.!?])\s+", protected)
        if s.strip()
    ]

    # Gộp câu quá ngắn (< 20 ký tự) với câu kế tiếp nếu tổng vẫn <= max_tts_chars
    merged_sentences: list[str] = []
    i = 0
    while i < len(raw_sentences):
        cur = raw_sentences[i]
        while len(apply_pronunciation_map(cur)) < 20 and i + 1 < len(raw_sentences):
            nxt = f"{cur} {raw_sentences[i + 1]}"
            if len(apply_pronunciation_map(nxt)) <= MAX_TTS_CHARS:
                cur = nxt
                i += 1
            else:
                break
        merged_sentences.append(cur)
        i += 1

    out: list[dict[str, Any]] = []
    for sent in merged_sentences:
        for disp, spk in split_clause_pair(sent, MAX_TTS_CHARS):
            if spk:
                out.append({"type": "speech", "display_text": disp, "spoken_text": spk})
    return out


# ---------------------------------------------------------------------------
# Phụ đề <= 14 âm tiết/dòng
# ---------------------------------------------------------------------------

def count_syllables(text: str) -> int:
    # Đếm theo âm tiết tiếng Việt tách khoảng trắng (loại bỏ dấu câu thuần túy)
    tokens = [t for t in re.split(r"\s+", text.strip()) if re.search(r"[0-9A-Za-zÀ-ỹ]", t)]
    return max(1, len(tokens))


def split_subtitle_lines(text: str, max_syllables: int = MAX_SUB_SYLLABLES) -> list[str]:
    clean = text.strip()
    if not clean:
        return []
    if count_syllables(clean) <= max_syllables:
        return [clean]

    # Tách theo dấu câu trước (giữ dấu câu gắn cuối vế trước)
    clauses = [c.strip() for c in re.split(r"(?<=[,;:—–.!?])\s+", clean) if c.strip()]
    lines: list[str] = []
    buf = ""
    for cl in clauses:
        cand = f"{buf} {cl}".strip() if buf else cl
        if count_syllables(cand) <= max_syllables:
            buf = cand
        else:
            if buf:
                lines.append(buf)
                buf = ""
            if count_syllables(cl) <= max_syllables:
                buf = cl
            else:
                # Chia cân đối theo từ nếu 1 vế dài > 14 âm tiết, tránh ngắt sát cụm từ cuối
                words = cl.split()
                n_chunks = math.ceil(len(words) / max_syllables)
                if n_chunks == 2:
                    # Ưu tiên tách tại liên từ/giới từ gần giữa câu
                    connectors = {"mà", "để", "khi", "và", "nhưng", "hoặc", "với", "từ", "trong", "trên", "nên"}
                    mid = len(words) // 2
                    best_idx = mid
                    for offset in range(0, 4):
                        for cand_idx in (mid - offset, mid + offset):
                            if 3 <= cand_idx <= len(words) - 3 and (len(words) - cand_idx) <= max_syllables and cand_idx <= max_syllables:
                                if words[cand_idx].lower().strip(",.;:!?") in connectors:
                                    best_idx = cand_idx
                                    break
                        else:
                            continue
                        break
                    lines.append(" ".join(words[:best_idx]))
                    lines.append(" ".join(words[best_idx:]))
                else:
                    target = math.ceil(len(words) / n_chunks)
                    for k in range(0, len(words), target):
                        lines.append(" ".join(words[k:k + target]))
    if buf:
        lines.append(buf)

    # Gộp dòng cuối nếu quá cụt (<= 2 âm tiết) vào dòng trước khi còn dư chỗ
    if len(lines) >= 2 and count_syllables(lines[-1]) <= 2:
        cand = f"{lines[-2]} {lines[-1]}"
        if count_syllables(cand) <= max_syllables:
            lines[-2] = cand
            lines.pop()

    return lines


# ---------------------------------------------------------------------------
# I/O WAV, FFmpeg, FFprobe & VieNeu-TTS lazy loader
# ---------------------------------------------------------------------------

def save_wav_pcm16(path: Path, samples: np.ndarray, sample_rate: int = SAMPLE_RATE) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    arr = np.asarray(samples, dtype=np.float32)
    arr = np.clip(arr, -1.0, 1.0)
    pcm = (arr * 32767.0).astype("<i2")
    staging = path.with_suffix(".write.wav")
    with wave.open(str(staging), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm.tobytes())
    staging.replace(path)


def read_wav_float32(path: Path) -> tuple[np.ndarray, int]:
    with wave.open(str(path), "rb") as wf:
        sr = wf.getframerate()
        n_frames = wf.getnframes()
        raw = wf.readframes(n_frames)
        if wf.getnchannels() != 1 or wf.getsampwidth() != 2 or len(raw) != n_frames * 2:
            raise ValueError(f"WAV cache không hợp lệ: {path}")
        arr = np.frombuffer(raw, dtype="<i2").astype(np.float32) / 32767.0
        return arr, sr


def ffprobe_duration_ms(path: Path) -> int:
    res = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture_output=True, text=True, check=True,
    )
    sec = float(res.stdout.strip())
    return int(round(sec * 1000.0))


def normalize_scene_wav(raw_wav: Path, out_wav: Path) -> int:
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    target = "highpass=f=60,loudnorm=I=-16:TP=-1.5:LRA=9"
    analysis = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", str(raw_wav), "-af", f"{target}:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    stats = json.loads(analysis.stderr[analysis.stderr.rindex("{"):analysis.stderr.rindex("}") + 1])
    af = (f"{target}:measured_I={stats['input_i']}:measured_TP={stats['input_tp']}"
          f":measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}"
          f":offset={stats['target_offset']}:linear=true")
    staging = out_wav.with_suffix(".tmp.wav")
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(raw_wav),
            "-af", af,
            "-ar", str(SAMPLE_RATE),
            "-ac", "1",
            "-c:a", "pcm_s16le",
            str(staging),
        ],
        capture_output=True, text=True, check=True,
    )
    staging.replace(out_wav)
    return ffprobe_duration_ms(out_wav)


def change_tempo(wav: np.ndarray, tempo: float) -> np.ndarray:
    if tempo == 1.0:
        return wav
    result = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(SAMPLE_RATE), "-ac", "1",
         "-i", "pipe:0", "-af", f"atempo={tempo:.6f}", "-f", "f32le", "pipe:1"],
        input=wav.astype("<f4", copy=False).tobytes(), capture_output=True, check=True,
    )
    return np.frombuffer(result.stdout, dtype="<f4")


class TTSRunner:
    def __init__(self) -> None:
        self._tts = None
        self._voice = None

    def ensure_loaded(self) -> None:
        if self._tts is not None:
            return
        try:
            from vieneu import Vieneu
        except ModuleNotFoundError as exc:
            raise RuntimeError(
                f"Không tìm thấy thư viện 'vieneu' (VIENEU_TTS_DIR={VIENEU_TTS_DIR}, tồn tại={VIENEU_TTS_DIR.exists()}). "
                "Hãy cài đặt gói vieneu-tts hoặc đặt biến môi trường VIENEU_TTS_DIR trỏ tới thư mục chứa vieneu-tts."
            ) from exc
        print(f"[TTS] Đang tải mô hình VieNeu-TTS ({TTS_PARAMS['mode']}, preset='{VOICE_PRESET}')...", flush=True)
        self._tts = Vieneu(mode=TTS_PARAMS["mode"])
        if self._tts.sample_rate != SAMPLE_RATE:
            raise ValueError(f"VieNeu trả mẫu {self._tts.sample_rate} Hz, cần {SAMPLE_RATE} Hz.")
        self._voice = self._tts.get_preset_voice(VOICE_PRESET)

    def synthesize(self, spoken_text: str) -> np.ndarray:
        self.ensure_loaded()
        assert self._tts is not None
        wav = self._tts.infer(
            text=spoken_text,
            voice=self._voice,
            temperature=TTS_PARAMS["temperature"],
            top_k=TTS_PARAMS["top_k"],
            top_p=TTS_PARAMS["top_p"],
            repetition_penalty=TTS_PARAMS["repetition_penalty"],
            denoise=TTS_PARAMS["denoise"],
            max_chars=TTS_PARAMS["max_chars"],
            silence_p=TTS_PARAMS["silence_p"],
        )
        waveform = np.asarray(wav, dtype=np.float32)
        if waveform.ndim != 1 or not waveform.size or not np.isfinite(waveform).all():
            raise ValueError(f"VieNeu trả WAV không hợp lệ cho câu: {spoken_text!r}")
        return waveform


def chunk_cache_key(spoken_text: str) -> str:
    payload = json.dumps(
        {"params": TTS_PARAMS, "spoken_text": spoken_text},
        ensure_ascii=False,
        sort_keys=True,
    )
    return hashlib.md5(payload.encode("utf-8")).hexdigest()


def events_hash(events: list[dict[str, Any]]) -> str:
    data = json.dumps(events, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(data.encode("utf-8")).hexdigest()


def write_text_atomically(path: Path, content: str) -> None:
    temp = path.with_name(f".{path.name}.tmp")
    temp.write_text(content, encoding="utf-8")
    temp.replace(path)


# ---------------------------------------------------------------------------
# Sinh audio cảnh + xuất manifest.json, timings.ts, subtitles/ch00..ch08.ts
# ---------------------------------------------------------------------------

def generate_glossary_test(runner: TTSRunner) -> None:
    out_wav = VOICEOVER_DIR / "_glossary_test.wav"
    raw_wav = RAW_DIR / "_glossary_test_raw.wav"
    parts: list[np.ndarray] = []
    gap = np.zeros(int(SAMPLE_RATE * 0.6), dtype=np.float32)
    for idx, line in enumerate(GLOSSARY_TEST_LINES, 1):
        print(f"[Glossary {idx}/{len(GLOSSARY_TEST_LINES)}] {line}")
        wav = runner.synthesize(line)
        parts.append(wav)
        parts.append(gap)
    combined = np.concatenate(parts) if parts else np.zeros(SAMPLE_RATE, dtype=np.float32)
    save_wav_pcm16(raw_wav, combined, SAMPLE_RATE)
    dur_ms = normalize_scene_wav(raw_wav, out_wav)
    print(f"[Glossary] Đã xuất {out_wav} ({dur_ms} ms)")


def process_scene(
    scene_id: str,
    events: list[dict[str, Any]],
    runner: TTSRunner,
    tempo: float,
    refresh_chunks: set[str],
) -> dict[str, Any]:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    segments: list[np.ndarray] = []
    raw_utterances: list[dict[str, Any]] = []
    cursor_samples = 0
    speech_idx = 0
    prev_was_speech = False

    for ev in events:
        if ev["type"] == "pause":
            pause_samples = int(round(ev["seconds"] * SAMPLE_RATE))
            if pause_samples > 0:
                segments.append(np.zeros(pause_samples, dtype=np.float32))
                cursor_samples += pause_samples
            prev_was_speech = False
            continue

        # Khoảng nghỉ tự nhiên 0.35s giữa hai câu thoại liền kề
        if prev_was_speech:
            inter_samples = int(round(INTER_SENTENCE_PAUSE_SEC * SAMPLE_RATE))
            segments.append(np.zeros(inter_samples, dtype=np.float32))
            cursor_samples += inter_samples

        speech_idx += 1
        chunk_wav_path = CACHE_DIR / f"{scene_id}_{speech_idx:03d}.wav"
        chunk_meta_path = CACHE_DIR / f"{scene_id}_{speech_idx:03d}.json"
        md5 = chunk_cache_key(ev["spoken_text"])

        use_cache = False
        if chunk_wav_path.stem not in refresh_chunks and chunk_wav_path.exists() and chunk_meta_path.exists():
            try:
                meta = json.loads(chunk_meta_path.read_text(encoding="utf-8"))
                if meta.get("md5") == md5:
                    use_cache = True
            except json.JSONDecodeError:
                use_cache = False

        if use_cache:
            try:
                wav_arr, sr = read_wav_float32(chunk_wav_path)
                use_cache = sr == SAMPLE_RATE and wav_arr.size > 0
            except (EOFError, OSError, ValueError, wave.Error):
                use_cache = False

        if not use_cache:
            print(f"  [{scene_id}_{speech_idx:03d}] Sinh mới ({len(ev['spoken_text'])} chars): {ev['spoken_text'][:70]}...")
            wav_arr = runner.synthesize(ev["spoken_text"])
            save_wav_pcm16(chunk_wav_path, wav_arr, SAMPLE_RATE)
            wav_arr, _ = read_wav_float32(chunk_wav_path)
            write_text_atomically(
                chunk_meta_path,
                json.dumps(
                    {
                        "md5": md5,
                        "scene_id": scene_id,
                        "chunk_index": speech_idx,
                        "display_text": ev["display_text"],
                        "spoken_text": ev["spoken_text"],
                        "duration_ms": int(round(len(wav_arr) / SAMPLE_RATE * 1000.0)),
                    },
                    ensure_ascii=False,
                    indent=2,
                ),
            )
        else:
            print(f"  [{scene_id}_{speech_idx:03d}] Dùng cache MD5={md5[:8]}")

        wav_arr = change_tempo(wav_arr, tempo)
        start_ms = cursor_samples / SAMPLE_RATE * 1000.0
        segments.append(wav_arr)
        cursor_samples += len(wav_arr)
        end_ms = cursor_samples / SAMPLE_RATE * 1000.0

        raw_utterances.append(
            {
                "text": ev["display_text"],
                "spokenText": ev["spoken_text"],
                "rawStartMs": start_ms,
                "rawEndMs": end_ms,
            }
        )
        prev_was_speech = True

    raw_scene_wav = RAW_DIR / f"{scene_id}_raw.wav"
    out_scene_wav = VOICEOVER_DIR / f"{scene_id}.wav"
    combined = np.concatenate(segments) if segments else np.zeros(SAMPLE_RATE, dtype=np.float32)
    save_wav_pcm16(raw_scene_wav, combined, SAMPLE_RATE)
    normalize_scene_wav(raw_scene_wav, out_scene_wav)
    with wave.open(str(out_scene_wav), "rb") as audio:
        duration_samples = audio.getnframes()
    if duration_samples != cursor_samples:
        raise ValueError(f"{scene_id}: số mẫu WAV sau chuẩn hóa đã thay đổi.")
    final_duration_ms = duration_samples * 1000 / SAMPLE_RATE
    duration_frames = math.ceil(duration_samples * FPS / SAMPLE_RATE)

    utterances: list[dict[str, Any]] = []
    speech_intervals: list[list[int]] = []
    total_syllables = 0
    for u in raw_utterances:
        s_ms = round(u["rawStartMs"], 3)
        e_ms = round(u["rawEndMs"], 3)
        s_frame = max(0, int(round(s_ms / 1000.0 * FPS)))
        e_frame = min(duration_frames, max(s_frame + 1, int(round(e_ms / 1000.0 * FPS))))
        utterances.append(
            {
                "text": u["text"],
                "spokenText": u["spokenText"],
                "startMs": s_ms,
                "endMs": e_ms,
                "startFrame": s_frame,
                "endFrame": e_frame,
            }
        )
        speech_intervals.append([s_frame, e_frame])
        total_syllables += count_syllables(u["text"])

    return {
        "sceneId": scene_id,
        "isGenerated": True,
        "eventsHash": events_hash(events),
        "audioFile": f"audio/voiceover/{scene_id}.wav",
        "durationMs": final_duration_ms,
        "durationFrames": duration_frames,
        "syllables": total_syllables,
        "tempo": tempo,
        "speechIntervals": speech_intervals,
        "utterances": utterances,
    }


def load_existing_manifest() -> dict[str, dict[str, Any]]:
    if not MANIFEST_PATH.exists():
        return {}
    try:
        data = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        return {item["sceneId"]: item for item in data.get("scenes", []) if "sceneId" in item}
    except Exception:
        return {}


def build_placeholder_scene_entry(scene_id: str, events: list[dict[str, Any]]) -> dict[str, Any]:
    fallback_ms = STORYBOARD_FALLBACK_SEC[scene_id] * 1000
    fallback_frames = STORYBOARD_FALLBACK_SEC[scene_id] * FPS
    speech_events = [e for e in events if e["type"] == "speech"]
    total_syl = sum(count_syllables(e["display_text"]) for e in speech_events) or 1
    utterances = []
    cursor_ms = 0
    for e in speech_events:
        syl = count_syllables(e["display_text"])
        dur_ms = int(round(fallback_ms * (syl / total_syl)))
        s_ms = cursor_ms
        e_ms = min(fallback_ms, cursor_ms + max(1, dur_ms))
        cursor_ms = e_ms
        utterances.append(
            {
                "text": e["display_text"],
                "spokenText": e["spoken_text"],
                "startMs": s_ms,
                "endMs": e_ms,
                "startFrame": int(round(s_ms / 1000.0 * FPS)),
                "endFrame": max(int(round(s_ms / 1000.0 * FPS)) + 1, int(round(e_ms / 1000.0 * FPS))),
            }
        )
    return {
        "sceneId": scene_id,
        "isGenerated": False,
        "audioFile": f"audio/voiceover/{scene_id}.wav",
        "durationMs": fallback_ms,
        "durationFrames": fallback_frames,
        "syllables": total_syl,
        "tempo": 1.0,
        "speechIntervals": [[u["startFrame"], u["endFrame"]] for u in utterances],
        "utterances": utterances,
    }


def write_manifest_timings_and_subtitles(scene_entries: dict[str, dict[str, Any]]) -> None:
    VOICEOVER_DIR.mkdir(parents=True, exist_ok=True)
    SUBTITLES_DIR.mkdir(parents=True, exist_ok=True)

    ordered_scenes: list[dict[str, Any]] = []
    chapters_manifest: list[dict[str, Any]] = []

    for ch_id, comp_id, title, sc_ids in CHAPTER_META:
        ch_frames = 0
        ch_ms = 0
        all_gen = True
        for sid in sc_ids:
            entry = dict(scene_entries[sid])
            entry["chapterId"] = ch_id
            ordered_scenes.append(entry)
            ch_frames += entry["durationFrames"]
            ch_ms += entry["durationMs"]
            if not entry.get("isGenerated"):
                all_gen = False
        chapters_manifest.append(
            {
                "chapterId": ch_id,
                "compositionId": comp_id,
                "title": title,
                "scenes": sc_ids,
                "isGenerated": all_gen,
                "durationMs": ch_ms,
                "durationFrames": ch_frames,
            }
        )

    total_frames = sum(c["durationFrames"] for c in chapters_manifest)
    total_ms = sum(c["durationMs"] for c in chapters_manifest)

    manifest = {
        "fps": FPS,
        "sampleRate": SAMPLE_RATE,
        "voice": VOICE_PRESET,
        "totalDurationMs": total_ms,
        "totalDurationFrames": total_frames,
        "chapters": chapters_manifest,
        "scenes": ordered_scenes,
    }
    write_text_atomically(MANIFEST_PATH, json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")

    # Sinh src/config/timings.ts
    lines: list[str] = [
        "// Tự động sinh bởi scripts/generate-tts.py từ public/audio/voiceover/manifest.json",
        "// Không chỉnh tay — chạy lại generate-tts.py nếu thay đổi kịch bản hoặc audio.",
        "",
        f"export const VIDEO_FPS = {FPS};",
        f"export const MASTER_DURATION_FRAMES = {total_frames};",
        f"export const MASTER_DURATION_MS = {total_ms};",
        "",
        "export type SceneId =",
    ]
    for i in range(1, 44):
        sep = ";" if i == 43 else ""
        lines.append(f"  | 'SC-{i:02d}'{sep}")
    lines.append("")
    lines.append("export type ChapterId =")
    for idx, (ch_id, _, _, _) in enumerate(CHAPTER_META):
        sep = ";" if idx == len(CHAPTER_META) - 1 else ""
        lines.append(f"  | '{ch_id}'{sep}")
    lines.append("")
    lines.append("export type ChapterCompositionId =")
    for idx, (_, comp_id, _, _) in enumerate(CHAPTER_META):
        sep = ";" if idx == len(CHAPTER_META) - 1 else ""
        lines.append(f"  | '{comp_id}'{sep}")
    lines.append("")
    lines.append("export const SCENE_DURATIONS: Record<SceneId, number> = {")
    for entry in ordered_scenes:
        status = "WAV" if entry.get("isGenerated") else "storyboard fallback"
        lines.append(f"  '{entry['sceneId']}': {entry['durationFrames']}, // {entry['durationMs']} ms ({status})")
    lines.append("};")
    lines.append("")
    lines.append("export const SCENE_DURATIONS_MS: Record<SceneId, number> = {")
    for entry in ordered_scenes:
        lines.append(f"  '{entry['sceneId']}': {entry['durationMs']},")
    lines.append("};")
    lines.append("")
    lines.append("export const CHAPTER_DURATIONS: Record<ChapterCompositionId, number> = {")
    for ch in chapters_manifest:
        lines.append(f"  {ch['compositionId']}: {ch['durationFrames']}, // {ch['durationMs']} ms")
    lines.append("};")
    lines.append("")
    lines.append("export const CHAPTER_SCENES: Record<ChapterId, SceneId[]> = {")
    for ch_id, _, _, sc_ids in CHAPTER_META:
        arr = ", ".join(f"'{s}'" for s in sc_ids)
        lines.append(f"  {ch_id}: [{arr}],")
    lines.append("};")
    lines.append("")
    lines.append("export const SCENE_SPEECH_INTERVALS: Record<SceneId, ReadonlyArray<readonly [number, number]>> = {")
    for entry in ordered_scenes:
        ivs = ", ".join(f"[{iv[0]}, {iv[1]}]" for iv in entry.get("speechIntervals", []))
        lines.append(f"  '{entry['sceneId']}': [{ivs}],")
    lines.append("};")
    lines.append("")
    lines.extend(
        [
            "export const isSpeechActive = (sceneId: SceneId, localFrame: number): boolean => {",
            "  const intervals = SCENE_SPEECH_INTERVALS[sceneId];",
            "  for (let i = 0; i < intervals.length; i++) {",
            "    const [start, end] = intervals[i];",
            "    if (localFrame >= start && localFrame < end) return true;",
            "  }",
            "  return false;",
            "};",
            "",
        ]
    )
    write_text_atomically(TIMINGS_TS_PATH, "\n".join(lines))

    # Sinh src/config/subtitles/ch00.ts .. ch08.ts
    for ch_id, comp_id, title, sc_ids in CHAPTER_META:
        cues: list[dict[str, Any]] = []
        ch_offset = 0
        for sid in sc_ids:
            entry = scene_entries[sid]
            for utt in entry.get("utterances", []):
                sub_lines = split_subtitle_lines(utt["text"], MAX_SUB_SYLLABLES)
                if not sub_lines:
                    continue
                s_fr = utt["startFrame"]
                e_fr = utt["endFrame"]
                span = max(1, e_fr - s_fr)
                syls = [count_syllables(ln) for ln in sub_lines]
                tot_syl = max(1, sum(syls))
                acc = 0
                for idx_ln, (ln, syl) in enumerate(zip(sub_lines, syls)):
                    l_start = s_fr + int(round(span * (acc / tot_syl)))
                    acc += syl
                    l_end = e_fr if idx_ln == len(sub_lines) - 1 else s_fr + int(round(span * (acc / tot_syl)))
                    if l_end <= l_start:
                        l_end = min(entry["durationFrames"], l_start + 1)
                    cues.append(
                        {
                            "sceneId": sid,
                            "text": ln,
                            "startFrame": l_start,
                            "endFrame": l_end,
                            "chapterStartFrame": ch_offset + l_start,
                            "chapterEndFrame": ch_offset + l_end,
                        }
                    )
            ch_offset += entry["durationFrames"]

        var_name = f"{ch_id.upper()}_SUBTITLES"
        ts_lines = [
            f"// Tự động sinh bởi scripts/generate-tts.py — {title}",
            "import type { SceneId } from '../timings';",
            "",
            "export interface SubtitleCue {",
            "  sceneId: SceneId;",
            "  text: string;",
            "  startFrame: number;",
            "  endFrame: number;",
            "  chapterStartFrame: number;",
            "  chapterEndFrame: number;",
            "}",
            "",
            f"export const {var_name}: SubtitleCue[] = {json.dumps(cues, ensure_ascii=False, indent=2)};",
            "",
        ]
        write_text_atomically(SUBTITLES_DIR / f"{ch_id}.ts", "\n".join(ts_lines))

    # Sinh src/config/subtitles/index.ts
    idx_lines = [
        "// Tự động sinh bởi scripts/generate-tts.py",
        "import type { ChapterId } from '../timings';",
    ]
    for i_ch, (ch_id, _, _, _) in enumerate(CHAPTER_META):
        if i_ch == 0:
            idx_lines.append(f"import {{ {ch_id.upper()}_SUBTITLES, type SubtitleCue }} from './{ch_id}';")
        else:
            idx_lines.append(f"import {{ {ch_id.upper()}_SUBTITLES }} from './{ch_id}';")
    idx_lines.append("")
    idx_lines.append("export type { SubtitleCue };")
    idx_lines.append("export { " + ", ".join(f"{c[0].upper()}_SUBTITLES" for c in CHAPTER_META) + " };")
    idx_lines.append("")
    idx_lines.append("export const CHAPTER_SUBTITLES: Record<ChapterId, SubtitleCue[]> = {")
    for ch_id, _, _, _ in CHAPTER_META:
        idx_lines.append(f"  {ch_id}: {ch_id.upper()}_SUBTITLES,")
    idx_lines.append("};")
    idx_lines.append("")
    write_text_atomically(SUBTITLES_DIR / "index.ts", "\n".join(idx_lines))


def build_chapter_previews(scene_entries: dict[str, dict[str, Any]]) -> list[str]:
    created: list[str] = []
    for ch_id, _, _, sc_ids in CHAPTER_META:
        wav_paths = [VOICEOVER_DIR / f"{sid}.wav" for sid in sc_ids]
        if not all(p.exists() and scene_entries[sid].get("isGenerated") for p, sid in zip(wav_paths, sc_ids)):
            continue
        concat_list = RAW_DIR / f"_concat_{ch_id}.txt"
        concat_list.write_text(
            "\n".join(f"file '{p.resolve()}'" for p in wav_paths) + "\n",
            encoding="utf-8",
        )
        out_preview = VOICEOVER_DIR / f"_preview_{ch_id}.wav"
        subprocess.run(
            [
                "ffmpeg", "-y", "-f", "concat", "-safe", "0",
                "-i", str(concat_list), "-c", "copy", str(out_preview),
            ],
            capture_output=True, text=True, check=True,
        )
        dur_ms = ffprobe_duration_ms(out_preview)
        created.append(f"{out_preview.name} ({dur_ms} ms)")
    return created


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def parse_scene_selection(spec: str) -> list[str]:
    if spec == "lo1":
        return ["SC-01", "SC-02", "SC-03", "SC-04"]
    if spec == "all":
        return [f"SC-{i:02d}" for i in range(1, 44)]
    m = re.fullmatch(r"SC-(\d{2})\.\.SC-(\d{2})", spec.strip())
    if m:
        start, end = int(m.group(1)), int(m.group(2))
        return [f"SC-{i:02d}" for i in range(start, end + 1)]
    return [s.strip() for s in spec.split(",") if s.strip()]


def main() -> int:
    parser = argparse.ArgumentParser(description="Sinh giọng đọc VieNeu-TTS cho 43 cảnh Kim Dung")
    parser.add_argument("--scenes", default="", help="Vd: lo1, all, SC-01..SC-04, hoặc SC-05,SC-06")
    parser.add_argument("--glossary-test", action="store_true", help="Sinh _glossary_test.wav")
    parser.add_argument("--preview-chapters", action="store_true", help="Ghép _preview_chXX.wav cho các chương đã đủ cảnh")
    parser.add_argument("--tempo", type=float, default=1.0, help="Tốc độ đọc hậu kỳ (1.0 giữ nguyên, 0.94 chậm nhẹ)")
    parser.add_argument("--refresh-chunk", action="append", default=[], metavar="SC-01_001",
                        help="Sinh lại đúng câu chỉ định trong các cảnh được chọn. Có thể lặp tùy chọn.")
    parser.add_argument("--dry-run", action="store_true", help="Chỉ phân tích kịch bản và kiểm tra độ dài câu")
    args = parser.parse_args()
    if not 0.5 <= args.tempo <= 2:
        parser.error("--tempo phải nằm trong khoảng 0.5–2.0")

    paragraphs = extract_raw_paragraphs(SCRIPT_MD_PATH)
    scene_texts = build_scene_script_mapping(paragraphs)

    parsed_scenes: dict[str, list[dict[str, Any]]] = {}
    max_spoken_len = 0
    for i in range(1, 44):
        sid = f"SC-{i:02d}"
        evs = tokenize_scene_events(scene_texts[sid])
        parsed_scenes[sid] = evs
        for ev in evs:
            if ev["type"] == "speech":
                max_spoken_len = max(max_spoken_len, len(ev["spoken_text"]))

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    write_text_atomically(
        PARSED_SCRIPT_PATH,
        json.dumps(parsed_scenes, ensure_ascii=False, indent=2),
    )
    print(f"[Parse] Đã tách 43 cảnh -> {PARSED_SCRIPT_PATH} (câu dài nhất: {max_spoken_len} chars <= {MAX_TTS_CHARS})")

    targets = parse_scene_selection(args.scenes) if args.scenes else []
    if any(scene not in parsed_scenes for scene in targets) or (args.scenes and not targets):
        parser.error(f"Phạm vi cảnh không hợp lệ: {args.scenes}")
    selectable_chunks = {
        f"{scene}_{index:03d}"
        for scene in targets
        for index in range(1, sum(event["type"] == "speech" for event in parsed_scenes[scene]) + 1)
    }
    refresh_chunks = set(args.refresh_chunk)
    if refresh_chunks - selectable_chunks:
        parser.error(f"Câu nằm ngoài phạm vi cảnh đã chọn: {', '.join(sorted(refresh_chunks - selectable_chunks))}")

    if args.dry_run:
        for sid in [f"SC-{i:02d}" for i in range(1, 44)]:
            sp = [e for e in parsed_scenes[sid] if e["type"] == "speech"]
            ps = [e["seconds"] for e in parsed_scenes[sid] if e["type"] == "pause"]
            print(f"  {sid}: {len(sp)} câu, pauses={ps}")
        return 0

    runner = TTSRunner()

    if args.glossary_test:
        generate_glossary_test(runner)

    existing = load_existing_manifest()
    scene_entries: dict[str, dict[str, Any]] = {}
    for i in range(1, 44):
        sid = f"SC-{i:02d}"
        wav_file = VOICEOVER_DIR / f"{sid}.wav"
        entry = existing.get(sid, {})
        expected = events_hash(parsed_scenes[sid])
        if entry.get("isGenerated") and entry.get("eventsHash") == expected and wav_file.exists():
            scene_entries[sid] = existing[sid]
        else:
            scene_entries[sid] = build_placeholder_scene_entry(sid, parsed_scenes[sid])

    if targets:
        for sid in targets:
            print(f"[Scene] Xử lý {sid} (tempo={args.tempo}x)...")
            scene_entries[sid] = process_scene(sid, parsed_scenes[sid], runner, args.tempo, refresh_chunks)
            # Ghi cập nhật ngay sau mỗi cảnh để an toàn nếu gián đoạn
            write_manifest_timings_and_subtitles(scene_entries)
    else:
        write_manifest_timings_and_subtitles(scene_entries)

    if args.preview_chapters:
        previews = build_chapter_previews(scene_entries)
        print("[Previews]", ", ".join(previews) if previews else "Chưa đủ cảnh cho chương nào.")

    print(f"[Done] Đã cập nhật {MANIFEST_PATH}, {TIMINGS_TS_PATH}, {SUBTITLES_DIR}/")
    return 0


@contextmanager
def acquire_pipeline_lock(lock_path: Path):
    lock_path.parent.mkdir(parents=True, exist_ok=True)
    with lock_path.open("a+b") as lock:
        if fcntl is not None:
            fcntl.flock(lock, fcntl.LOCK_EX)
            try:
                yield
            finally:
                fcntl.flock(lock, fcntl.LOCK_UN)
        elif msvcrt is not None:
            lock.seek(0)
            if lock.tell() == 0 and lock_path.stat().st_size == 0:
                lock.write(b"\0")
                lock.flush()
            lock.seek(0)
            msvcrt.locking(lock.fileno(), msvcrt.LK_LOCK, 1)
            try:
                yield
            finally:
                lock.seek(0)
                msvcrt.locking(lock.fileno(), msvcrt.LK_UNLCK, 1)
        else:
            yield


if __name__ == "__main__":
    with acquire_pipeline_lock(CACHE_DIR / "pipeline.lock"):
        sys.exit(main())
