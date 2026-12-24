"use strict";

const LF_W = 1280;
const LF_H = 720;
const ARENA = { l: 42, r: 1238, t: 108, b: 642 };
const ANALYTICS_KEY = "lf_country_flags_analytics_v1";

const THEMES = {
  neon_arena: { bg1: "#070b18", bg2: "#160d2e", grid: "#1e3a5f", border: "#00e5ff", accent: "#ff3cac", gold: "#ffd166" },
  gold_champ: { bg1: "#120e07", bg2: "#261b0b", grid: "#4a3816", border: "#ffd166", accent: "#ff9f1c", gold: "#fff3b0" },
  crimson_war: { bg1: "#14060b", bg2: "#2a0a16", grid: "#4f1629", border: "#ff385c", accent: "#ff9f1c", gold: "#ffe066" },
  emerald_earth: { bg1: "#051412", bg2: "#0a2a24", grid: "#164e44", border: "#10b981", accent: "#38bdf8", gold: "#fde047" },
  royal_violet: { bg1: "#0e061b", bg2: "#230f3d", grid: "#3c1f63", border: "#a855f7", accent: "#00e5ff", gold: "#facc15" },
};

const THUMB_PALETTES = {
  cyan_magenta: { a: "#00e5ff", b: "#ff3cac", bg1: "#050b1d", bg2: "#1e0826" },
  gold_dark: { a: "#ffd166", b: "#ff7b00", bg1: "#120e05", bg2: "#2b1d07" },
  red_blue: { a: "#ff2a55", b: "#2b8eff", bg1: "#19070d", bg2: "#08172d" },
  emerald_cyan: { a: "#10b981", b: "#00e5ff", bg1: "#051613", bg2: "#061b29" },
};

const app = {
  countries: [],
  flagMap: new Map(),
  selected: ["IN", "US", "JP", "BR", "GB", "FR", "DE", "PK", "KR", "CN", "RU", "AU", "CA", "IT", "ES", "PT"],
  playing: true,
  sim: null,
  lastVerifiedWinner: null,
  exporting: false,
  recorder: null,
  exportCancel: false,
  liveScene: "starting_soon",
  liveRemaining: 300,
  liveRunning: false,
  liveLastTick: performance.now(),
  scheduleRows: [],
  analytics: [],
};

function $(id) {
  return document.getElementById(id);
}

function flagUrl(code) {
  return `/assets/flags/${String(code).toLowerCase()}.png`;
}

function flagAltUrl(code) {
  return `/CountryFlagsBattleShorts/assets/flags/${String(code).toLowerCase()}.png`;
}

function getCountry(code) {
  const k = String(code).toUpperCase();
  return app.countries.find((c) => c.code === k) || { code: k, name: k, color: "#38bdf8" };
}

function loadFlag(code) {
  const k = String(code).toUpperCase();
  if (app.flagMap.has(k)) return app.flagMap.get(k);
  const img = new Image();
  img.onerror = () => {
    if (!img.dataset.altTried) {
      img.dataset.altTried = "1";
      img.src = flagAltUrl(k);
    }
  };
  img.src = flagUrl(k);
  app.flagMap.set(k, img);
  return img;
}

async function preloadFlags() {
  const chip = $("flags-status-chip");
  let loaded = 0;
  await Promise.all(
    app.countries.map((c) => new Promise((resolve) => {
      const im = loadFlag(c.code);
      if (im.complete && im.naturalWidth > 0) {
        loaded += 1;
        resolve();
        return;
      }
      const done = () => {
        if (im.naturalWidth > 0) loaded += 1;
        resolve();
      };
      im.addEventListener("load", done, { once: true });
      im.addEventListener("error", done, { once: true });
      setTimeout(done, 4000);
    }))
  );
  if (chip) chip.textContent = `Offline Flags: ${loaded}/${app.countries.length}`;
}

async function loadCountriesMeta() {
  for (const url of ["/api/meta", "/meta.json?v=13", "/static/meta.json?v=13"]) {
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) continue;
      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("json")) continue;
      const data = await res.json();
      if (Array.isArray(data.countries) && data.countries.length > 0) {
        return data.countries;
      }
    } catch (_) {}
  }
  throw new Error("Unable to load local country metadata.");
}

function fmtMMSS(sec) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

function copyText(str, btn) {
  navigator.clipboard?.writeText(str).then(() => {
    if (!btn) return;
    const old = btn.textContent;
    btn.textContent = "Copied!";
    setTimeout(() => { btn.textContent = old; }, 1200);
  }).catch(() => {});
}

/* ==================== TABS (Accessible pattern) ==================== */
function initTabs() {
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

  function selectTab(tab, moveFocus = false) {
    const targetId = tab.dataset.panel;
    tabs.forEach((t) => {
      const active = t === tab;
      t.setAttribute("aria-selected", String(active));
      t.tabIndex = active ? 0 : -1;
    });
    panels.forEach((p) => {
      if (p.id === targetId) p.removeAttribute("hidden");
      else p.setAttribute("hidden", "until-found");
    });
    if (moveFocus) tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (targetId === "panel-thumb") drawThumbnail();
    if (targetId === "panel-seo") syncSeoPreviewThumb();
    if (targetId === "panel-live") drawLiveCanvas();
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => selectTab(tab, false));
    tab.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight") next = tabs[(idx + 1) % tabs.length];
      else if (e.key === "ArrowLeft") next = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (e.key === "Home") next = tabs[0];
      else if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        selectTab(next, true);
      }
    });
  });

  panels.forEach((p) => {
    p.addEventListener("beforematch", () => {
      const owner = tabs.find((t) => t.dataset.panel === p.id);
      if (owner) selectTab(owner, false);
    });
  });
}

/* ==================== 1. LONG-FORM 16:9 BUILDER ==================== */
function getBuilderConfig() {
  return {
    title: $("lf-title").value.trim() || "Country Flags Championship",
    subtitle: $("lf-subtitle").value.trim() || "16:9 LONG-FORM TOURNAMENT",
    duration: Number($("lf-duration").value) || 900,
    format: $("lf-format").value,
    elimRule: $("lf-elim-rule").value,
    perRound: Math.max(2, Number($("lf-fighters-per-round").value) || 4),
    totalRounds: Math.max(2, Math.min(64, Number($("lf-rounds").value) || 12)),
    theme: $("lf-theme").value,
    autoAnnounce: $("lf-auto-announce").checked,
    carryHp: $("lf-carry-hp").checked,
    countries: app.selected.length >= 2 ? [...app.selected] : ["IN", "US"],
  };
}

function renderCountryPicker() {
  const wrap = $("lf-country-picker");
  const q = $("lf-country-search").value.trim().toLowerCase();
  $("lf-country-count").textContent = String(app.selected.length);
  wrap.innerHTML = "";
  app.countries
    .filter((c) => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q))
    .forEach((c) => {
      const btn = document.createElement("button");
      const active = app.selected.includes(c.code);
      btn.type = "button";
      btn.className = `c-chip${active ? " selected" : ""}`;
      btn.innerHTML = `<img src="${flagUrl(c.code)}" alt=""><span>${c.name}</span>`;
      btn.querySelector("img").onerror = function () {
        this.onerror = null;
        this.src = flagAltUrl(c.code);
      };
      btn.addEventListener("click", () => {
        if (active) {
          if (app.selected.length <= 2) return;
          app.selected = app.selected.filter((x) => x !== c.code);
        } else {
          app.selected.push(c.code);
        }
        renderCountryPicker();
        initLongFormSim();
      });
      wrap.appendChild(btn);
    });
}

function makeFighter(code, idx, count, cfg, wins = 0, carryHp = null) {
  const c = getCountry(code);
  const rad = count <= 4 ? 46 : count <= 8 ? 36 : 26;
  const maxHp = 120;
  const hp = carryHp !== null && cfg.carryHp ? Math.min(maxHp, Math.max(45, carryHp + 45)) : maxHp;
  const ang = (idx / Math.max(1, count)) * Math.PI * 2;
  const dist = Math.min(200, 100 + count * 10);
  const cx = (ARENA.l + ARENA.r) * 0.5;
  const cy = (ARENA.t + ARENA.b) * 0.5;
  const vAng = Math.random() * Math.PI * 2;
  const spd = 230 + Math.random() * 110;
  return {
    code: c.code,
    name: c.name,
    color: c.color,
    x: cx + Math.cos(ang) * dist,
    y: cy + Math.sin(ang) * dist * 0.65,
    vx: Math.cos(vAng) * spd,
    vy: Math.sin(vAng) * spd,
    r: rad,
    hp,
    maxHp,
    alive: true,
    wins,
    kills: 0,
    flash: 0,
  };
}

