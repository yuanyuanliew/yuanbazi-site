// potted hydrangea and camellia banked up three wooden steps against a wall, gold-rimmed red pots.
// Everything is instanced and uses the bed pictures already loaded: a handful of draw calls, no new images.
import * as T from 'https://unpkg.com/three@0.170.0/build/three.module.js';
const ROWS = [[.92,-.5,3],[.5,0,4],[.08,.5,5]]; // [step height, distance from the back row, pots]
export function flowerStage(scene,painted,x0,z0,size=1.22){ const g = new T.Group(); g.position.set(x0,0,z0); g.scale.setScalar(size); scene.add(g);
 const cx = 0, z = 0, o = new T.Object3D(), inst = (geo,mat,n) => { const m = new T.InstancedMesh(geo,mat,n); g.add(m); return m; };
 const put = (m,i,x,y,zz,turn=0,sx=1,sy=sx,sz=sx) => { o.position.set(x,y,zz); o.rotation.set(0,turn,0); o.scale.set(sx,sy,sz); o.updateMatrix(); m.setMatrixAt(i,o.matrix); };
 const paint = c => new T.MeshStandardMaterial({color:c,roughness:.6}), box = new T.BoxGeometry(1,1,1);
 const steps = inst(box,paint(0x8e3b30),3), lips = inst(box,paint(0xd9a441),3);
 ROWS.forEach(([h,dz],i) => { const w = 2.5+i*.62; put(steps,i,cx,h/2,z+dz,0,w,h,.52); put(lips,i,cx,h,z+dz,0,w+.06,.05,.56); });
 const n = 12, pots = inst(new T.LatheGeometry([[.13,0],[.2,.05],[.25,.17],[.22,.27],[.19,.29]].map(([r,y]) => new T.Vector2(r,y)),14),paint(0xa8352c),n),
  rims = inst(new T.TorusGeometry(.2,.028,6,18).rotateX(Math.PI/2),paint(0xe2b04e),n);
 const flower = new T.PlaneGeometry(1,1).translate(0,.5,0), kinds = {hydrangea:[.74,1.133],camellia:[.76,1.099]}, spots = {hydrangea:[],camellia:[]};
 let i = 0; for(const [h,dz,count] of ROWS) for(let k=0;k<count;k++,i++){ const x = cx+(k-(count-1)/2)*.62, y = h+.02; put(pots,i,x,y,z+dz); put(rims,i,x,y+.28,z+dz); spots[(i%3===1)?'camellia':'hydrangea'].push([x,y+.2,z+dz]); }
 for(const [kind,list] of Object.entries(spots)){ const [s,r] = kinds[kind], m = inst(flower,painted('bed-'+kind),list.length*2);
  list.forEach(([x,y,zz],j) => { for(const side of [0,1]) put(m,j*2+side,x,y,zz+side*.02,side?.6:-.6,s*r*.86,s,s*r*.86); }); } }
