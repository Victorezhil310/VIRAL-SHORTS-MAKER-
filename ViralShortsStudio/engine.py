from __future__ import annotations

import math
import random
import subprocess
import wave
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable

import cv2
import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFont

from countries import COUNTRIES, get_flag_image

BASE_W, BASE_H = 720, 1280

# 40+ Rich Arena Themes (BGR colors for OpenCV + hex swatches for UI)
THEMES: dict[str, dict] = {
    # Original 22 themes
    "cyber_neon": {"name": "1. Cyber Neon", "bg_top": (32, 12, 24), "bg_bot": (62, 20, 48), "grid": (70, 42, 95), "border": (235, 115, 255), "accent": (255, 215, 70), "danger": (70, 70, 255), "hex": ["#180c20", "#ff6edc", "#46d7ff"]},
    "magma_pit": {"name": "2. Magma Pit", "bg_top": (14, 14, 38), "bg_bot": (22, 32, 78), "grid": (40, 46, 98), "border": (60, 135, 255), "accent": (85, 225, 255), "danger": (40, 85, 255), "hex": ["#260e0e", "#ff873c", "#ffe155"]},
    "arctic_ice": {"name": "3. Arctic Ice", "bg_top": (42, 24, 12), "bg_bot": (76, 52, 22), "grid": (94, 70, 36), "border": (255, 228, 110), "accent": (255, 248, 175), "danger": (90, 140, 255), "hex": ["#0c182a", "#6ee4ff", "#aff8ff"]},
    "gold_championship": {"name": "4. Gold Championship", "bg_top": (18, 20, 26), "bg_bot": (34, 38, 48), "grid": (56, 60, 46), "border": (70, 215, 255), "accent": (115, 242, 255), "danger": (60, 80, 255), "hex": ["#1a1412", "#ffd746", "#fff273"]},
    "matrix_grid": {"name": "5. Matrix Grid", "bg_top": (12, 24, 12), "bg_bot": (18, 52, 18), "grid": (36, 96, 36), "border": (95, 255, 115), "accent": (175, 255, 145), "danger": (60, 115, 255), "hex": ["#0c180c", "#73ff5f", "#91ffaf"]},
    "crimson_fury": {"name": "6. Crimson Fury", "bg_top": (16, 10, 28), "bg_bot": (32, 14, 62), "grid": (54, 28, 86), "border": (70, 50, 255), "accent": (120, 210, 255), "danger": (50, 50, 255), "hex": ["#1c0a10", "#ff3246", "#ffd278"]},
    "synthwave_sunset": {"name": "7. Synthwave Sunset", "bg_top": (48, 14, 34), "bg_bot": (78, 36, 92), "grid": (98, 46, 112), "border": (195, 105, 255), "accent": (120, 205, 255), "danger": (80, 75, 255), "hex": ["#220e30", "#ff69c3", "#ffcd78"]},
    "emerald_temple": {"name": "8. Emerald Temple", "bg_top": (26, 30, 10), "bg_bot": (48, 62, 18), "grid": (64, 86, 34), "border": (155, 235, 65), "accent": (95, 225, 255), "danger": (65, 100, 255), "hex": ["#0a1e1a", "#41eb9b", "#ffe15f"]},
    "cosmic_void": {"name": "9. Cosmic Void", "bg_top": (36, 10, 14), "bg_bot": (66, 20, 32), "grid": (84, 38, 54), "border": (255, 130, 145), "accent": (255, 210, 180), "danger": (95, 85, 255), "hex": ["#0e0a24", "#9182ff", "#b4d2ff"]},
    "electric_cobalt": {"name": "10. Electric Cobalt", "bg_top": (48, 18, 10), "bg_bot": (92, 36, 18), "grid": (110, 56, 32), "border": (255, 165, 60), "accent": (255, 245, 120), "danger": (70, 95, 255), "hex": ["#0a1230", "#3ca5ff", "#78f5ff"]},
    "toxic_slime": {"name": "11. Toxic Slime", "bg_top": (24, 24, 16), "bg_bot": (36, 56, 28), "grid": (52, 84, 44), "border": (80, 255, 185), "accent": (235, 255, 110), "danger": (185, 65, 255), "hex": ["#101818", "#b9ff50", "#6effeb"]},
    "royal_velvet": {"name": "12. Royal Velvet", "bg_top": (42, 12, 28), "bg_bot": (74, 22, 52), "grid": (92, 42, 74), "border": (190, 110, 255), "accent": (100, 225, 255), "danger": (75, 70, 255), "hex": ["#1c0c2a", "#ff6ebe", "#ffe164"]},
    "solar_flare": {"name": "13. Solar Flare", "bg_top": (12, 20, 38), "bg_bot": (20, 42, 84), "grid": (36, 62, 108), "border": (55, 175, 255), "accent": (125, 245, 255), "danger": (45, 70, 255), "hex": ["#26140c", "#ffaf37", "#fff57d"]},
    "midnight_sakura": {"name": "14. Midnight Sakura", "bg_top": (34, 14, 24), "bg_bot": (58, 26, 48), "grid": (78, 44, 68), "border": (195, 145, 255), "accent": (220, 195, 255), "danger": (80, 80, 255), "hex": ["#180e22", "#ff91c3", "#ffc3dc"]},
    "inferno_ember": {"name": "15. Inferno Ember", "bg_top": (16, 16, 22), "bg_bot": (24, 30, 52), "grid": (40, 46, 72), "border": (55, 120, 255), "accent": (85, 205, 255), "danger": (40, 65, 255), "hex": ["#161010", "#ff7837", "#ffcd55"]},
    "ocean_abyss": {"name": "16. Ocean Abyss", "bg_top": (38, 26, 8), "bg_bot": (68, 54, 16), "grid": (88, 74, 28), "border": (230, 235, 70), "accent": (255, 255, 140), "danger": (80, 110, 255), "hex": ["#081a26", "#46ebe6", "#8cffff"]},
    "titanium_steel": {"name": "17. Titanium Steel", "bg_top": (30, 26, 24), "bg_bot": (52, 46, 42), "grid": (74, 68, 62), "border": (225, 195, 155), "accent": (245, 230, 200), "danger": (80, 95, 255), "hex": ["#181a1e", "#9bc3e1", "#c8e6f5"]},
    "ultraviolet_x": {"name": "18. Ultraviolet X", "bg_top": (54, 10, 26), "bg_bot": (88, 18, 48), "grid": (108, 36, 72), "border": (255, 90, 180), "accent": (245, 225, 100), "danger": (80, 65, 255), "hex": ["#1a0a36", "#b45aff", "#64e1f5"]},
    "candy_pop": {"name": "19. Candy Pop", "bg_top": (44, 18, 34), "bg_bot": (74, 34, 64), "grid": (94, 52, 86), "border": (210, 130, 255), "accent": (205, 255, 135), "danger": (85, 85, 255), "hex": ["#22122c", "#ff82d2", "#87ffcd"]},
    "desert_mirage": {"name": "20. Desert Mirage", "bg_top": (18, 28, 38), "bg_bot": (32, 54, 72), "grid": (52, 76, 94), "border": (185, 210, 105), "accent": (110, 215, 255), "danger": (60, 105, 255), "hex": ["#261c12", "#69d2b9", "#ffd76e"]},
    "shadow_eclipse": {"name": "21. Shadow Eclipse", "bg_top": (14, 14, 16), "bg_bot": (26, 24, 30), "grid": (46, 44, 52), "border": (165, 185, 245), "accent": (110, 175, 255), "danger": (60, 80, 255), "hex": ["#100e0e", "#f5b9a5", "#ffaf6e"]},
    "rainbow_prism": {"name": "22. Rainbow Prism", "bg_top": (28, 16, 22), "bg_bot": (50, 32, 42), "grid": (72, 54, 68), "border": (255, 190, 95), "accent": (135, 255, 215), "danger": (80, 90, 255), "hex": ["#16101c", "#5fbeff", "#d7ff87"]},
    
    # NEW THEMES - More vibrant and diverse
    "volcano_core": {"name": "23. Volcano Core", "bg_top": (20, 8, 8), "bg_bot": (48, 16, 16), "grid": (68, 32, 32), "border": (255, 100, 50), "accent": (255, 200, 100), "danger": (255, 60, 40), "hex": ["#1a0808", "#ff6432", "#ffc864"]},
    "ice_palace": {"name": "24. Ice Palace", "bg_top": (10, 20, 40), "bg_bot": (20, 40, 80), "grid": (40, 70, 120), "border": (150, 220, 255), "accent": (200, 240, 255), "danger": (100, 150, 255), "hex": ["#0a1428", "#96dcff", "#c8f0ff"]},
    "neon_tokyo": {"name": "25. Neon Tokyo", "bg_top": (30, 10, 40), "bg_bot": (60, 20, 80), "grid": (90, 40, 120), "border": (255, 80, 200), "accent": (100, 255, 255), "danger": (200, 80, 255), "hex": ["#1e0a28", "#ff50c8", "#64ffff"]},
    "desert_oasis": {"name": "26. Desert Oasis", "bg_top": (40, 30, 20), "bg_bot": (80, 60, 30), "grid": (120, 90, 50), "border": (255, 200, 100), "accent": (255, 220, 150), "danger": (200, 150, 50), "hex": ["#281e14", "#ffc864", "#ffdc96"]},
    "cyber_punk": {"name": "27. Cyber Punk", "bg_top": (15, 15, 35), "bg_bot": (30, 30, 70), "grid": (50, 50, 110), "border": (100, 200, 255), "accent": (200, 100, 255), "danger": (255, 100, 200), "hex": ["#0f0f23", "#64c8ff", "#c864ff"]},
    "emerald_forest": {"name": "28. Emerald Forest", "bg_top": (10, 30, 20), "bg_bot": (20, 60, 40), "grid": (40, 90, 60), "border": (100, 255, 150), "accent": (180, 255, 200), "danger": (50, 200, 100), "hex": ["#0a1e14", "#64ff96", "#b4ffc8"]},
    "crimson_night": {"name": "29. Crimson Night", "bg_top": (40, 10, 20), "bg_bot": (80, 20, 40), "grid": (120, 40, 60), "border": (255, 80, 100), "accent": (255, 150, 180), "danger": (200, 50, 80), "hex": ["#280a14", "#ff5064", "#ff96b4"]},
    "golden_temple": {"name": "30. Golden Temple", "bg_top": (30, 25, 15), "bg_bot": (60, 50, 25), "grid": (90, 75, 40), "border": (255, 215, 100), "accent": (255, 235, 150), "danger": (200, 180, 80), "hex": ["#1e1910", "#ffd764", "#ffeb96"]},
    "sky_fortress": {"name": "31. Sky Fortress", "bg_top": (20, 30, 50), "bg_bot": (40, 60, 100), "grid": (70, 100, 150), "border": (150, 200, 255), "accent": (200, 230, 255), "danger": (100, 150, 255), "hex": ["#141e32", "#96c8ff", "#c8e6ff"]},
    "lava_cave": {"name": "32. Lava Cave", "bg_top": (25, 10, 5), "bg_bot": (50, 20, 10), "grid": (75, 35, 15), "border": (255, 150, 50), "accent": (255, 200, 100), "danger": (255, 80, 30), "hex": ["#190a05", "#ff9632", "#ffc864"]},
    "midnight_ocean": {"name": "33. Midnight Ocean", "bg_top": (10, 20, 40), "bg_bot": (20, 40, 80), "grid": (40, 70, 120), "border": (100, 180, 255), "accent": (150, 220, 255), "danger": (80, 140, 255), "hex": ["#0a1428", "#64b4ff", "#96dcff"]},
    "cherry_blossom": {"name": "34. Cherry Blossom", "bg_top": (40, 20, 30), "bg_bot": (80, 40, 60), "grid": (120, 60, 90), "border": (255, 180, 200), "accent": (255, 220, 230), "danger": (255, 150, 170), "hex": ["#28141e", "#ffb4c8", "#ffdce6"]},
    "electric_ghost": {"name": "35. Electric Ghost", "bg_top": (20, 20, 40), "bg_bot": (40, 40, 80), "grid": (60, 60, 120), "border": (150, 150, 255), "accent": (200, 200, 255), "danger": (100, 100, 255), "hex": ["#141428", "#9696ff", "#c8c8ff"]},
    "fire_dragon": {"name": "36. Fire Dragon", "bg_top": (35, 15, 10), "bg_bot": (70, 30, 20), "grid": (105, 50, 30), "border": (255, 120, 50), "accent": (255, 180, 100), "danger": (200, 80, 30), "hex": ["#230f0a", "#ff7832", "#ffb464"]},
    "ice_dragon": {"name": "37. Ice Dragon", "bg_top": (15, 25, 45), "bg_bot": (30, 50, 90), "grid": (50, 80, 130), "border": (120, 200, 255), "accent": (180, 230, 255), "danger": (80, 160, 255), "hex": ["#0f192d", "#78c8ff", "#b4e6ff"]},
    "storm_cloud": {"name": "38. Storm Cloud", "bg_top": (25, 25, 35), "bg_bot": (50, 50, 70), "grid": (75, 75, 105), "border": (150, 180, 255), "accent": (200, 210, 255), "danger": (100, 120, 255), "hex": ["#191923", "#96b4ff", "#c8d2ff"]},
    "golden_dragon": {"name": "39. Golden Dragon", "bg_top": (40, 30, 10), "bg_bot": (80, 60, 20), "grid": (120, 90, 30), "border": (255, 200, 50), "accent": (255, 230, 100), "danger": (200, 180, 50), "hex": ["#281e0a", "#ffc832", "#ffe664"]},
    "shadow_knight": {"name": "40. Shadow Knight", "bg_top": (20, 15, 25), "bg_bot": (40, 30, 50), "grid": (60, 45, 75), "border": (180, 150, 255), "accent": (220, 200, 255), "danger": (150, 100, 255), "hex": ["#140f19", "#b496ff", "#dcc8ff"]},
}

MODES = {
    "arena_battle": "Flag Arena Battle",
    "blade_duel": "Spinning Blade Duel",
    "shrinking_ring": "Shrinking Lava Ring",
    "gauntlet_race": "Obstacle Gauntlet Race",
    "boss_raid": "Giant Titan Boss Raid",
    "grow_eat": "Grow & Eat Snowball",
    "pinball_chaos": "Pinball Bumper Chaos",
    "gravity_vortex": "Black Hole Vortex",
    "meteor_storm": "Meteor Storm",
    "gravity_flip": "Gravity Flip Chaos",
    "lightning_arena": "Lightning Strike Arena",
    "laser_siege": "Laser Turret Siege",
    "ghost_hunter": "Ghost Hunter Phantom",
    "zombie_tag": "Zombie Outbreak Tag",
    "tnt_bomber": "TNT Bomb Pass",
    "ice_slide": "Ice Rink Freeze",
    "saw_gauntlet": "Buzzsaw Factory",
    "portal_chaos": "Quantum Portal Warp",
    "shield_clash": "Energy Shield Breaker",
    "earthquake_quake": "Earthquake Fissure",
    "snake_tails": "Plasma Snake Trails",
    "tornado_twist": "Tornado Cyclone",
    "vampire_bite": "Vampire Blood Bite",
    "lava_floor": "Floor Is Lava",
    "spike_walls": "Closing Spike Walls",
    "bouncer_pin": "Hyper Trampoline",
    "laser_grid": "Crosshair Laser Grid",
    "meteor_rain": "Acid Meteor Rain",
    "king_hill": "King of the Hill",
    "chain_shock": "Chain Lightning",
    "bomberman_row": "Cross Bomb Grid",
    "gravity_wells": "Twin Gravity Wells",
    "ninja_stars": "Shuriken Storm",
    "rocket_barrage": "Homing Rockets",
    "paint_splat": "Neon Territory",
    "soccer_goal": "Knockout Goal",
    "magnetic_storm": "Magnet Polarity",
    "disco_fever": "Disco Beat Blast",
    "cannon_duel": "Cannonball Barrage",
    "slime_bounce": "Sticky Slime Pits",
    "wind_tunnel": "Jetstream Gale",
    "diamond_rush": "Diamond Shield Rush",
    "fire_ring": "Spinning Fire Ring",
    "prism_beams": "Prism Light Beams",
    "skull_curse": "Cursed Skull Chase",
    "ufo_abduct": "UFO Tractor Beam",
    "tsunami_wave": "Tsunami Surge",
    "hammer_spin": "Thor Hammer Spin",
}

MODE_ALIASES: dict[str, str] = {}

BACKGROUNDS = {
    "auto_cycle": "Auto Morph (Every Round)",
    "country_flags_wall": "All 248 Flags Mosaic Loop",
    "hypno_spiral": "Hypnotic Vortex Spiral",
    "warp_tunnel": "3D Starfield Warp Tunnel",
    "plasma_waves": "Aurora Plasma Waves",
    "hex_matrix": "Cyber Hex Honeycomb",
    "prism_kaleido": "Prism Kaleidoscope Rays",
    "radar_pulse": "Tactical Energy Radar",
    "lava_fissures": "Molten Magma Rings",
    "cyber_circuit": "Animated Cyber Circuit",
    "classic_grid": "Neon Arena Grid",
}

