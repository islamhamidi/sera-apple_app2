'use strict';
// ---- The economy --------------------------------------------------------------------------
const TIER_RANK = { none: 0, silver: 1, gold: 2, diamond: 3 };
const tokenRank = () => TIER_RANK[S.bestTier || 'none'] || 0;
const streakRank = () => TIER_RANK[S.streakTier || 'none'] || 0; // S2: Last-run token Hot Streak buff in orchard
const streakHelperMult = () => [1, 1.5, 2, 3][streakRank()];
const streakStayMult = () => (streakRank() >= 2 ? 1.5 : 1);
const helperStackCap = () => tune.helper_max_stack + (streakRank() >= 3 ? 1 : 0);
const tokenRunMult = () => (tokenRank() >= 1 ? 1.1 : 1);       // Silver: +10% Run Harvest
const tokenVitMult = () => (tokenRank() >= 2 ? 1.15 : 1);      // Gold: +15% Vitamins
const tokenComboAdd = () => (tokenRank() >= 3 ? 0.1 : 0);      // Diamond: +10% Run Combo (+20% Snacklet Appetite)
// ---- Golden Seeds & Wardrobe Identity System (26 hand-crafted storybook cosmetics + +2% Cozy Charm per unlock!) ----
const COSMETICS = {
  skin: [
    { id: 'meadow', name: 'Classic Meadow', cost: 0, head: [158, 184, 130], body0: [150, 188, 112], body1: [106, 142, 72], belly: '#b7d38f', dot: '#5f7d41', desc: "Sera's signature orchard sage" },
    { id: 'sakura', name: 'Sakura Blossom', cost: 30, head: [233, 166, 190], body0: [238, 164, 192], body1: [195, 115, 148], belly: '#fbd5e3', dot: '#b0567d', desc: 'Soft cherry-blossom pink' },
    { id: 'mint', name: 'Clinic Mint', cost: 70, head: [142, 207, 196], body0: [142, 208, 198], body1: [84, 158, 150], belly: '#c4ede6', dot: '#3d847c', desc: 'Cool breezy seafoam mint' },
    { id: 'honey', name: 'Honey Gold', cost: 120, head: [240, 196, 100], body0: [244, 198, 96], body1: [204, 144, 48], belly: '#fce5a2', dot: '#a66b18', desc: 'Sunlit golden orchard honey' },
    { id: 'lavender', name: 'Lavender Dream', cost: 190, head: [186, 160, 224], body0: [188, 162, 228], body1: [132, 102, 184], belly: '#ddd0f7', dot: '#6e4fa3', desc: 'Cozy twilight lilac scales' },
    { id: 'sunset', name: 'Berry Sunset', cost: 280, head: [238, 156, 134], body0: [242, 156, 130], body1: [186, 92, 128], belly: '#fcd0be', dot: '#9e3e5d', desc: 'Warm coral-peach to berry' },
    { id: 'rainbow', name: 'Pastel Prism', cost: 600, head: [238, 192, 218], body0: [242, 174, 196], body1: [144, 198, 232], belly: '#fff7e8', dot: '#c0679a', rainbow: true, desc: 'Shimmering pastel rainbow!' },
    { id: 'cocoa', name: 'Cocoa Swirl', cost: 380, head: [176, 134, 106], body0: [180, 136, 106], body1: [118, 80, 60], belly: '#ecd4b8', dot: '#6b4430', voice: 0.7, desc: 'Warm as a mug in winter' },
    { id: 'ocean', name: 'Deep Lagoon', cost: 460, head: [112, 168, 214], body0: [112, 170, 218], body1: [56, 100, 158], belly: '#c6e2f4', dot: '#2f5f94', chime: 520, desc: 'Cool water, quiet fins' },
    { id: 'midnight', name: 'Midnight Garden', cost: 0, goal: 'album', at: 17, head: [118, 108, 172], body0: [110, 100, 170], body1: [52, 46, 100], belly: '#d9c9f2', dot: '#f3c64d', chime: 660, desc: 'For a friend of every visitor' },
    { id: 'gilded', name: 'Gilded Scales', cost: 0, goal: 'best', at: 30, head: [228, 186, 84], body0: [250, 212, 104], body1: [190, 132, 30], belly: '#fff3c4', dot: '#fff9e0', chime: 880, desc: 'Thirty snacks in one run' },
  ],
  hat: [
    { id: 'none', name: 'Classic Flowers', cost: 0, icon: '🌸', desc: 'Natural pink orchard blossoms' },
    { id: 'sprout', name: 'Sprout Leaf', cost: 20, icon: '🌱', desc: 'Bouncy twin-leaf seedling' },
    { id: 'beret', name: 'Cozy Beret', cost: 60, icon: '🎨', desc: 'Charming berry artist beret' },
    { id: 'mirror', name: 'Doctor Mirror', cost: 120, icon: '🩺', desc: "Carus's shiny clinic mirror" },
    { id: 'shades', name: 'Cool Shades', cost: 200, icon: '😎', desc: 'Stylish sunlit amber shades' },
    { id: 'crown', name: 'Royal Crown', cost: 380, icon: '👑', desc: 'Sparkling golden orchard crown' },
    { id: 'wizard', name: 'Starry Hat', cost: 520, icon: '🧙', desc: 'Cozy starry lavender hat' },
    { id: 'straw', name: 'Straw Hat', cost: 90, icon: '', desc: 'For long days in the orchard' },
    { id: 'scarf', name: 'Winter Scarf', cost: 160, icon: '', desc: 'Knitted by Grandma Nour' },
    { id: 'halo', name: 'Flower Crown', cost: 0, goal: 'album', at: 8, icon: '', desc: 'Woven by your visitors' },
    { id: 'laurel', name: 'Golden Laurel', cost: 0, goal: 'loop', at: 13, icon: '', desc: 'You reached the garden' },
  ],
  trail: [
    { id: 'none', name: 'No Trail', cost: 0, icon: '✨', desc: 'Clean minimalist glide' },
    { id: 'leaves', name: 'Orchard Leaves', cost: 30, icon: '🍃', colors: ['#8fb36b', '#b7d38f', '#6b9448'], shape: 'leaf', desc: 'Fluttering garden leaves' },
    { id: 'petals', name: 'Sakura Petals', cost: 90, icon: '🌸', colors: ['#f4a7c4', '#fde0ec', '#de8bb5'], shape: 'petal', desc: 'Drifting cherry petals' },
    { id: 'sparkles', name: 'Gold Sparkles', cost: 170, icon: '✨', colors: ['#f3c64d', '#fff4c2', '#e5a324'], shape: 'star', desc: 'Twinkling golden stars' },
    { id: 'hearts', name: 'Cozy Hearts', cost: 270, icon: '💕', colors: ['#de8bb5', '#8ec3ea', '#f7b7d2'], shape: 'heart', desc: 'Floating pink & blue hearts' },
    { id: 'prism', name: 'Rainbow Dust', cost: 420, icon: '🌈', colors: ['#f4a7c4', '#f8d078', '#9fd69d', '#8ec3ea', '#c7a4e8'], shape: 'star', desc: 'Pastel prism shimmer' },
    { id: 'bubbles', name: 'Soap Bubbles', cost: 130, icon: '', colors: ['#bfe3f5', '#e3f3fb', '#9fd5f2'], shape: 'bubble', desc: 'Pop, pop, pop' },
    { id: 'notes', name: 'Little Notes', cost: 0, goal: 'zen', at: 30, icon: '', colors: ['#7a5546', '#c0679a', '#5f7d41'], shape: 'note', desc: 'Thirty snacks in Zen' },
  ],
  decor: [
    { id: 'lights', name: 'Fairy Lights', cost: 40, icon: '💡', desc: 'Warm twinkling canopy bulbs' },
    { id: 'butterflies', name: 'Butterflies', cost: 110, icon: '🦋', desc: 'Pastel butterflies flutter by' },
    { id: 'flowers', name: 'Flower Bed', cost: 180, icon: '🌷', desc: 'Blooming tulips along the lawn' },
    { id: 'lanterns', name: 'Cozy Lanterns', cost: 260, icon: '🏮', desc: 'Glowing storybook lanterns' },
    { id: 'fireflies', name: 'Firefly Glow', cost: 370, icon: '🌟', desc: 'Magical golden fireflies' },
    { id: 'rainbowArch', name: 'Sky Rainbow', cost: 560, icon: '🌈', desc: 'Pastel rainbow behind the tree' },
  ],
};
const GOLDEN_BLESSING_COST = 25;
// Some pieces are earned, not bought
const GOALS = {
  album: { now: () => albumCount(), txt: n => L('Meet {n} visitors', { n }) },
  best: { now: () => S.bestRun || 0, txt: n => L('Eat {n} snacks in one run', { n }) },
  loop: { now: () => S.loop, txt: n => L('Reach loop {n}', { n }) },
  zen: { now: () => S.zenSnacks || 0, txt: n => L('Eat {n} snacks in Zen', { n }) },
};
function checkGoals() { // hands over any earned piece not owned yet
  for (const cat of ['skin', 'hat', 'trail', 'decor']) for (const it of COSMETICS[cat]) if (it.goal && !isOwnedCosmetic(cat, it.id) && GOALS[it.goal].now() >= it.at) {
    S.owned[cat].push(it.id); if (T) T.banner = { s: L('New style: {name}!', { name: L(it.name) }), life: 3, c: C.goldDark }; sfx.award(); buzz('success');
  }
}
const getSkinDef = (id = (S && S.equip && S.equip.skin) || 'meadow') => COSMETICS.skin.find(x => x.id === id) || COSMETICS.skin[0];
const getHatDef = (id = (S && S.equip && S.equip.hat) || 'none') => COSMETICS.hat.find(x => x.id === id) || COSMETICS.hat[0];
const getTrailDef = (id = (S && S.equip && S.equip.trail) || 'none') => COSMETICS.trail.find(x => x.id === id) || COSMETICS.trail[0];
const isOwnedCosmetic = (cat, id) => !!(S.owned && S.owned[cat] && S.owned[cat].includes(id));
// Every paid cosmetic owned adds +2% Permanent Orchard Charm (regardless of what you currently equip!)
function charmUnlockedCount() {
  let n = 0;
  for (const cat of ['skin', 'hat', 'trail', 'decor']) {
    for (const item of COSMETICS[cat]) if (item.cost > 0 && isOwnedCosmetic(cat, item.id)) n++;
  }
  return n;
}
const charmTotalCount = () => ['skin', 'hat', 'trail', 'decor'].reduce((s, cat) => s + COSMETICS[cat].filter(i => i.cost > 0).length, 0);
const charmMult = () => 1 + charmUnlockedCount() * 0.02;
function canAffordAnyCosmetic() {
  const s = S.seeds || 0;
  for (const cat of ['skin', 'hat', 'trail', 'decor']) {
    for (const item of COSMETICS[cat]) if (item.cost > 0 && !isOwnedCosmetic(cat, item.id) && s >= item.cost) return true;
  }
  return false;
}
function nextUnownedCosmetic() {
  let best = null;
  for (const cat of ['skin', 'hat', 'trail', 'decor']) {
    for (const item of COSMETICS[cat]) {
      if (item.cost > 0 && !isOwnedCosmetic(cat, item.id) && (!best || item.cost < best.cost)) best = Object.assign({ cat }, item);
    }
  }
  return best;
}
function earnSeeds(amount, src = 'play', popX = W / 2, popY = 440) {
  const n = Math.max(0, Math.floor(amount || 0));
  if (!n) return 0;
  S.seeds = (S.seeds || 0) + n;
  S.totalSeeds = (S.totalSeeds || 0) + n;
  if (scene === 'run' && R) {
    R.seedsEarned = (R.seedsEarned || 0) + n;
    runPop(popX, popY, `+${n} [[seed]]`, C.goldDark, 26);
  } else if (T) {
    T.pops.push({ x: popX, y: popY, s: `+${n} [[seed]]`, life: 1.5, c: C.goldDark, size: 32 });
  }
  sfx.seed();
  events.push({ type: 'seeds', amount: n, src, total: S.seeds });
  return n;
}
function buyOrEquipCosmetic(cat, id) {
  const item = (COSMETICS[cat] || []).find(x => x.id === id);
  if (!item) return false;
  if (isOwnedCosmetic(cat, id)) {
    if (cat === 'decor') {
      S.decor[id] = !S.decor[id];
      sfx.tap(); save(); return true;
    }
    S.equip[cat] = id;
    WSHOP.preview = null; WSHOP.happyT = 0.7;
    sfx.equip(); buzz(20); save(); return true;
  }
  if ((S.seeds || 0) < item.cost) {
    sfx.no(); WSHOP.msg = L('Need {n} more seeds', { n: item.cost - (S.seeds || 0) }); WSHOP.msgT = 1.6;
    return false;
  }
  S.seeds -= item.cost;
  S.owned[cat].push(id);
  if (cat === 'decor') S.decor[id] = true;
  else S.equip[cat] = id;
  WSHOP.preview = null; WSHOP.happyT = 1.1; WSHOP.msg = L('{name} is yours!', { name: L(item.name) }); WSHOP.msgT = 2.4;
  for (let i = 0; i < 24; i++) WSHOP.burst.push({ x: (fxr() - 0.5) * 160, y: (fxr() - 0.5) * 60, vx: (fxr() - 0.5) * 340, vy: -80 - fxr() * 240, life: 0.9, r: 4 + fxr() * 4, c: [C.gold, C.pink, C.green, '#8ec3ea'][i % 4], rot: fxr() * 6 });
  sfx.award(); buzz(35);
  track('cosmetic_unlocked', { category: cat, item_id: id, cost: item.cost, total_owned: charmUnlockedCount() });
  save();
  return true;
}
function buyGoldenBlessing() {
  if (S.freeGolden) { sfx.no(); WSHOP.msg = L('Your next run is already golden'); WSHOP.msgT = 1.5; return false; }
  if ((S.seeds || 0) < GOLDEN_BLESSING_COST) { sfx.no(); WSHOP.msg = L('Need {n} more seeds', { n: GOLDEN_BLESSING_COST - (S.seeds || 0) }); WSHOP.msgT = 1.5; return false; }
  S.seeds -= GOLDEN_BLESSING_COST;
  S.freeGolden = true;
  WSHOP.happyT = 0.9; WSHOP.msg = L('Your next run is golden!'); WSHOP.msgT = 2.4;
  sfx.golden(); buzz(30);
  track('seed_blessing_bought', { kind: 'golden_run', cost: GOLDEN_BLESSING_COST });
  save();
  return true;
}
const WSHOP = { tab: 'skin', preview: null, happyT: 0, msg: '', msgT: 0, burst: [], trail: [] };

