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
function parts(o){const key=[o.dress,o.c1,o.c2,o.skin,o.shem,o.beard,o.hair,o.f,o.helmet,o.cap,o.old,o.suit,o.hs,o.hij,o.tc,o.ac,o.bd,o.st,o.sh,o.hd,o.tr,o.vt,o.jk,o.ct,o.tie,o.sc,o.blt,o.ep,o.pc,o.bs,o.sp,o.shoe].join();if(cache.has(key))return cache.get(key);const b=[],sk=o.skin,th=o.tc||0xf1efe8,ab=o.ac||0x17171b;
  // الراس
  b.push(sph(.108,sk,0,1.6,.005,.9,1.16,1),sph(.015,sk,0,1.592,.108,.85,1.5,1.1,8,6),tint(new T.CylinderGeometry(.052,.06,.12,10).translate(0,1.46,0),sk));
  for(const s of[-1,1])b.push(sph(.0165,0xf4f1ec,s*.038,1.622,.094,1.2,.75,.6,8,6),sph(.0098,0x1c120c,s*.038,1.622,.104,1,1,.6,8,6),box(.036,.008,.012,o.old&&!o.f?0x77736d:0x1d1511,s*.038,1.65,.1));
  b.push(box(.045,.009,.01,o.f?0x9d4b45:0x8a4f42,0,1.543,.099));
  if(o.beard)b.push(sph(.1,o.old?0x8f8b85:o.hair,0,1.545,.022,.86,.62,.95),sph(.052,sk,0,1.572,.075,.75,.5,.8));
  const HC=()=>b.push(sph(.116,o.hair,0,1.648,-.018,.94,.92,1));
  if(o.hs){HC();const H=o.hair;if(o.hs==='curly')for(let i=0;i<22;i++){const a=i*2.4,q=i/22,y=1.6+q*.15,R=.112*Math.sqrt(1-q*q*.72);if(Math.cos(a)>.45&&y<1.69)continue;b.push(sph(.042,H,Math.sin(a)*R,y,Math.cos(a)*R-.018,1,1,1,7,6))}
    if(o.hs==='mess')for(let i=0;i<9;i++)b.push(tint(new T.ConeGeometry(.034,.11,5).rotateX(-.5).rotateY(i*.7).translate(Math.sin(i*2.4)*.06,1.755,Math.cos(i*2.4)*.06-.02),H));
    if(o.hs==='cap')b.push(tint(new T.SphereGeometry(.122,16,8,0,6.3,0,1.5).scale(.97,.95,1.03).translate(0,1.655,-.01),o.c1),box(.15,.014,.12,o.c1,0,1.672,.135));
    if(/long|pony|braid|bun/.test(o.hs))b.push(sph(.05,H,-.092,1.6,.01,.5,1.35,1.1),sph(.05,H,.092,1.6,.01,.5,1.35,1.1));
    if(o.hs==='long')b.push(tint(new T.CylinderGeometry(.112,.135,.4,14,1,false).scale(1,1,.5).translate(0,1.47,-.085),H),sph(.13,H,0,1.28,-.085,1,.4,.5));
    if(o.hs==='pony')b.push(sph(.05,H,0,1.68,-.14),tint(new T.ConeGeometry(.055,.36,9).rotateX(Math.PI-.22).translate(0,1.5,-.2),H),sph(.028,o.c1,0,1.68,-.125,1.3,1,1));
    if(o.hs==='bun')b.push(sph(.066,H,0,1.76,-.075),tint(new T.TorusGeometry(.045,.01,6,14).rotateX(1.2).translate(0,1.725,-.06),o.c1));
    if(o.hs==='braid')for(let i=0;i<7;i++)b.push(sph(.04-.002*i,H,(i%2?.012:-.012),1.6-i*.055,-.13-i*.006,1,.85,.9,8,6))}
  else if(o.f)b.push(sph(.13,o.hij||(o.dress==='abaya'?ab:o.c1),0,1.612,-.024,.96,1.12,.98),tint(new T.ConeGeometry(.2,.36,14,1,true).scale(1,1,.8).translate(0,1.42,-.015),o.hij||(o.dress==='abaya'?ab:o.c1)));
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
  if(o.suit){b.push(tint(new T.CylinderGeometry(.03,.008,.3,4).scale(1,1,.3).translate(0,1.22,.148),o.tie||0x7b1f2b),box(.1,.3,.004,0xf3f3f0,0,1.24,.143))}
  // إضافات الملابس: قشرة مفتوحة من قدام فوق اللبس
  const shell=(pts,c,gap,k=.7)=>{const g=new T.LatheGeometry([...pts].reverse().map(([q,y])=>new T.Vector2(q,y)),22,gap,Math.PI*2-gap*2).scale(1,1,k),n=g.index.array.slice(),e=[];for(let i=0;i<n.length;i+=3)e.push(n[i],n[i+1],n[i+2],n[i],n[i+2],n[i+1]);const N=g.attributes.normal.array.slice();g.setIndex(e);g.computeVertexNormals();g.attributes.normal.array.set(N);return tint(g,c)},ring=(R,t,y,c,k=.68)=>tint(new T.TorusGeometry(R,t,6,24).rotateX(1.57).scale(1,1,k).translate(0,y,0),c);
  if(o.bd)for(let i=0;i<5;i++)b.push(ring([.187,.189,.196,.206,.213][i],.008,1.0+i*.065,o.bd,.67));
  if(o.st&&!o.tr)b.push(ring(.209,.016,1.2,o.st,.67),box(.07,.09,.006,o.st,.07,1.3,.137));if(o.tr)b.push(box(.012,.4,.006,o.st,0,1.15,.139),ring(.19,.01,1.3,o.st,.7));
  if(o.hd)b.push(tint(new T.TorusGeometry(.1,.04,8,18).rotateX(1.35).scale(1.05,1,.95).translate(0,1.42,-.035),o.c1),box(.2,.1,.02,new T.Color(o.c1).multiplyScalar(.8).getHex(),0,1.02,.125),box(.008,.12,.008,0xf0f0ee,-.03,1.33,.135),box(.008,.12,.008,0xf0f0ee,.03,1.33,.135));
  if(o.vt)b.push(shell([[.1,1.412],[.198,1.368],[.226,1.24],[.21,1.05],[.205,.93],[.208,.9]],o.vt,.42));
  if(o.jk)b.push(shell([[.1,1.415],[.2,1.37],[.23,1.24],[.212,1.05],[.207,.92],[.21,.86]],o.jk,.36),...[-1,1].map(q=>tint(new T.BoxGeometry(.045,.2,.01).rotateZ(q*.28).translate(q*.085,1.31,.152),new T.Color(o.jk).multiplyScalar(.75).getHex())));
  if(o.ct)b.push(shell([[.1,1.418],[.202,1.374],[.232,1.25],[.218,1.05],[.225,.8],[.25,.45],[.265,.3]],o.ct,.38,.74));
  if(o.sc)b.push(tint(new T.TorusGeometry(.082,.034,8,18).rotateX(1.45).translate(0,1.435,.005),o.sc),box(.07,.26,.02,o.sc,.05,1.29,.158));
  if(o.tie&&!o.suit)b.push(tint(new T.CylinderGeometry(.026,.008,.3,4).scale(1,1,.3).translate(0,1.22,.146),o.tie),box(.03,.03,.02,o.tie,0,1.385,.105));
  if(o.blt)b.push(ring(.2,.016,1.04,o.blt,.7),ring(.1,.012,1.4,o.blt,.8));
  if(o.ep)for(const q of[-1,1])b.push(box(.09,.014,.07,0x1b2438,q*.165,1.39,0),box(.012,.017,.072,0xd9a93a,q*.15,1.391,0),box(.012,.017,.072,0xd9a93a,q*.178,1.391,0));if(o.ep)b.push(box(.07,.02,.008,0xd9a93a,.085,1.29,.14));
  if(o.pc&&!o.hij)b.push(tint(new T.CylinderGeometry(.15,.122,.06,18).translate(0,1.745,-.005),0x1b2438),tint(new T.CylinderGeometry(.124,.124,.03,18).translate(0,1.705,-.005),0xd9a93a),box(.17,.012,.1,0x101216,0,1.7,.13));
  if(o.bs)b.push(shell([[.1,1.42],[.21,1.378],[.245,1.25],[.245,1.0],[.26,.6],[.285,.2],[.29,.13]],o.bs,.3,.76),...[-1,1].map(q=>tint(new T.BoxGeometry(.022,1.2,.012).rotateZ(q*.022).translate(q*.078,.79,.197),0xd9a93a)),ring(.104,.012,1.415,0xd9a93a,.85));
  if(o.sp)b.push(ring(.115,.03,1.425,0xb9bec6,.95),box(.3,.42,.13,0xdedbd2,0,1.2,-.2),box(.16,.12,.05,0x9aa2ac,0,1.2,.15),box(.03,.03,.02,0xd23b2e,-.04,1.22,.18),box(.03,.03,.02,0x2f8a4a,.03,1.22,.18),ring(.2,.018,.93,0xe8632c,.7),box(.07,.045,.006,0x1f6f4a,.11,1.32,.143));
  const arm=[limb(o.sp?.066:.052,o.sp?.06:.045,.56,o.ct||o.jk||o.bs||(long||o.suit?robe:o.c1)),...(o.sp?[ring(.064,.012,-.3,0xe8632c,1)]:o.st&&o.tr?[box(.012,.5,.012,o.st,0,-.28,.045)]:o.bs?[ring(.052,.01,-.55,0xd9a93a,1)]:[]),sph(.043,o.sp?0xb9bec6:sk,0,-.6,.005,.8,1.25,1.1,8,6)];
  const leg=long?[limb(.05,.045,.62,o.dress==='thobe'?th:0x222226,-.18),sph(.06,o.dress==='thobe'?0x6b4a2f:0x191919,0,-.83,.05,.75,.55,1.7,8,6)]:[...(o.sh?[limb(.086,.084,.32,o.c2),limb(.06,.05,.78,sk),limb(.055,.054,.2,o.st,-.58)]:[limb(o.sp?.092:.078,o.sp?.078:.06,.8,o.c2),...(o.tr?[box(.012,.68,.02,o.tr,.07,-.38,0),box(.012,.68,.02,o.tr,-.07,-.38,0)]:o.sp?[ring(.09,.012,-.42,0xe8632c,1)]:[])]),sph(.062,o.shoe||0x1f1b19,0,-.83,.045,.78,.62,1.75,8,6)];
  const r={b:merge(b),a:merge(arm),l:merge(leg),long};cache.set(key,r);return r}
