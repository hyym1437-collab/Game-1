// المجسّمات: ناس وسيارات ونخل. كلها مرسومة بالكود
import*as T from'three';import{mergeGeometries as mg}from'three/examples/jsm/utils/BufferGeometryUtils.js';
const V3=T.Vector3;
export function tint(g,c){g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');const n=g.attributes.position.count,a=new Float32Array(n*3),k=new T.Color(c);for(let i=0;i<n;i++)a.set([k.r,k.g,k.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g}
export const merge=a=>mg(a,false);
const sph=(r,c,x,y,z,sx=1,sy=1,sz=1,w=14,h=10)=>tint(new T.SphereGeometry(r,w,h).scale(sx,sy,sz).translate(x,y,z),c);
const box=(w,h,d,c,x,y,z)=>tint(new T.BoxGeometry(w,h,d).translate(x,y,z),c);
const lathe=(p,c,sz=.68,n=18)=>tint(new T.LatheGeometry([...p].reverse().map(([r,y])=>new T.Vector2(r,y)),n).scale(1,1,sz),c);
const limb=(r0,r1,l,c,y=0)=>lathe([[0,y+r0*.8],[r0*.75,y+r0*.55],[r0,y],[(r0+r1)/2*1.04,y-l*.5],[r1,y-l],[r1*.6,y-l-r1*.3],[0,y-l-r1*.35]],c,1,10);
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.82});
const cache=new Map();
function parts(o){const key=[o.dress,o.c1,o.c2,o.skin,o.shem,o.beard,o.hair,o.f,o.helmet,o.cap,o.old,o.suit].join();if(cache.has(key))return cache.get(key);const b=[],sk=o.skin,th=0xf1efe8,ab=0x17171b;
  // الراس
  b.push(sph(.108,sk,0,1.6,.005,.9,1.16,1),sph(.015,sk,0,1.592,.108,.85,1.5,1.1,8,6),tint(new T.CylinderGeometry(.052,.06,.12,10).translate(0,1.46,0),sk));
  for(const s of[-1,1])b.push(sph(.0165,0xf4f1ec,s*.038,1.622,.094,1.2,.75,.6,8,6),sph(.0098,0x1c120c,s*.038,1.622,.104,1,1,.6,8,6),box(.036,.008,.012,o.old&&!o.f?0x77736d:0x1d1511,s*.038,1.65,.1));
  b.push(box(.045,.009,.01,o.f?0x9d4b45:0x8a4f42,0,1.543,.099));
  if(o.beard)b.push(sph(.1,o.old?0x8f8b85:o.hair,0,1.545,.022,.86,.62,.95),sph(.052,sk,0,1.572,.075,.75,.5,.8));
  if(o.f)b.push(sph(.13,o.dress==='abaya'?ab:o.c1,0,1.612,-.024,.96,1.12,.98),tint(new T.ConeGeometry(.2,.36,14,1,true).scale(1,1,.8).translate(0,1.42,-.015),o.dress==='abaya'?ab:o.c1));
  else if(o.helmet)b.push(sph(.128,0xe8b21c,0,1.672,0,1,.75,1.08),tint(new T.CylinderGeometry(.155,.155,.012,18).translate(0,1.668,.02),0xe8b21c));
  else if(o.cap)b.push(tint(new T.CylinderGeometry(.128,.112,.07,16).translate(0,1.72,0),o.c2),box(.16,.012,.1,0x141414,0,1.69,.12));
  else if(o.shem){const c=o.shem==='red'?0xc4453f:0xf4f2ed;b.push(sph(.127,c,0,1.655,-.012,.96,.86,1.02),tint(new T.CylinderGeometry(.118,.215,.36,16,1,true,Math.PI*.24,Math.PI*1.52).scale(1,1,.82).translate(0,1.485,-.02),c),tint(new T.TorusGeometry(.112,.013,6,20).rotateX(1.57).translate(0,1.715,-.012),0x101010),tint(new T.TorusGeometry(.11,.013,6,20).rotateX(1.57).translate(0,1.738,-.012),0x101010));
    if(o.shem==='red'){for(let i=0;i<9;i++){const a=Math.PI*.3+i/8*Math.PI*1.4;b.push(box(.02,.33,.006,0xf3e9e4,Math.sin(a)*.168,1.49,Math.cos(a)*.14-.02))}}}
  else b.push(sph(.116,o.hair,0,1.648,-.018,.94,.92,1));
  // الجسم
  const robe=o.dress==='thobe'?th:o.dress==='abaya'?ab:o.c1,long=o.dress!=='shirt';
  if(long)b.push(lathe([[.0,1.41],[.09,1.405],[.185,1.36],[.215,1.26],[.2,1.05],[.195,.9],[.21,.6],[.235,.2],[.25,.09]],robe,.7));
  else b.push(lathe([[0,1.41],[.09,1.405],[.19,1.36],[.215,1.24],[.19,1.05],[.182,.93],[.185,.88],[0,.88]],o.c1,.66),lathe([[.187,.93],[.186,.9],[.19,.84],[.12,.76],[0,.76]],o.c2,.66),box(.37,.03,.25,0x2b1c12,0,.915,0));
  if(o.dress==='thobe')b.push(box(.012,.34,.008,0xd6d2c6,0,1.22,.152));
  if(o.suit){b.push(tint(new T.CylinderGeometry(.03,.008,.3,4).scale(1,1,.3).translate(0,1.22,.148),0x7b1f2b),box(.1,.3,.004,0xf3f3f0,0,1.24,.143))}
  const arm=[limb(.052,.045,.56,long||o.suit?robe:o.c1),sph(.043,sk,0,-.6,.005,.8,1.25,1.1,8,6)];
  const leg=long?[limb(.05,.045,.62,o.dress==='thobe'?th:0x222226,-.18),sph(.06,o.dress==='thobe'?0x6b4a2f:0x191919,0,-.83,.05,.75,.55,1.7,8,6)]:[limb(.078,.06,.8,o.c2),sph(.062,0x1f1b19,0,-.83,.045,.78,.62,1.75,8,6)];
  const r={b:merge(b),a:merge(arm),l:merge(leg),long};cache.set(key,r);return r}