function initLongFormSim() {
  const cfg = getBuilderConfig();
  const pool = [...cfg.countries];
  const batch = cfg.format === "endless_royale" ? pool.slice(0, Math.min(24, pool.length)) : pool.slice(0, cfg.perRound);
  const queue = pool.slice(batch.length);
  app.sim = {
    cfg,
    round: 1,
    totalRounds: cfg.totalRounds,
    sec: 0,
    roundSec: 0,
    roundDurLimit: Math.max(18, Math.round(cfg.duration / Math.max(1, cfg.totalRounds))),
    queue,
    fighters: batch.map((code, i) => makeFighter(code, i, batch.length, cfg)),
    winsMap: {},
    winner: null,
    winAt: null,
    champion: null,
    particles: [],
    popups: [],
  };
  updateStandingsUI();
}

function advanceRound() {
  const sim = app.sim;
  if (!sim) return;
  const cfg = sim.cfg;
  const winObj = sim.winner || sim.fighters.filter((f) => f.alive).sort((a, b) => b.hp - a.hp)[0] || sim.fighters[0];
  if (winObj) {
    sim.winsMap[winObj.code] = (sim.winsMap[winObj.code] || 0) + 1;
  }
  if (sim.round >= sim.totalRounds && cfg.format !== "endless_royale") {
    sim.champion = winObj;
    app.lastVerifiedWinner = winObj ? { code: winObj.code, name: winObj.name, wins: sim.winsMap[winObj.code] || 1 } : null;
    updateStandingsUI();
    return;
  }
  sim.round += 1;
  sim.roundSec = 0;
  sim.winner = null;
  sim.winAt = null;
  const need = Math.max(1, cfg.perRound - 1);
  let challengers = [];
  if (sim.queue.length >= need) {
    challengers = sim.queue.splice(0, need);
  } else {
    challengers = [...sim.queue];
    sim.queue = [];
    const refill = cfg.countries.filter((c) => c !== winObj?.code && !challengers.includes(c));
    refill.sort(() => Math.random() - 0.5);
    sim.queue.push(...refill);
    while (challengers.length < need && sim.queue.length > 0) challengers.push(sim.queue.shift());
  }
  const nextBatch = winObj ? [winObj.code, ...challengers] : challengers;
  sim.fighters = nextBatch.map((code, i) => makeFighter(code, i, nextBatch.length, cfg, sim.winsMap[code] || 0, i === 0 && winObj ? winObj.hp : null));
  updateStandingsUI();
}

function stepLongFormSim(dt) {
  const sim = app.sim;
  if (!sim || sim.champion) return;
  sim.sec += dt;
  sim.roundSec += dt;
  const alive = sim.fighters.filter((f) => f.alive);

  if (!sim.winner) {
    for (const f of alive) {
      f.flash = Math.max(0, f.flash - dt * 5);
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.x - f.r < ARENA.l) { f.x = ARENA.l + f.r; f.vx = Math.abs(f.vx); }
      if (f.x + f.r > ARENA.r) { f.x = ARENA.r - f.r; f.vx = -Math.abs(f.vx); }
      if (f.y - f.r < ARENA.t) { f.y = ARENA.t + f.r; f.vy = Math.abs(f.vy); }
      if (f.y + f.r > ARENA.b) { f.y = ARENA.b - f.r; f.vy = -Math.abs(f.vy); }
    }
    for (let i = 0; i < alive.length; i++) {
      for (let j = i + 1; j < alive.length; j++) {
        const a = alive[i];
        const b = alive[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        const md = a.r + b.r;
        if (d > 0.01 && d < md) {
          const nx = dx / d;
          const ny = dy / d;
          const ov = (md - d) * 0.5;
          a.x -= nx * ov; a.y -= ny * ov;
          b.x += nx * ov; b.y += ny * ov;
          const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (vn < 0) {
            a.vx += vn * nx; a.vy += vn * ny;
            b.vx -= vn * nx; b.vy -= vn * ny;
            const dmgA = 6 + Math.random() * 8;
            const dmgB = 6 + Math.random() * 8;
            a.hp = Math.max(0, a.hp - dmgA);
            b.hp = Math.max(0, b.hp - dmgB);
            a.flash = 1; b.flash = 1;
            const mx = (a.x + b.x) * 0.5;
            const my = (a.y + b.y) * 0.5;
            for (let k = 0; k < 5; k++) {
              const pa = Math.random() * Math.PI * 2;
              const ps = 90 + Math.random() * 190;
              sim.particles.push({ x: mx, y: my, vx: Math.cos(pa) * ps, vy: Math.sin(pa) * ps, life: 0.35, color: "#ffd166" });
            }
            if (a.hp <= 0) { a.alive = false; b.kills += 1; sim.popups.push({ x: a.x, y: a.y, text: "KO!", color: "#ff4d6d", life: 0.8 }); }
            if (b.hp <= 0) { b.alive = false; a.kills += 1; sim.popups.push({ x: b.x, y: b.y, text: "KO!", color: "#ff4d6d", life: 0.8 }); }
          }
        }
      }
    }

    const rem = sim.fighters.filter((f) => f.alive);
    if (rem.length === 1) {
      sim.winner = rem[0];
      sim.winAt = sim.sec;
    } else if (rem.length === 0) {
      sim.winner = sim.fighters[0];
      sim.winner.alive = true;
      sim.winner.hp = 10;
      sim.winAt = sim.sec;
    } else if (sim.cfg.elimRule === "time_limit" && sim.roundSec >= Math.min(25, sim.roundDurLimit)) {
      sim.winner = rem.sort((a, b) => b.hp - a.hp)[0];
      sim.winAt = sim.sec;
    } else if (sim.cfg.elimRule === "hp_threshold" && sim.roundSec >= 18) {
      sim.winner = rem.sort((a, b) => b.hp - a.hp)[0];
      sim.winAt = sim.sec;
    }
  } else if (sim.sec - sim.winAt >= 2.2) {
    advanceRound();
  }

  sim.particles = sim.particles.filter((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; return p.life > 0; });
  sim.popups = sim.popups.filter((p) => { p.y -= 45 * dt; p.life -= dt; return p.life > 0; });

  if (Math.floor(sim.sec * 4) !== Math.floor((sim.sec - dt) * 4)) {
    updateStandingsUI();
  }
}

