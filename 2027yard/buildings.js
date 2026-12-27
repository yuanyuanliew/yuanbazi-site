// The red gate and the great hall in depth. The paintings stay; every piece (roof, posts, walls, lanterns, stones) has its own
// shape: roofs slope and their tiles stand up, posts are round, walls have thickness. Shared by both languages.
import * as THREE from 'https://unpkg.com/three@0.170.0/build/three.module.js';
import gate from '/2027yard/gate-parts.js?v=3';
import temple from '/2027yard/temple-parts.js?v=3';
const CH = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ', PICS = {gate,temple};
// [left, right, top, bottom of the block, top of its front face] in painting pixels inside each step's picture
const STONE = {stepCL:[4,138,16,59,22],stepCR:[14,148,16,59,22],stepBL:[4,115,6,50,10],stepBR:[2,113,6,50,10],stepAL:[4,76,6,34,8],stepAR:[2,74,6,34,8]};

// w,h: size of the whole painting in metres; both: the same pieces again on the back. Local origin = middle of the painting
export function building(name,mat,w,h,both){ const {size,pic,parts} = PICS[name], q = w/pic[0], qy = h/pic[1], turning = [];
 let pos = [], uv = [], col = [], idx = [];
 const shape = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx); return g; };
 const vert = (x,y,z,u,v,c) => { pos.push(x,y,z); uv.push(u/size[0],1-v/size[1]); col.push(c,c,c); return pos.length/3-1; };
 for(const [name,kind,z,st,px,py,pw,ph,u,v,zq,grid,seg] of parts){ const nx = pw/st+1, ny = ph/st+1, X = i => (px+i-pic[0]/2)*q, Y = j => (pic[1]/2-py-j)*qy, puff = kind==='puff';
  const at = (i,j) => grid ? CH.indexOf(grid[Math.min(ny-1,Math.max(0,j))*nx+Math.min(nx-1,Math.max(0,i))])*zq : 0;
  const deep = (x,y) => { const i = Math.floor(x/st), j = Math.floor(y/st), a = x/st-i, b = y/st-j; return z+(at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b; };
  // lanterns, posts, stones and bushes are round: each is its own piece that turns to whoever looks from the side, where a puffed painting is only a sliver
  if(puff && !/tip|top|end/i.test(name)){ const keep = [pos,uv,col,idx], cx = X(pw/2);
   for(const side of both && z ? [1,-1] : [1]){ pos = []; uv = []; col = []; idx = [];
    for(const face of [1,-1]){ const b = pos.length/3; for(let j=0;j<ny;j++) for(let i=0;i<nx;i++) vert((X(i*st)-cx)*side,Y(j*st),face*at(i,j),u+i*st,v+j*st,face>0?1:.86);
     for(let j=0;j<ny-1;j++) for(let i=0;i<nx-1;i++){ const a = b+j*nx+i, c = a+nx; idx.push(a,c,a+1,a+1,c,c+1); } }
    turning.push([shape(),cx,side*z,side>0?0:Math.PI]); }
   [pos,uv,col,idx] = keep; continue; }
  const sheets = puff ? (both && z ? [[1,1],[1,-1],[-1,1],[-1,-1]] : [[1,1],[1,-1]]) : both ? [[1,1],[-1,1]] : [[1,1]]; // [which side of the building, front or back of a rounded piece]
  for(const [side,face] of sheets){ const b = pos.length/3; for(let j=0;j<ny;j++) for(let i=0;i<nx;i++){ const d = at(i,j), slope = at(i,j-1)-at(i,j+1); vert(X(i*st),Y(j*st),side*(z+face*d),u+i*st,v+j*st,puff ? (face*side>0||!both?1:.86) : Math.min(1.06,Math.max(.8,1-slope*.35*(kind==='roof'?1:0)-(kind==='roof'?.04:0)))); }
   for(let j=0;j<ny-1;j++) for(let i=0;i<nx-1;i++){ const a = b+j*nx+i, c = a+nx; idx.push(a,c,a+1,a+1,c,c+1); } }
  // the stone steps are solid blocks through the gate: ends and top wear the same painted stone as the front
  if(STONE[name]){ const [x1,x2,y1,y2,v1] = STONE[name], end = z-.012, quad = (p,c) => { const [a,b,d,e] = p.map(([x,y,zz,s,t]) => vert(X(x),Y(y),zz,u+(s?x2-14:x1+14),v+(t?y2-4:v1+3),c)); idx.push(a,b,d,d,b,e); };
   for(const x of [x1,x2]) quad([[x,y1,end,0,0],[x,y2,end,0,1],[x,y1,-end,1,0],[x,y2,-end,1,1]],.93);
   quad([[x1,y1,end,0,0],[x1,y1,-end,0,1],[x2,y1,end,1,0],[x2,y1,-end,1,1]],1.04); }
  // close the piece all round, from its front edge to the back (or to the wall behind), in the colour of its own edge
  for(let k=0;k<seg.length;k+=4){ const [x1,y1,x2,y2] = seg.slice(k,k+4), L = Math.hypot(x2-x1,y2-y1)||1, ix = (y2-y1)/L*3, iy = -(x2-x1)/L*3, up = (x2-x1)/L, c = up<-.5||up>.5 ? .82 : .74, z1 = deep(x1,y1), z2 = deep(x2,y2), b1 = both?-z1:-.05, b2 = both?-z2:-.05;
   const a = vert(X(x1),Y(y1),z1,u+x1+ix,v+y1+iy,c), d = vert(X(x2),Y(y2),z2,u+x2+ix,v+y2+iy,c), e = vert(X(x1),Y(y1),b1,u+x1+ix,v+y1+iy,c), f = vert(X(x2),Y(y2),b2,u+x2+ix,v+y2+iy,c); idx.push(a,e,d,d,e,f); } }
 mat.vertexColors = true; mat.side = THREE.DoubleSide; const whole = new THREE.Mesh(shape(),mat), eye = new THREE.Vector3();
 for(const [g,x,z,out] of turning){ const m = new THREE.Mesh(g,mat); m.position.set(x,0,z); m.rotation.y = out; whole.add(m);
  m.onBeforeRender = (r,sc,camera) => { whole.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld)); const a = Math.atan2(eye.x-x,eye.z-z)-out, d = Math.atan2(Math.sin(a),Math.cos(a));
   m.rotation.y = out+d*Math.min(1,Math.max(0,(Math.abs(d)-.45)/.45)); m.updateMatrixWorld(); }; } // seen from the front nothing moves
 return whole; }
