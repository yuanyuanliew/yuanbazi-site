// The koi pond in depth: the painting stays, its stones and flowers swell up (pond-height.js), clear moving water lies
// over it, and the koi are bodies that bend as they swim just below the surface. Shared by both languages.
import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';
import {nx,ny,grid} from '/2027yard/pond-height.js?v=1';
import {lotusPlant} from '/2027yard/solid.js?v=19';

const CH = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', TOP = .19; // TOP: height of the water surface

export function koiPond(scene,painted,pond){ const g = new THREE.Group(); g.position.set(pond.x,0,pond.z); scene.add(g); const time = {value:0}, stir = {value:0};
 const W = pond.r*2.55, H = pond.r*2.49, q = W/1100;
 // rim: one lump per stone, coloured by the painting itself; a little darker low down so the stones sit in the grass
 { const pos = [], uv = [], col = [], idx = [], h = (i,j) => i<0||j<0||i>=nx||j>=ny ? 0 : CH.indexOf(grid[j*nx+i])*3.8*q*.34;
  for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const y = h(i,j), slope = (h(i-1,j)-h(i+1,j)+h(i,j-1)-h(i,j+1))*1.6, c = Math.min(1.08,Math.max(.62,.9+y*.3-slope*.6)); pos.push((i*8-550)*q,.06+y,(j*8-537)*q*H/W*1100/1075); uv.push(i*8/1100,1-j*8/1075); col.push(c,c,c); }
  for(let j=0;j<ny-1;j++) for(let i=0;i<nx-1;i++){ const a = j*nx+i, b = a+nx; idx.push(a,b,a+1,a+1,b,b+1); }
  const m = new THREE.BufferGeometry(); m.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); m.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); m.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); m.setIndex(idx);
  const mat = painted('pond').clone(); mat.vertexColors = true; mat.alphaTest = .5; mat.transparent = false; g.add(new THREE.Mesh(m,mat)); }
 // water: see-through, with drifting light, rings, and a pale sky sheen at low angles
 const water = new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time,stir,day:{value:1}},
  vertexShader:'varying vec2 p; varying vec3 w; void main(){ p = position.xy; vec4 a = modelMatrix*vec4(position,1.); w = a.xyz; gl_Position = projectionMatrix*viewMatrix*a; }',
  fragmentShader:`uniform float time,stir,day; varying vec2 p; varying vec3 w;
   float web(vec2 q){ vec2 i = q; float c = 0.; for(int n=0;n<3;n++){ float t = time*(.5-.12*float(n)); i = q+vec2(cos(t-i.x)+sin(t+i.y),sin(t-i.y)+cos(t+i.x)); c += 1./length(vec2(q.x/(sin(i.x+t)*180.),q.y/(cos(i.y+t)*180.))); } c /= 3.; return clamp(pow(abs(1.17-pow(c,1.4)),7.),0.,1.); }
   float ring(vec2 c,float s){ float d = length(p-c), t = fract(time*.16+s), r = t*1.5; return smoothstep(.07,0.,abs(d-r))*(1.-t); }
   void main(){ vec3 v = normalize(cameraPosition-w); float low = pow(1.-max(v.y,0.),2.2);
    float light = web(mod(p*2.3,6.2832)-250.), rings = ring(vec2(1.,.9),0.)+ring(vec2(-1.1,-.8),.45)+ring(vec2(.2,-.1),.7)*(.35+stir)+ring(vec2(.5,-.4),.2)*stir+ring(vec2(-.3,.4),.55)*stir;
    vec3 c = mix(vec3(.08,.40,.38),vec3(.62,.70,.78),low*.7); c += (light*.32+rings*.4)*vec3(1.,.97,.85);
    gl_FragColor = vec4(c*mix(.45,1.,day),clamp(.10+low*.34+light*.2+rings*.3,0.,.7)*smoothstep(3.05,2.75,length(p)));
    #include <colorspace_fragment>
   }`});
 const top = new THREE.Mesh(new THREE.CircleGeometry(3.05,48),water); top.rotation.x = -Math.PI/2; top.position.set(.15,TOP,.05); top.renderOrder = 2; g.add(top);
 // koi: painted from above, rounded in cross-section, bending from the shoulders to the tail
 const fishMat = n => { const m = painted('koi'+n).clone(); m.transparent = false; m.alphaTest = .5; m.onBeforeCompile = s => { s.uniforms.time = time; s.vertexShader = 'uniform float time; attribute float tail;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.x += sin(time*6.5+modelMatrix[3].x*3.-tail*3.4)*tail*tail*.17;'); }; return m; };
 const body = n => { const w = 1.25*[143,145,154][n]/420, pos = [], uv = [], tail = [], col = [], idx = [], X = 12, Z = 22; for(const f of [1,-1]){ const b = pos.length/3; for(let j=0;j<=Z;j++) for(let i=0;i<=X;i++){ const u = i/X, t = j/Z, half = t<.62 ? .19*Math.sin(Math.PI*Math.min(1,(t+.05)/.68))**.6 : .02, d = Math.abs(u-.5)/Math.max(half,.01), thick = d<1 ? Math.sqrt(1-d*d)*half*.42 : 0; pos.push((u-.5)*w,f*thick+(d>1?-.012*Math.min(3,d-1):0),(t-.5)*1.25); uv.push(u,1-t); tail.push(Math.max(0,(t-.18)/.82)); const c = f>0?1:.8; col.push(c,c,c); }
   for(let j=0;j<Z;j++) for(let i=0;i<X;i++){ const a = b+j*(X+1)+i, c = a+X+1; idx.push(a,c,a+1,a+1,c,c+1); } }
  const m = new THREE.BufferGeometry(); m.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); m.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); m.setAttribute('tail',new THREE.Float32BufferAttribute(tail,1)); m.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); m.setIndex(idx); const mat = fishMat(n); mat.vertexColors = true; return [m,mat]; };
 const kinds = [0,1,2].map(body), shade = new THREE.MeshBasicMaterial({color:0x06302c,transparent:true,opacity:.28,depthWrite:false}), oval = new THREE.CircleGeometry(.5,20);
 const koi = [...Array(7)].map((_,i) => { const o = new THREE.Group(), n = i%3, size = [1,.86,1.08,.74,.95,.66,.8][i]; o.add(new THREE.Mesh(...kinds[n])); o.scale.setScalar(size); g.add(o); const s = new THREE.Mesh(oval,shade); s.rotation.x = -Math.PI/2; s.scale.set(.26*size,1*size,1); const under = new THREE.Group(); under.add(s); g.add(under); return {o,under,a:i*.9,r:.7+(i*.37)%1.25,v:(.15+(i*.053)%.12)*(i%2?1:-1),deep:.1+(i*.021)%.05,turn:0}; });
 // lotus: real petals and leaves, standing in the water
 for(const [x,z,s,open,turn] of [[-1.55,-1.05,.95,1,0],[1.5,-1.25,.8,.55,1.2],[1.1,1.5,.9,0,2.3],[-1.2,1.5,.78,.7,4]]) lotusPlant(g,x,TOP,z,s,open,turn);
 return {update(dt,now,feeding){ time.value = now; stir.value += ((feeding?1:0)-stir.value)*Math.min(1,dt*2);
  for(const k of koi){ k.a += k.v*dt*(feeding?2.2:1); const want = feeding?.55+(k.deep-.1)*10:.75+((k.a*.35+k.deep*40)%1.15+1.15)%1.15; k.r += (want-k.r)*dt*(feeding?.9:.12); const x = Math.cos(k.a)*k.r, z = Math.sin(k.a)*k.r*.95; k.o.position.set(x,(feeding?TOP-.035:k.deep+Math.sin(now*.7+k.a)*.012),z);
   k.o.rotation.y = -k.a+(k.v>0?0:Math.PI)+Math.sin(now*3.2+k.r*9)*.1; k.under.position.set(x+.05,.075,z+.07); k.under.rotation.y = k.o.rotation.y; } },
  night(on){ water.uniforms.day.value = on?0:1; }}; }
