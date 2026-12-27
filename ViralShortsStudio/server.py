from __future__ import annotations

import os
import re
import sys
import threading
import time
import uuid
from pathlib import Path
from typing import Any

import uvicorn
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

STUDIO_DIR = Path(__file__).resolve().parent
if str(STUDIO_DIR) not in sys.path:
    sys.path.insert(0, str(STUDIO_DIR))

from countries import COUNTRIES, ensure_flag_file
from engine import AUDIO_STYLE_ALIASES, AUDIO_STYLES, BACKGROUNDS, MODE_ALIASES, MODES, THEMES, RenderConfig, render_short

WORKSPACE_ROOT = STUDIO_DIR.parent
OUTPUTS_DIR = WORKSPACE_ROOT / "outputs"
STATIC_DIR = STUDIO_DIR / "static"
OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
STATIC_DIR.mkdir(parents=True, exist_ok=True)

FLAGS_DIR = WORKSPACE_ROOT / "CountryFlagsBattleShorts" / "assets" / "flags"
app = FastAPI(title="Viral Shorts Studio", version="3.2.0")


@app.middleware("http")
async def no_cache_static(request, call_next):
    response = await call_next(request)
    p = request.url.path
    if p in ("/", "/index.html") or p.startswith("/static/") or p.startswith("/ViralShortsStudio/static/"):
        response.headers["Cache-Control"] = "no-store, must-revalidate"
    return response


PUBLIC_FLAGS_DIR = WORKSPACE_ROOT / "public" / "assets" / "flags"
app.mount("/static", StaticFiles(directory=str(STATIC_DIR)), name="static")
app.mount("/ViralShortsStudio/static", StaticFiles(directory=str(STATIC_DIR)), name="studio_static")
if PUBLIC_FLAGS_DIR.is_dir():
    app.mount("/assets/flags", StaticFiles(directory=str(PUBLIC_FLAGS_DIR)), name="public_flags_static")
if FLAGS_DIR.is_dir():
    app.mount("/CountryFlagsBattleShorts/assets/flags", StaticFiles(directory=str(FLAGS_DIR)), name="flags_static")

JOBS: dict[str, dict[str, Any]] = {}
CANCEL_EVENTS: dict[str, threading.Event] = {}
JOBS_LOCK = threading.Lock()