const mult = () => (1 + S.vitamins * tune.vitamin_bonus) * charmMult();
// Bigger Bites milestones: levels 10, 25, 50, 100, 200 ... (first, then second x step^n); each multiplies tap power:
// the first two by milestone_mult, the third by milestone_mult_big, the rest by milestone_mult_huge
const milestoneAt = k => (k === 0 ? tune.milestone_first : Math.round(tune.milestone_second * Math.pow(tune.milestone_step, k - 1)));
const milestoneX = k => (k < 2 ? tune.milestone_mult : k === 2 ? tune.milestone_mult_big : tune.milestone_mult_huge);
function milestonesHit(lv = S.up.bites) { let k = 0; while (lv >= milestoneAt(k)) k++; return k; }
function milestonePower(n = milestonesHit()) { let m = 1; for (let k = 0; k < n; k++) m *= milestoneX(k); return m; }
// #14 critical crunch: now and then a tap pays crit_mult times
const baseTap = () => (tune.tap_base + S.up.bites * tune.bites_per_level) * milestonePower() * mult();
const unitedTapMult = () => (T && T.united > 0 ? tune.united_mult * (S.up.mastery > 0 && T.frenzy > 0 ? 1.5 : 1) : 1);
const tapValue = () => baseTap() * (T && T.frenzy > 0 ? tune.frenzy_mult : 1) * unitedTapMult() * (T && T.pink > 0 ? tune.pink_tap_mult : 1); // Frenzy x United x Pink stack multiplicatively!
const slowBonusMult = () => 1 + S.up.slow * tune.slow_bonus_per_level; // Steady Pace Precision Bonus
const runMult = () => (1 + S.up.juicy * tune.juicy_per_level) * slowBonusMult() * tokenRunMult();
// Appetite: pauses during runs, fed by unmultiplied base helper taps + scaled manual taps so Second Opinion & tapping stay crisp
const appetiteNeed = () => {
  let n = S.firstRun ? tune.appetite_first : Math.round(tune.appetite_taps * Math.pow(tune.appetite_growth, S.loopRuns));
  if (!S.firstRun && S.loop >= tune.late_from_loop) n = Math.min(n, Math.ceil(tune.appetite_cap_bursts * bestBurstTaps()));
  return S.up.second > 0 ? Math.max(1, Math.round(n * (1 - S.up.second * tune.second_per_level))) : n;
};
const manualAppetiteGain = () => (S.firstRun ? 1 : Math.max(1, Math.ceil(appetiteNeed() / 35)));
const appetiteCap = () => appetiteNeed() * (1 + tune.overfill_max_steps); // S5 Hungry Sera overfill cap
const overfillSteps = () => Math.min(tune.overfill_max_steps, Math.max(0, Math.floor(S.appetite / Math.max(1, appetiteNeed())) - 1));
// Run Pool uses a 15s orchard-only Peak-Hold APS so quick launches never lose 99% to EMA lag and long runs never decay
const liveAps = () => Math.max(T ? T.rate || 0 : 0, T ? T.peakRate || 0 : 0);
const runPool = () => Math.max(S.pool, baseTap() * tune.run_floor_taps, liveAps() * tune.run_floor_secs);
const biteValue = () => R.pool * tune.bite_share * runMult();
const appleValue = n => R.pool * tune.apple_share * runMult() * (n > 2 ? tune.big_apple_mult : 1);
// Goals: smooth transition L1 (5M) -> L2 (12B) -> L3 (144B) -> L4 (x4.5) -> L5-20 (x2.8) -> L21-24 (x2.4)
const loopGoal = (l = S.loop) => {
  if (l === 1 && tune.loop_1_goal) return tune.loop_1_goal;
  if (l === 2) return tune.loop_goal * tune.loop_goal_mult;
  if (l === 3) return tune.loop_goal * Math.pow(tune.loop_goal_mult, 2);
  const l4 = tune.loop_goal * Math.pow(tune.loop_goal_mult, 2) * (tune.loop_mid_mult || 4.5);
  if (l === 4) return l4;
  const g2 = Math.max(0, Math.min(l, 20) - tune.late_from_loop + 1);
  const g3 = Math.max(0, l - 20);
  return l4 * Math.pow(tune.loop_goal_mult_late, g2) * Math.pow(tune.loop_goal_mult_end, g3);
};
// ---- 3 Active Rolling Mini-Missions (Jetpack Joyride-style instant dopamine even on early crashes!) ----
const MISSION_POOL = [
  { id: 'tap15', type: 'tap', target: 15, label: 'Tap the tree 15 times', reward: 0.25 },
  { id: 'eat4', type: 'eat', target: 4, label: 'Eat 4 snacks in runs', reward: 0.35 },
  { id: 'buy1', type: 'buy', target: 1, label: 'Buy 1 upgrade or helper', reward: 0.25 },
  { id: 'bite16', type: 'bite', target: 16, label: 'Chomp 16 bites in runs', reward: 0.30 },
  { id: 'combo3', type: 'combo', target: 3, label: 'Reach 3 snacks in one run', reward: 0.40 },
  { id: 'run2', type: 'run', target: 2, label: 'Finish 2 Snack Runs', reward: 0.35 },
  { id: 'buy3', type: 'buy', target: 3, label: 'Buy 3 upgrades or helpers', reward: 0.35 },
  { id: 'eat10', type: 'eat', target: 10, label: 'Eat 10 snacks total', reward: 0.45 },
  { id: 'frenzy1', type: 'frenzy', target: 1, label: 'Catch a golden apple, heart or ribbon', reward: 0.45 },
  { id: 'combo6', type: 'combo', target: 6, label: 'Reach 6 snacks in one run', reward: 0.50 },
  { id: 'clear2', type: 'clear', target: 2, label: 'Clear 2 rogue cells', reward: 0.50, gardenOnly: true },
];
let missionSeq = 0;
function pickNextMission(existingTypes) {
  const avail = MISSION_POOL.filter(m => (!m.gardenOnly || inGarden()) && !existingTypes.has(m.type));
  const pool = avail.length ? avail : MISSION_POOL.filter(m => !m.gardenOnly || inGarden());
  const pick = pool[(S.missionsDone + missionSeq++) % pool.length];
  return { uid: 'm' + Date.now().toString(36) + missionSeq, id: pick.id, type: pick.type, target: pick.target, label: pick.label, reward: pick.reward, prog: 0, notified: false };
}
function ensureMissions() {
  if (!Array.isArray(S.missions)) S.missions = [];
  const types = new Set(S.missions.map(m => m.type));
  while (S.missions.length < 3) {
    const nm = pickNextMission(types);
    types.add(nm.type);
    S.missions.push(nm);
  }
  return S.missions;
}
function missionProgress(type, amount = 1, mode = 'add') {
  const list = ensureMissions();
  for (const m of list) {
    if (m.type !== type || m.prog >= m.target) continue;
    m.prog = mode === 'max' ? Math.max(m.prog, amount) : Math.min(m.target, m.prog + amount);
    if (m.prog >= m.target && !m.notified) {
      m.notified = true;
      if (T) T.toast = { s: L('Mission done!'), life: 2.2 };
      sfx.ready();
    }
  }
}
const readyMissionsCount = () => ensureMissions().filter(m => m.prog >= m.target).length;
function claimMission(idx) {
  const list = ensureMissions();
  const m = list[idx];
  if (!m || m.prog < m.target) return false;
  const rewardApples = Math.max(Math.ceil(baseTap() * 25), Math.floor(runPool() * (m.reward || 0.3)));
  gain(rewardApples);
  S.pool += Math.floor(rewardApples * 0.4);
  S.appetite = Math.min(appetiteCap(), S.appetite + Math.ceil(appetiteNeed() * 0.25));
  S.missionsDone = (S.missionsDone || 0) + 1;
  earnSeeds(6, 'mission', W / 2, 440);
  list.splice(idx, 1);
  ensureMissions();
  if (T) {
    T.pops.push({ x: W / 2, y: 500, s: `+${fmt(rewardApples)}`, life: 1.5, c: C.goldDark, size: 38 });
    for (let i = 0; i < 16; i++) leaf(W / 2 + (fxr() - 0.5) * 260, 460);
  }
  sfx.award(); buzz(25);
  track('mission_claimed', { mission_id: m.id, total_done: S.missionsDone });
  save();
  return true;
}
// Loops 21-24 Mastery Trials
const TRIALS = {
  21: { id: 'twin', name: 'Twin Storm', desc: 'Cells spread fast. Vitamins x1.5', vitMult: 1.5 },
  22: { id: 'iron', name: 'Iron Bloom', desc: 'Every cell is tougher. Vitamins x1.5', vitMult: 1.5 },
  23: { id: 'surge', name: 'Surge Sprint', desc: 'A surge every 4 treats. Vitamins x1.5', vitMult: 1.5 },
  24: { id: 'finale', name: 'The Grand Finale', desc: 'Everything at once. Vitamins x2', vitMult: 2.0 },
};
const trialInfo = (l = S.loop) => {
  if (TRIALS[l]) return TRIALS[l];
  const cap = tune.max_loops || 24;
  if (l > cap) {
    const idx = l - cap;
    const base = TRIALS[21 + ((idx - 1) % 4)];
    const vitMult = +(2.0 + 0.15 * idx).toFixed(2);
    const shortName = base.name.replace(/^[^:]+:\s*/, '');
    return { id: base.id, name: base.name, desc: base.desc, vitMult, endless: true };
  }
  return null;
};
const vitaminsNow = () => {
  const tr = trialInfo();
  const base = S.loop + 1 < tune.late_from_loop || tune.vitamin_power === 0.5 ? Math.sqrt(S.loopApples / tune.vitamin_div) : Math.pow(S.loopApples / tune.vitamin_div, tune.vitamin_power);
  const raw = Math.floor(base * (1 + S.up.checkplus * tune.checkplus_per_level) * spreadMult() * tokenVitMult() * (tr ? tr.vitMult : 1));
  return S.loop === 1 ? Math.max(raw, tune.loop_1_vit_floor || 0) : raw;
};
// ---- Stages and snack formulas
const CL = k => tune.clinic_from_loop + k;          // clinic content unlocks one loop after another from here
const GA = k => tune.garden_from_loop + k;          // the garden (stage 3) likewise
const inGarden = (l = S.loop) => l >= GA(0);
const inClinic = (l = S.loop) => l >= CL(0) && !inGarden(l); // looks only: the clinic's upgrades and gates (S.loop >= CL(n)) stay on in the garden
// the garden path: bare, then decorated, then golden
const bgKey = () => (inGarden() ? (S.loop < GA(1) ? 'garden-bg-1' : S.loop < GA(4) ? 'garden-bg-2' : 'garden-bg-3') : inClinic() ? 'clinic-bg' : 'orchard-bg');
const PATIENTS = ['kid-tee', 'grandpa-djellaba', 'grandma-hijab', 'office-worker', 'mum-abaya', 'dad-workshirt', 'grandpa-balding', 'auntie-skirt', 'kid-shorts', 'big-sister', 'teen-shirt'];
const snackWord = (k = 2) => L(inGarden() ? (k === 1 ? 'treat' : 'treats') : inClinic() ? (k === 1 ? 'patient' : 'patients') : (k === 1 ? 'apple' : 'apples'));
const jackpotFirst = () => (R && (R.isDaily || R.isEndless) ? tune.jackpot_at : tune.jackpot_at - S.up.sweet); // Sweet Tooth: the big snack comes sooner (Daily/Endless use standard 10)
const isJackpot = i => i === jackpotFirst() || i === 2 * jackpotFirst();
const foodSize = i => (isJackpot(i) ? tune.big_apple_size : 2);
const mysteryOn = () => S.loop >= CL(3);                            // the big snack becomes the mystery patient
// Double Dose now harmonizes with Sweet Tooth (fires on both Nth snacks AND Jackpots, with +0.5x overlap bonus) + Patient Crew Snack #1 prime
const doseMult = i => {
  let m = 1;
  if (i === 1 && R && R.crewPrime) m = Math.max(m, Math.max(2, 1 + S.up.dose * tune.dose_per_level));
  if (S.up.dose > 0) {
    const onNth = i % tune.dose_every === 0, onJp = isJackpot(i);
    if (onNth || onJp) m = Math.max(m, 1 + S.up.dose * tune.dose_per_level + (onNth && onJp ? 0.5 : 0));
  }
  return m;
};
const comboMult = i => {
  const extra = R ? (R.bonusCombo || 0) : 0;
  const surgeBoost = R ? (R.surgeSurvived || 0) * S.up.spread * 0.04 : 0;
  const raw = Math.pow(tune.run_combo, i - 1 + extra) * (1 + tokenComboAdd() + surgeBoost);
  return Math.max(1, raw - (R ? (R.hazeDrop || 0) : 0));
};
const goldMult = () => (R && R.golden ? tune.golden_run_mult : 1);
const pinkRunMult = () => (R && R.pinkActive ? tune.pink_run_mult : 1); // S3: Pink Ribbon crosses into the run
const surgePayMult = () => (R && R.surgeT > 0 ? (S.loop === 23 ? 2.5 : 2) : 1);
const twistPayMult = () => (R && R.twist && R.twist.left > 0 ? R.twist.mult : 1);
const foodBite = i => biteValue() * doseMult(i) * comboMult(i) * goldMult() * pinkRunMult() * screenMult() * surgePayMult() * twistPayMult();
const foodBonus = (i, n = foodSize(i)) => appleValue(n) * doseMult(i) * comboMult(i) * goldMult() * pinkRunMult() * screenMult() * surgePayMult() * twistPayMult() * (n > 2 && mysteryOn() ? tune.mystery_mult : 1);
// ---- The garden's upgrades, as formulas
const screenMult = () => 1 + S.up.screen * tune.screen_bonus;                   // Early Screening: treats (bite & bonus) pay more
const unitedPower = () => 1 + S.up.together * tune.together_per_level;          // Stronger Together: United Stand shower and seconds
const unitedRunMult = () => tune.united_run_mult + S.up.together * tune.united_mult_per_level; // Stronger Together also boosts run mult
const unitedStackCap = () => (S.helpers.booth > 0 ? tune.united_stack_max : 1);
const keepShare = () => Math.min(1, tune.keep_bites_share + S.up.blooming * tune.blooming_keep_add); // Blooming Orchard
const critChance = () => (tune.crit_chance + S.up.blooming * tune.blooming_crit_add) * (T && T.hype > 0 ? tune.tap_hype_crit : 1);
const goldenChance = () => tune.golden_run_chance + S.up.stache * tune.stache_golden_add; // Stache Power
const levelMult = () => tune.helper_level_mult + S.up.stache * tune.stache_level_add;
const spreadUnits = () => Math.min(Math.floor(((S.loopSnacks || 0) + (S.loopClears || 0)) / 5), tune.spread_max_runs);
const spreadMult = () => 1 + S.up.spread * tune.spread_per_run * spreadUnits(); // Spread the Word: counts snacks + cells cleared
const heartWait = () => 1 - S.up.bigheart * tune.bigheart_wait_cut; // Big Heart: hearts come sooner
const frenzyTime = () => tune.frenzy_time + S.up.bigheart * tune.bigheart_frenzy_add;
const teddyOn = () => S.loop >= CL(2);
const maxLoops = () => tune.max_loops || 24;
const isEndlessLoop = (l = S.loop) => l > maxLoops();
const checkupReady = () => S.loopApples >= loopGoal();
const UNIT_NAMES = ['Thousand', 'Million', 'Billion', 'Trillion', 'Quadrillion', 'Quintillion', 'Sextillion', 'Septillion', 'Octillion', 'Nonillion', 'Decillion'];
function gain(v) {
  S.apples += v; S.loopApples += v; S.totalApples += v;
  while (S.loopApples >= Math.pow(1000, S.unitSeen + 1)) { // #17 a banner for 1 Million, 1 Billion ... (once a loop)
    S.unitSeen++;
    if (S.unitSeen >= 2 && T) celebrate(`${fmt(Math.pow(1000, S.unitSeen))} ${snackWord(2)}!`, C.goldDark);
  }
}
// one banner at a time across the orchard, with a shake and a confetti of leaves
function celebrate(s, c = C.pinkDark) {
  T.banner = { s, life: 2, c }; T.quake = 0.35; sfx.award(); buzz(40);
  for (let i = 0; i < 24; i++) leaf(W / 2 + (fxr() - 0.5) * 300, 300);
}

