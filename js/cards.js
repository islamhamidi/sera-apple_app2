'use strict';
// ---- Cards ------------------------------------------------------------------------------
function dim(a = 0.7) { ctx.fillStyle = `rgba(243,233,210,${a})`; ctx.fillRect(0, 0, W, H); }
function bigButton(id, label, x, y, w, h, fill, fn) {
  panel(x, y, w, h, 26, fill); fitText(label, x + w / 2, y + h / 2, 34, w - 28, C.paper, 'center', 'bold', C.ink); button(id, x, y, w, h, fn);
}
// Shared circular black-bordered icon button (restart, back arrow, and mute toggle)
function drawNavIcon(type, cx, cy, r = 24) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.beginPath(); ctx.arc(cx + 2, cy + 3, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.paper;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#111111'; ctx.stroke();
  ctx.strokeStyle = '#111111'; ctx.fillStyle = '#111111';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (type === 'restart') {
    const ar = r * 0.48;
    ctx.lineWidth = Math.max(3, r * 0.14);
    ctx.beginPath(); ctx.arc(cx, cy, ar, -Math.PI * 0.72, Math.PI * 0.85, false); ctx.stroke();
    const ang = -Math.PI * 0.72, tx = cx + Math.cos(ang) * ar, ty = cy + Math.sin(ang) * ar;
    const ah = r * 0.28;
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(ang - Math.PI * 0.55);
    ctx.beginPath(); ctx.moveTo(0, -ah * 0.65); ctx.lineTo(ah * 0.7, ah * 0.55); ctx.lineTo(-ah * 0.7, ah * 0.55); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (type === 'sound-on' || type === 'sound-off') {
    const s = r * 0.44;
    ctx.beginPath();
    ctx.moveTo(cx - s * 0.85, cy - s * 0.35); ctx.lineTo(cx - s * 0.35, cy - s * 0.35);
    ctx.lineTo(cx + s * 0.12, cy - s * 0.85); ctx.lineTo(cx + s * 0.12, cy + s * 0.85);
    ctx.lineTo(cx - s * 0.35, cy + s * 0.35); ctx.lineTo(cx - s * 0.85, cy + s * 0.35); ctx.closePath(); ctx.fill();
    ctx.lineWidth = Math.max(2.6, r * 0.12);
    if (type === 'sound-on') {
      ctx.beginPath(); ctx.arc(cx + s * 0.2, cy, s * 0.42, -0.7, 0.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + s * 0.2, cy, s * 0.75, -0.75, 0.75); ctx.stroke();
    } else {
      ctx.strokeStyle = C.redDark;
      ctx.beginPath();
      ctx.moveTo(cx + s * 0.32, cy - s * 0.42); ctx.lineTo(cx + s * 0.92, cy + s * 0.42);
      ctx.moveTo(cx + s * 0.92, cy - s * 0.42); ctx.lineTo(cx + s * 0.32, cy + s * 0.42);
      ctx.stroke();
    }
  } else {
    const s = r * 0.44;
    ctx.lineWidth = Math.max(3.2, r * 0.15);
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.9, cy); ctx.lineTo(cx - s * 0.85, cy);
    ctx.moveTo(cx - s * 0.15, cy - s * 0.78); ctx.lineTo(cx - s * 0.92, cy); ctx.lineTo(cx - s * 0.15, cy + s * 0.78);
    ctx.stroke();
  }
  ctx.restore();
}
function doFullReset() {
  track('game_reset', { from_loop: S.loop, total_runs: S.runs });
  if (!CHECKED) {
    try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(LEGACY_SAVE_KEY); } catch (e) {}
  }
  const keepMuted = muted, keepClub = !!S.club, keepUid = S.uid, keepFirst = S.firstSeen, keepSrc = S.src, keepLang = S.lang;
  S = freshSave(); S.muted = keepMuted; S.club = keepClub; S.uid = keepUid; S.firstSeen = keepFirst; S.src = keepSrc; S.lang = keepLang;
  knownSaveRev = 0;
  resetOrchardFx(); R = null;
  sfx.checkup(); buzz(40); events.push({ type: 'fullReset' });
  scene = 'title';
}
function drawConfirmReset() {
  BTN = []; drawTitle(); BTN = []; dim(0.78);
  panel(66, 390, W - 132, 470, 34, C.paper, '#111111', 4);
  drawNavIcon('restart', W / 2, 466, 34);
  fitText('Restart from the beginning?', W / 2, 548, 36, W - 180, C.redDark, 'center', 'bold', C.ink);
  text('This resets your loop, apples, vitamins,', W / 2, 608, 24, C.soft, 'center', 'normal');
  text('upgrades, and saved progress to Loop 1.', W / 2, 642, 24, C.soft, 'center', 'normal');
  bigButton('reset-yes', 'Yes, restart', 100, 710, 250, 98, C.red, doFullReset);
  panel(370, 710, 250, 98, 26, C.cream); text('Cancel', 495, 759, 32, C.ink);
  button('reset-no', 370, 710, 250, 98, () => { sfx.tap(); scene = 'title'; });
}
function drawTitle() {
  BTN = [];
  pic(bgKey(), 0, 0, W, H);
  if (inGarden()) drawGardenBooth(0);
  else pic('tree', 192, 330, 336, 378);
  picC('snacklet', 200, 690, 170, 170, Math.sin(T.t * 2) * 0.05);
  picC('carus-basket', 540, 680, 190, 190, Math.sin(T.t * 2 + 1) * 0.05);
  panel(50, 120, W - 100, 170, 34, C.paper);
  text(TITLE, W / 2, 190, 70, C.green, 'center', 'bold', C.ink);
  fitText(isClub() ? t('clubTagline') : t('tagline'), W / 2, 252, 24, W - 140, C.pinkDark);
  const hasProgress = S.totalApples > 0 || S.loop > 1 || S.vitamins > 0;
  const blink = 0.75 + Math.sin(T.t * 5) * 0.25;
  ctx.save(); ctx.globalAlpha = blink; fitText(t('tapToStart'), hasProgress ? W / 2 - 38 : W / 2, 900, 54, hasProgress ? 372 : W - 80, C.pink, 'center', 'bold', C.ink); ctx.restore();
  if (hasProgress) fitText(`${t('welcomeBack')}${S.name && S.name !== 'Player' ? ', ' + S.name : ''}!  ${isEndlessLoop() ? `Endless ∞ · Loop ${S.loop}` : `Loop ${S.loop} / ${maxLoops()}`}`, W / 2, 970, 26, W - 80, C.ink, 'center', 'bold', C.paper);
  else if (T.clubMsg > 0) fitText('MediqClub Edition unlocked!', W / 2, 970, 28, W - 80, C.pinkDark, 'center', 'bold', C.paper);
  fitText(t('controlsHint'), W / 2, 1246, 20, W - 60, C.ink, 'center', 'normal', C.paper);
  button('start', 0, 0, W, H, startGame);
  // Top bar: Language, Save, Wardrobe Style (with Seed balance), Endless, Daily, Mute (clean non-overlapping spacing!)
  panel(20, 30, 74, 52, 18, C.paper, '#111111', 3);
  fitText(LANG_LABEL[curLang()], 57, 56, 19, 60, C.ink);
  button('title-lang', 20, 30, 74, 52, cycleLang);
  panel(102, 30, 82, 52, 18, C.cream, '#111111', 3);
  fitText(t('saveBackup'), 143, 56, 18, 68, C.ink);
  button('title-save', 102, 30, 82, 52, () => { T.saveMsg = ''; sfx.tap(); scene = 'saveModal'; });
  const canStyleT = canAffordAnyCosmetic();
  panel(192, 30, 146, 52, 18, canStyleT ? '#fff4d6' : '#eef6e3', canStyleT ? C.goldDark : C.greenDark, 3);
  fitText((S.seeds || 0) > 0 ? `👗 ${S.seeds}🌱` : '👗 ' + t('styleShop'), 265, 56, 19, 130, canStyleT ? C.goldDark : C.greenDark);
  if (canStyleT) { ctx.fillStyle = C.pinkDark; ctx.strokeStyle = C.paper; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(332, 36, 7.5 + Math.sin(T.t * 8) * 1.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  button('title-wardrobe', 192, 30, 146, 52, () => { WSHOP.preview = null; WSHOP.msg = ''; sfx.tap(); scene = 'wardrobe'; });
  panel(346, 30, 132, 52, 18, '#fde9f2', C.pinkDark, 3);
  fitText('♾️ ' + t('endlessRun'), 412, 56, 18, 116, C.pinkDark);
  button('title-endless', 346, 30, 132, 52, () => { sfx.tap(); startEndlessRun(); });
  panel(486, 30, 130, 52, 18, '#fff4d6', C.goldDark, 3);
  fitText('📅 ' + t('dailyRun'), 551, 56, 18, 114, C.ink);
  button('title-daily', 486, 30, 130, 52, () => { sfx.tap(); startDailyRun(); });
  drawNavIcon(muted ? 'sound-off' : 'sound-on', W - 52, 56, 26);
  button('title-mute', W - 88, 20, 72, 72, () => { toggleMute(); if (!muted) sfx.tap(); });
  // iOS Safari ITP iframe storage notice (only when localStorage is blocked!)
  if (storageBlocked && !storageBannerDismissed) {
    panel(40, 298, W - 80, 56, 18, '#fff4d6', C.goldDark, 3);
    fitText(isPortalMode() ? 'Private browsing: saves are temporary' : 'Saves blocked in iframe · Tap to open standalone', W / 2, 326, 18, W - 110, C.ink);
    button('storage-open', 40, 298, W - 80, 56, () => { if (!isPortalMode()) window.open(STANDALONE_URL, '_blank', 'noopener'); else storageBannerDismissed = true; }, { up: !isPortalMode() });
  }
  // Circular black-bordered restart icon on the side of "Tap to start" (shown once player has progress)
  if (hasProgress) {
    drawNavIcon('restart', 558, 900, 26);
    button('title-reset', 522, 864, 72, 72, () => { sfx.tap(); scene = 'confirmReset'; });
  }
  // Code box (hidden in strict portal_mode; mediqclub activates dedicated MediqClub QR token build)
  if (!isPortalMode()) {
    panel(210, 1160, W - 420, 52, 20, isClub() ? '#fde9f2' : C.cream, isClub() ? C.pinkDark : C.ink, 2.5, false);
    text(isClub() ? `MediqClub · ${S.name || 'Set Name'}` : t('haveCode'), W / 2, 1186, 21, isClub() ? C.pinkDark : C.ink);
    button('club', 210, 1160, W - 420, 52, () => openKeyboard(isClub() ? 'name' : 'code'));
  }
  // thanks to the artist: clickable Instagram credit on web/itch, static credit in strict portal_mode
  panel(130, 1048, W - 260, 92, 28, C.paper, C.pink, 4);
  text('Sera & Carus original concept art by', W / 2, 1076, 20, C.soft, 'center', 'normal');
  text('@rine._.ishere  ♥', W / 2, 1112, 30, C.pinkDark, 'center', 'bold');
  if (!isPortalMode()) button('artist', 130, 1048, W - 260, 92, () => window.open('https://www.instagram.com/rine._.ishere/', '_blank', 'noopener'), { up: true });
}
function shareCurrentRun() {
  const txt = buildRunShareText();
  if (txt) {
    copyText(txt);
    T.shareToast = 2.0;
    sfx.buy();
    track('run_shared', { is_daily: !!(R && R.isDaily), apples: R ? R.apples : 0, tier: (R && R.tier) || 'none' });
  }
}
function drawHarvest() {
  BTN = []; drawRun(); BTN = []; dim(0.8);
  panel(54, 195, W - 108, 865, 34, C.paper);
  const anim = T.harvestAnim === undefined ? 1.2 : T.harvestAnim;
  // Tapping the card skips the 1.2s Balatro cascade straight to the total!
  if (anim < 1.2) button('skip-cascade', 54, 195, W - 108, 635, () => { T.harvestAnim = 1.2; T.harvestStep = 3; sfx.cascade(3); });
  text(R.isDaily ? `Daily Orchard · ${R.dailySeedKey}` : R.isEndless ? `♾️ Endless Mode · Wave ${R.wave || 1} (${endlessWorldName(R.wave)})` : (R.cause ? `Sera bumped ${R.cause}` : 'Sera is full!'), W / 2, 250, 26, R.cellHit ? C.redDark : C.soft);
  fitText(R.newBest ? t('newBest') : t('harvest'), W / 2, 314, 58, W - 150, R.newBest ? C.goldDark : C.pink, 'center', 'bold', C.ink);
  picC('basket', W / 2, 434, 175, 175, Math.sin(T.t * 3) * 0.05);
  // Theatrical 1.2s Balatro multiplier cascade (Base -> x Combo -> x Special -> TOTAL!)
  const baseVal = Math.max(0, R.baseHarvest || R.harvest);
  const maxCombo = R.apples > 0 ? comboMult(R.apples) : 1;
  const specParts = [];
  if (R.golden) specParts.push(`Golden x${tune.golden_run_mult}`);
  if (R.charges > 0) specParts.push(`United x${fmtX(Math.pow(unitedRunMult(), R.charges))}`);
  if (R.lifeBonus > 0) specParts.push(`+${pct(R.lifeBonus)}% Life`);
  if (R.partialJackpot > 0) specParts.push(`Partial 3x3 +${fmt(R.partialJackpot)}`);
  const py = 548;
  panel(94, py, W - 188, 62, 18, '#faf4e6', C.ink, 2.5, false);
  const s1 = anim >= 0.05, s2 = anim >= 0.35, s3 = anim >= 0.70;
  const partsTxt = R.isDaily && R.harvest === 0
    ? (S.dailyPlayed === R.dailySeedKey ? 'Daily bonus claimed · High-score run!' : 'Eat 1+ apple for today\'s Daily Bonus!')
    : R.isEndless && R.harvest === 0
      ? `Wave ${R.wave || 1} reached · Beat ${S.endlessBest || 5} snacks for a New Best bonus!`
      : [
      s1 ? `Base +${fmt(baseVal)}` : '',
      s2 && R.apples > 0 ? `× Combo x${fmtX(maxCombo)}` : '',
      s3 && specParts.length ? `× ${specParts[0]}` : '',
    ].filter(Boolean).join('  ');
  fitLiveText(partsTxt || 'Calculating...', W / 2, py + 31, 20, W - 216, (R.isDaily || R.isEndless) && R.harvest === 0 ? C.soft : s3 && specParts.length ? C.goldDark : s2 ? C.pinkDark : C.ink);
  // Animated Total Harvest pop
  const totProg = Math.min(1, anim / 1.05);
  const shownTotal = totProg >= 1 ? R.harvest : Math.floor(R.harvest * (1 - Math.pow(1 - totProg, 3)));
  const popScale = anim >= 1.0 && anim < 1.2 ? 1 + Math.sin(((anim - 1.0) / 0.2) * Math.PI) * 0.14 : 1;
  ctx.save(); ctx.translate(W / 2, 666); ctx.scale(popScale, popScale);
  fitLiveText(R.isDaily && R.harvest === 0 ? `${R.apples} apples` : R.isEndless && R.harvest === 0 ? `${R.apples} snacks` : '+' + fmt(shownTotal), 0, 0, 68, W - 180, C.green, 'center', 'bold', C.ink);
  ctx.restore();
  const bestShow = R.isDaily ? ((S.dailyBest && S.dailyBest[R.dailySeedKey]) || R.apples) : R.isEndless ? (S.endlessBest || R.apples) : S.bestRun;
  fitText(`${R.apples} ${R.isDaily ? 'apples' : R.isEndless ? 'snacks' : snackWord(R.apples)} · ${R.bites} bites${R.isEndless ? ` · Wave ${R.wave || 1}` : ''}${R.twistsCleared ? ` · ${R.twistsCleared} QTE` : ''}${R.clears ? ` · ${R.clears} cleared` : ''} · best ${bestShow}`, W / 2, 730, 22, W - 150, C.soft, 'center', 'normal');
  const nextItem = nextUnownedCosmetic();
  const canNext = !!(nextItem && (S.seeds || 0) >= nextItem.cost);
  const extras = [
    R.seedsEarned > 0 ? `+${R.seedsEarned} 🌱 Seeds (Total ${S.seeds || 0})` : (nextItem ? (canNext ? `✨ Ready to unlock: ${nextItem.name}!` : `🌱 ${S.seeds || 0}/${nextItem.cost} to ${nextItem.name}`) : ''),
    R.partialJackpot > 0 ? `Partial 3x3 +${fmt(R.partialJackpot)}` : '',
    R.lifeBonus > 0 ? `+${pct(R.lifeBonus)}% unused life` : '',
    R.rebatePct > 0 ? `+${R.rebatePct}% next appetite` : '',
    R.cellHit && inGarden() && !R.goldenImmunity ? 'Cell Fatigue: tap booth 8x!' : '',
  ].filter(Boolean).slice(0, 2).join(' · ');
  if (extras) fitText(extras, W / 2, 768, 20, W - 150, R.cellHit ? C.redDark : (R.seedsEarned > 0 || canNext) ? C.goldDark : C.pinkDark, 'center', 'bold');
  // Instant "Run Again!" (when appetite refilled, Daily, or Endless) + "Collect" + "Wardrobe / Share"
  const canAgain = R.isDaily || R.isEndless || S.appetite >= appetiteNeed();
  if (canAgain) {
    bigButton('run-again', R.isDaily ? 'Retry Daily' : R.isEndless ? 'Retry Endless' : t('runAgain'), 94, 814, 264, 92, C.gold, () => {
      if (R.isDaily) startDailyRun();
      else if (R.isEndless) startEndlessRun();
      else { collectHarvest(); startRun(); }
    });
    bigButton('collect', (R.isDaily || R.isEndless) ? 'Orchard' : t('collect'), 372, 814, 254, 92, C.green, () => {
      if (R.isDaily || R.isEndless) { if (!TEL.sessionStarted) enterOrchard(); else { scene = 'play'; PORTAL.gameplayStart(); } } else collectHarvest();
    });
  } else {
    bigButton('collect', t('collect'), 130, 814, W - 260, 92, C.green, collectHarvest);
  }
  if (canAffordAnyCosmetic()) {
    panel(94, 926, 264, 74, 22, '#fff4d6', C.goldDark, 3);
    fitText(`👗 New Style! (${S.seeds}🌱)`, 226, 963, 22, 240, C.goldDark);
    button('harvest-wardrobe', 94, 926, 264, 74, () => {
      if (!R.isDaily && !R.isEndless) collectHarvest();
      WSHOP.preview = null; WSHOP.msg = ''; sfx.tap(); scene = 'wardrobe';
    });
    panel(372, 926, 254, 74, 22, T.shareToast > 0 ? '#eef6e3' : C.cream, C.ink, 3);
    fitText(T.shareToast > 0 ? '✓ ' + t('copied') : '📤 ' + t('shareRun'), 499, 963, 24, 230, T.shareToast > 0 ? C.greenDark : C.ink);
    button('share-run', 372, 926, 254, 74, shareCurrentRun);
  } else {
    panel(170, 926, W - 340, 74, 22, T.shareToast > 0 ? '#eef6e3' : C.cream, C.ink, 3);
    fitText(T.shareToast > 0 ? '✓ ' + t('copied') : '📤 ' + t('shareRun'), W / 2, 963, 25, W - 370, T.shareToast > 0 ? C.greenDark : C.ink);
    button('share-run', 170, 926, W - 340, 74, shareCurrentRun);
  }
}
// ---- Sera's Wardrobe & Identity Boutique (Skins, Hats, Trails, Orchard Decor + Golden Run Blessing!) ----
function drawWardrobe() {
  BTN = [];
  if (TEL.sessionStarted) drawOrchard(); else drawTitle();
  BTN = []; dim(0.84);
  panel(26, 62, W - 52, 1156, 34, C.paper, C.ink, 4);
  // Header: Title + Seed Balance + Collection Charm Pill
  fitText("👗 Sera's Wardrobe", 230, 114, 36, 340, C.pinkDark, 'center', 'bold', C.ink);
  panel(418, 86, 134, 52, 18, '#fff4d6', C.goldDark, 3, false);
  fitLiveText(`🌱 ${S.seeds || 0}`, 485, 112, 24, 120, C.goldDark);
  const ownedN = charmUnlockedCount(), totalN = charmTotalCount();
  panel(560, 86, 118, 52, 18, '#eef6e3', C.greenDark, 2.5, false);
  fitLiveText(`+${ownedN * 2}%`, 619, 104, 19, 106, C.greenDark);
  fitLiveText(`${ownedN}/${totalN} Charm`, 619, 125, 13, 106, C.soft);
  // Live Animated Sera Preview Stage (Try-On any Skin + Hat + Trail live!)
  const pvX = 52, pvY = 152, pvW = W - 104, pvH = 192;
  panel(pvX, pvY, pvW, pvH, 24, '#e6efd2', C.ink, 3, false);
  ctx.save(); roundRect(pvX + 3, pvY + 3, pvW - 6, pvH - 6, 21); ctx.clip();
  // Mini subtle checkerboard floor inside preview
  for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 12; gx++) {
    if ((gx + gy) % 2) { ctx.fillStyle = '#f8f2de'; ctx.fillRect(pvX + gx * 54, pvY + gy * 54, 54, 54); }
  }
  const pvSkin = (WSHOP.preview && WSHOP.preview.cat === 'skin') ? WSHOP.preview.id : S.equip.skin;
  const pvHat = (WSHOP.preview && WSHOP.preview.cat === 'hat') ? WSHOP.preview.id : S.equip.hat;
  const pvTrail = (WSHOP.preview && WSHOP.preview.cat === 'trail') ? WSHOP.preview.id : S.equip.trail;
  // Animated gliding wave spine across the preview stage!
  const prevPts = [];
  for (let i = 0; i < 6; i++) {
    prevPts.push([W / 2 + 125 - i * 48, pvY + 104 + Math.sin(T.t * 3.4 - i * 0.65) * 14]);
  }
  if (WSHOP.trail.length) drawTrailMotes(WSHOP.trail);
  drawSera({ pts: prevPts, jumps: new Set() }, Math.sin(T.t * 3.4) * 0.14, WSHOP.happyT > 0.7 ? 0.12 : 0, { skin: pvSkin, hat: pvHat, happyT: WSHOP.happyT });
  if (WSHOP.burst.length) drawShards(WSHOP.burst);
  ctx.restore();
  // Preview caption tag
  const pvTag = WSHOP.msgT > 0 ? WSHOP.msg
    : WSHOP.preview ? `Try-On: ${WSHOP.preview.name} · ${WSHOP.preview.cost} 🌱 (+2% Charm!)`
    : `Wearing: ${getSkinDef().name}${S.equip.hat !== 'none' ? ' · ' + getHatDef().name : ''}${S.equip.trail !== 'none' ? ' · ' + getTrailDef().name : ''}`;
  panel(pvX + 14, pvY + 10, pvW - 28, 32, 12, 'rgba(255,250,240,0.92)', WSHOP.msgT > 0 ? C.goldDark : C.ink, 2, false);
  fitLiveText(pvTag, W / 2, pvY + 26, 16, pvW - 48, WSHOP.msgT > 0 ? C.goldDark : C.ink);
  // 4 Category Tabs (with per-tab afford notification dots!)
  const wTabs = [['skin', '🎨 Skins'], ['hat', '👑 Hats'], ['trail', '✨ Trails'], ['decor', '🏡 Decor']];
  const tabW = Math.floor((W - 104 - 24) / 4);
  wTabs.forEach(([id, lbl], i) => {
    const tx = 52 + i * (tabW + 8), ty = 358, on = WSHOP.tab === id;
    const hasAfford = COSMETICS[id].some(it => it.cost > 0 && !isOwnedCosmetic(id, it.id) && (S.seeds || 0) >= it.cost);
    panel(tx, ty, tabW, 48, 16, on ? C.green : C.cream, C.ink, on ? 3.5 : 2.5);
    fitText(lbl, tx + tabW / 2, ty + 24, 20, tabW - 14, on ? C.paper : C.ink, 'center', 'bold', on ? C.ink : null);
    if (hasAfford) { ctx.fillStyle = C.gold; ctx.strokeStyle = C.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(tx + tabW - 10, ty + 10, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    button('wtab-' + id, tx, ty, tabW, 48, () => { WSHOP.tab = id; WSHOP.preview = null; sfx.tap(); });
  });
  // 2-Column Cosmetic Item Grid (fits all 6-7 items cleanly with zero scroll!)
  const items = COSMETICS[WSHOP.tab] || COSMETICS.skin;
  const cardW = 300, cardH = 114, gapX = 16, gapY = 12, gx0 = 52, gy0 = 420;
  items.forEach((it, idx) => {
    const col = idx % 2, row = Math.floor(idx / 2);
    const cx = gx0 + col * (cardW + gapX), cy = gy0 + row * (cardH + gapY);
    const owned = isOwnedCosmetic(WSHOP.tab, it.id);
    const equipped = WSHOP.tab === 'decor' ? !!(S.decor && S.decor[it.id]) : (S.equip[WSHOP.tab] === it.id);
    const isPv = WSHOP.preview && WSHOP.preview.cat === WSHOP.tab && WSHOP.preview.id === it.id;
    const afford = !owned && (S.seeds || 0) >= it.cost;
    const fill = equipped ? '#eef6e3' : isPv ? '#fde9f2' : afford ? '#fff9e6' : C.cream;
    const bCol = equipped ? C.greenDark : isPv ? C.pinkDark : afford ? C.goldDark : C.ink;
    panel(cx, cy, cardW, cardH, 20, fill, bCol, equipped || isPv || afford ? 3.5 : 2.5);
    // Left Icon / Color Swatch
    if (WSHOP.tab === 'skin') {
      ctx.save();
      if (it.rainbow) {
        const grd = ctx.createLinearGradient(cx + 16, cy + 32, cx + 64, cy + 80);
        grd.addColorStop(0, '#f4a7c4'); grd.addColorStop(0.5, '#f8d078'); grd.addColorStop(1, '#8ec3ea');
        ctx.fillStyle = grd;
      } else ctx.fillStyle = `rgb(${it.head[0]},${it.head[1]},${it.head[2]})`;
      ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx + 42, cy + 57, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    } else {
      fitText(it.icon || '✨', cx + 42, cy + 58, 34, 52, C.ink);
    }
    fitText(it.name, cx + 78, cy + 34, 21, 146, C.ink, 'left');
    fitText(it.desc, cx + 78, cy + 64, 14.5, 208, C.soft, 'left', 'normal');
    // Status / Price Pill bottom-right
    const pillTxt = owned ? (WSHOP.tab === 'decor' ? (equipped ? '✓ ON' : 'OFF') : (equipped ? '✓ Equipped' : 'Equip')) : `🌱 ${it.cost}`;
    const pillFill = owned ? (equipped ? C.green : C.paper) : (afford ? C.gold : '#e5ded0');
    panel(cx + 178, cy + 74, 110, 30, 12, pillFill, C.ink, 2, false);
    fitText(pillTxt, cx + 233, cy + 89, 15, 98, owned && equipped ? C.paper : C.ink, 'center', 'bold', owned && equipped ? C.ink : null);
    button('witem-' + WSHOP.tab + '-' + it.id, cx, cy, cardW, cardH, () => {
      if (owned) { buyOrEquipCosmetic(WSHOP.tab, it.id); return; }
      if (isPv && afford) { buyOrEquipCosmetic(WSHOP.tab, it.id); return; }
      WSHOP.preview = Object.assign({ cat: WSHOP.tab }, it);
      WSHOP.happyT = 0.45;
      sfx.tap();
    });
  });
  // Bottom Action Bar: Unlock Selected Try-On Item OR Spend 10 Seeds on Golden Run Blessing (infinite sink!)
  const ay = 934;
  if (WSHOP.preview && !isOwnedCosmetic(WSHOP.preview.cat, WSHOP.preview.id)) {
    const pv = WSHOP.preview, canBuy = (S.seeds || 0) >= pv.cost;
    bigButton('w-buy', canBuy ? `Unlock ${pv.name} · ${pv.cost} 🌱` : `Need ${pv.cost - (S.seeds || 0)} more 🌱 for ${pv.name}`, 52, ay, W - 104, 86, canBuy ? C.gold : '#cfc6b4', () => buyOrEquipCosmetic(pv.cat, pv.id));
  } else {
    const canBless = !S.freeGolden && (S.seeds || 0) >= GOLDEN_BLESSING_COST;
    const blessTxt = S.freeGolden ? '✨ Golden Run x5 Armed!' : `🌟 Buy Golden Run (x5) · ${GOLDEN_BLESSING_COST} 🌱`;
    panel(52, ay, W - 104, 86, 24, S.freeGolden ? '#eef6e3' : canBless ? '#fff4d6' : C.cream, S.freeGolden ? C.greenDark : canBless ? C.goldDark : C.ink, 3);
    fitText(blessTxt, W / 2, ay + 30, 24, W - 140, S.freeGolden ? C.greenDark : canBless ? C.goldDark : C.soft);
    fitText('Every cosmetic owned adds +2% permanent Charm · Tap any item to Try On!', W / 2, ay + 64, 16, W - 140, C.soft, 'center', 'normal');
    button('w-blessing', 52, ay, W - 104, 86, buyGoldenBlessing);
  }
  // Earn-Seeds Hint + Back button
  panel(170, 1040, W - 340, 74, 22, C.green, C.ink, 3);
  fitText('Done', W / 2, 1077, 30, W - 380, C.paper, 'center', 'bold', C.ink);
  button('w-close', 170, 1040, W - 340, 74, () => { WSHOP.preview = null; sfx.tap(); scene = TEL.sessionStarted ? 'play' : 'title'; });
  fitText('Earn 🌱 from Snacks, QTEs (+5), Missions (+6), Check-ups (+12) & Daily (+15)', W / 2, 1164, 16, W - 90, C.soft, 'center', 'normal');
}
function drawClaim() {
  BTN = []; drawRun(); BTN = []; dim(0.85);
  const TIERS = {
    silver: ['#8a9bb0', '#eef2f7', 'Silver Trophy', 'Apple Snacker', 'Permanent: +10% Run Harvest · Hot Streak x1.5'],
    gold: [C.goldDark, '#fff4d6', 'Gold Trophy', 'Doctor Chaser', 'Permanent: +15% Vitamins · Hot Streak x2'],
    diamond: ['#5f9fc9', '#e6f4fc', 'Diamond Trophy', 'Diamond Snacker', 'Permanent: +10% Combo · Diamond Snacklets · x3'],
  };
  const [col, light, tierName, title, perkText] = TIERS[R.tier];
  const club = isClub();
  panel(40, club ? 110 : 190, W - 80, club ? 1060 : 880, 34, light, col, 6);
  text(club ? 'MediqClub Token Earned!' : 'Trophy Unlocked!', W / 2, club ? 165 : 250, 34, C.ink);
  const rayY = club ? 345 : 430;
  ctx.save(); ctx.translate(W / 2, rayY); ctx.rotate(T.t * 0.4); ctx.fillStyle = col; ctx.globalAlpha = 0.18;
  for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-22, -180); ctx.lineTo(22, -180); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  picC('token-' + R.tier, W / 2, rayY, 285 + Math.sin(T.t * 3) * 6, 285 + Math.sin(T.t * 3) * 6);
  text(tierName, W / 2, club ? 515 : 610, 30, col, 'center', 'bold', C.ink);
  fitText(title, W / 2, club ? 568 : 668, 52, W - 140, C.paper, 'center', 'bold', C.ink);
  fitText(perkText, W / 2, club ? 616 : 728, 21, W - 120, col, 'center', 'bold');
  if (club) {
    drawQR(`${S.name || 'Player'} | ${R.apples} apples | MediqClub`, W / 2 - 130, 650, 260);
    text(S.name || 'Player', W / 2, 935, 26, C.ink);
    text('Show this screen to a MediqClub member', W / 2, 985, 24, C.ink);
    text('to claim your club token.', W / 2, 1020, 24, C.ink);
    bigButton('claim-ok', 'Continue', 170, 1060, W - 340, 86, C.green, () => { scene = 'harvest'; });
  } else {
    panel(100, 772, W - 200, 128, 22, C.paper, col, 3, false);
    text(`${R.apples} ${snackWord(R.apples)} in one run!`, W / 2, 814, 30, C.ink);
    fitText(`Loop ${S.loop} / ${maxLoops()} · Harvest +${fmt(R.harvest)}`, W / 2, 862, 23, W - 240, C.soft, 'center', 'normal');
    bigButton('claim-ok', 'Continue', 100, 940, 310, 92, C.green, () => { scene = 'harvest'; });
    panel(426, 940, 194, 92, 24, T.shareToast > 0 ? '#eef6e3' : C.cream, C.ink, 3);
    fitText(T.shareToast > 0 ? '✓ ' + t('copied') : '📤 ' + t('shareRun'), 523, 986, 25, 174, T.shareToast > 0 ? C.greenDark : C.ink);
    button('claim-share', 426, 940, 194, 92, shareCurrentRun);
  }
}
function drawCheckup() {
  BTN = []; drawOrchard(); BTN = []; dim(0.82);
  panel(36, 120, W - 72, 1040, 34, C.paper);
  text("Carus's check-up", W / 2, 180, 46, C.pink, 'center', 'bold', C.ink);
  if (ready(IMG.checkup)) { ctx.save(); roundRect(60, 225, W - 120, 350, 18); ctx.clip(); ctx.drawImage(IMG.checkup, 60, 225, W - 120, 350); ctx.restore(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; roundRect(60, 225, W - 120, 350, 18); ctx.stroke(); }
  const v = vitaminsNow(), m2 = 1 + (S.vitamins + v) * tune.vitamin_bonus;
  picC('vitamin', 150, 660, 100, 100, -0.3);
  fitText(`+${fmt(v)} vitamin${v === 1 ? '' : 's'}`, 220, 645, 44, W - 300, C.pinkDark, 'left', 'bold', C.ink);
  text(`Everything x${fmtX(mult())} -> x${fmtX(m2)}`, 220, 690, 26, C.ink, 'left');
  text(`Starts over: apples, upgrades, helpers (keeps ${pct(keepShare())}% of Bigger Bites)`, W / 2, 770, 22, C.soft, 'center', 'normal');
  const nxt = S.loop + 1, news = newIn(nxt), finalLoop = S.loop === maxLoops(), nextTrial = trialInfo(nxt);
  if (finalLoop) { text(`Finish Loop ${maxLoops()} / ${maxLoops()} & Unlock Endless ∞!`, W / 2, 855, 27, C.pinkDark); text('Claim your final vitamins and enter infinite Endless Loops!', W / 2, 895, 22, C.soft, 'center', 'normal'); }
  else if (nextTrial) { text(`Loop ${nxt}: ${nextTrial.name}`, W / 2, 850, 28, C.pinkDark); fitText(nextTrial.desc, W / 2, 895, 22, W - 120, C.ink, 'center', 'normal'); }
  else if (news.length) { text(nxt === CL(0) ? `Loop ${nxt}: the clinic opens!` : nxt === GA(0) ? `Loop ${nxt}: the garden opens!` : `New in loop ${nxt}:`, W / 2, 830, 26, C.ink); const sp = Math.min(150, Math.floor((W - 140) / news.length)); news.forEach((x, i) => { const cx = W / 2 + (i - (news.length - 1) / 2) * sp; picC(x.icon, cx, 900, 72, 72); fitText(x.name, cx, 952, 19, sp - 8, C.ink); }); }
  else { text(`Loop ${nxt} / ${maxLoops()}: a bigger goal,`, W / 2, 850, 28, C.ink); text('so more vitamins at its check-up', W / 2, 890, 28, C.ink); }
  bigButton('do-checkup', finalLoop ? 'Endless ∞!' : 'Check-up!', 70, 1010, 330, 110, C.pink, doCheckup);
  panel(420, 1010, 230, 110, 26, C.cream); text('Not yet', 535, 1065, 30, C.ink); button('not-yet', 420, 1010, 230, 110, () => { scene = 'play'; PORTAL.gameplayStart(); });
}
function doCheckup() {
  const fromLoop = S.loop, prevLoopSec = Math.round(S.loopTime || 0), prevLoopRuns = S.loopRuns || 0;
  const v = vitaminsNow(), cap = maxLoops(), finishedCampaign = S.loop === cap;
  S.vitamins += v;
  const excess = S.loop >= tune.late_from_loop ? Math.max(0, S.loopApples - loopGoal(S.loop)) : 0; // S1-C: overshoot carries from Loop 5+
  S.loop++;
  if (finishedCampaign) { S.endlessUnlocked = true; S.done = false; }
  T.justFinishedCampaign = finishedCampaign;
  const keep = Math.floor(S.up.bites * keepShare()); // #9 a head start: the next loop opens with these levels
  const carry = Math.floor(Math.min(excess, loopGoal(S.loop) * tune.overshoot_cap));
  let carryUnits = 0;
  while (carry >= Math.pow(1000, carryUnits + 1)) carryUnits++; // Prevents stacked audio blast on tap #1 of new loop!
  S.apples = 0; S.loopApples = carry; S.up = freshSave().up; S.helpers = freshSave().helpers; S.appetite = tune.appetite_taps; S.pool = 0; S.loopRuns = 0; S.loopSnacks = 0; S.loopClears = 0;
  S.up.bites = keep; S.loopTime = 0; S.teddyAt = 0; S.unitSeen = carryUnits; S.charged = 0; S.streakTier = null; S.crewPrime = false; S.stacheSurge = false; T.keptBites = keep; T.carryApples = carry;
  T.bursts = {}; T.disp = 0; T.frenzy = 0; T.readyPinged = true; T.teddy = null; T.golden = null;
  T.rate = 0; T.rateAcc = 0; T.rateT = 0; T.peakRate = 0; T.peakHold = 0; T.hype = 0; T.fatigue = 0; T.fatigueTaps = 0; T.recovery = 0; resetRibbons();
  // Prestige-Loop Starter Automation (Loop 3+): auto-fire a free starter Snacklet burst & preserve S.buyMode!
  if (S.loop >= 3) startBurst(HELPERS[0]);
  if (finishedCampaign) {
    sfx.award(); buzz(80); events.push({ type: 'complete', loop: S.loop, vitamins: S.vitamins });
    track('stage_unlocked', { milestone: 'finale' });
    NGIO.unlockMedal('finale');
  } else {
    sfx.checkup(); buzz(60); events.push({ type: 'checkup', loop: S.loop, vitamins: S.vitamins });
  }
  const checkSeeds = isEndlessLoop() ? 20 : 12;
  earnSeeds(checkSeeds, 'checkup', W / 2, 460);
  T.lastCheckSeeds = checkSeeds;
  PORTAL.happytime();
  track('checkup_complete', { from_loop: fromLoop, to_loop: S.loop, loop_sec: prevLoopSec, loop_runs: prevLoopRuns, vitamins_gained: v, finished: finishedCampaign, endless: isEndlessLoop() });
  if (S.loop === 2) NGIO.unlockMedal('loop2');
  if (S.loop === CL(0)) { track('stage_unlocked', { milestone: 'clinic' }); NGIO.unlockMedal('clinic'); }
  else if (S.loop === GA(0)) { track('stage_unlocked', { milestone: 'garden' }); NGIO.unlockMedal('garden'); }
  scene = 'unlock'; T.overT = 0; save();
}
function drawUnlock() {
  BTN = []; drawOrchard(); BTN = []; dim(0.85);
  panel(50, 220, W - 100, 820, 34, C.paper);
  const news = newIn(S.loop), cap = maxLoops(), finished = !!T.justFinishedCampaign, tr = trialInfo(), done = finished || (!news.length && !tr);
  fitText(finished ? `All ${cap} loops complete!` : tr ? tr.name : S.loop === CL(0) ? 'The clinic opens!' : S.loop === GA(0) ? 'The garden opens!' : `Loop ${S.loop}!`, W / 2, 300, 52, W - 140, C.pink, 'center', 'bold', C.ink);
  picC(finished || tr ? 'united' : 'vitamin', W / 2, 440, 150, 150, Math.sin(T.t * 3) * (finished ? 0.08 : 0.2));
  if ((T.keptBites || T.carryApples || T.lastCheckSeeds)) {
    const hs = [T.lastCheckSeeds ? `+${T.lastCheckSeeds} 🌱 Seeds` : '', T.keptBites ? `Bites Lv ${T.keptBites}` : '', T.carryApples ? `Carry +${fmt(T.carryApples)}` : ''].filter(Boolean).join(' · ');
    fitText(hs, W / 2, 600, 22, W - 140, C.greenDark, 'center', 'bold', C.paper);
  }
  text(`Everything x${fmtX(mult())}`, W / 2, 560, 40, C.pinkDark, 'center', 'bold', C.ink);
  if (finished) {
    picC('booth-busy', W / 2, 705, 170, 170, Math.sin(T.t * 3) * 0.05);
    text("You finished Sera's Orchard!", W / 2, 820, 30, C.greenDark, 'center', 'bold');
    text('Endless Loops ∞ unlocked — keep growing!', W / 2, 860, 25, C.ink);
  } else if (tr) {
    picC('booth-busy', W / 2, 705, 160, 160, Math.sin(T.t * 3) * 0.05);
    fitText(tr.desc, W / 2, 835, 25, W - 140, C.ink);
  } else if (done) {
    picC('snacklet-spin', W / 2, 700, 170, 170);
    text(`Loop ${S.loop} of ${cap}: a bigger goal,`, W / 2, 820, 28, C.ink);
    text('and more vitamins at its end!', W / 2, 858, 28, C.ink);
  } else {
    text('New:', W / 2, 640, 30, C.ink);
    const sp = Math.min(180, Math.floor((W - 140) / news.length));
    news.forEach((x, i) => { const cx = W / 2 + (i - (news.length - 1) / 2) * sp; picC(x.icon, cx, 740, 110, 110, Math.sin(T.t * 3 + i) * 0.08); fitText(x.name, cx, 830, 22, sp - 10, C.ink); });
  }
  bigButton('unlock-ok', finished ? 'Enter Endless ∞!' : "Let's grow!", 160, 920, W - 320, 96, C.green, afterUnlock);
}
// the first time in the garden, the Rogue Cells are introduced; after Loop 1 Check-up, offer deferred PWA Add-to-Home-Screen once!
function afterUnlock() {
  if (inGarden() && !S.weedSeen) { scene = 'weeds'; return; }
  if (S.loop === 2 && !S.a2hsShown && !isStandalonePWA() && !isPortalMode() && !CHECKED) {
    S.a2hsShown = true; save(); scene = 'a2hs'; return;
  }
  scene = 'play'; PORTAL.gameplayStart();
}
function drawWeeds() {
  BTN = []; drawOrchard(); BTN = []; dim(0.85);
  panel(30, 180, W - 60, 920, 34, C.paper);
  text('Rogue Cells in the Garden!', W / 2, 248, 42, C.redDark, 'center', 'bold', C.ink);
  // Crisp storybook illustration card showcasing Rogue Cells, Blooming Flowers, and United Shield (replaces legacy weed comic)
  panel(60, 298, W - 120, 330, 22, '#f5ebd8', C.ink, 3, false);
  // Left: forming -> mature cell
  ctx.save(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 4; ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.arc(170, 425, 42, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  text('Forming', 170, 500, 20, C.soft);
  text('→', 250, 425, 36, C.ink);
  drawCellIcon(330, 425, 112, 112, false);
  text('Rogue Cell', 330, 500, 20, C.redDark);
  text('→', 425, 425, 36, C.ink);
  picC('weed-gone', 530, 425, 118, 118);
  text('Bloomed Bonus!', 530, 500, 20, C.pinkDark);
  text('Pop pink & blue ribbons for a United Stand + Shields!', W / 2, 578, 20, C.ink);
  text('Rogue cells pulse, then mature in runs.', W / 2, 685, 26, C.ink);
  text('Touch one: run ends + short Cell Fatigue.', W / 2, 725, 26, C.redDark);
  text('Tap the booth 8x or pop a ribbon to recover!', W / 2, 775, 25, C.greenDark);
  text('Eat treats nearby to bloom cells for a bonus,', W / 2, 825, 25, C.pinkDark);
  text('and unlock Early Screening next loop!', W / 2, 862, 25, C.pinkDark);
  bigButton('weeds-ok', 'Got it!', 160, 930, W - 320, 100, C.green, weedsOk);
}
function weedsOk() { S.weedSeen = true; save(); scene = 'play'; PORTAL.gameplayStart(); }
function collectAway() {
  const gift = T.awayGift, awayMin = Math.round((T.awaySec || 0) / 60);
  if (gift > 0) {
    T.awayGift = 0;
    gain(gift);
    for (let i = 0; i < 20; i++) T.fly.push({ sx: W / 2 + (fxr() - 0.5) * 200, sy: 600, x: 0, y: 0, t: -fxr() * 0.4, dur: 0.6 + fxr() * 0.3, k: fxr() });
    sfx.apple(); buzz(20);
    track('away_gift_collected', { away_min: awayMin, gift_amount: gift });
  }
  scene = 'play';
  PORTAL.gameplayStart();
  save(true);
}
const AWAY_STORIES = [
  'Sera napped in the shade while Snacklets piled baskets.',
  'Carus left fresh apples by the gate for your return.',
  'Warm orchard breeze shook down a cozy harvest!',
  'Your helpers kept the orchard blooming while you rested.',
];
function drawAway() {
  BTN = []; drawOrchard(); BTN = []; dim(0.8);
  const hasAd = PORTAL.hasRewardedAd();
  panel(60, 270, W - 120, hasAd ? 730 : 660, 34, C.paper);
  fitText(t('awayTitle'), W / 2, 336, 40, W - 160, C.ink);
  const story = AWAY_STORIES[(S.dailyVisits + S.loop) % AWAY_STORIES.length];
  fitText(story, W / 2, 384, 19, W - 170, C.pinkDark, 'center', 'normal');
  if (inGarden()) { picC('booth', W / 2, 520, 220, 220); text('The ribbon booth kept these', W / 2, 650, 25, C.soft, 'center', 'normal'); }
  else if (inClinic()) { picC('teddy-basket', W / 2, 520, 220, 220); text('Teddy kept these for you', W / 2, 650, 25, C.soft, 'center', 'normal'); }
  else { picC('tree-shake', W / 2, 520, 200, 228); text('The tree dropped', W / 2, 650, 25, C.soft, 'center', 'normal'); }
  fitText('+' + fmt(T.awayGift), W / 2, 712, 62, W - 190, C.green, 'center', 'bold', C.ink);
  fitText(t('awayHint'), W / 2, 764, 18, W - 170, C.soft, 'center', 'normal');
  if (hasAd) {
    bigButton('away-ad2x', '2× Gift (Watch Ad)', 130, 800, W - 260, 82, C.gold, () => {
      PORTAL.requestReward('away_2x', () => { T.awayGift *= 2; collectAway(); });
    });
    bigButton('away-ok', t('collect'), 160, 898, W - 320, 82, C.green, collectAway);
  } else {
    bigButton('away-ok', t('collect'), 160, 806, W - 320, 92, C.green, collectAway);
  }
}
// ---- Stage Roadmap Overlay (Orchard 1-5 -> Clinic 6-12 -> Garden 13-24) ----
function drawRoadmap() {
  BTN = []; drawOrchard(); BTN = []; dim(0.84);
  panel(44, 140, W - 88, 990, 34, C.paper);
  text('3-World Orchard Roadmap', W / 2, 204, 38, C.pink, 'center', 'bold', C.ink);
  text(`Current: Loop ${S.loop} / ${maxLoops()}`, W / 2, 252, 22, C.soft);
  const stages = [
    { num: 1, name: "Sera's Orchard", loops: 'Loops 1–5', unlocked: true, active: !inClinic() && !inGarden(), icon: 'tree', desc: 'Tap the tree, hire Snacklets & Carus, and master Ripe Rush.' },
    { num: 2, name: "Carus's Clinic", loops: 'Loops 6–12', unlocked: S.loop >= CL(0), active: inClinic(), icon: 'blue-heart', desc: 'Unlocks Patient Crew, Blue Heart, Find the Teddy & Mystery Patients!' },
    { num: 3, name: 'Awareness Garden', loops: 'Loops 13–24', unlocked: S.loop >= GA(0), active: inGarden(), icon: 'united', desc: 'Pink & Blue Ribbons, United Stand Shields, Rogue Cells & 4 Mastery Trials!' },
  ];
  stages.forEach((st, idx) => {
    const sy = 296 + idx * 224;
    panel(76, sy, W - 152, 198, 24, st.active ? '#fde9f2' : st.unlocked ? '#eef6e3' : '#ece6d8', st.active ? C.pinkDark : st.unlocked ? C.greenDark : C.grey, st.active ? 4 : 3, false);
    ctx.save(); if (!st.unlocked) ctx.globalAlpha = 0.25; picC(st.icon, 152, sy + 99, 108, 108); ctx.restore();
    if (!st.unlocked) text('🔒', 152, sy + 99, 44, C.ink);
    fitText(`${st.num}. ${st.name}`, 232, sy + 50, 28, 390, st.unlocked ? C.ink : C.soft, 'left');
    fitText(`${st.loops} · ${st.active ? 'YOU ARE HERE' : st.unlocked ? 'UNLOCKED' : 'LOCKED'}`, 232, sy + 88, 18, 390, st.active ? C.pinkDark : st.unlocked ? C.greenDark : C.soft, 'left');
    fitText(st.desc, 232, sy + 136, 17, 390, C.soft, 'left', 'normal');
  });
  fitText(t('awayHint'), W / 2, 986, 20, W - 140, C.greenDark);
  bigButton('roadmap-ok', 'Back', 180, 1018, W - 360, 86, C.green, () => { sfx.tap(); scene = 'play'; });
}
// ---- 3 Active Rolling Mini-Missions Overlay ----
function drawMissions() {
  BTN = []; drawOrchard(); BTN = []; dim(0.84);
  const list = ensureMissions();
  panel(44, 170, W - 88, 920, 34, C.paper);
  text(t('missions'), W / 2, 234, 44, C.pink, 'center', 'bold', C.ink);
  text(`Completed: ${S.missionsDone || 0} · Progress counts even on crashes!`, W / 2, 284, 21, C.soft);
  list.forEach((m, i) => {
    const my = 326 + i * 204, done = m.prog >= m.target, frac = Math.min(1, m.prog / Math.max(1, m.target));
    panel(76, my, W - 152, 178, 24, done ? '#fff4d6' : '#faf5e8', done ? C.goldDark : C.ink, done ? 4 : 3, false);
    fitText(m.label, 104, my + 48, 25, W - 210, C.ink, 'left');
    // Progress bar
    panel(104, my + 82, 340, 36, 12, C.paper, C.ink, 2, false);
    if (frac > 0) { ctx.save(); roundRect(107, my + 85, 334 * frac, 30, 9); ctx.fillStyle = done ? C.gold : C.green; ctx.fill(); ctx.restore(); }
    liveText(`${Math.floor(m.prog)} / ${m.target}`, 274, my + 100, 19, C.ink);
    fitText('Reward: Apples + 25% Appetite', 104, my + 144, 17, 340, C.soft, 'left', 'normal');
    if (done) {
      bigButton('claim-m-' + i, 'Claim!', 464, my + 62, 160, 84, C.green, () => claimMission(i));
    } else {
      panel(464, my + 68, 160, 72, 18, C.cream, C.grey, 2, false);
      text(`${Math.floor(frac * 100)}%`, 544, my + 104, 24, C.soft);
    }
  });
  bigButton('missions-ok', 'Back', 180, 964, W - 360, 88, C.green, () => { sfx.tap(); scene = 'play'; });
}
// ---- Deferred Post-Loop-1 PWA Add-to-Home-Screen Prompt ----
function drawA2HS() {
  BTN = []; drawOrchard(); BTN = []; dim(0.85);
  panel(54, 230, W - 108, 800, 34, C.paper, C.goldDark, 5);
  picC('golden-apple', W / 2, 336, 146, 146, Math.sin(T.t * 3) * 0.08);
  fitText(t('a2hsTitle'), W / 2, 444, 42, W - 150, C.pink, 'center', 'bold', C.ink);
  fitText(t('a2hsSub'), W / 2, 504, 22, W - 160, C.ink, 'center', 'normal');
  panel(94, 550, W - 188, 164, 22, '#fff4d6', C.goldDark, 2.5, false);
  if (isIOS()) {
    text('On iPhone / iPad Safari:', W / 2, 588, 22, C.pinkDark);
    text('1. Tap the Share button (↑) below', W / 2, 628, 21, C.ink, 'center', 'normal');
    text('2. Tap "Add to Home Screen"', W / 2, 666, 21, C.ink, 'center', 'normal');
  } else {
    text('Instant offline play · Saves stay safe!', W / 2, 608, 23, C.ink);
    text('Bonus: Next Snack Run becomes a FREE Golden Run!', W / 2, 654, 21, C.goldDark);
  }
  bigButton('a2hs-yes', t('a2hsBtn'), 110, 756, W - 220, 96, C.green, () => {
    S.freeGolden = true; save(true);
    track('a2hs_accepted', { ios: isIOS(), native_prompt: !!deferredInstallPrompt });
    if (deferredInstallPrompt && typeof deferredInstallPrompt.prompt === 'function') {
      try { deferredInstallPrompt.prompt(); deferredInstallPrompt = null; } catch (e) {}
    }
    T.banner = { s: 'Free Golden Run gifted!', life: 2.2, c: C.goldDark };
    sfx.award(); scene = 'play'; PORTAL.gameplayStart();
  });
  panel(180, 882, W - 360, 82, 22, C.cream, C.ink, 3);
  text(t('a2hsLater'), W / 2, 923, 28, C.soft);
  button('a2hs-no', 180, 882, W - 360, 82, () => { track('a2hs_dismissed'); sfx.tap(); scene = 'play'; PORTAL.gameplayStart(); });
}
// ---- Cross-Device Save Export / Import Modal ----
// ---- Cross-Device Save Export / Import Modal (iframe-safe inline DOM dialog, zero window.prompt dependency!) ----
let saveDomMode = 'import';
function openSaveDom(mode) {
  saveDomMode = mode;
  try {
    const ov = document.getElementById('save-dom');
    const ti = document.getElementById('save-dom-title');
    const ds = document.getElementById('save-dom-desc');
    const ta = document.getElementById('save-dom-input');
    const ok = document.getElementById('save-dom-ok');
    if (ov && ta && ok) {
      if (mode === 'export') {
        const code = exportSaveString();
        if (ti) ti.textContent = 'Export Save Code';
        if (ds) ds.textContent = 'Copied! You can also select and copy your code below:';
        ta.value = code; ta.readOnly = true;
        ok.textContent = 'Copy Again';
      } else {
        if (ti) ti.textContent = 'Import Save Code';
        if (ds) ds.textContent = 'Paste your save code (starts with SO1:):';
        ta.value = ''; ta.readOnly = false;
        ok.textContent = 'Import';
      }
      ov.classList.add('open');
      setTimeout(() => { try { ta.focus(); if (mode === 'export') ta.select(); } catch (e) {} }, 30);
      return true;
    }
  } catch (e) {}
  return false;
}
function closeSaveDom() {
  try { const ov = document.getElementById('save-dom'); if (ov) ov.classList.remove('open'); } catch (e) {}
}
try {
  const okBtn = document.getElementById('save-dom-ok');
  const clBtn = document.getElementById('save-dom-close');
  const taEl = document.getElementById('save-dom-input');
  if (okBtn && taEl) okBtn.addEventListener('click', () => {
    if (saveDomMode === 'export') {
      copyText(taEl.value); T.saveMsg = 'Save code copied to clipboard!'; sfx.buy();
    } else {
      const res = importSaveString(taEl.value);
      T.saveMsg = res.msg;
      if (res.ok) { sfx.award(); closeSaveDom(); } else sfx.no();
    }
  });
  if (clBtn) clBtn.addEventListener('click', () => { closeSaveDom(); sfx.tap(); });
} catch (e) {}
function drawSaveModal() {
  BTN = []; drawTitle(); BTN = []; dim(0.84);
  panel(54, 270, W - 108, 700, 34, C.paper, C.ink, 4);
  fitText('Save Backup & Transfer', W / 2, 340, 38, W - 160, C.pink, 'center', 'bold', C.ink);
  fitText('Copy your save code to back up or move to another device.', W / 2, 396, 21, W - 160, C.soft, 'center', 'normal');
  fitText(`Current: Loop ${S.loop} · ${fmt(S.vitamins)} vitamins · Best ${S.bestRun}`, W / 2, 444, 22, W - 160, C.ink);
  bigButton('save-export', 'Copy Save Code', 120, 504, W - 240, 94, C.green, () => {
    const code = exportSaveString();
    if (code) { copyText(code); T.saveMsg = 'Save code copied to clipboard!'; sfx.buy(); openSaveDom('export'); }
    else T.saveMsg = 'Export failed';
  });
  bigButton('save-import', 'Import Save Code', 120, 624, W - 240, 94, C.gold, () => {
    if (openSaveDom('import')) return;
    try {
      const inp = typeof prompt === 'function' ? prompt('Paste your Sera\'s Orchard save code (starts with SO1:):') : '';
      if (!inp) return;
      const res = importSaveString(inp);
      T.saveMsg = res.msg;
      if (res.ok) sfx.award(); else sfx.no();
    } catch (e) { T.saveMsg = 'Import unavailable here'; }
  });
  if (T.saveMsg) fitText(T.saveMsg, W / 2, 766, 23, W - 150, C.pinkDark);
  panel(180, 826, W - 360, 84, 24, C.cream, C.ink, 3);
  text('Back', W / 2, 868, 30, C.ink);
  button('save-close', 180, 826, W - 360, 84, () => { closeSaveDom(); sfx.tap(); scene = 'title'; });
}

// ---- MediqClub code & optional member name keyboard (includes digits 0-9) ----
let K = null; // {mode: 'name' | 'code', text, msg, shake, keys, flash}
const KB_ROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
function openKeyboard(mode) { K = { mode, text: mode === 'name' && S.name !== 'Player' ? S.name : '', msg: '', shake: 0, keys: [], flash: null, flashT: 0 }; scene = 'name'; hit.clear(); down.clear(); sfx.tap(); }
function kbType(k, onScreen) {
  if (k === 'Enter') return kbDone();
  if (k === 'Escape') return kbCancel();
  if (k === 'Backspace') { K.text = K.text.slice(0, -1); K.msg = ''; return; }
  if (k.length !== 1 || K.text.length >= (K.mode === 'name' ? 16 : 14)) return;
  if (k === ' ' && (!K.text || K.text.endsWith(' '))) return;
  if (onScreen) k = K.mode === 'code' || !K.text || K.text.endsWith(' ') ? k.toUpperCase() : k.toLowerCase();
  K.text += k; K.msg = '';
}
function kbDone() {
  if (K.mode === 'name') { S.name = K.text.trim() || 'Player'; patchSave({ name: S.name }); events.push({ type: 'name', name: S.name }); scene = 'title'; return; }
  if (K.text.trim().toUpperCase() === CLUB_CODE) {
    S.club = true; patchSave({ club: true }); sfx.award(); T.clubMsg = 4; events.push({ type: 'club' });
    track('club_unlocked', { via: 'code' });
    if (!S.name || S.name === 'Player') openKeyboard('name');
    else scene = 'title';
  } else { K.msg = 'That code is not right'; K.shake = 0.4; sfx.no(); buzz(30); }
}
function kbCancel() { scene = 'title'; }
function drawName() {
  BTN = []; pic(bgKey(), 0, 0, W, H); dim(0.55);
  const code = K.mode === 'code';
  panel(40, 100, W - 80, 360, 34, C.paper);
  text(code ? 'MediqClub Code' : "What's your name?", W / 2, 168, 44, C.pink, 'center', 'bold', C.ink);
  text(code ? 'Enter code to unlock club token QR cards' : 'Shown on your MediqClub token QR card', W / 2, 222, 22, C.soft, 'center', 'normal');
  const sx = K.shake > 0 ? Math.sin(K.shake * 60) * 10 : 0;
  panel(80 + sx, 266, W - 160, 94, 22, '#ffffff', C.ink, 3, false);
  fitText(K.text + (Math.floor(T.t * 2) % 2 ? '|' : ' '), W / 2 + sx, 314, 44, W - 200, K.text ? C.ink : C.grey);
  if (K.msg) text(K.msg, W / 2, 412, 25, C.red);
  K.keys = [];
  const kw = 62, kh = 76, gap = 7, top = 500;
  KB_ROWS.forEach((row, r) => { let x = (W - (row.length * kw + (row.length - 1) * gap)) / 2; for (const ch of row) { K.keys.push({ k: ch, label: ch, x, y: top + r * (kh + gap), w: kw, h: kh }); x += kw + gap; } });
  const by = top + 4 * (kh + gap);
  K.keys.push({ k: 'Backspace', label: 'Delete', x: 40, y: by, w: 170, h: kh }, { k: ' ', label: 'space', x: 220, y: by, w: 270, h: kh }, { k: 'Enter', label: 'OK', x: 500, y: by, w: 180, h: kh });
  for (const key of K.keys) {
    const on = K.flash === key.k && K.flashT > 0, ok = key.k === 'Enter';
    panel(key.x, key.y + (on ? 3 : 0), key.w, key.h, 14, on ? C.pink : ok ? C.green : C.cream, C.ink, 3, !on);
    text(key.label, key.x + key.w / 2, key.y + key.h / 2 + (on ? 3 : 0), key.label.length > 1 ? 26 : 32, ok ? C.paper : C.ink, 'center', 'bold', ok ? C.ink : null);
  }
  const cy = by + kh + 34;
  panel(W / 2 - 120, cy, 240, 68, 22, C.paper); text('Back', W / 2, cy + 34, 28, C.soft);
  button('kb-cancel', W / 2 - 120, cy, 240, 68, kbCancel);
}
// A small QR encoder: byte mode, error correction L, versions 1 to 5 (up to 106 bytes), mask 0.
function qrMatrix(textIn) {
  const bytes = Array.from(new TextEncoder().encode(textIn)).slice(0, 106);
  const DATA = [19, 34, 55, 80, 108], ECC = [7, 10, 15, 20, 26];
  let v = 1; while (4 + 8 + bytes.length * 8 > DATA[v - 1] * 8) v++;
  const nd = DATA[v - 1], ne = ECC[v - 1], size = 17 + 4 * v;
  const bits = []; const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
  put(4, 4); put(bytes.length, 8); bytes.forEach(b => put(b, 8));
  put(0, Math.min(4, nd * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let pad = 0xEC; data.length < nd; pad ^= 0xEC ^ 0x11) data.push(pad);
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  const div = new Array(ne - 1).fill(0); div.push(1); let root = 1;
  for (let i = 0; i < ne; i++) { for (let j = 0; j < div.length; j++) { div[j] = mul(div[j], root); if (j + 1 < div.length) div[j] ^= div[j + 1]; } root = mul(root, 2); }
  const rem = div.map(() => 0);
  for (const b of data) { const f = b ^ rem.shift(); rem.push(0); div.forEach((c, i) => { rem[i] ^= mul(c, f); }); }
  const all = data.concat(rem);
  const m = [], fn = []; for (let y = 0; y < size; y++) { m.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
  const set = (x, y, d) => { m[y][x] = d; fn[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [fx, fy] of [[3, 3], [size - 4, 3], [3, size - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const x = fx + dx, y = fy + dy, d = Math.max(Math.abs(dx), Math.abs(dy));
    if (x >= 0 && y >= 0 && x < size && y < size) set(x, y, d !== 2 && d !== 4);
  }
  if (v > 1) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(size - 7 + dx, size - 7 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  let r = 1 << 3; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
  const fb = ((1 << 3) << 10 | r) ^ 0x5412, bit = i => ((fb >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) set(8, i, bit(i));
  set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
  set(8, size - 8, true);
  let k = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
      if (fn[y][x]) continue;
      const d = k < all.length * 8 ? ((all[k >>> 3] >>> (7 - (k & 7))) & 1) === 1 : false; k++;
      m[y][x] = d !== ((x + y) % 2 === 0);
    }
  }
  return m;
}
const qrCache = {};
function drawQR(textIn, x, y, s) {
  const m = qrCache[textIn] || (qrCache[textIn] = qrMatrix(textIn)), n = m.length, q = s / (n + 8);
  ctx.fillStyle = '#ffffff'; roundRect(x, y, s, s, 12); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = '#000000';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) ctx.fillRect(x + (c + 4) * q, y + (r + 4) * q, q + 0.3, q + 0.3);
}