export class Human{
  constructor(o){this.o=o;this.g=new T.Group();this.in=new T.Group();this.g.add(this.in);this.ph=Math.random()*9;this.set(o)}
  set(o){this.o=o;this.in.clear();const p=parts(o),m=(g,x,y)=>{const q=new T.Mesh(g,mat);q.castShadow=true;q.position.set(x,y,0);this.in.add(q);return q};this.b=m(p.b,0,0);this.b.receiveShadow=true;this.A=[m(p.a,-.212,1.335),m(p.a,.212,1.335)];this.L=[m(p.l,-.09,.87),m(p.l,.09,.87)];this.long=p.long;this.g.scale.setScalar(o.h||1)}
  anim(dt,v,mode){this.ph+=dt*(v>.2?2.2+v*1.35:1.4);const s=Math.sin(this.ph),k=Math.min(1,v/5),A=this.A,L=this.L,I=this.in;
    if(mode==='lie'){I.rotation.x=-Math.PI/2;I.position.set(0,.12,.85);A[0].rotation.set(0,0,-.12);A[1].rotation.set(0,0,.12);L[0].rotation.x=L[1].rotation.x=0;return}
    if(mode==='sit'){I.rotation.x=0;I.position.set(0,-.42,0);L[0].rotation.x=L[1].rotation.x=-1.5;A[0].rotation.set(-.7,0,-.08);A[1].rotation.set(-.7,0,.08);return}
    if(mode==='carry'||mode==='work'||mode==='fish'){this.anim(dt,v,'');const w=mode==='work'?Math.sin(this.ph*(v>.2?1:5))*.35:0;A[0].rotation.set(-1.15+w,0,.12);A[1].rotation.set(-1.15-w,0,-.12);return}
    I.rotation.x=0;I.position.set(0,v>.2?Math.abs(Math.cos(this.ph))*.035*(.4+k):0,0);const la=v>.2?(.32+k*.5)*(this.long?.4:1):0;L[0].rotation.x=s*la;L[1].rotation.x=-s*la;const aa=v>.2?.3+k*.62:0;
    A[0].rotation.set(-s*aa+(mode==='phone'?-1.15:0),0,-.09-(v>.2?0:Math.sin(this.ph)*.012));A[1].rotation.set(mode==='talk'?-.75+Math.sin(this.ph*2.3)*.28:s*aa,0,.09+(mode==='talk'?-.2:0));this.b.rotation.y=v>.2?s*.07:0;this.b.rotation.x=k*.07}
}
// ───── السيارات
export function carGeo(k){const suv=k==='suv',sp=k==='super',H=suv?.32:sp?-.2:0,L=suv?2.35:2.25;
  const low=new T.Shape();low.moveTo(-L,.38);low.lineTo(-L-.02,.62+H*.5);low.quadraticCurveTo(-L+.05,.86+H*.6,-L+.35,.88+H*.6);low.lineTo(1.0,.92+H*.6);low.quadraticCurveTo(L-.15,.84+H*.6,L,.66+H*.4);low.lineTo(L+.02,.4);
  low.lineTo(1.82,.34);low.absarc(1.42,.34,.4,0,Math.PI,false);low.lineTo(-1,.32);low.absarc(-1.4,.34,.4,0,Math.PI,false);low.closePath();
  const ex=(s,w,b)=>new T.ExtrudeGeometry(s,{depth:w-b*2,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:5}).translate(0,0,-(w-b*2)/2).rotateY(-Math.PI/2);
  const top=new T.Shape();const y=.86+H*.6,t=1.4+H*1.25;top.moveTo(-L+(suv?.12:.5),y);top.quadraticCurveTo(-L+(suv?.2:.95),t,-L+(suv?.5:1.35),t);top.lineTo(suv?.25:.1,t);top.quadraticCurveTo(.4,t-.02,1.12,y);top.closePath();
  const strip=g=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');return g};
  const body=strip(ex(low,1.78,.09)),glass=strip(ex(top,1.52,.13));
  const roof=new T.BoxGeometry(1.2,.05,suv?2.35:1.25).translate(0,t+.115-.13+.03,(-L+(suv?.5:1.35)+(suv?.25:.1))/2);
  const pil=[];for(const s of[-1,1])pil.push(new T.BoxGeometry(.05,t-y,.09).translate(s*.755,(t+y)/2,-.35));
  const paint=merge([body,strip(roof),...pil.map(strip)]);
  const tr=[];for(const s of[-1,1])tr.push(box(.34,.13,.06,0xfdf6e2,s*.62,.68+H*.4,L+.06),box(.36,.12,.05,0xa3140f,s*.62,.74+H*.5,-L-.08),box(.2,.12,.14,0x1a1a1a,s*.98,1.0+H*.6,.78),box(.012,.025,.14,0xcfcfcf,s*.985,.8+H*.5,-.15));
  tr.push(box(1.05,.17,.05,0x111315,0,.5+H*.3,L+.08),box(.5,.12,.03,0xf0f0ea,0,.45,L+.115),box(.5,.12,.03,0xf0f0ea,0,.56,-L-.1),box(1.72,.12,4.3,0x17181a,0,.33,0));
  for(const x of[-1,1])for(const z of[1.42,-1.4])tr.push(tint(new T.CylinderGeometry(.335,.335,.22,18).rotateZ(1.57).translate(x*.8,.335,z),0x141414),tint(new T.CylinderGeometry(.2,.2,.235,10).rotateZ(1.57).translate(x*.8,.335,z),0xb9bcbe),tint(new T.CylinderGeometry(.06,.06,.245,8).rotateZ(1.57).translate(x*.8,.335,z),0x4a4a4a));
  if(sp){for(const s of[-1,1])tr.push(box(.08,.3,.3,0x15181a,s*.62,.88,-L+.25));tr.push(box(1.7,.05,.42,0x15181a,0,1.05,-L+.22),box(1.9,.06,.5,0x15181a,0,.3,L-.1))}return{paint,glass,trim:merge(tr)}}