PRESETS = [
    {
        "id": "all_103_infinity",
        "label": "All 103 Flags ∞ Loop",
        "mode": "arena_battle",
        "countries": list(COUNTRIES.keys()),
        "title": "103 FLAGS TOURNAMENT",
        "subtitle": "WIN = NEXT ROUND!",
        "theme": "cyber_neon",
        "audio_style": "mega_bass",
        "bpm": 152,
        "ball_size": 165,
        "tournament_loop": True,
        "infinity_loop": True,
        "fighters_per_round": 4,
        "bass_boost": 1.6,
    },
    {
        "id": "all_103_at_once",
        "label": "All 103 At Once",
        "mode": "arena_battle",
        "countries": list(COUNTRIES.keys()),
        "title": "103 FLAGS ROYALE!",
        "subtitle": "ALL 103 FIGHT AT ONCE!",
        "theme": "ultraviolet_x",
        "audio_style": "mega_bass",
        "bpm": 158,
        "ball_size": 135,
        "tournament_loop": False,
        "infinity_loop": True,
        "fighters_per_round": 4,
        "bass_boost": 1.8,
    },
    {
        "id": "countries_24_battle",
        "label": "24 Countries Battle",
        "mode": "arena_battle",
        "countries": list(COUNTRIES.keys())[:24],
        "title": "24 COUNTRIES BATTLE",
        "subtitle": "LAST FLAG STANDING WINS!",
        "theme": "electric_cobalt",
        "audio_style": "phonk",
        "bpm": 154,
        "ball_size": 145,
        "tournament_loop": False,
        "infinity_loop": True,
        "fighters_per_round": 4,
        "bass_boost": 1.5,
    },
    {
        "id": "india_vs_world",
        "label": "India vs World",
        "mode": "arena_battle",
        "countries": ["IN", "US", "JP", "BR", "GB", "FR", "DE", "PK"],
        "title": "INDIA VS WORLD",
        "subtitle": "WIN = NEXT ROUND!",
        "theme": "synthwave_sunset",
        "audio_style": "phonk",
        "bpm": 150,
        "ball_size": 165,
        "tournament_loop": True,
        "infinity_loop": True,
        "fighters_per_round": 4,
        "bass_boost": 1.4,
    },
    {
        "id": "blade_clash",
        "label": "Spinning Blades",
        "mode": "blade_duel",
        "countries": ["US", "RU", "CN", "IN", "JP", "KR", "BR", "DE"],
        "title": "BLADE DUEL ARENA",
        "subtitle": "WINNER ADVANCES!",
        "theme": "crimson_fury",
        "audio_style": "mega_bass",
        "bpm": 162,
        "ball_size": 165,
        "tournament_loop": True,
        "infinity_loop": True,
        "fighters_per_round": 4,
        "bass_boost": 1.8,
    },
    {
        "id": "lava_ring",
        "label": "Lava Ring Survival",
        "mode": "shrinking_ring",
        "countries": ["FR", "DE", "GB", "IT", "ES", "PT", "NL", "SE"],
        "title": "EURO LAVA SURVIVAL",
        "subtitle": "STAY IN THE CIRCLE!",
        "theme": "solar_flare",
        "audio_style": "epic_bass",
        "bpm": 135,
        "ball_size": 165,
        "tournament_loop": True,
        "infinity_loop": True,
        "fighters_per_round": 4,
        "bass_boost": 1.5,
    },
    {
        "id": "gauntlet_escape",
        "label": "Maze Escape Race",
        "mode": "gauntlet_race",
        "countries": ["JP", "KR", "IN", "BR", "CA"],
        "title": "ESCAPE THE GAUNTLET",
        "subtitle": "FIRST TO PORTAL WINS!",
        "theme": "matrix_grid",
        "audio_style": "arcade",
        "bpm": 148,
        "ball_size": 165,
        "tournament_loop": True,
        "infinity_loop": True,
        "fighters_per_round": 5,
        "bass_boost": 1.3,
    },
    {
        "id": "titan_boss",
        "label": "Titan Boss Raid",
        "mode": "boss_raid",
        "countries": ["US", "IN", "PK", "BD", "NP", "LK", "CN", "RU"],
        "title": "GIANT BOSS RAID",
        "subtitle": "CHALLENGERS VS TITAN!",
        "theme": "gold_championship",
        "audio_style": "epic_bass",
        "bpm": 136,
        "ball_size": 165,
        "tournament_loop": True,
        "infinity_loop": True,
        "fighters_per_round": 5,
        "bass_boost": 1.7,
    },
    {
        "id": "grow_snowball",
        "label": "Grow & Eat Chaos",
        "mode": "grow_eat",
        "countries": ["BR", "AR", "MX", "PT", "ES", "IT", "AU", "NZ"],
        "title": "EAT TO GROW HUGE!",
        "subtitle": "BIGGEST FLAG CRUSHES ALL",
        "theme": "cosmic_void",
        "audio_style": "hyper_trap",
        "bpm": 156,
        "ball_size": 165,
        "tournament_loop": True,
        "infinity_loop": True,
        "fighters_per_round": 4,
        "bass_boost": 1.5,
    },
    {
        "id": "pinball_bumpers",
        "label": "Pinball Chaos",
        "mode": "pinball_chaos",
        "countries": list(COUNTRIES.keys())[:16],
        "title": "PINBALL FLAG CHAOS",
        "subtitle": "HYPER BUMPER BOUNCE!",
        "theme": "candy_pop",
        "audio_style": "arcade",
        "bpm": 160,
        "ball_size": 150,
        "tournament_loop": False,
        "infinity_loop": True,
        "fighters_per_round": 4,
        "bass_boost": 1.5,
    },
    {
        "id": "black_hole",
        "label": "Black Hole Vortex",
        "mode": "gravity_vortex",
        "countries": list(COUNTRIES.keys())[:24],
        "title": "BLACK HOLE SURVIVAL",
        "subtitle": "ESCAPE THE VORTEX CORE!",
        "theme": "shadow_eclipse",
        "audio_style": "mega_bass",
        "bpm": 146,
        "ball_size": 145,
        "tournament_loop": False,
        "infinity_loop": True,
        "fighters_per_round": 4,
        "bass_boost": 1.7,
    },
    {
        "id": "meteor_chaos",
        "label": "Meteor Storm",
        "mode": "meteor_storm",
        "countries": list(COUNTRIES.keys()),
        "title": "METEOR STORM ROYALE",
        "subtitle": "DODGE THE FIREBALLS!",
        "theme": "volcano_core",
        "background_style": "lava_fissures",
        "audio_style": "mega_bass",
        "bpm": 156,
        "ball_size": 160,
        "tournament_loop": True,
        "infinity_loop": True,
        "fighters_per_round": 4,
        "bass_boost": 1.8,
    },
    {
        "id": "gravity_flip_chaos",
        "label": "Gravity Flip",
        "mode": "gravity_flip",
        "countries": ["IN", "US", "JP", "KR", "BR", "FR", "DE", "GB"],
        "title": "GRAVITY FLIP ARENA",
        "subtitle": "WORLD KEEPS SPINNING!",
        "theme": "neon_tokyo",
        "background_style": "hypno_spiral",
        "audio_style": "hyper_trap",
        "bpm": 152,
        "ball_size": 160,
        "tournament_loop": True,
        "infinity_loop": True,
        "fighters_per_round": 4,
        "bass_boost": 1.6,
    },
    {
        "id": "lightning_strike",
        "label": "Lightning Arena",
        "mode": "lightning_arena",
        "countries": list(COUNTRIES.keys())[:16],
        "title": "LIGHTNING STRIKE!",
        "subtitle": "SURVIVE THE STORM!",
        "theme": "electric_cobalt",
        "background_style": "warp_tunnel",
        "audio_style": "epic_bass",
        "bpm": 148,
        "ball_size": 155,
        "tournament_loop": True,
        "infinity_loop": True,
        "fighters_per_round": 4,
        "bass_boost": 1.7,
    },
    {
        "id": "laser_turret",
        "label": "Laser Siege",
        "mode": "laser_siege",
        "countries": ["US", "CN", "RU", "IN", "JP", "DE", "FR", "BR"],
        "title": "LASER TURRET SIEGE",
        "subtitle": "DON'T TOUCH THE BEAM!",
        "theme": "crimson_fury",
        "background_style": "radar_pulse",
        "audio_style": "phonk",
        "bpm": 160,
        "ball_size": 155,
        "tournament_loop": True,
        "infinity_loop": True,
        "fighters_per_round": 4,
        "bass_boost": 1.8,
    },
]


