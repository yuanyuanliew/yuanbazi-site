// Solid bodies for the courtyard: trees, pavilion, lamps, tea corner. Shared by /2027yard/ and /zh-hant/2027yard/.
// Everything here stays put while the visitor walks around it. Each piece is merged into one or two meshes to stay light on phones.
import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';
import {size,parts} from '/2027yard/lights-parts.js?v=2';
import {statue as statueParts} from '/2027yard/statue-model.js?v=2';

const V = (x,y,z) => new THREE.Vector3(x,y,z), C = c => new THREE.Color(c), TAU = Math.PI*2;
let seed = 7; const rnd = (a=0,b=1) => { seed = (seed*16807)%2147483647; return a+(b-a)*(seed-1)/2147483646; }; // same shapes on every visit
const RED = 0xb8352c, GOLD = 0xe0a63e, STONE = 0xc9a98a, PALE = 0xdcc2a4, WOOD = 0x8f4630, SLATE = 0x575a6b, TILE = 0xb8433a, LEAF = 0x86a63a, CREAM = 0xf0e0c4;

// painted look: a little of each colour glows by itself, so the shaded side never goes grey
const lit = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide});
lit.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor.rgb*.3;'); };
const bright = new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});

function merge(list,withUv){ const pos = [], nor = [], extra = []; for(const g of list){ pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); extra.push(...g.attributes[withUv?'uv':'color'].array); }
 const m = new THREE.BufferGeometry(); m.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); m.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); m.setAttribute(withUv?'uv':'color',new THREE.Float32BufferAttribute(extra,withUv?2:3)); return m; }

// collects coloured parts, then hands back merged geometry
class Kit {
 constructor(){ this.lit = []; this.bright = []; }
 // o: r rotation [x,y,z], s scale, g second colour at the top, b glows
 p(geo,color,x=0,y=0,z=0,o={}){ const g = geo.index ? geo.toNonIndexed() : geo.clone(), p = g.attributes.position, a = C(color), b = C(o.g??color), c = new THREE.Color(), col = [];
  g.computeBoundingBox(); const lo = g.boundingBox.min.y, h = g.boundingBox.max.y-lo||1; for(let i=0;i<p.count;i++){ c.lerpColors(a,b,(p.getY(i)-lo)/h); col.push(c.r,c.g,c.b); }
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); const s = o.s??1;
  g.applyMatrix4(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r||[0,0,0]),'YXZ')),Array.isArray(s)?V(...s):V(s,s,s))); this[o.b?'bright':'lit'].push(g); return this; }
 geos(){ return this.done ||= [[this.lit,lit],[this.bright,bright]].filter(([l]) => l.length).map(([l,m]) => [merge(l),m]); }
 group(parent,x=0,y=0,z=0,turn=0,scale=1){ const g = new THREE.Group(); for(const [geo,m] of this.geos()) g.add(new THREE.Mesh(geo,m)); g.position.set(x,y,z); g.rotation.y = turn; g.scale.setScalar(scale); parent.add(g); return g; }
}
const B = (w,h,d) => new THREE.BoxGeometry(w,h,d), Y = (a,b,h,n=14) => new THREE.CylinderGeometry(a,b,h,n), S = (r,d=2) => new THREE.SphereGeometry(r,8*d,5*d), D = (r,t,n=18) => new THREE.TorusGeometry(r,t,6,n);
const U = (pts,r,n=14,s=6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))),n,r,s);
const petal = (() => { const rows = [[0,.1],[.3,.27],[.62,.29],[.85,.17],[1,0]], pos = [], idx = []; rows.forEach(([t,w]) => { for(const s of [-1,0,1]) pos.push(s*w,t,-.3*t*t-(s?.09*w/.3:0)); }); for(let j=0;j<4;j++) for(let i=0;i<2;i++){ const a = j*3+i; idx.push(a,a+1,a+3,a+3,a+1,a+4); }
 const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g; })();

// ---------- shared pieces ----------
function lotus(k,x,y,z,s,inner,outer,b=true,rings=[[8,.3,.8],[9,.75,1],[9,1.2,1.05]]){ rings.forEach(([n,tilt,l],j) => { for(let i=0;i<n;i++) k.p(petal,inner,x,y,z,{r:[tilt,(i+j*.5)/n*TAU,0],s:[s*l*.95,s*l,s*l],g:outer,b}); }); }
function tassel(k,x,y,z,s,c=0xe9b44a){ k.p(S(.035,1),GOLD,x,y,z,{s}); k.p(Y(.03,.075,.3,10),c,x,y-.18*s,z,{s}); }
function knot(k,x,y,z,s){ for(const [dx,dy] of [[.05,0],[-.05,0],[0,.05],[0,-.05]]) k.p(D(.05,.016,10),0xd23a32,x+dx*s,y+dy*s,z,{s}); }
function redLamp(k,x,y,z,r,big=false){ k.p(S(r,big?3:2),0xf5603a,x,y,z,{s:[1,.84,1],g:0xc9241c,b:1}); for(const e of [-1,1]) k.p(Y(r*.46,r*.46,r*.2,14),GOLD,x,y+e*r*.84,z);
 if(big) for(let i=0;i<10;i++) k.p(U([[0,-r*.82,r*.3],[0,-r*.45,r*.87],[0,0,r*1.02],[0,r*.45,r*.87],[0,r*.82,r*.3]],.014,12,5),GOLD,x,y,z,{r:[0,i/10*TAU,0]});
 k.p(Y(r*.36,r*.42,r*.5,14),0xf0b946,x,y-r*1.15,z); }
// a tiled roof on n sides: prof is [[radius,height]...] from eave to top, corners sweep up
function roof(k,n,off,prof,lift,tile,ribs,ribR,ridgeR,sx=1,sz=1){ const c = new THREE.CatmullRomCurve3(prof.map(([r,y]) => V(r,y,0))), rows = 9, cols = 8;
 const at = (i,u,t,up=0) => { const q = c.getPoint(t), a = off+i/n*TAU, b = off+(i+1)/n*TAU, e = Math.abs(2*u-1)**4*lift*(1-t)**3; return [(Math.cos(a)*(1-u)+Math.cos(b)*u)*q.x*(1+e*.25)*sx,q.y+e+up,(Math.sin(a)*(1-u)+Math.sin(b)*u)*q.x*(1+e*.25)*sz]; };
 for(let i=0;i<n;i++){ const pos = [], idx = []; for(let j=0;j<=rows;j++) for(let m=0;m<=cols;m++) pos.push(...at(i,m/cols,j/rows)); for(let j=0;j<rows;j++) for(let m=0;m<cols;m++){ const a = j*(cols+1)+m, b = a+cols+1; idx.push(a,b,a+1,a+1,b,b+1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); k.p(g,tile);
  for(let m=0;m<ribs;m++){ const u = (m+.5)/ribs, end = .2+.78*(1-Math.abs(2*u-1)); k.p(U([0,.33,.66,1].map(t => at(i,u,t*end,ribR*.5)),ribR,8,6),tile); k.p(S(ribR*1.25,1),tile,...at(i,u,0,ribR*.5)); }
  const e = at(i,0,0,ridgeR), a = off+i/n*TAU, r = ridgeR*3; k.p(U([[e[0]+Math.cos(a)*r*.6,e[1]+r*1.5,e[2]+Math.sin(a)*r*.6],[e[0]+Math.cos(a)*r,e[1]+r*.6,e[2]+Math.sin(a)*r],...[0,.25,.5,.75,1].map(t => at(i,0,t,ridgeR))],ridgeR,18,7),GOLD); k.p(S(ridgeR*1.6,1),GOLD,e[0]+Math.cos(a)*r*.5,e[1]+r*1.5,e[2]+Math.sin(a)*r*.5);
  k.p(U([0,.25,.5,.75,1].map(u => at(i,u,0,-ridgeR)),ridgeR*.8,10,6),0x9c352c); } }
// lattice panel, width w, height h, centred
function lattice(k,x,y,z,w,h,turn,c=RED,t=.035){ const put = (dx,dy,a,b) => k.p(B(a,b,t),c,x+Math.cos(turn)*dx,y+dy,z-Math.sin(turn)*dx,{r:[0,turn,0]}); for(const e of [-1,1]){ put(0,e*h/2,w,t); put(e*w/2,0,t,h); put(e*w*.3,0,t,h); put(e*w*.16,h*.18,w*.28,t); put(e*w*.4,-h*.12,w*.2,t); } put(0,-h*.18,w*.36,t); put(0,.34*h,t,h*.32); }

// ---------- trees ----------
let bark; const fold = v => 1-Math.abs((v%2+2)%2-1);
// a limb: a tube whose thickness follows rad(t); ridges twist around it. Bark is a piece cut from the wish tree painting (bark.webp).
function limb(pts,rad,n=9,ridge=0,rows=10){ const c = new THREE.CatmullRomCurve3(pts), f = c.computeFrenetFrames(rows), pos = [], uv = [], idx = [];
 for(let j=0;j<=rows;j++){ const t = j/rows, p = c.getPointAt(t); for(let i=0;i<=n;i++){ const a = i/n*TAU, r = rad(t)*(1+ridge*Math.cos(6*a+t*5)), q = p.clone().addScaledVector(f.normals[j],Math.cos(a)*r).addScaledVector(f.binormals[j],Math.sin(a)*r);
   pos.push(q.x,q.y,q.z); uv.push(.01+.98*fold(i/n*4),.99-.98*fold(t*1.6)); } }
 for(let j=0;j<rows;j++) for(let i=0;i<n;i++){ const a = j*(n+1)+i, b = a+n+1; idx.push(a,a+1,b,b,a+1,b+1); }
 const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); return g.toNonIndexed(); }
const flower = (() => { const fp = [], fc = [], deep = C(0xe8607c), edge = C(0xffd0d6), yolk = C(0xffc93c), put = (x,y,z,c) => { fp.push(x,y,z); fc.push(c.r,c.g,c.b); };
 for(let k=0;k<5;k++){ const at = u => { const a = k*1.2566+u*.66, r = 1-.5*Math.abs(u)**3-.1*Math.exp(-u*u*18); return [Math.cos(a)*r,Math.sin(a)*r,.3*r*r+k*.012]; }; for(let j=0;j<6;j++){ put(0,0,0,deep); put(...at(j/3-1),edge); put(...at((j+1)/3-1),edge); } }
 for(let j=0;j<6;j++){ const a = j*1.0472, b = a+1.0472; put(0,0,.2,yolk); put(Math.cos(a)*.2,Math.sin(a)*.2,.09,yolk); put(Math.cos(b)*.2,Math.sin(b)*.2,.09,yolk); }
 const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(fp,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(fc,3)); return g; })();
