// People: one skinned mesh each, shader-dressed, posed by a small procedural animator with arm IK
import * as THREE from 'three';
import {NG,MB,U,patch,clamp,lerp,damp,dampAng,TAU} from './util.js';
import {mats} from './city.js';
const V3=THREE.Vector3,QT=THREE.Quaternion;const DATA={};export const PART=['skin','eye','hair','shirt','pants','shoes','mask','vest','cap','belt','robe','scarf','bag','hands','longhair','hijab','robetop','face','palm','brow','lash','cut','top','inn','bot','shoe'];const PIX=n=>PART.indexOf(n.replace(/\d+$/,''));
// pictures shared by everybody: skin, hair cards, and one sheet per outfit (r = cloth shade, g b = folds)
const TEX={},PRE={};const pre=()=>Promise.all([['skin_m',1],['skin_f',1],['hair',1],['suit2'],['suit3'],['suit5'],['suit7']].map(([n,c])=>new Promise(r=>{PRE[n]=r;tex(n,c)})));const tex=(n,c)=>{if(TEX[n])return TEX[n];const t=new THREE.TextureLoader().load(new URL(`../data/${n}.webp`,import.meta.url).href,()=>PRE[n]?.(),undefined,()=>PRE[n]?.());if(c)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return TEX[n]=t};
const dec=(b,A)=>{const x=atob(b),u=new Uint8Array(x.length);for(let i=0;i<x.length;i++)u[i]=x.charCodeAt(i);return new A(u.buffer)};
export async function loadPeople(on){let n=0;const tx=pre();for(const s of'mf'){const r=await fetch(new URL(`../data/human_${s}.json?v=18`,import.meta.url));const d=await r.json();const Pq=dec(d.P,Int16Array),p=new Float32Array(Pq.length);for(let i=0;i<p.length;i++)p[i]=Pq[i]/1e4;const L0=dec(d.L0,Uint16Array),L1=dec(d.L1,Uint16Array);
  const tmp=new THREE.BufferGeometry();tmp.setAttribute('position',new THREE.BufferAttribute(p,3));tmp.setIndex(new THREE.BufferAttribute(L0,1));tmp.computeVertexNormals();
  const N=p.length/3,part=new Float32Array(N),C=dec(d.C,Uint8Array);for(const q of d.parts)part.fill(PIX(q.n),q.v0,q.v0+q.nv);
  // vertices only used by the light version need normals too
  {const nn=tmp.attributes.normal,t2=new THREE.BufferGeometry();t2.setAttribute('position',tmp.attributes.position);t2.setIndex(new THREE.BufferAttribute(L1,1));t2.computeVertexNormals();for(let i=0;i<N;i++)if(Math.hypot(nn.getX(i),nn.getY(i),nn.getZ(i))<.5)nn.setXYZ(i,t2.attributes.normal.getX(i),t2.attributes.normal.getY(i),t2.attributes.normal.getZ(i))}
  // one smooth normal where a picture seam splits a point in two
  {const nn=tmp.attributes.normal,M=new Map;for(let i=0;i<N;i++)if(part[i]>16){const k=part[i]+'_'+Pq[i*3]+'_'+Pq[i*3+1]+'_'+Pq[i*3+2];let a=M.get(k);if(!a)M.set(k,a=[0,0,0,[]]);a[0]+=nn.getX(i);a[1]+=nn.getY(i);a[2]+=nn.getZ(i);a[3].push(i)}for(const a of M.values()){const l=Math.hypot(a[0],a[1],a[2])||1;for(const i of a[3])nn.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}}
  const at={position:tmp.attributes.position,normal:tmp.attributes.normal,skinIndex:new THREE.BufferAttribute(dec(d.I,Uint8Array),4),skinWeight:new THREE.BufferAttribute(dec(d.W,Uint8Array),4,true),aPart:new THREE.BufferAttribute(part,1),aC:new THREE.BufferAttribute(C,1,true),uv:new THREE.BufferAttribute(dec(d.T,Uint16Array),2,true)};
  const J=d.joints.map(j=>new V3(...j));const I=n=>d.names.indexOf(n);const D={at,L0,L1,parts:d.parts,J,par:d.par,names:d.names,eye:new V3(...d.eyes[0].slice(0,3)),hand:d.hand,cache:new Map};
  D.ix=Object.fromEntries(d.names.map((n,i)=>[n,i]));D.rel=J.map((j,i)=>d.par[i]<0?j.clone():j.clone().sub(J[d.par[i]]));
  D.inv=J.map(j=>new THREE.Matrix4().makeTranslation(-j.x,-j.y,-j.z));
  const dir=(a,b)=>J[I(b)].clone().sub(J[I(a)]);D.r={};for(const s2 of'LR'){D.r[s2]={ua:dir('uparm'+s2,'loarm'+s2),la:dir('loarm'+s2,'hand'+s2),ul:dir('upleg'+s2,'loleg'+s2),ll:dir('loleg'+s2,'foot'+s2),ft:dir('foot'+s2,'toe'+s2),f:new V3(...d.hand[s2].f).normalize(),p:new V3(...d.hand[s2].p).normalize()};for(const k of['ua','la','ul','ll'])D.r[s2]['l'+k]=D.r[s2][k].length()}
  DATA[s]=D;on?.(++n/2)}await tx}
