// The courtyard's animals (a sleeping ginger cat, a white rabbit), modelled part by part, with real short fur: the same skin repeated in thin layers, each layer keeping fewer hairs.
import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';

const V = (x,y,z) => new THREE.Vector3(x,y,z), C = c => new THREE.Color(c), TAU = Math.PI*2;
const GINGER = C(0xffb060), DARK = C(0xd0681c), MILK = C(0xfff4e6), PINK = C(0xf2a596);
const step = (a,b,x) => { x = Math.min(1,Math.max(0,(x-a)/(b-a))); return x*x*(3-2*x); };

function hairMap(){ // each hair is a small cone of alpha: tall in the middle, nothing between hairs
  const N = 256, G = 34, d = new Uint8Array(N*N*4); let s = 11; const r = () => (s = s*16807%2147483647)/2147483647, a = new Float32Array(N*N);
  for(let gy=0;gy<G;gy++) for(let gx=0;gx<G;gx++){ const cx = (gx+r())*N/G, cy = (gy+r())*N/G, h = .55+.45*r();
    for(let y=-5;y<=5;y++) for(let x=-5;x<=5;x++){ const px = Math.round(cx)+x, py = Math.round(cy)+y, i = ((py+N)%N)*N+(px+N)%N; a[i] = Math.max(a[i],h*(1-Math.hypot(px-cx,py-cy)/5.2)); } }
  for(let i=0;i<N*N;i++){ d[i*4] = d[i*4+1] = d[i*4+2] = 255; d[i*4+3] = Math.max(.07,a[i])*255; } // never fully clear, or the skin under the hair gets pinholes
  const t = new THREE.DataTexture(d,N,N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }

// skin(u,v) gives a point, u runs along the part and v goes round it
function grid(nu,nv,skin,place){ const g = new THREE.BufferGeometry(), p = [], id = [], raw = [];
  for(let i=0;i<=nu;i++) for(let j=0;j<=nv;j++){ const q = skin(i/nu,j/nv); raw.push(q.clone()); if(place) q.applyMatrix4(place); p.push(q.x,q.y,q.z); }
  for(let i=0;i<nu;i++) for(let j=0;j<nv;j++){ const a = i*(nv+1)+j, b = a+nv+1; id.push(a,a+1,b,b,a+1,b+1); }
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setIndex(id); g.computeVertexNormals();
  const n = g.attributes.normal; for(let i=0;i<=nu;i++){ const a = i*(nv+1), b = a+nv, m = V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize(); n.setXYZ(a,m.x,m.y,m.z); n.setXYZ(b,m.x,m.y,m.z); }
  return {p,id,n:n.array,raw,nu,nv}; }
const ball = (rx,ry,rz) => (u,v) => { const a = u*Math.PI, b = v*TAU; return V(rx*Math.sin(a)*Math.cos(b),ry*Math.sin(a)*Math.sin(b),-rz*Math.cos(a)); }; // poles at the front and the back
function tube(points,radius,flat=1){ const c = new THREE.CatmullRomCurve3(points); return (u,v) => { const t = Math.min(.999,Math.max(.001,u)), o = c.getPoint(t), d = c.getTangent(t), side = V(0,1,0).cross(d).normalize(), up = d.clone().cross(side), r = radius(u), b = v*TAU; return o.addScaledVector(side,r*Math.cos(b)).addScaledVector(up,r*flat*Math.sin(b)); }; }

let hairs; // one hair picture for every animal
function furrier(layers,root=.62,tip=1.47){ // brightness of the coat down between the hairs, and at their tips
  const pos = [], nor = [], uv = [], col = [], idx = [];
  // paint(raw point, u, v, normal) colours the coat; comb is the way the hair lies
  const fur = (g,paint,hair,around,along,comb) => { hair *= 1.45; for(let k=0;k<layers;k++){ const h = k/(layers-1), base = pos.length/3;
    for(let i=0;i<g.p.length/3;i++){ const u = Math.floor(i/(g.nv+1))/g.nu, v = i%(g.nv+1)/g.nv, nx = g.n[i*3], ny = g.n[i*3+1], nz = g.n[i*3+2], lie = comb(g.raw[i]), bend = hair*h*h*.75;
      pos.push(g.p[i*3]+nx*hair*h+lie.x*bend,g.p[i*3+1]+ny*hair*h+lie.y*bend,g.p[i*3+2]+nz*hair*h+lie.z*bend); nor.push(nx,ny,nz);
      uv.push(v*around,u*along); const c = paint(g.raw[i],u,v,ny), l = (root+(tip-root)*h)*(.78+.22*step(-.7,.5,ny)); col.push(c.r*l,c.g*l,c.b*l,k?.5/(h*.92+.02):9); }
    for(const i of g.id) idx.push(base+i); } };
  const mesh = emissive => { const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,4)); g.setIndex(idx);
    return new THREE.Mesh(g,new THREE.MeshStandardMaterial({emissive,map:hairs ||= hairMap(),vertexColors:true,alphaTest:.5,roughness:1})); };
  return {fur,mesh}; }

