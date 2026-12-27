// الرسم ثلاثي الأبعاد
import*as T from'three';
import{W,H,G,B,DIRS}from'./world.js';
import{TEAMS}from'./sim.js';
const CS=16,NC=W/CS;
const col=h=>new T.Color(h);
const LOOK={1:[0x8fae4b,0,0xc99b5f,0],2:[0xe3c58c,0],3:[0xa8815f,4],4:[0xb98247,1],5:[0x98a3ad,2],6:[0x352c4d,4],7:[0xd9ab74,2],8:[0x8a6140,1],9:[0x4f9a4a,6],10:[TEAMS[0].c,3],11:[TEAMS[1].c,3],12:[TEAMS[2].c,3],13:[TEAMS[3].c,3],14:[0xf0dfbf,0],15:[0x2f8f93,5]};
export const blockColor=b=>b>=20?TEAMS[b-20].c:(LOOK[b]||[0xffffff])[0];
function atlas(){const s=128,c=document.createElement('canvas');c.width=s*4;c.height=s*2;const x=c.getContext('2d');
  const cell=(i,f)=>{x.save();x.translate((i%4)*s,(i>>2)*s);x.beginPath();x.rect(0,0,s,s);x.clip();x.fillStyle='#e9e9e9';x.fillRect(0,0,s,s);f();x.restore()};
  const g=(v,a=1)=>`rgba(${v},${v},${v},${a})`,R=Math.random,sp=(n,a)=>{for(let i=0;i<n;i++){x.fillStyle=g(R()<.5?255:150,a*R());const q=4+R()*14;x.fillRect(R()*s,R()*s,q,q)}},bev=()=>{x.fillStyle=g(255,.35);x.fillRect(0,0,s,5);x.fillStyle=g(90,.22);x.fillRect(0,s-5,s,5)};
  cell(0,()=>{sp(70,.3)});
  cell(1,()=>{for(let i=0;i<4;i++){x.fillStyle=g(222+R()*30);x.fillRect(0,i*32,s,30);x.fillStyle=g(110,.6);x.fillRect(0,i*32+30,s,2);x.fillRect(R()*100+10,i*32,3,30);for(let j=0;j<4;j++){x.fillStyle=g(150,.25);x.fillRect(R()*60,i*32+6+j*6,40+R()*40,1.5)}}});
  cell(2,()=>{x.fillStyle=g(165);x.fillRect(0,0,s,s);for(let r=0;r<4;r++)for(let k=-1;k<3;k++){x.fillStyle=g(218+R()*34);x.fillRect(k*64+(r%2?32:0)+2,r*32+2,60,28);x.fillStyle=g(255,.3);x.fillRect(k*64+(r%2?32:0)+2,r*32+2,60,4)}});
  cell(3,()=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=g((i+j)%2?250:222);x.beginPath();x.roundRect(i*16+1,j*16+1,14,14,5);x.fill()}bev()});
  cell(4,()=>{sp(40,.35);x.strokeStyle=g(120,.5);x.lineWidth=3;for(let i=0;i<4;i++){x.beginPath();x.moveTo(R()*s,R()*s);x.lineTo(R()*s,R()*s);x.lineTo(R()*s,R()*s);x.stroke()}bev()});
  cell(5,()=>{x.fillStyle=g(225);x.fillRect(0,0,s,s);x.translate(64,64);x.fillStyle=g(255);for(let i=0;i<2;i++){x.rotate(Math.PI/4);x.fillRect(-34,-34,68,68)}x.fillStyle=g(150);for(let i=0;i<2;i++){x.rotate(Math.PI/4);x.fillRect(-17,-17,34,34)}x.strokeStyle=g(160);x.lineWidth=3;x.setTransform(1,0,0,1,s,s);x.strokeRect(1,1,s-2,s-2)});
  cell(6,()=>{for(let i=0;i<90;i++){x.fillStyle=g(140+R()*115,.8);x.save();x.translate(R()*s,R()*s);x.rotate(R()*3);x.fillRect(-10,-3,20,6);x.restore()}});
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;return t}
const F=[[[1,0,0],[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],.86],[[-1,0,0],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],.86],[[0,1,0],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],1],[[0,-1,0],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],.62],[[0,0,1],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],.93],[[0,0,-1],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],.93]];
const UV=[[0,0],[1,0],[1,1],[0,1]];
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,...o});
const mesh=(g,m,x=0,y=0,z=0,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;return o};
const SPH=new T.SphereGeometry(1,20,14),CYL=new T.CylinderGeometry(1,1,1,16),BOX=new T.BoxGeometry(1,1,1);
const box=(w,h,d,m,x,y,z)=>{const o=mesh(BOX,m,x,y,z);o.scale.set(w,h,d);return o},sph=(r,m,x,y,z,sy=1)=>{const o=mesh(SPH,m,x,y,z);o.scale.set(r,r*sy,r);return o},cyl=(r,h,m,x,y,z)=>{const o=mesh(CYL,m,x,y,z);o.scale.set(r,h,r);return o};
const MT={};const mt=(k,c,o)=>MT[k]||(MT[k]=M(c,o));
const LV=[0xb98247,0x98a3ad,0xdfe7ee,0x52e0e6];
export function item(k,e){const g=new T.Group(),L=[e?.sword??0,e?.pick??0];
  if(k==='sword'){const m=mt('s'+L[0],LV[L[0]],{metalness:L[0]>1?.5:0,roughness:.35});g.add(box(.09,.62,.03,m,0,.48,0));const t=box(.064,.064,.03,m,0,.79,0);t.rotation.z=Math.PI/4;g.add(t,box(.26,.05,.08,mt('gold',0xe9b13b,{metalness:.5,roughness:.4}),0,.16,0),box(.05,.2,.05,mt('lea',0x5a3826),0,.04,0))}
  else if(k==='pick'){const m=mt('s'+Math.max(0,L[1]),LV[L[1]]);g.add(box(.05,.65,.05,mt('lea',0x5a3826),0,.25,0),box(.44,.08,.07,m,0,.54,0));for(const s of[-1,1]){const q=box(.14,.07,.06,m,s*.24,.49,0);q.rotation.z=-s*.6;g.add(q)}}
  else if(k==='bow'){const t=mesh(new T.TorusGeometry(.36,.026,8,20,Math.PI),mt('wd',0x8a5a2e),0,.15,0);t.rotation.set(0,Math.PI/2,Math.PI/2*0);t.rotation.set(-Math.PI/2,Math.PI/2,0);g.add(t,box(.012,.72,.012,mt('wh',0xffffff),0,.15,0))}
  else if(k==='apple')g.add(sph(.13,mt('ap',0xf6b923,{metalness:.35,roughness:.3}),0,.12,0,.92),box(.02,.09,.02,mt('lea',0x5a3826),0,.27,0),box(.09,.02,.05,mt('lf',0x4f9a4a),.05,.28,0));
  else if(k==='fire')g.add(sph(.15,mt('fr',0xff7a1a,{emissive:0xff4a00,emissiveIntensity:1.4}),0,.12,0));
  else if(k==='tnt')g.add(...tntM());
  else{const b={wool:10+(e?.team??0),wood:4,stone:5,obs:6}[k]||10;g.add(box(.27,.27,.27,mt('b'+b,blockColor(b)),0,.12,0))}
  return g}
