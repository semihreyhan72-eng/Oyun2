const canvas = document.getElementById("game"), ctx = canvas.getContext("2d"), panel = document.getElementById("panel");
let G = null, stick = null, last = 0;
const keys = {};

function resize() {
  const d = window.devicePixelRatio || 1;
  canvas.width = innerWidth * d; canvas.height = innerHeight * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener("resize", resize); resize();
addEventListener("keydown", e => keys[e.code] = true);
addEventListener("keyup", e => keys[e.code] = false);
canvas.addEventListener("pointerdown", e => { if (!stick) stick = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: e.clientX, cy: e.clientY }; });
addEventListener("pointermove", e => { if (stick && e.pointerId === stick.id) { stick.cx = e.clientX; stick.cy = e.clientY; } });
const release = e => { if (stick && e.pointerId === stick.id) stick = null; };
addEventListener("pointerup", release);
addEventListener("pointercancel", release);

function input() {
  let x = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0), y = (keys.KeyS ? 1 : 0) - (keys.KeyW ? 1 : 0);
  if (stick) { x = (stick.cx - stick.x) / 45; y = (stick.cy - stick.y) / 45; }
  const l = Math.hypot(x, y);
  return l > 1 ? [x / l, y / l] : [x, y];
}

function showPanel(title, text, choices) {
  G && (G.paused = true); stick = null;
  panel.innerHTML = "<h2>" + title + "</h2><p>" + text + "</p>";
  for (const c of choices) {
    const b = document.createElement("button");
    b.innerHTML = c.label;
    const shown = Date.now();
    b.onclick = () => { if (Date.now() - shown < 350) return; panel.classList.add("hidden"); if (G) G.paused = false; c.run(); };
    panel.appendChild(b);
  }
  panel.classList.remove("hidden");
}

function start() {
  G = { player: createPlayer("muro"), enemies: [], bullets: [], gems: [], chests: [], texts: [], time: 0, kills: 0,
    spawnTimer: 0, miniIndex: 0, bossSpawned: false, bossDead: false, paused: false, pending: 0, over: false };
  panel.classList.add("hidden");
}

function upgradeOptions() {
  const p = G.player, list = [];
  for (const id in WEAPONS) {
    const w = p.weapons[id];
    if (!w || (!w.evolved && w.level < CONFIG.maxWeaponLevel))
      list.push({ label: WEAPONS[id].name + "<small>" + (w ? "Seviye " + (w.level + 1) : "Yeni: " + WEAPONS[id].desc) + "</small>",
        run: () => { w ? w.level++ : p.weapons[id] = { level: 1, timer: 0, evolved: false }; } });
  }
  for (const id in PASSIVES) {
    const l = passiveLevel(p, id);
    if (l < CONFIG.maxPassiveLevel)
      list.push({ label: PASSIVES[id].name + "<small>" + PASSIVES[id].desc + " (seviye " + (l + 1) + ")</small>",
        run: () => { p.passives[id] = l + 1; } });
  }
  return list.sort(() => Math.random() - 0.5).slice(0, 3);
}

function levelUp() {
  G.pending--;
  const o = upgradeOptions();
  if (o.length) showPanel("Seviye " + G.player.level, "Birini seç", o);
  else G.player.hp = Math.min(G.player.maxHp, G.player.hp + 20);
}

function openChest() {
  const p = G.player;
  const evo = EVOLUTIONS.find(v => p.weapons[v.weapon] && !p.weapons[v.weapon].evolved &&
    p.weapons[v.weapon].level >= CONFIG.maxWeaponLevel && passiveLevel(p, v.passive));
  if (navigator.vibrate) navigator.vibrate(120);
  if (evo) { p.weapons[evo.weapon].evolved = true; showPanel("Evrim!", evo.name, [{ label: "Devam", run() {} }]); return; }
  const o = upgradeOptions()[0];
  if (o) { o.run(); showPanel("Hazine Sandığı", "Kazandın:", [{ label: o.label, run() {} }]); }
  else p.hp = p.maxHp;
}