class RenderRequest(BaseModel):
    mode: str = "arena_battle"
    countries: list[str] = Field(default_factory=lambda: ["IN", "US", "JP", "BR"], min_length=2, max_length=150)
    title: str = "COUNTRY FLAGS BATTLE"
    subtitle: str = "WIN = NEXT ROUND!"
    theme: str = "cyber_neon"
    background_style: str = "auto_cycle"
    duration: int = Field(default=45, ge=15, le=300)
    fps: int = Field(default=30)
    width: int = Field(default=720)
    height: int = Field(default=1280)
    ball_size: int = Field(default=165, ge=80, le=240)
    gravity: float = Field(default=420.0, ge=0.0, le=1000.0)
    speed_mult: float = Field(default=1.0, ge=0.4, le=2.5)
    bounciness: float = Field(default=0.96, ge=0.5, le=1.15)
    start_hp: int = Field(default=100, ge=40, le=500)
    damage_mult: float = Field(default=1.0, ge=0.4, le=3.5)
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
    max_levels: int = Field(default=50, ge=7, le=50)
    level_boost: float = Field(default=1.0, ge=0.5, le=2.0)
    theme_per_round: bool = True
    fighters_per_round: int = Field(default=4, ge=2, le=8)
    winner_heal_mode: str = "full"
    export_quality: str = "ultra_fast"
    export_format: str = "mp4"
    audio_style: str = "mega_bass"
    bpm: int = Field(default=150, ge=90, le=190)
    bass_boost: float = Field(default=1.5, ge=0.3, le=2.6)
    music_vol: float = Field(default=0.75, ge=0.0, le=1.5)
    sfx_vol: float = Field(default=0.85, ge=0.0, le=1.5)
    sfx_enabled: bool = True
    seed: int = 2026
    filename: str = ""


