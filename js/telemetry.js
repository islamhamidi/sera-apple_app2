'use strict';
// ---- Privacy-first Anonymous Telemetry (no cookies, no PII, zero third-party scripts, offline-safe)
const TEL = {
  sid: makeAnonId(),
  bootAt: Date.now(),
  sessionStartAt: 0,
  sessionStarted: false,
  sessionEndSent: false,
  sessionRuns: 0,
  sessionTaps: 0,
  misclicks: 0,
  log: [],
};
function sessionBucket(sec) {
  if (sec < 30) return '0-30s';
  if (sec < 60) return '30-60s';
  if (sec < 180) return '1-3m';
  if (sec < 600) return '3-10m';
  return '10m+';
}
function telHost() {
  try { if (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform()) return 'ios-app'; } catch (e) {} // its page is served from "localhost"
  const h = (typeof location !== 'undefined' && location.hostname || '').toLowerCase();
  if (!h || h === 'localhost' || h === '127.0.0.1' || h === '::1') return 'local';
  if (h.includes('itch.zone') || h.includes('itch.io')) return 'itch';
  if (h.endsWith('github.io')) return 'github';
  if (h.includes('galaxy.click')) return 'galaxy';
  if (h.includes('newgrounds.') || h.includes('ungrounded.')) return 'newgrounds';
  return h.slice(0, 48);
}
function telPlatform() {
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  return (coarse || (typeof innerWidth === 'number' && innerWidth <= 768)) ? 'mobile' : 'desktop';
}
function telStage(lp = S.loop) {
  return lp >= (tune.garden_from_loop || 13) ? 'garden' : lp >= (tune.clinic_from_loop || 6) ? 'clinic' : 'orchard';
}
function telSend(url, bodyObj, useBeacon = false) {
  try {
    const payload = JSON.stringify(bodyObj);
    if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = typeof Blob !== 'undefined' ? new Blob([payload], { type: 'text/plain' }) : payload;
      if (navigator.sendBeacon(url, blob)) return;
    }
    if (typeof fetch === 'function') {
      fetch(url, { method: 'POST', mode: 'cors', keepalive: true, headers: { 'Content-Type': 'text/plain' }, body: payload }).catch(() => {});
    }
  } catch (e) {}
}
function track(event, props = {}, useBeacon = false) {
  try {
    const now = Date.now();
    const host = telHost();
    const days = Math.max(0, Math.floor((now - (S.firstSeen || now)) / 86400000));
    const sessSec = TEL.sessionStartAt ? Math.max(0, Math.round((now - TEL.sessionStartAt) / 1000)) : 0;
    const data = Object.assign({
      session_id: TEL.sid,
      version: tune.telemetry_version || '1.1.0',
      host,
      src: S.src || 'direct',
      lang: curLang(),
      platform: telPlatform(),
      club: isClub(),
      loop: S.loop,
      stage: telStage(),
      runs: S.runs,
      vitamins: S.vitamins,
      days_since_first: days,
      session_sec: sessSec,
    }, props);
    TEL.log.push({ event, ts: now, uid: S.uid, props: data });
    if (TEL.log.length > 100) TEL.log.shift();
    if (CHECKED || isPortalMode() || !S.analytics) return; // Settings has the switch
    if (host === 'local' && params.get('teldebug') !== '1') return;
    const phKey = (tune.telemetry_posthog_key || '').trim();
    if (phKey) {
      const phHost = (tune.telemetry_posthog_host || 'https://us.i.posthog.com').replace(/\/+$/, '');
      telSend(phHost + '/capture/', {
        api_key: phKey,
        event,
        distinct_id: S.uid,
        properties: Object.assign({ $process_person_profile: false }, data),
        timestamp: new Date(now).toISOString(),
      }, useBeacon);
    }
    const ep = (tune.telemetry_endpoint || '').trim();
    if (ep) telSend(ep, { event, ts: now, uid: S.uid, properties: data }, useBeacon);
  } catch (e) {}
}
function trackSessionEnd() {
  if (!TEL.sessionStarted || TEL.sessionEndSent) return;
  TEL.sessionEndSent = true;
  const sessSec = TEL.sessionStartAt ? Math.max(0, Math.round((Date.now() - TEL.sessionStartAt) / 1000)) : 0;
  track('session_end', { end_scene: scene, runs_this_session: TEL.sessionRuns, taps_this_session: TEL.sessionTaps, session_bucket: sessionBucket(sessSec) }, true);
}
function updateTabTitle() {
  try {
    if (typeof document === 'undefined') return;
    if (document.visibilityState === 'hidden' && scene === 'play') {
      if (checkupReady()) document.title = '🩺 Check-up Ready! · ' + TITLE;
      else if (S.appetite >= appetiteNeed()) document.title = '🍎 Snack Run Ready! · ' + TITLE;
      else document.title = TITLE;
    } else if (document.title !== TITLE) {
      document.title = TITLE;
    }
  } catch (e) {}
}
addEventListener('pagehide', () => { save(); trackSessionEnd(); });
addEventListener('focus', () => { try { if (typeof document !== 'undefined') document.title = TITLE; } catch (e) {} });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    save();
    trackSessionEnd();
    if (scene === 'run') { scene = 'pause'; PORTAL.gameplayStop(); }
    updateTabTitle();
    if (audio && audio.ac && audio.ac.state === 'running') { try { audio.ac.suspend(); } catch (e) {} }
  } else if (document.visibilityState === 'visible') {
    TEL.sessionEndSent = false;
    try { document.title = TITLE; } catch (e) {}
    if (audio && audio.ac && !muted && audio.ac.state === 'suspended') { try { audio.ac.resume(); } catch (e) {} }
  }
});
