from __future__ import annotations

import random
from pathlib import Path
import requests
from PIL import Image, ImageDraw, ImageFont

WORKSPACE_ROOT = Path(__file__).resolve().parent.parent
FLAGS_DIR = WORKSPACE_ROOT / "CountryFlagsBattleShorts" / "assets" / "flags"

COUNTRIES: dict[str, dict[str, str]] = {
    "IN": {"name": "India", "color": "#FF9933"},
    "US": {"name": "USA", "color": "#3C6EFF"},
    "GB": {"name": "UK", "color": "#E63946"},
    "JP": {"name": "Japan", "color": "#FF4D6D"},
    "BR": {"name": "Brazil", "color": "#2ECC71"},
    "FR": {"name": "France", "color": "#4EA8DE"},
    "DE": {"name": "Germany", "color": "#FFBE0B"},
    "IT": {"name": "Italy", "color": "#06D6A0"},
    "ES": {"name": "Spain", "color": "#FB5607"},
    "CA": {"name": "Canada", "color": "#FF2A54"},
    "KR": {"name": "South Korea", "color": "#72EFDD"},
    "CN": {"name": "China", "color": "#EF233C"},
    "RU": {"name": "Russia", "color": "#4361EE"},
    "MX": {"name": "Mexico", "color": "#38B000"},
    "AU": {"name": "Australia", "color": "#00B4D8"},
    "TR": {"name": "Turkey", "color": "#E5383B"},
    "AR": {"name": "Argentina", "color": "#74C0FC"},
    "PT": {"name": "Portugal", "color": "#D90429"},
    "NL": {"name": "Netherlands", "color": "#FF6D00"},
    "ID": {"name": "Indonesia", "color": "#F72585"},
    "PK": {"name": "Pakistan", "color": "#2B9348"},
    "BD": {"name": "Bangladesh", "color": "#007F5F"},
    "LK": {"name": "Sri Lanka", "color": "#F48C06"},
    "NP": {"name": "Nepal", "color": "#DC2F02"},
    "SA": {"name": "Saudi Arabia", "color": "#55A630"},
    "EG": {"name": "Egypt", "color": "#E09F3E"},
    "NG": {"name": "Nigeria", "color": "#40916C"},
    "ZA": {"name": "South Africa", "color": "#FFCA3A"},
    "UA": {"name": "Ukraine", "color": "#FFD60A"},
    "SE": {"name": "Sweden", "color": "#0096C7"},
    "NO": {"name": "Norway", "color": "#EF476F"},
    "CH": {"name": "Switzerland", "color": "#FF334B"},
    "GR": {"name": "Greece", "color": "#48CAE4"},
    "PL": {"name": "Poland", "color": "#FF758F"},
    "TH": {"name": "Thailand", "color": "#4CC9F0"},
    "VN": {"name": "Vietnam", "color": "#F77F00"},
    "PH": {"name": "Philippines", "color": "#3A86FF"},
    "AE": {"name": "UAE", "color": "#06D6A0"},
    "SG": {"name": "Singapore", "color": "#FF4D6D"},
    "NZ": {"name": "New Zealand", "color": "#4CC9F0"},
    # 63 additional countries -> 103 total
    "AF": {"name": "Afghanistan", "color": "#D90429"},
    "AL": {"name": "Albania", "color": "#E63946"},
    "DZ": {"name": "Algeria", "color": "#2ECC71"},
    "AO": {"name": "Angola", "color": "#EF233C"},
    "AM": {"name": "Armenia", "color": "#F77F00"},
    "AT": {"name": "Austria", "color": "#E5383B"},
    "AZ": {"name": "Azerbaijan", "color": "#00B4D8"},
    "BH": {"name": "Bahrain", "color": "#FF2A54"},
    "BY": {"name": "Belarus", "color": "#D90429"},
    "BE": {"name": "Belgium", "color": "#FFBE0B"},
    "BO": {"name": "Bolivia", "color": "#55A630"},
    "BA": {"name": "Bosnia", "color": "#3A86FF"},
    "BG": {"name": "Bulgaria", "color": "#06D6A0"},
    "KH": {"name": "Cambodia", "color": "#4361EE"},
    "CM": {"name": "Cameroon", "color": "#2B9348"},
    "CL": {"name": "Chile", "color": "#3C6EFF"},
    "CO": {"name": "Colombia", "color": "#FFD60A"},
    "CR": {"name": "Costa Rica", "color": "#4EA8DE"},
    "HR": {"name": "Croatia", "color": "#EF233C"},
    "CU": {"name": "Cuba", "color": "#4361EE"},
    "CY": {"name": "Cyprus", "color": "#FF9933"},
    "CZ": {"name": "Czechia", "color": "#3A86FF"},
    "DK": {"name": "Denmark", "color": "#E63946"},
    "DO": {"name": "Dominican Rep", "color": "#3C6EFF"},
    "EC": {"name": "Ecuador", "color": "#FFBE0B"},
    "SV": {"name": "El Salvador", "color": "#4EA8DE"},
    "EE": {"name": "Estonia", "color": "#48CAE4"},
    "ET": {"name": "Ethiopia", "color": "#38B000"},
    "FI": {"name": "Finland", "color": "#74C0FC"},
    "GE": {"name": "Georgia", "color": "#FF334B"},
    "GH": {"name": "Ghana", "color": "#FFCA3A"},
    "GT": {"name": "Guatemala", "color": "#4CC9F0"},
    "HN": {"name": "Honduras", "color": "#48CAE4"},
    "HU": {"name": "Hungary", "color": "#2ECC71"},
    "IS": {"name": "Iceland", "color": "#3A86FF"},
    "IR": {"name": "Iran", "color": "#2B9348"},
    "IQ": {"name": "Iraq", "color": "#E63946"},
    "IE": {"name": "Ireland", "color": "#06D6A0"},
    "IL": {"name": "Israel", "color": "#4EA8DE"},
    "JM": {"name": "Jamaica", "color": "#38B000"},
    "JO": {"name": "Jordan", "color": "#E5383B"},
    "KZ": {"name": "Kazakhstan", "color": "#00B4D8"},
    "KE": {"name": "Kenya", "color": "#2B9348"},
    "KW": {"name": "Kuwait", "color": "#007F5F"},
    "KG": {"name": "Kyrgyzstan", "color": "#EF233C"},
    "LA": {"name": "Laos", "color": "#4361EE"},
    "LV": {"name": "Latvia", "color": "#D90429"},
    "LB": {"name": "Lebanon", "color": "#E63946"},
    "LY": {"name": "Libya", "color": "#2ECC71"},
    "LT": {"name": "Lithuania", "color": "#FFBE0B"},
    "LU": {"name": "Luxembourg", "color": "#4CC9F0"},
    "MY": {"name": "Malaysia", "color": "#3C6EFF"},
    "MV": {"name": "Maldives", "color": "#E5383B"},
    "MA": {"name": "Morocco", "color": "#D90429"},
    "MM": {"name": "Myanmar", "color": "#FFCA3A"},
    "OM": {"name": "Oman", "color": "#E63946"},
    "PA": {"name": "Panama", "color": "#3A86FF"},
    "PY": {"name": "Paraguay", "color": "#4361EE"},
    "PE": {"name": "Peru", "color": "#EF233C"},
    "QA": {"name": "Qatar", "color": "#A4133C"},
    "RO": {"name": "Romania", "color": "#FFD60A"},
    "SN": {"name": "Senegal", "color": "#2ECC71"},
    "RS": {"name": "Serbia", "color": "#E63946"},
}


