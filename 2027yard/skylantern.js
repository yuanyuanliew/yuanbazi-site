// a sky lantern with a real body: turned to the outline of the painting, the painting wrapped round it,
// a bamboo ring at the open mouth and warm paper inside. Sizes match the flat picture it replaces (1.3 tall).
import * as T from 'https://unpkg.com/three@0.170.0/build/three.module.js';
// [distance from the top, half width of the painting there] as fractions of its height and width
const SHAPE = [[0,.02],[.035,.2],[.07,.3],[.142,.39],[.212,.445],[.285,.482],[.357,.495],[.43,.492],[.5,.467],[.57,.44],[.64,.41],[.71,.372],[.79,.325],[.86,.28]];
const half = t => { let i = 1; while(i<SHAPE.length-1 && SHAPE[i][0]<t) i++; const [a,p] = SHAPE[i-1], [b,q] = SHAPE[i]; return p+(q-p)*Math.min(1,Math.max(0,(t-a)/(b-a))); };
const H = 1.3, at = (t,W,out=0) => new T.Vector2(half(t)*W+out,(.5-t)*H);
function body(W){ const g = new T.LatheGeometry(SHAPE.map(([t]) => at(t,W)).reverse(),32), p = g.attributes.position, uv = g.attributes.uv, col = [];
 for(let i=0;i<p.count;i++){ const t = .5-p.getY(i)/H, r = Math.hypot(p.getX(i),p.getZ(i))||1e-6, s = p.getX(i)/r, c = Math.abs(p.getZ(i)/r);
  const row = t*.93; uv.setXY(i,.5+s*half(row)*.95,1-row); const k = .62+.38*Math.sqrt(c); col.push(k,k,k); } // the sides fall into shade, so it reads as round
 g.setAttribute('color',new T.Float32BufferAttribute(col,3)); return g; }
const inkBand = W => new T.LatheGeometry(Array.from({length:9},(_,i) => at(.66-i*.05,W,.014)),16,-.78,1.56);
const ring = new T.TorusGeometry(1,.075,8,32), wire = new T.CylinderGeometry(.008,.008,2,5), geos = {};
export function skyLanternBody(map,ink,aspect){ const W = H*aspect, g = geos[aspect] ||= {body:body(W),ink:inkBand(W)}, group = new T.Group(), mats = [];
 const mat = o => { const m = new T.MeshBasicMaterial({fog:false,...o}); mats.push(m); return m; };
 const add = (geo,m) => { const mesh = new T.Mesh(geo,m); group.add(mesh); return mesh; };
 add(g.body,mat({color:0xc9601c,side:T.BackSide})); add(g.body,mat({map,vertexColors:true,alphaTest:.5}));
 add(g.ink,mat({map:ink,transparent:true,depthWrite:false}));
 const r = half(.86)*W, y = (.5-.86)*H, rim = add(ring,mat({color:0xd9a05a})); rim.rotation.x = Math.PI/2; rim.position.y = y; rim.scale.setScalar(r);
 const bars = mat({color:0x8a4a24}); for(const turn of [.8,-.8]){ const b = add(wire,bars); b.rotation.set(Math.PI/2,0,turn); b.position.y = y-.01; b.scale.y = r; }
 // solid until it starts to fade, so ribbons and blossom in front of it cover it properly
 const fade = left => mats.forEach(m => { m.opacity = left; if(left<1 && !m.transparent){ m.transparent = true; m.alphaTest = 0; m.needsUpdate = true; } });
 return {group,mats,fade}; }
