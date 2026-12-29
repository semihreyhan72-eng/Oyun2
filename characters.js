function createPlayer(id) {
  const c = CHARACTERS.find(x => x.id === id);
  const p = { char: c, x: 0, y: 0, r: 13, hp: c.stats.hp, maxHp: c.stats.hp, dirX: 1, dirY: 0,
    weapons: {}, passives: {}, level: 1, xp: 0, hurt: 0, img: null };
  p.weapons[c.startWeapon] = { level: 1, timer: 0, evolved: false };
  if (c.spriteUrl) { p.img = new Image(); p.img.src = c.spriteUrl; }
  return p;
}
const passiveLevel = (p, id) => p.passives[id] || 0;
const damageBonus = p => 1 + 0.1 * passiveLevel(p, "ring") + 0.1 * Math.floor(p.level / 10);
const cooldownBonus = p => 1 - 0.08 * passiveLevel(p, "book");
const magnetRange = p => p.char.stats.magnet * (1 + 0.3 * passiveLevel(p, "magnet"));

function movePlayer(p, mx, my, dt) {
  const s = p.char.stats.speed * (1 + 0.08 * passiveLevel(p, "boots"));
  p.x += mx * s * dt; p.y += my * s * dt;
  const len = Math.hypot(mx, my);
  if (len > 0.1) { p.dirX = mx / len; p.dirY = my / len; }
  p.hurt = Math.max(0, p.hurt - dt);
}
function drawPlayer(ctx, p) {
  if (p.img && p.img.complete && p.img.naturalWidth) { ctx.drawImage(p.img, p.x - 20, p.y - 20, 40, 40); return; }
  ctx.fillStyle = p.hurt > 0 ? "#ff6b6b" : "#5b7cfa";
  ctx.beginPath(); ctx.arc(p.x, p.y + 3, p.r, 0, 7); ctx.fill();
  ctx.fillStyle = "#d9a441";
  ctx.beginPath(); ctx.moveTo(p.x - 14, p.y - 6); ctx.lineTo(p.x, p.y - 30); ctx.lineTo(p.x + 14, p.y - 6); ctx.fill();
}