function drawLongFormCanvas(targetCanvas = $("lf-canvas")) {
  const sim = app.sim;
  const cvs = targetCanvas || $("lf-canvas");
  if (!sim || !cvs) return;
  const ctx = cvs.getContext("2d");
  if (!ctx) return;
  const th = THEMES[sim.cfg.theme] || THEMES.neon_arena;
  ctx.setTransform(cvs.width / LF_W, 0, 0, cvs.height / LF_H, 0, 0);

  const grad = ctx.createLinearGradient(0, 0, LF_W, LF_H);
  grad.addColorStop(0, th.bg1);
  grad.addColorStop(1, th.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LF_W, LF_H);

  // Subtle scrolling neon grid
  ctx.strokeStyle = th.grid;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.55;
  const off = (sim.sec * 24) % 60;
  for (let x = ARENA.l; x <= ARENA.r; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, ARENA.t); ctx.lineTo(x, ARENA.b); ctx.stroke();
  }
  for (let y = ARENA.t + off; y <= ARENA.b; y += 60) {
    ctx.beginPath(); ctx.moveTo(ARENA.l, y); ctx.lineTo(ARENA.r, y); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Arena frame
  ctx.strokeStyle = th.border;
  ctx.lineWidth = 4;
  ctx.strokeRect(ARENA.l, ARENA.t, ARENA.r - ARENA.l, ARENA.b - ARENA.t);

  // Top broadcast header
  ctx.fillStyle = "rgba(8, 12, 24, 0.88)";
  ctx.fillRect(0, 0, LF_W, 92);
  ctx.fillStyle = th.border;
  ctx.fillRect(0, 90, LF_W, 2);

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = "900 32px system-ui, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(sim.cfg.title.toUpperCase(), 42, 34, 860);
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.fillStyle = th.accent;
  ctx.fillText(`${sim.cfg.subtitle.toUpperCase()}  •  ${fmtMMSS(sim.sec)} / ${fmtMMSS(sim.cfg.duration)}`, 42, 68);

  ctx.textAlign = "right";
  ctx.font = "800 22px system-ui, sans-serif";
  ctx.fillStyle = th.gold;
  ctx.fillText(`ROUND ${sim.round} / ${sim.totalRounds}`, LF_W - 42, 36);
  ctx.font = "700 16px system-ui, sans-serif";
  ctx.fillStyle = "#cbd5e1";
  ctx.fillText(`${sim.cfg.countries.length} COUNTRIES • QUEUE: ${sim.queue.length}`, LF_W - 42, 66);

  // Fighters
  for (const f of sim.fighters) {
    if (!f.alive) continue;
    ctx.save();
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    const img = loadFlag(f.code);
    if (img.complete && img.naturalWidth > 0) {
      const sc = Math.max((f.r * 2) / img.naturalWidth, (f.r * 2) / img.naturalHeight);
      const dw = img.naturalWidth * sc;
      const dh = img.naturalHeight * sc;
      ctx.drawImage(img, f.x - dw / 2, f.y - dh / 2, dw, dh);
    } else {
      ctx.fillStyle = f.color;
      ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }
    ctx.restore();

    ctx.strokeStyle = f.flash > 0.2 ? "#ffffff" : th.border;
    ctx.lineWidth = f.flash > 0.2 ? 5 : 3;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.stroke();

    // HP bar
    const bw = f.r * 1.9;
    const pct = Math.max(0, Math.min(1, f.hp / f.maxHp));
    ctx.fillStyle = "#111827";
    ctx.fillRect(f.x - bw / 2, f.y - f.r - 14, bw, 8);
    ctx.fillStyle = pct > 0.45 ? "#22c55e" : pct > 0.22 ? "#f59e0b" : "#ef4444";
    ctx.fillRect(f.x - bw / 2, f.y - f.r - 14, bw * pct, 8);

    // Name tag
    ctx.textAlign = "center";
    ctx.font = "800 15px system-ui, sans-serif";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 4;
    const lbl = f.wins > 0 ? `${f.name.toUpperCase()} (${f.wins}W)` : f.name.toUpperCase();
    ctx.strokeText(lbl, f.x, f.y + f.r + 16);
    ctx.fillStyle = "#fff";
    ctx.fillText(lbl, f.x, f.y + f.r + 16);
  }

  for (const p of sim.particles) {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const pop of sim.popups) {
    ctx.textAlign = "center";
    ctx.font = "900 22px system-ui, sans-serif";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 4;
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }

  // Winner / Champion Announcement Banner
  if (sim.cfg.autoAnnounce && (sim.champion || sim.winner)) {
    const who = sim.champion || sim.winner;
    ctx.fillStyle = "rgba(5, 8, 18, 0.86)";
    ctx.fillRect(260, 290, 760, 140);
    ctx.strokeStyle = sim.champion ? th.gold : th.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(260, 290, 760, 140);
    ctx.textAlign = "center";
    ctx.font = "900 26px system-ui, sans-serif";
    ctx.fillStyle = sim.champion ? th.gold : th.accent;
    ctx.fillText(sim.champion ? "🏆 GRAND CHAMPION CROWNED!" : `ROUND ${sim.round} WINNER`, LF_W / 2, 332);
    ctx.font = "900 44px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(who.name.toUpperCase(), LF_W / 2, 386);
  }

  // Bottom broadcast ticker
  ctx.fillStyle = "rgba(8, 12, 24, 0.92)";
  ctx.fillRect(0, 658, LF_W, 62);
  ctx.fillStyle = th.accent;
  ctx.fillRect(0, 658, LF_W, 2);
  ctx.textAlign = "left";
  ctx.font = "700 18px system-ui, sans-serif";
  ctx.fillStyle = "#e2e8f0";
  const topLeader = Object.entries(sim.winsMap).sort((a, b) => b[1] - a[1])[0];
  const leaderTxt = topLeader ? `LEADER: ${getCountry(topLeader[0]).name.toUpperCase()} (${topLeader[1]} WINS)` : "MATCH IN PROGRESS";
  ctx.fillText(`${leaderTxt}   |   RULE: ${sim.cfg.elimRule.replace(/_/g, " ").toUpperCase()}   |   16:9 LONG-FORM CMS`, 42, 690);
}

function updateStandingsUI() {
  const sim = app.sim;
  if (!sim) return;
  $("lf-round-badge").textContent = sim.champion ? "CHAMPIONSHIP COMPLETE" : `Round ${sim.round} / ${sim.totalRounds}`;
  $("lf-match-status").textContent = sim.champion
    ? `Grand Champion: ${sim.champion.name} (${sim.winsMap[sim.champion.code] || 1}W) — Ready for outro`
    : sim.winner
      ? `Round ${sim.round} Winner: ${sim.winner.name} — Advancing...`
      : `Live Sim • ${fmtMMSS(sim.sec)} / ${fmtMMSS(sim.cfg.duration)} • ${sim.fighters.filter((f) => f.alive).length} alive`;

  const grid = $("lf-standings-grid");
  grid.innerHTML = "";
  sim.fighters.forEach((f) => {
    const div = document.createElement("div");
    div.className = "standing-item";
    const pct = Math.max(0, Math.min(100, Math.round((f.hp / f.maxHp) * 100)));
    div.innerHTML = `<img src="${flagUrl(f.code)}" alt=""><div class="s-meta"><div class="s-name">${f.name} ${f.wins ? `(${f.wins}W)` : ""}</div><div class="hp-bar"><span style="width:${pct}%"></span></div></div><strong>${f.alive ? `${Math.ceil(f.hp)}` : "KO"}</strong>`;
    div.querySelector("img").onerror = function () {
      this.onerror = null;
      this.src = flagAltUrl(f.code);
    };
    grid.appendChild(div);
  });
}

function lfIsMobile() {
  const ua = navigator.userAgent || "";
  return /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(ua)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function lfIsSafariOrWebKit() {
  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|Android/i.test(ua);
  return isIOS || isSafari;
}

function lfTriggerDownload(url, filename) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { try { a.remove(); } catch (_) {} }, 2000);
}

function lfDownloadDataOrBlob(canvasOrBlob, filename, mimeType) {
  if (canvasOrBlob instanceof Blob) {
    const url = URL.createObjectURL(canvasOrBlob);
    lfTriggerDownload(url, filename);
    setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
    return;
  }
  if (canvasOrBlob && canvasOrBlob.toBlob) {
    canvasOrBlob.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      lfTriggerDownload(url, filename);
      setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) {} }, 15000);
    }, mimeType || "image/png");
  } else if (canvasOrBlob && canvasOrBlob.toDataURL) {
    lfTriggerDownload(canvasOrBlob.toDataURL(mimeType || "image/png"), filename);
  }
}

