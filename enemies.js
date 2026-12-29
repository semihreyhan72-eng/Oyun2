const ENEMIES = {
  bat:      { hp: 8,    speed: 75, r: 9,  dmg: 8,  xp: 1,  color: "#9b6bc4" },
  skeleton: { hp: 22,   speed: 48, r: 12, dmg: 12, xp: 2,  color: "#e8e0cc" },
  pumpkin:  { hp: 30,   speed: 55, r: 13, dmg: 25, xp: 3,  color: "#f08a24" },
  mini:     { hp: 450,  speed: 45, r: 28, dmg: 20, xp: 20, color: "#b8404a" },
  boss:     { hp: 3500, speed: 52, r: 45, dmg: 30, xp: 50, color: "#6e1f35" }
};
function spawnEnemy(G, type) {
  const t = ENEMIES[type], a = Math.random() * 6.283, d = Math.hypot(innerWidth, innerHeight) / 2 + 40;
  const hp = t.hp * (type === "boss" ? 1 : 1 + G.time / 200);
  G.enemies.push({ ...t, type, hp, x: G.player.x + Math.cos(a) * d, y: G.player.y + Math.sin(a) * d, flash: 0, fuse: 0 });
}
function hitEnemy(G, e, dmg, fromX, fromY, push) {
  if (e.hp <= 0) return;
  e.hp -= dmg; e.flash = 0.1;
  const a = Math.atan2(e.y - fromY, e.x - fromX);
  if (e.type !== "boss") { e.x += Math.cos(a) * push; e.y += Math.sin(a) * push; }
  G.texts.push({ x: e.x, y: e.y - e.r, value: Math.round(dmg), life: 0.6 });
}
function hurtPlayer(G, dmg) {
  const p = G.player;
  if (p.hurt > 0) return;
  p.hp -= Math.max(1, dmg - p.char.stats.armor); p.hurt = 0.5;
}
function explode(G, e) {
  e.hp = 0;
  if (Math.hypot(G.player.x - e.x, G.player.y - e.y) < 70) hurtPlayer(G, e.dmg);
  for (const o of G.enemies) if (o !== e && Math.hypot(o.x - e.x, o.y - e.y) < 70) hitEnemy(G, o, 40, e.x, e.y, 20);
}
function updateEnemies(G, dt) {
  G.spawnTimer -= dt;
  if (G.spawnTimer <= 0) {
    G.spawnTimer = Math.max(0.16, 0.9 - G.time / 500);
    if (G.enemies.length < CONFIG.maxEnemies) {
      const r = Math.random();
      spawnEnemy(G, G.time > 90 && r < 0.12 ? "pumpkin" : G.time > 30 && r < 0.55 ? "skeleton" : "bat");
    }
  }
  if (G.miniIndex < CONFIG.miniBossTimes.length && G.time >= CONFIG.miniBossTimes[G.miniIndex]) { G.miniIndex++; spawnEnemy(G, "mini"); }
  if (!G.bossSpawned && G.time >= CONFIG.bossAt) { G.bossSpawned = true; spawnEnemy(G, "boss"); }
  const p = G.player;
  for (const e of G.enemies) {
    if (e.hp <= 0) continue;
    e.flash -= dt;
    const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
    if (e.fuse > 0) { e.fuse -= dt; if (e.fuse <= 0) explode(G, e); continue; }
    e.x += dx / d * e.speed * dt; e.y += dy / d * e.speed * dt;
    if (e.type === "pumpkin" && d < 50) e.fuse = 0.8;
    else if (d < e.r + p.r) hurtPlayer(G, e.dmg);
  }
  G.enemies = G.enemies.filter(e => {
    if (e.hp > 0) return true;
    G.kills++;
    if (e.type === "mini") G.chests.push({ x: e.x, y: e.y });
    if (e.type === "boss") G.bossDead = true;
    G.gems.push({ x: e.x, y: e.y, xp: e.xp });
    return false;
  });
}
function drawEnemies(ctx, G) {
  for (const e of G.enemies) {
    const blink = e.fuse > 0 && Math.floor(e.fuse * 10) % 2;
    ctx.fillStyle = e.flash > 0 || blink ? "#fff" : e.color;
    ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (e.fuse > 0 ? 1.35 : 1), 0, 7); ctx.fill();
    if (e.type === "bat") { ctx.fillRect(e.x - 18, e.y - 3, 36, 4); }
    ctx.fillStyle = "#241a2e";
    ctx.fillRect(e.x - e.r * 0.45, e.y - 3, 4, 4); ctx.fillRect(e.x + e.r * 0.2, e.y - 3, 4, 4);
  }
}
