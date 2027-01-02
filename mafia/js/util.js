// Shared helpers: math, seeded random, collision world
import * as THREE from 'three';
export const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2;
export const damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
export const dampAng=(a,b,k,dt)=>a+angDiff(a,b)*(1-Math.exp(-k*dt));
export const dist2=(ax,az,bx,bz)=>Math.hypot(ax-bx,az-bz);
export function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
export const hash=n=>rng(n*7919+13)();
export const pick=(a,r=Math.random())=>a[Math.floor(r*a.length)%a.length];
export const money=n=>Math.round(n).toLocaleString('en-US')+' ر.س';

// ---- collision world: axis-aligned boxes in a hash grid ----
const CELL=12,grid=new Map();export const boxes=[];
export function addBox(x0,z0,x1,z1,y0=0,y1=4,opt={}){
  const b={x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:Math.min(z0,z1),z1:Math.max(z0,z1),y0,y1,see:!!opt.see,...opt};boxes.push(b);
  for(let i=Math.floor(b.x0/CELL);i<=Math.floor(b.x1/CELL);i++)for(let j=Math.floor(b.z0/CELL);j<=Math.floor(b.z1/CELL);j++){const k=i*4096+j;let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(b)}
  return b}
const EMPTY=[];
const cellAt=(x,z)=>grid.get(Math.floor(x/CELL)*4096+Math.floor(z/CELL))||EMPTY;
// push a circle out of every box it overlaps; returns true if touched
export function collide(p,r,y0=.3,y1=1.7){let hit=false;
  for(let pass=0;pass<2;pass++){const cx=Math.floor(p.x/CELL),cz=Math.floor(p.z/CELL);
    for(let i=cx-1;i<=cx+1;i++)for(let j=cz-1;j<=cz+1;j++){const l=grid.get(i*4096+j);if(!l)continue;
      for(const b of l){if(b.y1<=y0||b.y0>=y1)continue;const nx=clamp(p.x,b.x0,b.x1),nz=clamp(p.z,b.z0,b.z1);let dx=p.x-nx,dz=p.z-nz,d=dx*dx+dz*dz;
        if(d>=r*r)continue;hit=true;
        if(d>1e-8){d=Math.sqrt(d);const k=(r-d)/d;p.x+=dx*k;p.z+=dz*k;p.nx=dx/d;p.nz=dz/d}
        else{const l_=p.x-b.x0,r_=b.x1-p.x,t_=p.z-b.z0,b_=b.z1-p.z,m=Math.min(l_,r_,t_,b_);if(m===l_){p.x=b.x0-r;p.nx=-1;p.nz=0}else if(m===r_){p.x=b.x1+r;p.nx=1;p.nz=0}else if(m===t_){p.z=b.z0-r;p.nx=0;p.nz=-1}else{p.z=b.z1+r;p.nx=0;p.nz=1}}}}}
  return hit}
// ray against boxes. returns distance (max if none). see=true ignores glass
let stamp=1;
export function ray(ox,oy,oz,dx,dy,dz,max,see=false,out){let best=max;stamp++;
  const n=Math.ceil(max/5);let ci=1e9,cj=1e9;
  for(let s=0;s<=n;s++){const t=Math.min(s*5,max);if(t-9>best)break;const x=ox+dx*t,z=oz+dz*t,i=Math.floor(x/CELL),j=Math.floor(z/CELL);if(i===ci&&j===cj)continue;ci=i;cj=j;
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const l=grid.get(a*4096+b);if(!l||l.st===stamp)continue;l.st=stamp;
      for(const q of l){if(see&&q.see)continue;
        let t0=0,t1=best,ax=0;
        if(Math.abs(dx)<1e-9){if(ox<q.x0||ox>q.x1)continue}else{let u=(q.x0-ox)/dx,v=(q.x1-ox)/dx;if(u>v)[u,v]=[v,u];if(u>t0){t0=u;ax=1}if(v<t1)t1=v;if(t0>t1)continue}
        if(Math.abs(dz)<1e-9){if(oz<q.z0||oz>q.z1)continue}else{let u=(q.z0-oz)/dz,v=(q.z1-oz)/dz;if(u>v)[u,v]=[v,u];if(u>t0){t0=u;ax=3}if(v<t1)t1=v;if(t0>t1)continue}
        if(Math.abs(dy)<1e-9){if(oy<q.y0||oy>q.y1)continue}else{let u=(q.y0-oy)/dy,v=(q.y1-oy)/dy;if(u>v)[u,v]=[v,u];if(u>t0){t0=u;ax=2}if(v<t1)t1=v;if(t0>t1)continue}
        if(t0>0&&t0<best){best=t0;if(out){out.box=q;out.nx=ax===1?-Math.sign(dx):0;out.ny=ax===2?-Math.sign(dy):0;out.nz=ax===3?-Math.sign(dz):0}}}}}
  return best}
export function los(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az,d=Math.hypot(dx,dy,dz);if(d<.01)return true;return ray(ax,ay,az,dx/d,dy/d,dz/d,d,true)>=d-.05}