function geoFor(D,parts,lod){const key=parts.join()+lod;let g=D.cache.get(key);if(g)return g;const L=lod?D.L1:D.L0,out=[];for(const q of D.parts)if(parts.includes(q.n)){const r=lod?q.b:q.a;for(let i=0;i<r[1];i++)out.push(L[r[0]+i])}g=new THREE.BufferGeometry();for(const k in D.at)g.setAttribute(k,D.at[k]);g.setIndex(new THREE.BufferAttribute(new Uint16Array(out),1));g.boundingSphere=new THREE.Sphere(new V3(0,.9,0),1.5);D.cache.set(key,g);return g}
function material(D,sex){const u={uSkin:{value:tex('skin_'+sex,1)},uHair:{value:tex('hair',1)},uSuit:{value:tex('suit2')},uCol:{value:PART.map(()=>new THREE.Color(1,1,1))},uEye:{value:D.eye},uPat:{value:0},uC2:{value:new THREE.Color},uBeard:{value:0},uIn:{value:0}};const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8});m.userData.u=u;m.side=THREE.FrontSide;
 patch(m,'human',s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aPart,aC;varying float vP,vQ;varying vec3 vB,vBN,vW;varying vec2 vT;').replace('#include <begin_vertex>','#include <begin_vertex>\nvP=aPart;vQ=aC;vT=uv;vB=position;vBN=normal;if((aPart>6.5&&aPart<7.5)||(aPart>8.5&&aPart<9.5))transformed+=normal*.014;').replace('#include <fog_vertex>','#include <fog_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  varying float vP,vQ;varying vec3 vB,vBN,vW;varying vec2 vT;uniform sampler2D uSkin,uHair,uSuit;uniform vec3 uCol[26];uniform vec3 uEye,uC2;uniform float uPat,uBeard,uIn,uNight;uniform sampler2D uNoise;float gR,gBp,gSS;vec4 gN;vec3 gNm=vec3(0.);`)
 .replace('#include <color_fragment>',`#include <color_fragment>
  int pi=int(vP+.5);vec3 c=uCol[pi];float ax=abs(vB.x);vec2 suv=vec2(vB.x+vB.z*.8,vB.y);gN=texture2D(uNoise,suv*1.5+float(pi)*.17);vec4 g2=texture2D(uNoise,suv*6.);gR=.86;gBp=.36;gSS=0.;
  if(pi==0||pi==13){gBp=.05;gR=.48+.1*g2.b;gSS=1.;vec3 e=vec3(ax,vB.y,vB.z)-uEye;c*=.92+.16*gN.b;
    if(pi==0){c=mix(c,vec3(.50,.20,.17)*(.55+.6*c.r),vQ*.6);gR=mix(gR,.32,vQ);
     c=mix(c,c*vec3(1.08,.86,.82),smoothstep(.045,.0,length(e-vec3(.018,-.042,-.01)))*.6+smoothstep(.02,.0,length(vec3(vB.x,vB.y,vB.z)-uEye*vec3(0.,1.,1.)-vec3(0.,-.042,.03)))*.5);
     float bx=(e.x+.004)/.026;float by=e.y-.0205-.0045*(1.-bx*bx)+.002*bx;float br=smoothstep(.0056,.0030,abs(by)*(1.+.45*max(bx,0.)))*smoothstep(1.05,.8,abs(bx))*step(-.05,e.z);c=mix(c,uCol[2]*.8,br*(.65+.35*g2.b));
     float sock=smoothstep(.021,.012,length(e.xy*vec2(.8,1.)))*step(-.03,e.z);c*=1.-.30*sock;
     float jaw=smoothstep(-.050,-.066,e.y+.25*max(0.,.03-e.x)*step(e.z,-.0)*0.)*smoothstep(-.105,-.06,e.z)*smoothstep(-.165,-.135,e.y);float mus=smoothstep(.030,.024,abs(e.x+.028))*smoothstep(.007,.004,abs(e.y+.0555))*step(-.02,e.z);c=mix(c,mix(c*.6,uCol[2],.55),max(jaw,mus)*uBeard*(1.-vQ)*(.6+.4*g2.a));}}
  else if(pi==1){float a=vQ*90.;c=mix(vec3(.86,.83,.80),vec3(.16,.08,.035)*(.7+.6*fract(a*.37)),smoothstep(24.,22.5,a));c=mix(c,vec3(.01),smoothstep(9.5,8.,a));c*=1.-.5*smoothstep(26.,50.,a);gR=.06;gBp=0.;}
  else if(pi==2||pi==14){float st=texture2D(uNoise,vec2(vB.x*14.+vB.z*9.,vB.y*(pi==14?.9:2.6))).b;c*=.45+1.0*st;gR=.52;gBp=1.1;}
  else if(pi==3){float fr=step(.0,vB.z);if(uPat>2.5){float o=.032+.03*smoothstep(1.2,1.45,vB.y);float in_=step(ax,o)*fr;c=mix(c,uC2,in_);c*=1.-.6*smoothstep(.006,.003,abs(ax-o))*fr;gR=mix(.6,.88,in_);}
    else if(uPat>1.5){vec2 q=abs(fract(vec2(vB.x,vB.y)*11.)-.5);c=mix(c,uC2,.45*step(.32,q.x)+.45*step(.32,q.y));}else if(uPat>.5){c=mix(c,uC2,step(.5,fract(vB.y*13.)));}
    if(uPat<2.5){c*=1.-.35*smoothstep(.0035,.0015,abs(ax-.014))*fr*step(1.1,vB.y);}}
  else if(pi==4){float cr=smoothstep(.006,.002,abs(ax-.15))*.12;c*=1.+cr;float d=uPat>.5?1.:0.;c*=.86+.28*g2.b;}
  else if(pi==5){gR=.42;gBp=.12;c=mix(c,vec3(.55,.53,.50)*step(.2,c.r)+vec3(.02),vQ);}
  else if(pi==6){gBp=.5;float k=.5+.5*sin(vB.y*900.);c*=.75+.5*k;gR=.95;}
  else if(pi==7){float k=abs(fract(vB.y*11.)-.5);c*=.72+.5*smoothstep(.1,.16,k);vec2 q=vec2(fract(vB.x*8.5)-.5,fract(vB.y*6.2)-.5);float po=step(max(abs(q.x)*.9,abs(q.y)),.40)*step(vB.y,1.27)*step(0.,vB.z);c*=mix(1.,.72+.7*step(max(abs(q.x)*.9,abs(q.y)),.36),po);if(uC2.r>1.5)c=mix(c,vec3(.75,.80,.35),step(abs(vB.y-1.32),.018));gR=.8;}
  else if(pi==8){gR=.7;gBp=.3;}
  else if(pi==9){gR=.4;c=mix(c,vec3(.6,.55,.4),step(ax,.022)*step(0.,vB.z));}
  else if(pi==10||pi==16){gBp=.17;float b=smoothstep(.003,.0015,abs(ax-.012))*step(0.,vB.z)*step(1.05,vB.y);c*=1.-.18*b;float bt=smoothstep(.0065,.005,length(vec2(vB.x,fract(vB.y*9.)/9.-.055)))*step(0.,vB.z)*step(1.1,vB.y);c*=1.-.2*bt;c*=.94+.1*gN.b;}
  else if(pi==11){vec2 q=vec2(atan(vB.x,vB.z)*2.2,vB.y*13.)*2.6;vec2 f=abs(fract(q)-.5);float ch=step(.5,fract(q.x+floor(q.y)*.5))*step(f.y,.36);c=mix(vec3(.86,.84,.80),c,ch);float ag=step(abs(vB.y-uEye.y-.066+.12*(vB.z-uEye.z)*0.),.0085);c=mix(c,vec3(.01),ag);}
  else if(pi==12){float z=smoothstep(.006,.003,abs(vB.z+.24));c*=1.-.3*z;gR=.7;}
  else if(pi==17||pi==18){vec3 e=vec3(ax,vB.y,vB.z)-uEye;vec3 tx=texture2D(uSkin,vT).rgb;float lu=dot(tx,vec3(.3,.59,.11));c*=mix(vec3(lu)*vec3(1.35,.93,.72),tx,.55);gSS=1.;gBp=.09;gR=.50+.14*g2.b;
    if(pi==17){float oil=smoothstep(.05,.0,length(vec3(ax*1.3,e.y-.045,0.)))+smoothstep(.02,.0,length(vec3(ax,e.y+.035,0.)))*.8;gR-=.10*clamp(oil,0.,1.);c=mix(c,c*vec3(1.05,.72,.68),vQ*.55);gR=mix(gR,.36,vQ);
     float fx=texture2D(uNoise,vT*34.).a,jl=smoothstep(-.046,-.070,e.y+.30*max(0.,ax-.030)*0.)*smoothstep(-.118,-.055,e.z)*smoothstep(-.170,-.128,e.y);float side=smoothstep(.040,.054,ax)*smoothstep(.012,-.02,e.y)*smoothstep(-.105,-.06,e.z)*smoothstep(-.03,-.06,e.z+.0)*0.;
     float mus=smoothstep(.030,.020,ax)*smoothstep(.0075,.0035,abs(e.y+.0605))*step(-.02,e.z);float soul=smoothstep(.009,.004,ax)*smoothstep(.008,.003,abs(e.y+.090))*step(-.02,e.z);
     float bd=max(max(jl,mus),soul)*uBeard*(1.-vQ);c=mix(c,uCol[2]*(.55+.8*fx),clamp(bd*(.35+1.05*fx),0.,.92));gR=mix(gR,.78,bd);gBp+=.5*bd;}}
  else if(pi==19||pi==20||pi==21){vec4 h=texture2D(uHair,vT);if(h.a<(pi==21?.40:pi==19?.10:.36))discard;if(pi==21)c=(c+.006)*(.15+7.*h.r*h.r/.19);else c*=.8;gR=.50;gBp=.3;}
  else if(pi==22||pi==23||pi==24){vec3 k=texture2D(uSuit,vT).rgb;float sh=pow(k.r,2.2)/.30;if(pi==23&&uPat>3.5)sh=mix(1.,sh,.28);c=c*mix(1.,sh,.92)+vec3(.012)*sh;gNm=vec3((k.gb-.5)*2.,1.);gR=pi==24?.88:mix(.9,uIn<-1.?.5:.82,1.);gBp=.22;if(uPat>3.5&&pi==22){gR=.46;gBp=.14;c*=.9+.3*gN.b;}}
  else if(pi==25){c*=.75+.6*g2.b;gR=.38;gBp=.10;}
  diffuseColor.rgb=c;`)
 .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;')
 .replace('#include <normal_fragment_maps>','{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);vec2 hx=vec2(dFdx(gN.b+.25*g2.b),dFdy(gN.b+.25*g2.b))*gBp*.045;vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);vec3 nn=abs(det)*normal-sign(det)*(hx.x*r1+hx.y*r2);if(dot(nn,nn)>1e-20)normal=normalize(nn*1e4);if(gNm.z>0.){vec2 ux=dFdx(vT),uy=dFdy(vT);vec3 pT=r2*0.+cross(dy,normal)*ux.x+cross(normal,dx)*uy.x,pB=cross(dy,normal)*ux.y+cross(normal,dx)*uy.y;float mx=inversesqrt(max(max(dot(pT,pT),dot(pB,pB)),1e-16));normal=normalize(pT*mx*gNm.x*1.15+pB*mx*gNm.y*1.15+normal);}}')
 .replace('#include <emissivemap_fragment>',`{float rim=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);totalEmissiveRadiance+=diffuseColor.rgb*gSS*vec3(.10,.03,.015)*(1.-uNight*.8);
   totalEmissiveRadiance+=diffuseColor.rgb*(uIn*vec3(.42,.39,.34)+uNight*(1.-uIn)*vec3(.17,.12,.075))*(.55+.45*normal.y+.2*rim);}`)});return m}