export function sleepingCat(layers=14){ const {fur,mesh} = furrier(layers);
  const coat = (stripe,milk) => GINGER.clone().lerp(DARK,stripe*.85).lerp(MILK,milk), DOWN = V(0,-.6,0);

  // body: one long back curled round, from the shoulders on the left to the hips on the right
  const arc = Array.from({length:9},(_,i) => { const a = (205-i*30)*Math.PI/180; return V(.215*Math.cos(a),.17+.02*Math.sin(i/8*Math.PI),-.2*Math.sin(a)-.01); });
  fur(grid(72,30,tube(arc,u => .012+.185*Math.pow(1-Math.pow(Math.abs(2*u-1),3.2),.5),.93)),(p,u,v,ny) => coat(step(.25,.75,Math.sin(u*46+Math.sin(v*TAU)*.9))*step(-.15,.35,ny),step(.05,-.55,ny)*.8),.034,4,7,() => V(.35,-.45,0));
  fur(grid(20,24,ball(.2,.13,.2),new THREE.Matrix4().makeTranslation(0,.13,.02)),() => coat(.1,.12),.03,4,3,() => DOWN);
  fur(grid(24,26,ball(.15,.14,.15),new THREE.Matrix4().makeTranslation(-.2,.145,.13)),(p,u,v,ny) => coat(0,step(.5,-.4,ny)),.03,4,2.4,() => DOWN); // chest, joining the head to the body
  // the folded hind leg
  fur(grid(26,28,ball(.17,.145,.16),new THREE.Matrix4().makeRotationY(.5).setPosition(.215,.155,.155)),(p,u,v,ny) => coat(step(.35,.8,Math.sin((p.x*.8+p.y)*48+p.z*9))*step(-.2,.3,ny),step(-.1,-.7,ny)*.7),.032,4,2.4,() => V(.2,-.6,.1));
  // tail, wrapped round the front, pale at the tip
  const tail = [V(.22,.12,-.1),V(.38,.09,.05),V(.42,.072,.22),V(.34,.068,.35),V(.17,.066,.44),V(.0,.066,.47),V(-.1,.068,.455)];
  fur(grid(56,18,tube(tail,u => .058*Math.pow(Math.max(0,1-Math.pow(u,9)),.5)+.004)),(p,u) => coat(step(.1,.7,Math.sin(u*34)),step(.86,.97,u)),.034,1.6,5,() => V(-.5,-.2,.15));
  // front paws tucked under the chin
  for(const [x,y,r] of [[-.255,.052,.25],[-.135,.052,-.15]]) fur(grid(18,18,ball(.06,.05,.095),new THREE.Matrix4().makeRotationY(r).setPosition(x,y,.36)),() => MILK,.009,1.6,1.5,() => DOWN);

  // head: a wide round skull with cheeks and a small muzzle, resting on the paws and tipped a little
  const head = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.2,-.12,.13)).setPosition(-.185,.232,.235), q = V(0,0,0);
  const skull = (u,v) => { const p = ball(.178,.146,.15)(u,v), f = step(.02,.14,p.z), c = step(.02,-.07,p.y)*step(-.05,.08,p.z); p.x *= 1+.08*c; p.z += .034*f*Math.exp(-((p.x/.058)**2+((p.y+.045)/.045)**2)); return p; };
  fur(grid(44,48,skull,head),p => { const top = step(.0,.06,p.y), front = step(-.02,.08,p.z), x = Math.abs(p.x), m = step(.45,.85,Math.cos(x*105))*top*step(.1,.05,x), cheek = step(.35,.8,Math.sin((p.y+x*.45)*120))*step(.085,.12,x)*step(.05,.0,p.y);
    return coat(Math.max(m,cheek*.8),front*Math.min(1,Math.max(Math.exp(-((x/.085)**2+((p.y+.062)/.05)**2))*1.7,step(-.05,-.1,p.y),Math.exp(-((x/.016)**2+((p.y+.005)/.045)**2))*.8))); },.019,5,3,p => V(p.x*2.2,p.y*1.6-.15,-.7));
  // ears: bent triangles with thickness, pink inside
  for(const s of [-1,1]){ const at = head.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-.12,-s*.35,-s*.34)).setPosition(s*.1,.092,-.01));
    const ear = (w,h,d,z) => (u,v) => { const a = v*TAU, r = Math.pow(1-u,.72); return V(w*r*Math.cos(a),h*u,z-d*r*Math.sin(a)-.018*(1-u)); };
    fur(grid(16,22,ear(.062,.125,.024,0),at),(p,u,v) => coat(.25+.3*u,0),.011,1.6,1.5,() => V(0,.6,0));
    fur(grid(12,18,ear(.043,.096,.014,.024),at),(p,u) => PINK.clone().lerp(MILK,.25*(1-u)),.004,1,1,() => V(0,.6,0)); }

  const cat = new THREE.Group(), face = new THREE.Group(); cat.add(mesh(0x3a1c0a),face); face.applyMatrix4(head);
  const plain = (c,r=.6) => new THREE.MeshStandardMaterial({color:c,roughness:r}), brown = plain(0x4a2414), rose = plain(0xe88d80,.4), white = plain(0xfffaf0);
  const amber = plain(0xe0a02c,.25), dark = plain(0x20100a,.15), shut = new THREE.Group(), open = new THREE.Group(); open.visible = false; face.add(shut,open); cat.userData.eyes = {shut,open};
  const line = (pts,r,m) => face.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),14,r,6),m));
  const on = (x,y,out=.026) => { const k = Math.sqrt(Math.max(0,1-(x/.178)**2-(y/.146)**2)), z = .15*k; return V(x,y,z+.034*step(.02,.14,z)*Math.exp(-((x/.058)**2+((y+.045)/.045)**2))+out); };
  for(const s of [-1,1]){ line([[.036,-.006],[.05,.006],[.068,.01],[.086,.004],[.1,-.01]].map(([x,y]) => on(s*x,y)),.0034,brown); shut.add(face.children.at(-1)); // closed, smiling eyes
    for(const [r,m,x,y,out,sx] of [[.026,amber,.068,.004,.02,1],[.02,dark,.066,.004,.031,.62],[.0055,white,.059,.014,.044,1]]){ const b = new THREE.Mesh(new THREE.SphereGeometry(r,18,14),m); b.position.copy(on(s*x,y,out)); b.scale.set(sx,1,.6); open.add(b); } // open ones, for the visitor who wakes it
    line([on(0,-.052,.028),on(s*.012,-.064,.028),on(s*.03,-.06,.027)],.0024,brown);
    for(const [y,e] of [[-.036,.012],[-.047,-.008],[-.058,-.03]]) line([on(s*.045,y,.018),on(s*.1,y+e*.4,.045),V(s*.215,y+e,.1)],.0009,white); }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(.013,14,10),rose); nose.position.copy(on(0,-.036,.024)); nose.scale.set(1.15,.75,.7); face.add(nose);
  return cat; }

