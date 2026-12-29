const CONFIG = {
  duration: 480,              // oyun süresi (sn). Test için 180 yap.
  bossAt: 420,
  miniBossTimes: [120, 240, 360],
  maxEnemies: 150,
  maxWeaponLevel: 5,
  maxPassiveLevel: 5
};
const CHARACTERS = [
  { id: "muro", name: "Muro", title: "Çırak Büyücü", description: "Çift yönlü büyü oku atar.", startWeapon: "bolt",
    stats: { hp: 100, speed: 130, armor: 0, magnet: 60 }, unlockCondition: null, price: 0, spriteUrl: "" }
];
const PASSIVES = {
  book:   { name: "Büyü Kitabı", desc: "Saldırılar %8 sık" },
  ring:   { name: "Güç Yüzüğü", desc: "Hasar +%10" },
  boots:  { name: "Çizme", desc: "Hız +%8" },
  magnet: { name: "Mıknatıs Taşı", desc: "Toplama alanı +%30" }
};
const EVOLUTIONS = [
  { weapon: "bolt", passive: "book", name: "Yıldız Yağmuru" },
  { weapon: "aura", passive: "ring", name: "Güneş Halesi" }
];