const leaf = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,.3,.5,.1,0,.5,0, 0,.5,0,.3,.5,.1,0,1.1,.12, 0,0,0,0,.5,0,-.3,.5,.1, 0,.5,0,0,1.1,.12,-.3,.5,.1],3)); g.computeVertexNormals(); return g; })();
const leafMat = new THREE.MeshStandardMaterial({color:0x8fae3e,emissive:0x8fae3e,emissiveIntensity:.25,roughness:.8,side:THREE.DoubleSide});
function many(T,geo,m,list,size,tints){ const o = new THREE.Object3D(), Z = V(0,0,1), im = new THREE.InstancedMesh(geo,m,list.length);
 list.forEach(([p,d,s],i) => { o.position.copy(p); o.quaternion.setFromUnitVectors(Z,d.clone().add(V(rnd(-.4,.4),rnd(-.4,.4),rnd(-.4,.4))).normalize()); o.rotateZ(rnd(0,TAU)); o.scale.setScalar(s||rnd(...size)); o.updateMatrix(); im.setMatrixAt(i,o.matrix); if(tints) im.setColorAt(i,C(tints[rnd()*tints.length|0]).multiplyScalar(.86+.14*d.y)); }); im.computeBoundingSphere(); T.add(im); }
// hundreds of five-petal flowers over the blobs [x,y,z,r]; density is flowers per unit of r²
function blossom(T,k,blobs,density,size,tints,extra=[],fill=.86){ const list = [...extra], leaves = []; for(const b of blobs){ k.p(S(b[3]*fill,2),0xd0607a,b[0],b[1],b[2],{g:0xe88498}); const n = Math.round(density*b[3]**2);
  for(let i=0;i<n;i++){ const y = 1-2*(i+.5)/n, r = Math.sqrt(1-y*y), a = i*2.39996, d = V(Math.cos(a)*r,y,Math.sin(a)*r), p = V(b[0],b[1],b[2]).addScaledVector(d,b[3]*rnd(.88,1.02)); if(blobs.some(o => o!==b && Math.hypot(p.x-o[0],p.y-o[1],p.z-o[2])<o[3]*.86)) continue; list.push([p,d]); if(rnd()<.2) leaves.push([p,d]); } }
 many(T,flower,bright,list,size,tints); many(T,leaf,leafMat,leaves,[size[0],size[1]*.95]); }

export function wishTree(scene,map,x,z){ bark ||= new THREE.MeshStandardMaterial({map,emissive:0x6b3a20,emissiveIntensity:.3,roughness:.9,side:THREE.DoubleSide});
 seed = 7; const T = new THREE.Group(), k = new Kit(), wood = [], extra = []; T.position.set(x,0,z); scene.add(T);
 k.p(Y(2.05,2.1,.42,40),STONE,0,.21); k.p(Y(2.14,2.14,.13,40),PALE,0,.46); k.p(B(.34,.36,1.3),PALE,2.2,.18); k.p(B(.34,.18,1.3),STONE,2.5,.09); for(const e of [-.75,.75]) k.p(B(.72,.44,.2),PALE,2.32,.22,e);
 wood.push(limb([V(0,.4,0),V(.12,1.2,.1),V(-.1,2.1,-.06),V(.05,3.1,0)],t => .47+.62*(1-t)**5+.1*t,42,.1,26));
 for(let i=0;i<8;i++){ const a = i/8*TAU+.3, l = rnd(1.35,1.75), b = a+rnd(-.35,.35); wood.push(limb([V(Math.cos(a)*.45,1.05,Math.sin(a)*.45),V(Math.cos(a)*.85,.68,Math.sin(a)*.85),V(Math.cos(b)*l,.5,Math.sin(b)*l)],t => .24*(1-t)+.04,8,0,8)); }
 const blobs = [[0,4.35,0,1.25],[.1,5.1,0,.95]]; for(let i=0;i<8;i++){ const a = i/8*TAU+.2; blobs.push([Math.cos(a)*1.95,3.75+(i%2?.22:-.12),Math.sin(a)*1.95,i%2?.9:1]); } for(let i=0;i<5;i++){ const a = i/5*TAU; blobs.push([Math.cos(a)*1.1,4.6,Math.sin(a)*1.1,.98]); }
 blobs.slice(2,10).forEach(([x,y,z]) => wood.push(limb([V(x*.08,2.35,z*.08),V(x*.42,2.95,z*.42),V(x*.8,3.15,z*.8),V(x*1.05,y,z*1.05)],t => .25*(1-t)+.06,9,.05)));
 // the low planting round the trunk is painted flowers, set by the page
 blossom(T,k,blobs,95,[.19,.35],[0xfff4f2,0xffe4e4,0xffd2d6,0xffc2c9],extra);
 for(let i=0;i<15;i++){ const a = i/15*TAU+.12, r = [2.3,1.75,2.55][i%3], x = Math.cos(a)*r, z = Math.sin(a)*r, y = i%3?2.5:2.55, turn = Math.PI/2-a; k.p(Y(.012,.012,.9,5),RED,x,y+.5,z);
 } // what hangs on each string is painted art, set by the page
 // the lamps either side of the steps are the owner's painted lotus lamp, set by the page
 T.add(new THREE.Mesh(merge(wood,true),bark)); k.group(T); return T; }

// the garden cherry: leaning trunk, open branches, rocks at the foot. Built once, then copied.
let cherry; export function tree(scene,x,z,s,turn){ if(!cherry){ seed = 21; cherry = new THREE.Group(); const k = new Kit(), wood = [];
  wood.push(limb([V(0,-.05,0),V(-.25,.6,.05),V(.12,1.25,.1),V(.05,2,0)],t => .24+.3*(1-t)**4,26,.11,18));
  for(let i=0;i<6;i++){ const a = i/6*TAU+.5, l = rnd(.7,1.05); wood.push(limb([V(Math.cos(a)*.2,.4,Math.sin(a)*.2),V(Math.cos(a)*.5,.14,Math.sin(a)*.5),V(Math.cos(a)*l,.01,Math.sin(a)*l)],t => .13*(1-t)+.03,7,0,6)); }
  const blobs = [[0,3.75,0,.78],[.5,3.45,.4,.62],[-.55,3.4,-.35,.66]]; for(let i=0;i<7;i++){ const a = i/7*TAU+.4, r = rnd(1.25,1.6), y = rnd(2.35,3.05); blobs.push([Math.cos(a)*r,y,Math.sin(a)*r,rnd(.5,.66)]); wood.push(limb([V(0,1.6+rnd(0,.3),0),V(Math.cos(a)*r*.45,2.1,Math.sin(a)*r*.45),V(Math.cos(a)*r,y,Math.sin(a)*r)],t => .15*(1-t)+.035,7,.05,8)); }
  wood.push(limb([V(.05,1.9,0),V(-.05,2.7,.05),V(0,3.6,0)],t => .2*(1-t)+.05,8,.05,8)); const extra = [];
  for(const [a,r] of [[.4,.3],[1.3,.2],[2.7,.27],[3.6,.18],[5,.24]]){ k.p(S(r,2),0xa89a90,Math.cos(a)*1.05,r*.4,Math.sin(a)*1.05,{s:[1.25,.8,1],g:0xc9bbae,r:[0,a,0]}); const b = a+.4; k.p(S(.2,2),LEAF,Math.cos(b)*.95,.1,Math.sin(b)*.95,{s:[1,.7,1]}); for(let j=0;j<2;j++){ const d = V(rnd(-1,1),1,rnd(-1,1)).normalize(); extra.push([V(Math.cos(b)*.95,.12,Math.sin(b)*.95).addScaledVector(d,.2),d,.1]); } }
  blossom(cherry,k,blobs,190,[.16,.28],[0xffe6ea,0xffc2ce,0xff9fb4,0xff8aa4],extra,.72); cherry.add(new THREE.Mesh(merge(wood,true),bark)); k.group(cherry); }
 const t = cherry.clone(); t.position.set(x,0,z); t.rotation.y = turn; t.scale.setScalar(s); scene.add(t); return t; }

// ---------- buildings and lamps ----------
export function pavilion(scene,x,z,turn=0){ const k = new Kit(), corner = i => [Math.cos(i*TAU/6),Math.sin(i*TAU/6)];
 k.p(Y(1.92,2,.34,6),STONE,0,.17,0,{r:[0,Math.PI/6,0]}); k.p(Y(2.02,2.02,.08,6),PALE,0,.36,0,{r:[0,Math.PI/6,0]}); [[.27,1.85],[.18,2.1],[.09,2.35]].forEach(([h,d]) => k.p(B(1.25,h,.3),PALE,0,h/2,d)); for(const e of [-1,1]) k.p(B(.16,.32,.85),STONE,e*.71,.16,2.05);
 for(let i=0;i<6;i++){ const [a,b] = corner(i), [c,d] = corner(i+1), R = 1.6, mx = (a+c)/2*R, mz = (b+d)/2*R, t = Math.atan2(-(d-b),c-a);
  k.p(Y(.1,.1,2.15,14),RED,a*R,1.45,b*R); k.p(Y(.13,.17,.16,14),GOLD,a*R,.47,b*R); k.p(Y(.12,.12,.07,14),GOLD,a*R,2.36,b*R); k.p(B(R,.17,.13),RED,mx,2.48,mz,{r:[0,t,0]}); k.p(B(R*.98,.03,.15),GOLD,mx,2.38,mz,{r:[0,t,0]}); lattice(k,mx,2.23,mz,R*.86,.22,t);
  if(i!==1) lattice(k,mx,.72,mz,R*.86,.46,t); k.p(Y(.008,.008,.22,5),RED,a*1.82,2.36,b*1.82); redLamp(k,a*1.82,2.12,b*1.82,.14); tassel(k,a*1.82,1.93,b*1.82,.5,0xd23a32); }
 roof(k,6,0,[[2.2,2.5],[1.6,2.72],[1,3.05],[.5,3.5],[.12,3.95]],.3,SLATE,7,.055,.06); k.p(Y(.12,.24,.14,14),GOLD,0,3.97); k.p(S(.2,2),GOLD,0,4.2); k.p(S(.06,1),GOLD,0,4.42); return k.group(scene,x,0,z,turn); }

