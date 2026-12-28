'use strict';
// ---- Icons ---------------------------------------------------------------------------------
// One hand-made set in the game's ink-and-fill style, so nothing depends on the phone's emoji.
// Each icon is drawn in a 24x24 box: [fill colour, fill path, ink path, ink width]
const ICONS = {
  seed: ['#a9db70', 'M12 21C12 14 12 12 12 11C6 11 3 8 3 3C9 3 12 6 12 11C12 7 15 4 21 4C21 10 18 13 12 13Z', 'M12 21V11C6 11 3 8 3 3C9 3 12 6 12 11M12 13C12 7 15 4 21 4C21 10 18 13 12 13'],
  apple: ['#d2584f', 'M12 8C9 5.5 3.5 6.5 3.5 12.5C3.5 17.5 7 21.5 9.5 21.5C10.6 21.5 11 21 12 21C13 21 13.4 21.5 14.5 21.5C17 21.5 20.500 17.5 20.500 12.5C20.500 6.500 15 5.500 12 8Z', 'M12 8C9 5.500 3.500 6.500 3.500 12.500C3.500 17.500 7 21.500 9.500 21.500C10.600 21.500 11 21 12 21C13 21 13.400 21.500 14.500 21.500C17 21.500 20.500 17.500 20.500 12.500C20.500 6.500 15 5.500 12 8ZM12 8C12 5.500 13 3.500 15 2.500'],
  tree: ['#9db57f', 'M12 2.500C8.500 2.500 6.500 5 6.700 7.200C4 7.800 2.700 10 3.200 12.300C3.700 14.700 6 16 8.500 15.700C10.500 17 13.500 17 15.500 15.700C18 16 20.300 14.700 20.800 12.300C21.300 10 20 7.800 17.300 7.200C17.500 5 15.500 2.500 12 2.500Z', 'M12 2.500C8.500 2.500 6.500 5 6.700 7.200C4 7.800 2.700 10 3.200 12.300C3.700 14.700 6 16 8.500 15.700C10.500 17 13.500 17 15.500 15.700C18 16 20.300 14.700 20.800 12.300C21.300 10 20 7.800 17.300 7.200C17.500 5 15.500 2.500 12 2.500ZM10.300 16.500L9.500 21.500M13.700 16.500L14.500 21.500M8 21.500H16'],
  hanger: ['#f3a4c8', 'M12 10L21 16.500C21.800 17.200 21.300 18.500 20.300 18.500H3.700C2.700 18.500 2.200 17.200 3 16.500Z', 'M9.500 6.500C9.500 5 10.600 4 12 4C13.400 4 14.500 5 14.500 6.500C14.500 8 12 8 12 10L21 16.500C21.800 17.200 21.300 18.500 20.300 18.500H3.700C2.700 18.500 2.200 17.200 3 16.500L12 10'],
  calendar: ['#fff4d6', 'M4 6H20V20.500H4Z', 'M5 5.500H19C19.800 5.500 20.500 6.200 20.500 7V19.500C20.500 20.300 19.800 21 19 21H5C4.200 21 3.500 20.300 3.500 19.500V7C3.500 6.200 4.200 5.500 5 5.500ZM3.500 10H20.500M8 3V7M16 3V7'],
  star: ['#f3c64d', 'M12 2.500L14.900 8.700L21.600 9.500L16.700 14.200L17.900 20.900L12 17.600L6.100 20.900L7.300 14.200L2.400 9.500L9.100 8.700Z', 'M12 2.500L14.900 8.700L21.600 9.500L16.700 14.200L17.900 20.900L12 17.600L6.100 20.900L7.300 14.200L2.400 9.500L9.100 8.700Z'],
  gear: ['#c9d4c0', 'M10.200 3H13.800L14.400 5.700L16.600 6.900L19.200 6.100L21 9.200L19 11.100V13L21 14.900L19.200 18L16.600 17.200L14.400 18.400L13.800 21H10.200L9.600 18.400L7.400 17.200L4.800 18L3 14.900L5 13V11.100L3 9.200L4.800 6.100L7.400 6.900L9.600 5.700ZM12 9A3 3 0 1 0 12 15A3 3 0 1 0 12 9Z', 'M10.200 3H13.800L14.400 5.700L16.600 6.900L19.200 6.100L21 9.200L19 11.100V13L21 14.900L19.200 18L16.600 17.200L14.400 18.400L13.800 21H10.200L9.600 18.400L7.400 17.200L4.800 18L3 14.900L5 13V11.100L3 9.200L4.800 6.100L7.400 6.900L9.600 5.700ZM12 9A3 3 0 1 0 12 15A3 3 0 1 0 12 9Z'],
  lock: ['#e5d7b5', 'M5 11H19V21H5Z', 'M6 10.500H18C18.800 10.500 19.500 11.200 19.500 12V19.500C19.500 20.300 18.800 21 18 21H6C5.200 21 4.500 20.300 4.500 19.500V12C4.500 11.200 5.200 10.500 6 10.500ZM8 10.500V7C8 4.800 9.800 3 12 3C14.200 3 16 4.800 16 7V10.500M12 14.500V17'],
  infinity: [null, '', 'M12 12C10 9 8.500 7.500 6.500 7.500C4 7.500 2.500 9.500 2.500 12C2.500 14.500 4 16.500 6.500 16.500C8.500 16.500 10 15 12 12C14 9 15.500 7.500 17.500 7.500C20 7.500 21.500 9.500 21.500 12C21.500 14.500 20 16.500 17.500 16.500C15.500 16.500 14 15 12 12', 2.8],
  lotus: ['#f3a4c8', 'M12 4C9 7 8 11 9 15C6 15 4 13 2.500 10.500C2.500 16.500 6 20 12 20C18 20 21.500 16.500 21.500 10.500C20 13 18 15 15 15C16 11 15 7 12 4Z', 'M12 4C9 7 8 11 9.500 16C6 15 4 13 2.500 10.500C2.500 16.500 6 20 12 20C18 20 21.500 16.500 21.500 10.500C20 13 18 15 14.500 16C16 11 15 7 12 4Z'],
  book: ['#8ec3ea', 'M12 6C9 4 6 4 3 5V19C6 18 9 18 12 20C15 18 18 18 21 19V5C18 4 15 4 12 6Z', 'M12 6C9 4 6 4 3 5V19C6 18 9 18 12 20C15 18 18 18 21 19V5C18 4 15 4 12 6ZM12 6V20'],
  map: ['#cfe0b1', 'M3 6L9 3.500L15 6L21 3.500V18L15 20.500L9 18L3 20.500Z', 'M3 6L9 3.500L15 6L21 3.500V18L15 20.500L9 18L3 20.500ZM9 3.500V18M15 6V20.500'],
  check: [null, '', 'M4.500 12.500L10 18L19.500 6.500', 3.4],
  close: [null, '', 'M6 6L18 18M18 6L6 18', 3],
  back: [null, '', 'M20 12H5M11 5.500L4.500 12L11 18.500', 3],
  next: [null, '', 'M9 5L16 12L9 19', 3],
  prev: [null, '', 'M15 5L8 12L15 19', 3],
  pause: ['#5a3527', 'M6.500 4.500H10V19.500H6.500ZM14 4.500H17.500V19.500H14Z', ''],
  restart: [null, '', 'M5 12A7 7 0 1 0 8 6.300M8.500 2.500L7.700 6.600L11.800 7.400', 2.8],
  note: ['#5a3527', 'M6.500 15.500A3 3 0 1 0 6.500 21A3 3 0 0 0 9.500 18V7L18.500 5V13.500A3 3 0 1 0 18.500 19A3 3 0 0 0 21 16V2L7 5V15.500Z', ''],
  speaker: ['#5a3527', 'M3 9H7L12 4.500V19.500L7 15H3Z', 'M15 9C16.500 10.500 16.500 13.500 15 15M17.700 6.300C20.700 9.300 20.700 14.700 17.700 17.700'],
  mute: ['#5a3527', 'M3 9H7L12 4.500V19.500L7 15H3Z', 'M15.500 9.500L20.500 14.500M20.500 9.500L15.500 14.500'],
  hand: ['#fffaf0', 'M9 12V4.500C9 3.500 10 3 10.700 3C11.500 3 12.300 3.500 12.300 4.500V10L18.500 11.500C19.800 11.900 20.300 12.800 20.100 14L19 20C18.800 21 18 21.500 17 21.500H11.500C10.500 21.500 9.800 21 9.200 20.200L4.800 14.800C4.200 14 4.300 13 5 12.500C5.800 12 6.700 12.100 7.400 12.800L9 14.500Z', 'M9 14.500V4.500C9 3.500 10 3 10.700 3C11.500 3 12.300 3.500 12.300 4.500V10L18.500 11.500C19.800 11.900 20.300 12.800 20.100 14L19 20C18.800 21 18 21.500 17 21.500H11.500C10.500 21.500 9.800 21 9.200 20.200L4.800 14.800C4.200 14 4.300 13 5 12.500C5.800 12 6.700 12.100 7.400 12.800Z'],
  globe: ['#8ec3ea', 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3Z', 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3ZM3 12H21M12 3C8.500 7 8.500 17 12 21M12 3C15.500 7 15.500 17 12 21'],
  share: ['#fffaf0', 'M5 10H19V21H5Z', 'M8 9.500H6C5.200 9.500 4.500 10.200 4.500 11V19.500C4.500 20.300 5.200 21 6 21H18C18.800 21 19.500 20.300 19.500 19.500V11C19.500 10.200 18.800 9.500 18 9.500H16M12 15V3M8 6.500L12 2.500L16 6.500'],
  heart: ['#de8bb5', 'M12 20.500C5 15.500 2.500 12 2.500 8.500C2.500 5.500 4.700 3.500 7.300 3.500C9.300 3.500 11 4.600 12 6.300C13 4.600 14.700 3.500 16.700 3.500C19.300 3.500 21.500 5.500 21.500 8.500C21.500 12 19 15.500 12 20.500Z', 'M12 20.500C5 15.500 2.500 12 2.500 8.500C2.500 5.500 4.700 3.500 7.300 3.500C9.300 3.500 11 4.600 12 6.300C13 4.600 14.700 3.500 16.700 3.500C19.300 3.500 21.500 5.500 21.500 8.500C21.500 12 19 15.500 12 20.500Z'],
  trophy: ['#f3c64d', 'M7 3.500H17V10C17 13 15 15 12 15C9 15 7 13 7 10Z', 'M7 3.500H17V10C17 13 15 15 12 15C9 15 7 13 7 10ZM7 5.500H3.500C3.500 9 5 11 7.500 11M17 5.500H20.500C20.500 9 19 11 16.500 11M12 15V19M8 20.500H16'],
  target: ['#fde9f2', 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3Z', 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3ZM12 8A4 4 0 1 0 12 16A4 4 0 1 0 12 8Z'],
  borderless: ['#8ec3ea', 'M12 12A9 9 0 0 0 3 12A9 9 0 0 0 21 12A9 9 0 0 0 12 12Z', 'M12 12.500C10 12.500 10 9.500 12.500 9.500C16 9.500 16 15 12 15C7 15 7 7 13 7C19.500 7 19.500 18 12 18C4.500 18 3.500 9 7.500 5.500'],
  cheese: ['#f3c64d', 'M2.500 14L20 5.500C21 8 21.500 11 21.500 14V19H2.500Z', 'M2.500 14L20 5.500C21 8 21.500 11 21.500 14V19H2.500ZM2.500 14H21.500M8 16.500H8.100M15.500 17H15.600M15 10.500H15.100'],
  wing: ['#fffaf0', 'M3 19C3 9 9 4 21 4C21 8 19 10 16 11C18 12 17 14.500 13.500 15C14 17 10 19.500 3 19Z', 'M3 19C3 9 9 4 21 4C21 8 19 10 16 11C18 12 17 14.500 13.500 15C14 17 10 19.500 3 19ZM16 11C13 11.500 11 11 9.500 12.500'],
  portal: ['#c79be8', 'M12 3A7 9 0 1 0 12 21A7 9 0 1 0 12 3Z', 'M12 3A7 9 0 1 0 12 21A7 9 0 1 0 12 3ZM12 7.500A3.500 4.500 0 1 0 12 16.500A3.500 4.500 0 1 0 12 7.500Z'],
  blender: ['#f3a4c8', 'M4 5H20C18 9 16 12 13 20C13 14 8 13 4 5Z', 'M3.500 5H20.500M5.500 9H18.500M8 13H16.500M10.500 17H14.500M12.500 21H13'],
  swipe: [null, '', 'M3 12H21M16 7L21 12L16 17M8 7L3 12L8 17', 2.6],
  arrows: [null, '', 'M12 3V9M9 5.500L12 2.500L15 5.500M12 21V15M9 18.500L12 21.500L15 18.500M3 12H9M5.500 9L2.500 12L5.500 15M21 12H15M18.500 9L21.500 12L18.500 15', 2.2],
  sides: ['#fde9f2', 'M4 4H20V20H4Z', 'M4.500 4H19.500V20H4.500ZM12 4V20M9.500 9.500L7 12L9.500 14.500M14.500 9.500L17 12L14.500 14.500'],
  buzz: ['#fffaf0', 'M8 3H16V21H8Z', 'M8.500 3H15.500C16 3 16.500 3.500 16.500 4V20C16.500 20.500 16 21 15.500 21H8.500C8 21 7.500 20.500 7.500 20V4C7.500 3.500 8 3 8.500 3ZM4.500 8V16M19.500 8V16M2 10.500V13.500M22 10.500V13.500'],
  leaf: ['#9db57f', 'M4 20C3 10 9 4 20.500 4C21 15 15 21 5.500 19Z', 'M4 20C3 10 9 4 20.500 4C21 15 15 21 5.500 19M3.500 21.500C7 15 11 11.500 15.500 9'],
  shield: ['#8ec3ea', 'M12 2.500L20 5.500C20 13 17.500 18.500 12 21.500C6.500 18.500 4 13 4 5.500Z', 'M12 2.500L20 5.500C20 13 17.500 18.500 12 21.500C6.500 18.500 4 13 4 5.500Z'],
  chart: ['#cfe0b1', 'M4 13H8V20H4ZM10 8H14V20H10ZM16 4H20V20H16Z', 'M4 13H8V20H4ZM10 8H14V20H10ZM16 4H20V20H16Z'],
  save: ['#8ec3ea', 'M4 4H17L20 7V20H4Z', 'M4.500 4H16.500L20 7.500V19.500H4.500ZM8 4V9H15V4M7.500 19.500V13.500H17V19.500'],
  card: ['#fde9f2', 'M3 6H21V18.500H3Z', 'M3.500 5.500H20.500V18.500H3.500ZM6.500 14.500H12M6.500 9H9.500V11.500H6.500Z'],
  palette: ['#f6e7b9', 'M12 3C6.500 3 2.500 7 2.500 12C2.500 17 6.500 21 11.500 21C13.500 21 13.500 19 13 18C12.300 16.500 13.200 15 15 15H18C20 15 21.500 13.500 21.500 11.500C21.500 6.500 17 3 12 3Z', 'M12 3C6.500 3 2.500 7 2.500 12C2.500 17 6.500 21 11.500 21C13.500 21 13.500 19 13 18C12.300 16.500 13.200 15 15 15H18C20 15 21.500 13.500 21.500 11.500C21.500 6.500 17 3 12 3ZM7 11.500H7.100M10 7.500H10.100M14.500 7.500H14.600M17.500 11H17.600'],
  crown: ['#f3c64d', 'M3 7L8 11.500L12 5L16 11.500L21 7L19 19H5Z', 'M3 7L8 11.500L12 5L16 11.500L21 7L19 19H5Z'],
  sparkle: ['#f3c64d', 'M10 3C10.700 8 12 9.500 17 10.500C12 11.500 10.700 13 10 18C9.300 13 8 11.500 3 10.500C8 9.500 9.300 8 10 3ZM18.500 14C18.800 16.500 19.500 17.200 22 17.700C19.500 18.200 18.800 19 18.500 21.500C18.200 19 17.500 18.200 15 17.700C17.500 17.200 18.200 16.500 18.500 14Z', 'M10 3C10.700 8 12 9.500 17 10.500C12 11.500 10.700 13 10 18C9.300 13 8 11.500 3 10.500C8 9.500 9.300 8 10 3Z', 1.4],
  house: ['#f6e7b9', 'M4 11L12 4L20 11V20.500H4Z', 'M2.500 12L12 3.500L21.500 12M5 10.500V20.500H19V10.500M10 20.500V14.500H14V20.500'],
};
const ICON_PATHS = {}, ICON_CACHE = new Map();
function drawIconRaw(g, name, c) {
  const d = ICONS[name]; if (!d) return;
  const p = ICON_PATHS[name] || (ICON_PATHS[name] = [d[1] ? new Path2D(d[1]) : null, d[2] ? new Path2D(d[2]) : null]);
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (p[0] && d[0]) { g.fillStyle = d[0] === '#5a3527' && c ? c : d[0]; g.fill(p[0], 'evenodd'); }
  if (p[1]) { g.strokeStyle = c || C.ink; g.lineWidth = d[3] || 1.9; g.stroke(p[1]); }
}
function icon(name, cx, cy, size, c = null) { // cx is already mirrored by whoever draws the row (see iconAt)
  const key = name + '|' + Math.round(size) + '|' + c + '|' + PX;
  let cv = ICON_CACHE.get(key);
  if (!cv) {
    if (ICON_CACHE.size > 160) ICON_CACHE.clear();
    cv = document.createElement('canvas'); const n = Math.max(2, Math.ceil(size * PX * 1.1)); cv.width = cv.height = n;
    const g = cv.getContext('2d'), k = n / 26.4; g.scale(k, k); g.translate(1.2, 1.2); drawIconRaw(g, name, c); ICON_CACHE.set(key, cv);
  }
  ctx.drawImage(cv, cx - size * 0.55, cy - size * 0.55, size * 1.1, size * 1.1);
}
const iconAt = (name, cx, cy, size, c = null) => icon(name, mx(cx), cy, size, c);