// the white rabbit looks along +z; its four paws come back apart so the page can walk them
export function whiteRabbit(layers=14){ const {fur,mesh} = furrier(layers,.74,1.1), rabbit = new THREE.Group(), T = (x,y,z,a=0,b=0,c=0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(a,b,c)).setPosition(x,y,z);
  const SNOW = C(0xfffaf2), WARM = C(0xf0dcc8), BLUSH = C(0xf7b3a8), DOWN = () => V(0,-.6,-.35), white = (p,u,v,ny) => SNOW.clone().lerp(WARM,step(.35,-.7,ny));
  fur(grid(34,36,(u,v) => { const p = ball(.185,.175,.235)(u,v); p.multiplyScalar(1+.1*step(.05,-.16,p.z)); return p; },T(0,.235,-.04,.22)),white,.026,5,3.4,DOWN); // plump, heavier behind
  for(const s of [-1,1]) fur(grid(22,24,ball(.085,.115,.135),T(s*.125,.175,-.1,.15,s*.1)),white,.024,3,2.2,DOWN);
  fur(grid(20,24,ball(.125,.13,.1),T(0,.29,.12)),() => SNOW,.032,4,2,() => V(0,-.9,.1)); // chest ruff
  fur(grid(16,18,ball(.062,.062,.062),T(0,.26,-.29)),() => SNOW,.034,2,1.4,() => V(0,.3,-.3)); // tail
  const head = T(0,.455,.17), skull = (u,v) => { const p = ball(.132,.122,.138)(u,v), f = step(.02,.13,p.z); p.x *= 1+.1*step(.03,-.05,p.y); p.z += .022*f*Math.exp(-((p.x/.05)**2+((p.y+.035)/.04)**2)); return p; };
  fur(grid(36,40,skull,head),p => SNOW.clone().lerp(BLUSH,.55*step(.0,.07,p.z)*Math.exp(-(((Math.abs(p.x)-.088)/.026)**2+((p.y+.032)/.02)**2))),.016,4.4,2.8,p => V(p.x*2.2,p.y*1.6-.2,-.7));
  for(const s of [-1,1]){ const at = T(s*.062,.655,.115,-.22,-s*.12,-s*.17); // tall ears, leaning back and out, pink inside
    fur(grid(26,24,ball(.046,.135,.022),at),white,.011,2,1.4,() => V(0,.6,0)); fur(grid(18,20,ball(.027,.105,.012),at.clone().multiply(T(0,-.004,.019))),() => BLUSH,.004,1.4,1,() => V(0,.6,0)); }
  rabbit.add(mesh(0x2e2620));
  const paws = [[-.075,.12],[.075,.12],[-.115,-.12],[.115,-.12]].map(([x,z],i) => { const g = new THREE.Group(), one = furrier(layers,.74,1.1); g.position.set(x,.16,z); rabbit.add(g);
    one.fur(grid(16,18,i<2 ? ball(.046,.1,.05) : ball(.048,.045,.095),i<2 ? T(0,-.06,.0) : T(0,-.112,.045)),() => SNOW,.011,1.4,1.4,DOWN); g.add(one.mesh(0x2e2620)); return g; });
  const face = new THREE.Group(); face.applyMatrix4(head); rabbit.add(face); const plain = (c,k=.5) => new THREE.MeshStandardMaterial({color:c,roughness:k}), bead = (r,m,x,y,z,sx=1,sy=1,sz=1) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r,16,12),m); b.position.set(x,y,z); b.scale.set(sx,sy,sz); face.add(b); };
  const dark = plain(0x3a1d1a,.18), rose = plain(0xee9a90,.4), shine = new THREE.MeshBasicMaterial({color:0xffffff}), brown = plain(0x7a4a3c), thin = plain(0xfffaf0);
  const line = (pts,r,m) => face.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),10,r,6),m));
  for(const s of [-1,1]){ bead(.021,dark,s*.066,.012,.122,.9,1.15,.6); bead(.006,shine,s*.066+.006,.022,.135);
    line([V(0,-.046,.161),V(s*.01,-.057,.157),V(s*.023,-.053,.153)],.0022,brown);
    for(const e of [.012,-.012]) line([V(s*.03,-.036,.15),V(s*.085,-.03+e*.5,.155),V(s*.165,-.032+e*1.6,.12)],.0009,thin); }
  bead(.0115,rose,0,-.03,.163,1.25,.8,.7);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.3,24),new THREE.MeshBasicMaterial({color:0x1a1408,transparent:true,opacity:.24,depthWrite:false})); shadow.rotation.x = -Math.PI/2; shadow.position.set(0,.02,-.02); shadow.scale.y = 1.2; rabbit.add(shadow);
  return {rabbit,paws}; }
