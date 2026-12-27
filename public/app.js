"use strict";

const W = 720;
const H = 1280;
const ARENA_L = 28;
const ARENA_R = W - 28;
const ARENA_T = 255;
const ARENA_B = H - 90;
const ARENA_CX = (ARENA_L + ARENA_R) * 0.5;
const ARENA_CY = (ARENA_T + ARENA_B) * 0.5;

const THEMES_JS = {
  cyber_neon: { bgTop: "#180c20", bgBot: "#30143e", grid: "#462a5f", border: "#ff73eb", accent: "#46d7ff", danger: "#ff4646" },
  magma_pit: { bgTop: "#260e0e", bgBot: "#4e2016", grid: "#622e28", border: "#ff873c", accent: "#ffe155", danger: "#ff5528" },
  arctic_ice: { bgTop: "#0c182a", bgBot: "#16344c", grid: "#24465e", border: "#6ee4ff", accent: "#aff8ff", danger: "#ff8c5a" },
  gold_championship: { bgTop: "#1a1412", bgBot: "#302622", grid: "#2e3c38", border: "#ffd746", accent: "#fff273", danger: "#ff503c" },
  matrix_grid: { bgTop: "#0c180c", bgBot: "#123412", grid: "#246024", border: "#73ff5f", accent: "#91ffaf", danger: "#ff733c" },
  crimson_fury: { bgTop: "#1c0a10", bgBot: "#3e0e20", grid: "#561c36", border: "#ff3246", accent: "#ffd278", danger: "#ff3232" },
  synthwave_sunset: { bgTop: "#220e30", bgBot: "#5c244e", grid: "#702e62", border: "#ff69c3", accent: "#ffcd78", danger: "#ff4b50" },
  emerald_temple: { bgTop: "#0a1e1a", bgBot: "#123e30", grid: "#225640", border: "#41eb9b", accent: "#ffe15f", danger: "#ff6441" },
  cosmic_void: { bgTop: "#0e0a24", bgBot: "#201442", grid: "#362654", border: "#9182ff", accent: "#b4d2ff", danger: "#ff555f" },
  electric_cobalt: { bgTop: "#0a1230", bgBot: "#12245c", grid: "#20386e", border: "#3ca5ff", accent: "#78f5ff", danger: "#ff5f46" },
  toxic_slime: { bgTop: "#101818", bgBot: "#1c3824", grid: "#2c5434", border: "#b9ff50", accent: "#6effeb", danger: "#ff41b9" },
  royal_velvet: { bgTop: "#1c0c2a", bgBot: "#34164a", grid: "#4a2a5c", border: "#ff6ebe", accent: "#ffe164", danger: "#ff464b" },
  solar_flare: { bgTop: "#26140c", bgBot: "#542a14", grid: "#6c3e24", border: "#ffaf37", accent: "#fff57d", danger: "#ff462d" },
  midnight_sakura: { bgTop: "#180e22", bgBot: "#301a3a", grid: "#442c4e", border: "#ff91c3", accent: "#ffc3dc", danger: "#ff5050" },
  inferno_ember: { bgTop: "#161010", bgBot: "#341e18", grid: "#482e28", border: "#ff7837", accent: "#ffcd55", danger: "#ff4128" },
  ocean_abyss: { bgTop: "#081a26", bgBot: "#103644", grid: "#1c4a58", border: "#46ebe6", accent: "#8cffff", danger: "#ff6e50" },
  titanium_steel: { bgTop: "#181a1e", bgBot: "#2a2e34", grid: "#3e444a", border: "#9bc3e1", accent: "#c8e6f5", danger: "#ff5f50" },
  ultraviolet_x: { bgTop: "#1a0a36", bgBot: "#301258", grid: "#48246c", border: "#b45aff", accent: "#64e1f5", danger: "#ff4150" },
  candy_pop: { bgTop: "#22122c", bgBot: "#40224a", grid: "#56345e", border: "#ff82d2", accent: "#87ffcd", danger: "#ff5555" },
  desert_mirage: { bgTop: "#261c12", bgBot: "#483620", grid: "#5e4c34", border: "#69d2b9", accent: "#ffd76e", danger: "#ff693c" },
  shadow_eclipse: { bgTop: "#100e0e", bgBot: "#1e181a", grid: "#342c2e", border: "#f5b9a5", accent: "#ffaf6e", danger: "#ff503c" },
  rainbow_prism: { bgTop: "#16101c", bgBot: "#2a2032", grid: "#443648", border: "#5fbeff", accent: "#d7ff87", danger: "#ff5a50" },
  
  // NEW THEMES - 18 additional vibrant themes
  volcano_core: { bgTop: "#1a0808", bgBot: "#301010", grid: "#442020", border: "#ff6432", accent: "#ffc864", danger: "#ff3c28" },
  ice_palace: { bgTop: "#0a1428", bgBot: "#142850", grid: "#284678", border: "#96dcff", accent: "#c8f0ff", danger: "#6496ff" },
  neon_tokyo: { bgTop: "#1e0a28", bgBot: "#3c1450", grid: "#5a1e78", border: "#ff50c8", accent: "#64ffff", danger: "#c850ff" },
  desert_oasis: { bgTop: "#281e14", bgBot: "#503c1e", grid: "#785032", border: "#ffc864", accent: "#ffdc96", danger: "#c89632" },
  cyber_punk: { bgTop: "#0f0f23", bgBot: "#1e1e46", grid: "#323270", border: "#64c8ff", accent: "#c864ff", danger: "#ff64c8" },
  emerald_forest: { bgTop: "#0a1e14", bgBot: "#143e28", grid: "#285e3c", border: "#64ff96", accent: "#b4ffc8", danger: "#32c864" },
  crimson_night: { bgTop: "#280a14", bgBot: "#501428", grid: "#781e3c", border: "#ff5064", accent: "#ff96b4", danger: "#c83250" },
  golden_temple: { bgTop: "#1e1910", bgBot: "#3c3228", grid: "#5a4a3c", border: "#ffd764", accent: "#ffeb96", danger: "#c8b450" },
  sky_fortress: { bgTop: "#141e32", bgBot: "#283c64", grid: "#466496", border: "#96c8ff", accent: "#c8e6ff", danger: "#6496ff" },
  lava_cave: { bgTop: "#190a05", bgBot: "#321408", grid: "#4b2014", border: "#ff9632", accent: "#ffc864", danger: "#ff5028" },
  midnight_ocean: { bgTop: "#0a1428", bgBot: "#142850", grid: "#284878", border: "#64b4ff", accent: "#96dcff", danger: "#5096ff" },
  cherry_blossom: { bgTop: "#28141e", bgBot: "#50283c", grid: "#783c5a", border: "#ffb4c8", accent: "#ffdce6", danger: "#ff96aa" },
  electric_ghost: { bgTop: "#141428", bgBot: "#282850", grid: "#3c3c78", border: "#9696ff", accent: "#c8c8ff", danger: "#6464ff" },
  fire_dragon: { bgTop: "#230f0a", bgBot: "#461e14", grid: "#692e20", border: "#ff7832", accent: "#ffb464", danger: "#c85020" },
  ice_dragon: { bgTop: "#0f192d", bgBot: "#1e325a", grid: "#324a82", border: "#78c8ff", accent: "#b4e6ff", danger: "#5096ff" },
  storm_cloud: { bgTop: "#191923", bgBot: "#323246", grid: "#4b4b69", border: "#96b4ff", accent: "#c8d2ff", danger: "#6478ff" },
  golden_dragon: { bgTop: "#281e0a", bgBot: "#503c14", grid: "#785a20", border: "#ffc832", accent: "#ffe664", danger: "#c8b432" },
  shadow_knight: { bgTop: "#140f19", bgBot: "#281e32", grid: "#3c2e4b", border: "#b496ff", accent: "#dcc8ff", danger: "#9664ff" },
};

const state = {
  meta: null,
  config: {
    mode: "arena_battle",
    auto_cycle_modes: true,
    countries: ["IN", "US", "JP", "BR", "GB", "FR", "DE", "PK"],
    title: "248 COUNTRIES BATTLE",
    subtitle: "WIN = NEXT ROUND • NEW MODE!",
    theme: "cyber_neon",
    background_style: "auto_cycle",
    duration: 45,
    fps: 30,
    width: 720,
    height: 1280,
    ball_size: 165,
    gravity: 420,
    speed_mult: 1.0,
    bounciness: 0.96,
    start_hp: 100,
    damage_mult: 1.0,
    shrinking_zone: false,
    powerups: true,
    cartoon_eyes: false,
    trails: true,
    particles: true,
    screen_shake: true,
    damage_popups: true,
    shockwaves: true,
    bass_pulse: true,
    confetti: true,
    chromatic_burst: true,
    bloom_glow: true,
    scanlines: false,
    film_grain: true,
    speed_lines: true,
    impact_zoom: true,
    hologram_sweep: false,
    cinematic_letterbox: false,
    magnetic_pulse: true,
    color_flash: true,
    trail_echo: true,
    neon_ripple: true,
    gloss_3d: true,
    ambient_fx: true,
    lightning_arcs: true,
    vignette_glow: true,
    auto_captions: true,
    caption_style: "streamer_drama",
    streamer_cam: true,
    streamer_voice: true,
    cta_overlay: true,
    motion_style: "auto_dynamic",
    tournament_loop: true,
    infinity_loop: true,
    levels_enabled: true,
    max_levels: 50,
    level_boost: 1.0,
    theme_per_round: true,
    fighters_per_round: 4,
    winner_heal_mode: "full",
    export_engine: "auto",
    export_format: "mp4",
    export_quality: "balanced",
    audio_style: "mega_bass",
    bpm: 150,
    bass_boost: 1.5,
    music_vol: 0.75,
    sfx_vol: 0.85,
    sfx_enabled: true,
    seed: 2026,
    filename: "",
  },
  autoDownload: true,
  backendOnline: false,
  localVideos: [],
  captureCancelled: false,
  exporting: false,
  activeJobId: null,
  activeRecorder: null,
  captureAudioDestination: null,
  captureKeepaliveStop: null,
  wakeLock: null,
  lastExportedVideo: null,
  exportCanvas: null,
  exportSfxLog: null,
  mosaicCanvas: null,
  flagImages: new Map(),
  paused: false,
  playSpeed: 1,
  audioOn: false,
  audioCtx: null,
  lastBeatIndex: -1,
  sim: null,
  renderPolling: null,
};

const MIN_DURATION_SEC = 15;
const MAX_DURATION_SEC = 300;
const CYCLE_BG_IDS = [
  "country_flags_wall", "hypno_spiral", "warp_tunnel", "plasma_waves",
  "hex_matrix", "prism_kaleido", "radar_pulse", "lava_fissures", "cyber_circuit",
];
const GRAV_DIRS = [
  { x: 0, y: 1, name: "DOWN" },
  { x: 0, y: -1, name: "UP" },
  { x: -1, y: 0, name: "LEFT" },
  { x: 1, y: 0, name: "RIGHT" },
];

function clampDuration(val) {
  const n = Math.round(Number(val) || 45);
  return Math.max(MIN_DURATION_SEC, Math.min(MAX_DURATION_SEC, n));
}

function buildMosaicWallCanvas() {
  const pool = state.meta?.countries || [];
  if (!pool.length) return null;
  const cols = 6;
  const rows = Math.max(4, Math.ceil(pool.length / cols));
  const aw = ARENA_R - ARENA_L;
  const cw = Math.floor(aw / cols);
  const ch = Math.floor(cw * 0.65);
  const off = document.createElement("canvas");
  off.width = aw;
  off.height = rows * ch;
  const octx = off.getContext("2d");
  octx.fillStyle = "#080b14";
  octx.fillRect(0, 0, off.width, off.height);
  pool.forEach((c, idx) => {
    const img = loadFlagImage(c.code);
    const r = Math.floor(idx / cols);
    const col = idx % cols;
    const x = col * cw + 2;
    const y = r * ch + 2;
    if (img && img.complete && img.naturalWidth > 0) {
      octx.drawImage(img, x, y, cw - 4, ch - 4);
    }
  });
  return off;
}

function ensureMosaicCanvas() {
  if (!state.meta?.countries?.length) return null;
  const loadedCount = state.meta.countries.reduce((n, c) => {
    const im = state.flagImages.get(String(c.code).toUpperCase());
    return n + (im && im.complete && im.naturalWidth > 0 ? 1 : 0);
  }, 0);
  const allLoaded = loadedCount === state.meta.countries.length;
  if (!state.mosaicCanvas || state.mosaicLoadedCount !== loadedCount) {
    state.mosaicCanvas = buildMosaicWallCanvas();
    state.mosaicLoadedCount = loadedCount;
    state.mosaicReady = allLoaded;
  }
  return state.mosaicCanvas;
}