SUPPORTED_VIDEO_FORMATS: dict[str, str] = {
    "mp4": "video/mp4",
    "webm": "video/webm",
    "mov": "video/quicktime",
    "mkv": "video/x-matroska",
}


def _normalize_format(raw: str) -> str:
    fmt = (raw or "mp4").strip().lower().lstrip(".")
    if fmt == "auto":
        return "mp4"
    return fmt if fmt in SUPPORTED_VIDEO_FORMATS else "mp4"


def _safe_filename(raw: str, mode: str, export_format: str = "mp4") -> str:
    fmt = _normalize_format(export_format)
    base = raw.strip()
    for ext in (".mp4", ".webm", ".mov", ".mkv"):
        if base.lower().endswith(ext):
            base = base[: -len(ext)]
            break
    cleaned = re.sub(r"[^A-Za-z0-9_\-]+", "_", base).strip("_")
    if not cleaned:
        cleaned = f"{mode}_{int(time.time())}"
    return f"{cleaned}.{fmt}"


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/")
@app.get("/index.html")
def index() -> FileResponse:
    root_index = WORKSPACE_ROOT / "index.html"
    if root_index.is_file():
        return FileResponse(root_index)
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/2index")
@app.get("/2index.html")
def longform_index() -> FileResponse:
    pub_two = WORKSPACE_ROOT / "public" / "2index.html"
    if pub_two.is_file():
        return FileResponse(pub_two)
    return FileResponse(STATIC_DIR / "2index.html")


@app.get("/longform.css")
def longform_css() -> FileResponse:
    pub_css = WORKSPACE_ROOT / "public" / "longform.css"
    if pub_css.is_file():
        return FileResponse(pub_css, media_type="text/css")
    return FileResponse(STATIC_DIR / "longform.css", media_type="text/css")


@app.get("/mp4-engine.js")
def mp4_engine_js() -> FileResponse:
    pub_js = WORKSPACE_ROOT / "public" / "mp4-engine.js"
    if pub_js.is_file():
        return FileResponse(pub_js, media_type="application/javascript")
    return FileResponse(STATIC_DIR / "mp4-engine.js", media_type="application/javascript")


@app.get("/longform.js")
def longform_js() -> FileResponse:
    pub_js = WORKSPACE_ROOT / "public" / "longform.js"
    if pub_js.is_file():
        return FileResponse(pub_js, media_type="application/javascript")
    return FileResponse(STATIC_DIR / "longform.js", media_type="application/javascript")


@app.get("/api/meta")
def get_meta() -> dict[str, Any]:
    clean_presets = []
    for p in PRESETS:
        valid_c = [c for c in p["countries"] if c in COUNTRIES]
        if len(valid_c) >= 2:
            clean_presets.append({**p, "countries": valid_c})
    return {
        "modes": [{"id": k, "name": v} for k, v in MODES.items()],
        "backgrounds": [{"id": k, "name": v} for k, v in BACKGROUNDS.items()],
        "themes": [{"id": k, "name": v["name"], "hex": v["hex"]} for k, v in THEMES.items()],
        "audio_styles": [
            {"id": k, "name": v, "family": AUDIO_STYLE_ALIASES.get(k, k)}
            for k, v in AUDIO_STYLES.items()
        ],
        "countries": [{"code": k, **v} for k, v in COUNTRIES.items()],
        "presets": clean_presets,
        "export_formats": list(SUPPORTED_VIDEO_FORMATS.keys()),
    }


@app.get("/api/flags/{code}.png")
def get_flag_png(code: str) -> FileResponse:
    clean = re.sub(r"[^A-Za-z]", "", code).upper()
    if clean not in COUNTRIES:
        raise HTTPException(status_code=404, detail="Unknown country code")
    path = ensure_flag_file(clean)
    return FileResponse(path, media_type="image/png", headers={"Cache-Control": "public, max-age=86400"})