const LF_FORMAT_MIMES = {
  mp4: [
    "video/mp4;codecs=avc1.640028,mp4a.40.2",
    "video/mp4;codecs=avc1.4D4028,mp4a.40.2",
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4;codecs=avc1.42E01E,opus",
    "video/mp4;codecs=avc1.42E01E",
    "video/mp4;codecs=avc1",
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
  mov: ["video/quicktime;codecs=avc1", "video/quicktime"],
  mkv: ["video/x-matroska;codecs=avc1,opus", "video/x-matroska;codecs=vp9,opus", "video/x-matroska"],
};

function lfSupportedMimes(fmt) {
  if (typeof MediaRecorder === "undefined" || typeof MediaRecorder.isTypeSupported !== "function") return [];
  const check = (list) => list.filter((m) => {
    try { return MediaRecorder.isTypeSupported(m); } catch (_) { return false; }
  });
  if (fmt && fmt !== "auto" && LF_FORMAT_MIMES[fmt]) return check(LF_FORMAT_MIMES[fmt]);
  return [
    ...check(LF_FORMAT_MIMES.mp4),
    ...check(LF_FORMAT_MIMES.webm),
    ...check(LF_FORMAT_MIMES.mkv),
    ...check(LF_FORMAT_MIMES.mov),
  ].filter((v, i, a) => a.indexOf(v) === i);
}

function lfContainerFromMime(mime) {
  const m = String(mime || "").toLowerCase();
  if (m.includes("mp4")) return { ext: "mp4", mimeType: "video/mp4", label: "MP4" };
  if (m.includes("quicktime") || m.includes("mov")) return { ext: "mov", mimeType: "video/quicktime", label: "MOV" };
  if (m.includes("matroska") || m.includes("mkv")) return { ext: "mkv", mimeType: "video/x-matroska", label: "MKV" };
  return { ext: "webm", mimeType: "video/webm", label: "WebM" };
}

function lfSafeResolution(reqW, reqH) {
  const mobile = lfIsMobile();
  const maxW = mobile ? 1920 : 3840;
  const maxH = mobile ? 1080 : 2160;
  let w = Math.max(640, Number(reqW) || LF_W);
  let h = Math.max(360, Number(reqH) || LF_H);
  let scale = 1;
  if (w > maxW || h > maxH) scale = Math.min(maxW / w, maxH / h);
  w = Math.floor((w * scale) / 2) * 2;
  h = Math.floor((h * scale) / 2) * 2;
  return { width: w, height: h, capped: w !== reqW || h !== reqH };
}

function lfProbeMeta(url) {
  return new Promise((resolve) => {
    const v = document.createElement("video");
    v.preload = "metadata";
    v.muted = true;
    v.playsInline = true;
    let done = false;
    const finish = (val) => {
      if (done) return;
      done = true;
      clearTimeout(to);
      v.onloadedmetadata = null;
      v.onerror = null;
      try { v.removeAttribute("src"); v.load(); } catch (_) {}
      resolve(val);
    };
    const to = setTimeout(() => finish({ duration: null, width: 0, height: 0 }), 3500);
    v.onloadedmetadata = () => finish({
      duration: (Number.isFinite(v.duration) && v.duration > 0) ? v.duration : null,
      width: v.videoWidth || 0,
      height: v.videoHeight || 0,
    });
    v.onerror = () => finish({ duration: null, width: 0, height: 0 });
    v.src = url;
  });
}

function lfUpdateFormatOptions() {
  const sel = $("lf-export-format");
  if (!sel) return;
  const mp4Ok = lfSupportedMimes("mp4").length > 0;
  const webmOk = lfSupportedMimes("webm").length > 0;
  const movOk = lfSupportedMimes("mov").length > 0;
  const mkvOk = lfSupportedMimes("mkv").length > 0;
  for (const opt of sel.options) {
    if (opt.value === "auto") opt.textContent = `Auto Best (${mp4Ok ? "MP4 ✓" : webmOk ? "WebM ✓" : "Unsupported"})`;
    if (opt.value === "mp4") opt.textContent = `MP4 (H.264) — ${mp4Ok ? "✓" : "Fallback WebM"}`;
    if (opt.value === "webm") opt.textContent = `WebM (VP9/VP8) — ${webmOk ? "✓" : "Fallback MP4"}`;
    if (opt.value === "mov") opt.textContent = `MOV — ${movOk ? "✓" : "Fallback"}`;
    if (opt.value === "mkv") opt.textContent = `MKV — ${mkvOk ? "✓" : "Fallback"}`;
  }
}

function lfShowReadyExport(item, summary) {
  app.lastExport = item;
  const box = $("lf-export-ready");
  const meta = $("lf-export-ready-meta");
  const vid = $("lf-export-preview");
  const shareBtn = $("lf-btn-ready-share");
  const openLink = $("lf-btn-ready-open");
  if (!box) return;
  box.classList.remove("hidden");
  if (meta) meta.textContent = summary;
  if (vid) {
    vid.src = item.url;
    vid.load();
  }
  if (openLink) {
    openLink.href = item.url;
    openLink.download = item.filename;
  }
  let canShare = false;
  if (typeof navigator.share === "function" && typeof navigator.canShare === "function" && typeof File !== "undefined") {
    try {
      const f = new File([item.blob], item.filename, { type: item.mimeType });
      canShare = navigator.canShare({ files: [f] });
    } catch (_) {}
  }
  if (shareBtn) shareBtn.classList.toggle("hidden", !canShare);
}

function exportBlueprintJson() {
  const cfg = getBuilderConfig();
  const payload = {
    schema: "country-flags-longform-blueprint/v1",
    generated_at: new Date().toISOString(),
    resolution: $("lf-export-res")?.value || "1280x720",
    target_duration_seconds: cfg.duration,
    target_duration_label: fmtMMSS(cfg.duration),
    ...cfg,
    schedule: app.scheduleRows,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  lfDownloadDataOrBlob(blob, `longform_blueprint_${cfg.duration}s.json`, "application/json");
}

function lfCreateRecorder(stream, candidates, targetBps) {
  const bitrates = [targetBps, Math.min(targetBps, 8_000_000), 0];
  const list = candidates.length ? candidates : [""];
  for (const mime of list) {
    for (const br of bitrates) {
      try {
        const opts = {};
        if (mime) opts.mimeType = mime;
        if (br > 0) opts.videoBitsPerSecond = br;
        const rec = Object.keys(opts).length ? new MediaRecorder(stream, opts) : new MediaRecorder(stream);
        return { rec, requestedMime: mime };
      } catch (_) {}
    }
  }
  throw new Error("No supported MediaRecorder codec on this browser.");
}

async function startLongFormVideoExport() {
  if (app.exporting) return;
  const previewCvs = $("lf-canvas");
  if ($("lf-export-ready")) $("lf-export-ready").classList.add("hidden");
  const targetSec = Math.max(15, Number($("lf-export-seconds").value) || 30);
  const bps = Number($("lf-export-mbps").value) || 8_000_000;
  const fps = Math.min(60, Math.max(24, Number($("lf-export-fps")?.value) || 30));
  const [reqW, reqH] = ($("lf-export-res")?.value || "1280x720").split("x").map(Number);
  const res = lfSafeResolution(reqW, reqH);

  let exportCvs = previewCvs;
  const useOffscreen = (res.width !== LF_W || res.height !== LF_H);
  if (useOffscreen) {
    if (!app.exportCanvas) app.exportCanvas = document.createElement("canvas");
    app.exportCanvas.width = res.width;
    app.exportCanvas.height = res.height;
    exportCvs = app.exportCanvas;
  }
  const previewCtx = useOffscreen ? previewCvs.getContext("2d") : null;

  // PRIMARY: Universal WebCodecs H.264 + AAC -> Faststart Non-Fragmented MP4 (exact duration, never 00:00 on YouTube!)
  if (window.UniversalMP4Engine && typeof VideoEncoder !== "undefined" && typeof VideoFrame !== "undefined") {
    app.exporting = true;
    app.exportCancel = false;
    $("lf-btn-export-video").disabled = true;
    $("lf-btn-cancel-export").classList.remove("hidden");
    $("lf-export-progress").classList.remove("hidden");
    $("lf-export-progress").value = 0;
    let wakeLock = null;
    if (navigator.wakeLock && typeof navigator.wakeLock.request === "function") {
      try { wakeLock = await navigator.wakeLock.request("screen"); } catch (_) {}
    }
    initLongFormSim();
    try {
      const result = await window.UniversalMP4Engine.exportCanvasToMP4({
        canvas: exportCvs,
        width: res.width,
        height: res.height,
        fps,
        durationSec: targetSec,
        bitrate: bps,
        renderFrame: (idx, dt) => {
          if (idx > 0) stepLongFormSim(dt);
          drawLongFormCanvas(exportCvs);
          if (previewCtx && idx % 2 === 0) {
            previewCtx.setTransform(1, 0, 0, 1, 0, 0);
            previewCtx.drawImage(exportCvs, 0, 0, LF_W, LF_H);
          }
        },
        getSfxEvents: () => [],
        audioConfigInput: { bpm: 144, bass_boost: 1.4, music_vol: 0.65, sfx_vol: 0.7, sfx_enabled: false, audio_style: "epic_bass" },
        onProgress: ({ frame, total, percent, stage, bytes }) => {
          $("lf-export-progress").value = percent;
          $("lf-export-status").textContent = `${stage} • ${res.width}×${res.height} • ${frame}/${total}f (${percent}%) • ${(bytes / 1_048_576).toFixed(2)} MB`;
        },
        isCancelled: () => app.exportCancel,
      });
      if (wakeLock) { try { wakeLock.release(); } catch (_) {} }
      app.exporting = false;
      $("lf-btn-export-video").disabled = false;
      $("lf-btn-cancel-export").classList.add("hidden");
      if (result && result.cancelled) {
        $("lf-export-status").textContent = "Export cancelled.";
        return;
      }
      if (result && result.blob && result.blob.size > 0) {
        const url = URL.createObjectURL(result.blob);
        const meta = await lfProbeMeta(url);
        const finalSec = meta.duration || targetSec;
        const outW = meta.width || result.width;
        const outH = meta.height || result.height;
        const mb = result.blob.size / 1_048_576;
        const mbps = (result.blob.size * 8) / Math.max(0.5, finalSec) / 1_000_000;
        const fname = `longform_flags_${outW}x${outH}_${Math.round(finalSec)}s.mp4`;
        const summary = `VERIFIED MP4 (YouTube Ready): ${fname} • ${outW}×${outH} • ${finalSec.toFixed(1)}s • ${result.frames}f • ${mb.toFixed(2)} MB • ${mbps.toFixed(2)} Mbps${result.hasAudio ? " • AAC Audio" : ""}`;
        $("lf-export-progress").value = 100;
        $("lf-export-status").textContent = lfIsMobile() ? `${summary} — Tap Download or Save / Share below.` : summary;
        lfShowReadyExport({ url, blob: result.blob, filename: fname, mimeType: "video/mp4" }, summary);
        if (!lfIsMobile()) lfTriggerDownload(url, fname);
        return;
      }
    } catch (err) {
      if (wakeLock) { try { wakeLock.release(); } catch (_) {} }
      app.exporting = false;
      $("lf-btn-export-video").disabled = false;
      $("lf-btn-cancel-export").classList.add("hidden");
      console.warn("Long-form WebCodecs fallback to fixed MediaRecorder:", err);
    }
  }

  if (typeof MediaRecorder === "undefined" || !previewCvs.captureStream) {
    $("lf-export-status").textContent = "Video export is not supported in this browser. Open in Chrome or Safari.";
    return;
  }
  const reqFmt = "auto";
  const totalFrames = targetSec * fps;

  const mobileOrSafari = lfIsMobile() || lfIsSafariOrWebKit();
  let stream;
  let manual = false;
  try {
    if (!mobileOrSafari) {
      stream = exportCvs.captureStream(0);
      const vt = stream.getVideoTracks()[0];
      if (vt && typeof vt.requestFrame === "function") manual = true;
      else { stream.getTracks().forEach((t) => t.stop()); stream = exportCvs.captureStream(fps); }
    } else {
      stream = exportCvs.captureStream(fps);
    }
  } catch (_) {
    stream = exportCvs.captureStream(fps);
  }
  const vt = stream.getVideoTracks()[0];

  const reqMimes = lfSupportedMimes(reqFmt);
  const fallbackMimes = lfSupportedMimes("auto");
  const candidates = [...reqMimes, ...fallbackMimes].filter((v, i, a) => a.indexOf(v) === i);
  const exactSupported = reqFmt === "auto" || reqMimes.length > 0;

  let created;
  try {
    created = lfCreateRecorder(stream, candidates, bps);
  } catch (err) {
    stream.getTracks().forEach((t) => t.stop());
    $("lf-export-status").textContent = `Export failed: ${err.message}`;
    return;
  }
  const { rec, requestedMime } = created;
  const activeMime = rec.mimeType || requestedMime || "video/webm";

  let wakeLock = null;
  if (navigator.wakeLock && typeof navigator.wakeLock.request === "function") {
    try { wakeLock = await navigator.wakeLock.request("screen"); } catch (_) {}
  }

  const chunks = [];
  let bytes = 0;
  let frames = 0;
  let finalized = false;
  let timer = null;
  app.exporting = true;
  app.exportCancel = false;
  app.recorder = rec;
  $("lf-btn-export-video").disabled = true;
  $("lf-btn-cancel-export").classList.remove("hidden");
  $("lf-export-progress").classList.remove("hidden");
  $("lf-export-progress").value = 0;
  initLongFormSim();
  drawLongFormCanvas(exportCvs);
  if (previewCtx) {
    previewCtx.setTransform(1, 0, 0, 1, 0, 0);
    previewCtx.drawImage(exportCvs, 0, 0, LF_W, LF_H);
  }

  const cleanup = () => {
    if (timer) { clearInterval(timer); timer = null; }
    if (wakeLock) { try { wakeLock.release(); } catch (_) {} wakeLock = null; }
    app.exporting = false;
    app.recorder = null;
    try { stream.getTracks().forEach((t) => t.stop()); } catch (_) {}
    $("lf-btn-export-video").disabled = false;
    $("lf-btn-cancel-export").classList.add("hidden");
  };

  const startMs = performance.now();
  const frameMs = 1000 / fps;
  rec.ondataavailable = (e) => { if (e.data && e.data.size) { chunks.push(e.data); bytes += e.data.size; } };
  rec.onerror = (ev) => {
    if (finalized) return;
    finalized = true;
    cleanup();
    $("lf-export-status").textContent = `Export error: ${ev?.error?.message || "MediaRecorder failed on this device"}`;
  };
  rec.onstop = async () => {
    if (finalized) return;
    finalized = true;
    const elapsedSec = Math.max(0.5, (performance.now() - startMs) / 1000);
    cleanup();
    if (app.exportCancel || !chunks.length) {
      $("lf-export-status").textContent = app.exportCancel ? "Export cancelled." : "No video data captured. Try 1280×720 / 30 FPS / Auto Best.";
      return;
    }
    const info = lfContainerFromMime(rec.mimeType || activeMime || chunks[0].type || "video/webm");
    let blob = new Blob(chunks, { type: info.mimeType });
    if (window.UniversalMP4Engine) {
      if (info.ext === "webm") blob = await window.UniversalMP4Engine.patchWebmDurationFixed(blob, elapsedSec);
      else if (info.ext === "mp4" || info.ext === "mov") blob = await window.UniversalMP4Engine.patchMp4DurationFixed(blob, elapsedSec);
    }
    const url = URL.createObjectURL(blob);
    const meta = await lfProbeMeta(url);
    const finalSec = meta.duration || elapsedSec;
    const outW = meta.width || res.width;
    const outH = meta.height || res.height;
    const mb = blob.size / 1_048_576;
    const mbps = (blob.size * 8) / Math.max(0.5, finalSec) / 1_000_000;
    const fname = `longform_flags_${outW}x${outH}_${Math.round(finalSec)}s.${info.ext}`;
    const fbNote = (!exactSupported && reqFmt !== "auto") ? ` • Exported real ${info.label}` : "";
    const summary = `VERIFIED (${info.label}): ${fname} • ${outW}×${outH} • ${finalSec.toFixed(1)}s • ${frames}f • ${mb.toFixed(2)} MB • ${mbps.toFixed(2)} Mbps${fbNote}`;
    $("lf-export-progress").value = 100;
    $("lf-export-status").textContent = lfIsMobile() ? `${summary} — Tap Download or Save / Share below.` : summary;
    lfShowReadyExport({ url, blob, filename: fname, mimeType: info.mimeType }, summary);
    if (!lfIsMobile()) lfTriggerDownload(url, fname);
  };
  try { rec.start(1000); } catch (_) { rec.start(); }
  timer = setInterval(() => {
    if (app.exportCancel || rec.state === "inactive") return;
    const elapsedMs = performance.now() - startMs;
    const want = Math.min(totalFrames, Math.floor(elapsedMs / frameMs) + 1);
    let stepped = 0;
    while (frames < want && stepped < 2) {
      stepLongFormSim(1 / fps);
      drawLongFormCanvas(exportCvs);
      if (previewCtx && (frames % 2 === 0)) {
        previewCtx.setTransform(1, 0, 0, 1, 0, 0);
        previewCtx.drawImage(exportCvs, 0, 0, LF_W, LF_H);
      }
      if (manual && vt) try { vt.requestFrame(); } catch (_) {}
      frames += 1;
      stepped += 1;
    }
    const pct = Math.min(99, Math.round(Math.min(frames / totalFrames, elapsedMs / (targetSec * 1000)) * 100));
    $("lf-export-progress").value = pct;
    const curMb = bytes / 1_048_576;
    $("lf-export-status").textContent = `Recording ${res.width}×${res.height} • ${fmtMMSS(elapsedMs / 1000)} / ${fmtMMSS(targetSec)} • ${frames}/${totalFrames}f (${pct}%) • ${curMb.toFixed(2)} MB`;
    if (elapsedMs >= targetSec * 1000) {
      clearInterval(timer);
      timer = null;
      setTimeout(() => {
        if (rec.state === "recording") {
          try { rec.requestData(); } catch (_) {}
          try { rec.stop(); } catch (_) {}
        }
      }, 280);
    }
  }, 18);
}

/* ==================== 2. LIVE CONTENT PLANNER ==================== */
function drawLiveCanvas() {
  const cvs = $("live-canvas");
  if (!cvs) return;
  const ctx = cvs.getContext("2d");
  const title = $("live-title").value.trim() || "COUNTRY FLAGS LIVE TOURNAMENT";
  const grad = ctx.createLinearGradient(0, 0, LF_W, LF_H);
  grad.addColorStop(0, "#050916");
  grad.addColorStop(0.5, "#110a28");
  grad.addColorStop(1, "#061824");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LF_W, LF_H);

  // Subtle decorative grid
  ctx.strokeStyle = "rgba(0, 229, 255, 0.14)";
  for (let x = 0; x < LF_W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, LF_H); ctx.stroke(); }
  for (let y = 0; y < LF_H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(LF_W, y); ctx.stroke(); }

  ctx.strokeStyle = "#00e5ff";
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, LF_W - 56, LF_H - 56);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (app.liveScene === "starting_soon" || app.liveScene === "countdown") {
    ctx.font = "900 30px system-ui, sans-serif";
    ctx.fillStyle = "#ff3cac";
    ctx.fillText(app.liveScene === "starting_soon" ? "STREAM STARTING SOON" : "NEXT MATCH COUNTDOWN", LF_W / 2, 180);
    ctx.font = "900 132px system-ui, sans-serif";
    ctx.fillStyle = "#00e5ff";
    ctx.fillText(fmtMMSS(app.liveRemaining), LF_W / 2, 330);
    ctx.font = "800 30px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(title.toUpperCase(), LF_W / 2, 465, LF_W - 140);
    ctx.font = "600 20px system-ui, sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("OBS PREVIEW SCREEN • NOT BROADCASTING TO YOUTUBE YET", LF_W / 2, 540);
  } else if (app.liveScene === "live_scoreboard") {
    ctx.font = "900 34px system-ui, sans-serif";
    ctx.fillStyle = "#00e5ff";
    ctx.fillText("LIVE TOURNAMENT SCOREBOARD", LF_W / 2, 95);
    const list = (app.sim?.fighters || []).slice(0, 8);
    list.forEach((f, i) => {
      const y = 165 + i * 62;
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(140, y - 24, 1000, 48);
      const im = loadFlag(f.code);
      if (im.complete && im.naturalWidth > 0) ctx.drawImage(im, 160, y - 16, 48, 32);
      ctx.textAlign = "left";
      ctx.font = "800 22px system-ui, sans-serif";
      ctx.fillStyle = "#fff";
      ctx.fillText(`${i + 1}. ${f.name.toUpperCase()}`, 225, y);
      ctx.textAlign = "right";
      ctx.fillStyle = f.alive ? "#22c55e" : "#ef4444";
      ctx.fillText(f.alive ? `${Math.ceil(f.hp)} HP • ${f.wins}W` : "ELIMINATED", 1115, y);
    });
  } else {
    const champ = app.lastVerifiedWinner || app.sim?.champion;
    ctx.font = "900 42px system-ui, sans-serif";
    ctx.fillStyle = "#ffd166";
    ctx.fillText("THANKS FOR WATCHING!", LF_W / 2, 230);
    ctx.font = "900 48px system-ui, sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(champ ? `WINNER: ${champ.name.toUpperCase()}` : "SUBSCRIBE FOR NEXT TOURNAMENT!", LF_W / 2, 340);
    ctx.font = "700 24px system-ui, sans-serif";
    ctx.fillStyle = "#00e5ff";
    ctx.fillText("COMMENT YOUR COUNTRY FOR THE NEXT BRACKET", LF_W / 2, 440);
  }
}