CYCLE_BG_IDS = [k for k in BACKGROUNDS if k != "auto_cycle"]

AUDIO_STYLES = {
    "phonk": "Phonk Drive",
    "mega_bass": "Mega 808 Bass Drop",
    "hyper_trap": "Hyper Trap",
    "epic_bass": "Epic Stomp",
    "arcade": "Retro Arcade",
    "none": "SFX Only",
}

AUDIO_STYLE_ALIASES = {
    "none": "none",
    "phonk": "phonk",
    "mega_bass": "mega_bass",
    "hyper_trap": "hyper_trap",
    "epic_bass": "epic_bass",
    "arcade": "arcade",
}

for _i, _name in enumerate([
    "808 Club", "808 Chrome", "808 Drill", "808 Punch", "808 Rage", "808 Road",
    "Bassquake", "Bassline Blaze", "Bassline Neon", "Bassline Rush", "Bassline Voltage",
    "Club Crusher", "Club Ignite", "Club Riot", "Club Thunder", "Club Velocity",
    "Deep Wave", "Drift Bass", "Drumline Pulse", "Dungeon Bass", "Electric Pulse",
    "Epic Impact", "Epic Thunder", "Festival Drop", "Firestorm Bass", "Future Bass",
    "Hyper Pulse", "Hyper Rush", "Laser Bass", "Lava Bass", "Midnight Bass",
    "Neon Bass", "Neon Drop", "Neon Riot", "Night Drive", "Phonk Chrome",
    "Phonk Fury", "Phonk Night", "Phonk Rumble", "Phonk Surge", "Phonk Velocity",
    "Rage Mode", "Retro Surge", "Rocket Bass", "Subwoofer Shock", "Trap Blaze",
    "Trap Circuit", "Trap Crown", "Trap Impact", "Trap Nova", "Trap Reactor",
    "Urban Rumble", "Viral Drop", "Viral Pulse", "Viral Rush", "War Drum",
], 1):
    _id = f"bass_track_{_i:02d}"
    AUDIO_STYLES[_id] = f"{_i:02d}. {_name}"
    AUDIO_STYLE_ALIASES[_id] = "mega_bass"

for _i, _name in enumerate([
    "Arcade Boom", "Arcade Neon", "Arcade Pixel", "Arcade Quest", "Arcade Rush",
    "Chipwave Dash", "Chipwave Party", "Chipwave Turbo", "Pixel Clash", "Pixel Rush",
], 1):
    _id = f"arcade_track_{_i:02d}"
    AUDIO_STYLES[_id] = f"{_i:02d}. {_name}"
    AUDIO_STYLE_ALIASES[_id] = "arcade"


@dataclass
class RenderConfig:
    mode: str = "arena_battle"
    countries: list[str] = field(default_factory=lambda: ["IN", "US", "JP", "BR"])
    title: str = "COUNTRY FLAGS BATTLE"
    subtitle: str = "WIN = NEXT ROUND!"
    theme: str = "cyber_neon"
    background_style: str = "auto_cycle"
    duration: int = 45
    fps: int = 30
    width: int = 720
    height: int = 1280
    ball_size: int = 165
    gravity: float = 420.0
    speed_mult: float = 1.0
    bounciness: float = 0.96
    start_hp: int = 100
    damage_mult: float = 1.0
    shrinking_zone: bool = False
    powerups: bool = True
    cartoon_eyes: bool = True
    trails: bool = True
    particles: bool = True
    screen_shake: bool = True
    damage_popups: bool = True
    shockwaves: bool = True
    bass_pulse: bool = True
    confetti: bool = True
    chromatic_burst: bool = True
    bloom_glow: bool = True
    scanlines: bool = False
    film_grain: bool = True
    speed_lines: bool = True
    impact_zoom: bool = True
    hologram_sweep: bool = False
    cinematic_letterbox: bool = False
    magnetic_pulse: bool = True
    color_flash: bool = True
    trail_echo: bool = True
    neon_ripple: bool = True
    gloss_3d: bool = True
    ambient_fx: bool = True
    lightning_arcs: bool = True
    vignette_glow: bool = True
    auto_captions: bool = True
    caption_style: str = "streamer_drama"
    streamer_cam: bool = True
    streamer_voice: bool = True
    cta_overlay: bool = True
    motion_style: str = "auto_dynamic"
    tournament_loop: bool = True
    infinity_loop: bool = True
    levels_enabled: bool = True
    max_levels: int = 50
    level_boost: float = 1.0
    theme_per_round: bool = True
    fighters_per_round: int = 4
    winner_heal_mode: str = "full"
    export_quality: str = "ultra_fast"
    export_format: str = "mp4"
    audio_style: str = "mega_bass"
    bpm: int = 150
    bass_boost: float = 1.5
    music_vol: float = 0.75
    sfx_vol: float = 0.85
    sfx_enabled: bool = True
    seed: int = 2026


_FONT_CACHE: dict[int, ImageFont.ImageFont] = {}
_TEXT_CACHE: dict[tuple, tuple[np.ndarray, np.ndarray]] = {}


def _font(size: int) -> ImageFont.ImageFont:
    size = max(10, int(size))
    if size in _FONT_CACHE:
        return _FONT_CACHE[size]
    for p in (
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/segoeuib.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ):
        if Path(p).exists():
            f = ImageFont.truetype(p, size)
            _FONT_CACHE[size] = f
            return f
    f = ImageFont.load_default()
    _FONT_CACHE[size] = f
    return f


def _hex_to_bgr(hex_str: str) -> tuple[int, int, int]:
    h = hex_str.lstrip("#")
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return (b, g, r)


