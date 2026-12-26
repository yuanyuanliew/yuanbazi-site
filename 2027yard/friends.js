// Other visitors who are in the courtyard right now. Sends only: which flower name, a self-chosen name if any, where, which pose. Nothing is stored.
// If the connection fails the courtyard simply stays as it was. Server: Qimen-Chart-Tool/tool/yard/worker.js
const COATS = [0xe2a05c,0x7fa8c9,0xd98a9c,0xc9b458,0x9a7fb8,0x5f9ea0,0xe08a6a,0x8c9b5a,0xb77f6a], HAIR = [0x4a302a,0x5a3a2e,0x6b5348], BUNS = [[[0,.52,-.08]],[[-.36,.38,-.05],[.36,.38,-.05]],[[0,.4,-.34]]];
const POSE = {hands:1,bench:2,hall:3,bow:4};
export function friends({scene,person,nameTag,palms,floorY,armPose,names,mine,myName,start,me,pose,moved,onHere,onCome,onSky,onHi,teaStand=[]}){
 const local = location.hostname==='localhost', url = local ? new URLSearchParams(location.search).get('room') : location.hostname==='yuanbazi.com' && 'wss://yard.yuanbazi.com/ws';
 const here = new Map(), spare = []; let ws = null, tries = 0, timer = 0, sent = '', next = 0;
 const body = () => { const k = spare.length ? null : here.size; if(k===null) return spare.pop(); const p = person(COATS[k%COATS.length],0xfff0d0,HAIR[k%3],BUNS[k%3]); p.root.scale.setScalar(.95); p.palms = palms.clone(); p.body.add(p.palms); p.tag = nameTag(p,''); p.step = 0; return p; };
 const call = (p,n) => { p.name = p.tag.text = n; p.tag.write(n); };
 const add = o => { if(here.has(o.i)) return; const p = body(); call(p,o.m||names[o.n]||names[0]); p.to = o; p.n = o.n; if(o.x===0 && o.z===17) [o.x,o.z] = start(o.n); p.root.position.set(o.x,floorY(o.x,o.z),o.z); p.root.rotation.y = Math.PI; scene.add(p.root); here.set(o.i,p); onHere(here.size+1); return p; };
 const drop = i => { const p = here.get(i); if(!p) return; here.delete(i); scene.remove(p.root); spare.push(p); onHere(here.size+1); };
 const empty = () => [...here.keys()].forEach(drop);
 function join(){ if(!url || ws || document.hidden) return; const s = ws = new WebSocket(url+'?n='+mine+(myName()?'&m='+encodeURIComponent(myName()):''));
  s.onopen = () => { tries = 0; sent = ''; };
  s.onmessage = e => { if(s!==ws) return; const m = JSON.parse(e.data);
   if(m.all){ empty(); m.all.forEach(add); } else if(m.on){ const p = add(m.on); if(p) onCome(p.name); } else if(m.off) drop(m.off);
   else if(m.nm){ const p = here.get(m.nm[0]); if(p) call(p,m.nm[1]); }
   else if(m.at){ const p = here.get(m.at[0]); if(p) p.to = {x:m.at[1],z:m.at[2],p:m.at[3]}; } else if(m.hi){ const p = here.get(m.hi); if(p){ p.look = 4; onHi(p.name,m.hi); } } else if(m.sky){ const p = here.get(m.sky); if(p) onSky(p.name); } };
  s.onclose = () => { if(s!==ws) return; ws = null; empty(); if(tries<4) timer = setTimeout(join,4000*3**tries++); }; }
 const leave = () => { clearTimeout(timer); const s = ws; ws = null; s?.close(); empty(); };
 let away = 0; document.addEventListener('visibilitychange',() => { clearTimeout(away); if(document.hidden) away = setTimeout(leave,20000); else { tries = 0; join(); } });
 addEventListener('pagehide',leave); addEventListener('pageshow',e => { if(e.persisted) join(); });
 setTimeout(join,2500);
 return {
  hi(id){ if(ws?.readyState===1) ws.send(JSON.stringify({hi:id})); },
  rename(n){ if(ws?.readyState===1) ws.send(JSON.stringify({nm:n})); },
  sky(){ if(ws?.readyState===1) ws.send('{"sky":1}'); },
  size: () => here.size, list: here,
  at: (x,z,r) => [...here.values()].some(p => Math.hypot(p.to.x-x,p.to.z-z)<r), // is somebody there, or on the way there
  // standing inside somebody: the nearest free spot beside them. Both sides do this, so from the very same spot they look left and right
  apart(x,z,turn){ const all = [...here.values()], p = all.find(p => Math.hypot(x-p.to.x,z-p.to.z)<.8); if(!p) return; const dx = x-p.to.x, dz = z-p.to.z, a = turn*.9+(Math.hypot(dx,dz)>.05 ? Math.atan2(dz,dx) : p.n===mine ? Math.random()*6.28 : mine<p.n ? 0 : Math.PI);
   for(const r of [.4,.7,1,1.4,1.9,2.5]) for(let i=0;i<12;i++){ const b = a+(i%2?1:-1)*Math.ceil(i/2)*.524, X = x+Math.cos(b)*r, Z = z+Math.sin(b)*r; if(!all.some(p => Math.hypot(X-p.to.x,Z-p.to.z)<.85)) return [X,Z]; } },
  update(dt,now){
   if(ws?.readyState===1 && now>next){ next = now+.35; const t = JSON.stringify({x:+me.position.x.toFixed(2),z:+me.position.z.toFixed(2),p:POSE[pose()]||0}); if(t!==sent){ ws.send(t); sent = t; } }
   for(const p of here.values()){ const o = p.root, dx = p.to.x-o.position.x, dz = p.to.z-o.position.z, d = Math.hypot(dx,dz), sit = p.to.p===2||p.to.p===3; let walk = 0;
    if(d>9 || (sit && d<.6)){ o.position.x = p.to.x; o.position.z = p.to.z; }
    else if(d>.05){ const k = Math.min(1,dt*Math.max(3.2,d*2.2)/d); o.position.x += dx*k; o.position.z += dz*k; p.step += dt*9; walk = Math.sin(p.step); const a = Math.atan2(dx,dz)-o.rotation.y; o.rotation.y += Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*10); }
    if(sit && d<.6) o.rotation.y = p.to.p===3?Math.PI:0;
    if(p.look>0 && !walk){ p.look -= dt; if(!sit){ const a = Math.atan2(me.position.x-o.position.x,me.position.z-o.position.z)-o.rotation.y; o.rotation.y += Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*6); } } // turns to whoever they greet
    const y = p.to.p===2?.02:floorY(o.position.x,o.position.z); o.position.y += (y-o.position.y)*Math.min(1,dt*12);
    p.tag.visible = o.position.distanceTo(me.position)<14; // names do not shine through far walls
    const drinking = !walk && !p.to.p && teaStand.some(([x,z]) => Math.hypot(p.to.x-x,p.to.z-z)<.3); // standing in line for tea: face the front, cup hands
    if(drinking && !(p.look>0)) o.rotation.y += Math.atan2(Math.sin(-o.rotation.y),Math.cos(-o.rotation.y))*Math.min(1,dt*6);
    const together = !walk && (drinking || p.to.p>0 && p.to.p<4); armPose(p.arms,together,walk); p.palms.visible = together;
    p.legs[0].rotation.x = p.to.p===2&&!walk?-1.25:walk*.6; p.legs[1].rotation.x = p.to.p===2&&!walk?-1.25:-walk*.6;
    p.body.position.y = p.to.p===3&&!walk?-.38:Math.abs(walk)*.1; p.body.rotation.x += ((p.to.p===4?.85:0)-p.body.rotation.x)*Math.min(1,dt*5); p.face(); } }
 }; }