// ---- weapons ----
let gunG;export function gunGeo(k){if(!gunG){gunG=[];const D=0x141517,S=0x2a2c30,Wd=0x5a3318;
  {const g=new MB;g.set(S,.38,.75,0,0);g.box(-.014,-.012,-.045,.014,.030,.155);g.set(D,.55,.3,0,0);g.box(-.013,-.115,-.052,.013,-.005,-.002);g.box(-.012,-.03,.0,.012,-.012,.12);g.box(-.004,-.045,.012,.004,-.038,.05);g.box(-.004,-.045,.046,.004,-.012,.052);g.set(0x050505,.5,.5,0,0).cyl(0,.012,.155,.006,.006,.006,8,true,'z');g.set(S,.4,.7,0,0).box(-.003,.03,-.035,.003,.038,-.028);g.box(-.003,.03,.14,.003,.038,.147);gunG[1]=g.geo()}
  {const g=new MB;g.set(S,.40,.75,0,0);g.box(-.019,-.01,-.06,.019,.055,.20);g.set(D,.45,.7,0,0).box(-.016,.055,-.05,.016,.068,.18);g.set(Wd,.5,0,0,3);g.box(-.02,-.008,.20,.02,.042,.40);g.box(-.016,-.105,-.045,.016,-.005,-.005);g.box(-.017,-.03,-.30,.017,.042,-.06);g.box(-.018,-.085,-.33,.018,.048,-.28);g.set(D,.35,.85,0,0);g.cyl(0,.026,.38,.0105,.0095,.25,10,true,'z');g.cyl(0,.052,.22,.009,.009,.18,8,true,'z');g.cyl(0,.026,.61,.014,.014,.045,10,true,'z');g.box(-.004,.03,.57,.004,.085,.585);g.box(-.012,.068,.16,.012,.082,.20);
   let z=.075,y=-.01;for(let i=0;i<6;i++){g.set(i%2?0x1c1d20:0x232529,.45,.6,0,0).box(-.013,y-.036,z,.013,y,z+.062);z+=.006+i*.0035;y-=.034}g.set(D,.5,.6,0,0).box(-.004,-.05,.012,.004,-.043,.06);gunG[2]=g.geo()}
  {const g=new MB;const y=.155;g.set(0x3c4630,.62,.25,0,0).cyl(0,y,-.62,.056,.056,1.22,18,true,'z');g.set(0x1a1c1a,.6,.4,0,0);g.cyl(0,y,-.72,.082,.058,.12,18,true,'z');g.cyl(0,y,.56,.058,.068,.07,18,true,'z');g.cyl(0,y,-.2,.061,.061,.05,18,false,'z');g.cyl(0,y,.2,.061,.061,.05,18,false,'z');g.box(-.016,-.105,-.045,.016,.10,-.002);g.box(-.014,-.09,.20,.014,.10,.245);g.box(-.012,.0,-.01,.012,.012,.09);g.box(-.095,y+.02,-.02,-.055,y+.10,.10);g.set(0x6a1208,.4,.2,.3,0).cyl(0,y,.60,.050,.012,.16,16,true,'z');gunG[3]=g.geo()}
  {const g=new MB;g.set(0x2b2e33,.35,.7,0,0).box(-.17,-.012,-.115,.17,.006,.115);g.set(0x0c0d0f,.7,.1,0,0).box(-.15,.006,-.02,.15,.009,.095);for(let i=0;i<4;i++)for(let j=0;j<11;j++)g.set(0x3a3f46,.6,.1,.4,10).box(-.145+j*.0268,.009,.002+i*.023,-.124+j*.0268,.012,.019+i*.023);const c=Math.cos(.32),n=Math.sin(.32);const q=(x,y,o)=>[x,y*c+.004,.115+y*n+o];g.set(0x2b2e33,.35,.7,0,0).quad(q(.17,0,.006),q(-.17,0,.006),q(-.17,.225,.006),q(.17,.225,.006),[0,0,1]);g.i.push(...[]);g.quad(q(-.17,0,.0),q(.17,0,.0),q(.17,.225,.0),q(-.17,.225,.0),[0,0,-1]);g.set(0x0e3a2a,.3,0,2.2,10).quad(q(.155,.012,-.002),q(-.155,.012,-.002),q(-.155,.212,-.002),q(.155,.212,-.002),[0,0,-1]);g.quad(q(-.155,.012,-.002),q(.155,.012,-.002),q(.155,.212,-.002),q(-.155,.212,-.002),[0,0,-1]);g.set(0x59ffb0,.3,0,3,10);for(let i=0;i<7;i++){const w=.05+.035*((i*5)%4),y=.19-i*.024;g.quad(q(.14,y,-.004),q(.14-w,y,-.004),q(.14-w,y+.008,-.004),q(.14,y+.008,-.004),[0,0,-1]);g.quad(q(.14-w,y,-.004),q(.14,y,-.004),q(.14,y+.008,-.004),q(.14-w,y+.008,-.004),[0,0,-1])}gunG[4]=g.geo()}}return gunG[k]}

