// 立春小院的不记名统计：只送「某一项 +1」。不送名字、愿望、也没有任何访客编号。说明见小院里的「私隐说明」。
// Used by the two courtyard pages, and by the two home pages for one thing: a WhatsApp tap after visiting the courtyard.
(() => {
  const TO = 'https://yard.yuanbazi.com/e', q = new URLSearchParams(location.search);
  const get = (s, k) => { try { return s.getItem(k); } catch { return null; } }, set = (s, k, v) => { try { s.setItem(k, v); } catch {} };
  if (q.has('me')) set(localStorage, 'yuanbazi-yard-notme', q.get('me') === 'off' ? '1' : ''); // ?me=off: my own phone does not count
  const off = get(localStorage, 'yuanbazi-yard-notme') || navigator.globalPrivacyControl || navigator.doNotTrack === '1' || !(location.hostname === 'yuanbazi.com' || window.yardTest);
  let wait = {}; const seen = new Set(JSON.parse(get(sessionStorage, 'yard-seen') || '[]'));
  const flush = () => { if (Object.keys(wait).length) { navigator.sendBeacon(window.yardTest || TO, JSON.stringify(wait)); wait = {}; } };
  // every: count each time (sending a card); otherwise once per visit, so numbers read as "how many visits did this"
  const count = window.yardCount = (k, every) => { if (off || (!every && seen.has(k))) return; if (!every) { seen.add(k); set(sessionStorage, 'yard-seen', JSON.stringify([...seen])); } wait[k] = (wait[k] || 0) + 1; };
  addEventListener('visibilitychange', () => { if (document.hidden) flush(); }); addEventListener('pagehide', flush);
  if (!location.pathname.includes('/2027yard')) { // home page
    if (seen.has('visit')) document.addEventListener('click', e => { if (e.target.closest('a[href*="wa.me"]')) { count('out:wa'); flush(); } }, true);
    return;
  }
  if (!seen.has('visit')) {
    const ua = navigator.userAgent, r = (() => { try { return new URL(document.referrer).hostname; } catch { return ''; } })(), from = (q.get('utm_source') || '') + ' ' + r;
    const src = location.hash.startsWith('#card=') ? 'card' : location.hash.startsWith('#tea=') ? 'tea'
      : [['ig', /instagram|\big\b/i], ['threads', /threads/i], ['fb', /facebook|\bfb\b|FBAN|FBAV/i], ['xhs', /xiaohongshu|xhs|rednote/i], ['tiktok', /tiktok|musical_ly/i], ['wa', /whatsapp|wa\.me/i], ['google', /google/i]].find(([, x]) => x.test(from) || (x.test(ua) && !/google/i.test(x.source)))?.[0]
      || (r === location.hostname ? 'site' : r ? 'other' : 'direct');
    count('visit'); count(get(localStorage, 'yuanbazi-yard-been') ? 'back' : 'new'); count('src:' + src);
    count(matchMedia('(pointer:coarse)').matches ? 'dev:phone' : 'dev:desktop'); count(document.documentElement.lang === 'zh-Hant' ? 'lang:hant' : 'lang:hans');
    if (!off) set(localStorage, 'yuanbazi-yard-been', '1');
  }
  let s = +get(sessionStorage, 'yard-secs') || 0; // seconds with the page actually on screen
  setInterval(() => { if (document.hidden) return; s += 5; set(sessionStorage, 'yard-secs', s); if (s >= 30) count('stay:30s'); if (s >= 120) count('stay:2m'); if (s >= 300) count('stay:5m'); if (s % 15 === 0) flush(); }, 5000);
  document.addEventListener('click', e => { const a = e.target.closest('a'); if (a?.id === 'lang') count('out:lang'); else if (a?.getAttribute('href') === '/') count('out:site'); }, true);
})();
