// Two loose groups of potted hydrangeas on low wooden steps. Nothing here is a flat cut-out: every bloom is a ball,
// every leaf its own curved blade growing round the stem, so the plants hold up from any side.
// Blooms and leaves are cut from the owner's paintings (wall-blooms.webp). Both groups together: seven draw calls.
import * as T from 'https://unpkg.com/three@0.170.0/build/three.module.js';
const CELL = {blue:[0,.66667,.25,.33333],sky:[.25,.66667,.25,.33333],violet:[.5,.66667,.25,.33333],white:[.75,.66667,.25,.33333],cream:[0,.33333,.25,.33333],lilac:[.25,.33333,.25,.33333],leaf:[.50781,.33333,.23438,.33333],broad:[.75781,.33333,.23438,.33333],fan:[.00586,.07552,.48828,.2474],yellow:[.5,0,.25,.33333],butter:[.75,0,.25,.33333]};
const MIX = {blue:['blue','blue','sky','violet'],white:['white','white','cream'],lilac:['lilac','lilac','violet'],yellow:['yellow','butter','yellow']};
// steps: [x, z, width, height]; plants: [kind, x, y, z, height]. The two sides differ on purpose, a mirrored pair looks planted by a machine.
const GROUPS = [
 {at:[-8.2,-16.05],steps:[[-.5,-.45,2.3,.62],[.1,.12,3.1,.28]],plants:[['palm',-1.35,.62,-.45,1.55],['white',-.45,.62,-.45,1.2],['blue',.4,.62,-.4,.98],['lilac',-.95,.28,.15,.86],['broad',.05,.28,.15,.62],['blue',1.15,.28,.1,.74],['white',-1.75,0,.55,.6],['yellow',2.1,0,.15,.98]]},
 {at:[8.3,-16.1],steps:[[.45,-.4,1.9,.5]],plants:[['blue',.1,.5,-.4,1.22],['white',1.0,.5,-.35,.82],['lilac',-.95,0,-.15,1.0],['broad',2.0,0,-.2,1.1],['lilac',.75,0,.4,.66],['yellow',-.2,0,.42,.76]]}];