// ---- look: turn a compact description into parts and colours ----
const SKIN=[0xbf9077,0xa9785b,0x8f6349,0x744c37,0x55382a,0xcfa58b];const HAIR=[0x14100e,0x1d1512,0x2a1c14,0x0c0a0a,0x55504c];
// outfits a player can buy: [name, type, top, bottom, pattern, second, price]
// last number: which real garment set is worn (2 long tee, 3 button shirt, 5 jacket over a shirt, 7 suit); pattern 4 = leather
export const OUTFITS=[['جاكيت جلد أسود','c',0x141416,0x232f42,4,0x6c6e72,0,5],['ثوب وشماغ','t',0xe9e6de,0,0,0xb3262a,600],['جاكيت جلد بني','c',0x3a2114,0x1b2230,4,0xcfc9bb,900,5],['قميص مقلم','c',0x6f8fb0,0x2b3038,0,0,350,3],['بدلة رسمية','c',0x2a2f3b,0x2a2f3b,0,0xe6e6e4,1500,7],['قميص خمري','c',0x6a1f22,0x25324a,0,0,350,3],['لبس رياضي','c',0x2f5a4a,0x16181a,0,0,300,2],['ثوب شتوي كحلي','t',0x2a3346,0,0,0xeeeae0,750],['بلوزة رمادية','c',0x6d7176,0x22252c,0,0,320,2],['زي عامل','c',0xb05f1a,0x2f3b4c,0,0x3a3c40,250,5],['زيتي عسكري','c',0x4b5138,0x3c402c,0,0x24261c,500,5],['بلوزة بيضاء','c',0xd6d6d4,0x2a3a55,0,0,200,2]];
export function civLook(seed){let s=seed*2654435761>>>0;const r=n=>{s=Math.imul(s^s>>>15,2246822519)>>>0;return s%n};const f=r(100)<36;const a={seed,skin:r(6),hair:r(5)};
  if(f){const h=r(3);return{...a,sex:'f',type:h<2?'a':'c',top:[0x15151a,0x1d1a22,0x2a2430,0x23303a][r(4)],bot:0x2b3340,scarf:[0x111114,0x2a2320,0x5a4a44,0x7a6a66,0x283038][r(5)],pat:0,c2:0,...(h===2?{top:[0x7c5a66,0x4a6a7a,0xb8a890,0x6a2a34][r(4)]}:{})}}
  if(r(100)<40)return{...a,sex:'m',type:'t',top:[0xeceae4,0xeceae4,0xe2dccb,0xd8d6d0,0x8b8577][r(5)],scarf:r(3)?0xb3262a:0xf0eee8,beard:.3+r(7)/10,scf:r(5)>0};
  const o=OUTFITS[[0,2,3,5,6,8,9,11][r(8)]];return{...a,sex:'m',type:'c',top:o[2],bot:o[3],pat:o[4],c2:o[5],suit:o[7],cut:r(2),beard:r(10)/10,cap:r(6)===0}}