function generateSchedule() {
  const cfg = getBuilderConfig();
  const startRaw = $("live-start-time").value;
  const start = startRaw ? new Date(startRaw) : new Date();
  const minsPer = Math.max(1, Number($("live-match-mins").value) || 3);
  const tbody = $("live-schedule-body");
  tbody.innerHTML = "";
  app.scheduleRows = [];

  const pool = [...cfg.countries];
  let idx = 0;
  for (let r = 1; r <= Math.min(cfg.totalRounds, 24); r++) {
    const t = new Date(start.getTime() + (r - 1) * minsPer * 60000);
    const tStr = t.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const slice = [];
    for (let k = 0; k < Math.min(cfg.perRound, pool.length); k++) {
      slice.push(getCountry(pool[(idx + k) % pool.length]).name);
    }
    idx += Math.max(1, cfg.perRound - 1);
    const stage = r === cfg.totalRounds ? "Grand Final" : r === cfg.totalRounds - 1 ? "Semi-Final" : `Round ${r}`;
    app.scheduleRows.push({ match: r, time: tStr, countries: slice.join(" vs "), stage });
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>#${r}</td><td>${tStr}</td><td>${slice.join(" vs ")}</td><td>${stage}</td>`;
    tbody.appendChild(tr);
  }

  $("live-desc").value = [
    `${$("live-title").value.trim()}`,
    "",
    `Format: ${cfg.format.replace(/_/g, " ").toUpperCase()} (${cfg.countries.length} countries, ${cfg.totalRounds} rounds)`,
    `Elimination Rule: ${cfg.elimRule.replace(/_/g, " ").toUpperCase()}`,
    "",
    "Schedule Preview:",
    ...app.scheduleRows.slice(0, 6).map((row) => `• ${row.time} — Match #${row.match} (${row.stage}): ${row.countries}`),
    "",
    "Comment your country flag below! #CountryFlags #WorldGeography #FlagBattle #Gaming",
  ].join("\n");
}