export const carMat={paint:new T.MeshPhysicalMaterial({roughness:.32,metalness:.35,clearcoat:1,clearcoatRoughness:.08}),glass:new T.MeshStandardMaterial({color:0x11161a,roughness:.06,metalness:.7}),trim:new T.MeshStandardMaterial({vertexColors:true,roughness:.5})};
const cg={};export function car(k,c){const G=cg[k]||(cg[k]=carGeo(k)),g=new T.Group();const p=carMat.paint.clone();p.color.set(c);for(const[a,m]of[['paint',p],['glass',carMat.glass],['trim',carMat.trim]]){const q=new T.Mesh(G[a],m);q.castShadow=true;g.add(q)}return g}
export function bike(c){const a=[],tub=(x0,y0,z0,x1,y1,z1,r,cc)=>{const p=new V3(x0,y0,z0),q=new V3(x1,y1,z1),d=q.clone().sub(p),g=new T.CylinderGeometry(r,r,d.length(),6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize()));p.add(q).multiplyScalar(.5);g.translate(p.x,p.y,p.z);a.push(tint(g,cc))};
  for(const z of[.52,-.52])a.push(tint(new T.TorusGeometry(.33,.025,6,24).rotateY(1.57).translate(0,.35,z),0x181818));tub(0,.35,-.52,0,.38,-.05,.018,c);tub(0,.38,-.05,0,.85,.36,.022,c);tub(0,.35,-.52,0,.8,-.2,.016,c);tub(0,.38,-.05,0,.92,-.24,.02,c);tub(0,.8,-.2,0,.83,.36,.02,c);tub(0,.35,.52,0,1.0,.34,.018,c);tub(-.26,1.02,.3,.26,1.02,.3,.014,0x222222);a.push(box(.13,.05,.24,0x20160f,0,.95,-.25));const m=new T.Mesh(merge(a),carMat.trim);m.castShadow=true;const g=new T.Group();g.add(m);return g}