export class Human{
  constructor(o){this.o=o;this.g=new T.Group();this.in=new T.Group();this.g.add(this.in);this.ph=Math.random()*9;this.set(o)}
  set(o){this.o=o;this.in.clear();const p=parts(o),m=(g,x,y)=>{const q=new T.Mesh(g,mat);q.castShadow=true;q.position.set(x,y,0);this.in.add(q);return q};this.b=m(p.b,0,0);this.b.receiveShadow=true;this.A=[m(p.a,-.212,1.335),m(p.a,.212,1.335)];this.L=[m(p.l,-.09,.87),m(p.l,.09,.87)];this.long=p.long;this.g.scale.setScalar(o.h||1)}
  anim(dt,v,mode){this.ph+=dt*(v>.2?2.2+v*1.35:1.4);const s=Math.sin(this.ph),k=Math.min(1,v/5),A=this.A,L=this.L,I=this.in;
    if(mode==='work'||mode==='low'){const t=this.ph*3.2,q=Math.sin(t);I.rotation.x=mode==='low'?.25:.12;I.position.set(0,mode==='low'?-.36:0,0);L[0].rotation.x=mode==='low'?-1.5:0;L[1].rotation.x=mode==='low'?.5:0;A[0].rotation.set(-1.15+q*.22,0,.18);A[1].rotation.set(-1.25-q*.25,0,-.18);this.b.rotation.set(.12,q*.05,0);return}if(mode==='lie'){I.rotation.x=-Math.PI/2;I.position.set(0,.12,.85);A[0].rotation.set(0,0,-.12);A[1].rotation.set(0,0,.12);L[0].rotation.x=L[1].rotation.x=0;return}
    if(mode==='sit'){I.rotation.x=0;I.position.set(0,-.42,0);L[0].rotation.x=L[1].rotation.x=-1.5;A[0].rotation.set(-.7,0,-.08);A[1].rotation.set(-.7,0,.08);return}
    I.rotation.x=0;I.position.set(0,v>.2?Math.abs(Math.cos(this.ph))*.035*(.4+k):0,0);const la=v>.2?(.32+k*.5)*(this.long?.4:1):0;L[0].rotation.x=s*la;L[1].rotation.x=-s*la;const aa=v>.2?.3+k*.62:0;
    A[0].rotation.set(-s*aa+(mode==='phone'?-1.15:0),0,-.09-(v>.2?0:Math.sin(this.ph)*.012));A[1].rotation.set(mode==='talk'?-.75+Math.sin(this.ph*2.3)*.28:s*aa,0,.09+(mode==='talk'?-.2:0));this.b.rotation.y=v>.2?s*.07:0;this.b.rotation.x=k*.07}
}
// ───── نخل وشجر
export function palm(){const a=[];for(let i=0;i<7;i++)a.push(tint(new T.CylinderGeometry(.17-.008*i,.2-.008*i,.78,8).translate(Math.sin(i*.35)*.05,.38+i*.74,0),i%2?0x7d6246:0x6b533a));const f=[];
  const fr=(yaw,dr,c)=>{const n=7,W=.5,ps=[];const P=t=>[t*2.9,5.35+Math.sin(t*2.2)*1.0*(1-dr)-t*t*(1.1+dr*1.9)],w=t=>W*Math.sin(Math.min(1,t*1.15+.12)*Math.PI*.93)+.03;for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,[x0,y0]=P(t),[x1,y1]=P(u),a0=w(t),a1=w(u),d=.34;for(const s of[-1,1]){const q=[[x0,y0,0],[x1,y1,0],[x1+.12,y1-a1*d,s*a1],[x0+.12,y0-a0*d,s*a0]];const ix=s>0?[0,2,1,0,3,2]:[0,1,2,0,2,3];for(const k of ix)ps.push(...q[k])}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.computeVertexNormals();g.rotateY(yaw);return tint(g,c)};
  for(let i=0;i<11;i++)f.push(fr(i/11*6.283,.12,i%2?0x5c7a3a:0x6d8a45));for(let i=0;i<9;i++)f.push(fr(i/9*6.283+.3,.75,i%3?0x4f6b34:0x8c8248));for(let i=0;i<4;i++)f.push(sph(.16,0x9a5a22,Math.cos(i*1.6)*.3,4.95,Math.sin(i*1.6)*.3,1,1.5,1,7,5));return merge([...a.map(g=>(g.deleteAttribute('uv'),g)),...f])}
export function tree(){const a=[tint(new T.CylinderGeometry(.12,.2,2.4,7).translate(0,1.2,0),0x5f4b38)];const r=n=>{const s=Math.sin(n*127.1)*43758.5;return s-Math.floor(s)};for(let i=0;i<13;i++){const an=i*2.4,d=.35+r(i)*1.1,g=new T.IcosahedronGeometry(.62+r(i+9)*.45,1);const p=g.attributes.position;for(let k=0;k<p.count;k++){const n=.82+r(Math.round(p.getX(k)*50)+Math.round(p.getY(k)*70)*3+Math.round(p.getZ(k)*90)*7+i)*.36;p.setXYZ(k,p.getX(k)*n,p.getY(k)*n*.72,p.getZ(k)*n)}g.computeVertexNormals();a.push(tint(g.translate(Math.cos(an)*d,2.7+r(i+4)*1.2,Math.sin(an)*d),[0x4e6b36,0x5d7a3e,0x44602f][i%3]))}return merge(a)}