// ---- tileable noise texture: rg = normal, b = height, a = fine grain ----
export function noiseTexture(){const N=256,r=rng(7),h=new Float32Array(N*N);
  let amp=1;for(const f of[4,8,16,32,64]){const g=new Float32Array(f*f);for(let i=0;i<g.length;i++)g[i]=r();
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*f,v=y/N*f,i=u|0,j=v|0;let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const i1=(i+1)%f,j1=(j+1)%f;h[y*N+x]+=amp*lerp(lerp(g[j*f+i],g[j*f+i1],a),lerp(g[j1*f+i],g[j1*f+i1],a),b)}amp*=.55}
  let lo=9,hi=-9;for(const v of h){lo=Math.min(lo,v);hi=Math.max(hi,v)}for(let i=0;i<h.length;i++)h[i]=(h[i]-lo)/(hi-lo);
  const d=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,dx=h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N],dy=h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x];d[i*4]=clamp(128-dx*900,0,255);d[i*4+1]=clamp(128-dy*900,0,255);d[i*4+2]=h[i]*255;d[i*4+3]=r()*255}
  const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
export const U={uNoise:{value:null},uTime:{value:0},uNight:{value:0},uSun:{value:new THREE.Vector3(0,1,0)},uWet:{value:0}}; // shared uniforms

// ---- mesh builder with per-vertex colour and surface settings ----
export class MB{constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.i=[];this.k=0;this.T=null}
  set(col,rough=.8,metal=0,emis=0,kind=0){this.col=col instanceof THREE.Color?col:new THREE.Color(col);this.mt=[rough,metal,emis,kind];return this}
  v(x,y,z,nx,ny,nz){const T=this.T;if(T){const X=T.c*x+T.s*z+T.x,Z=-T.s*x+T.c*z+T.z;this.p.push(X,y+(T.y||0),Z);this.n.push(T.c*nx+T.s*nz,ny,-T.s*nx+T.c*nz)}else{this.p.push(x,y,z);this.n.push(nx,ny,nz)}
    this.c.push(this.col.r,this.col.g,this.col.b);this.m.push(...this.mt);return this.k++}
  quad(a,b,c,d,n){const q=[a,b,c,d].map(p=>this.v(p[0],p[1],p[2],n[0],n[1],n[2]));this.i.push(q[0],q[1],q[2],q[0],q[2],q[3])}
  box(x0,y0,z0,x1,y1,z1,skip=''){if(x0>x1)[x0,x1]=[x1,x0];if(z0>z1)[z0,z1]=[z1,z0];
    if(!skip.includes('E'))this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0]);
    if(!skip.includes('W'))this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]);
    if(!skip.includes('U'))this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0]);
    if(!skip.includes('D'))this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]);
    if(!skip.includes('S'))this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]);
    if(!skip.includes('N'))this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1])}
  cbox(x,y,z,w,h,d,skip){this.box(x-w/2,y,z-d/2,x+w/2,y+h,z+d/2,skip)}
  cyl(x,y0,z,r0,r1,h,seg=14,cap=true,axis='y'){const P=(a,t)=>{const r=t?r1:r0,c=Math.cos(a)*r,s=Math.sin(a)*r;return axis==='y'?[x+c,y0+t*h,z+s]:axis==='z'?[x+c,y0+s,z+t*h]:[x+t*h,y0+c,z+s]},N=a=>axis==='y'?[Math.cos(a),0,Math.sin(a)]:axis==='z'?[Math.cos(a),Math.sin(a),0]:[0,Math.cos(a),Math.sin(a)];
    for(let i=0;i<seg;i++){const a=i/seg*TAU,b=(i+1)/seg*TAU,A=N(a),B=N(b);const q=[this.v(...P(a,0),...A),this.v(...P(b,0),...B),this.v(...P(b,1),...B),this.v(...P(a,1),...A)];axis==='z'?this.i.push(q[0],q[1],q[2],q[0],q[2],q[3]):this.i.push(q[0],q[2],q[1],q[0],q[3],q[2]);
      if(cap){const ax=axis==='y'?[0,1,0]:axis==='z'?[0,0,1]:[1,0,0];for(const t of[0,1]){const s=t?1:-1,n=ax.map(v=>v*s),c=axis==='y'?[x,y0+t*h,z]:axis==='z'?[x,y0,z+t*h]:[x+t*h,y0,z];const w=[this.v(...c,...n),this.v(...P(a,t),...n),this.v(...P(b,t),...n)];(axis==='z')===(t===1)?this.i.push(w[0],w[1],w[2]):this.i.push(w[0],w[2],w[1])}}}}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('aM',new THREE.Float32BufferAttribute(this.m,4));g.setIndex(this.k>65535?new THREE.Uint32BufferAttribute(this.i,1):new THREE.Uint16BufferAttribute(this.i,1));g.computeBoundingSphere();return g}}
export const patch=(mat,key,fn)=>{mat.onBeforeCompile=s=>{for(const k in U)s.uniforms[k]=U[k];fn(s)};mat.customProgramCacheKey=()=>key;return mat};

// Entities that own a 3D view: taking one out of the list always takes its body out of the scene too
export class Ents extends Map{delete(k){const e=this.get(k);if(e?.view){e.view.dispose();e.view=null}return super.delete(k)}clear(){for(const e of this.values())if(e.view){e.view.dispose();e.view=null}super.clear()}}

export const NG=12; // rival gangs

// the rival gangs by name and colour, used by the map, the camps and the chat
export const GN=[['الذيابة','#e0566a'],['العقارب','#e8b83a'],['الظل','#a98bff'],['النمور','#ff9a4d'],['الصقور','#6fc3ff'],['البرق','#4fe0c4'],['الملثمين','#d9dde2'],['عيال الحارة','#b6e05a'],['الكواسر','#9a9aa4'],['القراصنة','#d9c49a'],['الأشباح','#ee7fd0'],['الرماة','#7f98ff']];