/* ==================== 3. DISCOVERY & SEO ==================== */
function generateSeo() {
  const cfg = getBuilderConfig();
  const pillar = $("seo-pillar").value;
  const durMin = Math.round(cfg.duration / 60);
  const topCountries = cfg.countries.slice(0, 3).map((c) => getCountry(c).name).join(" vs ");

  const titles = {
    country_flags: [
      `${cfg.countries.length} Country Flags Battle Royale (${durMin} Min Full Tournament)`,
      `${topCountries} — Who Survives ${cfg.totalRounds} Elimination Rounds?`,
      `Ultimate Country Flags Physics Tournament | ${durMin} Minutes`,
    ],
    geography_quiz: [
      `World Geography Flag Battle: Can You Predict the Winner? (${durMin} Min)`,
      `${cfg.countries.length} Nations Enter — Only 1 Flag Wins!`,
      `Learn World Flags Through ${cfg.totalRounds} Intense Elimination Rounds`,
    ],
    world_map_battle: [
      `World Map Country Elimination Battle — ${durMin} Min Marathon`,
      `${cfg.countries.length} Flags Elimination Championship (Real Physics)`,
      `Last Country Standing Wins the ${durMin}-Minute World Battle`,
    ],
    country_tournament: [
      `${durMin}-Minute Country Flags Championship Bracket (${cfg.totalRounds} Rounds)`,
      `Full Knockout Tournament: ${cfg.countries.length} Country Flags Compete`,
      `Country Flags World Cup — Full ${durMin} Min Match`,
    ],
    india_vs_world: [
      `India vs World: ${cfg.countries.length} Country Flags Elimination (${durMin} Min)`,
      `Can India Survive All ${cfg.totalRounds} Rounds? Country Flags Battle`,
      `India vs Everyone — ${durMin} Minute Flag Tournament`,
    ],
  }[pillar];

  const list = $("seo-title-list");
  list.innerHTML = "";
  titles.forEach((t, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = `choice-btn${i === 0 ? " active" : ""}`;
    b.textContent = t;
    b.addEventListener("click", () => {
      list.querySelectorAll(".choice-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      $("seo-preview-title").textContent = t;
    });
    list.appendChild(b);
  });

  // Real chapter timestamps calculated from duration & totalRounds
  const chapCount = Math.min(8, cfg.totalRounds);
  const step = Math.floor(cfg.duration / chapCount);
  const chapters = [];
  for (let i = 0; i < chapCount; i++) {
    chapters.push(`${fmtMMSS(i * step)} Round ${i + 1}${i === 0 ? " (Kickoff)" : i === chapCount - 1 ? " (Final Stage)" : ""}`);
  }

  const desc = [
    `${titles[0]}`,
    "",
    `Watch ${cfg.countries.length} real country flags battle in a ${durMin}-minute ${cfg.format.replace(/_/g, " ")} tournament with ${cfg.elimRule.replace(/_/g, " ")} rules.`,
    "",
    "Chapters:",
    ...chapters,
    "",
    "Which country should we feature next? Drop your flag in the comments!",
    "",
    "#CountryFlags #FlagBattle #WorldGeography #CountryElimination #GamingTournament",
  ].join("\n");

  $("seo-description").value = desc;
  $("seo-hashtags").value = "#CountryFlags #WorldGeography #FlagBattle #CountryTournament #IndiaVsWorld #GeographyQuiz #Gaming";
  $("seo-tags").value = "country flags battle, world geography quiz, country elimination, flag tournament, india vs world, world map battle, physics battle simulation, country balls style, flags championship";

  $("seo-preview-title").textContent = titles[0];
  $("seo-preview-duration").textContent = fmtMMSS(cfg.duration);
  $("seo-preview-desc").textContent = desc.slice(0, 220) + "...";
  syncSeoPreviewThumb();
}

function syncSeoPreviewThumb() {
  drawThumbnail();
  const thCvs = $("th-canvas");
  if (thCvs) $("seo-preview-thumb").src = thCvs.toDataURL("image/png");
}

/* ==================== 4. THUMBNAIL STUDIO (1280×720 PNG) ==================== */
function drawThumbnail() {
  const cvs = $("th-canvas");
  if (!cvs) return;
  const ctx = cvs.getContext("2d");
  const tpl = $("th-template").value;
  const pal = THUMB_PALETTES[$("th-palette").value] || THUMB_PALETTES.cyan_magenta;
  const codeA = $("th-country-a").value || "IN";
  const codeB = $("th-country-b").value || "US";
  const headline = $("th-headline").value.trim().toUpperCase() || "COUNTRY FLAGS BATTLE";
  const useRealWin = $("th-use-real-winner").checked;
  const badgeText = useRealWin && app.lastVerifiedWinner
    ? `WINNER: ${app.lastVerifiedWinner.name.toUpperCase()}`
    : ($("th-badge").value.trim().toUpperCase() || "WHO WINS?");
  const corner = $("th-corner").value;

  const grad = ctx.createLinearGradient(0, 0, LF_W, LF_H);
  grad.addColorStop(0, pal.bg1);
  grad.addColorStop(1, pal.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LF_W, LF_H);

  // Diagonal split lighting
  if (tpl === "vs_duel" || tpl === "championship") {
    ctx.save();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(LF_W * 0.56, 0); ctx.lineTo(LF_W * 0.44, LF_H); ctx.lineTo(0, LF_H); ctx.closePath();
    ctx.globalAlpha = 0.25; ctx.fillStyle = pal.a; ctx.fill();
    ctx.beginPath(); ctx.moveTo(LF_W * 0.56, 0); ctx.lineTo(LF_W, 0); ctx.lineTo(LF_W, LF_H); ctx.lineTo(LF_W * 0.44, LF_H); ctx.closePath();
    ctx.fillStyle = pal.b; ctx.fill();
    ctx.restore();

    const drawBigFlag = (code, cx, cy, r, ringCol) => {
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
      const im = loadFlag(code);
      if (im.complete && im.naturalWidth > 0) {
        const sc = Math.max((r * 2) / im.naturalWidth, (r * 2) / im.naturalHeight);
        ctx.drawImage(im, cx - (im.naturalWidth * sc) / 2, cy - (im.naturalHeight * sc) / 2, im.naturalWidth * sc, im.naturalHeight * sc);
      }
      ctx.restore();
      ctx.strokeStyle = ringCol; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    };
    drawBigFlag(codeA, 290, 390, 175, pal.a);
    drawBigFlag(codeB, 990, 390, 175, pal.b);

    // Lightning divider
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(680, 0); ctx.lineTo(610, 300); ctx.lineTo(670, 370); ctx.lineTo(590, LF_H); ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "900 92px system-ui, sans-serif";
    ctx.strokeStyle = "#000"; ctx.lineWidth = 14;
    ctx.strokeText("VS", 640, 390);
    ctx.fillStyle = "#ffe066";
    ctx.fillText("VS", 640, 390);
  } else if (tpl === "top_4") {
    const picks = [codeA, codeB, app.selected[2] || "JP", app.selected[3] || "BR"];
    [[310, 290], [970, 290], [310, 520], [970, 520]].forEach(([x, y], i) => {
      const im = loadFlag(picks[i]);
      if (im.complete && im.naturalWidth > 0) ctx.drawImage(im, x - 140, y - 85, 280, 170);
      ctx.strokeStyle = i % 2 === 0 ? pal.a : pal.b; ctx.lineWidth = 6;
      ctx.strokeRect(x - 140, y - 85, 280, 170);
    });
  } else {
    // All 103 mosaic grid behind headline
    const cols = 12;
    const cw = Math.floor(LF_W / cols);
    const ch = Math.floor(cw * 0.65);
    ctx.globalAlpha = 0.72;
    app.countries.forEach((c, idx) => {
      const im = loadFlag(c.code);
      const x = (idx % cols) * cw;
      const y = Math.floor(idx / cols) * ch + 40;
      if (im.complete && im.naturalWidth > 0) ctx.drawImage(im, x + 2, y + 2, cw - 4, ch - 4);
    });
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(5, 8, 18, 0.42)";
    ctx.fillRect(0, 0, LF_W, LF_H);
  }

  // Headline banner
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "900 84px system-ui, sans-serif";
  ctx.strokeStyle = "#000000"; ctx.lineWidth = 18;
  ctx.strokeText(headline, LF_W / 2, 108);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(headline, LF_W / 2, 108);

  // Corner tag
  ctx.fillStyle = pal.a;
  ctx.fillRect(34, 30, 210, 54);
  ctx.font = "900 26px system-ui, sans-serif";
  ctx.fillStyle = "#060913";
  ctx.fillText(corner, 139, 57);

  // Honest bottom badge
  ctx.fillStyle = "rgba(5, 8, 18, 0.9)";
  ctx.fillRect(340, 608, 600, 74);
  ctx.strokeStyle = pal.b; ctx.lineWidth = 4;
  ctx.strokeRect(340, 608, 600, 74);
  ctx.font = "900 36px system-ui, sans-serif";
  ctx.fillStyle = useRealWin && app.lastVerifiedWinner ? "#22c55e" : "#ffe066";
  ctx.fillText(badgeText, LF_W / 2, 646);
}

/* ==================== 5. CONTENT ANALYTICS (Manual + localStorage) ==================== */
function loadAnalytics() {
  try {
    const raw = localStorage.getItem(ANALYTICS_KEY);
    app.analytics = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(app.analytics)) app.analytics = [];
  } catch (_) {
    app.analytics = [];
  }
}