export const copLook=seed=>({seed,skin:seed%4,hair:seed%4,sex:'m',type:'p',cut:1,top:0x1b2436,bot:0x151a24,beard:.35,vest:1,cap:seed%3>0,capc:0x141c2c});
export const swatLook=seed=>({seed,skin:seed%4,hair:0,sex:'m',type:'p',cut:1,top:0x1a1c1e,bot:0x1a1c1e,vest:1,mask:1,cap:1,capc:0x101214});
export const guardLook=seed=>({seed,skin:1+seed%3,hair:0,sex:'m',type:'p',cut:1,top:0xc9c6ba,bot:0x1c1f26,beard:.6,cap:1,capc:0x1c1f26});
const RIV=[[0x5e1522,0x1c1d21,5],[0x9c7614,0x2a2620,2],[0x3a2a5c,0x18181c,3],[0xa4541a,0x26221e,5],[0x21506e,0x2b3038,3],[0x1f7a6b,0x1b1c20,2],[0x8a8f94,0x15161a,5],[0x6f8a3a,0x2a3a52,3],[0x161618,0x161618,5],[0xb9a98a,0x4a3d2c,3],[0x7a1f5c,0x1d1b22,2],[0x274a9a,0x20242e,5]];
// the rival gangs: one colour each, covered faces except for the leader. Gang 6 never shows a face
export const rivalLook=s=>{const n=s%NG,g=RIV[n]||RIV[0],k=Math.floor(s/NG),l=k%8===0;return{sex:'m',type:'c',top:g[0],bot:g[1],pat:g[2]===5?4:0,c2:l?0xd8d4ca:0x101114,suit:l?7:g[2],cut:k%2,scarf:0,skin:k%4,hair:1,beard:.35+(k%3)*.3,mask:n===6?1:l||n===7?0:1,bag:0,vest:n===7||l||g[2]===5?0:k%2,scf:false}};
export const playerLook=(o,mask,bag,skin=1,vest=0)=>{const f=OUTFITS[o]||OUTFITS[0];return{sex:'m',type:f[1],top:f[2],bot:f[3],pat:f[4],c2:f[5],scarf:f[5],suit:f[7],cut:1,skin,hair:1,beard:.62,mask,bag,vest,scf:!mask}};