let lampKit; export function stoneLamp(scene,x,z,turn=0){ if(!lampKit){ const k = lampKit = new Kit(); k.p(B(.66,.1,.66),STONE,0,.05); k.p(B(.52,.3,.52),PALE,0,.24); k.p(B(.62,.07,.62),STONE,0,.42); k.p(B(.38,.42,.38),0xffb84d,0,.67,0,{g:0xffe69a,b:1});
  for(let i=0;i<4;i++){ const t = i*Math.PI/2, sx = Math.sin(t), cx = Math.cos(t); k.p(B(.05,.46,.05),RED,.2*(cx+sx),.68,.2*(cx-sx)); lattice(k,sx*.2,.67,cx*.2,.36,.38,t,0x8f2f26,.022); k.p(D(.085,.016,14),STONE,sx*.262,.25,cx*.262,{r:[0,t,0]}); k.p(B(.44,.04,.05),GOLD,sx*.2,.9,cx*.2,{r:[0,t,0]}); }
  roof(k,4,Math.PI/4,[[.58,.92],[.4,1],[.22,1.12],[.05,1.27]],.09,TILE,5,.024,.024); k.p(Y(.05,.08,.05,10),GOLD,0,1.28); k.p(S(.065,1),GOLD,0,1.36);
  for(const [a,r] of [[.2,.13],[2.3,.15],[3.9,.11]]){ k.p(S(r,2),0xb3a497,Math.cos(a)*.5,r*.4,Math.sin(a)*.5,{s:[1.2,.8,1]}); k.p(S(.12,1),LEAF,Math.cos(a+.5)*.5,.08,Math.sin(a+.5)*.5); k.p(S(.045,1),0xff9db0,Math.cos(a+.5)*.56,.18,Math.sin(a+.5)*.56); } }
 return lampKit.group(scene,x,0,z,turn); }

// hanging lotus lamp, 1.25 tall, centred on its own middle
const hangKits = [], HUES = [[0xffe7b8,0xf0608a],[0xffd98a,0xf07a35],[0xfff0b0,0xf7bd4c]];
export function hangLamp(scene,n,x,y,z,s=1){ const k = hangKits[n] ||= (() => { const k = new Kit(); k.p(Y(.01,.01,.14,5),RED,0,.56); k.p(D(.035,.01,10),GOLD,0,.47); k.p(Y(.03,.085,.09,12),GOLD,0,.4); lotus(k,0,.06,0,.32,HUES[n][0],HUES[n][1]); for(let i=0;i<7;i++) k.p(petal,0x5f8a34,0,.06,0,{r:[1.75,i/7*TAU,0],s:.2}); k.p(S(.04,1),GOLD,0,0); knot(k,0,-.13,0,1); tassel(k,0,-.26,0,1,n?0xe9b44a:0xd23a32); return k; })(); return k.group(scene,x,y,z,0,s); }

export function skyBase(scene,x,z){ const k = new Kit(); k.p(Y(.88,.92,.3,36),STONE,0,.15); k.p(Y(.95,.95,.06,36),PALE,0,.31); for(const r of [.72,.4]) k.p(D(r,.018,36),0xc9a988,0,.345,0,{r:[Math.PI/2,0,0]}); for(let i=0;i<14;i++) k.p(D(.07,.014,10),PALE,Math.sin(i/14*TAU)*.91,.15,Math.cos(i/14*TAU)*.91,{r:[0,i/14*TAU,0]});
 for(const [dx,dz,s,a,b] of [[.1,-.3,1,0xffa54a,0xd8352a],[-.35,0,.68,0xffd27a,0xffefc4],[.38,.14,.55,0xffa24a,0xd8352a]]){ const g = new THREE.LatheGeometry([[.13,0],[.19,.12],[.26,.34],[.25,.5],[.17,.62]].map(v => new THREE.Vector2(...v)),10); k.p(g,a,dx,.36,dz,{s,g:b,b:1}); k.p(D(.135,.018,14),0xb5762f,dx,.37,dz,{s,r:[Math.PI/2,0,0]}); }
 return k.group(scene,x,0,z); }

export function bench(scene,x,z){ const k = new Kit(); k.p(B(1.8,.07,.6),WOOD,0,.42); k.p(B(1.7,.07,.5),0x7a3826,0,.36); for(const e of [-1,1]){ for(const d of [-.24,.24]){ k.p(B(.12,.36,.1),WOOD,e*.8,.18,d); k.p(B(.18,.05,.14),0x7a3826,e*.82,.025,d); } k.p(U([[e*.84,.45,.26],[e*.88,.66,.24],[e*.87,.68,0],[e*.84,.82,-.27]],.045,14,7),WOOD); k.p(S(.065,1),WOOD,e*.88,.66,.26); k.p(B(.52,.09,.44),CREAM,e*.5,.49,.03); k.p(B(.05,.5,.05),WOOD,e*.84,.66,-.27); }
 lattice(k,0,.68,-.27,1.6,.36,0,WOOD,.04); k.p(U([[-.86,.88,-.27],[-.5,.92,-.27],[-.3,.99,-.27],[.3,.99,-.27],[.5,.92,-.27],[.86,.88,-.27]],.045,24,7),WOOD); lattice(k,0,.29,.24,1.3,.1,0,WOOD,.03); k.p(D(.05,.018,12),GOLD,0,.3,.28); return k.group(scene,x,0,z); }

export function teaSet(scene,x,z){ const k = new Kit(); k.p(Y(.66,.66,.06,36),WOOD,0,.78); k.p(D(.66,.03,36),0xa65a3c,0,.78,0,{r:[Math.PI/2,0,0]}); k.p(Y(.55,.55,.1,24),0x7a3826,0,.7); k.p(B(.34,.012,1.34),CREAM,0,.817); for(const e of [-1,1]) k.p(B(.34,.24,.012),CREAM,0,.7,e*.675);
 for(let i=0;i<4;i++){ const a = i*Math.PI/2+.785; k.p(B(.08,.7,.08),WOOD,Math.cos(a)*.46,.35,Math.sin(a)*.46); } k.p(D(.42,.025,24),WOOD,0,.22,0,{r:[Math.PI/2,0,0]});
 for(let i=0;i<4;i++){ const a = i*Math.PI/2+.785, x = Math.cos(a)*.98, z = Math.sin(a)*.98; k.p(Y(.2,.2,.05,18),WOOD,x,.42,z); k.p(Y(.21,.2,.07,18),CREAM,x,.47,z); k.p(Y(.21,.22,.05,18),0x7a3826,x,.03,z); for(let j=0;j<7;j++){ const b = j/7*TAU; k.p(U([[Math.cos(b)*.18,.04,Math.sin(b)*.18],[Math.cos(b)*.25,.22,Math.sin(b)*.25],[Math.cos(b)*.18,.41,Math.sin(b)*.18]],.022,6,5),WOOD,x,0,z); } k.p(D(.21,.012,18),GOLD,x,.05,z,{r:[Math.PI/2,0,0]});
  const c = i*Math.PI/2; k.p(Y(.07,.045,.075,12),0x8d4434,Math.cos(c)*.42,.86,Math.sin(c)*.42); k.p(Y(.06,.06,.01,12),0xd98a35,Math.cos(c)*.42,.896,Math.sin(c)*.42); k.p(Y(.1,.08,.015,14),0x7a3826,Math.cos(c)*.42,.825,Math.sin(c)*.42); }
 k.p(Y(.2,.2,.03,20),0x7a3826,.1,.83,-.12); k.p(S(.13,2),0x8d4434,.1,.94,-.12,{s:[1,.82,1]}); k.p(Y(.06,.07,.03,12),0x7a3826,.1,1.05,-.12); k.p(S(.025,1),0x7a3826,.1,1.08,-.12); k.p(U([[-.01,.92,-.12],[-.08,.95,-.12],[-.12,1.03,-.12]],.02,8,6),0x8d4434); k.p(D(.065,.016,14),0x8d4434,.25,.95,-.12);
 k.p(S(.08,2),CREAM,-.2,.9,-.2); k.p(Y(.035,.045,.05,10),CREAM,-.2,.98,-.2); for(const [dx,dy,dz] of [[-.14,.3,.02],[.06,.36,.05],[-.02,.24,-.1],[.14,.24,0]]){ k.p(U([[-.2,1,-.2],[-.2+dx*.5,1+dy*.6,-.2+dz*.5],[-.2+dx,1+dy,-.2+dz]],.008,6,5),0x6b3a20); for(let j=0;j<5;j++) k.p(petal,0xff8fa8,-.2+dx,1+dy,-.2+dz,{r:[1,j/5*TAU,0],s:.07,g:0xffdbe1}); }
 k.p(Y(.12,.09,.025,14),0xfaf0e0,0,.835,.2); for(const [dx,dz,c] of [[-.045,.2,0xf3bf4a],[.045,.2,0xf39aa8],[0,.25,0xf3bf4a],[0,.15,0xf39aa8]]) k.p(Y(.038,.038,.035,8),c,dx,.865,dz); return k.group(scene,x,0,z); }