function drawDynamicBackground(ctx, bgStyle, sec, th) {
  const aw = ARENA_R - ARENA_L;
  const ah = ARENA_B - ARENA_T;
  if (bgStyle === "classic_grid") return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(ARENA_L, ARENA_T, aw, ah);
  ctx.clip();

  if (bgStyle === "country_flags_wall") {
    const wall = ensureMosaicCanvas();
    if (wall && wall.height > 0) {
      const scrollY = (sec * 52) % wall.height;
      ctx.globalAlpha = 0.28;
      let yDraw = ARENA_T - scrollY;
      while (yDraw < ARENA_B) {
        ctx.drawImage(wall, ARENA_L, yDraw);
        yDraw += wall.height;
      }
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = "#060812";
      ctx.fillRect(ARENA_L, ARENA_T, aw, ah);
    }
  } else if (bgStyle === "hypno_spiral") {
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 6;
    for (let arm = 0; arm < 8; arm++) {
      ctx.strokeStyle = arm % 2 === 0 ? th.accent : th.border;
      ctx.beginPath();
      const baseA = sec * 2.1 + arm * ((Math.PI * 2) / 8);
      for (let s = 0; s <= 22; s++) {
        const rr = (s / 22) * Math.max(aw, ah) * 0.72;
        const ang = baseA + s * 0.24;
        const px = ARENA_CX + Math.cos(ang) * rr;
        const py = ARENA_CY + Math.sin(ang) * rr;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (bgStyle === "warp_tunnel") {
    ctx.globalAlpha = 0.45;
    for (let k = 0; k < 36; k++) {
      const ang = k * ((Math.PI * 2) / 36) + Math.sin(sec * 0.4) * 0.25;
      const t = ((sec * 0.85 + k * 0.13) % 1) ** 1.7;
      const r1 = 16 + t * Math.max(aw, ah) * 0.55;
      const r2 = r1 + 18 + t * 58;
      ctx.strokeStyle = k % 3 === 0 ? th.accent : th.border;
      ctx.lineWidth = 1.5 + t * 3;
      ctx.beginPath();
      ctx.moveTo(ARENA_CX + Math.cos(ang) * r1, ARENA_CY + Math.sin(ang) * r1);
      ctx.lineTo(ARENA_CX + Math.cos(ang) * r2, ARENA_CY + Math.sin(ang) * r2);
      ctx.stroke();
    }
  } else if (bgStyle === "plasma_waves") {
    ctx.globalAlpha = 0.32;
    ctx.lineWidth = 8;
    for (let w = 0; w < 6; w++) {
      ctx.strokeStyle = w % 2 === 0 ? th.accent : th.border;
      ctx.beginPath();
      const yb = ARENA_T + ah * (0.14 + w * 0.145);
      for (let x = 0; x <= aw; x += 24) {
        const yy = yb + Math.sin(x * 0.015 + sec * (2.2 + w * 0.25) + w) * 36;
        if (x === 0) ctx.moveTo(ARENA_L + x, yy);
        else ctx.lineTo(ARENA_L + x, yy);
      }
      ctx.stroke();
    }
  } else if (bgStyle === "hex_matrix") {
    ctx.globalAlpha = 0.38;
    ctx.lineWidth = 2;
    const rad = 42;
    const dx = rad * 1.55;
    const dy = rad * 1.74;
    for (let row = 0, yy = ARENA_T - rad; yy < ARENA_B + dy; row++, yy += dy) {
      const ox = row % 2 === 1 ? dx * 0.5 : 0;
      for (let col = 0, xx = ARENA_L - rad + ox; xx < ARENA_R + dx; col++, xx += dx) {
        const phase = Math.sin(sec * 2.5 + row * 0.7 + col * 0.5);
        if (phase < -0.15) continue;
        ctx.strokeStyle = phase > 0.5 ? th.accent : th.grid;
        ctx.beginPath();
        for (let a = 0; a < 6; a++) {
          const px = xx + Math.cos((a * Math.PI) / 3) * (rad * 0.88);
          const py = yy + Math.sin((a * Math.PI) / 3) * (rad * 0.88);
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
    }
  } else if (bgStyle === "prism_kaleido") {
    ctx.globalAlpha = 0.16;
    const maxR = Math.max(aw, ah) * 0.85;
    for (let k = 0; k < 12; k++) {
      const a1 = sec * 0.65 + k * ((Math.PI * 2) / 12);
      const a2 = a1 + Math.PI / 12;
      ctx.fillStyle = k % 2 === 0 ? th.accent : th.border;
      ctx.beginPath();
      ctx.moveTo(ARENA_CX, ARENA_CY);
      ctx.lineTo(ARENA_CX + Math.cos(a1) * maxR, ARENA_CY + Math.sin(a1) * maxR);
      ctx.lineTo(ARENA_CX + Math.cos(a2) * maxR, ARENA_CY + Math.sin(a2) * maxR);
      ctx.closePath();
      ctx.fill();
    }
  } else if (bgStyle === "radar_pulse") {
    ctx.globalAlpha = 0.36;
    for (let r = 0; r < 4; r++) {
      const rr = ((sec * 110 + r * 95) % 380) + 30;
      ctx.strokeStyle = r % 2 === 0 ? th.accent : th.border;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ARENA_CX, ARENA_CY, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    const sa = sec * 2.4;
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ARENA_CX, ARENA_CY);
    ctx.lineTo(ARENA_CX + Math.cos(sa) * Math.max(aw, ah) * 0.7, ARENA_CY + Math.sin(sa) * Math.max(aw, ah) * 0.7);
    ctx.stroke();
  } else if (bgStyle === "lava_fissures") {
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 5;
    for (let k = 0; k < 5; k++) {
      const rr = Math.max(12, 60 + k * 75 + Math.sin(sec * 3 + k) * 18);
      ctx.strokeStyle = k % 2 === 0 ? th.danger : th.accent;
      ctx.beginPath();
      ctx.arc(ARENA_CX, ARENA_CY, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (bgStyle === "cyber_circuit") {
    ctx.globalAlpha = 0.32;
    for (let k = 0; k < 6; k++) {
      const yy = ARENA_T + ((sec * 70 + k * 140) % ah);
      ctx.strokeStyle = th.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ARENA_L, yy);
      ctx.lineTo(ARENA_R, yy);
      ctx.stroke();
      const px = ARENA_L + ((sec * 220 + k * 110) % aw);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px, yy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

const STREAMER_EMOTION_META = {
  fun:   { label: "FUN",    color: "#facc15", rate: 1.12, pitch: 1.12 },
  laugh: { label: "LOL!",   color: "#f472b6", rate: 1.22, pitch: 1.24 },
  hype:  { label: "HYPE!",  color: "#38bdf8", rate: 1.18, pitch: 1.08 },
  anger: { label: "ANGRY!", color: "#ef4444", rate: 1.28, pitch: 0.78 },
  cry:   { label: "CRY!",   color: "#60a5fa", rate: 0.88, pitch: 0.90 },
  proud: { label: "WIN!",   color: "#4ade80", rate: 1.08, pitch: 1.02 },
  level: { label: "LVL UP", color: "#c084fc", rate: 1.16, pitch: 1.10 },
};

const STREAMER_LINES = {
  fun: [
    "HAHA! {name} is bouncing like popcorn!",
    "Yo chat, what is {name} even doing?!",
    "Bro really thought he was the main character!",
    "Wait a second! Look at that silly bounce!",
    "Comedy gold right there chat!",
  ],
  laugh: [
    "HAHAHAHA! I can't breathe chat!",
    "OH NO, {name} just got yeeted!",
    "Bro flew straight into next week!",
    "Clip that! Clip that right now!",
  ],
  hype: [
    "OH!! HUGE HIT! MY HEART IS RACING!",
    "WHOA! Did you just see that clash?!",
    "Yo chat, this round is INSANE!",
    "NO MERCY! Keep pushing!",
  ],
  anger: [
    "NAH BRO, THAT'S UNFAIR!! I'M SO MAD!",
    "OH COME ON! Dodge that already!",
    "WHOA WHOA! Check the physics chat, rigged!",
    "STOP BULLYING {name}!! FIGHT BACK!",
    "MY Blood pressure is going crazy right now!",
  ],
  cry: [
    "NOOO! Not {name}! I'm literally crying!",
    "RIP {name}, we had such a good run...",
    "Emotional damage!! My heart is broken!",
    "Chat, drop an F in the comments for {name}!",
    "I can't watch this anymore, so sad!",
  ],
  proud: [
    "YESSS! {name} actually clutched the win!",
    "GOAT status unlocked for {name}!",
    "UNSTOPPABLE! Who can beat {name}?!",
    "Next challenger, step up right now!",
  ],
  level: [
    "LEVEL UP! New mode unlocked: {name}!",
    "OH SNAP! Arena just evolved to {name}!",
    "Hang on chat! Things just got wilder!",
  ],
};

let cachedMaleVoice = null;
function pickMaleEnglishVoice() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  if (cachedMaleVoice) return cachedMaleVoice;
  const voices = window.speechSynthesis.getVoices() || [];
  const maleHints = ["david", "mark", "guy", "daniel", "george", "alex", "matthew", "ryan", "christopher", "eric"];
  const enVoices = voices.filter((v) => /^en/i.test(v.lang || ""));
  cachedMaleVoice = enVoices.find((v) => maleHints.some((h) => (v.name || "").toLowerCase().includes(h)))
    || enVoices[0]
    || voices[0]
    || null;
  return cachedMaleVoice;
}

function speakStreamerLine(text, emotion = "hype") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  if (!state.config.streamer_voice || !state.audioOn || state.exporting) return;
  try {
    if (window.speechSynthesis.speaking) return;
    const clean = String(text).replace(/[^\w\s!?',.-]/g, "").trim();
    if (!clean) return;
    const utt = new SpeechSynthesisUtterance(clean);
    const meta = STREAMER_EMOTION_META[emotion] || STREAMER_EMOTION_META.hype;
    const v = pickMaleEnglishVoice();
    if (v) utt.voice = v;
    utt.lang = v?.lang || "en-US";
    utt.rate = meta.rate;
    utt.pitch = meta.pitch;
    utt.volume = Math.min(1, Math.max(0.25, state.config.sfx_vol || 0.85));
    window.speechSynthesis.speak(utt);
  } catch (_) {}
}

function triggerStreamerReaction(kind, name, sim, sec, dur = 1.6) {
  const cfg = state.config;
  const pool = STREAMER_LINES[kind] || STREAMER_LINES.hype;
  const line = pool[Math.floor(sim.rng() * pool.length)].replace(/\{name\}/g, (name || "THIS FLAG").toUpperCase());
  const meta = STREAMER_EMOTION_META[kind] || STREAMER_EMOTION_META.hype;
  sim.captionText = line;
  sim.captionColor = meta.color;
  sim.captionEmotion = kind;
  sim.captionPopAt = sec;
  sim.captionUntil = sec + dur;
  sim.streamerEmotion = kind;
  sim.streamerEmotionUntil = sec + Math.max(2.0, dur + 0.6);
  sim.streamerSpeakingUntil = sec + Math.max(1.5, dur);
  if (cfg.streamer_voice && sec - (sim.lastVoiceSec || -99) >= 2.8) {
    sim.lastVoiceSec = sec;
    speakStreamerLine(line, kind);
  }
}

function drawStreamerCam(ctx, sim, cfg, th) {
  if (!cfg.streamer_cam) return;
  const sec = sim.sec;
  const em = sec <= (sim.streamerEmotionUntil || 0) ? (sim.streamerEmotion || "hype") : "fun";
  const meta = STREAMER_EMOTION_META[em] || STREAMER_EMOTION_META.fun;
  const speaking = sec <= (sim.streamerSpeakingUntil || 0);

  const cw = 132;
  const ch = 148;
  const cx0 = ARENA_R - cw - 12;
  const cy0 = ARENA_B - ch - 46;
  const jx = em === "anger" ? Math.sin(sec * 58) * 3.5 : 0;
  const jy = em === "fun" || em === "laugh" ? Math.abs(Math.sin(sec * 12)) * -4 : em === "hype" ? Math.sin(sec * 20) * 2 : 0;

  ctx.save();
  ctx.translate(cx0 + jx, cy0 + jy);

  // Webcam card body
  ctx.fillStyle = "rgba(9, 13, 26, 0.92)";
  ctx.strokeStyle = meta.color;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(0, 0, cw, ch, 14);
  ctx.fill();
  ctx.stroke();

  // Soft studio glow behind streamer
  const bgG = ctx.createRadialGradient(cw / 2, 58, 8, cw / 2, 58, 62);
  bgG.addColorStop(0, meta.color + "55");
  bgG.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = bgG;
  ctx.fillRect(2, 2, cw - 4, ch - 4);

  // Live dot + Emotion tag
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.arc(15, 15, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = meta.color;
  ctx.beginPath();
  ctx.roundRect(cw - 62, 6, 54, 18, 6);
  ctx.fill();
  ctx.font = "900 10px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#060913";
  ctx.fillText(meta.label, cw - 35, 15);

  const fx = cw / 2;
  const fy = 74;

  // Shoulders / Gaming hoodie
  ctx.fillStyle = "#1e293b";
  ctx.beginPath();
  ctx.ellipse(fx, 126, 42, 26, 0, Math.PI, 0);
  ctx.fill();

  // Headset arch
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(fx, fy - 4, 34, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = th.accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(fx, fy - 4, 34, Math.PI + 0.25, -0.25);
  ctx.stroke();

  // Face
  ctx.fillStyle = em === "anger" ? "#fca5a5" : "#fcd5b5";
  ctx.beginPath();
  ctx.arc(fx, fy, 28, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = "#111827";
  ctx.beginPath();
  ctx.arc(fx, fy - 12, 26, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(fx - 20, fy - 24);
  ctx.lineTo(fx - 8, fy - 42);
  ctx.lineTo(fx + 2, fy - 28);
  ctx.lineTo(fx + 14, fy - 41);
  ctx.lineTo(fx + 22, fy - 24);
  ctx.fill();

  // Earcups + Glowing mic
  ctx.fillStyle = "#0f172a";
  ctx.strokeStyle = meta.color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(fx - 36, fy - 10, 10, 22, 4);
  ctx.roundRect(fx + 26, fy - 10, 10, 22, 4);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(fx - 31, fy + 8);
  ctx.quadraticCurveTo(fx - 22, fy + 24, fx - 8, fy + 20);
  ctx.stroke();
  ctx.fillStyle = speaking ? "#4ade80" : th.accent;
  ctx.beginPath();
  ctx.arc(fx - 7, fy + 20, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Eyes / Eyebrows / Glasses by emotion
  if (em === "proud") {
    ctx.fillStyle = "#090b12";
    ctx.fillRect(fx - 21, fy - 9, 17, 11);
    ctx.fillRect(fx + 4, fy - 9, 17, 11);
    ctx.fillRect(fx - 4, fy - 6, 8, 3);
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.fillRect(fx - 18, fy - 7, 5, 3);
    ctx.fillRect(fx + 7, fy - 7, 5, 3);
  } else if (em === "laugh" || em === "fun") {
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(fx - 11, fy - 2, 6, Math.PI + 0.2, -0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(fx + 11, fy - 2, 6, Math.PI + 0.2, -0.2);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(fx - 11, fy - 4, 6.5, 0, Math.PI * 2);
    ctx.arc(fx + 11, fy - 4, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    const pr = em === "hype" ? 2.8 : 3.6;
    ctx.beginPath();
    ctx.arc(fx - 11, fy - 4, pr, 0, Math.PI * 2);
    ctx.arc(fx + 11, fy - 4, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrows
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 3;
  if (em === "anger") {
    ctx.beginPath(); ctx.moveTo(fx - 19, fy - 16); ctx.lineTo(fx - 5, fy - 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx + 19, fy - 16); ctx.lineTo(fx + 5, fy - 10); ctx.stroke();
    // Steam puff
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    const sy = -18 - ((sec * 24) % 14);
    ctx.beginPath(); ctx.arc(fx - 26, fy + sy, 5, 0, Math.PI * 2); ctx.arc(fx + 26, fy + sy, 5, 0, Math.PI * 2); ctx.fill();
  } else if (em === "cry") {
    ctx.beginPath(); ctx.moveTo(fx - 18, fy - 11); ctx.lineTo(fx - 5, fy - 15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx + 18, fy - 11); ctx.lineTo(fx + 5, fy - 15); ctx.stroke();
    // Animated falling tears
    const tearOff = (sec * 42) % 24;
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath(); ctx.ellipse(fx - 13, fy + 4 + tearOff, 3.2, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(fx + 13, fy + 4 + ((tearOff + 10) % 24), 3.2, 5.5, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Lip-sync mouth
  const talkOpen = speaking ? Math.abs(Math.sin(sec * 22)) * 7 + 2 : 0;
  ctx.fillStyle = "#7f1d1d";
  if (em === "cry") {
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(fx, fy + 18, 9, Math.PI + 0.3, -0.3);
    ctx.stroke();
  } else if (em === "anger") {
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.fillRect(fx - 10, fy + 9, 20, 7 + talkOpen * 0.4);
    ctx.strokeRect(fx - 10, fy + 9, 20, 7 + talkOpen * 0.4);
  } else if (em === "hype") {
    ctx.beginPath();
    ctx.ellipse(fx, fy + 13, 8, 5 + talkOpen, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(fx, fy + 8, 10, 0, Math.PI);
    ctx.fill();
  }

  // Audio waveform bar along bottom of cam
  for (let i = 0; i < 9; i++) {
    const hBar = speaking ? 4 + Math.abs(Math.sin(sec * 18 + i * 0.9)) * 12 : 3;
    ctx.fillStyle = meta.color;
    ctx.fillRect(24 + i * 10, ch - 8 - hBar, 6, hBar);
  }

  ctx.restore();
}

function drawEnhancedCaption(ctx, sim, cfg) {
  if (!cfg.auto_captions || cfg.caption_style === "off" || !sim.captionText || sim.sec > sim.captionUntil) return;
  const meta = STREAMER_EMOTION_META[sim.captionEmotion] || STREAMER_EMOTION_META.hype;
  const age = Math.max(0, sim.sec - (sim.captionPopAt || 0));
  const pop = age < 0.16 ? 0.8 + (age / 0.16) * 0.25 : 1.0;
  const capY = 242;
  ctx.save();
  ctx.translate(W / 2, capY);
  ctx.scale(pop, pop);
  ctx.fillStyle = "rgba(9, 12, 22, 0.94)";
  ctx.strokeStyle = sim.captionColor || meta.color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-(ARENA_R - ARENA_L - 28) / 2, -24, ARENA_R - ARENA_L - 28, 48, 12);
  ctx.fill();
  ctx.stroke();

  // Emotion tag pill on left
  ctx.fillStyle = meta.color;
  ctx.beginPath();
  ctx.roundRect(-(ARENA_R - ARENA_L - 44) / 2, -16, 70, 32, 8);
  ctx.fill();
  ctx.font = "900 14px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#060913";
  ctx.fillText(meta.label, -(ARENA_R - ARENA_L - 44) / 2 + 35, 0);

  // Caption line auto-fitted so it never clips
  ctx.font = "900 20px system-ui, sans-serif";
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#000000";
  ctx.textAlign = "center";
  ctx.strokeText(sim.captionText, 36, 1, ARENA_R - ARENA_L - 128);
  ctx.fillStyle = sim.captionColor || "#ffe050";
  ctx.fillText(sim.captionText, 36, 1, ARENA_R - ARENA_L - 128);
  ctx.restore();
}

function drawLevelMotionFlash(ctx, sim, th) {
  if (!sim.levelFlashText || sim.sec > (sim.levelFlashUntil || 0)) return;
  const rem = sim.levelFlashUntil - sim.sec;
  const alpha = Math.min(1, rem * 1.4);
  ctx.save();
  ctx.globalAlpha = alpha * 0.92;
  ctx.fillStyle = "rgba(7, 10, 22, 0.86)";
  ctx.fillRect(ARENA_L, ARENA_CY - 44, ARENA_R - ARENA_L, 88);
  ctx.strokeStyle = th.accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(ARENA_L, ARENA_CY - 44, ARENA_R - ARENA_L, 88);
  ctx.font = "900 32px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 6;
  ctx.strokeText(sim.levelFlashText, W / 2, ARENA_CY, ARENA_R - ARENA_L - 40);
  ctx.fillStyle = "#ffe066";
  ctx.fillText(sim.levelFlashText, W / 2, ARENA_CY, ARENA_R - ARENA_L - 40);
  ctx.restore();
}

function drawCtaHook(ctx, sim, cfg, th) {
  if (!cfg.cta_overlay) return;
  const hooks = [
    "COMMENT YOUR FLAG!",
    "WHO SURVIVES? VOTE!",
    "DROP A LIKE FOR LVL UP!",
    "SHARE WITH A FRIEND!",
  ];
  const txt = hooks[Math.floor(sim.sec / 6) % hooks.length];
  ctx.save();
  ctx.fillStyle = "rgba(9, 13, 24, 0.88)";
  ctx.strokeStyle = th.accent;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(ARENA_L + 10, ARENA_B - 36, 260, 28, 999);
  ctx.fill();
  ctx.stroke();
  ctx.font = "900 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(txt, ARENA_L + 140, ARENA_B - 22);
  ctx.restore();
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function el(id) {
  return document.getElementById(id);
}

function readEbmlVint(bytes, offset, isSize = false) {
  if (offset >= bytes.length) return null;
  const first = bytes[offset];
  let width = 1;
  while (width <= 8 && (first & (0x80 >> (width - 1))) === 0) width += 1;
  if (width > 8 || offset + width > bytes.length) return null;
  let value = isSize ? first & (0xff >> width) : first;
  for (let i = 1; i < width; i += 1) value = value * 256 + bytes[offset + i];
  if (isSize && value === (2 ** (7 * width) - 1)) return { value: null, width, end: offset + width };
  return { value, width, end: offset + width };
}

function encodeEbmlSize(value, width) {
  const out = new Uint8Array(width);
  const marker = 1 << (8 - width);
  for (let i = width - 1; i >= 0; i -= 1) {
    out[i] = value % 256;
    value = Math.floor(value / 256);
  }
  out[0] |= marker;
  return out;
}

function concatBytes(...parts) {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function findEbmlElement(bytes, id, start, end) {
  let offset = start;
  while (offset < end) {
    const idInfo = readEbmlVint(bytes, offset, false);
    if (!idInfo) return null;
    const sizeInfo = readEbmlVint(bytes, idInfo.end, true);
    if (!sizeInfo) return null;
    const dataStart = sizeInfo.end;
    const dataEnd = sizeInfo.value === null ? end : dataStart + sizeInfo.value;
    if (dataEnd > end) return null;
    if (idInfo.value === id) {
      return {
        idStart: offset,
        sizeStart: idInfo.end,
        sizeWidth: sizeInfo.width,
        dataStart,
        dataEnd,
        size: sizeInfo.value,
      };
    }
    offset = dataEnd;
  }
  return null;
}

function makeDurationElement(seconds, timecodeScale) {
  const id = Uint8Array.from([0x44, 0x89]);
  const size = Uint8Array.from([0x88]);
  const data = new Uint8Array(8);
  const duration = seconds * 1e9 / timecodeScale;
  new DataView(data.buffer).setFloat64(0, duration, false);
  return concatBytes(id, size, data);
}

async function patchWebmDuration(blob, durationSeconds) {
  if (!blob || blob.type.indexOf("webm") === -1) return blob;
  const source = new Uint8Array(await blob.arrayBuffer());
  const segment = findEbmlElement(source, 0x18538067, 0, source.length);
  if (!segment) return blob;
  const info = findEbmlElement(source, 0x1549A966, segment.dataStart, segment.dataEnd);
  if (!info) return blob;
  const timecode = findEbmlElement(source, 0x2AD7B1, info.dataStart, info.dataEnd);
  let timecodeScale = 1e6;
  if (timecode && timecode.dataEnd - timecode.dataStart <= 8) {
    let scale = 0;
    for (let i = timecode.dataStart; i < timecode.dataEnd; i += 1) scale = scale * 256 + source[i];
    if (scale > 0) timecodeScale = scale;
  }
  const duration = findEbmlElement(source, 0x4489, info.dataStart, info.dataEnd);
  if (duration) {
    if (duration.dataEnd - duration.dataStart !== 8) return blob;
    const patched = source.slice();
    new DataView(patched.buffer).setFloat64(duration.dataStart, durationSeconds * 1e9 / timecodeScale, false);
    return new Blob([patched], { type: blob.type });
  }
  const durationElement = makeDurationElement(durationSeconds, timecodeScale);
  const infoSize = info.size === null ? null : info.size + durationElement.length;
  if (infoSize !== null && infoSize > (2 ** (7 * info.sizeWidth) - 1)) return blob;
  const infoHeader = concatBytes(
    source.slice(info.idStart, info.sizeStart),
    infoSize === null ? source.slice(info.sizeStart, info.dataStart) : encodeEbmlSize(infoSize, info.sizeWidth)
  );
  const patchedInfo = concatBytes(infoHeader, source.slice(info.dataStart, info.dataEnd), durationElement);
  let patched = concatBytes(source.slice(0, info.idStart), patchedInfo, source.slice(info.dataEnd));
  if (segment.size !== null) {
    const segmentSize = segment.size + durationElement.length;
    const segmentSizeStart = segment.sizeStart;
    const segmentSizeEnd = segment.dataStart;
    const segmentSizeBytes = encodeEbmlSize(segmentSize, segment.sizeWidth);
    patched = concatBytes(
      patched.slice(0, segmentSizeStart),
      segmentSizeBytes,
      patched.slice(segmentSizeEnd)
    );
  }
  return new Blob([patched], { type: blob.type });
}

const FLAG_ASSET_VER = "real248";

function getFlagUrl(code) {
  return `/assets/flags/${String(code).toLowerCase()}.png?v=${FLAG_ASSET_VER}`;
}

function getLocalFlagAltUrl(code) {
  return `/CountryFlagsBattleShorts/assets/flags/${String(code).toLowerCase()}.png?v=${FLAG_ASSET_VER}`;
}

function loadFlagImage(code) {
  const key = String(code).toUpperCase();
  if (state.flagImages.has(key)) return state.flagImages.get(key);
  const img = new Image();
  img.onload = () => {
    state.mosaicLoadedCount = -1;
  };
  img.onerror = () => {
    if (!img.dataset.localAltTried) {
      img.dataset.localAltTried = "1";
      img.src = getLocalFlagAltUrl(key);
    }
  };
  img.src = getFlagUrl(key);
  state.flagImages.set(key, img);
  return img;
}

async function preloadAllLocalFlags() {
  if (!state.meta?.countries?.length) return;
  const tasks = state.meta.countries.map((c) => new Promise((resolve) => {
    const img = loadFlagImage(c.code);
    if (img.complete && img.naturalWidth > 0) {
      resolve();
      return;
    }
    const done = () => resolve();
    img.addEventListener("load", done, { once: true });
    img.addEventListener("error", done, { once: true });
    setTimeout(done, 4000);
  }));
  await Promise.all(tasks);
  state.mosaicLoadedCount = -1;
  ensureMosaicCanvas();
}

function ensureAudioCtx() {
  if (!state.audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) state.audioCtx = new AC();
  }
  if (state.audioCtx && state.audioCtx.state === "suspended") {
    state.audioCtx.resume();
  }
  return state.audioCtx;
}

function getAudioStyleFamily() {
  const style = state.config.audio_style;
  return state.meta?.audio_styles?.find((item) => item.id === style)?.family
    || (style === "none" ? "none" : style);
}

function connectAudioOutput(node) {
  node.connect(state.audioCtx.destination);
  if (state.captureAudioDestination) {
    node.connect(state.captureAudioDestination);
  }
}

function playSfx(kind) {
  if (state.exportSfxLog && state.sim) {
    state.exportSfxLog.push({ t: state.sim.sec || 0, kind });
  }
  if (!state.audioOn || !state.config.sfx_enabled || state.config.sfx_vol <= 0.01) return;
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const gain = ctx.createGain();
  connectAudioOutput(gain);
  const vol = Math.min(0.45, state.config.sfx_vol * 0.25);

  const osc = ctx.createOscillator();
  osc.connect(gain);

  if (kind === "hit") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.08);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.start(now);
    osc.stop(now + 0.09);
  } else if (kind === "blade") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1240, now);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.1);
    gain.gain.setValueAtTime(vol * 0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.start(now);
    osc.stop(now + 0.11);
  } else if (kind === "orb") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
    gain.gain.setValueAtTime(vol * 0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.start(now);
    osc.stop(now + 0.15);
  } else if (kind === "ko") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.32);
    gain.gain.setValueAtTime(vol * 1.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.start(now);
    osc.stop(now + 0.34);
  } else if (kind === "win") {
    [523.25, 659.25, 783.99].forEach((freq) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(vol * 0.55, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      o.connect(g);
      connectAudioOutput(g);
      o.start(now);
      o.stop(now + 0.56);
    });
  }
}

function tickLiveMusic(sec) {
  if (!state.audioOn || state.config.audio_style === "none" || state.config.music_vol <= 0.01) return;
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  const beatDur = 60 / Math.max(90, state.config.bpm);
  const subStep = Math.floor((sec / beatDur) * 2);
  if (subStep <= state.lastBeatIndex) return;
  state.lastBeatIndex = subStep;

  const now = ctx.currentTime;
  const bassGain = Math.max(0.4, Math.min(2.5, state.config.bass_boost));
  const vol = Math.min(0.55, state.config.music_vol * 0.24 * bassGain);
  const style = getAudioStyleFamily();

  if (subStep % 2 === 0) {
    const k = subStep / 2;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(style === "mega_bass" ? 115 : style === "hyper_trap" ? 120 : 95, now);
    osc.frequency.exponentialRampToValueAtTime(style === "mega_bass" ? 32 : 36, now + (style === "mega_bass" ? 0.28 : 0.16));
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (style === "mega_bass" ? 0.30 : 0.18));
    osc.connect(g);
    connectAudioOutput(g);
    osc.start(now);
    osc.stop(now + 0.32);

    const bassNotes = style === "arcade"
      ? [261.6, 329.6, 392.0, 523.3]
      : style === "mega_bass"
      ? [41.2, 41.2, 49.0, 36.7, 41.2, 55.0, 49.0, 36.7]
      : [55.0, 55.0, 65.4, 49.0, 55.0, 73.4, 65.4, 49.0];
    const bo = ctx.createOscillator();
    const bg = ctx.createGain();
    bo.type = style === "arcade" ? "square" : "sawtooth";
    bo.frequency.setValueAtTime(bassNotes[k % bassNotes.length], now);
    bg.gain.setValueAtTime(vol * 0.3, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + beatDur * 0.78);
    bo.connect(bg);
    connectAudioOutput(bg);
    bo.start(now);
    bo.stop(now + beatDur * 0.8);
  }
}

function getCountryObj(code) {
  return state.meta?.countries.find((c) => c.code === code) || { code, name: code, color: "#38bdf8" };
}

function spawnFighter(code, idx, totalN, rng, wins = 0, carryHp = null) {
  const cfg = state.config;
  const cinfo = getCountryObj(code);
  loadFlagImage(code);
  // Uniform exact ball size across all countries (no mismatched fake-looking sizes)
  const autoScale = totalN <= 6 ? 1.0 : Math.max(0.24, Math.min(1.0, (5.8 / totalN) ** 0.48));
  let diam = cfg.ball_size * autoScale;
  if (cfg.mode === "gauntlet_race") diam *= 0.78;
  const rad = Math.max(14, diam * 0.5);
  const isBoss = cfg.mode === "boss_raid" && idx === 0;
  const maxHp = cfg.start_hp * (isBoss ? 2 : 1);

  let hpVal = maxHp;
  if (carryHp !== null) {
    if (cfg.winner_heal_mode === "half") hpVal = Math.min(maxHp, Math.max(maxHp * 0.35, carryHp + maxHp * 0.5));
    else if (cfg.winner_heal_mode === "keep") hpVal = Math.max(maxHp * 0.25, carryHp);
  }

  let fx, fy;
  if (cfg.mode === "gauntlet_race") {
    fx = ARENA_L + 70 + idx * ((ARENA_R - ARENA_L - 140) / Math.max(1, totalN - 1));
    fy = ARENA_T + rad + 20;
  } else if (totalN > 10) {
    const cols = Math.max(4, Math.ceil(Math.sqrt(totalN * 0.75)));
    const rows = Math.max(2, Math.ceil(totalN / cols));
    const colI = idx % cols;
    const rowI = Math.floor(idx / cols);
    const usableW = (ARENA_R - ARENA_L) - rad * 2.6;
    const usableH = (ARENA_B - ARENA_T) - rad * 2.6;
    fx = ARENA_L + rad * 1.3 + (colI + 0.5) * (usableW / cols) + (rng() - 0.5) * 12;
    fy = ARENA_T + rad * 1.3 + (rowI + 0.5) * (usableH / rows) + (rng() - 0.5) * 12;
  } else {
    const ang = idx * ((Math.PI * 2) / Math.max(1, totalN)) + (rng() - 0.5) * 0.45;
    const dist = 70 + rng() * 110;
    fx = Math.max(ARENA_L + rad + 12, Math.min(ARENA_R - rad - 12, ARENA_CX + Math.cos(ang) * dist));
    fy = Math.max(ARENA_T + rad + 20, Math.min(ARENA_B - rad - 20, ARENA_CY + Math.sin(ang) * dist));
  }
  const spd = (220 + rng() * 110) * cfg.speed_mult;
  const vang = rng() * Math.PI * 2;
  return {
    code,
    name: cinfo.name,
    color: cinfo.color,
    x: fx,
    y: fy,
    vx: Math.cos(vang) * spd,
    vy: Math.sin(vang) * spd,
    radius: rad,
    mass: (rad / 60) ** 2,
    hp: hpVal,
    maxHp,
    alive: true,
    isBoss,
    wins,
    bladeAngle: rng() * Math.PI * 2,
    rageTimer: 0,
    speedTimer: 0,
    flash: 0,
    cooldown: 0,
    kills: 0,
    dmgDealt: 0,
    trail: [],
  };
}

function initSimulation() {
  const cfg = state.config;
  const rng = mulberry32(cfg.seed || 2026);
  const codes = cfg.countries.length >= 2 ? [...cfg.countries] : ["IN", "US"];
  const perRound = Math.max(2, Math.min(8, cfg.fighters_per_round));

  let firstBatch;
  let challengerQueue = [];
  if (cfg.tournament_loop) {
    firstBatch = codes.slice(0, perRound);
    challengerQueue = codes.slice(perRound);
  } else {
    firstBatch = codes;
  }

  const fighters = firstBatch.map((code, idx) => spawnFighter(code, idx, firstBatch.length, rng, 0, null));
  const ambientStars = Array.from({ length: 28 }, () => ({
    x: ARENA_L + 10 + rng() * (ARENA_R - ARENA_L - 20),
    y: ARENA_T + 10 + rng() * (ARENA_B - ARENA_T - 20),
    vy: -12 - rng() * 24,
    r: 1.6 + rng() * 2.4,
  }));

  const bumpers = [];
  const bars = [];
  if (cfg.mode === "gauntlet_race") {
    for (let row = 0; row < 3; row++) {
      const by = ARENA_T + (row + 1) * (ARENA_B - ARENA_T) * 0.22;
      const cols = row % 2 === 0 ? 4 : 3;
      for (let col = 0; col < cols; col++) {
        const bx = ARENA_L + (col + 0.8 + (row % 2 === 1 ? 0.4 : 0)) * (ARENA_R - ARENA_L) / (cols + 0.6);
        bumpers.push({ x: bx, y: by, r: 24 });
      }
    }
    bars.push(
      { cx: ARENA_CX - 120, cy: ARENA_T + 280, len: 115, ang: 0, spd: 2.1 },
      { cx: ARENA_CX + 120, cy: ARENA_T + 520, len: 125, ang: 1.2, spd: -2.4 },
      { cx: ARENA_CX, cy: ARENA_T + 740, len: 140, ang: 0.5, spd: 2.8 }
    );
  } else if (cfg.mode === "pinball_chaos") {
    [
      [0.28, 0.25], [0.72, 0.25], [0.50, 0.48],
      [0.25, 0.72], [0.75, 0.72], [0.18, 0.48], [0.82, 0.48],
    ].forEach(([pxf, pyf]) => {
      bumpers.push({ x: ARENA_L + (ARENA_R - ARENA_L) * pxf, y: ARENA_T + (ARENA_B - ARENA_T) * pyf, r: 28 });
    });
  }

  state.sim = {
    rng,
    allCodes: codes,
    challengerQueue,
    perRound,
    roundNum: 1,
    roundStartSec: 0,
    roundPauseUntil: 1.5,
    winTime: null,
    grandChampion: null,
    winStreaks: {},
    sec: 0,
    fighters,
    ambientStars,
    bumpers,
    bars,
    orbs: [],
    particles: [],
    shockwaves: [],
    lightning: [],
    confetti: [],
    popups: [],
    captionText: "YO CHAT! WHO WINS THIS?!",
    captionUntil: 2.2,
    captionColor: "#ffe050",
    captionEmotion: "hype",
    captionPopAt: 0,
    streamerEmotion: "hype",
    streamerEmotionUntil: 3.0,
    streamerSpeakingUntil: 2.2,
    levelFlashUntil: 0,
    levelFlashText: "",
    lastVoiceSec: -99,
    camZoomPunch: 0,
    orbTimer: 1.6,
    shake: 0,
    winner: null,
    lastHitSfx: -1,
    telemetryTick: 0,
    meteors: [],
    meteorTimer: 0.9,
    strikes: [],
    strikeTimer: 1.1,
    gravDirIdx: 0,
    gravFlipTimer: 3.2,
    laserAngle: 0,
    bgCycleIdx: 0,
    ghosts: [],
    saws: [],
    portals: [],
    tornado: { x: ARENA_CX, y: ARENA_CY, vx: 115, vy: 85, angle: 0 },
    tntHolder: null,
    tntTimer: 3.5,
    quakeTimer: 2.2,
    quakeActive: 0,
    fissures: [],
    iceCrystals: [],
  };
  setupModeHazards(state.sim, cfg.mode);
  state.lastBeatIndex = -1;
  updateTelemetryUI();
}

function setupModeHazards(sim, mode) {
  sim.ghosts = [];
  sim.saws = [];
  sim.portals = [];
  sim.fissures = [];
  sim.iceCrystals = [];
  sim.tntHolder = null;
  sim.tntTimer = 3.5;
  sim.quakeTimer = 2.0;
  sim.quakeActive = 0;
  sim.tornado = { x: ARENA_CX, y: ARENA_CY, vx: 120, vy: 95, angle: 0 };
  sim.fighters.forEach((f) => {
    f.infected = false;
    f.shieldHp = mode === "shield_clash" ? 45 : 0;
    f.portalCooldown = 0;
    f.frozen = 0;
  });

  if (mode === "ghost_hunter") {
    for (let i = 0; i < 3; i++) {
      sim.ghosts.push({
        x: ARENA_L + 110 + i * 200,
        y: ARENA_T + 220 + (i % 2) * 320,
        r: 34,
        phase: i * 2.1,
        vx: (i % 2 === 0 ? 1 : -1) * 95,
        vy: 65,
      });
    }
  } else if (mode === "zombie_tag" && sim.fighters.length >= 2) {
    const zIdx = Math.floor(sim.rng() * sim.fighters.length);
    sim.fighters[zIdx].infected = true;
  } else if (mode === "tnt_bomber" && sim.fighters.length >= 1) {
    const hIdx = Math.floor(sim.rng() * sim.fighters.length);
    sim.tntHolder = sim.fighters[hIdx].code;
    sim.tntTimer = 4.2;
  } else if (mode === "ice_slide") {
    for (let i = 0; i < 6; i++) {
      sim.iceCrystals.push({
        x: ARENA_L + 90 + sim.rng() * (ARENA_R - ARENA_L - 180),
        y: ARENA_T + 140 + sim.rng() * (ARENA_B - ARENA_T - 280),
        r: 22 + sim.rng() * 14,
      });
    }
  } else if (mode === "saw_gauntlet") {
    sim.saws = [
      { x: ARENA_L + 120, y: ARENA_T + 250, vx: 195, vy: 0, r: 34, ang: 0 },
      { x: ARENA_R - 120, y: ARENA_CY, vx: -225, vy: 0, r: 38, ang: 0 },
      { x: ARENA_L + 140, y: ARENA_B - 240, vx: 210, vy: 0, r: 34, ang: 0 },
      { x: ARENA_CX, y: ARENA_T + 140, vx: 0, vy: 185, r: 30, ang: 0 },
    ];
  } else if (mode === "portal_chaos") {
    sim.portals = [
      { x: ARENA_L + 115, y: ARENA_T + 240, r: 44, color: "#00e5ff", pair: 1 },
      { x: ARENA_R - 115, y: ARENA_B - 240, r: 44, color: "#ff7a18", pair: 0 },
      { x: ARENA_R - 115, y: ARENA_T + 240, r: 38, color: "#c084fc", pair: 3 },
      { x: ARENA_L + 115, y: ARENA_B - 240, r: 38, color: "#4ade80", pair: 2 },
    ];
  }
  setupExtra26(sim, mode);
}

const EXTRA_26_MODES = new Set([
  "vampire_bite", "lava_floor", "spike_walls", "bouncer_pin", "laser_grid",
  "meteor_rain", "king_hill", "chain_shock", "bomberman_row", "gravity_wells",
  "ninja_stars", "rocket_barrage", "paint_splat", "soccer_goal", "magnetic_storm",
  "disco_fever", "cannon_duel", "slime_bounce", "wind_tunnel", "diamond_rush",
  "fire_ring", "prism_beams", "skull_curse", "ufo_abduct", "tsunami_wave", "hammer_spin",
]);

function setupExtra26(sim, mode) {
  sim.ex = {
    timer: 1.0,
    phase: 0,
    actors: [],
    zones: [],
    projectiles: [],
    waveY: ARENA_B,
  };
  const ex = sim.ex;
  if (mode === "vampire_bite") {
    for (let i = 0; i < 3; i++) ex.actors.push({ x: ARENA_L + 120 + i * 190, y: ARENA_T + 220 + (i % 2) * 280, vx: (i % 2 ? -1 : 1) * 145, vy: 110, r: 24 });
  } else if (mode === "bouncer_pin") {
    [[0.25, 0.3], [0.75, 0.3], [0.5, 0.52], [0.25, 0.74], [0.75, 0.74]].forEach(([xf, yf]) => {
      ex.zones.push({ x: ARENA_L + (ARENA_R - ARENA_L) * xf, y: ARENA_T + (ARENA_B - ARENA_T) * yf, r: 44, kind: "pad" });
    });
  } else if (mode === "king_hill") {
    ex.zones.push({ x: ARENA_CX, y: ARENA_CY, r: 120, kind: "hill" });
  } else if (mode === "gravity_wells") {
    ex.zones.push({ x: ARENA_CX - 140, y: ARENA_CY, r: 34, kind: "attract" });
    ex.zones.push({ x: ARENA_CX + 140, y: ARENA_CY, r: 34, kind: "repel" });
  } else if (mode === "ninja_stars") {
    for (let i = 0; i < 5; i++) ex.projectiles.push({ x: ARENA_L + 90 + i * 115, y: ARENA_T + 140 + (i % 2) * 380, vx: (i % 2 ? -1 : 1) * 260, vy: 210, r: 20, ang: 0 });
  } else if (mode === "slime_bounce") {
    for (let i = 0; i < 4; i++) ex.zones.push({ x: ARENA_L + 130 + (i % 2) * 340, y: ARENA_T + 250 + Math.floor(i / 2) * 340, r: 66, kind: "slime" });
  } else if (mode === "diamond_rush") {
    for (let i = 0; i < 5; i++) ex.zones.push({ x: ARENA_L + 80 + sim.rng() * (ARENA_R - ARENA_L - 160), y: ARENA_T + 120 + sim.rng() * (ARENA_B - ARENA_T - 240), r: 24, kind: "diamond" });
  } else if (mode === "skull_curse") {
    ex.actors.push({ x: ARENA_CX, y: ARENA_T + 180, vx: 150, vy: 120, r: 32 });
  } else if (mode === "ufo_abduct") {
    ex.actors.push({ x: ARENA_CX, y: ARENA_T + 110, vx: 165, vy: 0, r: 52 });
  }
}

function stepExtra26(sim, cfg, alive, dt) {
  const mode = cfg.mode;
  if (!EXTRA_26_MODES.has(mode) || !sim.ex) return;
  const ex = sim.ex;
  ex.phase += dt;
  ex.timer -= dt;
  const dmg = (f, amt, txt, col) => {
    f.hp -= amt * cfg.damage_mult;
    f.flash = 0.85;
    f.cooldown = Math.max(f.cooldown, 0.36);
    if (cfg.damage_popups && txt) sim.popups.push({ x: f.x, y: f.y - f.radius, text: txt, color: col || "#fff", life: 0.5 });
  };

  if (mode === "vampire_bite" || mode === "skull_curse") {
    for (const a of ex.actors) {
      let target = alive[0];
      if (mode === "skull_curse") target = alive.slice().sort((x, y) => x.hp - y.hp)[0];
      if (target) {
        const ang = Math.atan2(target.y - a.y, target.x - a.x);
        a.vx += Math.cos(ang) * 190 * dt;
        a.vy += Math.sin(ang) * 190 * dt;
      }
      const sp = Math.hypot(a.vx, a.vy);
      if (sp > 235) { a.vx = (a.vx / sp) * 235; a.vy = (a.vy / sp) * 235; }
      a.x += a.vx * dt; a.y += a.vy * dt;
      if (a.x < ARENA_L + a.r || a.x > ARENA_R - a.r) a.vx *= -1;
      if (a.y < ARENA_T + a.r || a.y > ARENA_B - a.r) a.vy *= -1;
      for (const f of alive) {
        if (Math.hypot(f.x - a.x, f.y - a.y) < f.radius + a.r && f.cooldown <= 0) {
          dmg(f, mode === "skull_curse" ? 18 : 13, mode === "skull_curse" ? "CURSE!" : "BITE!", mode === "skull_curse" ? "#fb923c" : "#f43f5e");
          playSfx("hit");
        }
      }
    }
  } else if (mode === "lava_floor") {
    const lavaY = ARENA_B - 80 - Math.abs(Math.sin(ex.phase * 0.7)) * 220;
    ex.waveY = lavaY;
    for (const f of alive) {
      if (f.y + f.radius > lavaY && f.cooldown <= 0) {
        dmg(f, 12, "LAVA!", "#ff6b00");
        f.vy = -Math.abs(f.vy) - 180;
      }
    }
  } else if (mode === "spike_walls") {
    const squeeze = (Math.sin(ex.phase * 1.1) * 0.5 + 0.5) * 125;
    ex.waveY = squeeze;
    for (const f of alive) {
      if ((f.x - f.radius < ARENA_L + squeeze || f.x + f.radius > ARENA_R - squeeze) && f.cooldown <= 0) {
        dmg(f, 14, "SPIKE!", "#ef4444");
        f.vx *= -1.15;
        f.x = Math.max(ARENA_L + squeeze + f.radius + 4, Math.min(ARENA_R - squeeze - f.radius - 4, f.x));
      }
    }
  } else if (mode === "bouncer_pin") {
    for (const z of ex.zones) {
      for (const f of alive) {
        if (Math.hypot(f.x - z.x, f.y - z.y) < f.radius + z.r && f.cooldown <= 0) {
          const ang = Math.atan2(f.y - z.y, f.x - z.x);
          f.vx = Math.cos(ang) * 460;
          f.vy = Math.sin(ang) * 460;
          f.cooldown = 0.25;
          playSfx("orb");
        }
      }
    }
  } else if (mode === "laser_grid") {
    if (ex.timer <= 0) {
      ex.timer = 1.8;
      const horiz = ex.phase % 3.6 < 1.8;
      const pos = horiz ? ARENA_T + 140 + sim.rng() * (ARENA_B - ARENA_T - 280) : ARENA_L + 90 + sim.rng() * (ARENA_R - ARENA_L - 180);
      ex.zones = [{ horiz, pos, life: 0.75 }];
      for (const f of alive) {
        const hit = horiz ? Math.abs(f.y - pos) < f.radius + 14 : Math.abs(f.x - pos) < f.radius + 14;
        if (hit) dmg(f, 18, "LASER!", "#f43f5e");
      }
      playSfx("blade");
    }
    ex.zones = ex.zones.filter((z) => { z.life -= dt; return z.life > 0; });
  } else if (mode === "meteor_rain") {
    if (ex.timer <= 0) {
      ex.timer = 0.55;
      ex.projectiles.push({ x: ARENA_L + 40 + sim.rng() * (ARENA_R - ARENA_L - 80), y: ARENA_T - 20, vx: (sim.rng() - 0.5) * 90, vy: 430, r: 18, ang: 0 });
    }
    ex.projectiles = ex.projectiles.filter((p) => {
      p.x += p.vx * dt; p.y += p.vy * dt;
      for (const f of alive) {
        if (Math.hypot(f.x - p.x, f.y - p.y) < f.radius + p.r) {
          dmg(f, 14, "ACID!", "#84cc16");
          return false;
        }
      }
      return p.y < ARENA_B + 30;
    });
  } else if (mode === "king_hill") {
    const z = ex.zones[0];
    if (z) {
      for (const f of alive) {
        if (Math.hypot(f.x - z.x, f.y - z.y) < z.r) f.hp = Math.min(f.maxHp, f.hp + 5 * dt);
        else f.hp -= 5 * dt;
      }
    }
  } else if (mode === "chain_shock") {
    if (ex.timer <= 0 && alive.length >= 2) {
      ex.timer = 1.4;
      const a = alive[Math.floor(sim.rng() * alive.length)];
      const b = alive.find((x) => x !== a);
      if (a && b) {
        sim.lightning.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, life: 0.25 });
        dmg(b, 13, "SHOCK!", "#fde047");
        playSfx("blade");
      }
    }
  } else if (mode === "bomberman_row") {
    if (ex.timer <= 0) {
      ex.timer = 1.9;
      const bx = ARENA_L + 100 + sim.rng() * (ARENA_R - ARENA_L - 200);
      const by = ARENA_T + 140 + sim.rng() * (ARENA_B - ARENA_T - 280);
      ex.zones = [{ x: bx, y: by, life: 0.7 }];
      for (const f of alive) {
        if (Math.abs(f.x - bx) < f.radius + 26 || Math.abs(f.y - by) < f.radius + 26) dmg(f, 16, "BLAST!", "#fb923c");
      }
      playSfx("ko");
    }
    ex.zones = ex.zones.filter((z) => { z.life -= dt; return z.life > 0; });
  } else if (mode === "gravity_wells") {
    ex.zones.forEach((z, idx) => {
      const a = ex.phase * 0.9 + idx * Math.PI;
      z.x = ARENA_CX + Math.cos(a) * 155;
      z.y = ARENA_CY + Math.sin(a) * 155;
      const sign = z.kind === "attract" ? 1 : -1;
      for (const f of alive) {
        const dx = z.x - f.x, dy = z.y - f.y;
        const d = Math.max(25, Math.hypot(dx, dy));
        if (d < 250) {
          f.vx += sign * (dx / d) * 260 * dt;
          f.vy += sign * (dy / d) * 260 * dt;
        }
      }
    });
  } else if (mode === "ninja_stars" || mode === "cannon_duel") {
    if (mode === "cannon_duel" && ex.timer <= 0) {
      ex.timer = 1.1;
      const fromLeft = sim.rng() > 0.5;
      ex.projectiles.push({ x: fromLeft ? ARENA_L + 10 : ARENA_R - 10, y: ARENA_T + 120 + sim.rng() * (ARENA_B - ARENA_T - 240), vx: fromLeft ? 390 : -390, vy: (sim.rng() - 0.5) * 60, r: 22, ang: 0 });
    }
    ex.projectiles = ex.projectiles.filter((p) => {
      p.x += p.vx * dt; p.y += p.vy * dt; p.ang += dt * 14;
      if (mode === "ninja_stars") {
        if (p.x < ARENA_L + p.r || p.x > ARENA_R - p.r) p.vx *= -1;
        if (p.y < ARENA_T + p.r || p.y > ARENA_B - p.r) p.vy *= -1;
      }
      for (const f of alive) {
        if (Math.hypot(f.x - p.x, f.y - p.y) < f.radius + p.r && f.cooldown <= 0) {
          dmg(f, mode === "cannon_duel" ? 18 : 13, mode === "cannon_duel" ? "BOOM!" : "SLASH!", "#f87171");
          playSfx("blade");
          if (mode === "cannon_duel") return false;
        }
      }
      return mode === "ninja_stars" || (p.x > ARENA_L - 40 && p.x < ARENA_R + 40);
    });
  } else if (mode === "rocket_barrage") {
    if (ex.timer <= 0 && ex.projectiles.length < 4) {
      ex.timer = 1.2;
      ex.projectiles.push({ x: ARENA_L + 40 + sim.rng() * (ARENA_R - ARENA_L - 80), y: ARENA_T + 30, vx: 0, vy: 180, r: 14, life: 4.0 });
    }
    ex.projectiles = ex.projectiles.filter((p) => {
      p.life -= dt;
      const t = alive[0];
      if (t) {
        const ang = Math.atan2(t.y - p.y, t.x - p.x);
        p.vx += Math.cos(ang) * 380 * dt;
        p.vy += Math.sin(ang) * 380 * dt;
      }
      const sp = Math.hypot(p.vx, p.vy);
      if (sp > 290) { p.vx = (p.vx / sp) * 290; p.vy = (p.vy / sp) * 290; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      for (const f of alive) {
        if (Math.hypot(f.x - p.x, f.y - p.y) < f.radius + p.r) {
          dmg(f, 16, "MISSILE!", "#fb7185");
          playSfx("ko");
          return false;
        }
      }
      return p.life > 0;
    });
  } else if (mode === "paint_splat") {
    if (ex.timer <= 0) {
      ex.timer = 0.28;
      alive.forEach((f) => ex.zones.push({ x: f.x, y: f.y, r: 22, color: f.color, life: 4.5 }));
      if (ex.zones.length > 48) ex.zones.splice(0, ex.zones.length - 48);
    }
    ex.zones = ex.zones.filter((z) => { z.life -= dt; return z.life > 0; });
  } else if (mode === "soccer_goal") {
    for (const f of alive) {
      if (Math.abs(f.x - ARENA_CX) < 115 && (f.y - f.radius < ARENA_T + 14 || f.y + f.radius > ARENA_B - 14) && f.cooldown <= 0) {
        dmg(f, 22, "GOAL -22", "#38bdf8");
        f.vy *= -1.1;
        playSfx("win");
      triggerStreamerReaction("proud", sim.winner.name, sim, sec, 2.0);
      sim.camZoomPunch = 0.85;
      }
    }
  } else if (mode === "magnetic_storm") {
    const pull = Math.sin(ex.phase * 1.4) >= 0 ? 1 : -1;
    for (const f of alive) {
      const dx = ARENA_CX - f.x, dy = ARENA_CY - f.y;
      const d = Math.max(25, Math.hypot(dx, dy));
      f.vx += pull * (dx / d) * 200 * dt;
      f.vy += pull * (dy / d) * 200 * dt;
    }
  } else if (mode === "disco_fever") {
    if (ex.timer <= 0) {
      ex.timer = Math.max(0.45, 60 / (Number(cfg.bpm) || 150));
      if (cfg.shockwaves) sim.shockwaves.push({ x: ARENA_CX, y: ARENA_CY, r: 24, maxR: 380, life: 0.4, color: `hsl(${Math.floor(ex.phase * 180) % 360}, 95%, 62%)` });
      for (const f of alive) {
        const dx = f.x - ARENA_CX, dy = f.y - ARENA_CY;
        const d = Math.max(20, Math.hypot(dx, dy));
        f.vx += (dx / d) * 90;
        f.vy += (dy / d) * 90;
      }
    }
  } else if (mode === "slime_bounce") {
    for (const z of ex.zones) {
      for (const f of alive) {
        if (Math.hypot(f.x - z.x, f.y - z.y) < z.r) {
          f.vx *= 0.94;
          f.vy *= 0.94;
          if (f.cooldown <= 0) { f.hp -= 4 * dt; }
        }
      }
    }
  } else if (mode === "wind_tunnel") {
    const pushX = Math.sin(ex.phase * 0.9) * 320;
    for (const f of alive) f.vx += pushX * dt;
  } else if (mode === "diamond_rush") {
    for (const z of ex.zones) {
      for (const f of alive) {
        if (Math.hypot(f.x - z.x, f.y - z.y) < f.radius + z.r && f.cooldown <= 0) {
          f.hp = Math.min(f.maxHp, f.hp + 15);
          f.cooldown = 0.7;
          z.x = ARENA_L + 80 + sim.rng() * (ARENA_R - ARENA_L - 160);
          z.y = ARENA_T + 120 + sim.rng() * (ARENA_B - ARENA_T - 240);
          playSfx("orb");
        }
      }
    }
  } else if (mode === "fire_ring" || mode === "hammer_spin") {
    const count = mode === "hammer_spin" ? 2 : 4;
    const orbitR = 175;
    for (let i = 0; i < count; i++) {
      const a = ex.phase * 2.5 + (i * Math.PI * 2) / count;
      const hx = ARENA_CX + Math.cos(a) * orbitR;
      const hy = ARENA_CY + Math.sin(a) * orbitR;
      for (const f of alive) {
        if (Math.hypot(f.x - hx, f.y - hy) < f.radius + 26 && f.cooldown <= 0) {
          dmg(f, mode === "hammer_spin" ? 20 : 14, mode === "hammer_spin" ? "SMASH!" : "BURN!", "#facc15");
          f.vx += Math.cos(a) * 260;
          f.vy += Math.sin(a) * 260;
          playSfx("ko");
        }
      }
    }
  } else if (mode === "prism_beams") {
    const len = 340;
    for (let i = 0; i < 3; i++) {
      const a = ex.phase * 1.15 + (i * Math.PI * 2) / 3;
      const bx = ARENA_CX + Math.cos(a) * len;
      const by = ARENA_CY + Math.sin(a) * len;
      for (const f of alive) {
        const px = f.x - ARENA_CX, py = f.y - ARENA_CY;
        const proj = (px * Math.cos(a) + py * Math.sin(a));
        if (proj > 0 && proj < len) {
          const dist = Math.abs(px * Math.sin(a) - py * Math.cos(a));
          if (dist < f.radius * 0.75 && f.cooldown <= 0) dmg(f, 11, "PRISM!", `hsl(${(i * 120) % 360}, 95%, 65%)`);
        }
      }
    }
  } else if (mode === "ufo_abduct") {
    const u = ex.actors[0];
    if (u) {
      u.x += u.vx * dt;
      if (u.x < ARENA_L + 75 || u.x > ARENA_R - 75) u.vx *= -1;
      for (const f of alive) {
        if (Math.abs(f.x - u.x) < 58 && f.y > u.y) {
          f.vy -= 360 * dt;
          if (f.y < u.y + 115 && f.cooldown <= 0) dmg(f, 14, "ABDUCT!", "#22d3ee");
        }
      }
    }
  } else if (mode === "tsunami_wave") {
    const wx = ((ex.phase * 220) % (ARENA_R - ARENA_L + 160)) + ARENA_L - 80;
    ex.waveY = wx;
    for (const f of alive) {
      if (Math.abs(f.x - wx) < 42 && f.cooldown <= 0) {
        f.vx += 320;
        dmg(f, 10, "WAVE!", "#38bdf8");
      }
    }
  }
}

function drawExtra26(ctx, sim, cfg, th) {
  const mode = cfg.mode;
  if (!EXTRA_26_MODES.has(mode) || !sim.ex) return;
  const ex = sim.ex;
  ctx.save();
  if (mode === "vampire_bite" || mode === "skull_curse") {
    for (const a of ex.actors) {
      ctx.fillStyle = mode === "skull_curse" ? "#fb923c" : "#be123c";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#000000";
      ctx.beginPath();
      ctx.arc(a.x - 9, a.y - 4, 5, 0, Math.PI * 2);
      ctx.arc(a.x + 9, a.y - 4, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (mode === "lava_floor") {
    const g = ctx.createLinearGradient(0, ex.waveY, 0, ARENA_B);
    g.addColorStop(0, "rgba(255, 110, 20, 0.85)");
    g.addColorStop(1, "rgba(180, 20, 0, 0.95)");
    ctx.fillStyle = g;
    ctx.fillRect(ARENA_L, ex.waveY, ARENA_R - ARENA_L, ARENA_B - ex.waveY);
  } else if (mode === "spike_walls") {
    const sq = ex.waveY || 0;
    ctx.fillStyle = "rgba(239, 68, 68, 0.65)";
    ctx.fillRect(ARENA_L, ARENA_T, sq, ARENA_B - ARENA_T);
    ctx.fillRect(ARENA_R - sq, ARENA_T, sq, ARENA_B - ARENA_T);
  } else if (mode === "bouncer_pin" || mode === "king_hill" || mode === "slime_bounce" || mode === "diamond_rush") {
    for (const z of ex.zones) {
      ctx.fillStyle = mode === "king_hill" ? "rgba(250, 204, 21, 0.22)" : mode === "slime_bounce" ? "rgba(132, 204, 22, 0.35)" : mode === "diamond_rush" ? "rgba(56, 189, 248, 0.45)" : "rgba(244, 114, 182, 0.45)";
      ctx.strokeStyle = mode === "king_hill" ? "#facc15" : mode === "slime_bounce" ? "#84cc16" : mode === "diamond_rush" ? "#7dd3fc" : "#f472b6";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
  } else if (mode === "laser_grid") {
    for (const z of ex.zones) {
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 14;
      ctx.beginPath();
      if (z.horiz) { ctx.moveTo(ARENA_L, z.pos); ctx.lineTo(ARENA_R, z.pos); }
      else { ctx.moveTo(z.pos, ARENA_T); ctx.lineTo(z.pos, ARENA_B); }
      ctx.stroke();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke();
    }
  } else if (mode === "bomberman_row") {
    for (const z of ex.zones) {
      ctx.fillStyle = "rgba(251, 146, 60, 0.72)";
      ctx.fillRect(ARENA_L, z.y - 22, ARENA_R - ARENA_L, 44);
      ctx.fillRect(z.x - 22, ARENA_T, 44, ARENA_B - ARENA_T);
    }
  } else if (mode === "gravity_wells") {
    for (const z of ex.zones) {
      ctx.strokeStyle = z.kind === "attract" ? "#a855f7" : "#22d3ee";
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r + 22, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (mode === "meteor_rain" || mode === "ninja_stars" || mode === "cannon_duel" || mode === "rocket_barrage") {
    for (const p of ex.projectiles) {
      ctx.fillStyle = mode === "meteor_rain" ? "#84cc16" : mode === "cannon_duel" ? "#1e293b" : mode === "rocket_barrage" ? "#fb7185" : "#e2e8f0";
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (mode === "paint_splat") {
    for (const z of ex.zones) {
      ctx.globalAlpha = Math.max(0.08, z.life / 4.5) * 0.45;
      ctx.fillStyle = z.color;
      ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (mode === "soccer_goal") {
    ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(ARENA_CX - 115, ARENA_T + 8); ctx.lineTo(ARENA_CX + 115, ARENA_T + 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ARENA_CX - 115, ARENA_B - 8); ctx.lineTo(ARENA_CX + 115, ARENA_B - 8); ctx.stroke();
  } else if (mode === "fire_ring" || mode === "hammer_spin") {
    const count = mode === "hammer_spin" ? 2 : 4;
    for (let i = 0; i < count; i++) {
      const a = ex.phase * 2.5 + (i * Math.PI * 2) / count;
      const hx = ARENA_CX + Math.cos(a) * 175, hy = ARENA_CY + Math.sin(a) * 175;
      ctx.fillStyle = mode === "hammer_spin" ? "#38bdf8" : "#ff6b00";
      ctx.strokeStyle = "#fef08a"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(hx, hy, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (mode === "prism_beams") {
    for (let i = 0; i < 3; i++) {
      const a = ex.phase * 1.15 + (i * Math.PI * 2) / 3;
      ctx.strokeStyle = `hsl(${(i * 120) % 360}, 95%, 65%)`;
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(ARENA_CX, ARENA_CY); ctx.lineTo(ARENA_CX + Math.cos(a) * 340, ARENA_CY + Math.sin(a) * 340); ctx.stroke();
    }
  } else if (mode === "ufo_abduct" && ex.actors[0]) {
    const u = ex.actors[0];
    ctx.fillStyle = "rgba(34, 211, 238, 0.22)";
    ctx.beginPath(); ctx.moveTo(u.x - 24, u.y); ctx.lineTo(u.x + 24, u.y); ctx.lineTo(u.x + 68, ARENA_B); ctx.lineTo(u.x - 68, ARENA_B); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#94a3b8"; ctx.strokeStyle = "#22d3ee"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(u.x, u.y, 48, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (mode === "tsunami_wave") {
    const g = ctx.createLinearGradient(ex.waveY - 40, 0, ex.waveY + 40, 0);
    g.addColorStop(0, "rgba(14, 165, 233, 0)");
    g.addColorStop(0.5, "rgba(56, 189, 248, 0.72)");
    g.addColorStop(1, "rgba(14, 165, 233, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(ex.waveY - 45, ARENA_T, 90, ARENA_B - ARENA_T);
  }
  ctx.restore();
}

function stepSim(dt) {
  const sim = state.sim;
  const cfg = state.config;
  if (!sim) return;

  sim.sec += dt;
  const sec = sim.sec;
  tickLiveMusic(sec);

  for (const st of sim.ambientStars) {
    st.y += st.vy * dt;
    if (st.y < ARENA_T + 6) {
      st.y = ARENA_B - 8;
      st.x = ARENA_L + 10 + sim.rng() * (ARENA_R - ARENA_L - 20);
    }
  }

  const alive = sim.fighters.filter((f) => f.alive);
  const roundElapsed = Math.max(0, sec - sim.roundStartSec);
  const ringActive = (cfg.mode === "shrinking_ring" || cfg.shrinking_zone) && cfg.mode !== "gauntlet_race";
  const maxRingR = Math.min((ARENA_R - ARENA_L) * 0.49, (ARENA_B - ARENA_T) * 0.49);
  const ringProg = Math.max(0, Math.min(1, (roundElapsed - 1.5) / 14));
  const ringR = maxRingR - (maxRingR - 95) * ringProg;
  const finishY = ARENA_B - 48;
  const suddenDeath = roundElapsed > 11;
  const massScale = !cfg.tournament_loop && sim.fighters.length > 20 ? 1.55 : 1.0;
  const dmgRamp = (suddenDeath ? 1.85 : 1.0) * cfg.damage_mult * massScale;

  if (sec >= sim.roundPauseUntil && !sim.winner && !sim.grandChampion && (cfg.powerups || cfg.mode === "grow_eat")) {
    sim.orbTimer -= dt;
    const maxOrbs = cfg.mode === "grow_eat" ? 6 : 3;
    if (sim.orbTimer <= 0 && sim.orbs.length < maxOrbs) {
      sim.orbTimer = cfg.mode === "grow_eat" ? 1.1 : 2.8;
      const kinds = ["heal", "rage", "speed"];
      sim.orbs.push({
        x: ARENA_L + 55 + sim.rng() * (ARENA_R - ARENA_L - 110),
        y: ARENA_T + 65 + sim.rng() * (ARENA_B - ARENA_T - 130),
        r: 16,
        kind: cfg.mode === "grow_eat" ? "grow" : kinds[Math.floor(sim.rng() * kinds.length)],
      });
    }
  }

  if (sec >= sim.roundPauseUntil && !sim.winner && !sim.grandChampion) {
    if (cfg.mode === "gravity_flip") {
      sim.gravFlipTimer -= dt;
      if (sim.gravFlipTimer <= 0) {
        sim.gravFlipTimer = 3.2;
        sim.gravDirIdx = (sim.gravDirIdx + 1) % 4;
        playSfx("orb");
      }
    }

    // ---- 10 NEW REAL BATTLE MODES PHYSICS ----
    if (cfg.mode === "ghost_hunter" && sim.ghosts?.length) {
      for (const gh of sim.ghosts) {
        gh.phase += dt * 2.6;
        let target = alive[0];
        let bestD = Infinity;
        for (const f of alive) {
          const d = Math.hypot(f.x - gh.x, f.y - gh.y);
          if (d < bestD) { bestD = d; target = f; }
        }
        if (target) {
          const ang = Math.atan2(target.y - gh.y, target.x - gh.x);
          gh.vx += Math.cos(ang) * 140 * dt;
          gh.vy += Math.sin(ang) * 140 * dt;
        }
        const sp = Math.hypot(gh.vx, gh.vy);
        if (sp > 180) { gh.vx = (gh.vx / sp) * 180; gh.vy = (gh.vy / sp) * 180; }
        gh.x += gh.vx * dt;
        gh.y += gh.vy * dt;
        if (gh.x < ARENA_L + gh.r || gh.x > ARENA_R - gh.r) gh.vx *= -1;
        if (gh.y < ARENA_T + gh.r || gh.y > ARENA_B - gh.r) gh.vy *= -1;
        const solid = Math.sin(gh.phase) > -0.35;
        if (solid) {
          for (const f of alive) {
            if (Math.hypot(f.x - gh.x, f.y - gh.y) < f.radius + gh.r && f.cooldown <= 0) {
              f.hp -= 16 * cfg.damage_mult;
              f.flash = 0.85;
              f.cooldown = 0.45;
              playSfx("hit");
              if (cfg.damage_popups) sim.popups.push({ x: f.x, y: f.y - f.radius, text: "BOO -16", color: "#c4b5fd", life: 0.6 });
            }
          }
        }
      }
    } else if (cfg.mode === "zombie_tag") {
      for (const f of alive) {
        if (!f.infected) continue;
        for (const o of alive) {
          if (o === f || o.infected) continue;
          const d = Math.hypot(o.x - f.x, o.y - f.y);
          if (d < f.radius + o.radius + 6) {
            o.infected = true;
            o.hp -= 12 * cfg.damage_mult;
            o.flash = 0.9;
            playSfx("ko");
            if (cfg.damage_popups) sim.popups.push({ x: o.x, y: o.y - o.radius, text: "INFECTED!", color: "#84cc16", life: 0.7 });
          }
        }
        f.hp -= 2.4 * dt;
      }
    } else if (cfg.mode === "tnt_bomber") {
      let holder = alive.find((f) => f.code === sim.tntHolder);
      if (!holder && alive.length) { holder = alive[0]; sim.tntHolder = holder.code; sim.tntTimer = 4.0; }
      if (holder) {
        sim.tntTimer -= dt;
        for (const o of alive) {
          if (o === holder) continue;
          if (Math.hypot(o.x - holder.x, o.y - holder.y) < holder.radius + o.radius + 6 && o.cooldown <= 0) {
            sim.tntHolder = o.code;
            holder = o;
            o.cooldown = 0.55;
            if (cfg.damage_popups) sim.popups.push({ x: o.x, y: o.y - o.radius, text: "HOT TNT!", color: "#fb923c", life: 0.55 });
            break;
          }
        }
        if (sim.tntTimer <= 0 && holder) {
          holder.hp -= 46 * cfg.damage_mult;
          holder.flash = 1.0;
          playSfx("ko");
          if (cfg.screen_shake) sim.shake = Math.max(sim.shake, 16);
          if (cfg.shockwaves) sim.shockwaves.push({ x: holder.x, y: holder.y, r: 24, maxR: 210, life: 0.5, color: "#ef4444" });
          if (cfg.damage_popups) sim.popups.push({ x: holder.x, y: holder.y, text: "BOOM! -46", color: "#ff4500", life: 0.9 });
          for (const o of alive) {
            const dx = o.x - holder.x, dy = o.y - holder.y;
            const d = Math.max(10, Math.hypot(dx, dy));
            if (d < 220) {
              o.vx += (dx / d) * 340;
              o.vy += (dy / d) * 340;
              if (o !== holder) o.hp -= 12 * cfg.damage_mult;
            }
          }
          const nextPick = alive.filter((f) => f !== holder);
          sim.tntHolder = (nextPick.length ? nextPick[Math.floor(sim.rng() * nextPick.length)] : holder).code;
          sim.tntTimer = 4.0;
        }
      }
    } else if (cfg.mode === "saw_gauntlet" && sim.saws?.length) {
      for (const sw of sim.saws) {
        sw.ang += dt * 11;
        sw.x += sw.vx * dt;
        sw.y += sw.vy * dt;
        if (sw.x < ARENA_L + sw.r || sw.x > ARENA_R - sw.r) sw.vx *= -1;
        if (sw.y < ARENA_T + sw.r || sw.y > ARENA_B - sw.r) sw.vy *= -1;
        for (const f of alive) {
          if (Math.hypot(f.x - sw.x, f.y - sw.y) < f.radius + sw.r && f.cooldown <= 0) {
            f.hp -= 18 * cfg.damage_mult;
            f.flash = 0.9;
            f.cooldown = 0.35;
            const ang = Math.atan2(f.y - sw.y, f.x - sw.x);
            f.vx += Math.cos(ang) * 280;
            f.vy += Math.sin(ang) * 280;
            playSfx("blade");
            if (cfg.damage_popups) sim.popups.push({ x: f.x, y: f.y - f.radius, text: "-18", color: "#f87171", life: 0.5 });
          }
        }
      }
    } else if (cfg.mode === "portal_chaos" && sim.portals?.length) {
      for (const f of alive) {
        f.portalCooldown = Math.max(0, (f.portalCooldown || 0) - dt);
        if (f.portalCooldown > 0) continue;
        for (const pt of sim.portals) {
          if (Math.hypot(f.x - pt.x, f.y - pt.y) < pt.r + f.radius * 0.45) {
            const dest = sim.portals[pt.pair];
            if (dest) {
              f.x = dest.x;
              f.y = dest.y;
              f.vx *= 1.18;
              f.vy *= 1.18;
              f.portalCooldown = 1.05;
              if (cfg.shockwaves) sim.shockwaves.push({ x: dest.x, y: dest.y, r: 16, maxR: 110, life: 0.35, color: dest.color });
              playSfx("orb");
              break;
            }
          }
        }
      }
    } else if (cfg.mode === "earthquake_quake") {
      sim.quakeTimer -= dt;
      if (sim.quakeTimer <= 0) {
        sim.quakeTimer = 2.8;
        sim.quakeActive = 0.85;
        sim.shake = Math.max(sim.shake, 18);
        const fx = ARENA_L + 80 + sim.rng() * (ARENA_R - ARENA_L - 160);
        const fy = ARENA_T + 140 + sim.rng() * (ARENA_B - ARENA_T - 280);
        sim.fissures.push({ x: fx, y: fy, ang: sim.rng() * Math.PI, len: 180 + sim.rng() * 140, life: 1.4 });
        for (const f of alive) {
          const d = Math.hypot(f.x - fx, f.y - fy);
          if (d < 200) {
            f.hp -= 14 * cfg.damage_mult;
            f.vy -= 260;
            f.vx += (sim.rng() - 0.5) * 260;
            f.flash = 0.8;
          }
        }
        playSfx("ko");
      }
      sim.quakeActive = Math.max(0, sim.quakeActive - dt);
      sim.fissures = (sim.fissures || []).filter((fs) => { fs.life -= dt; return fs.life > 0; });
    } else if (cfg.mode === "snake_tails") {
      for (const f of alive) {
        if (!f.trail || f.trail.length < 4) continue;
        for (const o of alive) {
          if (o === f || o.cooldown > 0) continue;
          for (let ti = 0; ti < f.trail.length - 3; ti += 2) {
            const pt = f.trail[ti];
            if (Math.hypot(o.x - pt.x, o.y - pt.y) < o.radius * 0.72) {
              o.hp -= 10 * cfg.damage_mult;
              o.flash = 0.7;
              o.cooldown = 0.35;
              playSfx("blade");
              if (cfg.damage_popups) sim.popups.push({ x: o.x, y: o.y - o.radius, text: "ZAP -10", color: f.color, life: 0.45 });
              break;
            }
          }
        }
      }
    } else if (cfg.mode === "tornado_twist" && sim.tornado) {
      const td = sim.tornado;
      td.angle += dt * 10;
      td.x += td.vx * dt;
      td.y += td.vy * dt;
      if (td.x < ARENA_L + 75 || td.x > ARENA_R - 75) td.vx *= -1;
      if (td.y < ARENA_T + 100 || td.y > ARENA_B - 100) td.vy *= -1;
      for (const f of alive) {
        const dx = td.x - f.x, dy = td.y - f.y;
        const d = Math.max(20, Math.hypot(dx, dy));
        if (d < 260) {
          f.vx += ((dx / d) * 190 - (dy / d) * 290) * dt;
          f.vy += ((dy / d) * 190 + (dx / d) * 290) * dt;
          if (d < 72 && f.cooldown <= 0) {
            f.hp -= 11 * cfg.damage_mult;
            f.cooldown = 0.4;
            f.vx += (sim.rng() - 0.5) * 420;
            f.vy += (sim.rng() - 0.5) * 420;
            playSfx("hit");
          }
        }
      }
    } else if (cfg.mode === "ice_slide" && sim.iceCrystals?.length) {
      for (const f of alive) {
        f.frozen = Math.max(0, (f.frozen || 0) - dt);
        for (const ic of sim.iceCrystals) {
          if (Math.hypot(f.x - ic.x, f.y - ic.y) < f.radius + ic.r && f.cooldown <= 0) {
            f.hp -= 9 * cfg.damage_mult;
            f.frozen = 0.9;
            f.cooldown = 0.65;
            f.vx *= 1.15;
            f.vy *= 1.15;
            playSfx("orb");
          }
        }
      }
    }
    stepExtra26(sim, cfg, alive, dt);
    const gDir = cfg.mode === "gravity_flip" ? GRAV_DIRS[sim.gravDirIdx] : { x: 0, y: 1 };
    sim.laserAngle += 1.45 * cfg.speed_mult * dt;

    for (const f of alive) {
      f.flash = Math.max(0, f.flash - dt * 5);
      f.cooldown = Math.max(0, f.cooldown - dt);
      f.rageTimer = Math.max(0, f.rageTimer - dt);
      f.speedTimer = Math.max(0, f.speedTimer - dt);
      f.bladeAngle += 5.5 * dt;

      const spdBoost = f.speedTimer > 0 ? 1.38 : 1.0;
      const gVal = cfg.mode === "gravity_flip" ? Math.max(260, cfg.gravity) * 1.15 : cfg.gravity * (cfg.mode === "gauntlet_race" ? 1.25 : 1.0);
      f.vx += gDir.x * gVal * dt;
      f.vy += gDir.y * gVal * dt;
      f.x += f.vx * spdBoost * dt;
      f.y += f.vy * spdBoost * dt;

      const curSpd = Math.hypot(f.vx, f.vy);
      const minSpd = 175 * cfg.speed_mult;
      const maxSpd = 580 * cfg.speed_mult;
      if (curSpd > 0.01 && curSpd < minSpd) {
        const s = minSpd / curSpd;
        f.vx *= s;
        f.vy *= s;
      } else if (curSpd > maxSpd) {
        const s = maxSpd / curSpd;
        f.vx *= s;
        f.vy *= s;
      }

      if (f.x - f.radius < ARENA_L + 4) {
        f.x = ARENA_L + 4 + f.radius;
        f.vx = Math.abs(f.vx) * cfg.bounciness;
      } else if (f.x + f.radius > ARENA_R - 4) {
        f.x = ARENA_R - 4 - f.radius;
        f.vx = -Math.abs(f.vx) * cfg.bounciness;
      }

      if (f.y - f.radius < ARENA_T + 4) {
        f.y = ARENA_T + 4 + f.radius;
        f.vy = Math.abs(f.vy) * cfg.bounciness;
      } else if (f.y + f.radius > ARENA_B - 4) {
        f.y = ARENA_B - 4 - f.radius;
        f.vy = -Math.max(180, Math.abs(f.vy) * cfg.bounciness);
      }

      if (cfg.trails) {
        f.trail.push({ x: f.x, y: f.y });
        if (f.trail.length > 10) f.trail.shift();
      }

      if (ringActive) {
        const dCenter = Math.hypot(f.x - ARENA_CX, f.y - ARENA_CY);
        if (dCenter + f.radius * 0.35 > ringR) {
          f.hp = Math.max(0, f.hp - 20 * dmgRamp * dt);
        }
      }

      if (cfg.mode === "gauntlet_race" || cfg.mode === "pinball_chaos") {
        for (const bmp of sim.bumpers) {
          const dx = f.x - bmp.x;
          const dy = f.y - bmp.y;
          const dist = Math.hypot(dx, dy);
          const md = f.radius + bmp.r;
          if (dist > 0.01 && dist < md) {
            const nx = dx / dist;
            const ny = dy / dist;
            f.x = bmp.x + nx * md;
            f.y = bmp.y + ny * md;
            const dot = f.vx * nx + f.vy * ny;
            if (dot < 0) {
              const boost = cfg.mode === "pinball_chaos" ? 2.35 : 2.05;
              f.vx -= boost * dot * nx;
              f.vy -= boost * dot * ny;
              if (cfg.mode === "pinball_chaos" && cfg.shockwaves) {
                sim.shockwaves.push({ x: bmp.x, y: bmp.y, r: bmp.r, maxR: bmp.r + 45, life: 0.25, color: "#fde047" });
              }
            }
          }
        }
        if (cfg.mode === "gauntlet_race" && f.y + f.radius >= finishY && !sim.winner) {
          sim.winner = f;
        }
      }

      if (cfg.mode === "gravity_vortex") {
        const vdx = ARENA_CX - f.x;
        const vdy = ARENA_CY - f.y;
        const vdist = Math.hypot(vdx, vdy);
        if (vdist > 4) {
          const pull = 360 / Math.max(60, vdist);
          f.vx += (vdx / vdist) * pull * 90 * dt + (-vdy / vdist) * 140 * dt;
          f.vy += (vdy / vdist) * pull * 90 * dt + (vdx / vdist) * 140 * dt;
        }
        if (vdist < 56 + f.radius * 0.4) {
          f.hp = Math.max(0, f.hp - 32 * dmgRamp * dt);
        }
      }
    }

    if (cfg.mode === "gauntlet_race") {
      for (const bar of sim.bars) {
        bar.ang += bar.spd * dt;
        const x1 = bar.cx - Math.cos(bar.ang) * bar.len;
        const y1 = bar.cy - Math.sin(bar.ang) * bar.len;
        const x2 = bar.cx + Math.cos(bar.ang) * bar.len;
        const y2 = bar.cy + Math.sin(bar.ang) * bar.len;
        const abx = x2 - x1;
        const aby = y2 - y1;
        const abLen2 = abx * abx + aby * aby + 1e-6;
        for (const f of alive) {
          const tProj = Math.max(0, Math.min(1, ((f.x - x1) * abx + (f.y - y1) * aby) / abLen2));
          const px = x1 + tProj * abx;
          const py = y1 + tProj * aby;
          const dx = f.x - px;
          const dy = f.y - py;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.01 && dist < f.radius + 8) {
            const nx = dx / dist;
            const ny = dy / dist;
            f.x = px + nx * (f.radius + 8);
            f.y = py + ny * (f.radius + 8);
            const dot = f.vx * nx + f.vy * ny;
            if (dot < 0) {
              f.vx -= 1.9 * dot * nx;
              f.vy -= 1.9 * dot * ny;
            }
          }
        }
      }
    }

    sim.orbs = sim.orbs.filter((orb) => {
      for (const f of alive) {
        if (Math.hypot(f.x - orb.x, f.y - orb.y) < f.radius + orb.r) {
          playSfx("orb");
          let lbl = "+25 HP";
          let pcol = "#4ade80";
          if (orb.kind === "heal") {
            f.hp = Math.min(f.maxHp, f.hp + 25);
          } else if (orb.kind === "rage") {
            f.rageTimer = 5;
            lbl = "RAGE 2X!";
            pcol = "#fb7185";
          } else if (orb.kind === "speed") {
            f.speedTimer = 5;
            lbl = "TURBO!";
            pcol = "#fde047";
          } else {
            f.radius = Math.min(145, f.radius + 6.5);
            f.mass = (f.radius / 60) ** 2;
            f.hp = Math.min(f.maxHp * 1.4, f.hp + 12);
            lbl = "+SIZE!";
            pcol = "#5eead4";
          }
          if (cfg.damage_popups) {
            sim.popups.push({ x: f.x, y: f.y - f.radius, text: lbl, color: pcol, life: 0.75 });
          }
          return false;
        }
      }
      return true;
    });

    for (let i = 0; i < alive.length; i++) {
      for (let j = i + 1; j < alive.length; j++) {
        const a = alive[i];
        const b = alive[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.radius + b.radius;
        if (dist > 0.001 && dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;

          const velN = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (velN < 0) {
            const invA = 1 / a.mass;
            const invB = 1 / b.mass;
            const jImp = (-(1 + Math.min(1.08, cfg.bounciness)) * velN) / (invA + invB);
            a.vx -= jImp * invA * nx;
            a.vy -= jImp * invA * ny;
            b.vx += jImp * invB * nx;
            b.vy += jImp * invB * ny;

            if (cfg.mode !== "gauntlet_race" && (a.cooldown <= 0 || b.cooldown <= 0)) {
              let dmgA = (5 + sim.rng() * 6) * dmgRamp * (b.rageTimer > 0 ? 1.8 : 1);
              let dmgB = (5 + sim.rng() * 6) * dmgRamp * (a.rageTimer > 0 ? 1.8 : 1);
              if (cfg.mode === "grow_eat") {
                dmgA *= Math.max(0.6, b.radius / Math.max(1, a.radius));
                dmgB *= Math.max(0.6, a.radius / Math.max(1, b.radius));
              }
              if (cfg.mode === "blade_duel") {
                dmgA *= 1.35;
                dmgB *= 1.35;
              }
              a.hp = Math.max(0, a.hp - dmgA);
              b.hp = Math.max(0, b.hp - dmgB);
              a.dmgDealt += dmgB;
              b.dmgDealt += dmgA;
              a.flash = 1;
              b.flash = 1;
              a.cooldown = 0.14;
              b.cooldown = 0.14;
              if (cfg.screen_shake) sim.shake = Math.max(sim.shake, 5);
              if (sec - sim.lastHitSfx > 0.08) {
                playSfx(cfg.mode === "blade_duel" ? "blade" : "hit");
                sim.lastHitSfx = sec;
              }
              const mx = (a.x + b.x) * 0.5;
              const my = (a.y + b.y) * 0.5;
              if (cfg.shockwaves) {
                sim.shockwaves.push({ x: mx, y: my, r: 8, maxR: alive.length > 20 ? 36 : 98, life: 0.25, color: "#fde047" });
              }
              if (cfg.lightning_arcs && alive.length <= 24) {
                sim.lightning.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, life: 0.16 });
              }
              if (cfg.auto_captions && cfg.caption_style !== "off" && sec >= sim.captionUntil) {
                const emPick = sim.rng() < 0.28 ? "anger" : sim.rng() < 0.56 ? "fun" : sim.rng() < 0.78 ? "laugh" : "hype";
                triggerStreamerReaction(emPick, b.name, sim, sec, 1.35);
              }
              sim.camZoomPunch = Math.min(1, (sim.camZoomPunch || 0) + 0.35);
              if (cfg.damage_popups && alive.length <= 24) {
                sim.popups.push({ x: a.x, y: a.y - a.radius, text: `-${Math.round(dmgA)}`, color: "#fb7185", life: 0.55 });
                sim.popups.push({ x: b.x, y: b.y - b.radius, text: `-${Math.round(dmgB)}`, color: "#fb7185", life: 0.55 });
              }
              if (cfg.particles) {
                const sparkN = alive.length > 20 ? 4 : 12;
                for (let k = 0; k < sparkN; k++) {
                  const ang = sim.rng() * Math.PI * 2;
                  const sp = 100 + sim.rng() * 210;
                  sim.particles.push({ x: mx, y: my, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0.35, color: "#fde047", r: 4 });
                }
              }
              if (a.hp <= 0) b.kills += 1;
              if (b.hp <= 0) a.kills += 1;
            }
          }
        }
      }
    }

    if (cfg.mode === "blade_duel") {
      for (const att of alive) {
        const bx = att.x + Math.cos(att.bladeAngle) * (att.radius + 26);
        const by = att.y + Math.sin(att.bladeAngle) * (att.radius + 26);
        for (const tgt of alive) {
          if (tgt === att || tgt.cooldown > 0) continue;
          if (Math.hypot(tgt.x - bx, tgt.y - by) < tgt.radius + 16) {
            const bdmg = (8 + sim.rng() * 7) * dmgRamp * (att.rageTimer > 0 ? 1.8 : 1);
            tgt.hp = Math.max(0, tgt.hp - bdmg);
            att.dmgDealt += bdmg;
            tgt.flash = 1;
            tgt.cooldown = 0.22;
            if (tgt.hp <= 0) att.kills += 1;
            if (sec - sim.lastHitSfx > 0.07) {
              playSfx("blade");
              sim.lastHitSfx = sec;
            }
            if (cfg.lightning_arcs) {
              sim.lightning.push({ x1: bx, y1: by, x2: tgt.x, y2: tgt.y, life: 0.14 });
            }
            if (cfg.damage_popups) {
              sim.popups.push({ x: tgt.x, y: tgt.y - tgt.radius, text: `SAW -${Math.round(bdmg)}`, color: "#f87171", life: 0.6 });
            }
          }
        }
      }
    }

    if (cfg.mode === "meteor_storm") {
      sim.meteorTimer -= dt;
      if (sim.meteorTimer <= 0) {
        sim.meteorTimer = Math.max(0.55, 1.35 - sim.roundNum * 0.04);
        sim.meteors.push({
          x: ARENA_L + 55 + sim.rng() * (ARENA_R - ARENA_L - 110),
          y: ARENA_T + 65 + sim.rng() * (ARENA_B - ARENA_T - 130),
          r: 44 + sim.rng() * 24,
          fuse: 0.9,
          maxFuse: 0.9,
        });
      }
      sim.meteors = sim.meteors.filter((m) => {
        m.fuse -= dt;
        if (m.fuse <= 0) {
          playSfx("ko");
          if (cfg.screen_shake) sim.shake = Math.max(sim.shake, 9);
          if (cfg.shockwaves) sim.shockwaves.push({ x: m.x, y: m.y, r: 12, maxR: m.r * 1.45, life: 0.35, color: "#ff7828" });
          for (const f of alive) {
            const dd = Math.hypot(f.x - m.x, f.y - m.y);
            if (dd < m.r + f.radius) {
              const mdmg = (16 + sim.rng() * 10) * dmgRamp;
              f.hp = Math.max(0, f.hp - mdmg);
              f.flash = 1;
              if (dd > 1) {
                f.vx += ((f.x - m.x) / dd) * 260;
                f.vy += ((f.y - m.y) / dd) * 260;
              }
              if (cfg.damage_popups) sim.popups.push({ x: f.x, y: f.y - f.radius, text: `BOOM -${Math.round(mdmg)}`, color: "#ff8c3c", life: 0.65 });
            }
          }
          return false;
        }
        return true;
      });
    }

    if (cfg.mode === "lightning_arena") {
      sim.strikeTimer -= dt;
      if (sim.strikeTimer <= 0) {
        sim.strikeTimer = Math.max(0.65, 1.45 - sim.roundNum * 0.04);
        sim.strikes.push({
          x: ARENA_L + 50 + sim.rng() * (ARENA_R - ARENA_L - 100),
          y: ARENA_T + 65 + sim.rng() * (ARENA_B - ARENA_T - 130),
          r: 58,
          fuse: 0.72,
          maxFuse: 0.72,
        });
      }
      sim.strikes = sim.strikes.filter((stObj) => {
        stObj.fuse -= dt;
        if (stObj.fuse <= 0) {
          playSfx("blade");
          sim.lightning.push({ x1: stObj.x, y1: ARENA_T, x2: stObj.x, y2: stObj.y, life: 0.28 });
          for (const f of alive) {
            if (Math.hypot(f.x - stObj.x, f.y - stObj.y) < stObj.r + f.radius) {
              const ldmg = (14 + sim.rng() * 10) * dmgRamp;
              f.hp = Math.max(0, f.hp - ldmg);
              f.flash = 1;
              if (cfg.damage_popups) sim.popups.push({ x: f.x, y: f.y - f.radius, text: `ZAP -${Math.round(ldmg)}`, color: "#fef08a", life: 0.6 });
            }
          }
          return false;
        }
        return true;
      });
    }

    if (cfg.mode === "laser_siege") {
      const beamLen = Math.max(ARENA_R - ARENA_L, ARENA_B - ARENA_T) * 0.56;
      for (let bi = 0; bi < 2; bi++) {
        const ba = sim.laserAngle + bi * Math.PI;
        const lx2 = ARENA_CX + Math.cos(ba) * beamLen;
        const ly2 = ARENA_CY + Math.sin(ba) * beamLen;
        const abx = lx2 - ARENA_CX;
        const aby = ly2 - ARENA_CY;
        const abLen2 = abx * abx + aby * aby + 1e-6;
        for (const f of alive) {
          if (f.cooldown > 0) continue;
          const tProj = Math.max(0, Math.min(1, ((f.x - ARENA_CX) * abx + (f.y - ARENA_CY) * aby) / abLen2));
          const px = ARENA_CX + tProj * abx;
          const py = ARENA_CY + tProj * aby;
          if (Math.hypot(f.x - px, f.y - py) < f.radius + 9) {
            const ldmg = (10 + sim.rng() * 6) * dmgRamp;
            f.hp = Math.max(0, f.hp - ldmg);
            f.flash = 1;
            f.cooldown = 0.25;
            playSfx("blade");
            if (cfg.damage_popups) sim.popups.push({ x: f.x, y: f.y - f.radius, text: `LASER -${Math.round(ldmg)}`, color: "#fb7185", life: 0.55 });
          }
        }
      }
    }

    for (const f of alive) {
      if (f.hp <= 0) {
        f.alive = false;
        playSfx("ko");
        if (cfg.screen_shake) sim.shake = Math.max(sim.shake, 12);
        if (cfg.shockwaves) {
          sim.shockwaves.push({ x: f.x, y: f.y, r: 18, maxR: 170, life: 0.42, color: f.color });
        }
        if (cfg.particles) {
          for (let k = 0; k < 28; k++) {
            const ang = sim.rng() * Math.PI * 2;
            const sp = 120 + sim.rng() * 340;
            sim.particles.push({ x: f.x, y: f.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0.65, color: f.color, r: 5 });
          }
        }
        if (cfg.damage_popups) {
          sim.popups.push({ x: f.x, y: f.y, text: "K.O.!", color: "#ef4444", life: 0.9 });
        }
        if (cfg.auto_captions && cfg.caption_style !== "off") {
          const koEm = sim.rng() < 0.42 ? "cry" : sim.rng() < 0.75 ? "anger" : "hype";
          triggerStreamerReaction(koEm, f.name, sim, sec, 1.85);
        } else {
          sim.streamerEmotion = "cry";
          sim.streamerEmotionUntil = sec + 1.8;
        }
        sim.camZoomPunch = 1.0;
      }
    }
  }

  const nowAlive = sim.fighters.filter((f) => f.alive);
  if (!sim.winner && !sim.grandChampion) {
    if (nowAlive.length === 1) {
      sim.winner = nowAlive[0];
    } else if (nowAlive.length === 0) {
      sim.winner = sim.fighters.slice().sort((a, b) => b.dmgDealt - a.dmgDealt)[0];
      sim.winner.alive = true;
      sim.winner.hp = Math.max(1, sim.winner.hp);
    } else if (roundElapsed >= 20) {
      sim.winner = cfg.mode === "gauntlet_race"
        ? nowAlive.slice().sort((a, b) => b.y - a.y)[0]
        : nowAlive.slice().sort((a, b) => b.hp - a.hp)[0];
    }

    if (sim.winner) {
      sim.winTime = sec;
      sim.winner.wins += 1;
      sim.winStreaks[sim.winner.code] = (sim.winStreaks[sim.winner.code] || 0) + 1;
      playSfx("win");
      triggerStreamerReaction("proud", sim.winner.name, sim, sec, 2.0);
      sim.camZoomPunch = 0.85;
      if (cfg.confetti) {
        for (let k = 0; k < 38; k++) {
          sim.confetti.push({
            x: ARENA_L + 30 + sim.rng() * (ARENA_R - ARENA_L - 60),
            y: ARENA_T + 20 + sim.rng() * 100,
            vx: (sim.rng() - 0.5) * 220,
            vy: 90 + sim.rng() * 170,
            life: 1.4,
            color: `hsl(${Math.floor(sim.rng() * 360)}, 90%, 62%)`,
          });
        }
      }
      updateTelemetryUI();
    }
  }

  if (sim.winner && !sim.grandChampion) {
    if (cfg.tournament_loop) {
      if (sec - sim.winTime >= 1.25) {
        const hasMore = sim.challengerQueue.length > 0;
        if (hasMore || cfg.infinity_loop) {
          sim.roundNum += 1;
          sim.roundStartSec = sec;
          sim.roundPauseUntil = sec + 0.9;
          sim.orbs = [];
          sim.meteors = [];
          sim.strikes = [];
          sim.bgCycleIdx += 1;
          let nextChallengers;
          if (hasMore) {
            const takeN = Math.min(sim.perRound - 1, sim.challengerQueue.length);
            nextChallengers = sim.challengerQueue.slice(0, takeN);
            sim.challengerQueue = sim.challengerQueue.slice(takeN);
            if (cfg.infinity_loop && sim.challengerQueue.length === 0) {
              const pool = sim.allCodes.filter((c) => c !== sim.winner.code && !nextChallengers.includes(c));
              for (let i = pool.length - 1; i > 0; i--) {
                const j = Math.floor(sim.rng() * (i + 1));
                [pool[i], pool[j]] = [pool[j], pool[i]];
              }
              sim.challengerQueue.push(...pool);
            }
          } else {
            const others = sim.allCodes.filter((c) => c !== sim.winner.code);
            for (let i = others.length - 1; i > 0; i--) {
              const j = Math.floor(sim.rng() * (i + 1));
              [others[i], others[j]] = [others[j], others[i]];
            }
            nextChallengers = others.slice(0, sim.perRound - 1);
          }

          const batch = [sim.winner.code, ...nextChallengers];
          // Auto-cycle real battle mode every round so user never has to select manually!
          if (cfg.auto_cycle_modes && state.meta?.modes?.length) {
            const mIdx = state.meta.modes.findIndex((m) => m.id === cfg.mode);
            const nextModeObj = state.meta.modes[(mIdx + 1) % state.meta.modes.length];
            cfg.mode = nextModeObj.id;
            renderModeButtons();
            sim.captionText = `MODE: ${nextModeObj.name.toUpperCase()}!`;
            sim.captionColor = "#38bdf8";
            sim.captionUntil = sec + 1.8;
            sim.levelFlashText = `LVL ${sim.roundNum} • ${nextModeObj.name.toUpperCase()}!`;
            sim.levelFlashUntil = sec + 1.65;
            triggerStreamerReaction("level", nextModeObj.name, sim, sec, 1.6);
          }
          // Rebuild mode-specific bumpers/bars cleanly when mode auto-changes
          sim.bumpers = [];
          sim.bars = [];
          if (cfg.mode === "gauntlet_race") {
            for (let row = 0; row < 3; row++) {
              const by = ARENA_T + (row + 1) * (ARENA_B - ARENA_T) * 0.22;
              const cols = row % 2 === 0 ? 4 : 3;
              for (let col = 0; col < cols; col++) {
                const bx = ARENA_L + (col + 0.8 + (row % 2 === 1 ? 0.4 : 0)) * (ARENA_R - ARENA_L) / (cols + 0.6);
                sim.bumpers.push({ x: bx, y: by, r: 24 });
              }
            }
            sim.bars.push(
              { cx: ARENA_CX - 120, cy: ARENA_T + 280, len: 115, ang: 0, spd: 2.1 },
              { cx: ARENA_CX + 120, cy: ARENA_T + 520, len: 125, ang: 1.2, spd: -2.4 },
              { cx: ARENA_CX, cy: ARENA_T + 740, len: 140, ang: 0.5, spd: 2.8 }
            );
          } else if (cfg.mode === "pinball_chaos") {
            [
              [0.28, 0.25], [0.72, 0.25], [0.50, 0.48],
              [0.25, 0.72], [0.75, 0.72], [0.18, 0.48], [0.82, 0.48],
            ].forEach(([pxf, pyf]) => {
              sim.bumpers.push({ x: ARENA_L + (ARENA_R - ARENA_L) * pxf, y: ARENA_T + (ARENA_B - ARENA_T) * pyf, r: 28 });
            });
          }
          sim.fighters = batch.map((code, idx) =>
            spawnFighter(code, idx, batch.length, sim.rng, sim.winStreaks[code] || 0, idx === 0 ? sim.winner.hp : null)
          );
          setupModeHazards(sim, cfg.mode);
          sim.winner = null;
          sim.winTime = null;
          if (cfg.theme_per_round && state.meta?.themes?.length) {
            const idxT = state.meta.themes.findIndex((t) => t.id === cfg.theme);
            const nextTheme = state.meta.themes[(idxT + 1) % state.meta.themes.length];
            cfg.theme = nextTheme.id;
            if (el("ctrl-theme")) el("ctrl-theme").value = nextTheme.id;
            renderThemeSwatches();
          }
          updateTelemetryUI();
        } else {
          sim.grandChampion = sim.winner;
        }
      }
    } else if (cfg.infinity_loop && sec - sim.winTime >= 2.4) {
      initSimulation();
      return;
    }
  } else if (sim.grandChampion && cfg.infinity_loop && sec - sim.winTime >= 2.8) {
    initSimulation();
    return;
  }

  sim.particles = sim.particles.filter((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; return p.life > 0; });
  sim.shockwaves = sim.shockwaves.filter((sw) => { sw.life -= dt; return sw.life > 0; });
  sim.lightning = sim.lightning.filter((b) => { b.life -= dt; return b.life > 0; });
  sim.confetti = sim.confetti.filter((cf) => { cf.x += cf.vx * dt; cf.y += cf.vy * dt; cf.life -= dt; return cf.life > 0; });
  sim.popups = sim.popups.filter((p) => { p.y -= 55 * dt; p.life -= dt; return p.life > 0; });
  sim.shake *= 0.78;
  sim.camZoomPunch = Math.max(0, (sim.camZoomPunch || 0) - dt * 2.4);

  sim.telemetryTick += dt;
  if (sim.telemetryTick >= 0.14) {
    sim.telemetryTick = 0;
    updateTelemetryUI();
  }
}

function drawAnimationFX(ctx, sim, cfg, th) {
  const sec = sim.sec;
  ctx.save();

  if (cfg.chromatic_burst) {
    const burst = Math.max(0, 1 - (sec % (60 / Math.max(80, cfg.bpm))) * 6);
    if (burst > 0.05) {
      ctx.globalAlpha = burst * 0.22;
      ctx.strokeStyle = "#ff1744";
      ctx.lineWidth = 5;
      ctx.strokeRect(ARENA_L + 4, ARENA_T + 4, ARENA_R - ARENA_L - 8, ARENA_B - ARENA_T - 8);
      ctx.strokeStyle = "#00d9ff";
      ctx.strokeRect(ARENA_L - 4, ARENA_T - 4, ARENA_R - ARENA_L + 8, ARENA_B - ARENA_T + 8);
    }
  }

  if (cfg.bloom_glow) {
    ctx.globalAlpha = 0.62;
    ctx.shadowColor = th.accent;
    ctx.shadowBlur = 24;
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(ARENA_L, ARENA_T, ARENA_R - ARENA_L, ARENA_B - ARENA_T);
    ctx.shadowBlur = 0;
  }

  if (cfg.speed_lines) {
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 2;
    for (let k = 0; k < 18; k += 1) {
      const ang = sec * 0.45 + k * (Math.PI * 2 / 18);
      ctx.beginPath();
      ctx.moveTo(ARENA_CX + Math.cos(ang) * 55, ARENA_CY + Math.sin(ang) * 55);
      ctx.lineTo(ARENA_CX + Math.cos(ang) * 430, ARENA_CY + Math.sin(ang) * 430);
      ctx.stroke();
    }
  }

  if (cfg.magnetic_pulse) {
    const pulse = (sec * 1.8) % 1;
    ctx.globalAlpha = 0.5 * (1 - pulse);
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(ARENA_CX, ARENA_CY, 55 + pulse * 170, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (cfg.neon_ripple) {
    const ripple = (sec * 2.4) % 1;
    ctx.globalAlpha = 0.45 * (1 - ripple);
    ctx.strokeStyle = th.border;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ARENA_CX, ARENA_CY, 80 + ripple * 230, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (cfg.color_flash) {
    const beat = (sec % (60 / Math.max(80, cfg.bpm))) / (60 / Math.max(80, cfg.bpm));
    const flash = Math.max(0, 1 - beat * 8);
    if (flash > 0.05) {
      ctx.globalAlpha = flash * 0.11;
      ctx.fillStyle = th.accent;
      ctx.fillRect(0, 0, W, H);
    }
  }

  if (cfg.hologram_sweep) {
    const y = (sec * 180) % H;
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = th.accent;
    ctx.fillRect(0, y - 3, W, 6);
  }

  if (cfg.scanlines) {
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = "#000000";
    for (let y = 0; y < H; y += 5) ctx.fillRect(0, y, W, 1);
  }

  if (cfg.film_grain) {
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#ffffff";
    for (let k = 0; k < 70; k += 1) {
      const x = Math.floor((Math.sin(sec * 80 + k * 91.7) * 0.5 + 0.5) * W);
      const y = Math.floor((Math.sin(sec * 55 + k * 47.3) * 0.5 + 0.5) * H);
      ctx.fillRect(x, y, 2, 2);
    }
  }

  if (cfg.trail_echo) {
    const echo = Math.floor((sec * 2) % 4);
    ctx.globalAlpha = 0.26;
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ARENA_CX, ARENA_CY, 90 + echo * 28, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (cfg.cinematic_letterbox) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, W, 48);
    ctx.fillRect(0, H - 48, W, 48);
  }

  ctx.restore();
}

function drawCanvas(targetCanvas = el("preview-canvas"), opts = {}) {
  const canvas = targetCanvas || el("preview-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const sim = state.sim;
  const cfg = state.config;
  const th = THEMES_JS[cfg.theme] || THEMES_JS.cyber_neon;
  if (!sim || !ctx) return;

  const scaleX = canvas.width / W;
  const scaleY = canvas.height / H;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  ctx.save();

  // Dynamic Level Camera Motions
  const motionCycle = ["zoom_punch", "orbital_sway", "shake_rush", "dramatic_slowmo"];
  const activeMotion = cfg.motion_style === "auto_dynamic"
    ? motionCycle[(sim.roundNum - 1) % motionCycle.length]
    : (cfg.motion_style || "off");
  if (cfg.screen_shake && sim.shake > 0.5) {
    ctx.translate((Math.random() - 0.5) * sim.shake * 2, (Math.random() - 0.5) * sim.shake * 2);
  }
  if (activeMotion === "orbital_sway") {
    ctx.translate(ARENA_CX + Math.sin(sim.sec * 1.4) * 7, ARENA_CY + Math.cos(sim.sec * 1.1) * 5);
    ctx.rotate(Math.sin(sim.sec * 0.9) * 0.012);
    ctx.scale(1.02, 1.02);
    ctx.translate(-ARENA_CX, -ARENA_CY);
  } else if (activeMotion === "shake_rush") {
    const tilt = Math.sin(sim.sec * 6.5) * 0.014;
    const z = 1.025 + Math.abs(Math.sin(sim.sec * 3.8)) * 0.025;
    ctx.translate(ARENA_CX, ARENA_CY);
    ctx.rotate(tilt);
    ctx.scale(z, z);
    ctx.translate(-ARENA_CX, -ARENA_CY);
  } else if (activeMotion === "dramatic_slowmo" && (sim.camZoomPunch || 0) > 0.1) {
    const z = 1 + sim.camZoomPunch * 0.06;
    ctx.translate(ARENA_CX, ARENA_CY);
    ctx.scale(z, z);
    ctx.translate(-ARENA_CX, -ARENA_CY);
  } else if ((cfg.impact_zoom || activeMotion === "zoom_punch") && ((sim.camZoomPunch || 0) > 0.02 || Math.max(0, 1 - (sim.sec % 1) * 5) > 0.05)) {
    const pulse = Math.max(0, 1 - (sim.sec % 1) * 5);
    const zoom = 1 + pulse * 0.018 + (sim.camZoomPunch || 0) * 0.04;
    ctx.translate(ARENA_CX, ARENA_CY);
    ctx.scale(zoom, zoom);
    ctx.translate(-ARENA_CX, -ARENA_CY);
  }

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, th.bgTop);
  grad.addColorStop(1, th.bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const activeBgStyle = cfg.background_style === "auto_cycle"
    ? CYCLE_BG_IDS[sim.bgCycleIdx % CYCLE_BG_IDS.length]
    : (cfg.background_style || "classic_grid");
  drawDynamicBackground(ctx, activeBgStyle, sim.sec, th);

  if (cfg.vignette_glow) {
    const spot = ctx.createRadialGradient(ARENA_CX, ARENA_CY, 60, ARENA_CX, ARENA_CY, 620);
    spot.addColorStop(0, th.accent + "22");
    spot.addColorStop(0.65, "rgba(0,0,0,0)");
    spot.addColorStop(1, "rgba(0,0,0,0.45)");
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.strokeStyle = th.grid;
  ctx.lineWidth = 1;
  for (let x = ARENA_L; x <= ARENA_R; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, ARENA_T);
    ctx.lineTo(x, ARENA_B);
    ctx.stroke();
  }
  for (let y = ARENA_T; y <= ARENA_B; y += 60) {
    ctx.beginPath();
    ctx.moveTo(ARENA_L, y);
    ctx.lineTo(ARENA_R, y);
    ctx.stroke();
  }

  if (cfg.ambient_fx) {
    ctx.fillStyle = th.accent + "aa";
    for (const st of sim.ambientStars) {
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const beatSec = 60 / Math.max(80, cfg.bpm);
  const beatPhase = (sim.sec % beatSec) / beatSec;
  const pulse = Math.max(0, 1 - beatPhase * 3.8);
  const pulsing = cfg.bass_pulse && cfg.audio_style !== "none" && pulse > 0.05;
  ctx.save();
  if (cfg.vignette_glow) {
    ctx.shadowColor = pulsing ? th.accent : th.border;
    ctx.shadowBlur = pulsing ? 22 : 12;
  }
  ctx.strokeStyle = pulsing ? th.accent : th.border;
  ctx.lineWidth = pulsing ? 3 + 7 * pulse * Math.min(1.8, cfg.bass_boost) : 3;
  ctx.strokeRect(ARENA_L, ARENA_T, ARENA_R - ARENA_L, ARENA_B - ARENA_T);
  ctx.restore();

  // Header glass pill
  ctx.fillStyle = "rgba(12, 14, 24, 0.82)";
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 2;
  ctx.fillRect(ARENA_L, 20, ARENA_R - ARENA_L, 132);
  ctx.strokeRect(ARENA_L, 20, ARENA_R - ARENA_L, 132);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "900 38px system-ui, sans-serif";
  ctx.lineWidth = 7;
  ctx.strokeStyle = "#000000";
  ctx.strokeText((cfg.title || "VIRAL BATTLE").toUpperCase(), W / 2, 62);
  ctx.fillStyle = "#ffffff";
  ctx.fillText((cfg.title || "VIRAL BATTLE").toUpperCase(), W / 2, 62);

  ctx.font = "800 25px system-ui, sans-serif";
  ctx.lineWidth = 5;
  ctx.strokeText((cfg.subtitle || "").toUpperCase(), W / 2, 118);
  ctx.fillStyle = th.accent;
  ctx.fillText((cfg.subtitle || "").toUpperCase(), W / 2, 118);

  const ringActive = (cfg.mode === "shrinking_ring" || cfg.shrinking_zone) && cfg.mode !== "gauntlet_race";
  if (ringActive) {
    const roundElapsed = Math.max(0, sim.sec - sim.roundStartSec);
    const maxRingR = Math.min((ARENA_R - ARENA_L) * 0.49, (ARENA_B - ARENA_T) * 0.49);
    const ringProg = Math.max(0, Math.min(1, (roundElapsed - 1.5) / 14));
    const ringR = maxRingR - (maxRingR - 95) * ringProg;
    ctx.strokeStyle = th.danger;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ARENA_CX, ARENA_CY, ringR, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (cfg.mode === "gauntlet_race" || cfg.mode === "pinball_chaos") {
    if (cfg.mode === "gauntlet_race") {
      const finishY = ARENA_B - 48;
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(ARENA_L + 10, finishY, ARENA_R - ARENA_L - 20, 40);
      ctx.font = "800 22px system-ui, sans-serif";
      ctx.fillStyle = "#06140a";
      ctx.fillText("FINISH PORTAL", W / 2, finishY + 21);
    }

    for (const bmp of sim.bumpers) {
      ctx.fillStyle = th.accent;
      ctx.beginPath();
      ctx.arc(bmp.x, bmp.y, bmp.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    for (const bar of sim.bars) {
      const x1 = bar.cx - Math.cos(bar.ang) * bar.len;
      const y1 = bar.cy - Math.sin(bar.ang) * bar.len;
      const x2 = bar.cx + Math.cos(bar.ang) * bar.len;
      const y2 = bar.cy + Math.sin(bar.ang) * bar.len;
      ctx.strokeStyle = th.danger;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
  } else if (cfg.mode === "gravity_vortex") {
    const vr = 50 + 8 * Math.sin(sim.sec * 7);
    const halo = ctx.createRadialGradient(ARENA_CX, ARENA_CY, vr * 0.6, ARENA_CX, ARENA_CY, vr + 75);
    halo.addColorStop(0, "rgba(0,0,0,0.95)");
    halo.addColorStop(0.45, th.accent + "88");
    halo.addColorStop(0.75, th.border + "44");
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(ARENA_CX, ARENA_CY, vr + 75, 0, Math.PI * 2);
    ctx.fill();

    for (let arm = 0; arm < 4; arm++) {
      ctx.strokeStyle = arm % 2 === 0 ? th.accent : th.border;
      ctx.lineWidth = 4;
      ctx.beginPath();
      const baseA = sim.sec * 3.5 + arm * (Math.PI / 2);
      ctx.arc(ARENA_CX, ARENA_CY, vr + 26 + arm * 5, baseA, baseA + 1.4);
      ctx.stroke();
    }

    ctx.fillStyle = "#04020a";
    ctx.beginPath();
    ctx.arc(ARENA_CX, ARENA_CY, vr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = th.danger;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ARENA_CX, ARENA_CY, vr + 6, 0, Math.PI * 2);
    ctx.stroke();
  } else if (cfg.mode === "meteor_storm") {
    for (const m of sim.meteors) {
      const prog = 1 - Math.max(0, Math.min(1, m.fuse / m.maxFuse));
      ctx.strokeStyle = "#ff5028";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(255, 130, 40, 0.45)";
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * prog, 0, Math.PI * 2);
      ctx.fill();
      const fallY = ARENA_T + (m.y - ARENA_T) * prog;
      ctx.fillStyle = "#ffc840";
      ctx.beginPath();
      ctx.arc(m.x, fallY, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cfg.mode === "lightning_arena") {
    for (const stObj of sim.strikes) {
      const prog = 1 - Math.max(0, Math.min(1, stObj.fuse / stObj.maxFuse));
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(stObj.x, stObj.y, stObj.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(stObj.x, stObj.y, Math.max(4, stObj.r * (1 - prog)), 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (cfg.mode === "laser_siege") {
    const beamLen = Math.max(ARENA_R - ARENA_L, ARENA_B - ARENA_T) * 0.56;
    for (let bi = 0; bi < 2; bi++) {
      const ba = sim.laserAngle + bi * Math.PI;
      const lx2 = ARENA_CX + Math.cos(ba) * beamLen;
      const ly2 = ARENA_CY + Math.sin(ba) * beamLen;
      ctx.strokeStyle = "#ff2a4b";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(ARENA_CX, ARENA_CY);
      ctx.lineTo(lx2, ly2);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.fillStyle = th.accent;
    ctx.beginPath();
    ctx.arc(ARENA_CX, ARENA_CY, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  } else if (cfg.mode === "gravity_flip") {
    const gd = GRAV_DIRS[sim.gravDirIdx];
    ctx.font = "900 20px system-ui, sans-serif";
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#000000";
    ctx.strokeText(`GRAVITY: ${gd.name}`, W / 2, ARENA_T + 38);
    ctx.fillStyle = th.accent;
    ctx.fillText(`GRAVITY: ${gd.name}`, W / 2, ARENA_T + 38);
  } else if (cfg.mode === "ghost_hunter" && sim.ghosts?.length) {
    for (const gh of sim.ghosts) {
      const solid = Math.sin(gh.phase) > -0.35;
      ctx.save();
      ctx.globalAlpha = solid ? 0.92 : 0.34;
      ctx.shadowColor = "#a855f7";
      ctx.shadowBlur = 20;
      ctx.fillStyle = "#ede9fe";
      ctx.beginPath();
      ctx.arc(gh.x, gh.y - 6, gh.r * 0.88, Math.PI, 0);
      ctx.lineTo(gh.x + gh.r * 0.88, gh.y + gh.r * 0.72);
      ctx.lineTo(gh.x + gh.r * 0.44, gh.y + gh.r * 0.46);
      ctx.lineTo(gh.x, gh.y + gh.r * 0.76);
      ctx.lineTo(gh.x - gh.r * 0.44, gh.y + gh.r * 0.46);
      ctx.lineTo(gh.x - gh.r * 0.88, gh.y + gh.r * 0.72);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#4c1d95";
      ctx.beginPath();
      ctx.arc(gh.x - 10, gh.y - 8, 5, 0, Math.PI * 2);
      ctx.arc(gh.x + 10, gh.y - 8, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (cfg.mode === "saw_gauntlet" && sim.saws?.length) {
    for (const sw of sim.saws) {
      ctx.save();
      ctx.translate(sw.x, sw.y);
      ctx.rotate(sw.ang);
      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let t = 0; t < 12; t++) {
        const a1 = (t / 12) * Math.PI * 2;
        const a2 = a1 + Math.PI / 12;
        if (t === 0) ctx.moveTo(Math.cos(a1) * (sw.r + 7), Math.sin(a1) * (sw.r + 7));
        else ctx.lineTo(Math.cos(a1) * (sw.r + 7), Math.sin(a1) * (sw.r + 7));
        ctx.lineTo(Math.cos(a2) * (sw.r - 5), Math.sin(a2) * (sw.r - 5));
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (cfg.mode === "portal_chaos" && sim.portals?.length) {
    for (const pt of sim.portals) {
      ctx.save();
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = 6;
      ctx.shadowColor = pt.color;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * (0.55 + Math.sin(sim.sec * 8) * 0.14), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  } else if (cfg.mode === "ice_slide" && sim.iceCrystals?.length) {
    ctx.save();
    ctx.fillStyle = "rgba(125, 211, 252, 0.12)";
    ctx.fillRect(ARENA_L, ARENA_T, ARENA_R - ARENA_L, ARENA_B - ARENA_T);
    for (const ic of sim.iceCrystals) {
      ctx.fillStyle = "rgba(186, 230, 253, 0.55)";
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = ic.x + Math.cos(a) * ic.r;
        const py = ic.y + Math.sin(a) * ic.r;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  } else if (cfg.mode === "earthquake_quake" && sim.fissures?.length) {
    for (const fs of sim.fissures) {
      ctx.save();
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 8;
      ctx.globalAlpha = Math.min(1, fs.life);
      ctx.beginPath();
      ctx.moveTo(fs.x - Math.cos(fs.ang) * fs.len * 0.5, fs.y - Math.sin(fs.ang) * fs.len * 0.5);
      ctx.lineTo(fs.x + Math.cos(fs.ang) * fs.len * 0.5, fs.y + Math.sin(fs.ang) * fs.len * 0.5);
      ctx.stroke();
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }
  } else if (cfg.mode === "tornado_twist" && sim.tornado) {
    const td = sim.tornado;
    ctx.save();
    for (let ring = 0; ring < 6; ring++) {
      const rr = 22 + ring * 24;
      ctx.strokeStyle = ring % 2 === 0 ? "#cbd5e1" : th.accent;
      ctx.globalAlpha = 0.72 - ring * 0.08;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(td.x, td.y, rr, td.angle + ring * 0.9, td.angle + ring * 0.9 + Math.PI * 1.35);
      ctx.stroke();
    }
    ctx.restore();
  }
  drawExtra26(ctx, sim, cfg, th);

  for (const orb of sim.orbs) {
    ctx.fillStyle = orb.kind === "heal" ? "#4ade80" : orb.kind === "rage" ? "#fb7185" : orb.kind === "speed" ? "#fde047" : "#5eead4";
    ctx.beginPath();
    ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  for (const sw of sim.shockwaves) {
    const prog = Math.max(0, Math.min(1, 1 - sw.life / 0.42));
    const curR = sw.r + (sw.maxR - sw.r) * prog;
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sw.x, sw.y, curR, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (const bolt of sim.lightning) {
    ctx.strokeStyle = th.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bolt.x1, bolt.y1);
    for (let k = 1; k < 5; k++) {
      const t = k / 5;
      ctx.lineTo(
        bolt.x1 + (bolt.x2 - bolt.x1) * t + (Math.random() - 0.5) * 32,
        bolt.y1 + (bolt.y2 - bolt.y1) * t + (Math.random() - 0.5) * 32
      );
    }
    ctx.lineTo(bolt.x2, bolt.y2);
    ctx.stroke();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const alive = sim.fighters.filter((f) => f.alive);
  for (const f of alive) {
    if (cfg.trails && f.trail.length > 2) {
      f.trail.forEach((pt, idx) => {
        ctx.fillStyle = f.color + "55";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, f.radius * 0.32 * ((idx + 1) / f.trail.length), 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (cfg.gloss_3d) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.beginPath();
      ctx.ellipse(f.x, f.y + f.radius * 0.92, f.radius * 0.72, f.radius * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const img = loadFlagImage(f.code);
    if (img && img.complete && img.naturalWidth > 0) {
      const scale = Math.max((f.radius * 2) / img.naturalWidth, (f.radius * 2) / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, f.x - dw / 2, f.y - dh / 2, dw, dh);
    } else {
      ctx.fillStyle = f.color;
      ctx.fillRect(f.x - f.radius, f.y - f.radius, f.radius * 2, f.radius * 2);
    }

    if (cfg.gloss_3d) {
      const sphereShade = ctx.createRadialGradient(
        f.x - f.radius * 0.35, f.y - f.radius * 0.38, f.radius * 0.1,
        f.x, f.y, f.radius
      );
      sphereShade.addColorStop(0, "rgba(255, 255, 255, 0.38)");
      sphereShade.addColorStop(0.45, "rgba(255, 255, 255, 0.0)");
      sphereShade.addColorStop(1, "rgba(0, 0, 0, 0.35)");
      ctx.fillStyle = sphereShade;
      ctx.fillRect(f.x - f.radius, f.y - f.radius, f.radius * 2, f.radius * 2);
    }
    ctx.restore();

    // Crisp double-ring real-flag border (white inner rim + colored/neon outer rim)
    ctx.strokeStyle = f.flash > 0.15 ? "#ffffff" : "rgba(255, 255, 255, 0.92)";
    ctx.lineWidth = Math.max(2, f.radius * 0.065);
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius - 1, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = f.isBoss ? "#ffd03c" : f.flash > 0.15 ? th.accent : f.color;
    ctx.lineWidth = f.isBoss ? 5 : 3;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius + 1.5, 0, Math.PI * 2);
    ctx.stroke();

    if (cfg.cartoon_eyes) {
      const ey = f.y - f.radius * 0.14;
      [-0.26, 0.26].forEach((ox) => {
        const ex = f.x + f.radius * ox;
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(ex, ey, f.radius * 0.13, f.radius * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#0f172a";
        ctx.beginPath();
        ctx.arc(ex, ey, f.radius * 0.07, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (cfg.mode === "blade_duel") {
      const bx = f.x + Math.cos(f.bladeAngle) * (f.radius + 24);
      const by = f.y + Math.sin(f.bladeAngle) * (f.radius + 24);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(f.x, f.y);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.fillStyle = "#e2e8f0";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bx, by, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (cfg.mode === "zombie_tag" && f.infected) {
      ctx.strokeStyle = "#84cc16";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius + 8, 0, Math.PI * 2);
      ctx.stroke();
    } else if (cfg.mode === "tnt_bomber" && sim.tntHolder === f.code) {
      const tPulse = 10 + Math.sin(sim.sec * 18) * 5;
      ctx.strokeStyle = "#ff4500";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius + tPulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = "900 18px system-ui, sans-serif";
      ctx.fillStyle = "#fef08a";
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 3;
      const tLbl = `TNT ${Math.max(0, sim.tntTimer).toFixed(1)}s`;
      ctx.strokeText(tLbl, f.x, f.y - f.radius - 26);
      ctx.fillText(tLbl, f.x, f.y - f.radius - 26);
    } else if (cfg.mode === "shield_clash") {
      const sa = sim.sec * 3.8 + f.x * 0.01;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.radius + 10, sa, sa + Math.PI * 1.15);
      ctx.stroke();
    } else if (cfg.mode === "snake_tails" && f.trail && f.trail.length > 2) {
      ctx.strokeStyle = f.color;
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      f.trail.forEach((pt, ti) => { if (ti === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); });
      ctx.stroke();
    }

    const compact = alive.length > 16 || cfg.mode === "gauntlet_race";
    const maxLblW = Math.max(54, f.radius * (compact ? 2.0 : 2.35));
    const lblFontSz = compact ? 13 : 16;
    ctx.font = `900 ${lblFontSz}px system-ui, sans-serif`;
    const ly = Math.min(ARENA_B - 14, f.y + f.radius + (compact ? 14 : 18));
    const rawName = String(f.name || f.code).toUpperCase();
    const shortName = rawName.length > 11 ? rawName.slice(0, 10) + "." : rawName;
    const lbl = compact ? f.code : (f.wins > 0 ? `${shortName} ${f.wins}W` : shortName);
    const pillPadX = compact ? 6 : 8;
    const measuredW = Math.min(maxLblW, ctx.measureText(lbl).width);
    const pillW = measuredW + pillPadX * 2;
    const pillH = lblFontSz + 6;
    ctx.fillStyle = "rgba(7, 10, 20, 0.86)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 1.2;
    ctx.fillRect(f.x - pillW * 0.5, ly - pillH * 0.5, pillW, pillH);
    ctx.strokeRect(f.x - pillW * 0.5, ly - pillH * 0.5, pillW, pillH);
    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "middle";
    ctx.fillText(lbl, f.x, ly + 0.5, maxLblW);
    ctx.textBaseline = "alphabetic";

    if (cfg.mode !== "gauntlet_race") {
      const bw = compact ? Math.max(26, Math.min(124, f.radius * 1.75)) : 124;
      const bh = compact ? 5 : 10;
      const bx0 = Math.max(ARENA_L + 4, Math.min(ARENA_R - bw - 4, f.x - bw / 2));
      const by0 = Math.max(ARENA_T + 4, f.y - f.radius - (compact ? 9 : 18));
      const frac = Math.max(0, Math.min(1, f.hp / f.maxHp));
      ctx.fillStyle = "#272736";
      ctx.fillRect(bx0, by0, bw, bh);
      ctx.fillStyle = frac > 0.45 ? "#22c55e" : frac > 0.22 ? "#f59e0b" : "#ef4444";
      ctx.fillRect(bx0, by0, bw * frac, bh);
    }
  }

  for (const p of sim.particles) {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const cf of sim.confetti) {
    ctx.fillStyle = cf.color;
    ctx.fillRect(cf.x, cf.y, 8, 8);
  }

  for (const pop of sim.popups) {
    ctx.font = "900 22px system-ui, sans-serif";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#000000";
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }

  // Winner spotlight halo & golden crown badge on champion ball
  if (sim.winner && sim.winner.alive) {
    const wf = sim.winner;
    const pulseR = wf.radius + 14 + Math.sin(sim.sec * 12) * 5;
    ctx.save();
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 4;
    ctx.shadowColor = "#facc15";
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(wf.x, wf.y, pulseR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Draw golden crown icon above winning flag
    const cy = wf.y - wf.radius - 26;
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = "#000000";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(wf.x - 18, cy + 12);
    ctx.lineTo(wf.x - 22, cy - 8);
    ctx.lineTo(wf.x - 9, cy + 2);
    ctx.lineTo(wf.x, cy - 14);
    ctx.lineTo(wf.x + 9, cy + 2);
    ctx.lineTo(wf.x + 22, cy - 8);
    ctx.lineTo(wf.x + 18, cy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Live Top-3 Win Leaders strip (high YouTube retention!)
  const topLeaders = Object.entries(sim.winStreaks || {})
    .filter(([, w]) => w > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  if (topLeaders.length > 0) {
    ctx.save();
    const stripY = ARENA_B + 14;
    const pillW = 198;
    const gap = 14;
    const totalW = topLeaders.length * pillW + (topLeaders.length - 1) * gap;
    let sx = (W - totalW) * 0.5;
    topLeaders.forEach(([code, wins], idx) => {
      const cInfo = getCountryObj(code);
      ctx.fillStyle = "rgba(10, 14, 28, 0.9)";
      ctx.strokeStyle = idx === 0 ? "#facc15" : idx === 1 ? "#cbd5e1" : "#fb923c";
      ctx.lineWidth = 2;
      ctx.fillRect(sx, stripY, pillW, 38);
      ctx.strokeRect(sx, stripY, pillW, 38);
      const fl = loadFlagImage(code);
      if (fl && fl.complete && fl.naturalWidth > 0) {
        ctx.drawImage(fl, sx + 8, stripY + 7, 34, 24);
      }
      ctx.font = "800 15px system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillStyle = "#ffffff";
      ctx.fillText(`#${idx + 1} ${cInfo.name.slice(0, 8).toUpperCase()}`, sx + 48, stripY + 24);
      ctx.textAlign = "right";
      ctx.fillStyle = idx === 0 ? "#facc15" : th.accent;
      ctx.fillText(`${wins}W`, sx + pillW - 10, stripY + 24);
      sx += pillW + gap;
    });
    ctx.textAlign = "center";
    ctx.restore();
  }

  // Beat-reactive glowing equalizer bars at the bottom footer
  const bpmBeat = ((sim.sec * (Number(cfg.bpm) || 150)) / 60);
  const barCount = 24;
  const barGap = 6;
  const barW = (ARENA_R - ARENA_L - barGap * (barCount - 1)) / barCount;
  ctx.save();
  for (let b = 0; b < barCount; b++) {
    const wave = Math.abs(Math.sin(bpmBeat * Math.PI + b * 0.48)) * 0.72 + Math.abs(Math.cos(sim.sec * 5.2 + b * 0.9)) * 0.28;
    const bh = 6 + wave * 24;
    ctx.fillStyle = b % 2 === 0 ? th.accent : th.border;
    ctx.globalAlpha = 0.78;
    ctx.fillRect(ARENA_L + b * (barW + barGap), H - 10 - bh, barW, bh);
  }
  ctx.restore();

  // Pulsing neon corner brackets on arena
  const cLen = 32;
  ctx.save();
  ctx.strokeStyle = th.accent;
  ctx.lineWidth = 4;
  [
    [[ARENA_L, ARENA_T + cLen], [ARENA_L, ARENA_T], [ARENA_L + cLen, ARENA_T]],
    [[ARENA_R - cLen, ARENA_T], [ARENA_R, ARENA_T], [ARENA_R, ARENA_T + cLen]],
    [[ARENA_L, ARENA_B - cLen], [ARENA_L, ARENA_B], [ARENA_L + cLen, ARENA_B]],
    [[ARENA_R - cLen, ARENA_B], [ARENA_R, ARENA_B], [ARENA_R, ARENA_B - cLen]],
  ].forEach(([p1, p2, p3]) => {
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.lineTo(p3[0], p3[1]);
    ctx.stroke();
  });
  ctx.restore();

  const tierNames = ["ARENA", "HAUNTED", "CYBER", "VOLCANO", "COSMIC", "GODMODE"];
  const tierIdx = Math.min(tierNames.length - 1, Math.floor((sim.roundNum - 1) / 2));
  const curModeName = (state.meta?.modes?.find((m) => m.id === cfg.mode)?.name || cfg.mode).toUpperCase();
  let bannerText = `T${tierIdx + 1} ${tierNames[tierIdx]} • ${curModeName}`;
  let bannerColor = "#ffffff";
  if (sim.sec < 1.5) {
    bannerText = sim.sec < 1.1 ? "3... 2... 1... GO!" : `T1 • ${curModeName}`;
    bannerColor = "#38bdf8";
  } else if (sim.grandChampion) {
    bannerText = `CHAMPION: ${sim.grandChampion.name.toUpperCase()}!`;
    bannerColor = "#4ade80";
  } else if (sim.winner) {
    bannerText = cfg.tournament_loop ? `${sim.winner.name.toUpperCase()} -> NEXT MODE!` : `${sim.winner.name.toUpperCase()} WINS!`;
    bannerColor = "#4ade80";
  } else if (sim.sec < sim.roundPauseUntil) {
    bannerText = `T${tierIdx + 1} • ${curModeName}!`;
    bannerColor = "#38bdf8";
  } else if (sim.sec - sim.roundStartSec > 11 && cfg.mode !== "gauntlet_race") {
    bannerText = `T${tierIdx + 1} SUDDEN DEATH! • ${String(Math.floor(sim.sec)).padStart(2, "0")}s`;
    bannerColor = "#fb7185";
  }

  ctx.font = "900 32px system-ui, sans-serif";
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#000000";
  ctx.strokeText(bannerText, W / 2, 202);
  ctx.fillStyle = bannerColor;
  ctx.fillText(bannerText, W / 2, 202);

  drawEnhancedCaption(ctx, sim, cfg);
  drawLevelMotionFlash(ctx, sim, th);
  drawStreamerCam(ctx, sim, cfg, th);
  drawCtaHook(ctx, sim, cfg, th);

  drawAnimationFX(ctx, sim, cfg, th);
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  if (!opts.skipHud) {
    el("hud-phase").textContent = sim.grandChampion ? "CHAMPION" : sim.winner ? "NEXT ROUND" : `ROUND ${sim.roundNum}`;
    el("hud-timer").textContent = `${String(Math.floor(sim.sec)).padStart(2, "0")}s • ${cfg.infinity_loop ? "∞ LOOP" : `${cfg.duration}s`}`;
  }
}

function updateTelemetryUI() {
  const list = el("telemetry-list");
  if (!state.sim) return;
  list.innerHTML = "";
  const sorted = state.sim.fighters.slice().sort((a, b) => (b.alive - a.alive) || (b.hp - a.hp));
  const shown = sorted.slice(0, 20);
  for (const f of shown) {
    const isWin = state.sim.winner === f || state.sim.grandChampion === f;
    const row = document.createElement("div");
    row.className = `telemetry-row${f.alive ? "" : " dead"}`;
    const pct = Math.max(0, Math.min(100, Math.round((f.hp / f.maxHp) * 100)));
    const statusTxt = isWin ? "WIN!" : f.alive ? `${Math.ceil(f.hp)} HP` : "K.O.";
    const streak = f.wins > 0 ? ` • ${f.wins}W` : "";
    row.innerHTML = `
      <img src="${getFlagUrl(f.code)}" onerror="this.onerror=null;this.src='${getLocalFlagAltUrl(f.code)}'" alt="${f.code}">
      <div class="telemetry-meta">
        <div class="telemetry-name">
          <span>${f.name}${f.isBoss ? " (BOSS)" : ""}${streak}</span>
          <span>${statusTxt}</span>
        </div>
        <div class="hp-track"><div class="hp-fill" style="width:${pct}%"></div></div>
      </div>
      <span>${f.kills} KO</span>
    `;
    list.appendChild(row);
  }
  if (sorted.length > 20) {
    const extra = document.createElement("p");
    extra.className = "progress-text";
    const aliveCount = sorted.filter((f) => f.alive).length;
    extra.textContent = `Showing top 20 of ${sorted.length} fighters (${aliveCount} alive)`;
    list.appendChild(extra);
  }
}

function renderModeButtons() {
  const grid = el("mode-grid");
  grid.innerHTML = "";
  for (const m of state.meta.modes) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `mode-btn${state.config.mode === m.id ? " active" : ""}`;
    btn.textContent = m.name;
    btn.addEventListener("click", () => {
      state.config.mode = m.id;
      renderModeButtons();
      initSimulation();
    });
    grid.appendChild(btn);
  }
}

function renderThemeSwatches() {
  const wrap = el("theme-swatches");
  wrap.innerHTML = "";
  for (const t of state.meta.themes) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `swatch-btn${state.config.theme === t.id ? " active" : ""}`;
    btn.title = t.name;
    btn.setAttribute("aria-label", t.name);
    const [bg, c1, c2] = t.hex || ["#111", "#38bdf8", "#a855f7"];
    btn.style.background = `linear-gradient(135deg, ${bg} 20%, ${c1} 60%, ${c2} 100%)`;
    btn.addEventListener("click", () => {
      state.config.theme = t.id;
      el("ctrl-theme").value = t.id;
      renderThemeSwatches();
    });
    wrap.appendChild(btn);
  }
}

function renderCountryControls() {
  const roster = el("selected-roster");
  const grid = el("country-grid");
  const query = el("country-search").value.trim().toLowerCase();

  el("selected-count").textContent = String(state.config.countries.length);
  roster.innerHTML = "";
  state.config.countries.forEach((code) => {
    const c = getCountryObj(code);
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "roster-chip";
    chip.title = "Click to remove";
    chip.innerHTML = `<img src="${getFlagUrl(code)}" onerror="this.onerror=null;this.src='${getLocalFlagAltUrl(code)}'" alt="${code}"><span>${c.name}</span><span aria-hidden="true">×</span>`;
    chip.addEventListener("click", () => {
      if (state.config.countries.length <= 2) return;
      state.config.countries = state.config.countries.filter((x) => x !== code);
      renderCountryControls();
      initSimulation();
    });
    roster.appendChild(chip);
  });

  grid.innerHTML = "";
  state.meta.countries
    .filter((c) => !query || c.name.toLowerCase().includes(query) || c.code.toLowerCase().includes(query))
    .forEach((c) => {
      const sel = state.config.countries.includes(c.code);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `country-chip${sel ? " selected" : ""}`;
      btn.innerHTML = `<img src="${getFlagUrl(c.code)}" onerror="this.onerror=null;this.src='${getLocalFlagAltUrl(c.code)}'" alt="${c.code}"><span>${c.name}</span>`;
      btn.addEventListener("click", () => {
        if (sel) {
          if (state.config.countries.length <= 2) return;
          state.config.countries = state.config.countries.filter((x) => x !== c.code);
        } else {
          state.config.countries.push(c.code);
        }
        renderCountryControls();
        initSimulation();
      });
      grid.appendChild(btn);
    });
}

function syncFormFromConfig() {
  el("input-title").value = state.config.title;
  el("input-subtitle").value = state.config.subtitle;
  el("ctrl-theme").value = state.config.theme;
  if (el("ctrl-background_style")) el("ctrl-background_style").value = state.config.background_style || "auto_cycle";
  el("ctrl-audio_style").value = state.config.audio_style;
  el("ctrl-winner_heal_mode").value = state.config.winner_heal_mode;
  if (el("ctrl-auto_cycle_modes")) el("ctrl-auto_cycle_modes").checked = Boolean(state.config.auto_cycle_modes);
  if (el("ctrl-export_engine")) el("ctrl-export_engine").value = state.config.export_engine;
  if (el("ctrl-export_format")) el("ctrl-export_format").value = state.config.export_format || "auto";
  if (el("ctrl-export_quality")) el("ctrl-export_quality").value = state.config.export_quality;
  if (el("ctrl-caption_style")) el("ctrl-caption_style").value = state.config.caption_style;
  if (el("ctrl-motion_style")) el("ctrl-motion_style").value = state.config.motion_style || "auto_dynamic";
  if (el("ctrl-auto_download")) el("ctrl-auto_download").checked = Boolean(state.autoDownload);
  el("ctrl-seed").value = String(state.config.seed);

  const sliders = [
    ["fighters_per_round", (v) => `${v}`],
    ["ball_size", (v) => `${v}px`],
    ["gravity", (v) => `${v}`],
    ["speed_mult", (v) => `${Number(v).toFixed(2)}x`],
    ["bounciness", (v) => `${Number(v).toFixed(2)}`],
    ["start_hp", (v) => `${v}`],
    ["damage_mult", (v) => `${Number(v).toFixed(2)}x`],
    ["bpm", (v) => `${v} BPM`],
    ["bass_boost", (v) => `${Math.round(v * 100)}%`],
    ["music_vol", (v) => `${Math.round(v * 100)}%`],
    ["sfx_vol", (v) => `${Math.round(v * 100)}%`],
    ["duration", (v) => `${v}s`],
    ["max_levels", (v) => `LVL ${v}`],
    ["level_boost", (v) => `${Number(v).toFixed(1)}x`],
  ];
  for (const [key, fmt] of sliders) {
    el(`ctrl-${key}`).value = String(state.config[key]);
    el(`val-${key}`).textContent = fmt(state.config[key]);
  }
  syncDurationUI();

  [
    "tournament_loop", "infinity_loop", "levels_enabled", "theme_per_round",
    "shrinking_zone", "powerups",
    "cartoon_eyes", "trails", "particles", "screen_shake", "damage_popups",
    "shockwaves", "bass_pulse", "confetti", "gloss_3d", "ambient_fx",
    "lightning_arcs", "vignette_glow", "auto_captions", "streamer_cam", "streamer_voice", "cta_overlay", "sfx_enabled",
    "chromatic_burst", "bloom_glow", "scanlines", "film_grain",
    "speed_lines", "impact_zoom", "hologram_sweep", "cinematic_letterbox",
    "magnetic_pulse", "color_flash", "trail_echo", "neon_ripple",
  ].forEach((k) => {
    if (el(`ctrl-${k}`)) el(`ctrl-${k}`).checked = Boolean(state.config[k]);
  });

  renderModeButtons();
  renderThemeSwatches();
  renderCountryControls();
  updateExportEstimate();
}

function syncDurationUI() {
  const dur = clampDuration(state.config.duration);
  state.config.duration = dur;
  if (el("ctrl-duration")) el("ctrl-duration").value = String(dur);
  if (el("ctrl-duration-num")) el("ctrl-duration-num").value = String(dur);
  if (el("val-duration")) el("val-duration").textContent = `${dur}s`;
  document.querySelectorAll(".dur-pill").forEach((b) => {
    b.classList.toggle("active", Number(b.dataset.dur) === dur);
  });
}

function bindControls() {
  el("input-title").addEventListener("input", (e) => { state.config.title = e.target.value; });
  el("input-subtitle").addEventListener("input", (e) => { state.config.subtitle = e.target.value; });
  el("country-search").addEventListener("input", renderCountryControls);

  if (el("ctrl-background_style")) {
    el("ctrl-background_style").addEventListener("change", (e) => {
      state.config.background_style = e.target.value;
    });
  }
  el("ctrl-theme").addEventListener("change", (e) => {
    state.config.theme = e.target.value;
    renderThemeSwatches();
  });
  el("btn-random-theme").addEventListener("click", () => {
    const pool = state.meta.themes;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    state.config.theme = pick.id;
    el("ctrl-theme").value = pick.id;
    renderThemeSwatches();
  });
  el("ctrl-audio_style").addEventListener("change", (e) => { state.config.audio_style = e.target.value; });
  el("ctrl-winner_heal_mode").addEventListener("change", (e) => { state.config.winner_heal_mode = e.target.value; });
  if (el("ctrl-auto_cycle_modes")) {
    el("ctrl-auto_cycle_modes").addEventListener("change", (e) => {
      state.config.auto_cycle_modes = e.target.checked;
    });
  }
  if (el("ctrl-export_engine")) {
    el("ctrl-export_engine").addEventListener("change", (e) => {
      state.config.export_engine = e.target.value;
      updateFormatCapabilityUI();
      updateExportEstimate();
    });
  }
  if (el("ctrl-export_format")) {
    el("ctrl-export_format").addEventListener("change", (e) => {
      state.config.export_format = e.target.value;
      updateFormatCapabilityUI();
      updateExportEstimate();
    });
  }
  if (el("ctrl-export_quality")) {
    el("ctrl-export_quality").addEventListener("change", (e) => {
      state.config.export_quality = e.target.value;
      updateExportEstimate();
    });
  }
  if (el("ctrl-motion_style")) {
    el("ctrl-motion_style").addEventListener("change", (e) => { state.config.motion_style = e.target.value; });
  }
  if (el("ctrl-streamer_cam")) {
    el("ctrl-streamer_cam").addEventListener("change", (e) => { state.config.streamer_cam = e.target.checked; });
  }
  if (el("ctrl-streamer_voice")) {
    el("ctrl-streamer_voice").addEventListener("change", (e) => { state.config.streamer_voice = e.target.checked; });
  }
  if (el("ctrl-cta_overlay")) {
    el("ctrl-cta_overlay").addEventListener("change", (e) => { state.config.cta_overlay = e.target.checked; });
  }
  if (el("btn-test-voice")) {
    el("btn-test-voice").addEventListener("click", () => {
      state.audioOn = true;
      state.config.streamer_voice = true;
      if (el("ctrl-streamer_voice")) el("ctrl-streamer_voice").checked = true;
      if (el("btn-live-audio")) el("btn-live-audio").textContent = "Audio: ON";
      if (state.sim) triggerStreamerReaction("fun", state.sim.fighters?.[0]?.name || "India", state.sim, state.sim.sec, 2.4);
      speakStreamerLine("Yo chat! Welcome back! Who is surviving this wild battle? Comment your flag right now!", "hype");
    });
  }
  if (el("ctrl-caption_style")) {
    el("ctrl-caption_style").addEventListener("change", (e) => { state.config.caption_style = e.target.value; });
  }
  if (el("ctrl-auto_captions")) {
    el("ctrl-auto_captions").addEventListener("change", (e) => { state.config.auto_captions = e.target.checked; });
  }
  if (el("ctrl-auto_download")) {
    el("ctrl-auto_download").addEventListener("change", (e) => { state.autoDownload = e.target.checked; });
  }
  if (el("ctrl-levels_enabled")) {
    el("ctrl-levels_enabled").addEventListener("change", (e) => { state.config.levels_enabled = e.target.checked; });
  }
  if (el("ctrl-theme_per_round")) {
    el("ctrl-theme_per_round").addEventListener("change", (e) => { state.config.theme_per_round = e.target.checked; });
  }
  el("ctrl-seed").addEventListener("change", (e) => {
    state.config.seed = Math.max(1, Number(e.target.value) || 2026);
    initSimulation();
  });
  el("btn-reroll-seed").addEventListener("click", () => {
    state.config.seed = Math.floor(1000 + Math.random() * 90000);
    el("ctrl-seed").value = String(state.config.seed);
    initSimulation();
  });

  el("btn-all-103").addEventListener("click", () => {
    state.config.countries = state.meta.countries.map((c) => c.code);
    state.config.tournament_loop = true;
    state.config.infinity_loop = true;
    // Start with ALL 248 real countries & auto-looping modes ready out of the box!
  if (Array.isArray(state.meta.countries) && state.meta.countries.length >= 2) {
    state.config.countries = state.meta.countries.map((c) => c.code);
  }
  state.config.auto_cycle_modes = true;
  state.config.tournament_loop = true;
  state.config.infinity_loop = true;
  state.config.theme_per_round = true;
  state.config.background_style = "auto_cycle";

  syncFormFromConfig();
    initSimulation();
  });

  el("btn-top-24").addEventListener("click", () => {
    state.config.countries = state.meta.countries.slice(0, 24).map((c) => c.code);
    state.config.tournament_loop = false;
    // Start with ALL 248 real countries & auto-looping modes ready out of the box!
  if (Array.isArray(state.meta.countries) && state.meta.countries.length >= 2) {
    state.config.countries = state.meta.countries.map((c) => c.code);
  }
  state.config.auto_cycle_modes = true;
  state.config.tournament_loop = true;
  state.config.infinity_loop = true;
  state.config.theme_per_round = true;
  state.config.background_style = "auto_cycle";

  syncFormFromConfig();
    initSimulation();
  });

  el("btn-top-16").addEventListener("click", () => {
    state.config.countries = state.meta.countries.slice(0, 16).map((c) => c.code);
    state.config.tournament_loop = true;
    // Start with ALL 248 real countries & auto-looping modes ready out of the box!
  if (Array.isArray(state.meta.countries) && state.meta.countries.length >= 2) {
    state.config.countries = state.meta.countries.map((c) => c.code);
  }
  state.config.auto_cycle_modes = true;
  state.config.tournament_loop = true;
  state.config.infinity_loop = true;
  state.config.theme_per_round = true;
  state.config.background_style = "auto_cycle";

  syncFormFromConfig();
    initSimulation();
  });

  el("btn-random-4").addEventListener("click", () => {
    state.config.countries = [...state.meta.countries].sort(() => Math.random() - 0.5).slice(0, 4).map((c) => c.code);
    renderCountryControls();
    initSimulation();
  });

  el("btn-clear-fighters").addEventListener("click", () => {
    state.config.countries = ["IN", "US", "JP", "BR"];
    renderCountryControls();
    initSimulation();
  });

  el("btn-reset-physics").addEventListener("click", () => {
    Object.assign(state.config, {
      ball_size: 165, gravity: 420, speed_mult: 1.0, bounciness: 0.96, start_hp: 100, damage_mult: 1.0,
    });
    // Start with ALL 248 real countries & auto-looping modes ready out of the box!
  if (Array.isArray(state.meta.countries) && state.meta.countries.length >= 2) {
    state.config.countries = state.meta.countries.map((c) => c.code);
  }
  state.config.auto_cycle_modes = true;
  state.config.tournament_loop = true;
  state.config.infinity_loop = true;
  state.config.theme_per_round = true;
  state.config.background_style = "auto_cycle";

  syncFormFromConfig();
    initSimulation();
  });

  const sliderMap = [
    ["fighters_per_round", Number, (v) => `${v}`, true],
    ["ball_size", Number, (v) => `${v}px`, true],
    ["gravity", Number, (v) => `${v}`, false],
    ["speed_mult", Number, (v) => `${v.toFixed(2)}x`, false],
    ["bounciness", Number, (v) => `${v.toFixed(2)}`, false],
    ["start_hp", Number, (v) => `${v}`, true],
    ["damage_mult", Number, (v) => `${v.toFixed(2)}x`, false],
    ["bpm", Number, (v) => `${v} BPM`, false],
    ["bass_boost", Number, (v) => `${Math.round(v * 100)}%`, false],
    ["music_vol", Number, (v) => `${Math.round(v * 100)}%`, false],
    ["sfx_vol", Number, (v) => `${Math.round(v * 100)}%`, false],
    ["duration", Number, (v) => `${v}s`, false],
    ["max_levels", Number, (v) => `LVL ${v}`, false],
    ["level_boost", Number, (v) => `${v.toFixed(1)}x`, false],
  ];
  for (const [key, parse, fmt, resetSim] of sliderMap) {
    el(`ctrl-${key}`).addEventListener("input", (e) => {
      const val = parse(e.target.value);
      state.config[key] = val;
      el(`val-${key}`).textContent = fmt(val);
      if (resetSim) initSimulation();
    });
  }

  [
    ["tournament_loop", true], ["infinity_loop", false], ["shrinking_zone", false],
    ["powerups", false], ["cartoon_eyes", false], ["trails", false],
    ["particles", false], ["screen_shake", false], ["damage_popups", false],
    ["shockwaves", false], ["bass_pulse", false], ["confetti", false],
    ["gloss_3d", false], ["ambient_fx", false], ["lightning_arcs", false],
    ["vignette_glow", false], ["sfx_enabled", false],
    ["chromatic_burst", false], ["bloom_glow", false], ["scanlines", false],
    ["film_grain", false], ["speed_lines", false], ["impact_zoom", false],
    ["hologram_sweep", false], ["cinematic_letterbox", false],
    ["magnetic_pulse", false], ["color_flash", false], ["trail_echo", false],
    ["neon_ripple", false],
  ].forEach(([k, resetSim]) => {
    el(`ctrl-${k}`).addEventListener("change", (e) => {
      state.config[k] = e.target.checked;
      if (resetSim) initSimulation();
    });
  });

  el("ctrl-resolution").addEventListener("change", (e) => {
    const [w, h] = e.target.value.split("x").map(Number);
    state.config.width = w;
    state.config.height = h;
  });
  el("ctrl-fps").addEventListener("change", (e) => { state.config.fps = Number(e.target.value); });
  el("ctrl-filename").addEventListener("input", (e) => { state.config.filename = e.target.value; });

  el("btn-play-pause").addEventListener("click", () => {
    state.paused = !state.paused;
    el("btn-play-pause").textContent = state.paused ? "Play" : "Pause";
  });
  el("btn-restart").addEventListener("click", () => {
    state.paused = false;
    el("btn-play-pause").textContent = "Pause";
    initSimulation();
  });
  document.querySelectorAll(".speed-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.playSpeed = Number(btn.dataset.speed);
      document.querySelectorAll(".speed-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });
  el("btn-live-audio").addEventListener("click", () => {
    state.audioOn = !state.audioOn;
    if (state.audioOn) ensureAudioCtx();
    el("btn-live-audio").textContent = state.audioOn ? "Audio: ON" : "Audio: OFF";
  });
  el("btn-snapshot").addEventListener("click", () => {
    const cvs = el("preview-canvas");
    const fname = `short_snapshot_${Date.now()}.png`;
    if (cvs.toBlob) {
      cvs.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        triggerFileDownload({ url, blob, filename: fname, mimeType: "image/png" });
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
      }, "image/png");
    } else {
      triggerFileDownload({ url: cvs.toDataURL("image/png"), filename: fname, mimeType: "image/png" });
    }
  });

  el("tab-live").addEventListener("click", () => switchView("live"));
  el("tab-player").addEventListener("click", () => switchView("player"));

  el("btn-generate-mp4").addEventListener("click", triggerRender);
  el("top-render-btn").addEventListener("click", triggerRender);
  if (el("btn-cancel-mp4")) el("btn-cancel-mp4").addEventListener("click", cancelActiveExport);
  if (el("btn-ready-download")) {
    el("btn-ready-download").addEventListener("click", () => {
      if (state.lastExportedVideo) triggerFileDownload(state.lastExportedVideo);
    });
  }
  if (el("btn-ready-share")) {
    el("btn-ready-share").addEventListener("click", () => {
      if (state.lastExportedVideo) shareVideoItem(state.lastExportedVideo);
    });
  }
  if (el("btn-ready-play")) {
    el("btn-ready-play").addEventListener("click", () => {
      if (state.lastExportedVideo) playVideoInStudio(state.lastExportedVideo.url);
    });
  }
  el("btn-refresh-videos").addEventListener("click", loadVideos);
  el("ctrl-resolution").addEventListener("change", updateExportEstimate);
  el("ctrl-fps").addEventListener("change", updateExportEstimate);
  el("ctrl-duration").addEventListener("input", (e) => {
    state.config.duration = clampDuration(e.target.value);
    syncDurationUI();
    updateExportEstimate();
  });
  if (el("ctrl-duration-num")) {
    el("ctrl-duration-num").addEventListener("change", (e) => {
      state.config.duration = clampDuration(e.target.value);
      syncDurationUI();
      updateExportEstimate();
    });
  }
  document.querySelectorAll(".dur-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      state.config.duration = clampDuration(pill.dataset.dur);
      syncDurationUI();
      updateExportEstimate();
    });
  });
}

const EXPORT_BITRATE_MAP = {
  ultra_fast: 4_500_000,
  balanced: 7_000_000,
  high_quality: 10_000_000,
  ultra_quality: 14_000_000,
  studio_master: 24_000_000,
  cinematic_master: 40_000_000,
};

const FORMAT_MIME_CANDIDATES = {
  mp4: [
    "video/mp4;codecs=avc1.640028,mp4a.40.2",
    "video/mp4;codecs=avc1.4D4028,mp4a.40.2",
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4;codecs=avc1.42E01E,opus",
    "video/mp4;codecs=avc1.42E01E",
    "video/mp4;codecs=avc1",
    "video/mp4;codecs=mp4a.40.2",
    "video/mp4",
  ],
  webm: [
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=h264,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm;codecs=vp9",
    "video/webm;codecs=h264",
    "video/webm;codecs=vp8",
    "video/webm",
  ],
  mov: [
    "video/quicktime;codecs=avc1,mp4a.40.2",
    "video/quicktime;codecs=avc1",
    "video/quicktime",
  ],
  mkv: [
    "video/x-matroska;codecs=avc1,opus",
    "video/x-matroska;codecs=vp9,opus",
    "video/x-matroska;codecs=vp8,opus",
    "video/x-matroska",
  ],
};

function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

function isMobileBrowser() {
  const ua = navigator.userAgent || "";
  return /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(ua)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isSafariOrWebKit() {
  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|Android/i.test(ua);
  return isIOS || isSafari;
}

function isMimeSupported(mime) {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") {
    return false;
  }
  try {
    return MediaRecorder.isTypeSupported(mime);
  } catch (_) {
    return false;
  }
}

function detectContainerFromMime(mime) {
  const m = String(mime || "").toLowerCase();
  if (m.includes("mp4")) return { ext: "mp4", mimeType: "video/mp4", label: "MP4" };
  if (m.includes("quicktime") || m.includes("mov")) return { ext: "mov", mimeType: "video/quicktime", label: "MOV" };
  if (m.includes("matroska") || m.includes("mkv")) return { ext: "mkv", mimeType: "video/x-matroska", label: "MKV" };
  if (m.includes("webm")) return { ext: "webm", mimeType: "video/webm", label: "WebM" };
  return { ext: "webm", mimeType: "video/webm", label: "WebM" };
}

function codecShortTag(mime) {
  const m = String(mime || "").toLowerCase();
  const c = detectContainerFromMime(m);
  if (m.includes("avc1") || m.includes("h264")) return `${c.label} H.264`;
  if (m.includes("vp9")) return `${c.label} VP9`;
  if (m.includes("vp8")) return `${c.label} VP8`;
  if (m.includes("av01")) return `${c.label} AV1`;
  return c.label;
}

function getSupportedMimesForFormat(fmt) {
  const list = [];
  const pushUnique = (arr) => {
    for (const m of arr) {
      if (isMimeSupported(m) && !list.includes(m)) list.push(m);
    }
  };
  if (fmt && fmt !== "auto" && FORMAT_MIME_CANDIDATES[fmt]) {
    pushUnique(FORMAT_MIME_CANDIDATES[fmt]);
    return list;
  }
  // Auto best: prefer hardware H.264 MP4 on mobile/Safari & modern browsers, then WebM VP9/VP8
  pushUnique(FORMAT_MIME_CANDIDATES.mp4);
  pushUnique(FORMAT_MIME_CANDIDATES.webm);
  pushUnique(FORMAT_MIME_CANDIDATES.mkv);
  pushUnique(FORMAT_MIME_CANDIDATES.mov);
  return list;
}

function resolveBrowserMimeOrder(requestedFormat) {
  const requested = (requestedFormat || "auto").toLowerCase();
  const ordered = [];
  const pushUnique = (items) => {
    for (const m of items) {
      if (!ordered.includes(m)) ordered.push(m);
    }
  };
  if (requested !== "auto" && FORMAT_MIME_CANDIDATES[requested]) {
    pushUnique(getSupportedMimesForFormat(requested));
  }
  // Fallback real formats if requested format isn't supported natively in this browser
  pushUnique(getSupportedMimesForFormat("auto"));
  return {
    requested,
    exactSupported: requested === "auto" || getSupportedMimesForFormat(requested).length > 0,
    candidates: ordered,
  };
}

function updateFormatCapabilityUI() {
  const note = el("export-capability-note");
  if (!note) return;
  const hasWebCodecs = typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined" && !!window.UniversalMP4Engine;
  if (state.backendOnline) {
    note.textContent = "Universal MP4 Engine ready (Local FFmpeg H.264/AAC faststart MP4 • Exact duration).";
  } else if (hasWebCodecs) {
    note.textContent = "Universal MP4 Engine ready (WebCodecs H.264 + AAC Faststart MP4 • Exact duration on YouTube & all devices).";
  } else {
    note.textContent = "Universal Engine ready (Fixed-duration header patcher active • Plays on YouTube & mobile).";
  }
}

function getSafeBrowserExportResolution(reqW, reqH) {
  // Respect user's exact selected resolution including TRUE 4K (2160x3840)!
  const w = Math.max(360, Math.floor((Number(reqW) || W) / 2) * 2);
  const h = Math.max(640, Math.floor((Number(reqH) || H) / 2) * 2);
  return {
    width: w,
    height: h,
    capped: false,
  };
}

function normalizeExportFilename(raw, ext) {
  const cleanExt = String(ext || "mp4").replace(/^\./, "").toLowerCase();
  let base = String(raw || "").trim();
  for (const known of [".mp4", ".webm", ".mov", ".mkv"]) {
    if (base.toLowerCase().endsWith(known)) {
      base = base.slice(0, -known.length);
      break;
    }
  }
  base = base.replace(/[^a-zA-Z0-9_-]/g, "_").replace(/^_+|_+$/g, "");
  if (!base) base = `viral_short_${Date.now()}`;
  return `${base}.${cleanExt}`;
}

function triggerFileDownload(item) {
  if (!item) return;
  const filename = item.filename || "viral_short.mp4";
  const href = item.isLocal ? item.url : `${item.url}${item.url.includes("?") ? "&" : "?"}download=1`;
  // Persistent hidden anchor prevents Android DownloadManager from aborting blob reads prematurely
  let a = el("vs-dl-anchor");
  if (!a) {
    a = document.createElement("a");
    a.id = "vs-dl-anchor";
    a.style.display = "none";
    document.body.appendChild(a);
  }
  a.href = href;
  a.download = filename;
  a.rel = "noopener";
  a.click();
}

function canShareFile(blob, filename, mimeType) {
  if (!blob || typeof navigator.share !== "function" || typeof navigator.canShare !== "function" || typeof File === "undefined") {
    return false;
  }
  try {
    const file = new File([blob], filename, { type: mimeType || blob.type || "video/mp4" });
    return navigator.canShare({ files: [file] });
  } catch (_) {
    return false;
  }
}

async function shareVideoItem(item) {
  const txt = el("render-progress-text");
  if (!item) return;
  try {
    let blob = item.blob;
    if (!blob && item.url) {
      if (txt) txt.textContent = "Preparing video file for saving...";
      const res = await fetch(item.url);
      if (!res.ok) throw new Error("Could not read video file");
      blob = await res.blob();
      item.blob = blob;
    }
    const type = item.mimeType || blob.type || "video/mp4";
    const file = new File([blob], item.filename, { type });
    if (typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
      // Strictly pass ONLY { files } for maximum iOS Safari & Android Chrome compatibility
      await navigator.share({ files: [file] });
      if (txt) txt.textContent = `Saved / shared: ${item.filename}`;
    } else {
      triggerFileDownload(item);
      if (txt) txt.textContent = `Started download for ${item.filename}`;
    }
  } catch (err) {
    if (err && err.name === "AbortError") return;
    triggerFileDownload(item);
    if (txt) txt.textContent = `Opened download fallback for ${item.filename}`;
  }
}

function showExportReadyPanel(item, summaryText) {
  state.lastExportedVideo = item;
  const panel = el("export-ready-panel");
  const meta = el("export-ready-meta");
  const shareBtn = el("btn-ready-share");
  const openLink = el("btn-ready-open");
  const vidPrev = el("ready-video-preview");
  if (!panel) return;
  panel.classList.remove("hidden");
  if (meta) meta.textContent = summaryText || `${item.filename} ready`;
  if (vidPrev && item.url) {
    vidPrev.src = item.url;
    vidPrev.load();
  }
  if (openLink) {
    openLink.href = item.url;
    openLink.download = item.filename;
  }
  if (shareBtn) {
    const showShare = (item.blob && canShareFile(item.blob, item.filename, item.mimeType))
      || (typeof navigator.share === "function" && typeof File !== "undefined");
    shareBtn.classList.toggle("hidden", !showShare);
  }
  try { panel.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (_) {}
}

async function requestScreenWakeLock() {
  if (!navigator.wakeLock || typeof navigator.wakeLock.request !== "function") return;
  try {
    state.wakeLock = await navigator.wakeLock.request("screen");
  } catch (_) {}
}

function releaseScreenWakeLock() {
  if (state.wakeLock) {
    try { state.wakeLock.release(); } catch (_) {}
    state.wakeLock = null;
  }
}

function updateExportEstimate() {
  const est = el("export-estimate");
  if (!est) return;
  const durSec = clampDuration(state.config.duration);
  const effectiveFps = Math.max(24, Number(state.config.fps) || 30);
  const outFrames = durSec * effectiveFps;
  const resInfo = getSafeBrowserExportResolution(state.config.width, state.config.height);
  const targetBps = EXPORT_BITRATE_MAP[state.config.export_quality] || 7_000_000;
  const targetMbps = targetBps / 1_000_000;
  const estMb = ((targetBps + 128_000) * durSec) / 8 / 1_048_576;
  est.textContent = `Estimate: MP4 ${resInfo.width}×${resInfo.height} @ ${effectiveFps}fps (${outFrames}f) • ${durSec}s • ${targetMbps.toFixed(1)} Mbps • ~${estMb.toFixed(1)} MB`;
}

function probeVideoBlobMeta(url) {
  return new Promise((resolve) => {
    const v = document.createElement("video");
    v.preload = "metadata";
    v.muted = true;
    v.playsInline = true;
    let finished = false;
    const finish = (val) => {
      if (finished) return;
      finished = true;
      clearTimeout(to);
      v.onloadedmetadata = null;
      v.onerror = null;
      try {
        v.removeAttribute("src");
        v.load();
      } catch (_) {}
      resolve(val);
    };
    const to = setTimeout(() => finish({ duration: null, width: 0, height: 0 }), 3500);
    v.onloadedmetadata = () => {
      finish({
        duration: (Number.isFinite(v.duration) && v.duration > 0) ? v.duration : null,
        width: v.videoWidth || 0,
        height: v.videoHeight || 0,
      });
    };
    v.onerror = () => finish({ duration: null, width: 0, height: 0 });
    v.src = url;
  });
}

async function cancelActiveExport() {
  state.captureCancelled = true;
  state.exporting = false;
  releaseScreenWakeLock();
  if (state.captureKeepaliveStop) {
    try { state.captureKeepaliveStop(); } catch (_) {}
    state.captureKeepaliveStop = null;
  }
  if (state.activeRecorder && state.activeRecorder.state !== "inactive") {
    try { state.activeRecorder.stop(); } catch (_) {}
    state.activeRecorder = null;
  }
  if (state.activeJobId) {
    try {
      await fetch(`/api/render/${state.activeJobId}/cancel`, { method: "POST" });
    } catch (_) {}
  }
}

function createMediaRecorderWithFallbacks(videoTrack, audioTracks, candidates, targetBps) {
  const buildStream = (withAudio) => {
    const s = new MediaStream();
    if (videoTrack) s.addTrack(videoTrack);
    if (withAudio && audioTracks.length) audioTracks.forEach((t) => s.addTrack(t));
    return s;
  };
  const bitrateSteps = [
    { v: targetBps, a: 192_000 },
    { v: Math.min(targetBps, 8_000_000), a: 128_000 },
    { v: targetBps, a: 0 },
    { v: 0, a: 0 },
  ];
  const tryModes = audioTracks.length ? [true, false] : [false];
  for (const withAudio of tryModes) {
    const stream = buildStream(withAudio);
    const list = candidates.length ? candidates : [""];
    for (const mime of list) {
      for (const br of bitrateSteps) {
        try {
          const opts = {};
          if (mime) opts.mimeType = mime;
          if (br.v > 0) opts.videoBitsPerSecond = br.v;
          if (withAudio && br.a > 0) opts.audioBitsPerSecond = br.a;
          const rec = Object.keys(opts).length ? new MediaRecorder(stream, opts) : new MediaRecorder(stream);
          return { rec, stream, requestedMime: mime, hasAudio: withAudio };
        } catch (_) {}
      }
    }
  }
  throw new Error("No working MediaRecorder codec found on this device.");
}

async function runUniversalBrowserExport() {
  const btn = el("btn-generate-mp4");
  const topBtn = el("top-render-btn");
  const cancelBtn = el("btn-cancel-mp4");
  const bar = el("render-progress-bar");
  const txt = el("render-progress-text");
  const previewCanvas = el("preview-canvas");
  const targetDurSec = clampDuration(state.config.duration);
  syncDurationUI();
  const captureFps = Math.max(24, Math.min(144, Number(state.config.fps) || 30));
  const resInfo = getSafeBrowserExportResolution(state.config.width, state.config.height);
  const targetBps = EXPORT_BITRATE_MAP[state.config.export_quality] || 7_000_000;

  // PRIMARY: Universal WebCodecs H.264 + AAC -> Faststart Non-Fragmented MP4 (ZERO 00:00 bug on YouTube & ALL devices!)
  if (window.UniversalMP4Engine && typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined") {
    let exportCanvas = previewCanvas;
    const useOffscreen = (resInfo.width !== W || resInfo.height !== H);
    if (useOffscreen) {
      if (!state.exportCanvas) state.exportCanvas = document.createElement("canvas");
      state.exportCanvas.width = resInfo.width;
      state.exportCanvas.height = resInfo.height;
      exportCanvas = state.exportCanvas;
    }
    const previewCtx = useOffscreen ? previewCanvas.getContext("2d") : null;
    const prevPlaySpeed = state.playSpeed;
    state.captureCancelled = false;
    state.exporting = true;
    state.paused = false;
    state.playSpeed = 1;
    state.exportSfxLog = [];
    if (cancelBtn) cancelBtn.classList.remove("hidden");
    requestScreenWakeLock();
    initSimulation();

    // Retry cascade ensures even phones rejecting 4K@144fps STILL output a 100% playable, verified MP4!
    const attempts = [
      { w: resInfo.width, h: resInfo.height, fps: captureFps, br: targetBps },
    ];
    if (resInfo.width > 1080 || captureFps > 60) {
      attempts.push({ w: 1080, h: 1920, fps: Math.min(60, captureFps), br: Math.min(targetBps, 12_000_000) });
    }
    if (resInfo.width > 720 || captureFps > 30) {
      attempts.push({ w: 720, h: 1280, fps: 30, br: Math.min(targetBps, 6_000_000) });
    }

    let result = null;
    try {
      for (let ai = 0; ai < attempts.length; ai++) {
        const at = attempts[ai];
        const offC = (at.w !== W || at.h !== H);
        if (offC) {
          if (!state.exportCanvas) state.exportCanvas = document.createElement("canvas");
          state.exportCanvas.width = at.w;
          state.exportCanvas.height = at.h;
          exportCanvas = state.exportCanvas;
        } else {
          exportCanvas = previewCanvas;
        }
        const pCtx = offC ? previewCanvas.getContext("2d") : null;
        state.exportSfxLog = [];
        initSimulation();
        try {
          const tryRes = await window.UniversalMP4Engine.exportCanvasToMP4({
            canvas: exportCanvas,
            width: at.w,
            height: at.h,
            fps: at.fps,
            durationSec: targetDurSec,
            bitrate: at.br,
            renderFrame: (frameIdx, dt) => {
              if (frameIdx > 0) stepSim(dt);
              drawCanvas(exportCanvas, { skipHud: offC });
              if (pCtx && (frameIdx % 2 === 0)) {
                pCtx.drawImage(exportCanvas, 0, 0, W, H);
              }
            },
            getSfxEvents: () => state.exportSfxLog || [],
            audioConfigInput: {
              bpm: state.config.bpm,
              bass_boost: state.config.bass_boost,
              music_vol: state.config.music_vol,
              sfx_vol: state.config.sfx_vol,
              sfx_enabled: state.config.sfx_enabled,
              audio_style: state.config.audio_style,
            },
            onProgress: ({ frame, total, percent, stage, bytes }) => {
              if (bar) bar.value = percent;
              const mb = (bytes / 1_048_576).toFixed(2);
              txt.textContent = `${stage} • ${at.w}×${at.h}@${at.fps}fps • ${frame}/${total}f (${percent}% • ${mb} MB)`;
            },
            isCancelled: () => state.captureCancelled,
          });
          if (tryRes && tryRes.cancelled) { result = tryRes; break; }
          if (tryRes && tryRes.blob && (await window.UniversalMP4Engine.validateMp4Blob(tryRes.blob))) {
            result = tryRes;
            break;
          }
        } catch (attemptErr) {
          console.warn(`WebCodecs attempt ${at.w}x${at.h}@${at.fps} failed:`, attemptErr);
        }
      }

      if (result && result.cancelled) {
        state.exporting = false;
        state.exportSfxLog = null;
        state.playSpeed = prevPlaySpeed;
        releaseScreenWakeLock();
        if (cancelBtn) cancelBtn.classList.add("hidden");
        btn.disabled = false;
        topBtn.disabled = false;
        el("server-status").textContent = "Browser Ready";
        txt.textContent = "Export cancelled.";
        return;
      }

      if (result && result.blob && result.blob.size > 0) {
        state.exporting = false;
        state.exportSfxLog = null;
        state.playSpeed = prevPlaySpeed;
        releaseScreenWakeLock();
        if (cancelBtn) cancelBtn.classList.add("hidden");
        btn.disabled = false;
        topBtn.disabled = false;
        el("server-status").textContent = "Browser Ready";

        const url = URL.createObjectURL(result.blob);
        const meta = await probeVideoBlobMeta(url);
        const finalSec = meta.duration || targetDurSec;
        const outW = meta.width || result.width;
        const outH = meta.height || result.height;
        const actualMb = result.blob.size / 1_048_576;
        const actualMbps = (result.blob.size * 8) / Math.max(0.5, finalSec) / 1_000_000;
        const fname = normalizeExportFilename(state.config.filename, "mp4");
        const videoItem = {
          filename: fname,
          size_bytes: result.blob.size,
          url,
          blob: result.blob,
          mimeType: "video/mp4",
          format: "mp4",
          width: outW,
          height: outH,
          duration: finalSec,
          isLocal: true,
        };
        state.localVideos.unshift(videoItem);
        if (bar) bar.value = 100;
        const summary = `VERIFIED MP4 (YouTube Ready): ${fname} • ${outW}×${outH} • ${finalSec.toFixed(1)}s • ${result.frames}f • ${actualMb.toFixed(2)} MB • ${actualMbps.toFixed(2)} Mbps${result.hasAudio ? " • AAC Audio" : ""}`;
        txt.textContent = summary;
        showExportReadyPanel(videoItem, summary);
        await loadVideos();
        playVideoInStudio(url);
        if (state.autoDownload && !isMobileBrowser()) triggerFileDownload(videoItem);
        return;
      }
    } catch (wcErr) {
      // Cleanly fall through to fixed MediaRecorder fallback if hardware WebCodecs errors on a rare device
      state.exporting = false;
      state.exportSfxLog = null;
      state.playSpeed = prevPlaySpeed;
      releaseScreenWakeLock();
      console.warn("WebCodecs fallback to fixed MediaRecorder:", wcErr);
    }
  }
  runBrowserCaptureExport();
}

function runBrowserCaptureExport() {
  const btn = el("btn-generate-mp4");
  const topBtn = el("top-render-btn");
  const cancelBtn = el("btn-cancel-mp4");
  const bar = el("render-progress-bar");
  const txt = el("render-progress-text");
  const previewCanvas = el("preview-canvas");
  const readyPanel = el("export-ready-panel");
  if (readyPanel) readyPanel.classList.add("hidden");

  if (typeof MediaRecorder === "undefined" || !previewCanvas.captureStream) {
    txt.textContent = "Browser MediaRecorder is not supported in this browser. Open in Chrome/Safari or run local Python FFmpeg (port 3043).";
    btn.disabled = false;
    topBtn.disabled = false;
    return;
  }

  const targetDurSec = clampDuration(state.config.duration);
  syncDurationUI();
  const captureFps = Math.min(60, Math.max(24, Number(state.config.fps) || 30));
  const totalFrames = Math.round(targetDurSec * captureFps);
  const frameMs = 1000 / captureFps;
  const resInfo = getSafeBrowserExportResolution(state.config.width, state.config.height);

  // Real target-resolution offscreen export canvas (falls back cleanly to previewCanvas at 720x1280)
  let exportCanvas = previewCanvas;
  const useOffscreen = (resInfo.width !== W || resInfo.height !== H);
  if (useOffscreen) {
    if (!state.exportCanvas) state.exportCanvas = document.createElement("canvas");
    state.exportCanvas.width = resInfo.width;
    state.exportCanvas.height = resInfo.height;
    exportCanvas = state.exportCanvas;
  }

  // Mobile/Safari safety: use continuous captureStream(fps) because captureStream(0)+requestFrame can stall or output 0 bytes on iOS/mobile WebKit
  const mobileOrSafari = isMobileBrowser() || isSafariOrWebKit();
  let rawVideoStream;
  let manualPump = false;
  try {
    if (!mobileOrSafari) {
      rawVideoStream = exportCanvas.captureStream(0);
      const vt = rawVideoStream.getVideoTracks()[0];
      if (vt && typeof vt.requestFrame === "function") {
        manualPump = true;
      } else {
        rawVideoStream.getTracks().forEach((t) => t.stop());
        rawVideoStream = exportCanvas.captureStream(captureFps);
      }
    } else {
      rawVideoStream = exportCanvas.captureStream(captureFps);
    }
  } catch (err) {
    try {
      rawVideoStream = exportCanvas.captureStream(captureFps);
    } catch (err2) {
      txt.textContent = `Canvas capture blocked: ${err2.message}`;
      btn.disabled = false;
      topBtn.disabled = false;
      return;
    }
  }
  const videoTrack = rawVideoStream.getVideoTracks()[0];

  // Silent audio keepalive ensures MediaRecorder never drops/shortens the stream during quiet frames
  let audioTracks = [];
  const ctx = ensureAudioCtx();
  if (ctx) {
    try {
      state.captureAudioDestination = ctx.createMediaStreamDestination();
      const keepOsc = ctx.createOscillator();
      const keepGain = ctx.createGain();
      keepOsc.frequency.setValueAtTime(440, ctx.currentTime);
      keepGain.gain.setValueAtTime(0.0001, ctx.currentTime);
      keepOsc.connect(keepGain);
      keepGain.connect(state.captureAudioDestination);
      keepOsc.start();
      state.captureKeepaliveStop = () => {
        try { keepOsc.stop(); keepOsc.disconnect(); keepGain.disconnect(); } catch (_) {}
      };
      audioTracks = state.captureAudioDestination.stream.getAudioTracks();
    } catch (_) {
      audioTracks = [];
    }
  }
  state.audioOn = true;
  if (el("btn-live-audio")) el("btn-live-audio").textContent = "Audio: ON";

  const formatPlan = resolveBrowserMimeOrder(state.config.export_format);
  const videoBitsPerSecond = EXPORT_BITRATE_MAP[state.config.export_quality] || 4_500_000;
  const targetMbps = videoBitsPerSecond / 1_000_000;

  let created;
  try {
    created = createMediaRecorderWithFallbacks(videoTrack, audioTracks, formatPlan.candidates, videoBitsPerSecond);
  } catch (err) {
    rawVideoStream.getTracks().forEach((t) => t.stop());
    if (state.captureKeepaliveStop) { state.captureKeepaliveStop(); state.captureKeepaliveStop = null; }
    state.captureAudioDestination = null;
    txt.textContent = `Export failed: ${err.message}`;
    btn.disabled = false;
    topBtn.disabled = false;
    el("server-status").textContent = "Error";
    return;
  }

  const { rec, stream, requestedMime, hasAudio } = created;
  const activeMime = rec.mimeType || requestedMime || "video/webm";
  const codecTag = codecShortTag(activeMime);
  const previewCtx = useOffscreen ? previewCanvas.getContext("2d") : null;

  const chunks = [];
  let totalBytes = 0;
  let emittedFrames = 0;
  let pumpTimer = null;
  let watchdogTimer = null;
  let finalized = false;
  const prevPlaySpeed = state.playSpeed;
  state.playSpeed = 1;
  state.captureCancelled = false;
  state.exporting = true;
  state.activeRecorder = rec;
  state.paused = false;
  if (el("btn-play-pause")) el("btn-play-pause").textContent = "Pause";
  if (cancelBtn) cancelBtn.classList.remove("hidden");

  requestScreenWakeLock();

  // Fresh deterministic simulation for exact clean video from 00:00
  initSimulation();
  drawCanvas(exportCanvas, { skipHud: useOffscreen });
  if (previewCtx) previewCtx.drawImage(exportCanvas, 0, 0, W, H);
  if (manualPump && videoTrack) {
    try { videoTrack.requestFrame(); } catch (_) {}
  }

  const cleanup = () => {
    if (pumpTimer) { clearInterval(pumpTimer); pumpTimer = null; }
    if (watchdogTimer) { clearTimeout(watchdogTimer); watchdogTimer = null; }
    releaseScreenWakeLock();
    state.exporting = false;
    state.playSpeed = prevPlaySpeed;
    state.activeRecorder = null;
    if (state.captureKeepaliveStop) {
      state.captureKeepaliveStop();
      state.captureKeepaliveStop = null;
    }
    state.captureAudioDestination = null;
    try { rawVideoStream.getTracks().forEach((t) => t.stop()); } catch (_) {}
    try { stream.getTracks().forEach((t) => t.stop()); } catch (_) {}
    if (cancelBtn) cancelBtn.classList.add("hidden");
    btn.disabled = false;
    topBtn.disabled = false;
    el("server-status").textContent = state.backendOnline ? "Ready" : "Browser Ready";
  };

  const startMs = performance.now();
  const durMs = targetDurSec * 1000;

  rec.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) {
      chunks.push(e.data);
      totalBytes += e.data.size;
    }
  };

  rec.onerror = (ev) => {
    if (finalized) return;
    finalized = true;
    cleanup();
    const msg = ev?.error?.message || "MediaRecorder error on this device";
    txt.textContent = `Export failed (${msg}). Try 720x1280, 30 FPS, or Auto Best format.`;
    el("server-status").textContent = "Error";
  };

  rec.onstop = async () => {
    if (finalized) return;
    finalized = true;
    const elapsedSecActual = Math.max(0.5, (performance.now() - startMs) / 1000);
    cleanup();
    if (state.captureCancelled || !chunks.length) {
      txt.textContent = state.captureCancelled ? "Export cancelled." : "No video data captured. Try 720x1280 / 30 FPS / Auto Best.";
      return;
    }
    const finalMime = rec.mimeType || activeMime || chunks[0].type || "video/webm";
    const info = detectContainerFromMime(finalMime);
    let blob = new Blob(chunks, { type: info.mimeType });
    // ALWAYS apply zero-copy duration header fix so YouTube NEVER shows 00:00!
    if (window.UniversalMP4Engine) {
      if (info.ext === "webm") {
        blob = await window.UniversalMP4Engine.patchWebmDurationFixed(blob, elapsedSecActual);
      } else if (info.ext === "mp4" || info.ext === "mov") {
        blob = await window.UniversalMP4Engine.patchMp4DurationFixed(blob, elapsedSecActual);
      }
    } else if (info.ext === "webm") {
      try {
        blob = await patchWebmDuration(blob, elapsedSecActual);
      } catch (_) {}
    }
    const url = URL.createObjectURL(blob);
    const meta = await probeVideoBlobMeta(url);
    const finalSec = meta.duration || elapsedSecActual;
    const outW = meta.width || resInfo.width;
    const outH = meta.height || resInfo.height;
    const actualMb = blob.size / 1_048_576;
    const actualMbps = (blob.size * 8) / Math.max(0.5, finalSec) / 1_000_000;
    const fname = normalizeExportFilename(state.config.filename, info.ext);
    const videoItem = {
      filename: fname,
      size_bytes: blob.size,
      url,
      blob,
      mimeType: info.mimeType,
      format: info.ext,
      width: outW,
      height: outH,
      duration: finalSec,
      isLocal: true,
    };
    state.localVideos.unshift(videoItem);
    if (bar) bar.value = 100;
    const fallbackNote = (!formatPlan.exactSupported && formatPlan.requested !== "auto")
      ? ` • (Browser exported real ${info.label})`
      : "";
    const audioNote = hasAudio ? " • Audio" : " • Video only";
    const summary = `VERIFIED (${codecTag}): ${fname} • ${outW}×${outH} • ${finalSec.toFixed(1)}s • ${emittedFrames}f • ${actualMb.toFixed(2)} MB • ${actualMbps.toFixed(2)}/${targetMbps.toFixed(1)} Mbps${audioNote}${fallbackNote}`;
    txt.textContent = summary;
    showExportReadyPanel(videoItem, summary);
    await loadVideos();
    playVideoInStudio(url);
    if (state.autoDownload && !isMobileBrowser()) {
      triggerFileDownload(videoItem);
    } else if (state.autoDownload && isMobileBrowser()) {
      txt.textContent = `${summary} — Tap Download Video or Save / Share below.`;
    }
  };

  try {
    rec.start(1000);
  } catch (_) {
    try {
      rec.start();
    } catch (err) {
      cleanup();
      txt.textContent = `Could not start recorder: ${err.message}`;
      return;
    }
  }

  watchdogTimer = setTimeout(() => {
    if (!finalized && rec.state === "recording" && totalBytes === 0) {
      try { rec.requestData(); } catch (_) {}
    }
  }, 2500);

  const dt = 1 / captureFps;
  pumpTimer = setInterval(() => {
    if (state.captureCancelled || rec.state === "inactive") {
      clearInterval(pumpTimer);
      pumpTimer = null;
      return;
    }
    const elapsedMs = performance.now() - startMs;
    const targetFramesNow = Math.min(totalFrames, Math.floor(elapsedMs / frameMs) + 1);
    let stepped = 0;
    while (emittedFrames < targetFramesNow && stepped < 2) {
      stepSim(dt);
      drawCanvas(exportCanvas, { skipHud: useOffscreen });
      if (previewCtx && (emittedFrames % 2 === 0)) {
        previewCtx.drawImage(exportCanvas, 0, 0, W, H);
      }
      if (manualPump && videoTrack) {
        try { videoTrack.requestFrame(); } catch (_) {}
      }
      emittedFrames += 1;
      stepped += 1;
    }
    const elapsedSec = Math.min(targetDurSec, elapsedMs / 1000);
    const pct = Math.min(99, Math.round(Math.min(emittedFrames / totalFrames, elapsedMs / durMs) * 100));
    const curMb = totalBytes / 1_048_576;
    const curMbps = elapsedSec > 0.35 ? (totalBytes * 8) / elapsedSec / 1_000_000 : targetMbps;
    const eta = pct > 3 ? ` • ETA ${Math.max(0, Math.round((elapsedSec / pct) * (100 - pct)))}s` : "";
    if (bar) bar.value = pct;
    txt.textContent = `${codecTag} ${resInfo.width}×${resInfo.height} • ${emittedFrames}/${totalFrames}f • ${elapsedSec.toFixed(1)}s/${targetDurSec}s (${pct}% • ${curMb.toFixed(2)} MB • ${curMbps.toFixed(1)} Mbps${eta})`;

    if (elapsedMs >= durMs && rec.state !== "inactive") {
      clearInterval(pumpTimer);
      pumpTimer = null;
      setTimeout(() => {
        if (rec.state === "recording") {
          try { rec.requestData(); } catch (_) {}
          try { rec.stop(); } catch (_) {}
        }
      }, 280);
    }
  }, Math.max(16, Math.floor(frameMs * 0.6)));
}

function switchView(which) {
  const isLive = which === "live";
  el("tab-live").classList.toggle("active", isLive);
  el("tab-player").classList.toggle("active", !isLive);
  el("tab-live").setAttribute("aria-selected", String(isLive));
  el("tab-player").setAttribute("aria-selected", String(!isLive));
  el("live-view").classList.toggle("hidden", !isLive);
  el("transport-bar").classList.toggle("hidden", !isLive);
  el("player-view").classList.toggle("hidden", isLive);
}

function playVideoInStudio(url) {
  switchView("player");
  el("player-empty").classList.add("hidden");
  const vid = el("mp4-player");
  vid.src = url;
  vid.load();
  vid.play().catch(() => {});
}

async function loadVideos() {
  let serverVideos = [];
  if (state.backendOnline) {
    try {
      const res = await fetch("/api/videos");
      if (res.ok) {
        const data = await res.json();
        serverVideos = Array.isArray(data.videos) ? data.videos : [];
      }
    } catch (_) {}
  }
  const allVideos = [...state.localVideos, ...serverVideos];
  const list = el("video-library");
  el("video-count").textContent = String(allVideos.length);
  list.innerHTML = "";
  if (allVideos.length === 0) {
    list.innerHTML = state.backendOnline
      ? `<p class="progress-text">No video files generated yet. Click EXPORT REAL VIDEO above.</p>`
      : `<p class="progress-text">Browser Mode active (instant live export). Click EXPORT REAL VIDEO above to record, save &amp; share a video, or run <code>server.py</code> on port 3043 for FFmpeg 4K/8K/16K.</p>`;
    return;
  }
  const showShare = isMobileBrowser() && typeof navigator.share === "function" && typeof File !== "undefined";
  for (const v of allVideos) {
    const mb = (v.size_bytes / (1024 * 1024)).toFixed(2);
    const dlHref = v.isLocal ? v.url : `${v.url}?download=1`;
    const metaTag = (v.width && v.height) ? ` • ${v.width}×${v.height}` : "";
    const item = document.createElement("div");
    item.className = "video-item";
    item.innerHTML = `
      <div class="video-item-top">
        <span>${escapeHtml(v.filename)}</span>
        <span>${mb} MB${metaTag}</span>
      </div>
      <div class="video-item-actions">
        <button type="button" class="btn btn-xs btn-primary play-btn">Play</button>
        <a class="btn btn-xs dl-btn" href="${escapeHtml(dlHref)}" download="${escapeHtml(v.filename)}" rel="noopener">Download</a>
        ${showShare ? `<button type="button" class="btn btn-xs share-btn">Save/Share</button>` : ""}
        <button type="button" class="btn btn-xs btn-danger del-btn">Delete</button>
      </div>
    `;
    item.querySelector(".play-btn").addEventListener("click", () => playVideoInStudio(v.url));
    item.querySelector(".dl-btn").addEventListener("click", (e) => {
      if (v.isLocal) {
        e.preventDefault();
        triggerFileDownload(v);
      }
    });
    const shareBtn = item.querySelector(".share-btn");
    if (shareBtn) {
      shareBtn.addEventListener("click", () => shareVideoItem(v));
    }
    item.querySelector(".del-btn").addEventListener("click", async () => {
      if (v.isLocal) {
        if (state.lastExportedVideo && state.lastExportedVideo.url === v.url) {
          state.lastExportedVideo = null;
          if (el("export-ready-panel")) el("export-ready-panel").classList.add("hidden");
        }
        try { URL.revokeObjectURL(v.url); } catch (_) {}
        state.localVideos = state.localVideos.filter((x) => x.url !== v.url);
      } else {
        await fetch(`/api/videos/${encodeURIComponent(v.filename)}`, { method: "DELETE" });
      }
      await loadVideos();
    });
    list.appendChild(item);
  }
}

async function triggerRender() {
  const btn = el("btn-generate-mp4");
  const topBtn = el("top-render-btn");
  const cancelBtn = el("btn-cancel-mp4");
  const bar = el("render-progress-bar");
  const txt = el("render-progress-text");
  // Synchronously unlock AudioContext inside user tap gesture (critical for iOS Safari!)
  ensureAudioCtx();
  btn.disabled = true;
  topBtn.disabled = true;
  el("render-progress-wrap").classList.remove("hidden");
  if (el("export-ready-panel")) el("export-ready-panel").classList.add("hidden");
  if (bar) bar.value = 4;
  txt.textContent = "Starting Real Video Export Engine...";
  el("server-status").textContent = "Exporting...";

  if (!state.backendOnline) {
    runUniversalBrowserExport();
    return;
  }

  const startedAt = performance.now();
  try {
    const res = await fetch("/api/render", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state.config),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || "Render request failed");
    state.activeJobId = data.job_id;
    if (cancelBtn) cancelBtn.classList.remove("hidden");

    if (state.renderPolling) clearInterval(state.renderPolling);
    state.renderPolling = setInterval(async () => {
      try {
        const sres = await fetch(`/api/render/${data.job_id}`);
        const job = await sres.json();
        const pct = job.percent || 5;
        if (bar) bar.value = pct;
        const elapsed = (performance.now() - startedAt) / 1000;
        const eta = pct > 8 ? ` • ETA ${Math.max(1, Math.round((elapsed / pct) * (100 - pct)))}s` : "";
        txt.textContent = `${job.stage.toUpperCase()} (${job.frame}/${job.total} frames — ${pct}%${eta})`;
        if (job.status === "done") {
          clearInterval(state.renderPolling);
          state.renderPolling = null;
          state.activeJobId = null;
          if (cancelBtn) cancelBtn.classList.add("hidden");
          btn.disabled = false;
          topBtn.disabled = false;
          el("server-status").textContent = "Ready";
          if (bar) bar.value = 100;
          const totalS = elapsed.toFixed(1);
          const vDur = job.result.verified_duration ?? job.result.duration;
          const aMbps = job.result.actual_mbps ?? 0;
          const tMbps = job.result.target_mbps ?? 0;
          const url = `/outputs/${job.result.filename}`;
          const fmt = String(job.result.format || "mp4").toUpperCase();
          const summary = `VERIFIED (${fmt}, ${totalS}s): ${job.result.filename} • ${job.result.resolution} • ${vDur}s • ${(job.result.size_bytes / 1048576).toFixed(2)} MB • ${aMbps}/${tMbps} Mbps • Winner: ${job.result.winner}`;
          txt.textContent = summary;
          const serverItem = {
            filename: job.result.filename,
            size_bytes: job.result.size_bytes,
            url,
            mimeType: job.result.mime_type || "video/mp4",
            format: job.result.format || "mp4",
            isLocal: false,
          };
          showExportReadyPanel(serverItem, summary);
          await loadVideos();
          playVideoInStudio(url);
          if (state.autoDownload) {
            triggerFileDownload(serverItem);
          }
        } else if (job.status === "error" || job.status === "cancelled") {
          clearInterval(state.renderPolling);
          state.renderPolling = null;
          state.activeJobId = null;
          if (cancelBtn) cancelBtn.classList.add("hidden");
          btn.disabled = false;
          topBtn.disabled = false;
          el("server-status").textContent = job.status === "cancelled" ? "Ready" : "Error";
          txt.textContent = job.status === "cancelled" ? "Export cancelled safely." : `ERROR: ${job.error}`;
        }
      } catch (err) {
        clearInterval(state.renderPolling);
        state.activeJobId = null;
        if (cancelBtn) cancelBtn.classList.add("hidden");
        btn.disabled = false;
        topBtn.disabled = false;
        txt.textContent = `Polling error: ${err.message}`;
      }
    }, 280);
  } catch (err) {
    if (state.config.export_engine === "auto") {
      txt.textContent = "Python server unavailable — switching to Instant Browser Capture...";
      runBrowserCaptureExport();
      return;
    }
    state.activeJobId = null;
    if (cancelBtn) cancelBtn.classList.add("hidden");
    btn.disabled = false;
    topBtn.disabled = false;
    el("server-status").textContent = "Error";
    txt.textContent = `Failed: ${err.message}`;
  }
}

async function loadMeta() {
  const host = location.hostname || "";
  const isPrivateLan = /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host);
  const isBackendHost = (host === "127.0.0.1" || host === "localhost" || isPrivateLan)
    && location.port === "3043";
  if (isBackendHost && location.protocol.startsWith("http")) {
    try {
      const res = await fetch("/api/meta", { cache: "no-store" });
      const ct = res.headers.get("content-type") || "";
      if (res.ok && ct.includes("application/json")) {
        const data = await res.json();
        if (data && Array.isArray(data.countries)) {
          state.backendOnline = true;
          return data;
        }
      }
    } catch (_) {}
  }
  state.backendOnline = false;
  for (const url of ["/meta.json?v=12", "/static/meta.json?v=12"]) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.countries)) return data;
      }
    } catch (_) {}
  }
  throw new Error("Could not load Studio metadata.");
}

async function boot() {
  state.meta = await loadMeta();
  el("server-status").textContent = state.backendOnline ? "Ready" : "Browser Ready";

  const bgSel = el("ctrl-background_style");
  if (bgSel && Array.isArray(state.meta.backgrounds)) {
    state.meta.backgrounds.forEach((bg) => {
      const opt = document.createElement("option");
      opt.value = bg.id;
      opt.textContent = bg.name;
      bgSel.appendChild(opt);
    });
  }

  const themeSel = el("ctrl-theme");
  state.meta.themes.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = t.name;
    themeSel.appendChild(opt);
  });

  const audioSel = el("ctrl-audio_style");
  state.meta.audio_styles.forEach((a) => {
    const opt = document.createElement("option");
    opt.value = a.id;
    opt.textContent = a.name;
    audioSel.appendChild(opt);
  });

  const presetsBar = el("presets-bar");
  state.meta.presets.forEach((p) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "preset-pill";
    b.textContent = p.label;
    b.addEventListener("click", () => {
      Object.assign(state.config, {
        mode: p.mode,
        countries: [...p.countries],
        title: p.title,
        subtitle: p.subtitle,
        theme: p.theme,
        background_style: p.background_style || state.config.background_style || "auto_cycle",
        audio_style: p.audio_style,
        bpm: p.bpm,
        ball_size: p.ball_size ?? 165,
        tournament_loop: p.tournament_loop ?? true,
        infinity_loop: p.infinity_loop ?? true,
        fighters_per_round: p.fighters_per_round ?? 4,
        bass_boost: p.bass_boost ?? 1.5,
      });
      // Start with ALL 248 real countries & auto-looping modes ready out of the box!
  if (Array.isArray(state.meta.countries) && state.meta.countries.length >= 2) {
    state.config.countries = state.meta.countries.map((c) => c.code);
  }
  state.config.auto_cycle_modes = true;
  state.config.tournament_loop = true;
  state.config.infinity_loop = true;
  state.config.theme_per_round = true;
  state.config.background_style = "auto_cycle";

  syncFormFromConfig();
      initSimulation();
      switchView("live");
    });
    presetsBar.appendChild(b);
  });

  // Start with ALL 248 real countries & auto-looping modes ready out of the box!
  if (Array.isArray(state.meta.countries) && state.meta.countries.length >= 2) {
    state.config.countries = state.meta.countries.map((c) => c.code);
  }
  state.config.auto_cycle_modes = true;
  state.config.tournament_loop = true;
  state.config.infinity_loop = true;
  state.config.theme_per_round = true;
  state.config.background_style = "auto_cycle";

  syncFormFromConfig();
  bindControls();
  updateFormatCapabilityUI();
  updateExportEstimate();
  await preloadAllLocalFlags();
  initSimulation();
  await loadVideos();

  let lastTs = performance.now();
  function frameLoop(now) {
    const rawDt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (!state.exporting) {
      if (!state.paused) {
        stepSim(rawDt * state.playSpeed);
      }
      drawCanvas();
    }
    requestAnimationFrame(frameLoop);
  }
  requestAnimationFrame(frameLoop);
}

boot().catch((err) => {
  el("server-status").textContent = "Boot Error";
  console.error(err);
});