const Yx=new V3(0,1,0),Xx=new V3(1,0,0),Zx=new V3(0,0,1);
const m1=new THREE.Matrix4,m2=new THREE.Matrix4,a1=new V3,a2=new V3,a3=new V3,b1=new V3,b2=new V3,b3=new V3,q1=new QT,q2=new QT,q3=new QT,t1=new V3,t2=new V3,t3=new V3,t4=new V3,t5=new V3,t6=new V3;
function frame(out,d0,p0,d,p){a1.copy(d0).normalize();a2.copy(p0).addScaledVector(a1,-a1.dot(p0)).normalize();a3.crossVectors(a1,a2);b1.copy(d).normalize();b2.copy(p).addScaledVector(b1,-b1.dot(p));if(b2.lengthSq()<1e-6)b2.set(b1.y,b1.z,b1.x);b2.normalize();b3.crossVectors(b1,b2);m1.makeBasis(a1,a2,a3).transpose();m2.makeBasis(b1,b2,b3).multiply(m1);return out.setFromRotationMatrix(m2)}
const rot=(out,x,y,z)=>out.setFromEuler(eu.set(x,y,z,'YXZ'));const eu=new THREE.Euler;
const HW=[25,20,8,-4,-11,-2,16,26],KW=[4,16,10,5,9,38,60,28],AW=[2,-5,4,9,6,-17,-3,3],HR=[36,30,12,-9,-19,-4,24,44],KR=[20,40,36,20,20,68,98,60],AR=[4,14,20,0,-24,-16,0,4];
function cyc(T,u){u=(u-Math.floor(u))*8;const i=Math.floor(u),f=u-i,a=T[(i+7)%8],b=T[i%8],c=T[(i+1)%8],d=T[(i+2)%8];return(b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))))*Math.PI/180}
const BACK=new V3(0,0,-1),FWD=new V3(0,0,1);
export class Person{constructor(scene,look){this.scene=scene;this.root=new THREE.Group;scene.add(this.root);this.s={v:0,ang:0,aim:0,crouch:0,hands:0,phone:0,cower:0,onh:0,lap:0,dead:0,lie:0,air:0,talk:0,work:0,pistol:0,rifle:0,pitch:0,kick:0,busy:0};this.ph=Math.random();this.t=Math.random()*50;this.lod=-1;this.setLook(look)}
 setLook(k){const key=JSON.stringify(k);if(key===this.key)return;this.key=key;this.look=k;const D=DATA[k.sex];if(D!==this.D){this.D=D;this.mesh?.removeFromParent();const bones=D.names.map(()=>new THREE.Bone);bones.forEach((b,i)=>{b.position.copy(D.rel[i]);if(D.par[i]>=0)bones[D.par[i]].add(b)});this.bones=bones;this.skel=new THREE.Skeleton(bones,D.inv);this.mat=material(D,k.sex);this.mesh=new THREE.SkinnedMesh(geoFor(D,['skin'],1),this.mat);this.mesh.castShadow=true;this.mesh.receiveShadow=true;this.mesh.add(bones[0]);this.mesh.bind(this.skel,new THREE.Matrix4);this.mesh.boundingSphere=new THREE.Sphere(new V3(0,.9,0),1.6);this.root.add(this.mesh);this.Q=bones.map(()=>new QT);this.P=bones.map(()=>new V3)}
  const m=k.sex==='m',cl=k.type==='c'&&m,S=cl?(k.suit||2):k.type==='p'?2:0;const p=['palm','eye','face','brow','lash'];p.push(S||k.type==='t'?'shoe9':'shoes');if(k.mask){p.push('mask')}else if(!(k.type==='t'&&k.scf!==false)&&k.type!=='a')p.push(m?(k.cap?'cut4':(k.cut?'cut4':'cut2')):'longhair');
  if(k.type==='t'||k.type==='a')p.push('robetop','robe');else if(S){p.push('top'+S,'bot'+S);if(S===5||S===7)p.push('inn'+S)}else p.push('shirt','pants');if(k.type==='t'&&!k.mask&&k.scf!==false)p.push('scarf');if(k.type==='a')p.push('hijab');if(k.vest&&S<5&&k.type!=='t')p.push(...(S?['vest']:['vest','belt']));if(k.cap&&!(k.type==='t'))p.push('cap');if(k.bag)p.push('bag');
  this.parts=p;const u=this.mat.userData.u,c=u.uCol.value,u_s=n=>u.uSuit.value=tex('suit'+n),set=(n,h)=>c[PART.indexOf(n)].set(h);const sk=new THREE.Color(SKIN[k.skin]);sk.r/=.74;sk.g/=.43;sk.b/=.27;c[17].copy(sk);c[18].copy(sk);set('brow',HAIR[k.hair]);set('lash',0x0b0909);set('cut',HAIR[k.hair]);set('top',k.top);set('inn',k.c2||0xd8d4ca);set('bot',k.bot??0x222222);set('shoe',k.type==='t'?0x3a2415:k.shoe??0x15161a);if(S)u_s(S);set('hair',HAIR[k.hair]);set('longhair',HAIR[k.hair]);set('shirt',k.top);set('pants',k.bot??0x222222);set('robe',k.top);set('robetop',k.top);set('shoes',k.type==='t'?0x3a2a1e:0x17181a);set('mask',0x131417);set('vest',k.type==='p'?0x14181c:0x23261f);set('cap',k.capc??0x20242c);set('belt',0x0c0c0c);set('scarf',k.scarf??0xb3262a);set('hijab',k.scarf??0x111114);set('bag',0x2a2d26);u.uPat.value=k.pat||0;u.uC2.value.set(k.c2||0x222222);if(k.type==='p'&&!k.mask)u.uC2.value.setRGB(2,2,2);u.uBeard.value=k.sex==='m'?(k.beard??.5):0;this.lod=-1;this.setLod(this.want||0)}
 setLod(l){this.want=l;if(l!==this.lod){this.lod=l;this.mesh.geometry=geoFor(this.D,this.parts,l)}}
 setGun(k){if(this.gun===k)return;this.gun=k;this.gm?.removeFromParent();this.gm=null;if(k){this.gm=new THREE.Mesh(gunGeo(k),mats.gen);this.gm.castShadow=true;this.root.add(this.gm);this.muzzle=this.muzzle||new V3}}
 dispose(){this.root.removeFromParent();this.mat.dispose();this.skel.dispose()}
 // o: target state {v, ang, aim, weapon(0-2), pitch, crouch, st, air, bag}
 pose(o,dt){const s=this.s,D=this.D,X=D.ix,Q=this.Q,P=this.P,J=D.J;this.t+=dt;const k=(n,v,r=9)=>s[n]=damp(s[n],v,r,dt);
  k('v',o.v||0,10);s.ang=dampAng(s.ang,o.ang||0,8,dt);k('aim',o.aim?1:0,13);k('crouch',o.crouch?1:0,9);k('hands',o.st===1?1:0,7);k('phone',o.st===2?1:0,6);k('cower',o.st===3?1:0,7);k('dead',o.st===4?1:0,4.5);k('lie',o.st===11?1:0,4);k('talk',o.st===7?1:0,5);k('onh',o.st===9||o.st===11?1:0,8);k('work',o.st===8?1:0,8);k('lap',o.st===10?1:0,8);k('air',o.air?1:0,10);k('pistol',o.weapon===1?1:0,12);k('rifle',o.weapon>=2?1:0,12);s.pitch=damp(s.pitch,o.pitch||0,18,dt);s.kick=damp(s.kick,0,16,dt);
  this.setGun(s.dead>.3||o.st===1||o.st===9||o.st===11?0:o.st===10?4:o.weapon||0);
  const v=s.v,run=clamp((v-1.9)/2.6,0,1),mv=clamp(v/.7,0,1);const stride=lerp(1.45,lerp(2.2,3.5,clamp((v-3)/5,0,1)),run);let ang,dirn;if(s.dr===undefined)s.dr=1;if(Math.abs(s.ang)>1.95)s.dr=-1;else if(Math.abs(s.ang)<1.6)s.dr=1;dirn=s.dr;ang=s.ang;if(dirn<0)ang=ang>0?ang-Math.PI:ang+Math.PI;s.hy=damp(s.hy||0,clamp(ang,-.9,.9),11,dt);ang=s.hy;this.ph+=dirn*v*dt/stride;const u=this.ph,TT=this.t,br=Math.sin(TT*1.5);
  const cr=Math.max(s.crouch,s.cower*1.12),dead=s.dead,armed=Math.max(s.pistol,s.rifle)*(1-s.lap),aim=s.aim*armed;
  // torso
  const sw=Math.sin(u*TAU),lean=lerp(.03,.24,run)*mv*(1-aim*.7)+cr*.42+s.work*.35+s.cower*.35;const hy=ang*(1-0)*mv;const blade=aim*s.rifle*.42;
  rot(Q[X.hips],lean*.35,hy-sw*.10*mv*(1-run*.4),Math.sin(u*TAU+.6)*.035*mv);
  rot(Q[X.spine],lean*.7+br*.006,hy*.35-blade*.4+sw*.05*mv,0);rot(Q[X.chest],lean-s.pitch*aim*.45+br*.012,-blade+sw*.13*mv*(1-aim),0);
  rot(Q[X.neck],s.lap*.22+lean*.45-s.pitch*aim*.6,-blade*.35,0);const look=(1-mv)*(1-aim)*Math.sin(TT*.37)*.35*(1-dead);rot(Q[X.head],s.cower*.5+s.work*.35-s.pitch*(aim*.8+.35)+(s.phone?.08*s.phone:0),look,-aim*s.rifle*.10+s.phone*.12);
  // legs
  for(const[S,off,sg]of[['L',0,1],['R',.5,-1]]){const r=D.r[S],w=u+off;let h=lerp(cyc(HW,w),cyc(HR,w),run)*mv*lerp(.75,1,clamp(v/1.4,0,1)),kn=lerp(cyc(KW,w),cyc(KR,w),run)*mv,an=lerp(cyc(AW,w),cyc(AR,w),run)*mv;
    if(!o.fast){}h+=cr*(sg>0?1.25:.55)+s.work*.5;kn+=cr*(sg>0?1.55:1.75)+s.work*.9;an+=cr*(sg>0?.3:-.45);const id=(1-mv)*(1-cr);const spread=lerp(.055,.02,mv)+aim*.07*id;h+=id*(sg>0?.05+aim*.16:-.03-aim*.12);kn+=id*(.05+aim*.10);h+=s.air*(sg>0?.75:.1);kn+=s.air*(sg>0?1.1:.7);
    h=lerp(h,sg>0?.25:.02,dead);kn=lerp(kn,sg>0?.5:.08,dead);
    t1.set(sg*Math.sin(spread),-Math.cos(h)*Math.cos(spread),Math.sin(h));t2.set(0,Math.sin(h),Math.cos(h));q1.setFromAxisAngle(Yx,hy);t1.applyQuaternion(q1);t2.applyQuaternion(q1);frame(Q[X['upleg'+S]],r.ul,FWD,t1,t2);
    const g=h-kn;t1.set(sg*Math.sin(spread*.4),-Math.cos(g),Math.sin(g));t2.set(0,Math.sin(g),Math.cos(g));t1.applyQuaternion(q1);t2.applyQuaternion(q1);frame(Q[X['loleg'+S]],r.ll,FWD,t1,t2);
    let f=lerp(g+an,0,(1-run*.35)*.45*(1-mv)+(1-mv)*.55);if(cr>.1&&sg<0)f-=cr*.5*(1-mv);const fy=sg*(.13*(1-mv)+.05);t1.set(Math.sin(fy),Math.sin(f)-.30*0,Math.cos(f)*Math.cos(fy));const rf=t3.copy(r.ft);t1.applyQuaternion(q1);
    // keep the sole flat: map rest forward (projected) instead of the ankle-toe line
    rf.y=0;t2.set(0,Math.cos(f),-Math.sin(f)).applyQuaternion(q1);frame(Q[X['foot'+S]],rf,Yx,t1,t2);Q[X['toe'+S]].copy(Q[X['foot'+S]]);if(mv>.2&&an<-.12){q2.setFromAxisAngle(t4.crossVectors(Yx,t1).normalize(),-clamp(-an*1.2,0,.6));Q[X['toe'+S]].premultiply(q2)}}
  // place hips so the lower foot touches the ground
  P[0].set(0,J[0].y,0);const fk=i=>P[i].copy(D.rel[i]).applyQuaternion(Q[D.par[i]]).add(P[D.par[i]]);let lo=9;for(const S of'LR'){for(const n of['upleg','loleg','foot','toe'])fk(X[n+S]);const f=P[X['foot'+S]],q=Q[X['foot'+S]];t1.set(0,-J[X['foot'+S]].y,-.06).applyQuaternion(q).add(f);t2.set(0,-J[X['toe'+S]].y,.05).applyQuaternion(Q[X['toe'+S]]).add(P[X['toe'+S]]);lo=Math.min(lo,t1.y,t2.y)}
  const fl=run*mv*.05*Math.max(0,Math.cos(u*TAU*2+.6));P[0].y-=lo-fl;P[0].z=J[0].z;P[0].x=Math.sin(u*TAU)*-.012*mv;
  for(const n of['spine','chest','neck','head','clavL','clavR'])if(n[0]!=='c'||n==='chest')fk(X[n]);
  const ch=Q[X.chest];const shrug=s.cower*.35+s.hands*.4;for(const[S,sg]of[['L',1],['R',-1]]){rot(q1,0,sg*(-.12*aim),sg*(shrug*.5));Q[X['clav'+S]].copy(ch).multiply(q1);fk(X['clav'+S]);fk(X['uparm'+S])}
  // gun placement in model space
  const G=this.gp=this.gp||new V3,GD=this.gd=this.gd||new V3,GQ=this.gq=this.gq||new QT;const shR=P[X.uparmR];
  if(armed>.02){const pt=s.pitch,bob=mv*Math.sin(u*TAU*2)*.012;
    // aiming
    const ad=t1.set(0,Math.sin(pt),Math.cos(pt));const up=t2.set(0,Math.cos(pt),-Math.sin(pt));const A=t3;if(o.weapon===3)A.copy(shR).addScaledVector(ad,.20-s.kick*.05).addScaledVector(up,-.03).add(t4.set(-.03,0,0));else if(o.weapon===2)A.copy(shR).addScaledVector(ad,.275-s.kick*.035).addScaledVector(up,.012).add(t4.set(.055,0,0));else A.set(-.03,P[X.head].y+.015,P[X.chest].z).addScaledVector(ad,.50-s.kick*.05).addScaledVector(up,-.045+s.kick*.02);
    // carried low
    const B=t4,bd=t5;if(o.weapon>=2){B.set(-.17,P[X.chest].y-.10+bob,P[X.chest].z+.20);bd.set(.62,-.55+run*.55*mv,.62)}else{B.set(-.24,P[X.hips].y+.02+bob*2,P[X.hips].z+.10+sw*.10*mv);bd.set(-.02,-.93,.30)}
    G.lerpVectors(B,A,s.aim);GD.lerpVectors(bd.normalize(),ad,s.aim).normalize();t6.set(0,1,0);if(o.weapon===1&&s.aim<.5)t6.set(0,.3,1);frame(GQ,Zx,Yx,GD,t6);if(s.kick>.01){q2.setFromAxisAngle(Xx,-s.kick*.12);GQ.multiply(q2)}}
  const ts=TT;
  for(const[S,sg]of[['L',1],['R',-1]]){const r=D.r[S],sh=P[X['uparm'+S]],ua=Q[X['uparm'+S]],la=Q[X['loarm'+S]],ha=Q[X['hand'+S]];
    // free swing
    const w=u+(S==='L'?.5:0);let fl_=Math.cos(w*TAU)*lerp(.38,.85,run)*mv-.05+lean*.2,el=lerp(.22,1.38,run)*mv+.16+(Math.max(0,Math.cos(w*TAU)))*.25*mv,ab=lerp(.13,.20,run);
    if(s.talk>.02&&S==='R'){fl_=lerp(fl_,.5+.2*Math.sin(ts*4.1),s.talk);el=lerp(el,1.35+.35*Math.sin(ts*5.3),s.talk)}
    if(s.dead>.01){fl_=lerp(fl_,sg>0?.4:-.1,s.dead);ab=lerp(ab,sg>0?1.15:.75,s.dead);el=lerp(el,.6,s.dead)}
    const d=t1.set(sg*Math.sin(ab)*Math.cos(fl_),-Math.cos(fl_)*Math.cos(ab),Math.sin(fl_));q1.setFromAxisAngle(Yx,hy*.5*(1-aim));d.applyQuaternion(q1);const po=t2.set(sg*.25,-Math.sin(fl_)*.2,-1);frame(ua,r.ua,BACK,d,po);t3.crossVectors(d,po).normalize();const e=t4.copy(d).applyAxisAngle(t3,-el*1);po.applyAxisAngle(t3,-el);frame(la,r.la,BACK,e,po);
    let hf=t5.copy(e),hp=t6.set(-sg,.0,-.15);frame(ha,r.f,r.p,hf,hp);
    // reach targets
    let w_=0;const T=b_T,pole=b_P,F=b_F,Pm=b_M;const reach=(k2,x,y,z)=>{if(k2>w_){w_=k2;T.set(x,y,z)}};
    if(armed>.02&&!(S==='L'&&o.weapon===1&&s.aim<.15)){w_=S==='L'&&o.weapon===1?armed*s.aim:armed;if(S==='R'){T.set(0,-.052,-.055).applyQuaternion(GQ).add(G);F.set(0,-.25,1).applyQuaternion(GQ);Pm.set(1,0,0).applyQuaternion(GQ)}else if(o.weapon>=2){T.set(.035,-.050,.235).applyQuaternion(GQ).add(G);F.set(-.62,.12,.77).applyQuaternion(GQ);Pm.set(-.25,.95,0).applyQuaternion(GQ)}else{T.set(.035,-.07,-.05).applyQuaternion(GQ).add(G);F.set(-.35,-.1,.9).applyQuaternion(GQ);Pm.set(-1,.1,-.1).applyQuaternion(GQ)}pole.set(sg*.75,-1,-.15)}
    if(s.hands>.02&&s.hands>w_*.5){w_=s.hands;T.set(sg*.27,P[X.head].y+.12+Math.sin(ts*2+sg)*.01,.10);F.set(sg*-.05,1,.05);Pm.set(0,0,1);pole.set(sg*1,-.5,-.1)}
    if(s.phone>.02&&S==='R'&&s.phone>w_){w_=s.phone;T.set(-.105,P[X.head].y+.02,P[X.head].z+.03);F.set(.25,.85,-.15);Pm.set(1,0,-.1);pole.set(-.7,-1,.3)}
    if(s.cower>.02&&s.cower>w_){w_=s.cower;const h=P[X.head];T.set(sg*.10,h.y+.17,h.z-.02);F.set(-sg*.5,.5,-.6);Pm.set(-sg*.4,-1,0);pole.set(sg*1,-.1,.7)}
    if(s.onh>.02&&s.onh>w_){w_=s.onh;const h=P[X.head];T.set(sg*.115,h.y+.155,h.z-.03);F.set(-sg*.55,.5,-.55);Pm.set(-sg*.4,-1,0);pole.set(sg*1,.15,-.05)}
    if(s.lap>.02&&s.lap>w_){w_=s.lap;T.set(sg*(S==='L'?.17:.05),P[X.chest].y-.165+(S==='L'?-.03:Math.abs(Math.sin(ts*8))*.018),P[X.chest].z+(S==='L'?.33:.36));if(S==='L'){F.set(-.55,0,.8);Pm.set(0,1,0)}else{F.set(.1,-.12,1);Pm.set(.1,-1,0)}pole.set(sg*.8,-1,-.2)}
    if(s.work>.02&&s.work>w_){w_=s.work;T.set(sg*.09,P[X.chest].y-.14+Math.sin(ts*9+sg)*.025,P[X.chest].z+.42);F.set(-sg*.2,-.3,.9);Pm.set(-sg*.3,-.9,0);pole.set(sg*.8,-1,-.2)}
    if(w_>.02){t1.copy(T).sub(sh);let L=t1.length();const l1=r.lua,l2=r.lla,mx=(l1+l2)*.995;if(L>mx){t1.multiplyScalar(mx/L);L=mx}const c=clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),sn=Math.sqrt(1-c*c);t2.copy(t1).normalize();t3.copy(pole).addScaledVector(t2,-t2.dot(pole)).normalize();t4.copy(t2).multiplyScalar(c*l1).addScaledVector(t3,sn*l1);t5.copy(t1).sub(t4);frame(q1,r.ua,BACK,t4,t3);ua.slerp(q1,w_);frame(q1,r.la,BACK,t5,t3);la.slerp(q1,w_);frame(q1,r.f,r.p,F,Pm);ha.slerp(q1,w_)}
    fk(X['loarm'+S]);fk(X['hand'+S])}
  // write local rotations
  const B=this.bones;B[0].position.copy(P[0]);for(let i=0;i<B.length;i++){const p=D.par[i];if(p<0)B[i].quaternion.copy(Q[i]);else B[i].quaternion.copy(q1.copy(Q[p]).invert()).multiply(Q[i])}
  if(this.gm){if(this.gun===4){this.gm.position.set(0,P[X.chest].y-.17,P[X.chest].z+.36);this.gm.quaternion.identity()}else{this.gm.position.copy(G);this.gm.quaternion.copy(GQ)}}
  const dd=s.dead;const li=s.lie*(1-dd);this.mesh.rotation.x=-dd*1.53+li*1.5;this.mesh.position.y=dd*.13+li*.14;this.mesh.position.z=dd*.5-li*.5;
  this.mat.userData.u.uIn.value=o.inside?1:0}
 muzzlePos(out){if(!this.gm)return out.copy(this.root.position).setY(this.root.position.y+1.4);this.gun===3?out.set(0,.155,.66):out.set(0,this.gun===2?.026:.012,this.gun===2?.68:.18);this.gm.updateWorldMatrix(true,false);return out.applyMatrix4(this.gm.matrixWorld)}}
const b_T=new V3,b_P=new V3,b_F=new V3,b_M=new V3;