const tntM=()=>[box(.3,.3,.3,mt('tn',0xd8432f),0,.12,0),box(.31,.1,.31,mt('wh',0xffffff),0,.12,0),box(.03,.1,.03,mt('dk',0x222222),0,.32,0)];
export function label(txt,color='#fff',size=44){const c=document.createElement('canvas'),x=c.getContext('2d'),f=`700 ${size}px "Baloo Bhaijaan 2",Tahoma,sans-serif`;x.font=f;const w=Math.ceil(x.measureText(txt).width)+36;c.width=w;c.height=size*1.6;x.font=f;x.textAlign='center';x.textBaseline='middle';x.fillStyle='rgba(20,18,38,.62)';x.beginPath();x.roundRect(0,0,w,c.height,18);x.fill();x.fillStyle=color;x.direction='rtl';x.fillText(txt,w/2,c.height/2+2);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.scale.set(w/120,c.height/120,1);return s}
// شخصية: جسم مدوّر وأيدي وأرجل طافية، وشماغ بلون الفريق
export function person(tc,keeper){const g=new T.Group(),tm=mt('t'+tc,tc),sk=mt('sk',0xe8b98a),wt=mt('wt',0xf6efe2),dk=mt('dk',0x222222);
  const body=mesh(new T.CapsuleGeometry(.27,.34,6,16),keeper?mt('kp',0x6b4fa0):tm,0,.78,0);body.scale.z=.82;
  const belt=cyl(.285,.09,wt,0,.66,0);belt.scale.z=.24;
  const head=new T.Group();head.position.y=1.42;head.add(sph(.29,sk,0,0,0,.95));
  const cap=mesh(new T.SphereGeometry(.315,20,10,0,Math.PI*2,0,Math.PI*.5),keeper?wt:tm,0,.04,.015);head.add(cap);
  const drape=mesh(new T.SphereGeometry(.325,16,10,0,Math.PI,Math.PI*.35,Math.PI*.42),keeper?wt:tm,0,.02,.01);drape.material=drape.material.clone();drape.material.side=T.DoubleSide;head.add(drape);
  const ig=mesh(new T.TorusGeometry(.285,.032,8,24),dk,0,.14,.01);ig.rotation.x=Math.PI/2;head.add(ig);
  for(const s of[-1,1]){const e=sph(.045,dk,s*.105,-.01,-.262,1.5);e.scale.z=.02;head.add(e)}
  const pr={head,body};for(const[n,x,y]of[['hr',.4,.8],['hl',-.4,.8],['fr',.14,.12],['fl',-.14,.12]]){const o=new T.Group();o.position.set(x,y,0);if(n[0]==='h')o.add(sph(.105,sk,0,0,0));else{const f=sph(.13,dk,0,0,-.04,.75);f.scale.z=.19;o.add(f)}pr[n]=o;g.add(o)}
  const arm=new T.Group();g.add(body,belt,head,arm);g.u={...pr,arm,av:-1,hk:'',ph:0,item:null};return g}