const UPGRADES = [
  { id: 'bites', name: 'Bigger Bites', icon: 'up-bites', loop: 1, cost: () => tune.bites_cost, growth: () => tune.cost_growth, max: () => Infinity,
    effect: () => { const k = milestonesHit(), nx = milestoneAt(k); return S.up.bites + 1 === nx ? L('Next level: taps x{x}!', { x: milestoneX(k) }) : L('+{n} per tap', { n: fmt(tune.bites_per_level * milestonePower(k) * mult()) }); } },
  { id: 'juicy', name: 'Juicier Runs', icon: 'up-juicy', loop: 1, cost: () => tune.juicy_cost, growth: () => tune.juicy_growth, max: () => tune.juicy_max_level,
    effect: () => L('Run harvest x{x}', { x: fmtX((1 + (S.up.juicy + 1) * tune.juicy_per_level) * slowBonusMult() * tokenRunMult()) }) },
  { id: 'slow', name: 'Steady Pace', icon: 'up-slow', loop: 2, cost: () => tune.slow_cost, growth: () => 2, max: () => tune.slow_max_level,
    effect: () => L('Sera speeds up more slowly') },
  { id: 'life', name: 'Extra Life', icon: 'up-life', loop: 2, cost: () => tune.life_cost, growth: () => tune.life_growth, max: () => tune.life_max_level,
    effect: () => L('One more try each run') },
  { id: 'help', name: 'Longer Help', icon: 'snacklet', loop: 3, cost: () => tune.help_cost, growth: () => 2.2, max: () => 5,
    effect: () => L('Helpers work {n}s longer', { n: tune.help_per_level }) },
];
const pct = x => Math.round(x * 100);
const CLINIC_UPS = [
  { id: 'bigheart', name: 'Big Heart', icon: 'up-bigheart', get loop() { return CL(1); }, cost: () => tune.bigheart_cost, growth: () => tune.clinic_growth, max: () => tune.bigheart_max_level,
    effect: () => L('Hearts come more often') },
  { id: 'second', name: 'Second Opinion', icon: 'up-second', get loop() { return CL(2); }, cost: () => tune.second_cost, growth: () => tune.clinic_growth, max: () => tune.second_max_level,
    effect: () => L('Runs need {n}% fewer taps', { n: pct((S.up.second + 1) * tune.second_per_level) }) },
  { id: 'sweet', name: 'Sweet Tooth', icon: 'up-sweet', get loop() { return CL(3); }, cost: () => tune.sweet_cost, growth: () => tune.clinic_growth, max: () => tune.sweet_max_level,
    effect: () => L('Big snack arrives at {n}', { n: jackpotFirst() - 1 }) },
  { id: 'dose', name: 'Double Dose', icon: 'up-dose', get loop() { return CL(4); }, cost: () => tune.dose_cost, growth: () => tune.clinic_growth, max: () => tune.dose_max_level,
    effect: () => L('Every {n}th snack x{x}', { n: tune.dose_every, x: fmtX(1 + (S.up.dose + 1) * tune.dose_per_level) }) },
  { id: 'checkplus', name: 'Check-up Plus', icon: 'up-checkplus', get loop() { return CL(5); }, cost: () => tune.checkplus_cost, growth: () => tune.clinic_growth, max: () => tune.checkplus_max_level,
    effect: () => L('+{n}% vitamins', { n: pct((S.up.checkplus + 1) * tune.checkplus_per_level) }) },
];
const GARDEN_UPS = [
  { id: 'screen', name: 'Early Screening', icon: 'up-screening', get loop() { return GA(1); }, cost: () => tune.screen_cost, growth: () => tune.garden_growth, max: () => tune.screen_max_level,
    effect: () => L('See the next treat early') },
  { id: 'together', name: 'Stronger Together', icon: 'up-together', get loop() { return GA(2); }, cost: () => tune.together_cost, growth: () => tune.garden_growth, max: () => tune.together_max_level,
    effect: () => L('Ribbon shields for your run') },
  { id: 'blooming', name: 'Blooming Orchard', icon: 'up-blooming', get loop() { return GA(3); }, cost: () => tune.blooming_cost, growth: () => tune.garden_growth, max: () => tune.blooming_max_level,
    effect: () => L('Keep {n}% of Bigger Bites', { n: pct(keepShare() + tune.blooming_keep_add) }) },
  { id: 'stache', name: 'Stache Power', icon: 'up-stache', get loop() { return GA(4); }, cost: () => tune.stache_cost, growth: () => tune.garden_growth, max: () => tune.stache_max_level,
    effect: () => L('More golden runs') },
  { id: 'spread', name: 'Spread the Word', icon: 'up-spread', get loop() { return GA(6); }, cost: () => tune.spread_cost, growth: () => tune.garden_growth, max: () => tune.spread_max_level,
    effect: () => L('Vitamins for every 5 snacks') },
  { id: 'mastery', name: 'United Mastery', icon: 'united', get loop() { return GA(7); }, cost: () => tune.mastery_cost, growth: () => tune.garden_growth, max: () => tune.mastery_max_level,
    effect: () => L('Shields recharge in runs') },
];
const ALL_UPS = [...UPGRADES, ...CLINIC_UPS, ...GARDEN_UPS];
// things a loop opens that are not in the shop (for the check-up and unlock cards)
const FEATURES = [
  { name: 'Ripe Rush', icon: 'golden-apple', loop: 4 },
  { name: 'Blue heart', icon: 'blue-heart', get loop() { return CL(0); } },
  { name: 'Find the Teddy', icon: 'teddy-peek', get loop() { return CL(2); } },
  { name: 'Urgent Triage', icon: 'stethoscope', get loop() { return CL(2); } },
  { name: 'Mystery patient', icon: 'mystery', get loop() { return CL(3); } },
  { name: 'Ribbon pops', icon: 'united', get loop() { return GA(0); } },
  { name: 'Rogue Cells', icon: 'cell-icon', get loop() { return GA(0); } },
  { name: 'Spreading Cells', icon: 'cell-icon', get loop() { return GA(1); } },
  { name: 'Hidden cells', icon: 'cell-icon', get loop() { return GA(2); } },
  { name: 'Stubborn Nodes', icon: 'cell-armor', get loop() { return GA(3); } },
  { name: 'Pink and blue cells', icon: 'united', get loop() { return GA(4); } },
  { name: 'Surge Waves', icon: 'golden-apple', get loop() { return GA(5); } },
  { name: 'Rapid Mutators', icon: 'cell-armor', get loop() { return GA(6); } },
];
const HELPERS = [
  { id: 'snacklet', name: 'Snacklet', icon: 'snacklet', loop: 1, cost: () => tune.snacklet_cost, rate: () => tune.snacklet_rate, time: () => tune.snacklet_time },
  { id: 'carus', name: 'Carus', icon: 'carus-basket', loop: 2, cost: () => tune.carus_cost, rate: () => tune.carus_rate, time: () => tune.carus_time },
  { id: 'cart', name: 'Apple Cart', icon: 'apple-cart', loop: 3, cost: () => tune.cart_cost, rate: () => tune.cart_rate, time: () => tune.cart_time },
  { id: 'crew', name: 'Patient Crew', icon: 'crew', get loop() { return CL(0); }, cost: () => tune.crew_cost, rate: b => crewRate(b), time: () => tune.crew_time },
  { id: 'booth', name: 'Ribbon Booth', icon: 'booth', get loop() { return GA(0); }, cost: () => tune.booth_cost, rate: () => tune.booth_rate, time: () => tune.booth_time },
  { id: 'walk', name: 'Awareness Walk', icon: 'walk-icon', get loop() { return GA(5); }, cost: () => tune.walk_cost, rate: () => tune.walk_rate, time: () => tune.walk_time },
  { id: 'team', name: 'Team Call', icon: 'team-call', get loop() { return CL(6); }, team: true },
];
const newIn = l => [...HELPERS, ...ALL_UPS, ...FEATURES].filter(x => x.loop === l);
// Patient Crew: nobody shakes while the crow flies in, then one more patient joins every crew_arrive seconds
function crewArrived(b) { return !b ? tune.crew_size : Math.max(0, Math.min(tune.crew_size, Math.floor((b.t - tune.crew_crow) / tune.crew_arrive) + 1)); }
function crewRate(b) { return tune.crew_rate * crewArrived(b) / tune.crew_size; }
// taps one burst gives (the crew ramps up: each patient shakes from when they arrive to the end)
function burstTaps(h) {
  const t = helpTime(h); if (h.id !== 'crew') return h.rate() * t;
  let s = 0; for (let k = 0; k < tune.crew_size; k++) s += Math.max(0, t - tune.crew_crow - k * tune.crew_arrive);
  return tune.crew_rate * s / tune.crew_size;
}
const bestBurstTaps = () => Math.max(...HELPERS.filter(h => !h.team && h.loop <= S.loop).map(burstTaps));
// Team Call: every helper that is free right now, at once, for less than their prices together
const stackFull = h => { const b = T.bursts[h.id]; return !!b && b.layers >= helperStackCap(); };
const teamList = () => HELPERS.filter(h => !h.team && h.loop <= S.loop && !stackFull(h));
// #1 the first early_levels buys of Bigger Bites and every helper grow by early_growth, then by their own growth
const priceAt = (cost, growth, lv) => (growth === tune.cost_growth ? cost * Math.pow(tune.early_growth, Math.min(lv, tune.early_levels)) * Math.pow(growth, Math.max(0, lv - tune.early_levels)) : cost * Math.pow(growth, lv));
const upPrice1 = (u, lv = S.up[u.id]) => Math.ceil(priceAt(u.cost(), u.growth(), lv));
// #3 the shop's buy mode: 1, 10, or 0 for as many as you can afford
function bulkCount(u) {
  const room = u.max() - S.up[u.id]; if (room <= 0) return 0;
  if (S.buyMode === 1) return 1;
  if (S.buyMode === 10) return Math.min(10, room);
  let n = 0, sum = 0; while (n < room && n < 1000) { const p = upPrice1(u, S.up[u.id] + n); if (sum + p > S.apples) break; sum += p; n++; }
  return Math.max(1, n);
}
function bulkPrice(u, n = bulkCount(u)) { let sum = 0; for (let i = 0; i < n; i++) sum += upPrice1(u, S.up[u.id] + i); return sum; }
const upPrice = u => bulkPrice(u);
const helpPrice = h => (h.team ? Math.ceil(teamList().reduce((a, x) => a + helpPrice(x), 0) * (1 - tune.team_discount)) : Math.ceil(priceAt(h.cost(), tune.cost_growth, S.helpers[h.id])));
// #12 every helper_level_every buys of a helper (this loop) multiply its taps by helper_level_mult
const helperLevel = h => Math.floor(S.helpers[h.id] / tune.helper_level_every);
const helperPower = h => Math.pow(levelMult(), helperLevel(h)); // Stache Power raises the multiplier
const helpTime = h => h.time() + S.up.help * tune.help_per_level;
function startBurst(h, overstack = false) { // #11 a helper already working gets another layer (Walk/Teddy can overstack up to 5/6)
  const cap = overstack ? tune.overstack_max + (streakRank() >= 3 ? 1 : 0) : helperStackCap();
  const b = T.bursts[h.id];
  if (b) { b.layers = Math.min(cap, b.layers + 1); b.left = b.total = helpTime(h); return; }
  T.bursts[h.id] = { left: helpTime(h), total: helpTime(h), acc: 0, baseAcc: 0, t: 0, layers: 1 };
  if (h.id === 'crew') T.bursts.crew.who = [0, 1, 2, 3, 4].map(() => PATIENTS[Math.floor(fxr() * PATIENTS.length)]);
}
function buyUpgrade(u) {
  if (u.loop > S.loop || S.up[u.id] >= u.max()) return false;
  const n = bulkCount(u), p = bulkPrice(u, n); if (S.apples < p) { sfx.no(); return false; }
  const before = u.id === 'bites' ? milestonesHit() : 0;
  S.apples -= p; S.up[u.id] += n; T.disp = Math.min(T.disp, S.apples);
  if (u.id === 'bites') for (let k = before; k < milestonesHit(); k++) celebrate(L('Bigger Bites {n}: taps x{x}!', { n: milestoneAt(k), x: milestoneX(k) })); // #2
  sfx.buy(); buzz(15); T.flash[u.id] = 0.35; events.push({ type: 'buy', id: u.id, level: S.up[u.id] });
  missionProgress('buy', 1);
  if (!S.firstBuySent) { S.firstBuySent = true; track('first_upgrade', { item_id: u.id, kind: 'upgrade' }); }
  return true;
}
function helperBought(h, overstack = false) { // counts the buy; a new helper level gets a banner (#12)
  const lv = helperLevel(h); S.helpers[h.id]++; startBurst(h, overstack);
  // Apple Cart perk: extends active Frenzy / Pink / Blue / United timers
  if (h.id === 'cart') {
    const ext = tune.cart_buff_ext;
    if (T.frenzy > 0) T.frenzy += ext;
    if (T.pink > 0) T.pink += ext;
    if (T.blue > 0) T.blue += ext;
    if (T.united > 0) T.united += ext;
  }
  if (helperLevel(h) > lv) celebrate(L('{name} level {n}: x{x}!', { name: L(h.name), n: helperLevel(h) + 1, x: fmtX(helperPower(h)) }));
}
function buyHelper(h) {
  if (h.loop > S.loop || (h.team ? !teamList().length : stackFull(h))) return false;
  const p = helpPrice(h); if (S.apples < p) { sfx.no(); return false; }
  S.apples -= p; T.disp = Math.min(T.disp, S.apples);
  if (h.team) { S.helpers.team++; for (const x of teamList()) helperBought(x); } else helperBought(h);
  sfx.helper(); buzz(20); T.flash[h.id] = 0.35; events.push({ type: 'helper', id: h.id });
  missionProgress('buy', 1);
  if (!S.firstBuySent) { S.firstBuySent = true; track('first_upgrade', { item_id: h.id, kind: 'helper' }); }
  return true;
}