// the good fortune stand: the original painting, cut into its parts and puffed up so each has real thickness (lights-parts.js)
export function fortune(scene,mat,x,z,turn){ const g = new THREE.Group(), k = new Kit(), Q = 4.6/1095, pos = [], uv = [], idx = [], side = [], CH = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
 const put = ([px,py,w,h,u,v,,grid],pz,flat,cross) => { const cx = (px+w/2-548)*Q, nx = w/8+1, ny = h/8+1; for(const f of flat?[Math.sign(pz)]:[1,-1]){ const base = pos.length/3; for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const dx = (px+i*8-548)*Q, d = f*CH.indexOf(grid[j*nx+i])*4*Q; pos.push(cross?cx+d:dx,(1078-py-j*8)*Q,cross?pz+dx-cx:pz+d); uv.push((u+i*8)/size[0],1-(v+j*8)/size[1]); }
   for(let j=0;j<ny-1;j++) for(let i=0;i<nx-1;i++){ const a = base+j*nx+i, b = a+nx; (cross?side:idx).push(a,b,a+1,a+1,b,b+1); } } };
 for(const p of parts){ const flat = !/[^0]/.test(p[7]), z = p[6]; put(p,z,flat); if(flat || z>.5) put(p,-z,flat); else put(p,z,flat,true); } // hanging things get a second copy turned a quarter, or the side view is a sliver // the plinth and peonies show on both sides
 const m = new THREE.BufferGeometry(); m.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); m.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); m.setIndex(idx); const face = new THREE.Mesh(m,mat), turned = m.clone(); turned.setIndex(side); const flank = new THREE.Mesh(turned,mat), eye = new THREE.Vector3(); flank.visible = false; g.add(face,flank);
 face.onBeforeRender = (r,s,camera) => { g.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld)); flank.visible = Math.abs(eye.x) > Math.abs(eye.z)*.7; }; // head on, the turned copies would show as a seam down each lantern
 // plinth and posts behind the painting
 k.p(B(4.42,.19,1.5),0x9c211d,0,.17); k.p(B(4.46,.05,1.54),GOLD,0,.29); k.p(B(3.3,.22,1.58),0x9c211d,0,.13); k.p(B(3.34,.05,1.59),GOLD,0,.265);
 for(const e of [-1,1]){ const px = e*1.51; k.p(Y(.135,.135,3.3,20),0xa5211d,px,1.95); for(const [y,r] of [[3.34,.17],[3.42,.155],[3.26,.155],[.36,.19]]) k.p(Y(r,r,.07,20),GOLD,px,y); }
 g.position.set(x,0,z); g.rotation.y = turn; scene.add(g); k.group(g); return g; }