export function flowerStage(scene,picture){ let seed = 11; const R = (a=0,b=1) => { seed = (seed*16807)%2147483647; return a+(b-a)*seed/2147483647; };
 const o = new T.Object3D(), c = new T.Color(), V = (...a) => new T.Vector3(...a), balls = [], blades = [], stems = [], pots = [], boxes = []; o.rotation.order = 'YXZ';
 const keep = (list,x,y,z,ry,rx,sx,sy,sz,cell,light=1) => { o.position.set(x,y,z); o.rotation.set(rx,ry,0); o.scale.set(sx,sy,sz); o.updateMatrix(); list.push([o.matrix.clone(),cell,light]); };
 const stem = (a,b,r) => { const d = b.clone().sub(a), m = new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()),V(r,d.length(),r)); stems.push([m,null,1]); };
 const blade = (kind,p,turn,tilt,w,l,light) => keep(blades,p.x,p.y,p.z,turn,tilt,w,l,l,CELL[kind],light);
 for(const {at:[X,Z],steps,plants} of GROUPS){
  for(const [x,z,w,h] of steps) keep(boxes,X+x,h/2,Z+z,0,0,w,h,.6);
  for(const [kind,px,py,pz,h] of plants){ const s = .62+h*.42, x = X+px, z = Z+pz, y = py+.27*s, root = V(x,y,z); keep(pots,x,py,z,0,0,s,s,s);
   if(MIX[kind]){ const n = h>1.1?6:h>.8?5:4, spin = R(0,6.3); // blooms ride a dome of leaves, the tallest one off centre
    for(let i=0;i<n;i++){ const a = spin+i*2.4, out = h*(i?R(.24,.33):.07), top = V(x+Math.sin(a)*out,y+h*(i?R(.44,.62):.76),z+Math.cos(a)*out), r = h*(i?R(.17,.21):.24); keep(balls,top.x,top.y,top.z,R(0,6.3),R(-.2,.2),r,r*.82,r,CELL[MIX[kind][i%MIX[kind].length]],i?R(.88,1):1); stem(root,top,.014*h+.006); }
    for(let i=0,m=Math.round(18+h*8);i<m;i++){ const t = i/m, a = spin+i*2.4; blade('leaf',V(x+Math.sin(a)*h*.07,y+h*(.04+t*.3),z+Math.cos(a)*h*.07),a,1.25-t*.6+R(-.18,.18),h*R(.3,.37),h*R(.36,.44),.72+t*.3); } }
   else if(kind==='broad') for(let i=0;i<10;i++){ const t = i/10, a = i*2.4; blade('broad',root,a,1.25-t*1.1,h*.27,h*(.62+t*.38),.78+t*.24); }
   else for(let k=0;k<4;k++){ const b = k*1.7, tall = h*[.98,.76,.6,.44][k], top = V(x+Math.sin(b)*h*.13,y+tall,z+Math.cos(b)*h*.13); stem(root,top,.018); for(let i=0;i<6;i++) blade('fan',top,b+i*1.05,R(.45,1.2),h*.46,h*.32,.84+k*-.05+i*.04); } } }
 // a bloom: a ball puckered into florets
 const ball = new T.IcosahedronGeometry(1,5), bp = ball.attributes.position, dirs = new Float32Array(bp.count*3), v = V(), buds = Array.from({length:44},(_,i) => { const y = 1-(i+.5)/22, a = i*2.39996, r = Math.sqrt(1-y*y); return V(Math.cos(a)*r,y,Math.sin(a)*r); });
 for(let i=0;i<bp.count;i++){ v.fromBufferAttribute(bp,i).normalize(); v.toArray(dirs,i*3); let d = 0; for(const b of buds) d = Math.max(d,v.dot(b)); v.multiplyScalar(1.04-Math.min(.13,(1-d)*2.6)); bp.setXYZ(i,v.x,v.y,v.z); } ball.setAttribute('dir',new T.BufferAttribute(dirs,3));
 // a blade: rises from its base, folds along the middle, droops at the tip
 const leaf = new T.PlaneGeometry(1,1,4,5).translate(0,.5,0), lp = leaf.attributes.position; for(let i=0;i<lp.count;i++){ const x = lp.getX(i), y = lp.getY(i); lp.setXYZ(i,x,y,.34*y*y-Math.abs(x)*.22); }
 const map = picture('/2027yard/wall-blooms.webp?v=2'), basic = extra => new T.MeshBasicMaterial({map,color:0xf0e8e4,...extra});
 const lay = (geo,mat,list) => { const m = new T.InstancedMesh(geo,mat,list.length); if(list[0][1]) geo.setAttribute('cell',new T.InstancedBufferAttribute(new Float32Array(list.flatMap(q => q[1])),4)); list.forEach(([mx,,l],i) => { m.setMatrixAt(i,mx); m.setColorAt(i,c.setRGB(l,l,l)); }); scene.add(m); return m; };
 const bloom = basic(); bloom.onBeforeCompile = s => { s.vertexShader = 'attribute vec4 cell; attribute vec3 dir; varying vec4 vCell; varying vec3 vDir;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vCell = cell; vDir = dir;');
  s.fragmentShader = s.fragmentShader.replace('#include <map_pars_fragment>','#include <map_pars_fragment>\nvarying vec4 vCell; varying vec3 vDir;\nvec4 petal(vec2 p){ return texture2D(map,vCell.xy+(p*.46+.5)*vCell.zw); }').replace('#include <map_fragment>',`vec3 d = normalize(vDir), k = pow(abs(d),vec3(9.)); k /= k.x+k.y+k.z;
  diffuseColor.rgb *= (petal(vec2(d.z*sign(d.x),d.y))*k.x+petal(vec2(d.x,d.z))*k.y+petal(vec2(d.x*sign(d.z),d.y))*k.z).rgb*(.86+.16*d.y);`); };
 const green = basic({alphaTest:.45,side:T.DoubleSide}); green.onBeforeCompile = s => { s.vertexShader = 'attribute vec4 cell;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv = cell.xy+(vMapUv*.95+.025)*cell.zw;'); };
 lay(ball,bloom,balls); lay(leaf,green,blades); lay(new T.CylinderGeometry(1,1.3,1,5),new T.MeshBasicMaterial({color:0x557a30}),stems);
 const paint = color => new T.MeshStandardMaterial({color,roughness:.6});
 lay(new T.BoxGeometry(1,1,1),paint(0xb98f6c),boxes);
 lay(new T.LatheGeometry([[.13,0],[.2,.05],[.25,.17],[.22,.27],[.24,.3],[.2,.31],[.18,.27],[0,.27]].map(([r,y]) => new T.Vector2(r,y)),18),paint(0xc6d4c0),pots); }
// a length of ivy hung on a wall (flat, because ivy on a wall is)
export function ivy(scene,picture,x,y,z,turn,h=1.3){ const m = new T.Mesh(new T.PlaneGeometry(h*2.07,h),new T.MeshBasicMaterial({map:picture('/2027yard/wall-ivy.webp'),transparent:true,alphaTest:.45,color:0xe6e0da,side:T.DoubleSide})); m.position.set(x,y,z); m.rotation.y = turn; scene.add(m); return m; }