function armor(u,l){if(u.av===l)return;u.av=l;u.arm.clear();while(u.head.children.length>(u.hn??=u.head.children.length))u.head.remove(u.head.children[u.hn]);if(!l)return;
  const m=mt('a'+l,[0,0x7a4a2a,0xd4dde6,0x4fdde2][l],{metalness:l>1?.45:0,roughness:.38});const c=mesh(new T.CapsuleGeometry(.3,.16,6,16),m,0,.86,0);c.scale.z=.86;u.arm.add(c);for(const s of[-1,1])u.arm.add(sph(.12,m,s*.32,1.04,0,.8));
  if(l>1){u.head.add(mesh(new T.SphereGeometry(.345,20,10,0,Math.PI*2,0,Math.PI*.46),m,0,.05,.01));u.head.add(sph(.05,m,0,.41,0))}}
export class View{
  constructor(canvas,g){this.g=g;const r=this.r=View.gl||(View.gl=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}));r.setPixelRatio(Math.min(devicePixelRatio,1.75));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.12;
    const s=this.s=new T.Scene();s.fog=new T.Fog(0xf3cfa6,70,190);this.cam=new T.PerspectiveCamera(74,1,.05,400);this.cam.rotation.order='YXZ';s.add(this.cam);
    s.add(new T.HemisphereLight(0xcfe3ff,0xd9a06a,1.75));const L=this.sun=new T.DirectionalLight(0xffdfb0,2.7);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:140});L.shadow.bias=-.0006;L.shadow.normalBias=.04;s.add(L,L.target);
    s.add(this.sky=new T.Mesh(new T.SphereGeometry(300,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float h=normalize(p).y;vec3 c=mix(vec3(.97,.80,.62),vec3(.55,.74,.86),smoothstep(-.02,.28,h));c=mix(c,vec3(.20,.40,.68),smoothstep(.22,.95,h));c=mix(c,vec3(.93,.72,.60),1.-smoothstep(-.5,0.,h));float d=max(0.,dot(normalize(p),normalize(vec3(.55,.42,.45))));c+=vec3(1.,.75,.4)*(pow(d,220.)*1.6+pow(d,9.)*.22);gl_FragColor=vec4(c,1.);}'})));
    const cl=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),new T.MeshStandardMaterial({color:0xfff3e2,roughness:1,transparent:true,opacity:.92}),150),d=new T.Object3D();for(let i=0;i<150;i++){const k=i%5,c=i-k,a=Math.sin(c*99.1)*1e4%6.28,q=20+Math.abs(Math.sin(c*7.7))*130,hi=c%4===0&&q>90;d.position.set(56+Math.cos(a)*q+k*5-10,(hi?46:-6)+Math.sin(i*3.1)*1.6,56+Math.sin(a)*q+Math.sin(i)*4);d.scale.set(5+k%3*2,1.8+k%2,4+k%2*2);d.updateMatrix();cl.setMatrixAt(i,d.matrix)}s.add(cl);this.cl=cl;
    this.mat=new T.MeshStandardMaterial({map:View.tx||(View.tx=atlas()),vertexColors:true,roughness:.92});this.ch=[];this.dirty=new Set();for(let i=0;i<NC*NC;i++){this.ch.push(null);this.dirty.add(i)}
    this.beds=g.w.bases.map((b,i)=>{const o=new T.Group(),m=mt('t'+TEAMS[i].c,TEAMS[i].c),w=mt('wd',0x8a5a2e);o.add(box(.96,.2,1.94,w,0,.18,0),box(.9,.2,1.86,m,0,.38,0),box(.76,.13,.42,mt('wh',0xffffff),0,.52,.66),box(.92,.05,1.1,mt('wt',0xf6efe2),0,.485,-.3),box(.93,.06,.5,m,0,.49,-.3),box(.96,.75,.1,w,0,.42,.96));for(const a of[-.4,.4])for(const c of[-.88,.88])o.add(box(.12,.2,.12,w,a,.1,c));o.position.set((b.bed[0][0]+b.bed[1][0])/2+.5,G,(b.bed[0][1]+b.bed[1][1])/2+.5);o.rotation.y=Math.atan2(b.ox,b.oz);s.add(o);return o});
    // جهاز الفلوس
    this.gen=g.gens.map((q,i)=>{const o=new T.Group();o.position.set(q.x,G,q.z);s.add(o);
      if(q.team>=0&&q.kind==='s'){const b=g.w.bases[q.team],m=new T.Group();m.position.set(b.ox*1.0,0,b.oz*1.0);m.rotation.y=Math.atan2(-b.ox,-b.oz);const tm=mt('t'+TEAMS[q.team].c,TEAMS[q.team].c),gd=mt('gold',0xe9b13b),dk=mt('dk',0x222222);m.add(box(1.5,1.9,.7,tm,0,.95,0),box(1.6,.14,.8,gd,0,1.94,0),box(1.6,.14,.8,gd,0,.07,0),box(1.1,.26,.12,dk,0,.55,.33),box(1.2,.08,.35,gd,0,.38,.45));
        const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');x.fillStyle='#10233a';x.fillRect(0,0,256,128);x.fillStyle='#8dffcf';x.font='84px Lalezar,Tahoma';x.textAlign='center';x.textBaseline='middle';x.fillText('فلوس',128,68);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(new T.PlaneGeometry(1.1,.55),new T.MeshBasicMaterial({map:t}));p.position.set(0,1.3,.356);m.add(p);for(const s2 of[-1,1])m.add(sph(.1,mt('lmp',0xffe08a,{emissive:0xffc040,emissiveIntensity:1.5}),s2*.6,2.08,0));o.add(m)}
      const pile=[];const mk=q.kind==='d'?()=>{const c=mesh(new T.OctahedronGeometry(.2),mt('dm',0x5ff0f0,{emissive:0x1b9aa8,emissiveIntensity:.7,roughness:.2,metalness:.1}));c.scale.y=1.35;return c}:q.kind==='e'?()=>{const c=mesh(new T.CylinderGeometry(.15,.15,.4,6),mt('em',0x3fdc7f,{emissive:0x0f8a45,emissiveIntensity:.7,roughness:.2}));return c}:q.kind==='s'?()=>{const c=box(.3,.09,.15,mt('ir',0xcfd8e2,{metalness:.45,roughness:.3,emissive:0x333b44}),0,0,0);c.rotation.y=Math.random()*3;return c}:()=>{const c=cyl(.15,.05,q.kind==='g'?mt('gc',0xffc232,{metalness:.45,roughness:.3,emissive:0x6b4300}):mt('sc',0xdfe6ee,{metalness:.45,roughness:.3,emissive:0x333b44}),0,0,0);return c};
      for(let j=0;j<8;j++){const c=mk(),a=j*2.4+({g:1,d:2}[q.kind]||0),R=.25+.09*j;c.position.set(Math.cos(a)*R,.05+(q.kind==='d'||q.kind==='e'?.28:0)+(j%3)*.03,Math.sin(a)*R);c.visible=false;o.add(c);pile.push(c)}
      let big=null;if(q.team<0){big=mk();big.scale.multiplyScalar(2.4);big.position.y=2.6;o.add(big)}return{o,pile,big}});
    this.ppl=g.ents.map(e=>{const p=person(TEAMS[e.team].c);p.position.set(e.x,e.y,e.z);s.add(p);const l=label(e.name,'#'+new T.Color(TEAMS[e.team].c).lerp(new T.Color(0xffffff),.45).getHexString());l.position.y=2.15;p.add(l);p.u.lab=l;p.u.ln=e.name;return p});
    this.keep=g.w.bases.map(b=>{const p=person(0xffffff,true);p.position.set(b.shop.x,G,b.shop.z);p.rotation.y=Math.atan2(b.ox*.4+(-b.oz)*1,b.oz*.4+b.ox*1);const l=label('المتجر','#ffe09a',52);l.position.y=2.35;p.add(l);s.add(p);return p});
    const N=500;this.pn=N;this.pi=0;this.ps=Array.from({length:N},()=>({t:0,p:new T.Vector3,v:new T.Vector3,s:1,g:18}));this.pm=new T.InstancedMesh(BOX,new T.MeshStandardMaterial({roughness:.8}),N);this.pm.frustumCulled=false;this.pm.instanceColor=new T.InstancedBufferAttribute(new Float32Array(N*3).fill(1),3);s.add(this.pm);
    this.sel=new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.004,1.004,1.004)),new T.LineBasicMaterial({color:0x1b1530,transparent:true,opacity:.75}));s.add(this.sel);this.ghost=new T.Mesh(BOX,new T.MeshBasicMaterial({transparent:true,opacity:.3,depthWrite:false}));s.add(this.ghost);
    this.pro=new Map();this.fl=[];this.vm=new T.Group();this.cam.add(this.vm);this.vk='';this.shake=0;this.tm=0;this.d=d;this.v3=new T.Vector3();this.size()}
  relabel(e){const p=this.ppl[e.id];if(p.u.ln===e.name)return;p.u.ln=e.name;p.remove(p.u.lab);const l=label(e.name,'#'+new T.Color(TEAMS[e.team].c).lerp(new T.Color(0xffffff),.45).getHexString());l.position.y=2.15;p.add(l);p.u.lab=l}
  size(){const w=innerWidth,h=innerHeight;this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix()}
  mark(x,z){for(const a of[-1,1])for(const b of[-1,1]){const i=(x+a)/CS|0,j=(z+b)/CS|0;if(i>=0&&j>=0&&i<NC&&j<NC)this.dirty.add(i+j*NC)}}
  build(ci){const w=this.g.w,ox=(ci%NC)*CS,oz=(ci/NC|0)*CS,P=[],N=[],C=[],U=[],I=[],c1=new T.Color(),c=new T.Color();
    for(let y=0;y<H;y++)for(let z=oz;z<oz+CS;z++)for(let x=ox;x<ox+CS;x++){const b=w.get(x,y,z);if(!b||b>=20)continue;const L=LOOK[b];const rn=((x*73856093^y*19349663^z*83492791)>>>0)%100/100;
      for(let f=0;f<6;f++){const[n,vs,sh]=F[f],nb=w.get(x+n[0],y+n[1],z+n[2]);if(nb&&nb<20)continue;
        const side=L.length>2&&f!==2;c1.set(side?L[2]:L[0]);if(b===1&&f===2)c1.offsetHSL((rn-.5)*.03,0,(rn-.5)*.05);else c1.offsetHSL(0,0,(rn-.5)*(b<10?.045:.02));if(y<G-3)c1.multiplyScalar(1-Math.min(.35,(G-3-y)*.05));
        const t=side?L[3]:L[1],u0=t%4/4,v0=1-(1+(t>>2))/2,k=P.length/3,ao=[];
        for(let q=0;q<4;q++){const v=vs[q];P.push(x+v[0],y+v[1],z+v[2]);N.push(...n);const e=.02;U.push(u0+(UV[q][0]*(1-2*e)+e)/4,v0+(UV[q][1]*(1-2*e)+e)/2);
          const ax=[0,1,2].filter(i=>!n[i]),s1=[...n],s2=[...n],s3=[...n];const d1=v[ax[0]]?1:-1,d2=v[ax[1]]?1:-1;s1[ax[0]]=d1;s2[ax[1]]=d2;s3[ax[0]]=d1;s3[ax[1]]=d2;const o=a=>{const r=w.get(x+a[0],y+a[1],z+a[2]);return r&&r<20?1:0};const a=o(s1),bb=o(s2),A=a&&bb?0:3-a-bb-o(s3);ao.push(A);const m=sh*(.58+.14*A);c.copy(c1).multiplyScalar(m);C.push(c.r,c.g,c.b)}
        if(ao[0]+ao[2]>ao[1]+ao[3])I.push(k,k+1,k+2,k,k+2,k+3);else I.push(k+1,k+2,k+3,k+1,k+3,k)}}
    let m=this.ch[ci];if(m){m.geometry.dispose();if(!I.length){this.s.remove(m);this.ch[ci]=null;return}}else if(!I.length)return;
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);
    if(m)m.geometry=g;else{m=this.ch[ci]=new T.Mesh(g,this.mat);m.castShadow=m.receiveShadow=true;this.s.add(m)}}
  burst(x,y,z,c,n,v=3,s=.13,g=18){const k=new T.Color(c);for(let i=0;i<n;i++){const j=this.pi=(this.pi+1)%this.pn,p=this.ps[j];p.t=.5+Math.random()*.5;p.p.set(x+(Math.random()-.5)*.6,y+(Math.random()-.5)*.6,z+(Math.random()-.5)*.6);p.v.set((Math.random()-.5)*2*v,Math.random()*v*1.3,(Math.random()-.5)*2*v);p.s=s*(.6+Math.random()*.8);p.g=g;this.pm.setColorAt(j,k)}this.pm.instanceColor.needsUpdate=true}
  flash(x,y,z,R){const m=new T.Mesh(SPH,new T.MeshBasicMaterial({color:0xffc26b,transparent:true}));m.position.set(x,y,z);this.s.add(m);this.fl.push({m,t:0,R})}
  event(v){const e=v.e;
    if(v.t==='place'){this.mark(v.x,v.z)}
    else if(v.t==='break'){this.mark(v.x,v.z);this.burst(v.x+.5,v.y+.5,v.z+.5,blockColor(v.b),v.q?3:9)}
    else if(v.t==='dig')this.burst(v.x+.5,v.y+.9,v.z+.5,blockColor(v.b),2,1.6,.08);
    else if(v.t==='hurt'){this.ppl[e.id].u.red=.18;if(v.kind!=='fall'&&v.kind!=='void')this.burst(e.x,e.y+1.1,e.z,v.crit?0xffe27a:0xffffff,v.crit?10:5,2.6,.07)}
    else if(v.t==='kill'){if(v.kind!=='void')this.burst(e.x,e.y+.9,e.z,TEAMS[e.team].c,26,4,.16)}
    else if(v.t==='bed'){this.beds[v.team].visible=false;this.burst(v.x+.5,v.y+.5,v.z+.5,TEAMS[v.team].c,50,6,.2);this.burst(v.x+.5,v.y+.5,v.z+.5,0xffffff,30,5,.15,6)}
    else if(v.t==='boom'){this.flash(v.x,v.y,v.z,v.R);this.burst(v.x,v.y,v.z,0xff8a3a,26,7,.2,8);this.burst(v.x,v.y,v.z,0x555055,16,4,.28,2);const c=this.cam.position,d=Math.hypot(c.x-v.x,c.y-v.y,c.z-v.z);this.shake=Math.max(this.shake,.5*Math.max(0,1-d/18))}
    else if(v.t==='spawn'){const p=this.ppl?.[e.id];if(p)p.position.set(e.x,e.y,e.z)}}
  // me: اللاعب، o: خيارات العرض
  frame(dt,me,o){const g=this.g,k=Math.min(1,dt*18);this.tm+=dt;const t=this.tm;
    let n=0;for(const c of this.dirty){this.build(c);this.dirty.delete(c);if(++n>5&&t>1)break}
    g.ents.forEach((e,i)=>{const p=this.ppl[i],u=p.u;p.visible=e.alive&&e!==o.fp&&e!==o.hide;if(!e.alive)return;
      const far=Math.hypot(p.position.x-e.x,p.position.z-e.z)>4;p.position.x+=(e.x-p.position.x)*(far?1:k);p.position.y+=(e.y-p.position.y)*(far?1:k);p.position.z+=(e.z-p.position.z)*(far?1:k);let d=e.yaw-p.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));p.rotation.y+=d*k;
      const sp=Math.hypot(e.vx,e.vz);u.ph+=dt*sp*2.1;const w=Math.min(1,sp/4),s=Math.sin(u.ph);u.fr.position.z=s*.24*w;u.fl.position.z=-s*.24*w;u.fr.position.y=.12+Math.max(0,Math.cos(u.ph))*.16*w;u.fl.position.y=.12+Math.max(0,-Math.cos(u.ph))*.16*w;if(!e.ground){u.fr.position.set(.16,.2,.1);u.fl.position.set(-.16,.26,-.1)}else{u.fr.position.x=.14;u.fl.position.x=-.14}
      const sw=e.swing>0?Math.sin((1-e.swing/.25)*Math.PI):0;u.hl.position.set(-.4,.8+Math.sin(t*2+i)*.02,-s*.2*w);u.hr.position.set(.38-sw*.2,.84+sw*.22,-.16+s*.14*w-sw*.32);u.hr.rotation.x=-.5-sw*1.1;u.head.rotation.x=e.pitch*.7;u.body.position.y=.78+Math.abs(s)*.04*w;
      const hk=e.hold==='block'?'wool':e.hold,key=hk+e.sword+e.pick;if(u.hk!==key){u.hk=key;if(u.item)u.hr.remove(u.item);u.item=item(hk,e);u.hr.add(u.item)}armor(u,e.armor);
      u.red=(u.red||0)-dt;const q=u.red>0?1.12:1;p.scale.set(q,u.red>0?.92:1,q);u.lab.visible=e!==me&&Math.hypot(e.x-me.x,e.z-me.z)<(e.team===me.team?60:22)});
    this.gen.forEach((v,i)=>{const q=g.gens[i],m=Math.min(8,q.kind==='s'?Math.ceil(q.n/5):q.n);v.pile.forEach((c,j)=>{c.visible=j<m;if(q.kind==='d'||q.kind==='e')c.rotation.y=t*2+j});if(v.big){v.big.rotation.y=t*1.4;v.big.position.y=2.5+Math.sin(t*2)*.15}});
    this.keep.forEach((p,i)=>{p.u.hl.position.y=.8+Math.sin(t*2+i)*.05;p.u.hr.position.y=1.1+Math.sin(t*3+i)*.12});
    const D=this.d;for(let i=0;i<this.pn;i++){const p=this.ps[i];if(p.t>0){p.t-=dt;p.v.y-=p.g*dt;p.p.addScaledVector(p.v,dt);D.position.copy(p.p);D.rotation.set(p.t*5,p.t*7,0);D.scale.setScalar(Math.max(0,p.s*Math.min(1,p.t*3)))}else D.scale.setScalar(0);D.updateMatrix();this.pm.setMatrixAt(i,D.matrix)}this.pm.instanceMatrix.needsUpdate=true;
    this.fl=this.fl.filter(f=>{f.t+=dt*4;f.m.scale.setScalar(f.R*(.4+f.t*.8));f.m.material.opacity=Math.max(0,.8-f.t*.8);if(f.t>1){this.s.remove(f.m);f.m.material.dispose();return false}return true});
    const live=new Set();for(const a of[...g.arrows,...g.tnts]){live.add(a.id);let m=this.pro.get(a.id);if(!m){m=new T.Group();if(a.k==='arrow')m.add(box(.04,.04,.7,mt('lea',0x5a3826),0,0,0),box(.08,.08,.12,mt('wh',0xffffff),0,0,.32));else if(a.k==='fire'){m.add(item('fire'));m.scale.setScalar(1.9)}else{m.add(...tntM());m.scale.setScalar(2.6)}this.s.add(m);this.pro.set(a.id,m)}
      m.position.set(a.x,a.y,a.z);if(a.k==='arrow')m.lookAt(a.x-a.vx,a.y-a.vy,a.z-a.vz);else if(a.k==='fire')this.burst(a.x,a.y,a.z,0xffa040,1,.8,.12,-2);else m.scale.setScalar(2.6+Math.sin(a.t*18)*.15)}
    for(const[i,m]of this.pro)if(!live.has(i)){this.s.remove(m);this.pro.delete(i)}
    // سلاح اليد
    const vm=this.vm;vm.visible=!!o.fp;if(o.fp){const e=o.fp,kk=o.held+e.sword+e.pick;if(this.vk!==kk){this.vk=kk;vm.clear();const it=item(o.held,e);vm.add(it);vm.traverse(q=>{q.castShadow=false});vm.pop=.25}vm.pop=Math.max(0,(vm.pop||0)-dt);const sw=e.swing>0?Math.sin((1-e.swing/.25)*Math.PI):0,mv=Math.min(1,Math.hypot(e.vx,e.vz)/5)*(e.ground?1:.2);vm.scale.setScalar(.62);vm.position.set(.4-sw*.2,-.4+Math.abs(Math.sin(t*8))*.025*mv-vm.pop*1.2+sw*.06,-.72-sw*.18+(o.pow||0)*.12);vm.rotation.set(-.35-sw*1.0,o.held==='bow'?.05:-.25+sw*.5,o.held==='bow'?.1:-.12+sw*.35)}
    this.sel.visible=!!o.sel;if(o.sel)this.sel.position.set(o.sel.x+.5,o.sel.y+.5,o.sel.z+.5);this.ghost.visible=!!o.gh;if(o.gh){this.ghost.position.set(o.gh.x+.5,o.gh.y+.5,o.gh.z+.5);this.ghost.material.color.set(o.gc||0xffffff)}
    this.shake=Math.max(0,this.shake-dt*1.4);if(this.shake){this.cam.rotation.z=(Math.random()-.5)*.06*this.shake;this.cam.position.y+=(Math.random()-.5)*.25*this.shake}else this.cam.rotation.z=0;
    const c=o.focus||me;this.sun.target.position.set(Math.round(c.x),G,Math.round(c.z));this.sun.position.set(Math.round(c.x)+38,G+46,Math.round(c.z)+31);
    this.sky.position.copy(this.cam.position);this.r.render(this.s,this.cam)}
  phone(){this.r.setPixelRatio(Math.min(devicePixelRatio,1.5));this.sun.shadow.mapSize.set(1024,1024);this.sun.shadow.map?.dispose();this.sun.shadow.map=null;this.size()}
  low(n=1){this.r.setPixelRatio(n>1?.75:1);if(n>1)this.sun.castShadow=false;this.sun.shadow.mapSize.set(1024,1024);this.sun.shadow.map?.dispose();this.sun.shadow.map=null}
}