// a lotus standing in the pond: open 1 = full bloom, 0 = bud; leaves float around it
export function lotusPlant(parent,x,y,z,s,open,turn){ const k = new Kit(), up = open?.3:.46, tip = 0xee6f96, base = 0xffe9e4;
 const pad = r => { const pos = [0,0,0], idx = [], n = 34; for(let i=0;i<=n;i++){ const a = .14+i/n*(TAU-.28), w = r*(1+.045*Math.sin(a*7)); pos.push(Math.cos(a)*w*.55,.004,Math.sin(a)*w*.55,Math.cos(a)*w,.03+.018*Math.sin(a*5),Math.sin(a)*w); if(i<n){ const b = 1+i*2; idx.push(0,b+2,b,b,b+2,b+1,b+1,b+2,b+3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
 for(const [dx,dz,r,a] of [[-.24,.2,.44,.4],[.36,.1,.33,2.6],[.02,-.38,.29,4.4]]){ k.p(pad(r),0x5f8f35,dx,.015,dz,{r:[0,a,0],g:0xa3c55a}); for(let i=1;i<8;i++){ const v = i/8*TAU; k.p(U([[0,.012,0],[Math.cos(v)*r*.5,.016,Math.sin(v)*r*.5],[Math.cos(v)*r*.9,.036,Math.sin(v)*r*.9]],.005,6,4),0xb9d574,dx,.012,dz,{r:[0,a,0]}); } }
 for(const [dx,dz] of [[-.36,.28],[-.14,.32],[.42,.02]]) k.p(S(.022,2),0xe9fbf4,dx,.05,dz,{s:[1,.6,1],b:1}); // drops on the leaves
 k.p(Y(.018,.022,up,8),0x6f9a3a,0,up/2,0); const h = up;
 if(open){ for(const [n,t,l,o] of [[6,.12+.3*open,.72,0],[8,.22+.62*open,.92,.5],[9,.3+.98*open,1,.2]]) for(let i=0;i<n;i++) k.p(petal,base,0,h,0,{r:[t,(i+o)/n*TAU,0],s:[.36*l,.36*l,.36*l],g:tip}); k.p(Y(.07,.045,.07,14),0xe8c545,0,h+.07,0,{g:0xf7dc6b}); for(let i=0;i<14;i++){ const a = i/14*TAU; k.p(U([[Math.cos(a)*.05,.03,Math.sin(a)*.05],[Math.cos(a)*.1,.1,Math.sin(a)*.1]],.006,4,4),0xf6b93a,0,h,0); k.p(S(.013,1),0xffdf7a,Math.cos(a)*.1,h+.105,Math.sin(a)*.1); } }
 else { for(let i=0;i<7;i++) k.p(petal,base,0,h-.02,0,{r:[-.1,i/7*TAU,0],s:[.26,.36,.3],g:tip}); k.p(S(.075,2),0xf4a5b8,0,h+.1,0,{s:[1,1.7,1],g:tip}); for(let i=0;i<5;i++) k.p(petal,0x7fa53f,0,h-.03,0,{r:[.12,i/5*TAU,0],s:[.2,.14,.2]}); }
 return k.group(parent,x,y,z,turn,s*1.35); }

// the open pavilion on the way to the great hall: two tiled roofs, painted beams, lattice under the eaves
export function greatPavilion(scene,x,z){ const k = new Kit(), q = Math.PI/4, R2 = Math.SQRT2;
 for(const dx of [-3.3,3.3]) for(const dz of [-1.9,1.9]){ k.p(Y(.2,.2,3.2,18),RED,dx,2,dz); k.p(Y(.26,.34,.24,18),PALE,dx,.52,dz); k.p(Y(.235,.235,.09,18),GOLD,dx,.7,dz); k.p(Y(.235,.235,.12,18),GOLD,dx,3.22,dz); k.p(B(.7,.16,.7),0x9c352c,dx,3.56,dz); }
 for(const dz of [-1.9,1.9]){ k.p(B(6.9,.24,.2),RED,0,3.42,dz); k.p(B(6.9,.04,.23),GOLD,0,3.29,dz); for(let i=0;i<4;i++) lattice(k,-2.4+i*1.6,3.02,dz,1.5,.42,0,RED,.045); }
 for(const dx of [-3.3,3.3]){ k.p(B(.2,.24,4),RED,dx,3.42,0); k.p(B(.23,.04,4),GOLD,dx,3.29,0); for(const dz of [-.95,.95]) lattice(k,dx,3.02,dz,1.7,.42,Math.PI/2,RED,.045); }
 k.p(B(7.6,.05,4.9),0xe9b98c,0,3.68,0); for(let i=-3;i<=3;i++) k.p(B(.1,.1,4.9),0xb84a3a,i*1.1,3.62,0); for(const dz of [-1.2,0,1.2]) k.p(B(7.6,.1,.1),0xb84a3a,0,3.61,dz); // coffered ceiling
 roof(k,4,q,[[R2,3.72],[1.12,3.86],[.8,4.16],[.56,4.62],[.46,4.86]],.38,TILE,13,.06,.07,4.35,3.05);
 k.p(B(3.7,.5,2.5),0xf0d9b8,0,4.98,0); for(const dz of [-1.27,1.27]) for(const dx of [-.92,.92]) lattice(k,dx,4.98,dz,1.7,.36,0,RED,.05); for(const dx of [-1.87,1.87]) lattice(k,dx,4.98,0,2.2,.36,Math.PI/2,RED,.05);
 roof(k,4,q,[[R2,5.22],[1.1,5.36],[.74,5.66],[.4,6.1],[.1,6.5]],.32,TILE,9,.055,.065,2.55,1.85);
 k.p(Y(.12,.26,.16,14),GOLD,0,6.54); k.p(S(.21,2),GOLD,0,6.76); k.p(S(.07,1),GOLD,0,7); return k.group(scene,x,0,z); }

let potKit; export function pottedPlant(scene,x,y,z,s=1,turn=0){ if(!potKit){ const k = potKit = new Kit(); seed = 33; k.p(new THREE.LatheGeometry([[.2,0],[.3,.1],[.38,.3],[.34,.5],[.27,.58],[.32,.63],[.32,.68],[.26,.68],[.26,.6]].map(v => new THREE.Vector2(...v)),26),0xe9cda6,0,0,0,{g:0xf8e8cd}); k.p(D(.335,.014,24),0xd9a441,0,.42,0,{r:[Math.PI/2,0,0]}); k.p(Y(.27,.27,.03,18),0x6b4a32,0,.62);
  for(let i=0;i<17;i++){ const a = i*2.4, t = .18+(i/17)*.95, l = 1.05-(i/17)*.3; k.p(petal,0x5d8a30,Math.sin(a)*.05,.6,Math.cos(a)*.05,{r:[t,a,0],s:[.42*l,l,l*(1+t*.6)],g:0xa9cc5a}); } }
 return potKit.group(scene,x,y,z,turn,s); }

// potted plants from the owner's paintings: the pot is a real round (or six-sided) body with the painted pattern wrapped around it, the plant stands in it.
// Returns the plant so the page can keep it facing the visitor. Sizes are for a plant 1 tall. Textures: /2027yard/plant-<kind>.webp
const POTS = {pine:{split:.6975,strip:.7025,w:.8038,dx:.0008,lo:.2661,soil:0x6d7a22,hex:0,prof:[[.2363,.2912],[.2578,.2779],[.2586,.2637],[.2468,.2496],[.2495,.2363],[.2577,.2221],[.2637,.208],[.2674,.1947],[.2692,.1805],[.2697,.1664],[.2683,.1531],[.2654,.1389],[.2606,.1248],[.2545,.1115],[.2462,.0973],[.2357,.0832],[.2235,.0699],[.2077,.0557],[.1882,.0416],[.1804,.0283],[.1829,.0141],[.178,.0]]},
 lotus:{split:.6714,strip:.6768,w:.7602,dx:.0082,lo:.3853,soil:0x7fa9b4,hex:0,prof:[[.2562,.4143],[.2648,.395],[.2532,.3749],[.2635,.3556],[.2818,.3356],[.295,.3163],[.3038,.2962],[.3088,.2762],[.3116,.2569],[.3118,.2368],[.3102,.2175],[.3065,.1975],[.3014,.1782],[.2941,.1581],[.2849,.1381],[.2739,.1188],[.2599,.0987],[.2436,.0794],[.2249,.0594],[.2065,.0401],[.1952,.02],[.185,.0]]},
 nandina:{split:.7201,strip:.7247,w:.7151,dx:.0084,lo:.2716,soil:0x6d7a22,hex:1,prof:[[.1997,.3017],[.2029,.2877],[.1932,.273],[.1838,.2591],[.1818,.2444],[.1797,.2304],[.1774,.2158],[.1754,.2011],[.1737,.1872],[.1714,.1725],[.1697,.1585],[.1676,.1439],[.1655,.1299],[.1639,.1152],[.1616,.1006],[.1596,.0866],[.1573,.0719],[.1549,.058],[.148,.0433],[.1328,.0293],[.1391,.0147],[.1425,.0]]},
 magnolia:{split:.7236,strip:.7282,w:.7096,dx:.0014,lo:.2647,soil:0x6d7a22,hex:0,prof:[[.1942,.2855],[.201,.2723],[.1978,.2585],[.185,.2453],[.1893,.2315],[.1953,.2176],[.2017,.2044],[.2041,.1906],[.2057,.1774],[.2065,.1635],[.2052,.1497],[.2056,.1365],[.2008,.1227],[.1975,.1088],[.1931,.0956],[.1869,.0818],[.1797,.0686],[.1702,.0547],[.1584,.0409],[.1448,.0277],[.1377,.0139],[.1356,.0]]}};
const potGeos = {};
export function paintedPot(scene,kind,mat,x,y,z,h){ const P = POTS[kind], n = P.hex?6:4, seg = P.hex?1:8, top = P.prof[0];
 const geo = potGeos[kind] ||= (() => { const pos = [], uv = [], idx = [], v = f => 1-(P.strip+(.996-P.strip)*f), rows = [[top[0]*.84,P.lo,.03],[top[0]*.86,top[1],.03],...P.prof.map(([r,y]) => [r,y,(top[1]-y)/top[1]])];
  for(let s=0;s<n;s++){ const base = pos.length/3; for(const [r,y,f] of rows) for(let i=0;i<=seg;i++){ const t = i/seg, a = (s-.5+t)/n*TAU; pos.push(Math.sin(a)*r,y,Math.cos(a)*r); uv.push(s%2?1-t:t,v(f)); }
   for(let j=0;j<rows.length-1;j++) for(let i=0;i<seg;i++){ const a = base+j*(seg+1)+i, b = a+seg+1; idx.push(a,b,a+1,a+1,b,b+1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx);
  const leaf = new THREE.PlaneGeometry(P.w,1-P.lo).translate(P.dx,(1+P.lo)/2,0), q = leaf.attributes.uv; for(let i=0;i<q.count;i++) q.setY(i,1-P.split*(1-q.getY(i)));
  return {g,leaf,soil:new THREE.CircleGeometry(top[0]*.86,P.hex?6:28).rotateX(-Math.PI/2).translate(0,P.lo+.004,0)}; })();
 const pot = new THREE.Group(); pot.add(new THREE.Mesh(geo.g,mat),new THREE.Mesh(geo.soil,new THREE.MeshBasicMaterial({color:P.soil}))); pot.position.set(x,y,z); pot.scale.setScalar(h); scene.add(pot);
 const leaf = new THREE.Mesh(geo.leaf,mat); leaf.position.set(x,y,z); leaf.scale.setScalar(h); scene.add(leaf); return leaf; }

// flower beds: a ring of real stones round a low mound of soil, the owner's painted plants set in layers (tall in the middle, low at the edge)
// so they slide past each other as the visitor walks. Returns the plants; the page turns them to face the visitor. Textures: /2027yard/bed-<kind>.webp
const BED = {bamboo:[2.3,.676],hydrangea:[1.15,1.133],camellia:[1.2,1.099],iris:[1.25,.662],hosta:[.8,1.081],fern:[.7,1.505],daisy:[.62,1.433],marigold:[.6,1.507],coleus:[.62,1.648],ground:[.34,5.297],border:[.4,4.741],succulent:[.34,4.291]};
const bedGeos = {}, bedStone = new THREE.DodecahedronGeometry(1,1), bedSoil = new THREE.SphereGeometry(1,24,8,0,TAU,0,Math.PI/2);
export function flowerBed(scene,painted,x,z,a,b,tall,mid,low){ let s = Math.abs(x*31+z*17)%97+1; const R = () => (s = s*48271%2147483647)/2147483647, out = [];
 const plant = (kind,px,pz,k=1) => { const [h,r] = BED[kind], g = bedGeos[kind] ||= new THREE.PlaneGeometry(h*r,h).translate(0,h/2,0), m = new THREE.Mesh(g,painted('bed-'+kind)); m.position.set(x+px,.16,z+pz); m.scale.setScalar(k*(.9+R()*.2)); scene.add(m); out.push(m); };
 const mound = new THREE.Mesh(bedSoil,new THREE.MeshStandardMaterial({color:0x7a5138,roughness:1})); mound.position.set(x,0,z); mound.scale.set(a,.24,b); scene.add(mound);
 const n = Math.round((a+b)*7), stones = new THREE.InstancedMesh(bedStone,new THREE.MeshStandardMaterial({roughness:.85,flatShading:true}),n), o = new THREE.Object3D(), c = new THREE.Color();
 for(let i=0;i<n;i++){ const t = i/n*TAU; o.position.set(x+Math.cos(t)*a,.1,z+Math.sin(t)*b); o.scale.set(.2+R()*.07,.13+R()*.07,.2+R()*.07); o.rotation.set(R(),R()*3,R()); o.updateMatrix(); stones.setMatrixAt(i,o.matrix); stones.setColorAt(i,c.set([0xcbbcaa,0xbba998,0xd9ccbb][i%3])); } scene.add(stones);
 const long = a>b, L = Math.max(a,b), along = (u,v,kind,k) => plant(kind,long?u:v,long?v:u,k);
 const nt = Math.max(1,Math.round(L/1.3)); for(let i=0;i<nt;i++) along((i-(nt-1)/2)*(L*1.1/nt),(R()-.5)*.2,tall[i%tall.length]);
 const ring = (list,f,n,k) => { for(let i=0;i<n;i++){ const t = (i+.5*R())/n*TAU; plant(list[i%list.length],Math.cos(t)*a*f,Math.sin(t)*b*f,k); } };
 ring(mid,.55,Math.round((a+b)*2),.95); ring(low,.86,Math.round((a+b)*2.6),.95);
 return out; }

// ---------- the altar in the meditation hall ----------
// a flat carved lotus on an upright panel
function rosette(k,x,y,z,s){ for(const [n,l,o,c] of [[8,1,0,0xd9983a],[8,.62,.5,0xf6cf86]]) for(let i=0;i<n;i++) k.p(petal,c,x,y,z+(o?.012:0),{r:[0,0,(i+o)/n*TAU],s:[s*l*.9,s*l,s*.3]}); k.p(S(s*.16,2),GOLD,x,y,z+.012); }
// a round floor cushion with a lotus stitched on top
let cushKit; export function cushion(scene,x,y,z){ if(!cushKit){ const k = cushKit = new Kit(); k.p(new THREE.LatheGeometry([[0,0],[.47,0],[.55,.045],[.56,.085],[.5,.14],[.3,.155],[0,.16]].map(v => new THREE.Vector2(...v)),40),0xc9a57c,0,0,0,{g:0xdcbd95}); k.p(D(.36,.008,40),0xa9835c,0,.151,0,{r:[Math.PI/2,0,0]}); }
 return cushKit.group(scene,x,y,z); }

// the statue: a solid shaped from the four views of the same figure (statue.bin), painted by projecting those views back onto it; h is its height, y its foot
export function statue(scene,front,x,y,z,h){ const {y0,cx,views,w,h:H} = statueParts, q = h/H, g = new THREE.Group();
 const load = k => { const t = new THREE.TextureLoader().load('/2027yard/guanyin-view-'+k+'.webp?v=6'); t.colorSpace = THREE.SRGBColorSpace; return {value:t}; };
 const at = (k,v) => new THREE.Vector4(v.cx/v.w,1/(v.s*v.w),v.y0/v.h,1/(v.s*v.h)); // centre, width and height of a view, per px of the front painting
 const mat = new THREE.ShaderMaterial({side:THREE.DoubleSide,
  uniforms:{q:{value:q},foot:{value:new THREE.Vector3(w/2-cx,H-y0,0)},fm:load('front'),bm:load('back'),lm:load('left'),rm:load('right'),tint:{value:front.color},bv:{value:at('b',views.back)},lv:{value:at('l',views.left)},rv:{value:at('r',views.right)}},
  vertexShader:'attribute vec4 seen; varying vec4 vSeen; uniform float q; uniform vec3 foot; varying vec2 vUv; varying vec3 vPx, vN; void main(){ vSeen = seen; vec3 p = position/q; vUv = vec2(p.x/700.+.5,p.y/1320.); vPx = vec3(p.x+foot.x,foot.y-p.y,p.z); vN = normal; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader:`uniform sampler2D fm,bm,lm,rm; uniform vec3 tint; uniform vec4 bv,lv,rv; varying vec2 vUv; varying vec3 vPx, vN; varying vec4 vSeen;
   vec3 view(sampler2D t,vec4 v,float across){ return texture2D(t,vec2(v.x+across*v.y,1.-(v.z+vPx.y*v.w))).rgb; }
   void main(){ vec4 f = texture2D(fm,vUv); vec3 n = normalize(vN);
    // each point takes its colour from the views that can see it, mostly the one it faces
    float face = step(125.,vPx.y)*step(vPx.y,240.)*step(0.,vPx.z), low = smoothstep(1150.,1190.,vPx.y);
    vec2 d = normalize(n.xz+vec2(0.,1e-4)); vec4 k = vec4(max(d.y,0.)*mix(1.05,1.2,face),max(-d.y,0.),max(d.x,0.),max(-d.x,0.)); k = k*k; k = k*k*k; k = mix(k,k*k*k,face)*smoothstep(.35,.8,vSeen);
    vec3 c = (f.rgb*k.x + view(bm,bv,-vPx.x)*k.y + view(lm,lv,-vPx.z)*k.z + view(rm,rv,vPx.z)*k.w + mix(vec3(.79,.61,.48),vec3(.27,.33,.13),low)*2e-3)/(k.x+k.y+k.z+k.w+2e-3);
    float light = max(0.,dot(n,normalize(vec3(-.35,.45,.82))));
    gl_FragColor = vec4(c*tint*(.9+.12*light),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
 fetch('/2027yard/statue.bin?v=8').then(r => r.arrayBuffer()).then(buf => { const [n,t] = new Uint32Array(buf,0,2), p = new Int16Array(buf,8+n*4,n*3), s = new THREE.BufferGeometry();
  s.setAttribute('position',new THREE.Float32BufferAttribute(Float32Array.from(p,v => v/20*q),3)); s.setAttribute('seen',new THREE.BufferAttribute(new Uint8Array(buf,8,n*4),4,true)); s.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,8+n*10,t*3),1)); s.computeVertexNormals(); g.add(new THREE.Mesh(s,mat)); });
 // the willow sprig is a flat cut-out held in front of the hand, so its leaves stay crisp
 { const [x0,a0,x1,a1] = statueParts.willow, t = new THREE.TextureLoader().load('/2027yard/guanyin-willow.webp?v=6'); t.colorSpace = THREE.SRGBColorSpace; const leaf = new THREE.Mesh(new THREE.PlaneGeometry((x1-x0)*q,(a1-a0)*q),new THREE.MeshBasicMaterial({map:t,color:front.color,alphaTest:.5,side:THREE.DoubleSide})); leaf.position.set(((x0+x1)/2-w/2)*q,(H-(a0+a1)/2)*q,140*q); leaf.rotation.y = .5; g.add(leaf); }
 // the halo: a soft ring of light behind the head
 const c = document.createElement('canvas'); c.width = c.height = 512; const t = c.getContext('2d'), r = t.createRadialGradient(256,256,0,256,256,256);
 for(const [at,col] of [[0,'rgba(255,246,214,.95)'],[.55,'rgba(255,230,165,.8)'],[.78,'rgba(245,190,90,.9)'],[.86,'rgba(255,224,150,.45)'],[1,'rgba(255,220,140,0)']]) r.addColorStop(at,col);
 t.fillStyle = r; t.fillRect(0,0,512,512); t.strokeStyle = '#c98f2c';
 for(const [rad,lw] of [[208,12],[186,4],[128,4]]){ t.lineWidth = lw; t.beginPath(); t.arc(256,256,rad,0,TAU); t.stroke(); }
 const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
 const halo = new THREE.Mesh(new THREE.PlaneGeometry(520*q,520*q),new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:THREE.DoubleSide})); halo.position.set((cx-w/2)*q,(H-215)*q,-176*q); g.add(halo);
 g.position.set(x,y,z); scene.add(g); return g; }

// the round incense burner on its stand, sand level with y+.97
export function censer(scene,x,y,z){ const k = new Kit(), L = pts => new THREE.LatheGeometry(pts.map(v => new THREE.Vector2(...v)),32);
 k.p(L([[0,0],[.25,0],[.26,.04],[.2,.08],[.09,.16],[.07,.36],[.1,.5],[.22,.6],[.24,.64],[0,.64]]),0x8a3a2c,0,0,0,{g:0xa5523a}); for(const [r,h] of [[.255,.04],[.08,.34],[.24,.63]]) k.p(D(r,.012,32),GOLD,0,h,0,{r:[Math.PI/2,0,0]});
 k.p(L([[0,.7],[.14,.7],[.25,.77],[.28,.85],[.24,.92],[.26,.98],[.3,.99],[.3,1.01],[.25,1.01],[.25,.96]]),0xb07a2c,0,0,0,{g:0xe6b552}); k.p(Y(.25,.25,.02,28),0xe8d8b4,0,.965); for(let i=0;i<3;i++){ const a = i/3*TAU+.5; k.p(Y(.035,.022,.1,10),0xb07a2c,Math.cos(a)*.15,.68,Math.sin(a)*.15); }
 for(const e of [-1,1]) k.p(U([[e*.25,.88,0],[e*.36,.9,0],[e*.37,1.06,0],[e*.27,1.08,0]],.022,12,7),0xd09a3c); rosette(k,0,.85,.275,.09); return k.group(scene,x,y,z); }

// back wall with a round window looking out, screens either side, a long carved table with offerings
export function altar(scene,x,y,z,view){ const k = new Kit(), WOODEN = 0x8d6244, PLASTER = 0xeadcc4, WY = 3.2, R = 1.95;
 const wall = new THREE.Shape([[-7,0],[7,0],[7,6],[-7,6]].map(v => new THREE.Vector2(...v))); wall.holes.push(new THREE.Path([...Array(72)].map((_,i) => new THREE.Vector2(Math.cos(-i/72*TAU)*R,WY+Math.sin(-i/72*TAU)*R))));
 k.p(new THREE.ExtrudeGeometry(wall,{depth:.3,bevelEnabled:false}),PLASTER,0,0,0,{g:0xf4ead6});
 const sky = new THREE.CircleGeometry(R+.12,56), u = sky.attributes.uv; for(let i=0;i<u.count;i++) u.setXY(i,.06+u.getX(i)*.25,.02+u.getY(i)*.96); const pane = new THREE.Mesh(sky,view); pane.position.set(x,y+WY,z+.02); scene.add(pane);
 k.p(D(R+.03,.11,80),WOODEN,0,WY,.32);
 // lit paper screens
 for(const e of [-1,1]){ const cx = e*4.35, w = 2.3, bar = (dx,yy,a,b,t=.07,c=WOODEN) => k.p(B(a,b,t),c,cx+dx,yy,.37); k.p(B(w,4.9,.04),0xf8e2b8,cx,2.75,.32,{g:0xfdf0d4,b:1}); for(const s of [-1,1]) bar(s*w/2,2.75,.12,5.04,.12); for(const yy of [.25,1.35,5.25]) bar(0,yy,w,.1,.1); bar(0,.8,w-.1,1,.06,WOODEN);
  for(const dx of [-.66,-.22,.22,.66]) bar(dx,3.3,.04,3.8); for(const yy of [2.3,4.3]) bar(0,yy,w,.04);
  for(const px of [2.75,5.85]){ k.p(Y(.19,.19,5.6,24),WOODEN,e*px,2.9,.42); k.p(Y(.25,.33,.26,24),PALE,e*px,.15,.42); } }
 k.p(B(14,.3,.3),WOODEN,0,5.72,.45); k.p(B(14,.14,.06),WOODEN,0,.07,.33);
 // the table: a plain wooden altar table with curled ends
 const tz = 1.35, top = .95, deep = 1.5, L = 5.6, TIMBER = 0xb47c52; k.p(B(L,.11,deep),TIMBER,0,top-.055,tz); for(const e of [-1,1]) k.p(Y(.1,.1,deep,22),TIMBER,e*(L/2),top+.045,tz,{r:[Math.PI/2,0,0]});
 k.p(B(L-.5,.16,deep-.12),WOODEN,0,top-.2,tz); k.p(B(L-.7,.56,deep-.26),0x9c6a47,0,.4,tz); k.p(B(L-.4,.12,deep-.06),WOODEN,0,.06,tz);
 for(const e of [-1,1]) for(const dz of [-1,1]) k.p(U([[e*(L/2-.3),.86,tz+dz*(deep/2-.1)],[e*(L/2-.22),.62,tz+dz*(deep/2-.05)],[e*(L/2-.33),.3,tz+dz*(deep/2-.1)],[e*(L/2-.2),.1,tz+dz*(deep/2-.05)]],.065,16,10),TIMBER);
 // a plain cloth over the middle of the table, falling down the front
 k.p(B(2.5,.012,deep+.02),0x8e2f2a,0,top+.006,tz); k.p(B(2.5,.5,.012),0x8e2f2a,0,top-.25,tz+deep/2+.016,{g:0xa93c33}); for(const [yy,h] of [[top-.44,.03],[top-.49,.012]]) k.p(B(2.5,h,.006),GOLD,0,yy,tz+deep/2+.026); for(const e of [-1,1]) k.p(B(.03,.5,.006),GOLD,e*1.2,top-.25,tz+deep/2+.026);
 // statue base
 k.p(Y(1.02,1.1,.09,48),0xb5763a,0,top+.05,tz-.28,{s:[1,1,.52]}); k.p(Y(1.06,1.06,.025,48),GOLD,0,top+.1,tz-.28,{s:[1,1,.52]});
 // offerings: lotus lamps, vases, fruit, cups of water
 for(const e of [-1,1]){ const oz = tz+.38; k.p(Y(.15,.19,.05,28),GOLD,e*1.75,top+.025,oz); k.p(Y(.07,.12,.1,24),GOLD,e*1.75,top+.09,oz); k.p(Y(.15,.08,.05,28),GOLD,e*1.75,top+.15,oz); lotus(k,e*1.75,top+.17,oz,.3,0xfff0c4,0xf58aa0); k.p(S(.07,2),0xfff2b8,e*1.75,top+.27,oz,{s:[1,1.5,1],b:1});
  if(e<0){ const vx = e*2.35, vz = tz-.1; k.p(new THREE.LatheGeometry([[0,0],[.1,0],[.12,.03],[.19,.18],[.18,.3],[.09,.42],[.075,.5],[.12,.56],[.1,.56]].map(v => new THREE.Vector2(...v)),28),0xe9ddc8,vx,top,vz,{g:0xfffaf0}); k.p(D(.187,.01,30),GOLD,vx,top+.2,vz,{r:[Math.PI/2,0,0]}); k.p(D(.118,.01,24),GOLD,vx,top+.56,vz,{r:[Math.PI/2,0,0]});
  for(const [dx,dy,dz,s,o] of [[0,.62,0,.22,1],[-.2,.42,.06,.16,0],[.2,.48,-.04,.17,1],[.06,.32,.16,.14,0]]){ k.p(U([[vx,top+.5,vz],[vx+dx*.4,top+.55+dy*.5,vz+dz*.4],[vx+dx,top+.55+dy,vz+dz]],.013,10,6),0x6f9a3a); lotus(k,vx+dx,top+.54+dy,vz+dz,s,0xffeef0,0xee7f9c,false,o?[[6,.15,.85],[8,.6,1],[8,1.05,.95]]:[[6,.05,1],[6,.2,.9]]); }
  for(const [a,t] of [[.6,1.1],[2.4,1.2],[4.2,1],[5.4,1.25]]) k.p(petal,0x5f8f35,vx,top+.5,vz,{r:[t,a,0],s:[.4,.4,.4],g:0xa3c55a}); }
  if(e<0) continue; const fx = e*2.35; k.p(Y(.24,.13,.05,28),0xf3e6cf,fx,top+.12,oz); k.p(Y(.07,.11,.1,20),0xf3e6cf,fx,top+.05,oz); k.p(D(.24,.01,32),GOLD,fx,top+.145,oz,{r:[Math.PI/2,0,0]}); const c = e>0?[0xf08a2c,0xf7a94a]:[0xf49a8a,0xfbd3a8];
  for(const [dx,dy,dz] of [[-.1,.22,.07],[.1,.22,.07],[0,.22,-.1],[0,.37,.01]]){ k.p(S(.1,2),c[0],fx+dx,top+dy,oz+dz,{g:c[1],s:[1,e>0?.92:1.05,1]}); k.p(petal,0x6f9a3a,fx+dx,top+dy+.09,oz+dz,{r:[1.1,dx*20,0],s:.1}); } }
 k.p(B(.62,.03,.2),0x7a3826,0,top+.03,tz+.52); k.p(B(.64,.012,.22),GOLD,0,top+.045,tz+.52); for(const dx of [-.2,0,.2]){ k.p(Y(.06,.035,.075,20),0xfaf4e8,dx,top+.085,tz+.52); k.p(Y(.052,.052,.006,18),0xbfe0e6,dx,top+.118,tz+.52,{b:1}); k.p(D(.06,.006,20),GOLD,dx,top+.122,tz+.52,{r:[Math.PI/2,0,0]}); }
 return k.group(scene,x,y,z); }

// the inside of the meditation hall's front wall: wood panels below, cream plaster with lattice windows above, a carved beam over the doorway. Front faces +z, floor at 0
export function hallFront(scene,x,y,z,turn){ const k = new Kit(), DARK = 0x6d2f25, POST = 0x9c352e, PLASTER = 0xeed3ac, W = 6.86;
 const field = new THREE.Shape([[1.36,.95],[W,.95],[W,3.95],[1.36,3.95]].map(v => new THREE.Vector2(...v))); field.holes.push(new THREE.Path().absarc(5.72,1.85,.93,0,TAU,true));
 const side = new THREE.ShapeGeometry(field,40);
 for(const e of [-1,1]){ k.p(side,PLASTER,0,0,.02,{s:[e,1,1],g:0xf7e4c4});
  k.p(B(W-1.36,.95,.07),WOOD,e*(W+1.36)/2,.475,.035); k.p(B(W-1.36,.16,.12),DARK,e*(W+1.36)/2,.08,.06); k.p(B(W-1.36,.09,.13),DARK,e*(W+1.36)/2,.95,.065); k.p(B(W-1.36,.025,.14),GOLD,e*(W+1.36)/2,.89,.07);
  for(const [cx,w] of [[2.32,1.1],[3.7,1.1],[5.1,1.0],[6.2,.9]]){ k.p(B(w,.54,.03),DARK,e*cx,.5,.08); k.p(B(w-.1,.44,.03),0xa65a3c,e*cx,.5,.09); k.p(D(.11,.014,20),GOLD,e*cx,.5,.112); k.p(D(.055,.012,14),GOLD,e*cx,.5,.112); }
  for(const px of [1.56,4.5,6.72]){ k.p(Y(.13,.13,3.95,18),POST,e*px,1.975,.07); k.p(Y(.17,.19,.2,18),STONE,e*px,.1,.07); k.p(Y(.15,.15,.05,18),GOLD,e*px,3.78,.07); }
  // the tall lattice window, with lamplight behind the paper
  k.p(B(1.62,2.1,.03),0xffd89a,e*3.03,2.42,.04,{b:1,g:0xfff0cc}); lattice(k,e*3.03,2.42,.08,1.5,1.98,0,POST,.055); for(const f of [-1,1]){ k.p(B(.11,2.3,.1),WOOD,e*3.03+f*.82,2.42,.08); k.p(B(1.76,.11,.1),WOOD,e*3.03,2.42+f*1.1,.08); k.p(B(1.76,.025,.12),GOLD,e*3.03,2.42+f*1.04,.08); }
  k.p(B(1.94,.09,.2),DARK,e*3.03,1.24,.1);
  k.p(D(.98,.055,44),POST,e*5.72,1.85,.05); k.p(D(1.045,.018,44),GOLD,e*5.72,1.85,.05);
  // cloud brackets under the beam, both sides of the door
  k.p(U([[e*1.42,3.35,.14],[e*1.3,3.6,.16],[e*1.08,3.66,.16],[e*.98,3.56,.16],[e*1.08,3.5,.16]],.035,18,7),GOLD); }
 k.p(B(W*2,.34,.24),POST,0,4.1,.12); for(const h of [3.95,4.25]) k.p(B(W*2,.035,.27),GOLD,0,h,.13);
 for(let i=-6;i<=6;i++) if(Math.abs(i)>1) k.p(D(.09,.016,4),GOLD,i*1.03,4.1,.245);
 k.p(B(W*2,1.1,.03),0xf3d5a2,0,4.86,.03,{g:0xe2b98a}); for(let i=-4;i<=4;i++) if(i) lattice(k,i*1.5+(i>0?.05:-.05),4.86,.07,1.36,.96,0,POST,.045); k.p(B(W*2,.2,.2),DARK,0,5.5,.1);
 return k.group(scene,x,y,z,turn); }

// the shrine of the year (敬岁阁). The painted roof lies on real slopes; steps, posts, doors, altar and censer are solid. Front faces +z, tex = shrine.webp
export function shrine(house,tex){ const k = new Kit(), Q = 5.6/1200, X = px => (px-600)*Q, YY = py => (885-py)*Q, F = .6, DEEP = 0x7d231d, RIM = 0xb5903f, MID = -1.35;
 const pic = new THREE.MeshBasicMaterial({map:tex,alphaTest:.5,side:THREE.DoubleSide,fog:false,vertexColors:true}), pos = [], uv = [], col = [], idx = [];
 const vert = (x,y,z,u,v,c=1) => { pos.push(x,y,z); uv.push(u/1200,1-v/704); col.push(c,c,c); return pos.length/3-1; }, quad = (a,b,c,d) => idx.push(a,b,c,c,b,d);
 const sheet = (p,[u,v,w,h],c=1) => { const [a,b,d,e] = [[0,0],[1,0],[0,1],[1,1]].map(([i,j]) => vert(...p[j*2+i],u+i*w,v+j*h,c)); quad(a,b,d,e); };
 // roof: how far back a spot of the painting lies, from the eave at the front to the ridge in the middle
 const back = (px,py) => { const low = 250-60*Math.max(0,(Math.abs(px-600)-430)/170)**1.5, t = Math.min(1,Math.max(0,(low-py)/(low-92))); const c = Math.min(1,Math.max(0,(570-Math.abs(px-600))/285))**.9; return .42-(.42-MID-.07)*Math.min(c,t**.8); }; // a corner never reaches further back than its own ridge
 for(const f of [1,-1]){ const b = pos.length/3, nx = 48, ny = 16; for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){ const px = i/nx*1200, py = j/ny*252; vert(X(px),YY(py),f>0?back(px,py):2*MID-back(px,py),px,py); }
  for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const a = b+j*(nx+1)+i; quad(a,a+1,a+nx+1,a+nx+2); } }
 // the two ends of the roof, between the front and back corner ridges
 const hip = [[52,172],[110,176],[165,163],[215,140],[262,110],[300,80],[318,66]], hc = new THREE.CatmullRomCurve3(hip.map(([x,y]) => V(X(x),YY(y)-.03,back(x,y)-MID)));
 for(const e of [-1,1]){ const at = (s,u,up=0) => { const p = hc.getPoint(s), sag = (1-u**4)*(1-s)**2; return [-e*(p.x+sag*.1),p.y-sag*.34+up,MID+u*Math.max(.02,p.z)]; }, g = new THREE.BufferGeometry(), P = [], I = [], n = 12, m = 12;
  for(let j=0;j<=m;j++) for(let i=0;i<=n;i++) P.push(...at(j/m,i/n*2-1)); for(let j=0;j<m;j++) for(let i=0;i<n;i++){ const a = j*(n+1)+i, b = a+n+1; I.push(a,b,a+1,a+1,b,b+1); }
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); k.p(g,0x4d5068);
  for(let i=-4;i<=4;i++){ const z = i*.36; let top = 1; for(let s=0;s<=1;s+=.02) if(Math.max(.02,hc.getPoint(s).z)<Math.abs(z)){ top = s; break; } const line = [0,.25,.5,.75,1].map(t => { const s = t*top*.97, w = Math.max(.02,hc.getPoint(s).z); return at(s,Math.max(-1,Math.min(1,z/w)),.045); });
   k.p(U(line,.06,10,7),0x5b5e78); k.p(Y(.085,.085,.05,14),RIM,...line[0],{r:[0,0,Math.PI/2]}); k.p(D(.085,.014,14),GOLD,line[0][0]-e*.03,line[0][1],line[0][2],{r:[0,Math.PI/2,0]}); }
  for(const f of [1,-1]) k.p(U([0,.2,.4,.6,.8,1].map(s => at(s,f,.05)),.065,16,8),GOLD);
  for(const f of [1,-1]){ k.p(D(.1,.055,16),GOLD,X(600+e*560),YY(150),MID+f*1.74,{r:[0,-e*f*.7,0]}); k.p(S(.07,1),GOLD,X(600+e*560),YY(150),MID+f*1.74); }
  k.p(Y(.15,.15,.13,20),GOLD,X(600+e*297),YY(41),MID,{r:[Math.PI/2,0,0]}); }
 k.p(U([[X(330),YY(62),MID],[X(460),YY(78),MID],[0,YY(83),MID],[X(740),YY(78),MID],[X(870),YY(62),MID]],.075,20,8),GOLD);
 // under the eaves: ceiling, beams, brackets
 k.p(B(5,.05,3.3),DEEP,0,2.93,MID); for(const f of [1,-1]){ k.p(B(5,.1,.07),RED,0,2.92,MID+f*1.68); k.p(B(4.5,.2,.2),RED,0,2.78,MID+f*1.15); k.p(B(4.5,.03,.23),GOLD,0,2.67,MID+f*1.15); for(let i=-6;i<=6;i++){ k.p(B(.11,.1,.5),RED,i*.36,2.86,MID+f*1.4); k.p(B(.12,.03,.03),GOLD,i*.36,2.82,MID+f*1.655); } }
 for(const e of [-1,1]) k.p(B(.07,.1,3.36),RED,e*2.5,2.92,MID);
 // platform and steps
 k.p(B(4.9,F-.08,2.75),PALE,0,(F-.08)/2,-1.375,{g:0xe8d3b8}); k.p(B(5,.08,2.85),0xead8c0,0,F-.04,-1.375);
 for(let i=0;i<4;i++) { const h = F*(4-i)/5, d = .24*(i+1); k.p(B(3,h-.03,d),0xd2b697,0,(h-.03)/2,d/2); k.p(B(3.04,.035,d+.03),0xeddcc5,0,h-.0175,(d+.03)/2); }
 const cheek = new THREE.ExtrudeGeometry(new THREE.Shape([[0,0],[1.12,0],[1.12,.12],[.1,F],[0,F]].map(v => new THREE.Vector2(...v))),{depth:.24,bevelEnabled:false}); for(const e of [-1,1]) k.p(cheek,PALE,e*1.64+.12,0,0,{r:[0,-Math.PI/2,0],g:0xead8c0});
 // posts, walls, the frame round the doorway
 for(const e of [-1,1]){ for(const z of [-.24,-2.46]){ k.p(Y(.165,.18,2.2,20),0xb5352a,e*2.03,F+1.1,z,{g:0xc94a38}); k.p(Y(.21,.25,.2,20),0xe2cdb2,e*2.03,F+.1,z); k.p(Y(.185,.185,.05,20),GOLD,e*2.03,F+.24,z); k.p(Y(.18,.18,.06,20),GOLD,e*2.03,2.6,z); }
  k.p(B(.08,2.2,1.66),0xa8352c,e*2,F+1.1,-1.63); k.p(B(.03,1.95,1.55),DEEP,e*1.93,F+1.0,-1.6);
  k.p(B(.8,2.2,.08),0xa8352c,e*1.6,F+1.1,-.8); k.p(B(.52,.5,.03),0xf0dcb8,e*1.63,F+.4,-.75); k.p(B(.56,.06,.05),DEEP,e*1.63,F+.7,-.74); k.p(B(.52,1.05,.03),0xffe3ae,e*1.63,F+1.28,-.75,{b:1}); lattice(k,e*1.63,F+1.28,-.72,.52,1.05,0,0x9c2f27,.04); lattice(k,e*1.63,F+.4,-.72,.52,.5,0,0x9c2f27,.03);
  k.p(B(.13,1.82,.16),0xb83a2e,e*1.17,F+.9,-.76); k.p(B(.025,1.75,.17),GOLD,e*1.1,F+.87,-.755);
  // door leaf, swung out onto the porch
  const c = Math.cos(1.95), s = Math.sin(1.95), L = .74, x0 = e*1.12, z0 = -.7, x1 = x0-e*c*L, z1 = z0+s*L; k.p(B(L,1.72,.05),0x9c2f27,(x0+x1)/2,F+.89,(z0+z1)/2,{r:[0,-Math.atan2(z1-z0,x1-x0),0]});
  for(const o of [-.03,.03]){ const nx = -(z1-z0)/L*o, nz = (x1-x0)/L*o; sheet([[x1+nx,F+1.75,z1+nz],[x0+nx,F+1.75,z0+nz],[x1+nx,F+.03,z1+nz],[x0+nx,F+.03,z0+nz]],[6,264,196,436]); }
  // lantern in front of the post
  k.p(Y(.012,.012,.34,6),GOLD,e*1.93,2.75,.14); redLamp(k,e*1.93,2.32,.14,.27,true); k.p(S(.05,1),GOLD,e*1.93,1.9,.14); tassel(k,e*1.93,1.86,.14,1,0xd8362b);
  // banner, lamp stand and small lamp beside the altar
  const flag = new THREE.ShapeGeometry(new THREE.Shape([[-.13,0],[.13,0],[.13,-.52],[0,-.62],[-.13,-.52]].map(v => new THREE.Vector2(...v)))); k.p(flag,0xe39a2a,e*.86,F+1.72,-1.7,{b:1,g:0xf7c04e}); k.p(B(.28,.03,.03),GOLD,e*.86,F+1.72,-1.7); tassel(k,e*.86,F+1.08,-1.7,.6);
  const lx = e*.96, lz = -1.42; k.p(new THREE.LatheGeometry([[0,0],[.13,0],[.14,.03],[.05,.07],[.035,.16],[.06,.2],[.03,.26],[.02,.86],[0,.88]].map(v => new THREE.Vector2(...v)),16),GOLD,lx,F,lz);
  const fire = (x,y,z) => { k.p(new THREE.LatheGeometry([[0,0],[.028,.01],[.035,.03],[0,.035]].map(v => new THREE.Vector2(...v)),10),0xf0b040,x,y,z); k.p(S(.024,1),0xff9a2e,x,y+.065,z,{s:[1,1.9,1],g:0xfff3b0,b:1}); };
  for(const [h,r,n] of [[.26,.18,6],[.5,.13,5],[.72,.085,4]]){ k.p(Y(r,r*.8,.02,18),GOLD,lx,F+h,lz); for(let i=0;i<n;i++) fire(lx+Math.cos(i/n*TAU)*r*.82,F+h+.01,lz+Math.sin(i/n*TAU)*r*.82); } fire(lx,F+.88,lz); fire(e*.64,F+.5,-1.75); }
 k.p(B(2.5,.1,.17),0xb83a2e,0,F+1.82,-.76); k.p(B(2.24,.025,.18),GOLD,0,F+1.76,-.755); k.p(B(4,.38,.08),0xa8352c,0,F+2.05,-.8); k.p(B(4,2.2,.08),0xa8352c,0,F+1.1,-2.5);
 // inside: floor, ceiling, back wall with the sun, altar cloth in folds, the empty seat
 k.p(B(3.86,.02,1.7),0xb5603a,0,F+.005,-1.62,{g:0xc9743f}); k.p(B(3.86,.03,1.7),0x5e1a15,0,F+2.0,-1.62);
 k.p(B(3.86,2,.03),0x7a1810,0,F+1,-2.33,{b:1}); sheet([[-1.24,F+1.92,-2.3],[1.24,F+1.92,-2.3],[-1.24,F+.02,-2.3],[1.24,F+.02,-2.3]],[214,264,476,368]);
 { const P = [], I = [], n = 72, w = .72, d = .24, path = t => { const l = 2*w+2*d*1, s = t*l; return s<d ? [-w,-d+s] : s<d+2*w ? [-w+s-d,0] : [w,-(s-d-2*w)]; }; for(let i=0;i<=n;i++){ const [x,z] = path(i/n), f = Math.sin(i*1.05)*.018; P.push(x*.97,.46,z, x*1.03+(Math.abs(x)===w?f:0),.02,z+.03+(Math.abs(x)<w?f:0)); if(i<n){ const a = i*2; I.push(a,a+1,a+2,a+2,a+1,a+3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); k.p(g,0x9c1518,0,F,-1.6,{g:0xcf2a26}); k.p(g,GOLD,0,F-.002,-1.594,{s:[1.004,.09,1.004]}); k.p(B(1.46,.03,.5),0xc42823,0,F+.475,-1.84); k.p(B(1.48,.012,.52),GOLD,0,F+.455,-1.84); }
 { const y = F+.49, z = -1.9, G = 0xe5a63a; k.p(B(.5,.05,.28),G,0,y+.2,z); k.p(B(.46,.06,.24),0xc98a2c,0,y+.15,z); k.p(B(.42,.34,.03),0xd9962f,0,y+.42,z-.12,{g:0xf6c455}); for(const e of [-1,1]){ k.p(B(.045,.2,.045),G,e*.23,y+.1,z+.11); k.p(B(.045,.62,.045),G,e*.23,y+.31,z-.12); k.p(U([[e*.25,y+.4,z-.1],[e*.27,y+.39,z+.04],[e*.27,y+.36,z+.12],[e*.27,y+.3,z+.13]],.024,10,6),G); k.p(S(.034,1),G,e*.27,y+.3,z+.13); k.p(B(.035,.16,.035),G,e*.25,y+.28,z+.08); k.p(D(.035,.016,12),G,e*.21,y+.64,z-.12); } k.p(U([[-.23,y+.6,z-.12],[-.1,y+.67,z-.12],[0,y+.7,z-.12],[.1,y+.67,z-.12],[.23,y+.6,z-.12]],.03,14,7),G); k.p(S(.045,2),0xffd978,0,y+.7,z-.11); }
 // plaque, leaning out a little from the beam
 { const y0 = YY(380), y1 = YY(256), w = .93; k.p(B(w*2,y1-y0,.07),0x8f221c,0,(y0+y1)/2,-.05,{r:[0,0,0]}); sheet([[-w,y1,-.01],[w,y1,-.01],[-w,y0,-.01],[w,y0,-.01]],[702,264,392,120]); }
 // bronze censer on the ground before the steps
 { const z = 1.5, G = 0xc7923a, L = 0xf0c566, bowl = [[0,.2],[.16,.2],[.29,.28],[.34,.4],[.31,.5],[.25,.56],[.25,.6],[.31,.62],[.31,.66],[.26,.66],[.24,.6],[0,.6]]; k.p(new THREE.LatheGeometry(bowl.map(v => new THREE.Vector2(...v)),28),G,0,0,z,{g:L}); k.p(Y(.24,.24,.02,24),0x8a7a6a,0,.61,z); k.p(D(.33,.012,28),L,0,.46,z,{r:[Math.PI/2,0,0]});
  for(let i=0;i<3;i++){ const a = i/3*TAU+Math.PI/2, c = Math.cos(a), s = Math.sin(a); k.p(U([[c*.2,.26,z+s*.2],[c*.27,.17,z+s*.27],[c*.25,.07,z+s*.25],[c*.29,.02,z+s*.29]],.05,10,8),G); }
  for(let i=0;i<8;i++){ const a = i/8*TAU+.4; k.p(D(.045,.014,12),L,Math.cos(a)*.34,.4,z+Math.sin(a)*.34,{r:[0,Math.PI/2-a,0]}); }
  for(const e of [-1,1]){ k.p(U([[e*.3,.42,z],[e*.42,.44,z],[e*.46,.54,z],[e*.42,.64,z]],.035,12,8),G); k.p(D(.06,.03,14),L,e*.4,.68,z); k.p(S(.035,1),L,e*.4,.68,z); }
  for(const x of [-.09,0,.09]){ k.p(Y(.011,.011,.42,6),0xc62f28,x,.8,z); k.p(S(.017,1),0xff8a3a,x,1.02,z,{b:1}); } }
 const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx); const m = new THREE.Mesh(g,pic); k.group(house); house.add(m); return m; }
