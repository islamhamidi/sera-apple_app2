'use strict';
// ---- Save, kept on the phone (migrates smoothly from seras-orchard-public-v1 + guards multi-tab, iOS Safari ITP & uncollected away gifts)
const SAVE_KEY = 'seras-orchard-beta1-v1';
const LEGACY_SAVE_KEY = 'seras-orchard-public-v1';
const STANDALONE_URL = 'https://seras-orchard.github.io/';
let storageBlocked = false, storageBannerDismissed = false;
function isInIframe() { try { return window.self !== window.top; } catch (e) { return true; } }
if (!CHECKED) {
  try { const tk = '__so_test__'; localStorage.setItem(tk, '1'); if (localStorage.getItem(tk) !== '1') storageBlocked = true; localStorage.removeItem(tk); }
  catch (e) { storageBlocked = true; }
}
// ---- Portal Mode & HTML5 Portal SDK Lifecycle Hooks (Coolmath / CrazyGames / Poki / YouTube Playables) ----
const isPortalMode = () => !!(tune.portal_mode || params.get('portal') === '1' || window.CrazyGames || window.PokiSDK || window.ytgame || window.cmgGameEvent);
const PORTAL = {
  active: false,
  gameplayStart() {
    if (this.active) return;
    this.active = true;
    try { if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) window.CrazyGames.SDK.game.gameplayStart(); } catch (e) {}
    try { if (window.PokiSDK && typeof window.PokiSDK.gameplayStart === 'function') window.PokiSDK.gameplayStart(); } catch (e) {}
    try { if (typeof window.cmgGameEvent === 'function') window.cmgGameEvent('start'); } catch (e) {}
  },
  gameplayStop() {
    if (!this.active) return;
    this.active = false;
    try { if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) window.CrazyGames.SDK.game.gameplayStop(); } catch (e) {}
    try { if (window.PokiSDK && typeof window.PokiSDK.gameplayStop === 'function') window.PokiSDK.gameplayStop(); } catch (e) {}
  },
  happytime() {
    try { if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.game) window.CrazyGames.SDK.game.happytime(); } catch (e) {}
  },
  adPause() {
    this.gameplayStop();
    if (scene === 'run') scene = 'pause';
    if (audio && audio.ac && audio.ac.state === 'running') { try { audio.ac.suspend(); } catch (e) {} }
  },
  adResume() {
    if (audio && audio.ac && !muted && audio.ac.state === 'suspended') { try { audio.ac.resume(); } catch (e) {} }
  },
  hasRewardedAd() {
    return !!(
      (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad && typeof window.CrazyGames.SDK.ad.requestAd === 'function') ||
      (window.PokiSDK && typeof window.PokiSDK.rewardedBreak === 'function')
    );
  },
  requestReward(kind, onReward) {
    if (!this.hasRewardedAd()) return false;
    this.adPause();
    const finish = ok => { this.adResume(); if (ok && typeof onReward === 'function') onReward(); };
    try {
      if (window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad) {
        window.CrazyGames.SDK.ad.requestAd('rewarded', {
          adFinished: () => finish(true),
          adError: () => finish(false),
        });
        return true;
      }
      if (window.PokiSDK && typeof window.PokiSDK.rewardedBreak === 'function') {
        Promise.resolve(window.PokiSDK.rewardedBreak()).then(ok => finish(!!ok)).catch(() => finish(false));
        return true;
      }
    } catch (e) { finish(false); }
    return false;
  },
};
// ---- Lightweight Newgrounds.io Medals & Scoreboard Bridge (silent no-op outside Newgrounds) ----
const NGIO = {
  medals: { loop2: 1, clinic: 2, garden: 3, silver: 4, gold: 5, diamond: 6, finale: 7 },
  unlocked: [],
  scores: [],
  available() { return !!(window.Newgrounds || params.get('ngio_session_id')); },
  unlockMedal(key) {
    if (!S.ngMedals) S.ngMedals = {};
    if (S.ngMedals[key]) return;
    S.ngMedals[key] = true;
    this.unlocked.push(key);
    try {
      if (window.Newgrounds && typeof window.Newgrounds.call === 'function') {
        window.Newgrounds.call('Medal.unlock', { id: this.medals[key] || key });
      }
    } catch (e) {}
  },
  postScore(score) {
    if (!(score > 0)) return;
    this.scores.push(score);
    try {
      if (window.Newgrounds && typeof window.Newgrounds.call === 'function') {
        window.Newgrounds.call('ScoreBoard.postScore', { id: 1, value: score });
      }
    } catch (e) {}
  },
};