// ───── نخل وشجر
export function palm(){const a=[];for(let i=0;i<7;i++)a.push(tint(new T.CylinderGeometry(.17-.008*i,.2-.008*i,.78,8).translate(Math.sin(i*.35)*.05,.38+i*.74,0),i%2?0x7d6246:0x6b533a));const f=[];
  const fr=(yaw,dr,c)=>{const n=7,W=.5,ps=[];const P=t=>[t*2.9,5.35+Math.sin(t*2.2)*1.0*(1-dr)-t*t*(1.1+dr*1.9)],w=t=>W*Math.sin(Math.min(1,t*1.15+.12)*Math.PI*.93)+.03;for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,[x0,y0]=P(t),[x1,y1]=P(u),a0=w(t),a1=w(u),d=.34;for(const s of[-1,1]){const q=[[x0,y0,0],[x1,y1,0],[x1+.12,y1-a1*d,s*a1],[x0+.12,y0-a0*d,s*a0]];const ix=s>0?[0,2,1,0,3,2]:[0,1,2,0,2,3];for(const k of ix)ps.push(...q[k])}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.computeVertexNormals();g.rotateY(yaw);return tint(g,c)};
  for(let i=0;i<11;i++)f.push(fr(i/11*6.283,.12,i%2?0x5c7a3a:0x6d8a45));for(let i=0;i<9;i++)f.push(fr(i/9*6.283+.3,.75,i%3?0x4f6b34:0x8c8248));for(let i=0;i<4;i++)f.push(sph(.16,0x9a5a22,Math.cos(i*1.6)*.3,4.95,Math.sin(i*1.6)*.3,1,1.5,1,7,5));return merge([...a.map(g=>(g.deleteAttribute('uv'),g)),...f])}