@app.post("/api/render")
def start_render(req: RenderRequest) -> dict[str, str]:
    if req.mode not in MODES:
        raise HTTPException(status_code=400, detail="Invalid mode")
    if req.theme not in THEMES:
        raise HTTPException(status_code=400, detail="Invalid theme")
    if req.audio_style not in AUDIO_STYLES:
        raise HTTPException(status_code=400, detail="Invalid audio style")
    if req.fps not in (30, 60, 90, 120, 144, 240):
        raise HTTPException(status_code=400, detail="FPS must be 30, 60, 90, 120, 144, or 240")
    allowed_res = {
        (720, 1280),
        (1080, 1920),
        (1440, 2560),
        (2160, 3840),
        (4320, 7680),
        (8640, 15360),
    }
    if (req.width, req.height) not in allowed_res:
        raise HTTPException(status_code=400, detail="Unsupported resolution")

    codes = [c.upper() for c in req.countries if c.upper() in COUNTRIES]
    if len(codes) < 2:
        raise HTTPException(status_code=400, detail="Select at least 2 valid countries")

    export_fmt = _normalize_format(req.export_format)
    fname = _safe_filename(req.filename, req.mode, export_fmt)
    out_path = OUTPUTS_DIR / fname
    job_id = uuid.uuid4().hex[:12]

    cfg = RenderConfig(
        mode=MODE_ALIASES.get(req.mode, req.mode),
        countries=codes,
        title=req.title or "VIRAL SHORTS BATTLE",
        subtitle=req.subtitle or "WIN = NEXT ROUND!",
        theme=req.theme,
        background_style=req.background_style if req.background_style in BACKGROUNDS else "auto_cycle",
        duration=req.duration,
        fps=req.fps,
        width=req.width,
        height=req.height,
        ball_size=req.ball_size,
        gravity=req.gravity,
        speed_mult=req.speed_mult,
        bounciness=req.bounciness,
        start_hp=req.start_hp,
        damage_mult=req.damage_mult,
        shrinking_zone=req.shrinking_zone,
        powerups=req.powerups,
        cartoon_eyes=req.cartoon_eyes,
        trails=req.trails,
        particles=req.particles,
        screen_shake=req.screen_shake,
        damage_popups=req.damage_popups,
        shockwaves=req.shockwaves,
        bass_pulse=req.bass_pulse,
        confetti=req.confetti,
        chromatic_burst=req.chromatic_burst,
        bloom_glow=req.bloom_glow,
        scanlines=req.scanlines,
        film_grain=req.film_grain,
        speed_lines=req.speed_lines,
        impact_zoom=req.impact_zoom,
        hologram_sweep=req.hologram_sweep,
        cinematic_letterbox=req.cinematic_letterbox,
        magnetic_pulse=req.magnetic_pulse,
        color_flash=req.color_flash,
        trail_echo=req.trail_echo,
        neon_ripple=req.neon_ripple,
        gloss_3d=req.gloss_3d,
        ambient_fx=req.ambient_fx,
        lightning_arcs=req.lightning_arcs,
        vignette_glow=req.vignette_glow,
        auto_captions=req.auto_captions,
        caption_style=req.caption_style,
        streamer_cam=req.streamer_cam,
        streamer_voice=req.streamer_voice,
        cta_overlay=req.cta_overlay,
        motion_style=req.motion_style,
        tournament_loop=req.tournament_loop,
        infinity_loop=req.infinity_loop,
        levels_enabled=req.levels_enabled,
        max_levels=req.max_levels,
        level_boost=req.level_boost,
        theme_per_round=req.theme_per_round,
        fighters_per_round=req.fighters_per_round,
        winner_heal_mode=req.winner_heal_mode,
        export_quality=req.export_quality,
        export_format=export_fmt,
        audio_style=req.audio_style,
        bpm=req.bpm,
        bass_boost=req.bass_boost,
        music_vol=req.music_vol,
        sfx_vol=req.sfx_vol,
        sfx_enabled=req.sfx_enabled,
        seed=req.seed,
    )

    cancel_ev = threading.Event()
    with JOBS_LOCK:
        CANCEL_EVENTS[job_id] = cancel_ev
        JOBS[job_id] = {
            "job_id": job_id,
            "status": "queued",
            "stage": "initializing",
            "frame": 0,
            "total": req.duration * req.fps,
            "percent": 0,
            "filename": fname,
            "result": None,
            "error": None,
        }

    def run_job() -> None:
        def on_progress(frame: int, total: int, stage: str) -> None:
            pct = int(round((frame / max(1, total)) * (85 if stage == "rendering" else 92 if stage == "audio" else 98)))
            with JOBS_LOCK:
                JOBS[job_id].update({
                    "status": "running",
                    "stage": stage,
                    "frame": frame,
                    "total": total,
                    "percent": min(99, pct),
                })

        try:
            res = render_short(cfg, out_path, progress_cb=on_progress, cancel_event=cancel_ev)
            with JOBS_LOCK:
                JOBS[job_id].update({
                    "status": "done",
                    "stage": "complete",
                    "percent": 100,
                    "result": res,
                })
        except Exception as exc:
            with JOBS_LOCK:
                status_val = "cancelled" if cancel_ev.is_set() else "error"
                JOBS[job_id].update({
                    "status": status_val,
                    "stage": status_val,
                    "error": str(exc),
                })
        finally:
            with JOBS_LOCK:
                CANCEL_EVENTS.pop(job_id, None)

    threading.Thread(target=run_job, daemon=True).start()
    return {"job_id": job_id, "filename": fname}