function saveAnalytics() {
  try { localStorage.setItem(ANALYTICS_KEY, JSON.stringify(app.analytics)); } catch (_) {}
}

function renderAnalytics() {
  const rows = app.analytics;
  const totalViews = rows.reduce((s, r) => s + Number(r.views || 0), 0);
  const totalImpr = rows.reduce((s, r) => s + Number(r.impressions || 0), 0);
  const avgCtr = rows.length ? rows.reduce((s, r) => s + Number(r.ctr || 0), 0) / rows.length : 0;
  const avgAvd = rows.length ? rows.reduce((s, r) => s + Number(r.avd || 0), 0) / rows.length : 0;
  const avgRet = rows.length ? rows.reduce((s, r) => s + Number(r.retention || 0), 0) / rows.length : 0;

  $("kpi-views").textContent = totalViews.toLocaleString();
  $("kpi-impressions").textContent = totalImpr.toLocaleString();
  $("kpi-ctr").textContent = `${avgCtr.toFixed(1)}%`;
  $("kpi-avd").textContent = fmtMMSS(avgAvd);
  $("kpi-retention").textContent = `${avgRet.toFixed(1)}%`;

  const tbody = $("an-table-body");
  tbody.innerHTML = "";
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="muted">No analytics records yet. Enter real YouTube Studio numbers above.</td></tr>`;
  } else {
    rows.forEach((r, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${r.title}</td><td>${r.format}</td><td>${r.country}</td><td>${Number(r.views).toLocaleString()}</td><td>${Number(r.impressions).toLocaleString()}</td><td>${Number(r.ctr).toFixed(1)}%</td><td>${fmtMMSS(r.avd)}</td><td>${Number(r.retention).toFixed(1)}%</td><td><button type="button" class="btn btn-xs btn-danger">Del</button></td>`;
      tr.querySelector("button").addEventListener("click", () => {
        app.analytics.splice(idx, 1);
        saveAnalytics();
        renderAnalytics();
      });
      tbody.appendChild(tr);
    });
  }

  const drawBars = (containerId, map) => {
    const el = $(containerId);
    el.innerHTML = "";
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, 6);
    if (!entries.length) { el.innerHTML = `<p class="muted">Add records to see breakdown.</p>`; return; }
    const maxV = Math.max(1, entries[0][1]);
    entries.forEach(([k, v]) => {
      const row = document.createElement("div");
      row.className = "bar-row";
      row.innerHTML = `<span>${k}</span><div class="bar-track"><div class="bar-fill" style="width:${(v / maxV) * 100}%"></div></div><strong>${v.toLocaleString()}</strong>`;
      el.appendChild(row);
    });
  };
  const byC = {};
  const byF = {};
  rows.forEach((r) => {
    byC[r.country] = (byC[r.country] || 0) + Number(r.views || 0);
    byF[r.format] = (byF[r.format] || 0) + Number(r.views || 0);
  });
  drawBars("an-chart-countries", byC);
  drawBars("an-chart-formats", byF);

  updateMonetization();
}

/* ==================== 6. MONETIZATION (Real formula only) ==================== */
function updateMonetization() {
  const src = $("mon-source").value;
  const savedViews = app.analytics.reduce((s, r) => s + Number(r.views || 0), 0);
  const views = src === "analytics" ? savedViews : Math.max(0, Number($("mon-custom-views").value) || 0);
  const rpm = Math.max(0, Number($("mon-rpm").value) || 0);
  const fx = Math.max(1, Number($("mon-fx").value) || 84);
  const vids = Math.max(1, Number($("mon-videos-mo").value) || 1);

  const revUsd = (views / 1000) * rpm;
  const revInr = revUsd * fx;
  $("mon-views-used").textContent = views.toLocaleString();
  $("mon-rev-usd").textContent = `$${revUsd.toFixed(2)}`;
  $("mon-rev-inr").textContent = `₹${Math.round(revInr).toLocaleString()}`;
  $("mon-per-vid").textContent = `$${(revUsd / vids).toFixed(2)}`;
  $("mon-note").textContent = `Calculation: (${views.toLocaleString()} ÷ 1,000) × $${rpm.toFixed(2)} RPM = $${revUsd.toFixed(2)} USD (planning estimate only, not guaranteed).`;
}