// ---- Cards, pages, buttons -----------------------------------------------------------------
const still = () => !!S.reduce;                          // reduced motion: no shakes, no pulsing, no pop-in
const wave = (speed, amt, ph = 0) => (still() ? 0 : Math.sin(T.t * speed + ph) * amt);
const easeOutBack = p => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2);
let CARD = 0, CARD_Y = 0;                               // inside a card, content is written for 720x1280 and shifted to the middle
function cardIn(alpha = 1) {
  if (CARD) return;
  CARD = 1; CARD_Y = Math.round((H - BASE_H) / 2);
  const age = still() ? 1 : Math.min(1, Math.max(0, clock.now() - shownAt) / 0.26), k = 0.9 + 0.1 * easeOutBack(age);
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-W / 2, -H / 2 + CARD_Y);
  ctx.globalAlpha = Math.min(1, 0.3 + age * 1.4);
  MIR = isRtl();
}
function cardOut() { if (CARD) { CARD = 0; CARD_Y = 0; ctx.restore(); } MIR = false; }
// darkens the scene behind and opens a card
function dim(a = 0.7) { ctx.fillStyle = `rgba(74,52,40,${Math.min(0.62, a * 0.68)})`; ctx.fillRect(0, 0, W, H); cardIn(); }
function shade(hex, k) { // a darker or lighter version of a colour
  const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
const SHADES = {};
// a chunky button with a lip that presses down. opt: {icon, size, fg, sub, repeat, up, disabled}
function bigButton(id, label, x, y, w, h, fill, fn, opt = {}) {
  const on = press && press.id === id && (press.held || press.life > 0), dy = on ? 5 : 0, lip = 7;
  const dark = SHADES[fill] || (SHADES[fill] = shade(fill, 0.78));
  const light = opt.fg ? false : fill !== C.cream && fill !== C.paper;
  panel(x, y + lip - 1, w, h - lip + 1, 26, dark, C.ink, 3.5, !on);
  panel(x, y + dy, w, h - lip, 26, fill, C.ink, 3.5, false);
  const cy = y + dy + (h - lip) / 2, size = opt.size || 34, fg = opt.fg || (light ? C.paper : C.ink), ol = light ? C.ink : null;
  if (opt.icon) {
    const is = Math.min(h * 0.5, 44), tw = Math.min(w - is - 48, textWidth(label, fitSize(label, size, w - is - 48, 'bold'))), sx = x + (w - tw - is - 12) / 2;
    iconAt(opt.icon, sx + is / 2, cy, is); fitText(label, sx + is + 12, cy, size, w - is - 48, fg, 'left', 'bold', ol);
  } else fitText(label, x + w / 2, opt.sub ? cy - 13 : cy, size, w - 34, fg, 'center', 'bold', ol);
  if (opt.sub) fitText(opt.sub, x + w / 2, cy + 22, 20, w - 34, fg, 'center', 'normal');
  button(id, x, y, w, h, fn, opt);
}
function roundButton(id, name, cx, cy, r, fn, fill = C.paper, c = null) {
  const on = press && press.id === id && (press.held || press.life > 0);
  panel(cx - r, cy - r + (on ? 4 : 0), r * 2, r * 2, r, fill, C.ink, 3.5, !on);
  iconAt(name, cx, cy + (on ? 4 : 0), r * 1.15, c);
  const t = Math.max(r, 42); button(id, cx - t, cy - t, t * 2, t * 2, fn);
}
// a full page (Style, Events, Settings, Album) between the notch and the tab bar
const TAB_H = 100;
const pageTop = () => SAFE.t + 12, pageBottom = () => H - TAB_H - SAFE.b - 10;
function pageBegin(title, iconName, back = null) {
  BTN = []; drawBackdrop(0.35); MIR = isRtl();
  const y = pageTop(), h = pageBottom() - y;
  panel(14, y, W - 28, h, 32, C.paper, C.ink, 4);
  if (back) roundButton('page-back', isRtl() ? 'next' : 'prev', 66, y + 52, 30, back, C.cream);
  else iconAt(iconName, 66, y + 52, 50);
  fitText(title, 112, y + 54, 42, 330, C.pinkDark, 'left', 'bold');
  return y + 104;
}
function seedChip(xr, cy) { // the seed balance, right-aligned at xr
  const s = fmt(S.seeds || 0), w = 74 + s.length * 17;
  panel(xr - w, cy - 27, w, 54, 27, '#eef6e3', C.greenDark, 3, false);
  iconAt('seed', xr - w + 32, cy, 34); text(s, xr - 20, cy + 1, 28, C.ink, 'right');
}
function chip(s, x, y, w, h, fill, stroke, c, size = 20) { panel(x, y, w, h, h / 2, fill, stroke, 2.5, false); fitText(s, x + w / 2, y + h / 2, size, w - 20, c); }
// the world behind pages and runs: the background picture cropped to cover any screen shape
function drawCover(k, a = 0) {
  const im = IMG[k];
  if (ready(im)) { const s = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s; ctx.drawImage(im, (W - w) / 2, (H - h) / 2, w, h); }
  else clear('#cfe0b1');
  if (a) { ctx.fillStyle = `rgba(243,233,210,${a})`; ctx.fillRect(0, 0, W, H); }
}
const drawBackdrop = a => noMirror(() => drawCover(bgKey(), a));

// ---- Tab bar -------------------------------------------------------------------------------
// Screens open one at a time so the first minutes stay simple
const OPEN = {
  shop: () => S.runs >= 1 || S.loop > 1,
  events: () => S.runs >= 2 || S.loop > 1,
  style: () => S.loop > 1 || (S.totalSeeds || 0) >= 15 || charmUnlockedCount() > 0,
  modes: () => S.loop > 1,
};
function goTab(id) {
  const why = id === 'events' && !OPEN.events() ? L('Opens after your second run') : id === 'wardrobe' && !OPEN.style() ? L('Collect a few seeds first') : '';
  if (why) { sfx.no(); T.toast = { s: why, life: 1.8 }; return; }
  if (id === 'wardrobe') { WSHOP.preview = null; WSHOP.msg = ''; }
  sfx.tap(); buzz('light');
  if (scene === 'play' && id !== 'play') { save(); PORTAL.gameplayStop(); }
  if (id === 'play' && !TEL.sessionStarted) return enterOrchard();
  scene = id; if (id === 'play') PORTAL.gameplayStart();
}
function drawTabBar(active) {
  const h = TAB_H + SAFE.b, y = H - h;
  MIR = isRtl();
  ctx.fillStyle = C.paper; ctx.fillRect(0, y, W, h); ctx.fillStyle = C.ink; ctx.fillRect(0, y, W, 4);
  const tabs = [['play', 'tree', L('Orchard'), true, false], ['wardrobe', 'hanger', L('Style'), OPEN.style(), canAffordAnyCosmetic()],
    ['events', 'calendar', L('Events'), OPEN.events(), readyMissionsCount() > 0], ['settings', 'gear', L('Settings'), true, false]];
  const w = W / tabs.length;
  tabs.forEach(([id, ic, name, ok, dot], i) => {
    const cx = w * (i + 0.5), on = id === active;
    if (on) panel(cx - 62, y + 12, 124, 82, 24, '#eaf2dd', null, 0, false);
    ctx.save(); if (!ok) ctx.globalAlpha = 0.4;
    iconAt(ok ? ic : 'lock', cx, y + 42, on ? 48 : 42); fitText(name, cx, y + 80, 21, w - 24, on ? C.ink : C.soft, 'center', on ? 'bold' : 'normal'); ctx.restore();
    if (dot && ok) { ctx.fillStyle = C.red; ctx.strokeStyle = C.paper; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx(cx + 28), y + 24, 9 + wave(6, 1), 0, 7); ctx.fill(); ctx.stroke(); }
    button('tab-' + id, w * i, y, w, h, () => { if (id !== active) goTab(id); });
  });
  MIR = false;
}
function drawToast(y) {
  if (!T.toast) return;
  ctx.save(); ctx.globalAlpha = Math.min(1, T.toast.life / 0.3); MIR = false;
  const w = Math.min(W - 80, textWidth(T.toast.s, 26) + 64); panel((W - w) / 2, y, w, 66, 33, C.ink, C.ink, 0, false); fitText(T.toast.s, W / 2, y + 34, 26, w - 44, C.paper); ctx.restore();
}
