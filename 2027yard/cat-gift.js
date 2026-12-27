// The courtyard's hidden surprise: tap the sleeping cat three times and it wakes, night falls, lanterns and fireworks go up, and it brings a red packet.
// Three real gifts a month (a 30 minute reading). The count and the codes live in the yard worker (/cat), never here.
import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';

const HANT = document.documentElement.lang === 'zh-Hant', t = (s, h) => HANT ? h : s;
const LINES = [
  ['这一年辛苦了。\n接下来的好事，\n会一件一件来找你。', '這一年辛苦了。\n接下來的好事，\n會一件一件來找你。'],
  ['你肯停下来，\n陪自己一会儿，\n福气就追得上你。', '你肯停下來，\n陪自己一會兒，\n福氣就追得上你。'],
  ['慢一点也没关系。\n该是你的，\n都在路上了。', '慢一點也沒關係。\n該是你的，\n都在路上了。'],
  ['愿你新的一年，\n有人疼，有钱花，\n有觉好睡。', '願你新的一年，\n有人疼，有錢花，\n有覺好睡。'],
].map(x => t(...x));
const KEY = 'yuanbazi-cat-gift', DAYS = 14;
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const local = location.hostname === 'localhost', API = local ? new URLSearchParams(location.search).get('gift') : 'https://yard.yuanbazi.com/cat';
const mine = () => !local && get('yuanbazi-yard-notme') === '1'; // Yuanyuan's own phone never uses up a gift
const ask = method => fetch(API, { method, signal: AbortSignal.timeout(8000) }).then(r => r.ok ? r.json() : Promise.reject(r.status));
const plus = (day, n) => { const [y, m, d] = day.split('-').map(Number), e = new Date(y, m - 1, d + n); return String(e.getDate()).padStart(2, '0') + '/' + String(e.getMonth() + 1).padStart(2, '0'); };