/* ==================== BOOT ==================== */
async function boot() {
  initTabs();
  app.countries = await loadCountriesMeta();
  await preloadFlags();

  // Populate country dropdowns
  ["th-country-a", "th-country-b", "an-country"].forEach((id) => {
    const sel = $(id);
    if (!sel) return;
    sel.innerHTML = "";
    app.countries.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = id === "an-country" ? c.name : c.code;
      opt.textContent = `${c.name} (${c.code})`;
      sel.appendChild(opt);
    });
  });
  $("th-country-a").value = "IN";
  $("th-country-b").value = "US";

  // Builder events
  renderCountryPicker();
  $("lf-country-search").addEventListener("input", renderCountryPicker);
  $("lf-pick-all").addEventListener("click", () => { app.selected = app.countries.map((c) => c.code); renderCountryPicker(); initLongFormSim(); });
  $("lf-pick-32").addEventListener("click", () => { app.selected = app.countries.slice(0, 32).map((c) => c.code); renderCountryPicker(); initLongFormSim(); });
  $("lf-pick-16").addEventListener("click", () => { app.selected = app.countries.slice(0, 16).map((c) => c.code); renderCountryPicker(); initLongFormSim(); });
  $("lf-pick-india").addEventListener("click", () => { app.selected = ["IN", ...app.countries.map((c) => c.code).filter((c) => c !== "IN")]; $("lf-title").value = "India vs World — 103 Country Flags Marathon"; renderCountryPicker(); initLongFormSim(); });
  ["lf-title", "lf-subtitle", "lf-duration", "lf-format", "lf-elim-rule", "lf-fighters-per-round", "lf-rounds", "lf-theme", "lf-auto-announce", "lf-carry-hp"].forEach((id) => {
    $(id).addEventListener("change", () => { if (app.sim) { app.sim.cfg = getBuilderConfig(); app.sim.totalRounds = app.sim.cfg.totalRounds; } generateSeo(); });
  });
  $("lf-btn-play").addEventListener("click", () => { app.playing = !app.playing; });
  $("lf-btn-restart").addEventListener("click", initLongFormSim);
  $("lf-btn-next-round").addEventListener("click", advanceRound);
  $("lf-btn-export-blueprint").addEventListener("click", exportBlueprintJson);
  $("lf-btn-export-video").addEventListener("click", startLongFormVideoExport);
  $("lf-btn-cancel-export").addEventListener("click", () => { app.exportCancel = true; if (app.recorder && app.recorder.state !== "inactive") app.recorder.stop(); });
  $("lf-btn-ready-download")?.addEventListener("click", () => {
    if (app.lastExport) lfTriggerDownload(app.lastExport.url, app.lastExport.filename);
  });
  $("lf-btn-ready-share")?.addEventListener("click", async () => {
    if (!app.lastExport) return;
    try {
      const f = new File([app.lastExport.blob], app.lastExport.filename, { type: app.lastExport.mimeType });
      if (navigator.share && navigator.canShare?.({ files: [f] })) {
        await navigator.share({ files: [f], title: app.lastExport.filename });
      } else {
        lfTriggerDownload(app.lastExport.url, app.lastExport.filename);
      }
    } catch (err) {
      if (err?.name !== "AbortError") lfTriggerDownload(app.lastExport.url, app.lastExport.filename);
    }
  });

  // Live Planner events
  document.querySelectorAll(".scene-btn").forEach((b) => {
    b.addEventListener("click", () => {
      document.querySelectorAll(".scene-btn").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      app.liveScene = b.dataset.scene;
      drawLiveCanvas();
    });
  });
  $("live-timer-toggle").addEventListener("click", () => { app.liveRunning = !app.liveRunning; });
  $("live-timer-reset").addEventListener("click", () => { app.liveRemaining = Math.max(10, Number($("live-countdown-sec").value) || 300); drawLiveCanvas(); });
  $("live-countdown-sec").addEventListener("change", () => { app.liveRemaining = Math.max(10, Number($("live-countdown-sec").value) || 300); drawLiveCanvas(); });
  $("live-snap-png").addEventListener("click", () => {
    drawLiveCanvas();
    lfDownloadDataOrBlob($("live-canvas"), `live_screen_${app.liveScene}.png`, "image/png");
  });
  $("live-gen-schedule").addEventListener("click", generateSchedule);
  $("live-copy-desc").addEventListener("click", (e) => copyText($("live-desc").value, e.currentTarget));
  $("live-export-schedule").addEventListener("click", () => {
    const csv = ["Match,Time,Countries,Stage", ...app.scheduleRows.map((r) => `${r.match},"${r.time}","${r.countries}","${r.stage}"`)].join("\n");
    lfDownloadDataOrBlob(new Blob([csv], { type: "text/csv" }), "live_tournament_schedule.csv", "text/csv");
  });

  // SEO events
  $("seo-generate").addEventListener("click", generateSeo);
  $("seo-pillar").addEventListener("change", generateSeo);
  $("seo-copy-desc").addEventListener("click", (e) => copyText($("seo-description").value, e.currentTarget));
  $("seo-copy-tags").addEventListener("click", (e) => copyText($("seo-tags").value, e.currentTarget));
  $("seo-copy-all").addEventListener("click", (e) => copyText(`${$("seo-preview-title").textContent}\n\n${$("seo-description").value}\n\n${$("seo-hashtags").value}\n\nTags: ${$("seo-tags").value}`, e.currentTarget));

  // Thumbnail events
  ["th-template", "th-country-a", "th-country-b", "th-headline", "th-badge", "th-corner", "th-palette", "th-use-real-winner"].forEach((id) => {
    $(id).addEventListener("input", drawThumbnail);
    $(id).addEventListener("change", drawThumbnail);
  });
  $("th-download").addEventListener("click", () => {
    drawThumbnail();
    lfDownloadDataOrBlob($("th-canvas"), `youtube_thumbnail_16x9_${Date.now()}.png`, "image/png");
  });
  $("th-send-seo").addEventListener("click", () => { syncSeoPreviewThumb(); $("tab-seo").click(); });

  // Analytics events
  loadAnalytics();
  $("an-form").addEventListener("submit", (e) => {
    e.preventDefault();
    app.analytics.unshift({
      title: $("an-title").value.trim(),
      format: $("an-format").value,
      country: $("an-country").value,
      views: Math.max(0, Number($("an-views").value) || 0),
      impressions: Math.max(0, Number($("an-impressions").value) || 0),
      ctr: Math.max(0, Math.min(100, Number($("an-ctr").value) || 0)),
      avd: Math.max(0, Number($("an-avd").value) || 0),
      retention: Math.max(0, Math.min(100, Number($("an-retention").value) || 0)),
    });
    saveAnalytics();
    renderAnalytics();
    e.target.reset();
  });
  $("an-import-csv")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const startIdx = lines[0]?.toLowerCase().startsWith("title,") ? 1 : 0;
    let added = 0;
    for (let i = startIdx; i < lines.length; i++) {
      const cols = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
      if (!cols || cols.length < 4) continue;
      const unq = (s) => String(s || "").replace(/^"|"$/g, "").replace(/""/g, '"').trim();
      app.analytics.unshift({
        title: unq(cols[0]) || "Imported Video",
        format: unq(cols[1]) || "Single Elimination",
        country: unq(cols[2]) || "India",
        views: Math.max(0, Number(unq(cols[3])) || 0),
        impressions: Math.max(0, Number(unq(cols[4])) || 0),
        ctr: Math.max(0, Math.min(100, Number(unq(cols[5])) || 0)),
        avd: Math.max(0, Number(unq(cols[6])) || 0),
        retention: Math.max(0, Math.min(100, Number(unq(cols[7])) || 0)),
      });
      added += 1;
    }
    if (added > 0) {
      saveAnalytics();
      renderAnalytics();
    }
    e.target.value = "";
  });
  $("an-export-csv").addEventListener("click", () => {
    const csv = ["Title,Format,Country,Views,Impressions,CTR,AVD_Sec,Retention", ...app.analytics.map((r) => `"${r.title.replace(/"/g, '""')}","${r.format}","${r.country}",${r.views},${r.impressions},${r.ctr},${r.avd},${r.retention}`)].join("\n");
    lfDownloadDataOrBlob(new Blob([csv], { type: "text/csv" }), "youtube_analytics_records.csv", "text/csv");
  });
  $("an-clear").addEventListener("click", () => {
    if (!confirm("Delete all locally saved analytics records?")) return;
    app.analytics = [];
    saveAnalytics();
    renderAnalytics();
  });

  // Monetization events
  ["mon-source", "mon-custom-views", "mon-rpm", "mon-fx", "mon-videos-mo"].forEach((id) => {
    $(id).addEventListener("input", updateMonetization);
    $(id).addEventListener("change", updateMonetization);
  });

  lfUpdateFormatOptions();
  initLongFormSim();
  generateSchedule();
  drawThumbnail();
  generateSeo();
  renderAnalytics();
  drawLiveCanvas();

  let lastTs = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (!app.exporting) {
      if (app.playing) stepLongFormSim(dt);
      drawLongFormCanvas();
    }
    if (app.liveRunning && app.liveRemaining > 0) {
      app.liveRemaining = Math.max(0, app.liveRemaining - dt);
      if (now - app.liveLastTick > 250) {
        app.liveLastTick = now;
        drawLiveCanvas();
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

boot().catch((err) => {
  console.error(err);
  if ($("flags-status-chip")) $("flags-status-chip").textContent = "Boot Error";
});