export function tree(){const a=[tint(new T.CylinderGeometry(.12,.2,2.4,7).translate(0,1.2,0),0x5f4b38)];const r=n=>{const s=Math.sin(n*127.1)*43758.5;return s-Math.floor(s)};for(let i=0;i<13;i++){const an=i*2.4,d=.35+r(i)*1.1,g=new T.IcosahedronGeometry(.62+r(i+9)*.45,1);const p=g.attributes.position;for(let k=0;k<p.count;k++){const n=.82+r(Math.round(p.getX(k)*50)+Math.round(p.getY(k)*70)*3+Math.round(p.getZ(k)*90)*7+i)*.36;p.setXYZ(k,p.getX(k)*n,p.getY(k)*n*.72,p.getZ(k)*n)}g.computeVertexNormals();a.push(tint(g.translate(Math.cos(an)*d,2.7+r(i+4)*1.2,Math.sin(an)*d),[0x4e6b36,0x5d7a3e,0x44602f][i%3]))}return merge(a)}

// ───── أشياء الشغل
export const ITEM=(c,k='box')=>{const a=[];if(k==='box')a.push(box(.46,.34,.36,c,0,.17,0),box(.47,.03,.08,0xe9ddc0,0,.33,0));else if(k==='sack')a.push(sph(.24,c,0,.2,0,1.2,.85,.85));else if(k==='cup')a.push(tint(new T.CylinderGeometry(.075,.055,.17,12).translate(0,.1,0),c),tint(new T.CylinderGeometry(.08,.08,.02,12).translate(0,.19,0),0xf4f0e6));else if(k==='tray'){a.push(box(.55,.03,.36,0x8d8d88,0,.02,0));for(const x of[-.15,0,.15])a.push(sph(.085,c,x,.075,0,1,.6,1.5,8,6))}else if(k==='bag')a.push(box(.26,.3,.13,c,0,.15,0),tint(new T.TorusGeometry(.07,.01,5,12,3.14).translate(0,.3,0),0x222222));else if(k==='file')a.push(box(.25,.035,.33,c,0,.05,0),box(.23,.02,.31,0xffffff,0,.075,0));else if(k==='fish'){a.push(sph(.1,c,0,.1,0,.6,1,2.3),tint(new T.ConeGeometry(.09,.13,6).scale(.4,1,1).rotateX(1.57).translate(0,.1,-.27),c))}else if(k==='bott')a.push(tint(new T.CylinderGeometry(.06,.06,.17,10).translate(0,.09,0),c),tint(new T.CylinderGeometry(.045,.045,.05,10).translate(0,.2,0),0xffffff));const m=new T.Mesh(merge(a),mat);m.castShadow=true;return m};
export const meshOf=a=>{const m=new T.Mesh(merge(a),mat);m.castShadow=m.receiveShadow=true;return m};export const kit={box,sph,lathe,tint,limb};
export function busGeo(){const a=[box(2.5,2.5,10.4,0x1f7a63,0,.5,0),box(2.54,.5,10.42,0xf1ede2,0,.75,0),box(2.55,1.05,8.7,0x15202a,0,1.62,-.3),box(2.2,1.3,.06,0x15202a,0,1.5,5.2),box(1.6,.3,.08,0xe8b21c,0,2.65,5.2),box(2.2,.2,6,0xe4e4de,0,3,-.6)];for(const s of[-1,1]){a.push(box(.4,.2,.06,0xfff3d6,s*.85,.72,5.22),box(.4,.2,.06,0xa3140f,s*.85,.8,-5.22));for(const z of[3.3,-3.2])a.push(tint(new T.CylinderGeometry(.5,.5,.3,16).rotateZ(1.57).translate(s*1.12,.5,z),0x141414),tint(new T.CylinderGeometry(.26,.26,.32,10).rotateZ(1.57).translate(s*1.12,.5,z),0xb9bcbe))}const g=new T.Group();g.add(meshOf(a));return g}
export function planeGeo(){const a=[tint(new T.CapsuleGeometry(1.1,9,8,16).rotateX(1.57),0xf2f2ee),box(17,.18,2.1,0xdfe3e4,0,-.2,.3),box(6,.14,1.2,0xdfe3e4,0,.5,-5),box(.18,2.3,1.6,0x2a7657,0,1.6,-5),box(1.4,.5,.5,0x15202a,0,.62,4.6)];for(const s of[-1,1])a.push(tint(new T.CylinderGeometry(.5,.42,1.9,12).rotateX(1.57).translate(s*3.6,-.72,.7),0x2a7657));const g=new T.Group();g.add(meshOf(a));return g}