@app.post("/api/render/{job_id}/cancel")
def cancel_render(job_id: str) -> dict[str, str]:
    with JOBS_LOCK:
        ev = CANCEL_EVENTS.get(job_id)
        if not ev:
            raise HTTPException(status_code=404, detail="Active job not found")
        ev.set()
    return {"job_id": job_id, "status": "cancelling"}


@app.get("/api/render/{job_id}")
def get_render_status(job_id: str) -> JSONResponse:
    with JOBS_LOCK:
        job = JOBS.get(job_id)
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
        return JSONResponse(dict(job))


@app.get("/api/videos")
def list_videos() -> dict[str, Any]:
    allowed_exts = {f".{ext}" for ext in SUPPORTED_VIDEO_FORMATS}
    items = []
    files = [p for p in OUTPUTS_DIR.iterdir() if p.is_file() and p.suffix.lower() in allowed_exts]
    for p in sorted(files, key=lambda f: f.stat().st_mtime, reverse=True):
        st = p.stat()
        ext = p.suffix.lower().lstrip(".")
        items.append({
            "filename": p.name,
            "format": ext,
            "mime_type": SUPPORTED_VIDEO_FORMATS.get(ext, "video/mp4"),
            "size_bytes": st.st_size,
            "modified": int(st.st_mtime),
            "url": f"/outputs/{p.name}",
        })
    return {"videos": items, "outputs_dir": str(OUTPUTS_DIR)}


@app.get("/outputs/{filename}")
def serve_video(filename: str, download: int = Query(default=0)) -> FileResponse:
    clean = Path(filename).name
    target = OUTPUTS_DIR / clean
    ext = target.suffix.lower().lstrip(".")
    if not target.is_file() or ext not in SUPPORTED_VIDEO_FORMATS:
        raise HTTPException(status_code=404, detail="Video not found")
    headers = {"X-Content-Type-Options": "nosniff"}
    if download:
        headers["Content-Disposition"] = f'attachment; filename="{clean}"'
    return FileResponse(target, media_type=SUPPORTED_VIDEO_FORMATS[ext], headers=headers)


@app.delete("/api/videos/{filename}")
def delete_video(filename: str) -> dict[str, str]:
    clean = Path(filename).name
    target = OUTPUTS_DIR / clean
    ext = target.suffix.lower().lstrip(".")
    if not target.is_file() or ext not in SUPPORTED_VIDEO_FORMATS:
        raise HTTPException(status_code=404, detail="Video not found")
    target.unlink()
    return {"deleted": clean}


if __name__ == "__main__":
    host = os.environ.get("HOST", "127.0.0.1")
    port = int(os.environ.get("PORT", "3043"))
    uvicorn.run(app, host=host, port=port, log_level="info")