def _load_font(size: int) -> ImageFont.ImageFont:
    for p in (
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/segoeuib.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def _fallback_flag_png(code: str, out_path: Path) -> None:
    rng = random.Random(code)
    c1 = (rng.randint(50, 210), rng.randint(50, 210), rng.randint(50, 210), 255)
    c2 = (rng.randint(30, 190), rng.randint(30, 190), rng.randint(30, 190), 255)
    im = Image.new("RGBA", (320, 200), c1)
    d = ImageDraw.Draw(im)
    d.rectangle((0, 68, 320, 134), fill=c2)
    f = _load_font(68)
    box = d.textbbox((0, 0), code, font=f)
    d.text(
        ((320 - (box[2] - box[0])) // 2, (200 - (box[3] - box[1])) // 2 - 6),
        code,
        font=f,
        fill=(255, 255, 255, 255),
        stroke_width=4,
        stroke_fill=(0, 0, 0, 255),
    )
    im.save(out_path, format="PNG")


def ensure_flag_file(code: str) -> Path:
    code = code.upper()
    FLAGS_DIR.mkdir(parents=True, exist_ok=True)
    path = FLAGS_DIR / f"{code.lower()}.png"
    if not path.exists():
        try:
            r = requests.get(f"https://flagcdn.com/w320/{code.lower()}.png", timeout=12)
            r.raise_for_status()
            path.write_bytes(r.content)
        except Exception:
            _fallback_flag_png(code, path)
    return path


def get_flag_image(code: str) -> Image.Image:
    path = ensure_flag_file(code)
    try:
        return Image.open(path).convert("RGBA")
    except Exception:
        _fallback_flag_png(code, path)
        return Image.open(path).convert("RGBA")
