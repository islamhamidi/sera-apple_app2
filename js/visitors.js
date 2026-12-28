'use strict';
// ---- Orchard visitors ----------------------------------------------------------------------
// Someone drops by now and then, sooner when the orchard is decorated. Give them an apple and they
// leave seeds, a note, and a page in the album. Nobody ever leaves angry and nothing is ever missed.
const VISITORS = [
  { id: 'kid-tee', art: 'patient-kid-tee', name: 'Sami', note: 'I counted every apple on the tree. Then one fell and I had to start over.' },
  { id: 'grandpa-djellaba', art: 'patient-grandpa-djellaba', name: 'Grandpa Idris', note: 'I planted a tree like this once. Sit under it long enough and it tells you things.' },
  { id: 'grandma-hijab', art: 'patient-grandma-hijab', name: 'Grandma Nour', note: 'That little snake looks cold. I am knitting her something.' },
  { id: 'office-worker', art: 'patient-office-worker', name: 'Mr. Bello', note: 'My lunch break is thirty minutes. I have been here for two hours.' },
  { id: 'mum-abaya', art: 'patient-mum-abaya', name: 'Amal', note: 'The first quiet moment all week. Please do not tell the children where I am.' },
  { id: 'dad-workshirt', art: 'patient-dad-workshirt', name: 'Uncle Dan', note: 'I fixed your gate. It was not broken, but now it is very fixed.' },
  { id: 'grandpa-balding', art: 'patient-grandpa-balding', name: 'Grandpa Leo', note: 'I had hair when I arrived. Nobody believes me.' },
  { id: 'auntie-skirt', art: 'patient-auntie-skirt', name: 'Aunt Rita', note: 'Three apples a day, and look at me. Forty-nine for the ninth year running.' },
  { id: 'kid-shorts', art: 'patient-kid-shorts', name: 'Zaki', note: 'Sera let me touch her tail. It rattles! Best day ever.' },
  { id: 'big-sister', art: 'patient-big-sister', name: 'Maya', note: 'I only came to pick up my brother. The apples are fine, I suppose. Can I have another?' },
  { id: 'teen-shirt', art: 'patient-teen-shirt', name: 'Robin', note: 'There is no signal out here. I sort of love it.' },
  { id: 'carus', art: 'carus-basket', name: 'Carus', need: 'lights', note: 'House call! Heart: happy. Tail: wiggly. Prescription: one more snack.' },
  { id: 'rosie', art: 'snacklet-rose', name: 'Rosie', need: 'butterflies', note: 'A butterfly sat on my rose. We are friends now. Her name is also Rosie.' },
  { id: 'teddy', art: 'teddy-basket', name: 'Teddy', need: 'flowers', note: 'I hid in the flowers for an hour. Then I remembered nobody was seeking.' },
  { id: 'crow', art: 'crow', name: 'The Crow', need: 'lanterns', note: 'Shiny lantern. Very shiny. I did not take it. I am only telling you that I could.' },
  { id: 'mo', art: 'snacklet-stache', name: 'Mo', need: 'fireflies', note: 'The fireflies asked if it is real. A gentleman never says.' },
  { id: 'gem', art: 'snacklet-diamond', name: 'Gem', need: 'rainbowArch', note: 'I followed the rainbow. You were at the end of it.' },
];
const VISIT_AT = [236, 596];
const albumCount = () => VISITORS.filter(v => S.album && S.album[v.id]).length;
const visitorDef = id => VISITORS.find(v => v.id === id);
const decorOn = () => Object.values(S.decor || {}).filter(Boolean).length;
const visitWait = () => 200 - decorOn() * 20;
let VCARD = null; // the visitor being introduced on the card
function inviteVisitor() {
  const list = VISITORS.filter(v => !v.need || S.decor[v.need]), bag = [];
  for (const v of list) { const n = S.album[v.id] ? 1 : v.need ? 6 : 4; for (let i = 0; i < n; i++) bag.push(v); } // new faces first
  S.visitor = bag[Math.floor(fxr() * bag.length)].id; T.visitT = 0; S.visitAt = visitWait();
}
function visitorUpdate(dt) {
  if (scene !== 'play' || S.runs < 3) return;
  T.visitT = (T.visitT || 0) + dt; T.visitBye = Math.max(0, (T.visitBye || 0) - dt);
  if (S.visitor && !visitorDef(S.visitor)) S.visitor = null;
  if (S.visitor || T.visitBye > 0) return;
  S.visitAt = (S.visitAt || 0) - dt; if (S.visitAt <= 0) { inviteVisitor(); sfx.ready(); }
}
function visitorHit(x, y) { return !!S.visitor && Math.abs(x - VISIT_AT[0]) < 72 && Math.abs(y - VISIT_AT[1] + 20) < 100; }
function greetVisitor() {
  const v = visitorDef(S.visitor); if (!v) { S.visitor = null; return; }
  const first = !S.album[v.id]; S.album[v.id] = (S.album[v.id] || 0) + 1; S.visitor = null; T.visitBye = 1.4; T.visitWho = v.art;
  earnSeeds(first ? 10 : 3, 'visitor', VISIT_AT[0], VISIT_AT[1] - 130); sfx.award(); buzz('success');
  for (let i = 0; i < 12; i++) leaf(VISIT_AT[0], VISIT_AT[1] - 40);
  track('visitor_met', { visitor: v.id, first, album: albumCount() });
  if (first) { VCARD = v; scene = 'visitor'; PORTAL.gameplayStop(); }
  checkGoals(); save();
}
function drawVisitor() {
  const bye = T.visitBye > 0, v = bye ? { art: T.visitWho } : visitorDef(S.visitor); if (!v || S.runs < 3) return;
  const [x, y] = VISIT_AT, a = bye ? Math.min(1, T.visitBye / 0.5) : Math.min(1, (T.visitT || 0) / 0.4), hop = bye ? Math.abs(wave(12, 16)) : Math.abs(wave(2.4, 4));
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(75,52,35,0.22)'; ctx.beginPath(); ctx.ellipse(x, y + 58, 42, 12, 0, 0, 7); ctx.fill();
  picC(v.art, x - (1 - a) * (bye ? 0 : 80), y - hop, 128, 128);
  if (bye) for (let i = 0; i < 3; i++) icon('heart', x - 34 + i * 34, y - 90 - (1.4 - T.visitBye) * 50 - i * 9, 30);
  else { const by = y - 104 + wave(3, 4); panel(x - 34, by - 34, 68, 62, 26, C.paper, C.ink, 3); ctx.fillStyle = C.paper; ctx.beginPath(); ctx.moveTo(x - 9, by + 26); ctx.lineTo(x + 9, by + 26); ctx.lineTo(x, by + 40); ctx.fill(); picC('apple', x, by - 3, 44, 44); }
  ctx.restore();
}
function drawVisitorCard() {
  BTN = []; drawOrchard(); BTN = []; dim(0.8);
  const v = VCARD || VISITORS[0];
  panel(60, 250, W - 120, 770, 40, C.paper, C.ink, 4);
  fitText(L('A new friend!'), W / 2, 318, 32, W - 200, C.soft);
  ctx.fillStyle = '#eaf2dd'; ctx.beginPath(); ctx.arc(W / 2, 490, 132, 0, 7); ctx.fill();
  picC(v.art, W / 2, 490 - Math.abs(wave(4, 8)), 230, 230);
  fitText(L(v.name), W / 2, 666, 52, W - 180, C.pinkDark);
  paragraph(L(v.note), W / 2, 724, 27, W - 210, 38, C.ink);
  fitText(L('{n} of {m} in your album', { n: albumCount(), m: VISITORS.length }) + '  ·  +10 [[seed]]', W / 2, 866, 24, W - 180, C.greenDark);
  bigButton('visitor-ok', L('Nice to meet you'), 130, 904, W - 260, 90, C.green, () => { sfx.tap(); scene = 'play'; PORTAL.gameplayStart(); });
}
// wrapped text, centred or from the left; returns the y after the last line
function paragraph(s, x, y, size, maxW, lh, c, align = 'center', weight = 'normal') {
  const key = s + '|' + size + '|' + maxW + '|' + weight; let lines = WRAP.get(key);
  if (!lines) {
    lines = ['']; for (const w of s.split(' ')) { const l = lines.length - 1, nx = lines[l] ? lines[l] + ' ' + w : w; if (textWidth(nx, size, weight) > maxW && lines[l]) lines.push(w); else lines[l] = nx; }
    if (WRAP.size > 200) WRAP.clear(); WRAP.set(key, lines);
  }
  for (const l of lines) { text(l, x, y, size, c, align, weight); y += lh; }
  return y;
}
const WRAP = new Map(), SHADOWS = new Map();
function silhouette(k, cx, cy, s) { // someone you have not met yet
  const im = IMG[k]; if (!ready(im)) return; let cv = SHADOWS.get(k);
  if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 160; const g = cv.getContext('2d'); g.drawImage(im, 0, 0, 160, 160); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#cbbfa8'; g.fillRect(0, 0, 160, 160); SHADOWS.set(k, cv); }
  ctx.drawImage(cv, mx(cx) - s / 2, cy - s / 2, s, s);
}
let albumPick = null;
function drawAlbum() {
  let y = pageBegin(L('Visitors'), 'book', () => { sfx.tap(); scene = 'events'; });
  text(`${albumCount()} / ${VISITORS.length}`, W - 48, pageTop() + 54, 34, C.greenDark, 'right');
  const foot = 172, cols = 4, rows = Math.ceil(VISITORS.length / cols), gw = (W - 60 - 30) / cols, gh = (pageBottom() - y - foot - 14 - rows * 10) / rows;
  VISITORS.forEach((v, i) => {
    const x = 30 + (i % cols) * (gw + 10), cy = y + Math.floor(i / cols) * (gh + 10), met = S.album[v.id], on = albumPick === v.id;
    panel(x, cy, gw, gh, 22, met ? '#eaf2dd' : '#f3ecdd', on ? C.pinkDark : met ? C.greenDark : C.grey, on ? 4 : 2.5, false);
    const s = Math.min(gh - 44, 118);
    if (met) picC(v.art, x + gw / 2, cy + (gh - 30) / 2 + 2, s, s); else silhouette(v.art, x + gw / 2, cy + (gh - 30) / 2 + 2, s);
    fitText(met ? L(v.name) : '?', x + gw / 2, cy + gh - 20, 21, gw - 12, met ? C.ink : C.soft);
    button('al-' + v.id, x, cy, gw, gh, () => { albumPick = v.id; sfx.tap(); });
  });
  const fy = pageBottom() - foot, p = visitorDef(albumPick); panel(30, fy, W - 60, foot - 16, 24, C.cream, C.ink, 3, false);
  if (p && S.album[p.id]) paragraph(L(p.note), W / 2, fy + 44, 24, W - 130, 34, C.ink);
  else if (p) { const d = p.need && COSMETICS.decor.find(q => q.id === p.need); paragraph(d ? L('Someone is hoping for this in your orchard: {name}', { name: L(d.name) }) : L('Could drop by any day. Keep an apple ready.'), W / 2, fy + 60, 25, W - 130, 36, C.soft); }
  else paragraph(L('Visitors come by while you play and while you are away. Decorations bring them sooner.'), W / 2, fy + 60, 25, W - 130, 36, C.soft);
  drawTabBar('events');
}