export function catGift({ cat, catFig, fx, glow, scene, say, chime, purr, lantern, night, day, gaze, count, renderer }) {
  let taps = 0, last = 0, awake = false, busy = false;
  const { shut, open } = catFig.userData.eyes, base = catFig.position.y;
  const look = on => { shut.visible = !on; open.visible = on; };
  const move = (secs, f) => { let k = 0; fx.push(dt => { k = Math.min(1, k + dt / secs); f(k); return k === 1; }); };

  const css = document.createElement('style'); css.textContent = `
#catbox .stage{display:block;height:auto;padding:26px 18px 20px;background:linear-gradient(165deg,#b8392f,#8c2420);color:#ffeec4;text-align:center;box-shadow:inset 0 0 0 2px #f3cf8a80}
#catbox .stage b{display:block;white-space:pre-line;font-size:21px;line-height:1.65}#catbox .stage i{display:block;margin-top:10px;font-style:normal;font-size:14px;opacity:.9}
#catbox p,#catbox small{white-space:pre-line}#catbox p{margin:14px 2px 10px;opacity:1;font-size:15px;line-height:1.6;text-align:center}#catbox .code{display:block;margin:6px 0;font-size:26px;letter-spacing:.06em;color:#9a453a}
#catbox small{text-align:center;line-height:1.6;opacity:.8}#catbox a.go{display:block;box-sizing:border-box;text-align:center;text-decoration:none}#catbox .save{width:100%;margin-top:10px;padding:12px;font-size:16px;border:1.5px solid #9a453a;border-radius:999px;background:none;color:#9a453a}
#catbox details{text-align:center;font-size:14px;line-height:1.6;margin:10px 0 4px}#catbox summary{cursor:pointer;color:#9a453a;padding:6px}#catbox details span{white-space:pre-line}#catbox .hush{margin:8px 0 0}#catbox [hidden]{display:none}`; document.head.append(css);
  const box = document.createElement('div'); box.id = 'catbox'; box.className = 'pop'; box.hidden = true;
  box.innerHTML = `<div class="box" role="dialog" aria-label="${t('红包', '紅包')}"><button type="button" class="x" aria-label="${t('关闭', '關閉')}">✕</button><h3>${t('你找到了！', '你找到了！')}</h3>
<div class="stage"><b></b><i>${t('元元 写给找到这里的你', '元元 寫給找到這裡的你')}</i></div><p></p><a class="go" target="_blank" rel="noopener" hidden>${t('找元元领取', '找元元領取')}</a><button type="button" class="go claim" hidden>${t('领这份礼物', '領這份禮物')}</button><small></small><details hidden><summary>${t('礼物是什么？悄悄看', '禮物是什麼？悄悄看')}</summary><span></span></details><button type="button" class="save">${t('分享给朋友', '分享給朋友')}</button><small class="hush">${t('图上不会写出彩蛋和礼物，放心分享。', '圖上不會寫出彩蛋和禮物，放心分享。')}</small></div>`;
  document.body.append(box);
  const $ = s => box.querySelector(s), p = $('p'), small = $('small:not(.hush)'), link = $('a.go'), claim = $('.claim'), peek = $('details'); // what the gift is stays folded, so a screenshot of the card gives nothing away
  $('.x').onclick = () => box.hidden = true; box.onclick = e => { if (e.target === box) box.hidden = true; };
  const text = (msg, note = '') => { p.textContent = msg; p.hidden = !msg; small.textContent = note; small.hidden = !note; };
  const RULES = t('30 分钟八字咨询，线上进行。\n看你自己的命盘。\n每人一次，不能转让或换现金。', '30 分鐘八字諮詢，線上進行。\n看你自己的命盤。\n每人一次，不能轉讓或換現金。');

  peek.lastChild.textContent = RULES;

  function won({ code, day: d }) {
    const name = t('红包-', '紅包-') + code; text(t('你的兑换码', '你的兌換碼'), t(`${plus(d, DAYS)} 之前找元元领取。`, `${plus(d, DAYS)} 之前找元元領取。`)); peek.hidden = false;
    const b = document.createElement('b'); b.className = 'code'; b.textContent = name; p.append(b); claim.hidden = true; link.hidden = false;
    link.href = 'https://wa.me/601116413143?text=' + encodeURIComponent(t(`元元你好，我叫醒了小院的猫！兑换码：${name}，想领 30 分钟线上八字咨询。`, `元元妳好，我叫醒了小院的貓！兌換碼：${name}，想領 30 分鐘線上八字諮詢。`));
  }
  const gone = () => { claim.hidden = peek.hidden = true; text(t('这个月的 3 份礼物都送完了。\n下个月的彩蛋会不一样，记得回来找。', '這個月的 3 份禮物都送完了。\n下個月的彩蛋會不一樣，記得回來找。')); };
  async function gift() {
    claim.hidden = link.hidden = peek.hidden = true; peek.open = false; text('');
    let had = null; try { had = JSON.parse(get(KEY)); } catch {}
    if (had?.code) { const [y, m, d] = had.day.split('-').map(Number); if (Date.now() < new Date(y, m - 1, d + DAYS + 1)) won(had); return; } // one gift a phone
    if (mine()) return text(t('这是你自己的手机，不会用掉名额。', '這是妳自己的手機，不會用掉名額。'));
    if (!API) return;
    const r = await ask('GET').catch(() => null); if (!r || r.off) return; // switched off, or no signal: the packet and its words are enough
    if (!r.left) return gone();
    text(t(`红包里还有元元的一份礼物。\n这个月还剩 ${r.left} 份。`, `紅包裡還有元元的一份禮物。\n這個月還剩 ${r.left} 份。`)); peek.hidden = false; claim.hidden = false; claim.disabled = false;
  }
  claim.onclick = async () => { claim.disabled = true; peek.open = false;
    try { const r = await ask('POST'); if (!r.code) return gone(); put(KEY, JSON.stringify({ code: r.code, day: r.day })); won(r); }
    catch { claim.disabled = small.hidden = false; small.textContent = t('网络不太顺，请再按一次。', '網路不太順，請再按一次。'); } };

  // the picture to share says that something was found, never how
  let file = null;
  function picture() {
    const { x, z } = cat.position, eye = new THREE.PerspectiveCamera(62, renderer.domElement.width / renderer.domElement.height, .1, 200); eye.position.set(x + .4, 1.5, z + 1.6); eye.lookAt(x + 13, 5.6, z + 3.2); // the sky it ends in, no cat in the frame
    renderer.render(scene, eye); const src = renderer.domElement, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1080; c.height = 1350;
    const k = Math.max(1080 / src.width, 1350 / src.height), w = 1080 / k, h = 1350 / k; g.drawImage(src, (src.width - w) / 2, (src.height - h) / 2, w, h, 0, 0, 1080, 1350);
    const shade = g.createLinearGradient(0, 0, 0, 1350); shade.addColorStop(0, '#1a0f1ed0'); shade.addColorStop(.32, '#1a0f1e00'); shade.addColorStop(.75, '#1a0f1e00'); shade.addColorStop(1, '#1a0f1ee0'); g.fillStyle = shade; g.fillRect(0, 0, 1080, 1350);
    const say = (s, size, y, color) => { g.font = `700 ${size}px "LXGW WenKai","LXGW WenKai TC","Kaiti SC",serif`; g.textAlign = 'center'; g.fillStyle = color; g.fillText(s, 540, y); };
    say(t('我在元气小院', '我在元氣小院'), 58, 140, '#fff8ea'); say(t('找到彩蛋，收到红包！', '找到彩蛋，收到紅包！'), 88, 250, '#ffd98a'); say(t('是什么？我不能说。', '是什麼？我不能說。'), 50, 1130, '#fff8ea'); say(t('找到的人，可以找元元领取。', '找到的人，可以找元元領取。'), 50, 1200, '#fff8ea'); say('元元・八字命理　yuanbazi.com/yuan', 36, 1284, '#ffe9c0');
    c.toBlob(b => { file = b && new File([b], 'yuanbazi-hongbao.jpg', { type: 'image/jpeg' }); }, 'image/jpeg', .92);
  }
  $('.save').onclick = () => { if (!file) return;
    const save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); };
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') save(); }); else save(); };

  function firework(x, y, z, color, wait) {
    const flash = glow(color, 5, x, y, z, 0), RAYS = 34, TAIL = 5, N = RAYS * TAIL, at = new Float32Array(N * 3), dir = Array.from({ length: RAYS }, () => new THREE.Vector3().randomDirection().multiplyScalar(2.6 + Math.random() * 1.1)), tint = new Float32Array(N * 3).map((_, i) => (1 - (i / 3 % TAIL | 0) / TAIL) ** 1.6), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(at, 3)); geo.setAttribute('color', new THREE.BufferAttribute(tint, 3));
    const dots = new THREE.Points(geo, new THREE.PointsMaterial({ color, map: flash.material.map, vertexColors: true, size: .55, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); dots.position.set(x, y, z); dots.visible = false; dots.frustumCulled = false; scene.add(dots);
    let s = -wait; fx.push(dt => { s += dt; if (s < 0) return false; dots.visible = true; 
      dir.forEach((d, i) => { for (let j = 0; j < TAIL; j++) { const u = Math.max(0, s - j * .07), r = 1 - Math.exp(-u * 2.2), k = (i * TAIL + j) * 3; at[k] = d.x * r; at[k + 1] = d.y * r - u * u * .28; at[k + 2] = d.z * r; } }); geo.attributes.position.needsUpdate = true;
      dots.material.opacity = Math.max(0, 1 - s / 2.6); flash.material.opacity = Math.max(0, .7 - s * 1.6);
      if (s < 2.6) return false; scene.remove(dots, flash); geo.dispose(); dots.material.dispose(); flash.material.dispose(); return true; });
  }
  function wake() {
    awake = busy = true; count('do:cat', true); look(true); chime();
    move(1.6, k => { const s = Math.sin(k * Math.PI); catFig.scale.set(1 + s * .1, 1 + s * .2, 1 + s * .06); catFig.position.y = base + s * .05; }); // a long stretch
    say(t('喵。你找到我了。', '喵。你找到我了。'), 4000);
    const { x, z } = cat.position, words = [...t('福喜乐安财顺', '福喜樂安財順')]; let s = 0, step = 0;
    fx.push(dt => { s += dt;
      if (step === 0 && s > 2.4) { step = 1; night(); }
      if (step === 1 && s > 3) { step = 2; gaze(true); // look up over the flower field, where the sky is open
        words.forEach((w, i) => lantern(w, x + 8 + (i % 3) * 1.4, 1.4 + (i % 2) * 1.3, z + 3 + (i - 2.5) * 1.2, 1.25, i * .35, .85));
        [0xffc24a, 0xff7a5a, 0xffe6a0, 0xff9ab0, 0xffc24a, 0xff7a5a, 0xffe6a0, 0xffc24a].forEach((c, i) => firework(x + 15, 6.5 + (i % 3) * 1.7, z + 3.2 + [-3, 2.5, -.5, 3.5, -3.8, 1, -2, 2][i], c, .4 + i * .6)); }
      if (step === 2 && s > 6.6) { step = 3; picture(); }
      if (s < 10) return false; gaze(false); busy = false; show(); return true; });
    setTimeout(() => { awake = false; taps = 0; look(false); day(); }, 60000);
  }
  function show() { $('b').textContent = LINES[Math.random() * LINES.length | 0]; box.hidden = false; gift(); }

  return () => { // one tap on the cat
    if (busy) return; if (awake) return show();
    if (Date.now() - last > 20000) taps = 0; last = Date.now(); taps++;
    if (taps === 3) return wake();
    purr(); move(.7, k => { catFig.rotation.z = Math.sin(k * Math.PI * (taps === 1 ? 4 : 2)) * (taps === 1 ? .035 : .1) * (1 - k); });
    say(taps === 1 ? t('呼噜呼噜……别吵。', '呼嚕呼嚕……別吵。') : t('再睡五分钟……', '再睡五分鐘……'), 3500);
  };
}