function end(won) {
  G.over = true;
  showPanel(won ? "Zafer!" : "Düştün", G.kills + " düşman, seviye " + G.player.level, [{ label: "Tekrar oyna", run: start }]);
}

function update(dt) {
  const p = G.player;
  G.time += dt;
  movePlayer(p, ...input(), dt);
  updateWeapons(G, dt);
  updateEnemies(G, dt);
  for (const g of G.gems) {
    const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy);
    if (d < magnetRange(p)) g.pulled = true;
    if (g.pulled && d > 0) { g.x += dx / d * 350 * dt; g.y += dy / d * 350 * dt; }
    if (d < p.r + 8) { g.taken = true; p.xp += g.xp; }
  }
  G.gems = G.gems.filter(g => !g.taken);
  while (p.xp >= 4 + p.level * 2) { p.xp -= 4 + p.level * 2; p.level++; G.pending++; }
  for (const t of G.texts) { t.y -= 30 * dt; t.life -= dt; }
  G.texts = G.texts.filter(t => t.life > 0);
  if (p.hp <= 0) return end(false);
  if (G.bossDead || G.time >= CONFIG.duration) return end(true);
  const i = G.chests.findIndex(c => Math.hypot(c.x - p.x, c.y - p.y) < 30);
  if (i >= 0) { G.chests.splice(i, 1); openChest(); }
  else if (G.pending > 0) levelUp();
}

function draw() {
  const W = innerWidth, H = innerHeight, p = G.player;
  ctx.fillStyle = "#2f2a3a"; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(W / 2 - p.x, H / 2 - p.y);
  ctx.fillStyle = "#3d374a";
  const sx = Math.floor((p.x - W / 2) / 64) * 64, sy = Math.floor((p.y - H / 2) / 64) * 64;
  for (let x = sx; x < p.x + W / 2; x += 64) for (let y = sy; y < p.y + H / 2; y += 64) ctx.fillRect(x + 8, y + 8, 6, 6);
  ctx.fillStyle = "#5ee08a";
  for (const g of G.gems) ctx.fillRect(g.x - 4, g.y - 4, 8, 8);
  ctx.fillStyle = "#d9a441";
  for (const c of G.chests) ctx.fillRect(c.x - 14, c.y - 10, 28, 20);
  drawWeapons(ctx, G); drawEnemies(ctx, G); drawPlayer(ctx, p);
  ctx.fillStyle = "#fff"; ctx.font = "bold 13px Georgia"; ctx.textAlign = "center";
  for (const t of G.texts) ctx.fillText(t.value, t.x, t.y);
  ctx.restore();
  ctx.fillStyle = "#5ee08a"; ctx.fillRect(0, 0, W * p.xp / (4 + p.level * 2), 8);
  ctx.fillStyle = "#000"; ctx.fillRect(16, 52, W - 32, 8);
  ctx.fillStyle = "#e0525c"; ctx.fillRect(16, 52, (W - 32) * Math.max(0, p.hp) / p.maxHp, 8);
  ctx.fillStyle = "#f1e4c3"; ctx.font = "18px Georgia"; ctx.textAlign = "center";
  const s = Math.floor(G.time);
  ctx.fillText(Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + "   Seviye " + p.level + "   Kesilen " + G.kills, W / 2, 40);
  if (stick) {
    ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(stick.x, stick.y, 45, 0, 7); ctx.stroke();
    const [x, y] = input();
    ctx.fillStyle = "rgba(255,255,255,.5)";
    ctx.beginPath(); ctx.arc(stick.x + x * 45, stick.y + y * 45, 18, 0, 7); ctx.fill();
  }
}

function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (G) { if (!G.paused && !G.over) update(dt); draw(); }
  requestAnimationFrame(loop);
}
showPanel("Çırak Büyücü", "Parmağını sürükleyerek kaç. Muro kendi saldırır.", [{ label: "Oyuna başla", run: start }]);
requestAnimationFrame(loop);