def _make_ball_sprite(
    code: str,
    diameter: int,
    cartoon_eyes: bool,
    is_boss: bool = False,
    gloss_3d: bool = True,
) -> tuple[np.ndarray, np.ndarray]:
    diameter = max(24, int(diameter))
    flag = get_flag_image(code)
    flag = ImageEnhance.Color(flag).enhance(1.16)
    flag = ImageEnhance.Contrast(flag).enhance(1.06)
    canvas = Image.new("RGBA", (diameter, diameter), (24, 24, 34, 255))
    scale = max(diameter / flag.width, diameter / flag.height)
    resized = flag.resize(
        (max(1, int(flag.width * scale)), max(1, int(flag.height * scale))),
        Image.Resampling.LANCZOS,
    )
    canvas.alpha_composite(resized, ((diameter - resized.width) // 2, (diameter - resized.height) // 2))

    # 3D sphere shading + glossy specular highlight
    if gloss_3d:
        shade = Image.new("RGBA", (diameter, diameter), (0, 0, 0, 0))
        sd = ImageDraw.Draw(shade)
        # Inner dark edge shadow
        for step_i in range(6):
            pad = 2 + step_i * 2
            alpha_v = max(0, 75 - step_i * 12)
            sd.ellipse((pad, pad, diameter - 1 - pad, diameter - 1 - pad), outline=(0, 0, 0, alpha_v), width=3)
        # Top-left glossy arc highlight
        hl_w = int(diameter * 0.48)
        hl_h = int(diameter * 0.28)
        sd.ellipse(
            (int(diameter * 0.16), int(diameter * 0.08), int(diameter * 0.16) + hl_w, int(diameter * 0.08) + hl_h),
            fill=(255, 255, 255, 82),
        )
        sd.ellipse(
            (int(diameter * 0.23), int(diameter * 0.11), int(diameter * 0.23) + int(hl_w * 0.48), int(diameter * 0.11) + int(hl_h * 0.42)),
            fill=(255, 255, 255, 115),
        )
        canvas = Image.alpha_composite(canvas, shade)

    mask = Image.new("L", (diameter, diameter), 0)
    ImageDraw.Draw(mask).ellipse((2, 2, diameter - 3, diameter - 3), fill=255)
    canvas.putalpha(mask)

    d = ImageDraw.Draw(canvas)
    outline_col = (255, 208, 60, 255) if is_boss else (14, 14, 24, 255)
    outline_w = max(4, diameter // 24) if is_boss else max(3, diameter // 32)
    d.ellipse((3, 3, diameter - 4, diameter - 4), outline=outline_col, width=outline_w)
    if gloss_3d and diameter >= 42:
        rim_col = (255, 245, 190, 200) if is_boss else (255, 255, 255, 125)
        inset = max(4, outline_w + 1)
        d.ellipse((inset, inset, diameter - 1 - inset, diameter - 1 - inset), outline=rim_col, width=max(1, diameter // 75))

    if cartoon_eyes:
        eye_y = int(diameter * 0.43)
        for ex in (int(diameter * 0.37), int(diameter * 0.63)):
            ew = max(4, int(diameter * 0.068))
            eh = max(5, int(diameter * 0.095))
            d.ellipse((ex - ew, eye_y - eh, ex + ew, eye_y + eh), fill=(255, 255, 255, 255), outline=(0, 0, 0, 255), width=max(2, diameter // 55))
            pw = max(2, int(diameter * 0.032))
            ph = max(2, int(diameter * 0.044))
            d.ellipse((ex - pw, eye_y - ph, ex + pw, eye_y + ph), fill=(15, 15, 20, 255))
            # Tiny eye catchlight
            d.ellipse((ex - pw, eye_y - ph, ex, eye_y), fill=(255, 255, 255, 230))

    rgba = np.array(canvas, dtype=np.uint8)
    bgr = cv2.cvtColor(rgba[:, :, :3], cv2.COLOR_RGB2BGR)
    alpha = rgba[:, :, 3:4].astype(np.float32) / 255.0
    return bgr, alpha


def _blend_sprite(frame: np.ndarray, bgr: np.ndarray, alpha: np.ndarray, cx: int, cy: int) -> None:
    h, w = bgr.shape[:2]
    x1, y1 = cx - w // 2, cy - h // 2
    x2, y2 = x1 + w, y1 + h
    fx1, fy1 = max(0, x1), max(0, y1)
    fx2, fy2 = min(frame.shape[1], x2), min(frame.shape[0], y2)
    if fx1 >= fx2 or fy1 >= fy2:
        return
    sx1, sy1 = fx1 - x1, fy1 - y1
    sx2, sy2 = sx1 + (fx2 - fx1), sy1 + (fy2 - fy1)
    roi = frame[fy1:fy2, fx1:fx2].astype(np.float32)
    src = bgr[sy1:sy2, sx1:sx2].astype(np.float32)
    a = alpha[sy1:sy2, sx1:sx2]
    frame[fy1:fy2, fx1:fx2] = np.clip(src * a + roi * (1.0 - a), 0, 255).astype(np.uint8)


def _apply_animation_fx(
    frame: np.ndarray,
    cfg: RenderConfig,
    sec: float,
    theme: dict,
    arena_left: int,
    arena_top: int,
    arena_right: int,
    arena_bottom: int,
    scale: float,
) -> np.ndarray:
    h, w = frame.shape[:2]
    cx, cy = (arena_left + arena_right) * 0.5, (arena_top + arena_bottom) * 0.5

    if cfg.chromatic_burst:
        beat = (sec % (60.0 / max(80, cfg.bpm))) / (60.0 / max(80, cfg.bpm))
        shift = int(max(1, 3 * scale) * max(0.0, 1.0 - beat * 4.0))
        if shift:
            frame[:, :, 0] = np.roll(frame[:, :, 0], shift, axis=1)
            frame[:, :, 2] = np.roll(frame[:, :, 2], -shift, axis=1)

    if cfg.bloom_glow:
        blur = cv2.GaussianBlur(frame, (0, 0), max(1.2, 2.2 * scale))
        frame = cv2.addWeighted(frame, 0.90, blur, 0.10, 0)

    if cfg.speed_lines:
        phase = sec * 0.45
        for k in range(18):
            ang = phase + k * (math.tau / 18)
            r0 = 48 * scale
            r1 = min(w, h) * (0.38 + (k % 4) * 0.035)
            p1 = (int(cx + math.cos(ang) * r0), int(cy + math.sin(ang) * r0))
            p2 = (int(cx + math.cos(ang) * r1), int(cy + math.sin(ang) * r1))
            cv2.line(frame, p1, p2, theme["accent"], max(1, int(1.5 * scale)))

    if cfg.magnetic_pulse:
        pulse = (sec * 1.8) % 1.0
        radius = int((55 + pulse * 170) * scale)
        cv2.circle(frame, (int(cx), int(cy)), radius, theme["accent"], max(1, int(2 * scale)))

    if cfg.neon_ripple:
        ripple = (sec * 2.4) % 1.0
        radius = int((80 + ripple * 230) * scale)
        cv2.circle(frame, (int(cx), int(cy)), radius, theme["border"], max(1, int(3 * scale)))

    if cfg.color_flash:
        beat = (sec % (60.0 / max(80, cfg.bpm))) / (60.0 / max(80, cfg.bpm))
        flash = max(0.0, 1.0 - beat * 8.0)
        if flash > 0.05:
            overlay = np.zeros_like(frame)
            overlay[:] = theme["accent"]
            frame = cv2.addWeighted(frame, 1.0 - flash * 0.12, overlay, flash * 0.12, 0)

    if cfg.hologram_sweep:
        y = int((sec * 180 * scale) % max(1, h))
        cv2.rectangle(frame, (0, max(0, y - 3), w, min(h, y + 3)), theme["accent"], -1)

    if cfg.scanlines:
        for y in range(0, h, max(3, int(5 * scale))):
            cv2.line(frame, (0, y), (w, y), (0, 0, 0), max(1, int(1 * scale)))

    if cfg.film_grain:
        if not hasattr(_apply_animation_fx, "_grain_pool"):
            g_rng = np.random.default_rng(1337)
            _apply_animation_fx._grain_pool = [
                np.clip(g_rng.normal(0, 4.0, (180, 180, 1)), -12, 12).astype(np.int16)
                for _ in range(4)
            ]
        tile = _apply_animation_fx._grain_pool[int(sec * 24) % 4]
        gh, gw = tile.shape[:2]
        oy = (int(sec * 60) * 17) % gh
        ox = (int(sec * 45) * 13) % gw
        # Lightweight tiled grain via rolled patch on arena center only for max speed
        reps_y = (h + gh - 1) // gh
        reps_x = (w + gw - 1) // gw
        rolled = np.roll(tile, (oy, ox), axis=(0, 1))
        noise_full = np.tile(rolled, (reps_y, reps_x, 1))[:h, :w, :]
        frame = np.clip(frame.astype(np.int16) + noise_full, 0, 255).astype(np.uint8)

    if cfg.cinematic_letterbox:
        bar = max(8, int(48 * scale))
        cv2.rectangle(frame, (0, 0), (w, bar), (0, 0, 0), -1)
        cv2.rectangle(frame, (0, h - bar), (w, h), (0, 0, 0), -1)

    if cfg.trail_echo:
        echo = int((sec * 2.0) % 4)
        cv2.circle(frame, (int(cx), int(cy)), int((90 + echo * 28) * scale), theme["accent"], max(1, int(2 * scale)))

    if cfg.impact_zoom:
        pulse = max(0.0, 1.0 - (sec % 1.0) * 5.0)
        if pulse > 0.05:
            zoom = 1.0 + pulse * 0.018
            matrix = cv2.getRotationMatrix2D((cx, cy), 0, zoom)
            frame = cv2.warpAffine(frame, matrix, (w, h), borderMode=cv2.BORDER_REPLICATE)

    return frame


def _render_text_patch(text: str, size: int, color_rgb: tuple[int, int, int], stroke: int) -> tuple[np.ndarray, np.ndarray]:
    key = (text, size, color_rgb, stroke)
    if key in _TEXT_CACHE:
        return _TEXT_CACHE[key]
    f = _font(size)
    dummy = Image.new("RGBA", (8, 8), (0, 0, 0, 0))
    box = ImageDraw.Draw(dummy).textbbox((0, 0), text, font=f, stroke_width=stroke)
    pad = stroke + 6
    tw = max(4, (box[2] - box[0]) + pad * 2)
    th = max(4, (box[3] - box[1]) + pad * 2)
    img = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    ImageDraw.Draw(img).text(
        (pad - box[0], pad - box[1]),
        text,
        font=f,
        fill=(*color_rgb, 255),
        stroke_width=stroke,
        stroke_fill=(0, 0, 0, 255),
    )
    arr = np.array(img, dtype=np.uint8)
    bgr = cv2.cvtColor(arr[:, :, :3], cv2.COLOR_RGB2BGR)
    alpha = arr[:, :, 3:4].astype(np.float32) / 255.0
    if len(_TEXT_CACHE) > 512:
        _TEXT_CACHE.clear()
    _TEXT_CACHE[key] = (bgr, alpha)
    return bgr, alpha


def _draw_text(
    frame: np.ndarray,
    text: str,
    cy: int,
    size: int,
    color_bgr: tuple[int, int, int] = (255, 255, 255),
    stroke: int = 4,
    cx: int | None = None,
) -> None:
    if not text:
        return
    W = frame.shape[1]
    bgr, alpha = _render_text_patch(text, size, (color_bgr[2], color_bgr[1], color_bgr[0]), stroke)
    tw = bgr.shape[1]
    px = W // 2 if cx is None else cx
    px = max(tw // 2 + 6, min(W - tw // 2 - 6, px))
    _blend_sprite(frame, bgr, alpha, px, cy)


def _draw_lightning_bolt(frame: np.ndarray, x1: float, y1: float, x2: float, y2: float, color: tuple[int, int, int], rng: random.Random, scale: float) -> None:
    pts = [(int(x1), int(y1))]
    steps = 5
    for k in range(1, steps):
        t = k / steps
        jx = rng.uniform(-18, 18) * scale
        jy = rng.uniform(-18, 18) * scale
        pts.append((int(x1 + (x2 - x1) * t + jx), int(y1 + (y2 - y1) * t + jy)))
    pts.append((int(x2), int(y2)))
    for k in range(len(pts) - 1):
        cv2.line(frame, pts[k], pts[k + 1], color, max(2, int(4 * scale)))
        cv2.line(frame, pts[k], pts[k + 1], (255, 255, 255), max(1, int(1.5 * scale)))


def _synthesize_streamer_voice_track(
    voice_events: list[tuple[float, str, str]],
    duration: float,
    sr: int,
    tmp_dir: Path,
) -> np.ndarray | None:
    """Offline male English streamer voice via pyttsx3 (Windows SAPI David) with safe fallback."""
    if not voice_events:
        return None
    try:
        import pyttsx3
    except Exception:
        return None
    n = int(round(sr * duration))
    track = np.zeros(n, dtype=np.float32)
    try:
        eng = pyttsx3.init()
        voices = eng.getProperty("voices") or []
        male_v = None
        for v in voices:
            nm = (getattr(v, "name", "") or "").lower()
            if any(h in nm for h in ("david", "mark", "guy", "daniel", "george", "alex")):
                male_v = v.id
                break
        if male_v:
            eng.setProperty("voice", male_v)
        eng.setProperty("volume", 1.0)
    except Exception:
        return None

    em_rates = {"anger": 215, "cry": 152, "laugh": 205, "fun": 195, "hype": 205, "proud": 182, "level": 198}
    last_end_sec = -1.0
    placed = 0
    for idx, (t_ev, emotion, text) in enumerate(voice_events):
        if t_ev < last_end_sec + 0.35 or t_ev >= duration - 0.8:
            continue
        clean = " ".join(ch for ch in text if ch.isalnum() or ch in " !?',.-").strip()
        if not clean:
            continue
        clip_path = tmp_dir / f"_tts_{idx}.wav"
        try:
            eng.setProperty("rate", em_rates.get(emotion, 192))
            eng.save_to_file(clean, str(clip_path))
            eng.runAndWait()
            if not clip_path.is_file() or clip_path.stat().st_size < 100:
                continue
            with wave.open(str(clip_path), "rb") as wf:
                in_sr = wf.getframerate()
                in_ch = wf.getnchannels()
                raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
            clip_path.unlink(missing_ok=True)
            if in_ch > 1:
                raw = raw.reshape(-1, in_ch).mean(axis=1)
            if in_sr != sr and len(raw) > 4:
                new_len = max(1, int(round(len(raw) * sr / in_sr)))
                raw = np.interp(np.linspace(0, len(raw) - 1, new_len), np.arange(len(raw)), raw).astype(np.float32)
            # Peak normalize each spoken line cleanly
            pk = float(np.max(np.abs(raw))) if len(raw) else 0.0
            if pk > 1e-4:
                raw = raw * (0.88 / pk)
            start_i = int(t_ev * sr)
            end_i = min(n, start_i + len(raw))
            if end_i > start_i:
                track[start_i:end_i] += raw[:end_i - start_i]
                last_end_sec = end_i / sr
                placed += 1
        except Exception:
            clip_path.unlink(missing_ok=True)
            continue
    return track if placed > 0 else None


def _draw_streamer_cam(
    frame: np.ndarray,
    sec: float,
    emotion: str,
    speaking: bool,
    theme: dict,
    al: int,
    ar: int,
    ab: int,
    scale: float,
) -> None:
    meta_bgr = {
        "fun":   ((60, 210, 250), "FUN"),
        "laugh": ((180, 110, 245), "LOL!"),
        "hype":  ((250, 190, 60), "HYPE!"),
        "anger": ((60, 60, 245), "ANGRY!"),
        "cry":   ((245, 165, 95), "CRY!"),
        "proud": ((125, 225, 75), "WIN!"),
        "level": ((250, 130, 190), "LVL UP"),
    }
    col, label = meta_bgr.get(emotion, meta_bgr["fun"])
    cw, ch = int(132 * scale), int(148 * scale)
    jx = int(math.sin(sec * 58) * 3.5 * scale) if emotion == "anger" else 0
    jy = int(abs(math.sin(sec * 12)) * -4 * scale) if emotion in ("fun", "laugh") else 0
    x0 = max(al + 4, ar - cw - int(12 * scale) + jx)
    y0 = max(4, ab - ch - int(46 * scale) + jy)
    x1, y1 = min(frame.shape[1] - 2, x0 + cw), min(frame.shape[0] - 2, y0 + ch)
    if x1 - x0 < 30 or y1 - y0 < 30:
        return
    cv2.rectangle(frame, (x0, y0), (x1, y1), (18, 12, 9), -1)
    cv2.rectangle(frame, (x0, y0), (x1, y1), col, max(2, int(3 * scale)))
    # Live dot & emotion badge
    cv2.circle(frame, (x0 + int(14 * scale), y0 + int(14 * scale)), max(3, int(4 * scale)), (60, 60, 245), -1)
    cv2.rectangle(frame, (x1 - int(60 * scale), y0 + int(6 * scale)), (x1 - int(6 * scale), y0 + int(24 * scale)), col, -1)
    _draw_text(frame, label, y0 + int(15 * scale), max(10, int(11 * scale)), (12, 12, 18), 1, cx=x1 - int(33 * scale))
    fx = (x0 + x1) // 2
    fy = y0 + int(74 * scale)
    # Hoodie + headset
    cv2.ellipse(frame, (fx, y0 + int(124 * scale)), (int(38 * scale), int(24 * scale)), 0, 180, 360, (55, 42, 32), -1)
    cv2.ellipse(frame, (fx, fy - int(4 * scale)), (int(33 * scale), int(33 * scale)), 0, 180, 360, (24, 20, 15), max(4, int(7 * scale)))
    # Face
    skin = (170, 175, 250) if emotion == "anger" else (182, 214, 252)
    cv2.circle(frame, (fx, fy), int(26 * scale), skin, -1)
    # Spiky hair
    cv2.ellipse(frame, (fx, fy - int(11 * scale)), (int(25 * scale), int(18 * scale)), 0, 180, 360, (28, 22, 18), -1)
    # Eyes / glasses
    if emotion == "proud":
        cv2.rectangle(frame, (fx - int(20 * scale), fy - int(9 * scale)), (fx - int(3 * scale), fy + int(2 * scale)), (12, 12, 14), -1)
        cv2.rectangle(frame, (fx + int(3 * scale), fy - int(9 * scale)), (fx + int(20 * scale), fy + int(2 * scale)), (12, 12, 14), -1)
    else:
        cv2.circle(frame, (fx - int(10 * scale), fy - int(4 * scale)), max(3, int(6 * scale)), (255, 255, 255), -1)
        cv2.circle(frame, (fx + int(10 * scale), fy - int(4 * scale)), max(3, int(6 * scale)), (255, 255, 255), -1)
        cv2.circle(frame, (fx - int(10 * scale), fy - int(4 * scale)), max(2, int(3 * scale)), (20, 20, 24), -1)
        cv2.circle(frame, (fx + int(10 * scale), fy - int(4 * scale)), max(2, int(3 * scale)), (20, 20, 24), -1)
    if emotion == "anger":
        cv2.line(frame, (fx - int(18 * scale), fy - int(16 * scale)), (fx - int(5 * scale), fy - int(10 * scale)), (20, 20, 25), max(2, int(3 * scale)))
        cv2.line(frame, (fx + int(18 * scale), fy - int(16 * scale)), (fx + int(5 * scale), fy - int(10 * scale)), (20, 20, 25), max(2, int(3 * scale)))
    elif emotion == "cry":
        toff = int((sec * 42) % 22 * scale)
        cv2.ellipse(frame, (fx - int(12 * scale), fy + int(4 * scale) + toff), (max(2, int(3 * scale)), max(3, int(5 * scale))), 0, 0, 360, (250, 185, 55), -1)
        cv2.ellipse(frame, (fx + int(12 * scale), fy + int(4 * scale) + ((toff + int(10 * scale)) % max(1, int(22 * scale)))), (max(2, int(3 * scale)), max(3, int(5 * scale))), 0, 0, 360, (250, 185, 55), -1)
    # Lip-sync mouth
    m_open = int((abs(math.sin(sec * 22)) * 6 + 2) * scale) if speaking else int(2 * scale)
    cv2.ellipse(frame, (fx, fy + int(12 * scale)), (int(8 * scale), max(2, m_open)), 0, 0, 360, (40, 40, 145), -1)
    # Mic + live waveform
    cv2.circle(frame, (fx - int(7 * scale), fy + int(19 * scale)), max(2, int(3 * scale)), (75, 225, 110) if speaking else theme["accent"], -1)
    for wi in range(8):
        hb = int((4 + abs(math.sin(sec * 18 + wi * 0.9)) * 12) * scale) if speaking else max(2, int(3 * scale))
        bx = x0 + int((22 + wi * 11) * scale)
        cv2.rectangle(frame, (bx, y1 - int(6 * scale) - hb), (bx + max(2, int(6 * scale)), y1 - int(6 * scale)), col, -1)


def _draw_cta_hook(frame: np.ndarray, sec: float, theme: dict, al: int, ab: int, scale: float) -> None:
    hooks = ["COMMENT YOUR FLAG!", "WHO SURVIVES? VOTE!", "DROP A LIKE FOR LVL UP!", "SHARE WITH A FRIEND!"]
    txt = hooks[int(sec / 6.0) % len(hooks)]
    x0, y0 = al + int(10 * scale), ab - int(36 * scale)
    x1, y1 = x0 + int(258 * scale), y0 + int(26 * scale)
    cv2.rectangle(frame, (x0, y0), (x1, y1), (18, 12, 9), -1)
    cv2.rectangle(frame, (x0, y0), (x1, y1), theme["accent"], max(1, int(2 * scale)))
    _draw_text(frame, txt, (y0 + y1) // 2, max(10, int(13 * scale)), (255, 255, 255), 2, cx=(x0 + x1) // 2)


def _synthesize_audio(
    out_wav: Path,
    duration: float,
    cfg: RenderConfig,
    sfx_events: list[tuple[float, str]],
    voice_events: list[tuple[float, str, str]] | None = None,
) -> None:
    sr = 44100
    n = int(sr * duration)
    music = np.zeros(n, dtype=np.float32)
    sfx = np.zeros(n, dtype=np.float32)
    track_num = 0
    if "_" in cfg.audio_style:
        suffix = cfg.audio_style.rsplit("_", 1)[-1]
        if suffix.isdigit():
            track_num = int(suffix)
    rng = np.random.default_rng(cfg.seed + 99 + track_num)
    beat = 60.0 / max(80, min(200, cfg.bpm))
    bass_gain = max(0.3, min(2.6, cfg.bass_boost)) * (0.88 + (track_num % 7) * 0.04)

    style_family = AUDIO_STYLE_ALIASES.get(cfg.audio_style, cfg.audio_style)
    if style_family != "none" and cfg.music_vol > 0.01:
        if style_family == "mega_bass":
            notes = [41.2, 41.2, 49.0, 36.7, 41.2, 55.0, 49.0, 36.7]
            notes = notes[track_num % len(notes):] + notes[:track_num % len(notes)]
            for k, start in enumerate(np.arange(0, duration, beat)):
                i = int(start * sr)
                l_k = min(int(0.34 * sr), n - i)
                if l_k > 0:
                    tt = np.arange(l_k) / sr
                    sweep = 110 - 74 * np.minimum(tt / 0.16, 1)
                    music[i:i + l_k] += 0.72 * bass_gain * np.tanh(np.sin(2 * np.pi * sweep * tt) * 2.1) * np.exp(-tt * 9.5)
                if k % 4 in (1, 3):
                    l_s = min(int(0.14 * sr), n - i)
                    if l_s > 0:
                        tt = np.arange(l_s) / sr
                        music[i:i + l_s] += 0.25 * rng.normal(0, 1, l_s).astype(np.float32) * np.exp(-tt * 24)
                l_b = min(int(beat * 0.94 * sr), n - i)
                if l_b > 0:
                    tt = np.arange(l_b) / sr
                    f = notes[k % len(notes)]
                    sub = np.sin(2 * np.pi * f * tt) + 0.45 * np.sin(4 * np.pi * f * tt)
                    music[i:i + l_b] += 0.28 * bass_gain * np.tanh(sub * 2.8) * np.exp(-tt * 1.1)
            for start in np.arange(0, duration, beat / 4):
                i = int(start * sr)
                l_h = min(int(0.025 * sr), n - i)
                if l_h > 0:
                    tt = np.arange(l_h) / sr
                    music[i:i + l_h] += 0.055 * rng.normal(0, 1, l_h).astype(np.float32) * np.exp(-tt * 115)

        elif style_family == "phonk":
            notes = [55.0, 55.0, 65.4, 49.0, 55.0, 73.4, 65.4, 49.0]
            notes = notes[track_num % len(notes):] + notes[:track_num % len(notes)]
            cowbell = [261.6, 311.1, 392.0, 311.1]
            for k, start in enumerate(np.arange(0, duration, beat)):
                i = int(start * sr)
                l_k = min(int(0.24 * sr), n - i)
                if l_k > 0:
                    tt = np.arange(l_k) / sr
                    music[i:i + l_k] += 0.62 * bass_gain * np.sin(2 * np.pi * (95 - 58 * np.minimum(tt / 0.22, 1)) * tt) * np.exp(-tt * 17)
                if k % 4 in (1, 3):
                    l_s = min(int(0.13 * sr), n - i)
                    if l_s > 0:
                        tt = np.arange(l_s) / sr
                        music[i:i + l_s] += 0.22 * rng.normal(0, 1, l_s).astype(np.float32) * np.exp(-tt * 28)
                l_b = min(int(beat * 0.88 * sr), n - i)
                if l_b > 0:
                    tt = np.arange(l_b) / sr
                    f = notes[k % len(notes)]
                    music[i:i + l_b] += 0.20 * bass_gain * np.tanh((np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(4 * np.pi * f * tt)) * 2.5) * np.exp(-tt * 1.4)
            for k, start in enumerate(np.arange(0, duration, beat / 2)):
                i = int(start * sr)
                l_h = min(int(0.035 * sr), n - i)
                if l_h > 0:
                    tt = np.arange(l_h) / sr
                    music[i:i + l_h] += 0.06 * rng.normal(0, 1, l_h).astype(np.float32) * np.exp(-tt * 95)
                if k % 2 == 1:
                    l_c = min(int(0.08 * sr), n - i)
                    if l_c > 0:
                        tt = np.arange(l_c) / sr
                        f = cowbell[(k // 2) % len(cowbell)] * 2
                        music[i:i + l_c] += 0.09 * np.sign(np.sin(2 * np.pi * f * tt)) * np.exp(-tt * 34)

        elif style_family == "hyper_trap":
            notes = [65.4, 65.4, 77.8, 58.3, 65.4, 87.3, 77.8, 49.0]
            notes = notes[track_num % len(notes):] + notes[:track_num % len(notes)]
            for k, start in enumerate(np.arange(0, duration, beat)):
                i = int(start * sr)
                l_k = min(int(0.26 * sr), n - i)
                if l_k > 0:
                    tt = np.arange(l_k) / sr
                    music[i:i + l_k] += 0.65 * bass_gain * np.sin(2 * np.pi * (120 - 80 * np.minimum(tt / 0.14, 1)) * tt) * np.exp(-tt * 12)
                if k % 4 == 2:
                    l_s = min(int(0.15 * sr), n - i)
                    if l_s > 0:
                        tt = np.arange(l_s) / sr
                        music[i:i + l_s] += 0.28 * rng.normal(0, 1, l_s).astype(np.float32) * np.exp(-tt * 22)
                l_b = min(int(beat * 0.9 * sr), n - i)
                if l_b > 0:
                    tt = np.arange(l_b) / sr
                    f = notes[k % len(notes)]
                    music[i:i + l_b] += 0.22 * bass_gain * np.tanh(np.sin(2 * np.pi * f * tt) * 2.2) * np.exp(-tt * 1.1)
            for k, start in enumerate(np.arange(0, duration, beat / 4)):
                i = int(start * sr)
                l_h = min(int(0.028 * sr), n - i)
                if l_h > 0:
                    tt = np.arange(l_h) / sr
                    music[i:i + l_h] += (0.075 if k % 2 == 0 else 0.04) * rng.normal(0, 1, l_h).astype(np.float32) * np.exp(-tt * 110)

        elif style_family == "epic_bass":
            notes = [49.0, 49.0, 58.3, 43.7]
            notes = notes[track_num % len(notes):] + notes[:track_num % len(notes)]
            for k, start in enumerate(np.arange(0, duration, beat * 2)):
                i = int(start * sr)
                l_k = min(int(0.4 * sr), n - i)
                if l_k > 0:
                    tt = np.arange(l_k) / sr
                    music[i:i + l_k] += 0.70 * bass_gain * np.sin(2 * np.pi * (85 - 50 * np.minimum(tt / 0.25, 1)) * tt) * np.exp(-tt * 8)
                l_b = min(int(beat * 1.85 * sr), n - i)
                if l_b > 0:
                    tt = np.arange(l_b) / sr
                    f = notes[k % len(notes)]
                    saw = 2.0 * ((f * tt) % 1.0) - 1.0
                    music[i:i + l_b] += 0.16 * bass_gain * (np.sin(2 * np.pi * f * tt) + 0.35 * saw) * np.exp(-tt * 0.8)

        elif style_family == "arcade":
            arp = [261.6, 329.6, 392.0, 523.3, 392.0, 329.6, 293.7, 349.2]
            arp = arp[track_num % len(arp):] + arp[:track_num % len(arp)]
            for k, start in enumerate(np.arange(0, duration, beat / 2)):
                i = int(start * sr)
                l_a = min(int(beat * 0.42 * sr), n - i)
                if l_a > 0:
                    tt = np.arange(l_a) / sr
                    f = arp[k % len(arp)]
                    sq = np.sign(np.sin(2 * np.pi * f * tt))
                    music[i:i + l_a] += 0.14 * sq * np.exp(-tt * 8)
                if k % 2 == 0:
                    l_k = min(int(0.12 * sr), n - i)
                    if l_k > 0:
                        tt = np.arange(l_k) / sr
                        music[i:i + l_k] += 0.50 * bass_gain * np.sin(2 * np.pi * (140 - 90 * tt / 0.12) * tt) * np.exp(-tt * 24)

    if cfg.sfx_enabled and cfg.sfx_vol > 0.01:
        for t_ev, kind in sfx_events:
            i = int(t_ev * sr)
            if i < 0 or i >= n:
                continue
            if kind == "beep":
                ln = min(int(0.11 * sr), n - i)
                tt = np.arange(ln) / sr
                sfx[i:i + ln] += 0.32 * np.sin(2 * np.pi * 660 * tt) * np.exp(-tt * 18)
            elif kind == "go":
                ln = min(int(0.22 * sr), n - i)
                tt = np.arange(ln) / sr
                sfx[i:i + ln] += 0.40 * np.sin(2 * np.pi * 988 * tt) * np.exp(-tt * 10)
            elif kind == "hit":
                ln = min(int(0.08 * sr), n - i)
                tt = np.arange(ln) / sr
                sfx[i:i + ln] += 0.42 * np.sin(2 * np.pi * (240 - 170 * tt / 0.08) * tt) * np.exp(-tt * 38)
            elif kind == "blade":
                ln = min(int(0.12 * sr), n - i)
                tt = np.arange(ln) / sr
                sfx[i:i + ln] += (0.28 * np.sin(2 * np.pi * 1320 * tt) + 0.16 * np.sin(2 * np.pi * 1980 * tt)) * np.exp(-tt * 26)
            elif kind == "orb":
                ln = min(int(0.16 * sr), n - i)
                tt = np.arange(ln) / sr
                sfx[i:i + ln] += 0.34 * np.sin(2 * np.pi * (520 + 480 * tt / 0.16) * tt) * np.exp(-tt * 14)
            elif kind == "ko":
                ln = min(int(0.36 * sr), n - i)
                tt = np.arange(ln) / sr
                boom = np.sin(2 * np.pi * (160 - 120 * tt / 0.36) * tt) * np.exp(-tt * 7)
                noise = rng.normal(0, 1, ln).astype(np.float32) * np.exp(-tt * 12)
                sfx[i:i + ln] += 0.55 * boom + 0.25 * noise
            elif kind == "win":
                ln = min(int(0.65 * sr), n - i)
                tt = np.arange(ln) / sr
                chord = (
                    np.sin(2 * np.pi * 523.25 * tt)
                    + np.sin(2 * np.pi * 659.25 * tt)
                    + np.sin(2 * np.pi * 783.99 * tt)
                ) / 3.0
                sfx[i:i + ln] += 0.45 * chord * np.exp(-tt * 3.5)

    voice_track = None
    if cfg.streamer_voice and voice_events:
        voice_track = _synthesize_streamer_voice_track(voice_events, duration, sr, out_wav.parent)

    if voice_track is not None:
        # Auto-duck music gently wherever the male streamer speaks
        env = np.convolve((np.abs(voice_track) > 0.02).astype(np.float32), np.ones(int(0.18 * sr)) / max(1, int(0.18 * sr)), mode="same")
        duck = np.clip(1.0 - env * 0.65, 0.35, 1.0)
        mix = np.tanh((music * cfg.music_vol * duck + sfx * cfg.sfx_vol * 0.75 + voice_track * 1.15) * 1.18)
    else:
        mix = np.tanh((music * cfg.music_vol + sfx * cfg.sfx_vol) * 1.25)
    pcm = (mix * 0.84 * 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def _probe_duration_seconds(ffmpeg_exe: str, path: Path) -> float | None:
    import re as _re
    res = subprocess.run([ffmpeg_exe, "-i", str(path)], capture_output=True, text=True)
    m = _re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", res.stderr or "")
    if not m:
        return None
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))


def _build_flags_mosaic_tile(w: int, h: int, codes: list[str]) -> np.ndarray:
    tile = np.zeros((h, w, 3), dtype=np.uint8)
    pool = codes if codes else list(COUNTRIES.keys())
    cols = 6
    rows = max(4, math.ceil(len(pool) / cols))
    cw = max(16, w // cols)
    ch = max(12, int(cw * 0.65))
    total_h = rows * ch
    tile = np.zeros((total_h, w, 3), dtype=np.uint8)
    for idx, code in enumerate(pool):
        r = idx // cols
        c = idx % cols
        try:
            fimg = get_flag_image(code).convert("RGB").resize((cw - 4, ch - 4), Image.Resampling.BILINEAR)
            arr = cv2.cvtColor(np.array(fimg, dtype=np.uint8), cv2.COLOR_RGB2BGR)
            y0 = r * ch + 2
            x0 = c * cw + 2
            if y0 + arr.shape[0] <= total_h and x0 + arr.shape[1] <= w:
                tile[y0:y0 + arr.shape[0], x0:x0 + arr.shape[1]] = arr
        except Exception:
            pass
    # Soft darken so fighters stay razor-sharp in foreground
    tile = (tile.astype(np.float32) * 0.28).astype(np.uint8)
    return tile


def _draw_dynamic_background(
    frame: np.ndarray,
    bg_style: str,
    sec: float,
    theme: dict,
    al: int,
    at: int,
    ar: int,
    ab: int,
    scale: float,
    mosaic_tile: np.ndarray | None,
) -> None:
    cx = (al + ar) * 0.5
    cy = (at + ab) * 0.5
    aw = ar - al
    ah = ab - at
    if bg_style == "classic_grid":
        return
    if bg_style == "country_flags_wall" and mosaic_tile is not None and mosaic_tile.shape[0] > 0:
        mh, mw = mosaic_tile.shape[:2]
        scroll_y = int(sec * 52 * scale) % mh
        # Crop scrolling window cleanly
        roi_y = 0
        rem = ah
        while rem > 0:
            src_y = (scroll_y + roi_y) % mh
            take = min(rem, mh - src_y)
            cw_copy = min(aw, mw)
            frame[at + roi_y:at + roi_y + take, al:al + cw_copy] = cv2.addWeighted(
                frame[at + roi_y:at + roi_y + take, al:al + cw_copy],
                0.35,
                mosaic_tile[src_y:src_y + take, :cw_copy],
                0.92,
                0,
            )
            roi_y += take
            rem -= take
        return
    overlay = frame[at:ab, al:ar]
    ocx, ocy = aw * 0.5, ah * 0.5
    if bg_style == "hypno_spiral":
        temp = np.zeros_like(overlay)
        for arm in range(8):
            pts = []
            base_a = sec * 2.1 + arm * (math.tau / 8.0)
            for s_i in range(22):
                rr = (s_i / 21.0) * max(aw, ah) * 0.72
                ang = base_a + s_i * 0.24
                pts.append((int(ocx + math.cos(ang) * rr), int(ocy + math.sin(ang) * rr)))
            col = theme["accent"] if arm % 2 == 0 else theme["border"]
            cv2.polylines(temp, [np.array(pts, dtype=np.int32)], False, col, max(2, int(6 * scale)))
        cv2.addWeighted(overlay, 1.0, temp, 0.28, 0, dst=overlay)
    elif bg_style == "warp_tunnel":
        temp = np.zeros_like(overlay)
        for k in range(36):
            ang = k * (math.tau / 36.0) + math.sin(sec * 0.4) * 0.25
            t = ((sec * 0.85 + k * 0.13) % 1.0) ** 1.7
            r1 = 16 * scale + t * max(aw, ah) * 0.55
            r2 = r1 + (18 + t * 58) * scale
            p1 = (int(ocx + math.cos(ang) * r1), int(ocy + math.sin(ang) * r1))
            p2 = (int(ocx + math.cos(ang) * r2), int(ocy + math.sin(ang) * r2))
            col = theme["accent"] if k % 3 == 0 else theme["border"]
            cv2.line(temp, p1, p2, col, max(1, int((1.5 + t * 3) * scale)))
        cv2.addWeighted(overlay, 1.0, temp, 0.42, 0, dst=overlay)
    elif bg_style == "plasma_waves":
        temp = np.zeros_like(overlay)
        for w_i in range(6):
            pts = []
            y_base = ah * (0.14 + w_i * 0.145)
            for xi in range(0, aw + 16, max(12, int(24 * scale))):
                yy = y_base + math.sin(xi * 0.015 + sec * (2.2 + w_i * 0.25) + w_i) * (36 * scale)
                pts.append((xi, int(yy)))
            col = theme["accent"] if w_i % 2 == 0 else theme["border"]
            cv2.polylines(temp, [np.array(pts, dtype=np.int32)], False, col, max(2, int(8 * scale)))
        cv2.addWeighted(overlay, 1.0, temp, 0.30, 0, dst=overlay)
    elif bg_style == "hex_matrix":
        temp = np.zeros_like(overlay)
        rad = max(24, int(44 * scale))
        dx = int(rad * 1.55)
        dy = int(rad * 1.74)
        for row_i, yy in enumerate(range(-rad, ah + dy, dy)):
            ox = dx // 2 if row_i % 2 == 1 else 0
            for col_i, xx in enumerate(range(-rad + ox, aw + dx, dx)):
                phase = math.sin(sec * 2.5 + row_i * 0.7 + col_i * 0.5)
                if phase < -0.15:
                    continue
                pts = [
                    (int(xx + math.cos(a * math.pi / 3.0) * (rad * 0.88)),
                     int(yy + math.sin(a * math.pi / 3.0) * (rad * 0.88)))
                    for a in range(6)
                ]
                col = theme["accent"] if phase > 0.5 else theme["grid"]
                cv2.polylines(temp, [np.array(pts, dtype=np.int32)], True, col, max(1, int(2 * scale)))
        cv2.addWeighted(overlay, 1.0, temp, 0.36, 0, dst=overlay)
    elif bg_style == "prism_kaleido":
        temp = np.zeros_like(overlay)
        max_r = max(aw, ah) * 0.85
        for k in range(12):
            a1 = sec * 0.65 + k * (math.tau / 12.0)
            a2 = a1 + (math.tau / 24.0)
            tri = np.array([
                (int(ocx), int(ocy)),
                (int(ocx + math.cos(a1) * max_r), int(ocy + math.sin(a1) * max_r)),
                (int(ocx + math.cos(a2) * max_r), int(ocy + math.sin(a2) * max_r)),
            ], dtype=np.int32)
            col = theme["accent"] if k % 2 == 0 else theme["border"]
            cv2.fillConvexPoly(temp, tri, col)
        cv2.addWeighted(overlay, 1.0, temp, 0.16, 0, dst=overlay)
    elif bg_style == "radar_pulse":
        temp = np.zeros_like(overlay)
        for ring_i in range(4):
            rr = int((((sec * 110 + ring_i * 95) % 380) + 30) * scale)
            cv2.circle(temp, (int(ocx), int(ocy)), rr, theme["accent"] if ring_i % 2 == 0 else theme["border"], max(1, int(2 * scale)))
        sweep_a = sec * 2.4
        ex = int(ocx + math.cos(sweep_a) * max(aw, ah) * 0.7)
        ey = int(ocy + math.sin(sweep_a) * max(aw, ah) * 0.7)
        cv2.line(temp, (int(ocx), int(ocy)), (ex, ey), theme["accent"], max(2, int(4 * scale)))
        cv2.addWeighted(overlay, 1.0, temp, 0.34, 0, dst=overlay)
    elif bg_style == "lava_fissures":
        temp = np.zeros_like(overlay)
        for k in range(5):
            rr = int((60 + k * 75 + math.sin(sec * 3.0 + k) * 18) * scale)
            col = theme["danger"] if k % 2 == 0 else theme["accent"]
            cv2.circle(temp, (int(ocx), int(ocy)), max(12, rr), col, max(2, int(5 * scale)))
        cv2.addWeighted(overlay, 1.0, temp, 0.25, 0, dst=overlay)
    elif bg_style == "cyber_circuit":
        temp = np.zeros_like(overlay)
        step = max(36, int(72 * scale))
        for k in range(6):
            yy = int(((sec * 70 + k * 140) % ah))
            cv2.line(temp, (0, yy), (aw, yy), theme["accent"], max(1, int(2 * scale)))
            px = int((sec * 220 + k * 110) % aw)
            cv2.circle(temp, (px, yy), max(4, int(7 * scale)), (255, 255, 255), -1)
        for xx in range(step, aw, step):
            cv2.line(temp, (xx, 0), (xx, ah), theme["grid"], 1)
        cv2.addWeighted(overlay, 1.0, temp, 0.30, 0, dst=overlay)


def render_short(
    cfg: RenderConfig,
    output_path: Path,
    progress_cb: Callable[[int, int, str], None] | None = None,
    cancel_event: Any = None,
) -> dict:
    # Enforce safe real duration bounds (never < 15s, max 300s)
    cfg.duration = max(15, min(300, int(cfg.duration)))
    output_path.parent.mkdir(parents=True, exist_ok=True)
    OUT_W, OUT_H = cfg.width, cfg.height
    OUT_FPS = cfg.fps
    # Fast hybrid pipeline: render internally at sharp HD/FHD and scale/interpolate to 4K/8K/16K or 90-240 FPS in FFmpeg
    if OUT_W > 1080:
        W, H = (720, 1280) if cfg.export_quality == "ultra_fast" else (1080, 1920)
    else:
        W, H = OUT_W, OUT_H
    FPS = min(OUT_FPS, 30 if cfg.export_quality == "ultra_fast" else 60)
    S = W / BASE_W
    dt = 1.0 / FPS
    total_frames = int(round(cfg.duration * FPS))
    rng = random.Random(cfg.seed)
    theme_keys = list(THEMES.keys())
    theme_idx = theme_keys.index(cfg.theme) if cfg.theme in theme_keys else 0
    theme = THEMES[theme_keys[theme_idx]]
    bg_style = cfg.background_style if cfg.background_style in BACKGROUNDS else "auto_cycle"
    bg_cycle_idx = 0
    mosaic_tile: np.ndarray | None = None

    def build_backdrop(active_theme: dict) -> np.ndarray:
        b = np.zeros((H, W, 3), dtype=np.uint8)
        tv = np.arange(H, dtype=np.float32) / H
        for cc in range(3):
            b[:, :, cc] = (active_theme["bg_top"][cc] + (active_theme["bg_bot"][cc] - active_theme["bg_top"][cc]) * tv)[:, None].astype(np.uint8)
        if cfg.vignette_glow:
            yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
            dn = np.sqrt(((xx - arena_cx) / (W * 0.55)) ** 2 + ((yy - arena_cy) / (H * 0.45)) ** 2)
            sp = np.clip(1.0 - dn * 0.65, 0.25, 1.15)[:, :, None]
            b = np.clip(b.astype(np.float32) * sp, 0, 255).astype(np.uint8)
        stp = max(20, int(60 * S))
        for xx_i in range(arena_left, arena_right, stp):
            cv2.line(b, (xx_i, arena_top), (xx_i, arena_bottom), active_theme["grid"], 1)
        for yy_i in range(arena_top, arena_bottom, stp):
            cv2.line(b, (arena_left, yy_i), (arena_right, yy_i), active_theme["grid"], 1)
        if cfg.vignette_glow:
            cv2.rectangle(b, (arena_left - int(3 * S), arena_top - int(3 * S)), (arena_right + int(3 * S), arena_bottom + int(3 * S)), active_theme["grid"], max(4, int(7 * S)))
        cv2.rectangle(b, (arena_left, arena_top), (arena_right, arena_bottom), active_theme["border"], max(2, int(3 * S)))
        cv2.rectangle(b, (arena_left, int(20 * S)), (arena_right, int(152 * S)), (14, 16, 26), -1)
        cv2.rectangle(b, (arena_left, int(20 * S)), (arena_right, int(152 * S)), active_theme["border"], max(1, int(2 * S)))
        _draw_text(b, cfg.title[:32].upper(), int(62 * S), int(38 * S), (255, 255, 255), max(2, int(4 * S)))
        _draw_text(b, cfg.subtitle[:38].upper(), int(118 * S), int(25 * S), active_theme["accent"], max(2, int(3 * S)))
        return b

    arena_left = int(28 * S)
    arena_right = W - int(28 * S)
    arena_top = int(255 * S)
    arena_bottom = H - int(90 * S)
    arena_cx = (arena_left + arena_right) * 0.5
    arena_cy = (arena_top + arena_bottom) * 0.5

    bg = build_backdrop(theme)
    if bg_style in ("country_flags_wall", "auto_cycle"):
        mosaic_tile = _build_flags_mosaic_tile(arena_right - arena_left, arena_bottom - arena_top, list(COUNTRIES.keys()))

    codes = [c.upper() for c in cfg.countries if c.upper() in COUNTRIES]
    if len(codes) < 2:
        codes = ["IN", "US"]

    per_round = max(2, min(8, cfg.fighters_per_round))
    sprite_cache: dict[tuple[str, int, bool, bool], tuple[np.ndarray, np.ndarray]] = {}

    def get_sprite(code: str, diam: int, is_boss: bool) -> tuple[np.ndarray, np.ndarray]:
        q_diam = max(24, int(round(diam / 6.0) * 6))
        key = (code, q_diam, is_boss, cfg.gloss_3d)
        if key not in sprite_cache:
            sprite_cache[key] = _make_ball_sprite(code, q_diam, cfg.cartoon_eyes, is_boss, cfg.gloss_3d)
        return sprite_cache[key]

    def spawn_fighter(code: str, idx: int, total_n: int, wins: int = 0, carry_hp: float | None = None) -> dict:
        is_boss = cfg.mode == "boss_raid" and idx == 0
        auto_scale = 1.0 if total_n <= 6 else max(0.24, min(1.0, (5.8 / total_n) ** 0.48))
        base_d = cfg.ball_size * S * auto_scale * (1.42 if is_boss else 0.92 if cfg.mode == "boss_raid" else 1.0)
        if cfg.mode == "gauntlet_race":
            base_d *= 0.72
        # Level-based size scaling: higher rounds = slightly larger but capped
        level_scale = 1.0 + min(0.25, (round_num - 1) * 0.03) * cfg.level_boost if cfg.levels_enabled else 1.0
        base_d *= level_scale
        rad = max(14.0 * S, base_d * 0.5)
        hp_max = float(cfg.start_hp * (3.0 if is_boss else 1.0))
        # Level-based HP scaling
        if cfg.levels_enabled:
            hp_max *= (1.0 + (round_num - 1) * 0.15 * cfg.level_boost)
        if carry_hp is None or cfg.winner_heal_mode == "full":
            hp_val = hp_max
        elif cfg.winner_heal_mode == "half":
            hp_val = min(hp_max, max(hp_max * 0.35, carry_hp + hp_max * 0.5))
        else:
            hp_val = max(hp_max * 0.25, carry_hp)

        if cfg.mode == "gauntlet_race":
            fx = arena_left + 70 * S + idx * ((arena_right - arena_left - 140 * S) / max(1, total_n - 1))
            fy = arena_top + rad + 20 * S
        elif total_n > 10:
            cols = max(4, math.ceil(math.sqrt(total_n * 0.75)))
            rows = max(2, math.ceil(total_n / cols))
            col_i = idx % cols
            row_i = idx // cols
            usable_w = (arena_right - arena_left) - rad * 2.6
            usable_h = (arena_bottom - arena_top) - rad * 2.6
            fx = arena_left + rad * 1.3 + (col_i + 0.5) * (usable_w / cols) + rng.uniform(-6, 6) * S
            fy = arena_top + rad * 1.3 + (row_i + 0.5) * (usable_h / rows) + rng.uniform(-6, 6) * S
        else:
            ang = idx * (math.tau / max(1, total_n)) + rng.uniform(-0.25, 0.25)
            dist_r = rng.uniform(70 * S, 185 * S)
            fx = max(arena_left + rad + 12, min(arena_right - rad - 12, arena_cx + math.cos(ang) * dist_r))
            fy = max(arena_top + rad + 20, min(arena_bottom - rad - 20, arena_cy + math.sin(ang) * dist_r))

        spd = rng.uniform(220, 330) * S * cfg.speed_mult
        v_ang = rng.uniform(0, math.tau)
        return {
            "idx": idx,
            "code": code,
            "name": COUNTRIES[code]["name"],
            "color": _hex_to_bgr(COUNTRIES[code]["color"]),
            "x": fx,
            "y": fy,
            "vx": math.cos(v_ang) * spd,
            "vy": math.sin(v_ang) * spd,
            "radius": rad,
            "mass": (rad / 60.0) ** 2,
            "hp": hp_val,
            "max_hp": hp_max,
            "alive": True,
            "is_boss": is_boss,
            "wins": wins,
            "blade_angle": rng.uniform(0, math.tau),
            "rage_timer": 0.0,
            "speed_timer": 0.0,
            "flash": 0.0,
            "cooldown": 0.0,
            "kills": 0,
            "dmg_dealt": 0.0,
            "trail": [],
        }

    challenger_queue: list[str] = []
    if cfg.tournament_loop:
        first_batch = codes[:per_round]
        challenger_queue = codes[per_round:]
        est_rounds = 1 + math.ceil(max(0, len(challenger_queue)) / max(1, per_round - 1))
        if cfg.infinity_loop or len(codes) <= per_round:
            est_rounds = max(est_rounds, max(2, int(cfg.duration // 10)))
    else:
        first_batch = codes
        est_rounds = 1

    round_num = 1
    round_start_sec = 0.0
    round_pause_until = 1.5
    round_budget = max(4.2, (cfg.duration - 3.5) / max(1, est_rounds))
    fighters = [spawn_fighter(c, i, len(first_batch)) for i, c in enumerate(first_batch)]
    grand_champion: dict | None = None
    win_streak_map: dict[str, int] = {}

    ambient_stars = [
        {
            "x": rng.uniform(arena_left + 10, arena_right - 10),
            "y": rng.uniform(arena_top + 10, arena_bottom - 10),
            "vy": rng.uniform(-35, -12) * S,
            "r": rng.uniform(1.5, 4.0) * S,
        }
        for _ in range(28)
    ]

    bumpers = []
    bars = []
    if cfg.mode == "gauntlet_race":
        for row in range(3):
            by = arena_top + (row + 1) * (arena_bottom - arena_top) * 0.22
            cols = 4 if row % 2 == 0 else 3
            for col in range(cols):
                bx = arena_left + (col + 0.8 + (0.4 if row % 2 == 1 else 0.0)) * (arena_right - arena_left) / (cols + 0.6)
                bumpers.append({"x": bx, "y": by, "r": 24 * S})
        bars = [
            {"cx": arena_cx - 120 * S, "cy": arena_top + 280 * S, "len": 115 * S, "ang": 0.0, "spd": 2.1},
            {"cx": arena_cx + 120 * S, "cy": arena_top + 520 * S, "len": 125 * S, "ang": 1.2, "spd": -2.4},
            {"cx": arena_cx, "cy": arena_top + 740 * S, "len": 140 * S, "ang": 0.5, "spd": 2.8},
        ]
    elif cfg.mode == "pinball_chaos":
        pin_pts = [
            (0.28, 0.25), (0.72, 0.25),
            (0.50, 0.48),
            (0.25, 0.72), (0.75, 0.72),
            (0.18, 0.48), (0.82, 0.48),
        ]
        for px_f, py_f in pin_pts:
            bumpers.append({
                "x": arena_left + (arena_right - arena_left) * px_f,
                "y": arena_top + (arena_bottom - arena_top) * py_f,
                "r": 28 * S,
            })

    orbs: list[dict] = []
    particles: list[dict] = []
    shockwaves: list[dict] = []
    lightning: list[tuple[float, float, float, float, float]] = []
    confetti_list: list[dict] = []
    popups: list[dict] = []
    caption_text = ""
    caption_until = 0.0
    caption_color = (80, 230, 255)
    CAPTION_POOLS = {
        "start": ["WHO TAKES THIS ROUND?!", "LET'S GOOOO!!", "TIME TO SETTLE THIS!", "NO HOLDING BACK!", "FIGHT TIME BABY!", "LET THE BATTLE BEGIN!", "SHOW US WHAT YOU GOT!", "IT'S GO TIME!", "BRING THE HEAT!", "NO MERCY MODE ON!"],
        "hit": ["OH!! HUGE HIT!", "HEY! WATCH IT!", "THAT'S GOTTA HURT!", "BRUTAL BOUNCE!", "STOP PUSHING ME!", "OUCH! THAT SMARTS!", "BIG OOF MOMENT!", "THAT'S A CRUNCH!", "BOOM SHAKALAKA!", "WHOA NELLY!", "HIT THE JACKPOT!", "SMAAAASH!", "BONK!", "THAT'S A KNOCK!", "CRAZY IMPACT!", "INSANE COLLISION!"],
        "blade": ["SLICE! SO CLOSE!", "SHARP MOVE!", "WATCH THE BLADE!", "CUT DEEP!", "EDGY MOVE!", "SHARP EDGE!", "TOO CLOSE!", "RAZOR SHARP!", "NICKED IT!", "SICK SLICE!"],
        "orb": ["POWER UP! WATCH OUT!", "TURBO MODE ON!", "OH NO, THEY'RE MAD NOW!", "BUFF ACTIVATED!", "LEVEL UP TIME!", "GETTING STRONGER!", "POWER SURGE!", "MAXIMUM POWER!", "BEAST MODE!", "SUPER CHARGED!", "THEY GOT THE ORB!", "BUFF SECURED!", "OH SNAP!", "TURBO BOOST!", "RAGE INCOMING!"],
        "ko": ["{name} IS OUT!!", "BOOM! {name} DOWN!", "GOODNIGHT {name}!", "BYE {name}!!", "{name} GOT WRECKED!", "{name} ELIMINATED!", "{name} IS GONE!", "SEE YA {name}!", "{name} CRASHED OUT!", "{name} TUMBLED!", "WASTED {name}!", "{name} IS TOAST!", "ELIMINATED {name}!", "{name} DOWN FOR THE COUNT!", "GAME OVER {name}!", "{name} GOT DUNKED ON!"],
        "win": ["{name} OWNS THIS!", "UNSTOPPABLE {name}!", "NEXT ROUND, STEP UP!", "{name} TAKES THE W!", "{name} IS THE GOAT!", "{name} DOMINATED!", "{name} WRECKED SHOP!", "{name} IS UNTOUCHABLE!", "{name} IS LEGENDARY!", "{name} IS THE CHAMP!", "{name} IS ON FIRE!", "{name} IS UNBEATABLE!", "{name} ROLLS ON!", "{name} IS A BEAST!", "{name} CANNOT BE STOPPED!", "{name} IS THE MVP!"],
    }
    CAPTION_POOLS_FUN = {
        "start": ["LET'S GET SILLY!", "BATTLE TIME WOO!", "HERE WE GOOO!", "FUN TIMES AHEAD!", "PARTY MODE ON!", "CHAOS TIME!", "LOL LET'S FIGHT!", "BATTLE BATTLE BATTLE!", "WHO WILL WIN LOL!", "EXCITEMENT OVERLOAD!"],
        "hit": ["OOPSIE!", "BONK!", "THAT TICKLED!", "LIL BUMP!", "OUCHIE!", "BOING!", "BOP BOP!", "POW RIGHT IN THE KISSER!", "SAD BUMPS!", "OUCHY WOUCHY!", "KABOOM!", "BONK BONK!", "SMOOCH THE WALL!", "BOUNCY BOUNCY!", "WHOOPS!", "BIG OOF LOL!"],
        "blade": ["SNIP SNIP!", "SHARPY!", "EDGY!", "NICK NICK!", "CUT IT OUT!", "SLICE SLICE!", "TOO CLOSE FOR COMFORT!", "SKIRT!", "BRUSH!", "SNEAKY CUT!", "SHARPY DOO!", "NICKED YA!", "EDGINGTON!", "SLICEY!", "TOUCHED!", "SKIRTED!"],
        "orb": ["OOH SHINY!", "GOTTA CATCH IT!", "BUFF TIME YAY!", "POWER YAY!", "TURBO TURBO!", "YUMMY ORB!", "LEVEL UP YIPPEE!", "BUFF OBTAINED!", "OOOH TREAT!", "SNAKE THE ORB!", "CHARGED UP!", "BUFF BABY!", "POWER SNACK!", "ORB COLLECTED!", "YUMMY!", "BUFFED!"],
        "ko": ["{name} HAD A BAD TIME", "{name} GOES BYE BYE", "{name} SAYS GOODBYE", "{name} IS SLEEPY", "{name} RAGE QUIT", "{name} GOT TIRED", "{name} WANTS NAPTIME", "{name} IS OUT OF GAS", "{name} NEEDS A BREAK", "{name} OVER IT", "{name} IS DONEZO", "{name} PEACE OUT", "{name} LEFT THE CHAT", "{name} TIME TO GO", "{name} SORRY NOT SORRY", "{name} GG NO RE"],
        "win": ["{name} IS THE WINNER WINNER!", "{name} TAKES THE CAKE!", "{name} IS VICTORIOUS!", "{name} WINS YAY!", "{name} IS THE BEST!", "{name} CELEBRATION TIME!", "{name} DID IT!", "{name} GETS THE TROPHY!", "{name} IS HAPPY!", "{name} WOOHOO!", "{name} IS CHAMPION!", "{name} IS LEGEND!", "{name} VICTORY DANCE!", "{name} ALL STARS!", "{name} IS MVP!", "{name} TOOK THE W!"],
    }
    CAPTION_POOLS_INTENSE = {
        "start": ["WAR BEGINS NOW!", "NO SURVIVORS!", "TOTAL DESTRUCTION!", "FIGHT TO THE DEATH!", "SHOW NO MERCY!", "DOMINATE OR PERISH!", "DESTROY THEM ALL!", "ANNIHILATION MODE!", "NO PRISONERS!", "CRUSH YOUR ENEMIES!"],
        "hit": ["DEVASTATING BLOW!", "CRITICAL DAMAGE!", "OBLITERATED!", "BRUTAL STRIKE!", "MASSIVE IMPACT!", "CRUSHING HIT!", "TOTAL WRECKAGE!", "DESTRUCTION!", "CATASTROPHIC!", "OBLITERATING BLOW!", "SHATTERING!", "DEMOLISHED!", "CRIPPLING HIT!", "ANIHILATED!", "UNFORGIVING!", "CRUEL STRIKE!"],
        "blade": ["DEADLY SLASH!", "FATAL CUT!", "EXECUTION!", "LETHAL BLADE!", "VIOLENT STRIKE!", "BRUTAL SLICE!", "MERCILESS!", "SLAUGHTER!", "DECAPITATING!", "RUTHLESS!", "FATALITY!", "DEATH BLOW!", "MURDEROUS!", "BLOODY SLASH!", "VIOLENT!", "EXECUTIONER!"],
        "orb": ["DESTRUCTIVE POWER!", "CHAOS UNLEASHED!", "APOCALYPSE MODE!", "ARMAGEDDON!", "TOTAL MADNESS!", "DESTRUCTION INCARNATE!", "CHAOS EMPOWERED!", "RAGE UNLEASHED!", "FURY UNBOUND!", "TERROR UNLEASHED!", "OBLITERATION READY!", "ANNIHILATION LOADED!", "DOOM APPROACHES!", "HORROR POWER!", "MAYHEM MODE!", "DESTRUCTION CHARGED!"],
        "ko": ["{name} WAS DESTROYED!", "{name} ANNIHILATED!", "{name} OBLITERATED!", "{name} ELIMINATED FOREVER!", "{name} CRUSHED!", "{name} WIPED OUT!", "{name} ERASED!", "{name} EXTERMINATED!", "{name} DEMOLISHED!", "{name} SLAUGHTERED!", "{name} RAZED!", "{name} DECIMATED!", "{name} DESTROYED!", "{name} TERMINATED!", "{name} DEVASTATED!", "{name} CRIPPLED!"],
        "win": ["{name} DOMINATES ALL!", "{name} DESTROYED EVERYONE!", "{name} IS THE DESTROYER!", "{name} OBLITERATED THE COMPETITION!", "{name} IS UNSTOPPABLE FORCE!", "{name} IS THE ANNIHILATOR!", "{name} IS THE EXECUTIONER!", "{name} IS A GOD OF WAR!", "{name} REIGNS SUPREME!", "{name} IS THE TITAN!", "{name} IS UNTOUCHABLE!", "{name} IS THE APEX PREDATOR!", "{name} IS THE LEGEND KILLER!", "{name} IS THE DESTROYER!", "{name} IS ABSOLUTE!", "{name} IS SUPREME!"],
    }
    CAPTION_POOLS_STREAMER = {
        "start": ["Yo chat! Who wins this round?!", "Drop your country flag below right now!", "OH! Welcome back to pure chaos!"],
        "hit": ["OH! Huge hit! My heart is racing!", "HAHA! Look at that silly bounce!", "NAH bro that physics is unfair!", "WAIT A SECOND! Stop bullying him!"],
        "blade": ["SLICE! Oh that was way too close!", "COME ON dodge that blade!"],
        "orb": ["POWER UP! Oh no, beast mode ON!", "Bro just got super charged!"],
        "ko": ["NOOO! Not {name}! I am literally crying!", "Emotional damage! {name} is OUT!", "STOP! RIP {name}, spam F in chat!"],
        "win": ["YES! {name} actually clutched the win!", "GOAT status unlocked for {name}!"],
        "level": ["Level up! New mode: {name}!"],
    }
    streamer_emotion = "hype"
    streamer_emotion_until = 2.5
    streamer_speaking_until = 2.0
    voice_events: list[tuple[float, str, str]] = []
    last_voice_t = -99.0

    def set_caption(kind: str, sec_now: float, dur: float = 1.6, name: str = "", color=(80, 230, 255)):
        nonlocal caption_text, caption_until, caption_color, streamer_emotion, streamer_emotion_until, streamer_speaking_until, last_voice_t
        if not cfg.auto_captions or cfg.caption_style == "off":
            return
        if cfg.caption_style == "fun_meme":
            pool = CAPTION_POOLS_FUN.get(kind, CAPTION_POOLS_FUN["hit"])
        elif cfg.caption_style == "intense":
            pool = CAPTION_POOLS_INTENSE.get(kind, CAPTION_POOLS_INTENSE["hit"])
        elif cfg.caption_style == "streamer_drama":
            pool = CAPTION_POOLS_STREAMER.get(kind, CAPTION_POOLS_STREAMER["hit"])
        else:
            pool = CAPTION_POOLS.get(kind, CAPTION_POOLS["hit"])
        caption_text = rng.choice(pool).format(name=name.upper())
        caption_until = sec_now + dur
        caption_color = color
        em_map = {"start": "hype", "hit": rng.choice(["fun", "anger", "laugh"]), "blade": "anger", "orb": "hype", "ko": rng.choice(["cry", "anger"]), "win": "proud", "level": "level"}
        streamer_emotion = em_map.get(kind, "fun")
        streamer_emotion_until = sec_now + max(2.0, dur + 0.5)
        streamer_speaking_until = sec_now + max(1.5, dur)
        if cfg.streamer_voice and sec_now - last_voice_t >= 3.2:
            voice_events.append((sec_now, streamer_emotion, caption_text))
            last_voice_t = sec_now
    set_caption("start", 0.0, 2.0)
    sfx_events: list[tuple[float, str]] = [(0.1, "beep"), (0.6, "beep"), (1.1, "beep"), (1.5, "go")]
    winner = None
    win_time = None
    shake_mag = 0.0
    last_hit_sfx = -1.0
    orb_timer = 1.6
    meteors: list[dict] = []
    meteor_timer = 0.9
    strikes: list[dict] = []
    strike_timer = 1.1
    grav_dir_idx = 0
    grav_flip_timer = 3.2
    laser_angle = 0.0
    GRAV_DIRS = [(0.0, 1.0, "DOWN"), (0.0, -1.0, "UP"), (-1.0, 0.0, "LEFT"), (1.0, 0.0, "RIGHT")]

    temp_mp4 = output_path.with_name(output_path.stem + "_silent.mp4")
    writer = cv2.VideoWriter(str(temp_mp4), cv2.VideoWriter_fourcc(*"mp4v"), FPS, (W, H))
    if not writer.isOpened():
        raise RuntimeError("OpenCV VideoWriter failed to initialize MP4 encoder.")

    max_ring_r = min((arena_right - arena_left) * 0.49, (arena_bottom - arena_top) * 0.49)
    min_ring_r = 95 * S
    beat_sec = 60.0 / max(80, min(200, cfg.bpm))

    for frame_no in range(total_frames):
        if cancel_event is not None and cancel_event.is_set():
            writer.release()
            temp_mp4.unlink(missing_ok=True)
            raise RuntimeError("Export cancelled by user.")
        sec = frame_no / FPS
        frame = bg.copy()
        active_bg_style = CYCLE_BG_IDS[bg_cycle_idx % len(CYCLE_BG_IDS)] if bg_style == "auto_cycle" else bg_style
        _draw_dynamic_background(
            frame, active_bg_style, sec, theme,
            arena_left, arena_top, arena_right, arena_bottom, S, mosaic_tile,
        )
        alive_list = [f for f in fighters if f["alive"]]

        # Ambient animated embers/stars inside arena
        if cfg.ambient_fx:
            for st in ambient_stars:
                st["y"] += st["vy"] * dt
                if st["y"] < arena_top + 6:
                    st["y"] = arena_bottom - 8
                    st["x"] = rng.uniform(arena_left + 10, arena_right - 10)
                cv2.circle(frame, (int(st["x"]), int(st["y"])), max(1, int(st["r"])), theme["accent"], -1)

        # Beat-synced Bass Pulse glow on arena border
        beat_phase = (sec % beat_sec) / beat_sec
        pulse_val = max(0.0, 1.0 - beat_phase * 3.8)
        if cfg.bass_pulse and cfg.audio_style != "none" and pulse_val > 0.05:
            thick = max(3, int((3 + 7 * pulse_val * min(1.8, cfg.bass_boost)) * S))
            cv2.rectangle(frame, (arena_left, arena_top), (arena_right, arena_bottom), theme["accent"], thick)

        ring_active = (cfg.mode == "shrinking_ring" or cfg.shrinking_zone) and cfg.mode != "gauntlet_race"
        round_elapsed = max(0.0, sec - round_start_sec)
        ring_progress = max(0.0, min(1.0, (round_elapsed - 1.2) / max(3.0, round_budget - 1.5)))
        ring_r = max_ring_r - (max_ring_r - min_ring_r) * ring_progress

        if ring_active:
            cv2.circle(frame, (int(arena_cx), int(arena_cy)), int(ring_r), theme["danger"], max(3, int(4 * S)))
            cv2.circle(frame, (int(arena_cx), int(arena_cy)), int(ring_r + 6 * S), theme["accent"], 1)

        finish_y = arena_bottom - 48 * S
        if cfg.mode == "gauntlet_race":
            cv2.rectangle(frame, (arena_left + int(10 * S), int(finish_y)), (arena_right - int(10 * S), arena_bottom - int(8 * S)), (40, 210, 90), -1)
            _draw_text(frame, "FINISH PORTAL", int((finish_y + arena_bottom - 8 * S) * 0.5), int(22 * S), (255, 255, 255), 3)

        if sec >= round_pause_until and winner is None and grand_champion is None and (cfg.powerups or cfg.mode == "grow_eat"):
            orb_timer -= dt
            max_orbs = 6 if cfg.mode == "grow_eat" else 3
            if orb_timer <= 0 and len(orbs) < max_orbs:
                orb_timer = 1.1 if cfg.mode == "grow_eat" else 2.8
                kind = "grow" if cfg.mode == "grow_eat" else rng.choice(["heal", "rage", "speed"])
                orbs.append({
                    "x": rng.uniform(arena_left + 55 * S, arena_right - 55 * S),
                    "y": rng.uniform(arena_top + 65 * S, arena_bottom - 65 * S),
                    "r": 16 * S,
                    "kind": kind,
                })

        round_speed_scale = max(1.0, 9.5 / max(3.2, round_budget)) if cfg.tournament_loop else (1.45 if len(first_batch) > 20 else 1.0)
        # Level-based difficulty scaling
        level_difficulty = 1.0 + (round_num - 1) * 0.12 * cfg.level_boost if cfg.levels_enabled else 1.0
        sudden_death = round_elapsed > round_budget * 0.68
        dmg_ramp = (1.85 if sudden_death else 1.0) * cfg.damage_mult * round_speed_scale * level_difficulty

        if sec >= round_pause_until and winner is None and grand_champion is None:
            if cfg.mode == "gravity_flip":
                grav_flip_timer -= dt
                if grav_flip_timer <= 0:
                    grav_flip_timer = 3.2
                    grav_dir_idx = (grav_dir_idx + 1) % 4
                    sfx_events.append((sec, "go"))
                    set_caption("start", sec, 1.1, "", theme["accent"])
            gdx, gdy, _gname = GRAV_DIRS[grav_dir_idx] if cfg.mode == "gravity_flip" else (0.0, 1.0, "DOWN")
            laser_angle += 1.45 * cfg.speed_mult * dt

            for f in alive_list:
                f["flash"] = max(0.0, f["flash"] - dt * 5.0)
                f["cooldown"] = max(0.0, f["cooldown"] - dt)
                f["rage_timer"] = max(0.0, f["rage_timer"] - dt)
                f["speed_timer"] = max(0.0, f["speed_timer"] - dt)
                f["blade_angle"] += 5.5 * dt

                spd_boost = 1.38 if f["speed_timer"] > 0 else 1.0
                g_val = max(260.0, cfg.gravity) * S * 1.15 if cfg.mode == "gravity_flip" else cfg.gravity * S * (1.25 if cfg.mode == "gauntlet_race" else 1.0)
                f["vx"] += gdx * g_val * dt
                f["vy"] += gdy * g_val * dt
                f["x"] += f["vx"] * spd_boost * dt
                f["y"] += f["vy"] * spd_boost * dt

                cur_spd = math.hypot(f["vx"], f["vy"])
                min_spd = 175 * S * cfg.speed_mult
                max_spd = 580 * S * cfg.speed_mult
                if cur_spd > 1e-3 and cur_spd < min_spd:
                    sv = min_spd / cur_spd
                    f["vx"] *= sv
                    f["vy"] *= sv
                elif cur_spd > max_spd:
                    sv = max_spd / cur_spd
                    f["vx"] *= sv
                    f["vy"] *= sv

                rad = f["radius"]
                if f["x"] - rad < arena_left + 4:
                    f["x"] = arena_left + 4 + rad
                    f["vx"] = abs(f["vx"]) * cfg.bounciness
                elif f["x"] + rad > arena_right - 4:
                    f["x"] = arena_right - 4 - rad
                    f["vx"] = -abs(f["vx"]) * cfg.bounciness

                if f["y"] - rad < arena_top + 4:
                    f["y"] = arena_top + 4 + rad
                    f["vy"] = abs(f["vy"]) * cfg.bounciness
                elif f["y"] + rad > arena_bottom - 4:
                    f["y"] = arena_bottom - 4 - rad
                    f["vy"] = -max(180 * S, abs(f["vy"]) * cfg.bounciness)

                if cfg.trails:
                    f["trail"].append((int(f["x"]), int(f["y"])))
                    if len(f["trail"]) > 10:
                        f["trail"].pop(0)

                if ring_active:
                    d_center = math.hypot(f["x"] - arena_cx, f["y"] - arena_cy)
                    if d_center + rad * 0.35 > ring_r:
                        f["hp"] = max(0.0, f["hp"] - 20.0 * dmg_ramp * dt)
                        if cfg.particles and rng.random() < 0.35:
                            particles.append({
                                "x": f["x"], "y": f["y"],
                                "vx": rng.uniform(-70, 70) * S, "vy": rng.uniform(-140, -40) * S,
                                "life": 0.3, "color": theme["danger"], "r": 4 * S,
                            })

                if cfg.mode in ("gauntlet_race", "pinball_chaos"):
                    for bmp in bumpers:
                        dx, dy = f["x"] - bmp["x"], f["y"] - bmp["y"]
                        dist = math.hypot(dx, dy)
                        md = rad + bmp["r"]
                        if 0.01 < dist < md:
                            nx, ny = dx / dist, dy / dist
                            f["x"] = bmp["x"] + nx * md
                            f["y"] = bmp["y"] + ny * md
                            dot = f["vx"] * nx + f["vy"] * ny
                            if dot < 0:
                                boost = 2.35 if cfg.mode == "pinball_chaos" else 2.05
                                f["vx"] -= boost * dot * nx
                                f["vy"] -= boost * dot * ny
                                if cfg.mode == "pinball_chaos" and cfg.shockwaves:
                                    shockwaves.append({"x": bmp["x"], "y": bmp["y"], "r": bmp["r"], "max_r": bmp["r"] + 45 * S, "life": 0.25, "color": theme["accent"]})
                    if cfg.mode == "gauntlet_race" and f["y"] + rad >= finish_y and winner is None:
                        winner = f

                if cfg.mode == "gravity_vortex":
                    vdx = arena_cx - f["x"]
                    vdy = arena_cy - f["y"]
                    vdist = math.hypot(vdx, vdy)
                    if vdist > 4:
                        pull = 360.0 * S / max(60.0 * S, vdist)
                        f["vx"] += (vdx / vdist) * pull * 90.0 * dt
                        f["vy"] += (vdy / vdist) * pull * 90.0 * dt
                        # Slight tangential swirl
                        f["vx"] += (-vdy / vdist) * 140.0 * dt
                        f["vy"] += (vdx / vdist) * 140.0 * dt
                    if vdist < 56 * S + rad * 0.4:
                        f["hp"] = max(0.0, f["hp"] - 32.0 * dmg_ramp * dt)

            if cfg.mode == "gauntlet_race":
                for bar in bars:
                    bar["ang"] += bar["spd"] * dt
                    x1 = bar["cx"] - math.cos(bar["ang"]) * bar["len"]
                    y1 = bar["cy"] - math.sin(bar["ang"]) * bar["len"]
                    x2 = bar["cx"] + math.cos(bar["ang"]) * bar["len"]
                    y2 = bar["cy"] + math.sin(bar["ang"]) * bar["len"]
                    abx, aby = x2 - x1, y2 - y1
                    ab_len2 = abx * abx + aby * aby + 1e-6
                    for f in alive_list:
                        t_proj = max(0.0, min(1.0, ((f["x"] - x1) * abx + (f["y"] - y1) * aby) / ab_len2))
                        px, py = x1 + t_proj * abx, y1 + t_proj * aby
                        dx, dy = f["x"] - px, f["y"] - py
                        dist = math.hypot(dx, dy)
                        if 0.01 < dist < f["radius"] + 8 * S:
                            nx, ny = dx / dist, dy / dist
                            f["x"] = px + nx * (f["radius"] + 8 * S)
                            f["y"] = py + ny * (f["radius"] + 8 * S)
                            dot = f["vx"] * nx + f["vy"] * ny
                            if dot < 0:
                                f["vx"] -= 1.9 * dot * nx
                                f["vy"] -= 1.9 * dot * ny

            kept_orbs = []
            for orb in orbs:
                picked = False
                for f in alive_list:
                    if math.hypot(f["x"] - orb["x"], f["y"] - orb["y"]) < f["radius"] + orb["r"]:
                        picked = True
                        sfx_events.append((sec, "orb"))
                        if orb["kind"] == "heal":
                            f["hp"] = min(f["max_hp"], f["hp"] + 25)
                            lbl, pcol = "+25 HP", (80, 255, 130)
                        elif orb["kind"] == "rage":
                            f["rage_timer"] = 5.0
                            lbl, pcol = "RAGE 2X!", (80, 120, 255)
                        elif orb["kind"] == "speed":
                            f["speed_timer"] = 5.0
                            lbl, pcol = "TURBO!", (255, 230, 80)
                        else:
                            f["radius"] = min(145 * S, f["radius"] + 6.5 * S)
                            f["mass"] = (f["radius"] / (60.0 * S)) ** 2
                            f["hp"] = min(f["max_hp"] * 1.4, f["hp"] + 12)
                            lbl, pcol = "+SIZE!", (120, 255, 220)
                        if cfg.damage_popups:
                            popups.append({"x": f["x"], "y": f["y"] - f["radius"], "text": lbl, "color": pcol, "life": 0.75})
                        set_caption("orb", sec, 1.4, f["name"], (80, 255, 190))
                        break
                if not picked:
                    kept_orbs.append(orb)
            orbs = kept_orbs

            for i in range(len(alive_list)):
                for j in range(i + 1, len(alive_list)):
                    a, b = alive_list[i], alive_list[j]
                    dx, dy = b["x"] - a["x"], b["y"] - a["y"]
                    dist = math.hypot(dx, dy)
                    min_dist = a["radius"] + b["radius"]
                    if 0.001 < dist < min_dist:
                        nx, ny = dx / dist, dy / dist
                        overlap = (min_dist - dist) * 0.5
                        a["x"] -= nx * overlap
                        a["y"] -= ny * overlap
                        b["x"] += nx * overlap
                        b["y"] += ny * overlap

                        rvx, rvy = b["vx"] - a["vx"], b["vy"] - a["vy"]
                        vel_n = rvx * nx + rvy * ny
                        if vel_n < 0:
                            inv_ma = 1.0 / a["mass"]
                            inv_mb = 1.0 / b["mass"]
                            j_imp = -(1.0 + min(1.08, cfg.bounciness)) * vel_n / (inv_ma + inv_mb)
                            a["vx"] -= j_imp * inv_ma * nx
                            a["vy"] -= j_imp * inv_ma * ny
                            b["vx"] += j_imp * inv_mb * nx
                            b["vy"] += j_imp * inv_mb * ny

                            if cfg.mode != "gauntlet_race" and (a["cooldown"] <= 0 or b["cooldown"] <= 0):
                                base_a = rng.randint(5, 11) * dmg_ramp * (1.8 if b["rage_timer"] > 0 else 1.0)
                                base_b = rng.randint(5, 11) * dmg_ramp * (1.8 if a["rage_timer"] > 0 else 1.0)
                                if cfg.mode == "grow_eat":
                                    base_a *= max(0.6, b["radius"] / max(1.0, a["radius"]))
                                    base_b *= max(0.6, a["radius"] / max(1.0, b["radius"]))
                                if cfg.mode == "blade_duel":
                                    base_a *= 1.35
                                    base_b *= 1.35

                                a["hp"] = max(0.0, a["hp"] - base_a)
                                b["hp"] = max(0.0, b["hp"] - base_b)
                                a["dmg_dealt"] += base_b
                                b["dmg_dealt"] += base_a
                                a["flash"] = 1.0
                                b["flash"] = 1.0
                                a["cooldown"] = 0.14
                                b["cooldown"] = 0.14
                                if cfg.screen_shake:
                                    shake_mag = max(shake_mag, 5.0 * S)
                                if sec - last_hit_sfx > 0.07:
                                    sfx_events.append((sec, "blade" if cfg.mode == "blade_duel" else "hit"))
                                    last_hit_sfx = sec
                                mx, my = (a["x"] + b["x"]) * 0.5, (a["y"] + b["y"]) * 0.5
                                if cfg.shockwaves:
                                    shockwaves.append({"x": mx, "y": my, "r": 8 * S, "max_r": (36 if len(alive_list) > 20 else 98) * S, "life": 0.25, "color": theme["accent"]})
                                if cfg.lightning_arcs and len(alive_list) <= 24:
                                    lightning.append((a["x"], a["y"], b["x"], b["y"], 0.16))
                                if cfg.damage_popups and len(alive_list) <= 24:
                                    popups.append({"x": a["x"], "y": a["y"] - a["radius"], "text": f"-{int(base_a)}", "color": (100, 120, 255), "life": 0.55})
                                    popups.append({"x": b["x"], "y": b["y"] - b["radius"], "text": f"-{int(base_b)}", "color": (100, 120, 255), "life": 0.55})
                                if sec >= caption_until:
                                    set_caption("hit", sec, 1.2, "", (80, 220, 255))
                                if cfg.particles:
                                    spark_n = 4 if len(alive_list) > 20 else 12
                                    for _ in range(spark_n):
                                        ang = rng.uniform(0, math.tau)
                                        spd = rng.uniform(100, 310) * S
                                        particles.append({
                                            "x": mx, "y": my,
                                            "vx": math.cos(ang) * spd, "vy": math.sin(ang) * spd,
                                            "life": 0.35, "color": theme["accent"], "r": 3.5 * S,
                                        })
                                if a["hp"] <= 0 and a["alive"]:
                                    b["kills"] += 1
                                if b["hp"] <= 0 and b["alive"]:
                                    a["kills"] += 1

            if cfg.mode == "blade_duel":
                for attacker in alive_list:
                    bx = attacker["x"] + math.cos(attacker["blade_angle"]) * (attacker["radius"] + 26 * S)
                    by = attacker["y"] + math.sin(attacker["blade_angle"]) * (attacker["radius"] + 26 * S)
                    for target in alive_list:
                        if target is attacker or target["cooldown"] > 0:
                            continue
                        if math.hypot(target["x"] - bx, target["y"] - by) < target["radius"] + 16 * S:
                            bdmg = rng.randint(8, 15) * dmg_ramp * (1.8 if attacker["rage_timer"] > 0 else 1.0)
                            target["hp"] = max(0.0, target["hp"] - bdmg)
                            attacker["dmg_dealt"] += bdmg
                            target["flash"] = 1.0
                            target["cooldown"] = 0.22
                            if target["hp"] <= 0:
                                attacker["kills"] += 1
                            if sec - last_hit_sfx > 0.06:
                                sfx_events.append((sec, "blade"))
                                last_hit_sfx = sec
                            if cfg.lightning_arcs:
                                lightning.append((bx, by, target["x"], target["y"], 0.14))
                            if cfg.damage_popups:
                                popups.append({"x": target["x"], "y": target["y"] - target["radius"], "text": f"SAW -{int(bdmg)}", "color": (60, 80, 255), "life": 0.6})

            if cfg.mode == "meteor_storm":
                meteor_timer -= dt
                if meteor_timer <= 0:
                    meteor_timer = max(0.55, 1.35 - round_num * 0.04)
                    meteors.append({
                        "x": rng.uniform(arena_left + 55 * S, arena_right - 55 * S),
                        "y": rng.uniform(arena_top + 65 * S, arena_bottom - 65 * S),
                        "r": rng.uniform(44, 68) * S,
                        "fuse": 0.9,
                        "max_fuse": 0.9,
                    })
                next_m = []
                for m in meteors:
                    m["fuse"] -= dt
                    if m["fuse"] <= 0:
                        sfx_events.append((sec, "ko"))
                        if cfg.screen_shake:
                            shake_mag = max(shake_mag, 9.0 * S)
                        if cfg.shockwaves:
                            shockwaves.append({"x": m["x"], "y": m["y"], "r": 12 * S, "max_r": m["r"] * 1.45, "life": 0.35, "color": (40, 110, 255)})
                        for f in alive_list:
                            dd = math.hypot(f["x"] - m["x"], f["y"] - m["y"])
                            if dd < m["r"] + f["radius"]:
                                mdmg = (16 + rng.uniform(0, 10)) * dmg_ramp
                                f["hp"] = max(0.0, f["hp"] - mdmg)
                                f["flash"] = 1.0
                                if dd > 1:
                                    f["vx"] += ((f["x"] - m["x"]) / dd) * 260 * S
                                    f["vy"] += ((f["y"] - m["y"]) / dd) * 260 * S
                                if cfg.damage_popups:
                                    popups.append({"x": f["x"], "y": f["y"] - f["radius"], "text": f"BOOM -{int(mdmg)}", "color": (40, 120, 255), "life": 0.65})
                    else:
                        next_m.append(m)
                meteors = next_m

            if cfg.mode == "lightning_arena":
                strike_timer -= dt
                if strike_timer <= 0:
                    strike_timer = max(0.65, 1.45 - round_num * 0.04)
                    strikes.append({
                        "x": rng.uniform(arena_left + 50 * S, arena_right - 50 * S),
                        "y": rng.uniform(arena_top + 65 * S, arena_bottom - 65 * S),
                        "r": 58 * S,
                        "fuse": 0.72,
                        "max_fuse": 0.72,
                    })
                next_s = []
                for st_obj in strikes:
                    st_obj["fuse"] -= dt
                    if st_obj["fuse"] <= 0:
                        sfx_events.append((sec, "blade"))
                        lightning.append((st_obj["x"], arena_top, st_obj["x"], st_obj["y"], 0.28))
                        for f in alive_list:
                            if math.hypot(f["x"] - st_obj["x"], f["y"] - st_obj["y"]) < st_obj["r"] + f["radius"]:
                                ldmg = (14 + rng.uniform(0, 10)) * dmg_ramp
                                f["hp"] = max(0.0, f["hp"] - ldmg)
                                f["flash"] = 1.0
                                if cfg.damage_popups:
                                    popups.append({"x": f["x"], "y": f["y"] - f["radius"], "text": f"ZAP -{int(ldmg)}", "color": (255, 240, 70), "life": 0.6})
                    else:
                        next_s.append(st_obj)
                strikes = next_s

            if cfg.mode == "laser_siege":
                beam_len = max(arena_right - arena_left, arena_bottom - arena_top) * 0.56
                for bi in range(2):
                    ba = laser_angle + bi * math.pi
                    lx2 = arena_cx + math.cos(ba) * beam_len
                    ly2 = arena_cy + math.sin(ba) * beam_len
                    abx, aby = lx2 - arena_cx, ly2 - arena_cy
                    ab_len2 = abx * abx + aby * aby + 1e-6
                    for f in alive_list:
                        if f["cooldown"] > 0:
                            continue
                        t_proj = max(0.0, min(1.0, ((f["x"] - arena_cx) * abx + (f["y"] - arena_cy) * aby) / ab_len2))
                        px, py = arena_cx + t_proj * abx, arena_cy + t_proj * aby
                        if math.hypot(f["x"] - px, f["y"] - py) < f["radius"] + 9 * S:
                            ldmg = (10 + rng.uniform(0, 6)) * dmg_ramp
                            f["hp"] = max(0.0, f["hp"] - ldmg)
                            f["flash"] = 1.0
                            f["cooldown"] = 0.25
                            sfx_events.append((sec, "blade"))
                            if cfg.damage_popups:
                                popups.append({"x": f["x"], "y": f["y"] - f["radius"], "text": f"LASER -{int(ldmg)}", "color": (60, 80, 255), "life": 0.55})

            for f in alive_list:
                if f["hp"] <= 0:
                    f["alive"] = False
                    sfx_events.append((sec, "ko"))
                    if cfg.screen_shake:
                        shake_mag = max(shake_mag, 12.0 * S)
                    if cfg.shockwaves:
                        shockwaves.append({"x": f["x"], "y": f["y"], "r": 20 * S, "max_r": 170 * S, "life": 0.42, "color": f["color"]})
                    if cfg.particles:
                        for _ in range(30):
                            ang = rng.uniform(0, math.tau)
                            spd = rng.uniform(130, 460) * S
                            particles.append({
                                "x": f["x"], "y": f["y"],
                                "vx": math.cos(ang) * spd, "vy": math.sin(ang) * spd,
                                "life": 0.65, "color": f["color"], "r": 5 * S,
                            })
                    if cfg.damage_popups:
                        popups.append({"x": f["x"], "y": f["y"], "text": "K.O.!", "color": (80, 80, 255), "life": 0.9})
                    set_caption("ko", sec, 1.5, f["name"], (80, 120, 255))

        alive_list = [f for f in fighters if f["alive"]]
        if winner is None and grand_champion is None:
            round_timed_out = round_elapsed >= round_budget and sec < cfg.duration - 1.5
            final_sec_end = sec >= cfg.duration - 2.6
            if len(alive_list) == 1:
                winner = alive_list[0]
            elif len(alive_list) == 0:
                winner = max(fighters, key=lambda x: (x["hp"], x["dmg_dealt"]))
                winner["alive"] = True
                winner["hp"] = max(1.0, winner["hp"])
            elif round_timed_out or final_sec_end:
                if cfg.mode == "gauntlet_race":
                    winner = max(alive_list, key=lambda x: x["y"])
                else:
                    winner = max(alive_list, key=lambda x: (x["hp"], x["kills"], x["dmg_dealt"]))

            if winner is not None:
                win_time = sec
                winner["wins"] += 1
                win_streak_map[winner["code"]] = win_streak_map.get(winner["code"], 0) + 1
                sfx_events.append((sec, "win"))
                set_caption("win", sec, 1.8, winner["name"], (110, 255, 130))
                if cfg.confetti:
                    for _ in range(38):
                        confetti_list.append({
                            "x": rng.uniform(arena_left + 30 * S, arena_right - 30 * S),
                            "y": arena_top + rng.uniform(20 * S, 120 * S),
                            "vx": rng.uniform(-110, 110) * S,
                            "vy": rng.uniform(90, 260) * S,
                            "life": 1.4,
                            "color": (rng.randint(80, 255), rng.randint(80, 255), rng.randint(80, 255)),
                        })

        if winner is not None and grand_champion is None and cfg.tournament_loop:
            has_more_challengers = len(challenger_queue) > 0
            can_loop = (cfg.infinity_loop or len(codes) <= per_round) and sec < cfg.duration - 4.2
            if (has_more_challengers or can_loop) and sec < cfg.duration - 2.6:
                if sec - (win_time or sec) >= 1.15:
                    round_num = min(cfg.max_levels, round_num + 1)
                    round_start_sec = sec
                    round_pause_until = sec + 0.9
                    orbs.clear()
                    meteors.clear()
                    strikes.clear()
                    bg_cycle_idx += 1
                    if has_more_challengers:
                        take_n = min(per_round - 1, len(challenger_queue))
                        next_challengers = challenger_queue[:take_n]
                        challenger_queue = challenger_queue[take_n:]
                    else:
                        others = [c for c in codes if c != winner["code"]]
                        rng.shuffle(others)
                        next_challengers = others[:per_round - 1]
                    batch_codes = [winner["code"]] + next_challengers
                    fighters = [
                        spawn_fighter(
                            c,
                            idx,
                            len(batch_codes),
                            wins=win_streak_map.get(c, 0),
                            carry_hp=winner["hp"] if idx == 0 else None,
                        )
                        for idx, c in enumerate(batch_codes)
                    ]
                    winner = None
                    win_time = None
                    # Theme changes every 3 rounds for variety but not every round
                    if cfg.theme_per_round and (round_num % 3 == 0 or round_num == 1):
                        theme_idx = (theme_idx + 1) % len(theme_keys)
                        theme = THEMES[theme_keys[theme_idx]]
                        bg = build_backdrop(theme)
                    sfx_events.append((sec, "go"))
                    alive_list = [f for f in fighters if f["alive"]]
            elif not has_more_challengers and not can_loop:
                grand_champion = winner
        elif winner is not None and not cfg.tournament_loop:
            grand_champion = winner

        if cfg.mode in ("gauntlet_race", "pinball_chaos"):
            for bmp in bumpers:
                cv2.circle(frame, (int(bmp["x"]), int(bmp["y"])), int(bmp["r"]), theme["accent"], -1)
                cv2.circle(frame, (int(bmp["x"]), int(bmp["y"])), int(bmp["r"]), (255, 255, 255), 2)
            for bar in bars:
                x1 = int(bar["cx"] - math.cos(bar["ang"]) * bar["len"])
                y1 = int(bar["cy"] - math.sin(bar["ang"]) * bar["len"])
                x2 = int(bar["cx"] + math.cos(bar["ang"]) * bar["len"])
                y2 = int(bar["cy"] + math.sin(bar["ang"]) * bar["len"])
                cv2.line(frame, (x1, y1), (x2, y2), theme["danger"], max(6, int(10 * S)))
                cv2.line(frame, (x1, y1), (x2, y2), (255, 255, 255), max(2, int(3 * S)))
        elif cfg.mode == "gravity_vortex":
            vr = int((50 + 8 * math.sin(sec * 7.0)) * S)
            cv2.circle(frame, (int(arena_cx), int(arena_cy)), vr + int(34 * S), theme["border"], max(2, int(3 * S)))
            cv2.circle(frame, (int(arena_cx), int(arena_cy)), vr + int(20 * S), theme["accent"], max(2, int(3 * S)))
            cv2.circle(frame, (int(arena_cx), int(arena_cy)), vr, (6, 4, 12), -1)
            cv2.circle(frame, (int(arena_cx), int(arena_cy)), vr, (255, 255, 255), max(2, int(3 * S)))
            cv2.circle(frame, (int(arena_cx), int(arena_cy)), vr + int(6 * S), theme["danger"], max(2, int(4 * S)))
        elif cfg.mode == "meteor_storm":
            for m in meteors:
                prog = 1.0 - max(0.0, min(1.0, m["fuse"] / m["max_fuse"]))
                cv2.circle(frame, (int(m["x"]), int(m["y"])), int(m["r"]), (40, 80, 255), max(2, int(3 * S)))
                cv2.circle(frame, (int(m["x"]), int(m["y"])), int(m["r"] * prog), (30, 150, 255), -1)
                my_fall = int(arena_top + (m["y"] - arena_top) * prog)
                cv2.circle(frame, (int(m["x"]), my_fall), max(8, int(20 * S)), (60, 210, 255), -1)
        elif cfg.mode == "lightning_arena":
            for st_obj in strikes:
                prog = 1.0 - max(0.0, min(1.0, st_obj["fuse"] / st_obj["max_fuse"]))
                cv2.circle(frame, (int(st_obj["x"]), int(st_obj["y"])), int(st_obj["r"]), (255, 240, 80), max(2, int(3 * S)))
                cv2.circle(frame, (int(st_obj["x"]), int(st_obj["y"])), max(4, int(st_obj["r"] * (1.0 - prog))), (255, 255, 180), max(1, int(2 * S)))
        elif cfg.mode == "laser_siege":
            beam_len = max(arena_right - arena_left, arena_bottom - arena_top) * 0.56
            for bi in range(2):
                ba = laser_angle + bi * math.pi
                lx2 = int(arena_cx + math.cos(ba) * beam_len)
                ly2 = int(arena_cy + math.sin(ba) * beam_len)
                cv2.line(frame, (int(arena_cx), int(arena_cy)), (lx2, ly2), (40, 60, 255), max(8, int(14 * S)))
                cv2.line(frame, (int(arena_cx), int(arena_cy)), (lx2, ly2), (255, 255, 255), max(2, int(4 * S)))
            cv2.circle(frame, (int(arena_cx), int(arena_cy)), max(12, int(22 * S)), theme["accent"], -1)
            cv2.circle(frame, (int(arena_cx), int(arena_cy)), max(12, int(22 * S)), (255, 255, 255), 2)
        elif cfg.mode == "gravity_flip":
            _gdx, _gdy, gname = GRAV_DIRS[grav_dir_idx]
            _draw_text(frame, f"GRAVITY: {gname}", int(arena_top + 42 * S), int(20 * S), theme["accent"], 2)

        for orb in orbs:
            ocol = (80, 255, 130) if orb["kind"] == "heal" else (60, 100, 255) if orb["kind"] == "rage" else (255, 230, 80) if orb["kind"] == "speed" else (140, 255, 220)
            cv2.circle(frame, (int(orb["x"]), int(orb["y"])), int(orb["r"] + 4 * S), ocol, 1)
            cv2.circle(frame, (int(orb["x"]), int(orb["y"])), int(orb["r"]), ocol, -1)
            cv2.circle(frame, (int(orb["x"]), int(orb["y"])), int(orb["r"]), (255, 255, 255), 2)

        next_waves = []
        for sw in shockwaves:
            sw["life"] -= dt
            if sw["life"] > 0:
                prog = 1.0 - (sw["life"] / 0.42)
                cur_r = int(sw["r"] + (sw["max_r"] - sw["r"]) * max(0.0, min(1.0, prog)))
                cv2.circle(frame, (int(sw["x"]), int(sw["y"])), cur_r, sw["color"], max(2, int(3 * S)))
                next_waves.append(sw)
        shockwaves = next_waves

        next_bolts = []
        for x1, y1, x2, y2, blife in lightning:
            blife -= dt
            if blife > 0:
                _draw_lightning_bolt(frame, x1, y1, x2, y2, theme["accent"], rng, S)
                next_bolts.append((x1, y1, x2, y2, blife))
        lightning = next_bolts

        for f in alive_list:
            if cfg.trails and len(f["trail"]) > 2:
                for ti, (tx, ty) in enumerate(f["trail"]):
                    tr = max(2, int(f["radius"] * 0.35 * (ti + 1) / len(f["trail"])))
                    cv2.circle(frame, (tx, ty), tr, f["color"], -1)

            x, y = int(f["x"]), int(f["y"])
            if cfg.gloss_3d:
                cv2.ellipse(frame, (x, int(y + f["radius"] * 0.92)), (int(f["radius"] * 0.72), int(f["radius"] * 0.2)), 0, 0, 360, (8, 8, 12), -1)

            diam = int(f["radius"] * 2)
            bgr, alpha = get_sprite(f["code"], diam, f["is_boss"])
            _blend_sprite(frame, bgr, alpha, x, y)

            if f["rage_timer"] > 0:
                cv2.circle(frame, (x, y), int(f["radius"] + 6 * S), (60, 80, 255), max(3, int(4 * S)))
            if f["flash"] > 0.15:
                cv2.circle(frame, (x, y), int(f["radius"]), (255, 255, 255), max(3, int(4 * S)))

            if cfg.mode == "blade_duel":
                bx = int(f["x"] + math.cos(f["blade_angle"]) * (f["radius"] + 24 * S))
                by = int(f["y"] + math.sin(f["blade_angle"]) * (f["radius"] + 24 * S))
                cv2.line(frame, (x, y), (bx, by), (200, 200, 220), max(2, int(3 * S)))
                cv2.circle(frame, (bx, by), int(15 * S), (225, 230, 240), -1)
                cv2.circle(frame, (bx, by), int(15 * S), (70, 80, 255), 2)

            compact = len(alive_list) > 16
            if compact:
                label_txt = f"{f['code']}"
                lbl_size = int(12 * S)
                lbl_y = min(arena_bottom - int(12 * S), y + int(f["radius"] + 10 * S))
            else:
                label_txt = f"{f['name'].upper()} ({f['wins']}W)" if f["wins"] > 0 else f["name"].upper()
                lbl_size = int(19 * S)
                lbl_y = min(arena_bottom - int(22 * S), y + int(f["radius"] + 18 * S))
            _draw_text(frame, label_txt, lbl_y, lbl_size, (255, 255, 255), max(2, int(3 * S if not compact else 2 * S)), cx=x)
            if cfg.mode != "gauntlet_race":
                bw = int(max(28 * S, min(124 * S, f["radius"] * 1.75))) if compact else int(124 * S)
                bh = max(4, int((6 if compact else 10) * S))
                bx0 = max(arena_left + 4, min(arena_right - bw - 4, x - bw // 2))
                by0 = max(arena_top + 4, y - int(f["radius"]) - int((10 if compact else 18) * S))
                cv2.rectangle(frame, (bx0, by0), (bx0 + bw, by0 + bh), (40, 42, 54), -1)
                frac = max(0.0, min(1.0, f["hp"] / f["max_hp"]))
                bcol = (70, 230, 110) if frac > 0.45 else (50, 175, 255) if frac > 0.22 else (60, 65, 255)
                cv2.rectangle(frame, (bx0, by0), (bx0 + int(bw * frac), by0 + bh), bcol, -1)

        next_particles = []
        for p in particles:
            p["x"] += p["vx"] * dt
            p["y"] += p["vy"] * dt
            p["life"] -= dt
            if p["life"] > 0:
                cv2.circle(frame, (int(p["x"]), int(p["y"])), max(2, int(p["r"])), p["color"], -1)
                next_particles.append(p)
        particles = next_particles

        next_conf = []
        for cf in confetti_list:
            cf["x"] += cf["vx"] * dt
            cf["y"] += cf["vy"] * dt
            cf["life"] -= dt
            if cf["life"] > 0:
                cv2.rectangle(frame, (int(cf["x"]), int(cf["y"])), (int(cf["x"] + 8 * S), int(cf["y"] + 8 * S)), cf["color"], -1)
                next_conf.append(cf)
        confetti_list = next_conf

        next_popups = []
        for pop in popups:
            pop["y"] -= 55 * S * dt
            pop["life"] -= dt
            if pop["life"] > 0:
                _draw_text(frame, pop["text"], int(pop["y"]), int(22 * S), pop["color"], 3, cx=int(pop["x"]))
                next_popups.append(pop)
        popups = next_popups

        if cfg.screen_shake and shake_mag > 0.5:
            sx = int(rng.uniform(-shake_mag, shake_mag))
            sy = int(rng.uniform(-shake_mag, shake_mag))
            M = np.float32([[1, 0, sx], [0, 1, sy]])
            frame = cv2.warpAffine(frame, M, (W, H), borderMode=cv2.BORDER_REPLICATE)
            shake_mag *= 0.78

        if sec < 1.5:
            txt = "3... 2... 1..." if sec < 1.1 else "ROUND 1 FIGHT!"
            _draw_text(frame, txt, int(202 * S), int(36 * S), (80, 230, 255), max(2, int(4 * S)))
        elif grand_champion is not None:
            _draw_text(frame, f"CHAMPION: {grand_champion['name'].upper()}!", int(202 * S), int(38 * S), (110, 255, 130), max(2, int(4 * S)))
        elif winner is not None:
            _draw_text(frame, f"{winner['name'].upper()} -> NEXT ROUND!", int(202 * S), int(32 * S), (110, 255, 130), max(2, int(4 * S)))
        elif sec < round_pause_until:
            _draw_text(frame, f"ROUND {round_num}  |  FIGHT!", int(202 * S), int(34 * S), (80, 230, 255), max(2, int(4 * S)))
        elif sudden_death and cfg.mode != "gauntlet_race":
            lvl_tag = f"LVL {round_num} " if cfg.levels_enabled else ""
            _draw_text(frame, f"{lvl_tag}R{round_num} SUDDEN DEATH! | {int(sec):02d}s", int(202 * S), int(26 * S), (80, 95, 255), max(2, int(3 * S)))
        else:
            lvl_tag = f"LVL {round_num} | " if cfg.levels_enabled else ""
            # Add level indicator with visual flair
            level_indicator = ""
            if cfg.levels_enabled:
                level_bars = min(10, max(1, math.ceil(round_num / max(1, cfg.max_levels) * 10)))
                level_indicator = "█" * level_bars + "░" * (10 - level_bars)
                left_info = f"{level_indicator} {int(sec):02d}s"
            else:
                left_info = f"ALIVE:{len(alive_list)}"
            _draw_text(frame, f"{lvl_tag}R{round_num} | {left_info}", int(202 * S), int(26 * S), (255, 255, 255), max(2, int(3 * S)))

        if cfg.auto_captions and cfg.caption_style != "off" and caption_text and sec <= caption_until:
            cap_y = int(242 * S)
            cv2.rectangle(frame, (arena_left + int(20 * S), cap_y - int(22 * S)), (arena_right - int(20 * S), cap_y + int(22 * S)), (12, 14, 24), -1)
            cv2.rectangle(frame, (arena_left + int(20 * S), cap_y - int(22 * S)), (arena_right - int(20 * S), cap_y + int(22 * S)), caption_color, max(1, int(2 * S)))
            _draw_text(frame, caption_text[:44], cap_y, max(12, int(20 * S)), caption_color, max(2, int(3 * S)))

        if cfg.streamer_cam:
            active_em = streamer_emotion if sec <= streamer_emotion_until else "fun"
            _draw_streamer_cam(frame, sec, active_em, sec <= streamer_speaking_until, theme, arena_left, arena_right, arena_bottom, S)
        if cfg.cta_overlay:
            _draw_cta_hook(frame, sec, theme, arena_left, arena_bottom, S)

        frame = _apply_animation_fx(
            frame,
            cfg,
            sec,
            theme,
            arena_left,
            arena_top,
            arena_right,
            arena_bottom,
            S,
        )
        writer.write(frame)
        if progress_cb and (frame_no % 10 == 0 or frame_no == total_frames - 1):
            progress_cb(frame_no + 1, total_frames, "rendering")

    writer.release()
    if progress_cb:
        progress_cb(total_frames, total_frames, "audio")

    wav_path = output_path.with_suffix(".wav")
    _synthesize_audio(wav_path, cfg.duration, cfg, sfx_events, voice_events=voice_events)

    if progress_cb:
        progress_cb(total_frames, total_frames, "encoding")

    preset_map = {
        "ultra_fast": ("ultrafast", "4500k", "0"),
        "balanced": ("veryfast", "7000k", "0"),
        "high_quality": ("fast", "10000k", "0"),
        "ultra_quality": ("medium", "14000k", "0"),
        "studio_master": ("medium", "16000k", "0"),
        "cinematic_master": ("slow", "20000k", "0"),
    }
    bitrate_mbps_map = {
        "ultra_fast": 4.5,
        "balanced": 7.0,
        "high_quality": 10.0,
        "ultra_quality": 14.0,
        "studio_master": 16.0,
        "cinematic_master": 20.0,
    }
    ff_preset, ff_bitrate, ff_threads = preset_map.get(cfg.export_quality, ("ultrafast", "4500k", "0"))
    target_mbps = bitrate_mbps_map.get(cfg.export_quality, 4.5)
    ff_bufsize = f"{int(target_mbps * 2000)}k"
    out_fmt = (cfg.export_format or "mp4").lower().lstrip(".")
    if out_fmt not in ("mp4", "webm", "mov", "mkv"):
        out_fmt = "mp4"
    fmt_mime_map = {
        "mp4": "video/mp4",
        "webm": "video/webm",
        "mov": "video/quicktime",
        "mkv": "video/x-matroska",
    }
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    cmd = [ffmpeg, "-y", "-i", str(temp_mp4), "-i", str(wav_path)]
    vf_parts = []
    if (W, H) != (OUT_W, OUT_H):
        scale_flag = "fast_bilinear" if cfg.export_quality == "ultra_fast" else "lanczos"
        vf_parts.append(f"scale={OUT_W}:{OUT_H}:flags={scale_flag}")
    if vf_parts:
        cmd += ["-vf", ",".join(vf_parts)]
    cmd += [
        "-r", str(OUT_FPS),
        "-t", f"{cfg.duration:.3f}",
        "-map", "0:v:0", "-map", "1:a:0",
    ]
    if out_fmt == "webm":
        webm_cpu = "6" if cfg.export_quality == "ultra_fast" else "4" if cfg.export_quality == "balanced" else "2"
        cmd += [
            "-c:v", "libvpx-vp9", "-deadline", "realtime" if cfg.export_quality == "ultra_fast" else "good",
            "-cpu-used", webm_cpu, "-row-mt", "1",
            "-b:v", ff_bitrate, "-minrate", ff_bitrate, "-maxrate", ff_bitrate, "-bufsize", ff_bufsize,
            "-threads", ff_threads, "-pix_fmt", "yuv420p",
            "-af", "apad",
            "-c:a", "libopus", "-b:a", "192k", str(output_path),
        ]
    else:
        cmd += [
            "-c:v", "libx264", "-preset", ff_preset,
            "-b:v", ff_bitrate, "-minrate", ff_bitrate, "-maxrate", ff_bitrate, "-bufsize", ff_bufsize,
            "-x264-params", "nal-hrd=cbr:force-cfr=1",
            "-threads", ff_threads, "-pix_fmt", "yuv420p",
            "-af", "apad",
            "-c:a", "aac", "-b:a", "256k",
        ]
        if out_fmt in ("mp4", "mov"):
            cmd += ["-movflags", "+faststart"]
        cmd += [str(output_path)]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0 and out_fmt == "webm":
        # Fallback to libvpx (VP8) + libvorbis if libvpx-vp9 is unavailable in this ffmpeg build
        fallback_cmd = [ffmpeg, "-y", "-i", str(temp_mp4), "-i", str(wav_path)]
        if vf_parts:
            fallback_cmd += ["-vf", ",".join(vf_parts)]
        fallback_cmd += [
            "-r", str(OUT_FPS), "-t", f"{cfg.duration:.3f}",
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "libvpx", "-b:v", ff_bitrate, "-deadline", "realtime", "-cpu-used", "5",
            "-pix_fmt", "yuv420p", "-af", "apad",
            "-c:a", "libvorbis", "-b:a", "192k", str(output_path),
        ]
        res = subprocess.run(fallback_cmd, capture_output=True, text=True)
    temp_mp4.unlink(missing_ok=True)
    wav_path.unlink(missing_ok=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg encode failed: {res.stderr[-600:]}")

    verified_dur = _probe_duration_seconds(ffmpeg, output_path)
    if verified_dur is None or verified_dur < cfg.duration - 0.5:
        raise RuntimeError(
            f"Export verification failed: expected {cfg.duration:.1f}s, got {verified_dur if verified_dur is not None else 'unreadable'}s"
        )

    size_bytes = output_path.stat().st_size
    actual_mbps = round((size_bytes * 8) / max(1.0, verified_dur) / 1_000_000, 2)
    champ = grand_champion or winner
    return {
        "output": str(output_path),
        "filename": output_path.name,
        "format": out_fmt,
        "mime_type": fmt_mime_map[out_fmt],
        "size_bytes": size_bytes,
        "winner": champ["name"] if champ else "Draw",
        "rounds": round_num,
        "duration": cfg.duration,
        "verified_duration": round(verified_dur, 2),
        "resolution": f"{OUT_W}x{OUT_H}",
        "fps": OUT_FPS,
        "frames": total_frames,
        "background_style": bg_style,
        "mode": cfg.mode,
        "target_mbps": target_mbps,
        "actual_mbps": actual_mbps,
    }
