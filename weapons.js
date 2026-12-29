const WEAPONS = {
  bolt: {
    name: "Çift Yönlü Büyü Oku", desc: "En yakına ve baktığın yöne atar",
    update(G, w, dt) {
      const p = G.player;
      w.timer -= dt;
      if (w.timer > 0) return;
      w.timer = (w.evolved ? 0.35 : 1.1 - w.level * 0.1) * cooldownBonus(p);
      const dirs = [Math.atan2(p.dirY, p.dirX)];
      let best = null, bd = 450;
      for (const e of G.enemies) {
        const d = Math.hypot(e.x - p.x, e.y - p.y);
        if (d < bd) { bd = d; best = e; }
      }
      if (best) dirs.push(Math.atan2(best.y - p.y, best.x - p.x));
      if (w.evolved) dirs.push(dirs[0] + 2.1, dirs[0] - 2.1);
      for (const a of dirs) G.bullets.push({ x: p.x, y: p.y, vx: Math.cos(a) * 360, vy: Math.sin(a) * 360,
        life: 1.3, dmg: (8 + w.level * 4) * damageBonus(p), pierce: w.evolved ? 3 : 1, hit: new Set() });
    }
  },
  aura: {
    name: "Kutsal Aura", desc: "Yakındaki düşmanları yakar",
    radius: w => (w.evolved ? 130 : 45 + w.level * 9),
    update(G, w, dt) {
      const p = G.player;
      w.timer -= dt;
      if (w.timer > 0) return;
      w.timer = 0.6 * cooldownBonus(p);
      const r = this.radius(w);
      for (const e of G.enemies)
        if (Math.hypot(e.x - p.x, e.y - p.y) < r + e.r)
          hitEnemy(G, e, (w.evolved ? 25 : 3 + w.level * 2) * damageBonus(p), p.x, p.y, 6);
    }
  }
};
function updateWeapons(G, dt) {
  for (const id in G.player.weapons) WEAPONS[id].update(G, G.player.weapons[id], dt);
  for (const b of G.bullets) {
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    for (const e of G.enemies) {
      if (b.life <= 0) break;
      if (e.hp > 0 && !b.hit.has(e) && Math.hypot(e.x - b.x, e.y - b.y) < e.r + 6) {
        b.hit.add(e);
        hitEnemy(G, e, b.dmg, b.x - b.vx * 0.05, b.y - b.vy * 0.05, 12);
        if (--b.pierce <= 0) b.life = 0;
      }
    }
  }
  G.bullets = G.bullets.filter(b => b.life > 0);
}
function drawWeapons(ctx, G) {
  const a = G.player.weapons.aura;
  if (a) {
    ctx.fillStyle = "rgba(255,214,102,.18)";
    ctx.beginPath(); ctx.arc(G.player.x, G.player.y, WEAPONS.aura.radius(a), 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#8ff0ff";
  for (const b of G.bullets) { ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, 7); ctx.fill(); }
}
