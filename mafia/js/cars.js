// Cars: lofted bodies with painted-in detail, plus driving physics
import * as THREE from 'three';
import {MB,U,patch,TAU,clamp,lerp,damp,collide,hash} from './util.js';
import {groundY,mats} from './city.js';
// L length, W half width, wb half wheelbase, r wheel radius, top roof height, deck/hood heights, cabin stations (z from front +)
export const TYPES=[
 {id:0,name:'سيدان',L:4.75,W:.92,wb:1.40,r:.345,belt:.96,hood:.93,deck:1.00,top:1.45,cab:[.98,.30,-.95,-1.72],seats:5,vmax:52,acc:9.5,mass:1,price:14000},
 {id:1,name:'جيب',L:4.95,W:1.0,wb:1.46,r:.41,belt:1.12,hood:1.12,deck:1.14,top:1.86,cab:[1.05,.52,-2.05,-2.36],seats:5,vmax:47,acc:8.4,mass:1.35,price:32000},
 {id:2,name:'رياضية',L:4.45,W:.98,wb:1.32,r:.345,belt:.86,hood:.80,deck:.94,top:1.20,cab:[.92,.12,-.68,-1.78],seats:2,vmax:70,acc:15,mass:.95,price:95000},
 {id:3,name:'ونيت',L:5.35,W:.98,wb:1.68,r:.40,belt:1.08,hood:1.08,deck:1.06,top:1.80,cab:[1.10,.50,-.72,-1.0],bed:true,seats:5,vmax:44,acc:7.8,mass:1.4,price:24000},
 {id:4,name:'دورية',L:4.75,W:.94,wb:1.40,r:.35,belt:.98,hood:.95,deck:1.02,top:1.48,cab:[.98,.30,-.95,-1.72],seats:5,vmax:56,acc:11,mass:1.1,police:true,price:0},
 {id:5,name:'فان',L:5.2,W:1.0,wb:1.62,r:.36,belt:1.15,hood:1.10,deck:1.2,top:2.05,cab:[1.75,1.15,-2.42,-2.55],seats:5,vmax:41,acc:6.8,mass:1.5,price:19000},
 {id:6,name:'شاحنة فلوس',L:6.2,W:1.14,wb:1.85,r:.46,belt:1.5,hood:1.32,deck:1.55,top:2.6,cab:[2.05,1.5,-2.86,-3.0],seats:2,vmax:30,acc:5,mass:3,armor:true,price:0}];
export const PAINT=[0xe9e9e6,0x101113,0x8d9296,0x5b0f12,0x12284a,0xb9a47c,0x2c3a2f,0x3e4348,0xa8421a,0x0f5a6b,0x5a4632,0xc9b23a];
export const PAINT_N=['أبيض','أسود','فضي','عنابي','كحلي','ذهبي رملي','زيتي','رمادي','برتقالي','فيروزي','بني','أصفر'];
const geoC=[];
function bodyGeo(t){const p=[],n=[],idx=[];const H=t.L/2,NZ=46,NS=17;let k=0;
  const Z=[];for(let i=0;i<=NZ;i++){const u=i/NZ;Z.push(H*Math.cos(Math.PI*u)*.35+H*(1-2*u)*.65)}
  const [c0,c1,c2,c3]=t.cab;const topY=z=>{const f=(z-c0)/(H-c0),b=(-c3-z)/( -c3+H*-1||1);if(z>c0){const e=clamp((z-c0)/(H-c0),0,1);return lerp(t.belt+.015,t.hood-.13-(t.top>1.7?.0:.05),Math.pow(e,2.2))-Math.pow(clamp((e-.86)/.14,0,1),2)*.16}
    if(z<c3){const e=clamp((c3-z)/(H+c3),0,1);return lerp(t.belt+.015,t.deck-.02,Math.min(1,e*2))-Math.pow(clamp((e-.8)/.2,0,1),2)*.10}return t.belt+.015};
  for(let i=0;i<=NZ;i++){const z=Z[i],e=Math.abs(z)/H;const taper=1-.13*Math.pow(clamp((e-.62)/.38,0,1),2)-.10*Math.pow(clamp((e-.94)/.06,0,1),2);const w=t.W*taper;const yt=topY(z);const yb=.20+.10*Math.pow(clamp((e-.82)/.18,0,1),1.5)+(t.r>.38?.09:0);const nose=1-Math.pow(clamp((e-.965)/.035,0,1),2)*.06;
    const R=[[0,yb],[w*.55,yb],[w*.88,yb+.015],[w*.965,yb+.07],[w*.985,lerp(yb,yt,.34)],[w*1.0,lerp(yb,yt,.56)],[w*.992,lerp(yb,yt,.70)],[w*.972,yt-.115],[w*.945,yt-.05],[w*.90,yt-.018],[w*.80,yt+.004],[w*.55,yt+.024],[0,yt+.034]];
    const S=[];const m=R.length-1;for(let s=0;s<NS;s++){const q=s/(NS-1)*m,a=Math.min(m-1,Math.floor(q)),f=q-a;S.push([lerp(R[a][0],R[a+1][0],f)*nose,lerp(R[a][1],R[a+1][1],f)])}
    for(const sd of[1,-1])for(const q of S){p.push(q[0]*sd,q[1],z);k++}}
  const row=NS*2;for(let i=0;i<NZ;i++)for(let s=0;s<NS-1;s++){const a=i*row+s,b=a+1,c=a+row,d=c+1;idx.push(a,c,b,b,c,d);const A=a+NS,B=b+NS,C=c+NS,D=d+NS;idx.push(A,B,C,B,D,C)}
  // end caps
  for(const[i,f]of[[0,1],[NZ,-1]]){for(let s=0;s<NS-1;s++){const a=i*row+s,b=a+1,A=a+NS,B=b+NS;f>0?idx.push(a,b,B,a,B,A):idx.push(a,B,b,a,A,B)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g}
function cabinGeo(t,inset,isGlass){const p=[],idx=[];const[c0,c1,c2,c3]=t.cab,NS=12;const Z=[];const push=(z,y)=>Z.push([z,y]);const y0=t.belt-.02,H=t.top;
  const N=9;for(let i=0;i<=N;i++){const u=i/N;push(lerp(c0,c1,u),lerp(y0,H-.045,Math.sin(u*Math.PI/2*.98)*.55+u*.45))}for(let i=1;i<=6;i++){const u=i/6;push(lerp(c1,c2,u),H-.045+.045*Math.sin(u*Math.PI*.9+.15))}for(let i=1;i<=N;i++){const u=i/N;push(lerp(c2,c3,u),lerp(H-.03,y0,1-Math.cos(u*Math.PI/2)*.5-(1-u)*.5))}
  const row=(NS+1)*2;for(const[z,y]of Z){const wb=t.W*.915*(1-.05*Math.abs(z)/t.L*2),wt=t.W*(t.top>1.7?.80:.70);const h=y-y0;for(const sd of[1,-1])for(let s=0;s<=NS;s++){const u=s/NS;let x,yy;if(u<.62){const q=u/.62;yy=y0+h*q*.93;x=lerp(wb,wt+.02,Math.pow((yy-y0)/(H-y0),1.15))}else{const q=(u-.62)/.38,a=q*Math.PI/2;const xt=lerp(wb,wt+.02,Math.pow((h*.93)/(H-y0),1.15));x=xt*(1-Math.pow(q,2.4));yy=y0+h*(.93+.07*Math.sin(a))}p.push((x-inset*(x>.05?1:0))*sd,yy-(isGlass?0:-.004),z)}}
  for(let i=0;i<Z.length-1;i++)for(let s=0;s<NS;s++){const a=i*row+s,b=a+1,c=a+row,d=c+1;idx.push(a,c,b,b,c,d);const o=NS+1;idx.push(a+o,b+o,c+o,b+o,d+o,c+o)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g}
// everything visible on the shell is painted by this shader in car space, so one draw call carries it all
function paintMat(t){const m=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.32,metalness:.35,clearcoat:1,clearcoatRoughness:.04,side:THREE.DoubleSide});const u={uP:{value:new THREE.Color},uLt:{value:new THREE.Vector4},uDirt:{value:.15}};m.userData.u=u;
  const [c0,c1,c2,c3]=t.cab,H=t.L/2,f=x=>x<0?'('+x.toFixed(3)+')':x.toFixed(3);
  patch(m,'paint'+t.id,s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vO,vON;').replace('#include <begin_vertex>','#include <begin_vertex>\nvO=position;vON=normal;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vO,vON;uniform vec3 uP;uniform vec4 uLt;uniform float uDirt,uNight;uniform sampler2D uNoise;float gR,gM,gC;vec3 gE;
   float ln(float d,float w){float a=fwidth(d);return 1.-smoothstep(w,w+a*1.5,abs(d));}float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}`)
  .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   {float r1=length(vO.yz-vec2(${f(t.r)},${f(t.wb)})),r2=length(vO.yz-vec2(${f(t.r)},${f(-t.wb)}));if(min(r1,r2)<${f(t.r+.055)}&&abs(vO.x)>${f(t.W*.62)}&&vO.y<${f(t.belt)})discard;}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
   float ax=abs(vO.x),y=vO.y,z=vO.z;vec3 c=uP;gR=.30;gM=.35;gC=1.;gE=vec3(0.);float side=smoothstep(.55,.75,abs(vON.x)),nz=texture2D(uNoise,vO.zy*.5+vO.x).b;
   float cabin=step(${f(t.belt-.015)},y)*step(z,${f(c0+.01)})*step(${f(c3-.01)},z);
   ${t.police?`{c=vec3(.86);float bl=step(.52,y)*step(y,.74)*side;c=mix(c,vec3(.02,.10,.34),bl);c=mix(c,vec3(.75,.58,.12),ln(y-.50,.014)*side);c=mix(c,vec3(.02,.10,.34),step(${f(c0+.05)},z)*step(.88,vON.y)*step(ax,.34)*step(z,${f(H-.4)}));}`:''}
   float ga=0.;
   ${t.bed?`if(z<${f(c3-.02)}&&vON.y>.6&&ax<${f(t.W*.84)}&&y>.9){c=vec3(.03);gR=.8;gC=0.;gM=0.;}`:''}
   if(cabin>.5){ // greenhouse
     float roof=step(.80,vON.y);float gz=0.;
     if(z>${f(c1)}){float e=(z-${f(c1)})/${f(c0-c1)};gz=1.;ga=step(side,.5)*step(ax,${f(t.W*.80)}-.13*(1.-e)*1.)*step(.04,e)*step(e,.985);if(side>.5)ga=step(e,.62)*step(${f(t.belt+.035)},y);}
     else if(z<${f(c2)}){float e=(${f(c2)}-z)/${f(c2-c3)};ga=step(side,.55)*step(ax,${f(t.W*.72)})*step(.06,e)*step(e,.96);if(side>.55)ga=step(e,${t.top>1.7?'.3':'.45'})*step(${f(t.belt+.035)},y)*step(.05,e);}
     else{ga=step(.45,abs(vON.x))*step(${f(t.belt+.035)},y)*step(y,${f(t.top-.115)});}
     float mid=${f((c1+c2)/2-.02)};ga*=1.-step(abs(z-mid),.045)*step(.4,abs(vON.x));${t.id===5?`ga*=1.-step(z,mid)*step(.3,abs(vON.x));`:''}
     float bl=step(.4,abs(vON.x))*(1.-ga)*step(y,${f(t.top-.10)})*step(${f(c2-.02)},z);c=mix(c,vec3(.015),bl);
     if(ga>.5){c=vec3(.012,.016,.018);gR=.03;gM=0.;gC=1.;float seat=smoothstep(.02,.0,bx(vec2(fract((z-mid)/.9)-.5,y-${f(t.belt+.12)}),vec2(.16,.16),.08));c+=vec3(.02)*seat*side;gE=c*.4;}
   }else{
     // shut lines, handles, trims
     float front=step(.0,z);float dl=0.;float mid=${f((c1+c2)/2-.02)};float lo=step(.36,y);
     dl=max(dl,ln(z-${f(Math.min(c0-.12,t.wb-t.r-.13))},.004)*side*lo);dl=max(dl,ln(z-mid,.004)*side*lo);dl=max(dl,ln(z-${f(Math.max(c2-.12,-t.wb+t.r*.72))}+max(0.,.62-y)*-.55,.004)*side*lo);dl=max(dl,ln(y-.36,.004)*side*step(${f(-t.wb+t.r)},z)*step(z,${f(t.wb-t.r)}));
     dl=max(dl,ln(ax-${f(t.W*.80)},.004)*step(.75,vON.y)*step(${f(c0)},z)*step(z,${f(H-.22)}));dl=max(dl,ln(z-${f(H-.26)},.004)*step(.5,vON.y)*step(ax,${f(t.W*.80)}));dl=max(dl,ln(ax-${f(t.W*.76)},.004)*step(.75,vON.y)*step(z,${f(c3)}));
     c*=1.-.85*dl;
     for(int i=0;i<2;i++){float hz=i==0?mid+.17:${f(Math.max(c2-.12,-t.wb+t.r*.72)+.18)};float h=bx(vec2(z-hz,y-${f(t.belt-.20)}),vec2(.095,.016),.014);float hs=side*(1.-smoothstep(0.,.006,h));c=mix(c,uP*.55+.12,hs);}
     float skirt=step(y,.30+.0*nz);c=mix(c,vec3(.018),skirt);gC*=1.-skirt;gR=mix(gR,.7,skirt);
     float r1=length(vO.yz-vec2(${f(t.r)},${f(t.wb)})),r2=length(vO.yz-vec2(${f(t.r)},${f(-t.wb)}));float ar=step(min(r1,r2),${f(t.r+(t.r>.38?.13:.075))})*side;if(${t.r>.38?'1':'0'}==1){c=mix(c,vec3(.02),ar);gC*=1.-ar;gR=mix(gR,.75,ar);}else c*=1.-.5*ar*step(min(r1,r2),${f(t.r+.064)});
     // front
     float hy=${f(t.hood-.24)};if(z>${f(H-.55)}){float w=${f(t.W)};vec2 q=vec2(ax,y);
       float lamp=bx(vec2(ax-w*.70,y-hy-(ax-w*.7)*.10),vec2(w*.21,.060),.03)-step(.5,side)*0.;float zz=step(${f(H-.42)},z);
       if(lamp<0.&&zz>.5){float led=step(abs(lamp+.018),.009);vec2 pc=vec2(mod(ax-w*.56,.14)-.07,y-hy-(ax-w*.7)*.10);float pr=smoothstep(.042,.036,length(pc))*step(ax,w*.84);c=vec3(.03)+.35*pr;gR=.04;gM=.2;gC=1.;gE=vec3(1.,.97,.9)*(led*(.25+uLt.x*3.)+pr*uLt.x*9.);}
       float gr=bx(q-vec2(0.,hy-.02),vec2(w*.44,.075),.03);if(gr<0.&&vON.z>.3){float b=step(.45,fract(y*34.));c=mix(vec3(.01),vec3(.30),b*.6)+step(-.010,gr)*.35;gR=.25;gM=.8;gC=0.;}
       float lg=bx(q-vec2(0.,.40),vec2(w*.62,.085),.04);if(lg<0.&&vON.z>.25){c=vec3(.012)+.03*step(.5,fract(y*22.))*step(.5,fract(vO.x*22.));gR=.7;gC=0.;gM=0.;}
       float fg=length(vec2(ax-w*.78,y-.42))-.045;if(fg<0.&&vON.z>.2){c=vec3(.35);gR=.1;gE=vec3(1.,.9,.7)*uLt.x*1.2;}}
     if(z<${f(-H+.5)}){float w=${f(t.W)};float ty=${f(t.deck-.17)};float lamp=${t.top>1.7?`bx(vec2(ax-w*.86,y-ty+.02),vec2(w*.10,.15),.03)`:`bx(vec2(ax-w*.68,y-ty),vec2(w*.25,.052),.025)`};
       if(lamp<0.&&z<${f(-H+.34)}){float st=step(.35,fract(y*30.));float ind=step(abs(ax-w*.62),w*.05);c=mix(vec3(.22,.006,.006),vec3(.35,.12,.02),ind)*(.6+.4*st);gR=.08;gM=0.;gE=vec3(1.,.03,.02)*(uLt.y*.9+uLt.z*5.)*(.5+.5*st)*(1.-ind)+vec3(1.,.4,.05)*uLt.w*3.*ind;}
       ${t.top>1.7?'':`float bar=step(abs(y-ty),.012)*step(ax,w*.45);c=mix(c,vec3(.3,.01,.01),bar*step(vON.z,-.3));gE+=vec3(1.,.03,.02)*bar*(uLt.y*.8+uLt.z*3.)*step(vON.z,-.3);`}
       float lb=step(y,.44)*step(vON.z,-.2);c=mix(c,vec3(.02),lb);gC*=1.-lb;gR=mix(gR,.7,lb);
       for(int i=0;i<1;i++){float ex=bx(vec2(ax-w*.62,y-.335),vec2(.075,.030),.028);if(ex<0.&&vON.z<-.2){c=ex>-.012?vec3(.6):vec3(.01);gR=.2;gM=ex>-.012?1.:0.;}}}
     float dirt=uDirt*smoothstep(.75,.25,y)*(.4+.9*nz);c=mix(c,vec3(.34,.26,.17),dirt*.55);gR+=dirt*.4;gC*=1.-dirt*.7;
   }
   if(uDirt>.5){c=mix(vec3(.012),vec3(.10,.05,.03),nz*nz);gR=.95;gM=0.;gC=0.;gE=vec3(0.);}
   diffuseColor.rgb=c;`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
  .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=gE+(diffuseColor.rgb+.02)*vec3(1.,.72,.42)*uNight*.16*(.5+.5*normal.y);')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat=gC;')});return m}
let wheelG={},wheelM,plateT=new Map,base=[];
function wheelGeo(r){if(wheelG[r])return wheelG[r];const g=new MB,w=.115;g.set(0x0d0d0e,.92,0,0,0);
  // tyre: rounded profile
  const P=[[r*.70,-w*.92],[r*.90,-w],[r*.975,-w*.86],[r,-w*.55],[r,w*.55],[r*.975,w*.86],[r*.90,w],[r*.70,w*.92]];const S=28;for(let i=0;i<P.length-1;i++)for(let j=0;j<S;j++){const a=j/S*TAU,b=(j+1)/S*TAU;const A=P[i],B=P[i+1];const nx=(B[0]-A[0]),nr=(B[1]-A[1]);const l=Math.hypot(nx,nr)||1;const N=t=>[-nx/l,nr/l*Math.cos(t),nr/l*Math.sin(t)];const v=(q,t)=>[q[1],q[0]*Math.cos(t),q[0]*Math.sin(t)];const q=[g.v(...v(A,a),...N(a)),g.v(...v(B,a),...N(a)),g.v(...v(B,b),...N(b)),g.v(...v(A,b),...N(b))];g.i.push(q[0],q[1],q[2],q[0],q[2],q[3])}
  g.set(0x9a9ea2,.22,.95,0,0);g.cyl(-w*.75,0,0,r*.72,r*.72,w*1.5,S,false,'x');g.set(0x1c1d1f,.6,.5,0,0).cyl(-w*.3,0,0,r*.69,r*.69,w*.3,S,true,'x');g.set(0x54585c,.35,.9,0,0).cyl(w*.02,0,0,r*.48,r*.48,.012,24,true,'x');
  g.set(0xaeb2b6,.2,.95,0,0);for(let i=0;i<5;i++)for(const o of[-.13,.13]){const a=i/5*TAU+o,ca=Math.cos(a),sa=Math.sin(a),q=r*.04;const pt=(R,s,x)=>[x,ca*R-sa*s,sa*R+ca*s];const x1=w*.80,x0=w*.35;g.quad(pt(.03,-q,x1*.8),pt(r*.70,-q*.8,x1),pt(r*.70,q*.8,x1),pt(.03,q,x1*.8),[1,0,0]);g.quad(pt(.03,q,x1*.8),pt(r*.70,q*.8,x1),pt(r*.70,q*.8,x0),pt(.03,q,x0),[0,-sa,ca]);g.quad(pt(.03,-q,x0),pt(r*.70,-q*.8,x0),pt(r*.70,-q*.8,x1),pt(.03,-q,x1*.8),[0,sa,-ca])}
  g.cyl(w*.5,0,0,r*.13,r*.11,w*.32,14,true,'x');g.set(0x9a9ea2,.22,.95,0,0);for(let j=0;j<S;j++){const a=j/S*TAU,b=(j+1)/S*TAU,R0=r*.67,R1=r*.725,x=w*.86;g.quad([x,Math.cos(a)*R0,Math.sin(a)*R0],[x,Math.cos(a)*R1,Math.sin(a)*R1],[x,Math.cos(b)*R1,Math.sin(b)*R1],[x,Math.cos(b)*R0,Math.sin(b)*R0],[1,0,0])}
  const q=g.geo();return wheelG[r]=q}
export const plateText=s=>{const L='ABDEGHJKLNRSTUVXZ',r=k=>Math.floor(hash(s*13+k)*1e6);return String(1000+r(1)%9000)+' '+L[r(2)%17]+L[r(3)%17]+L[r(4)%17]};
const toAr={A:'ا',B:'ب',D:'د',E:'ع',G:'ق',H:'ه',J:'ح',K:'ك',L:'ل',N:'ن',R:'ر',S:'س',T:'ط',U:'و',V:'ى',X:'ص',Z:'م'};
export const plateAr=s=>{const[n,l]=plateText(s).split(' ');return[...l].map(c=>toAr[c]).join(' ')+' '+n.replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])};
function plateTex(seed){if(plateT.has(seed))return plateT.get(seed);const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.fillStyle='#f3f3ef';x.fillRect(0,0,256,64);x.strokeStyle='#111';x.lineWidth=4;x.strokeRect(2,2,252,60);x.fillStyle='#111';x.font='700 30px "Segoe UI",Arial';x.textAlign='center';const[n,l]=plateText(seed).split(' ');x.fillText(n,66,54);x.fillText([...l].join(' '),178,54);x.font='700 24px "Segoe UI",Tahoma,Arial';x.fillText(n.replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),66,25);x.fillText([...l].map(c=>toAr[c]).join(' '),178,25);x.fillRect(124,4,3,56);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;plateT.set(seed,t);if(plateT.size>80){const k=plateT.keys().next().value;plateT.get(k).dispose();plateT.delete(k)}return t}
function extras(t){const g=new MB,H=t.L/2;g.set(0x0a0a0b,.95,0,0,0);for(const z of[t.wb,-t.wb])for(const s of[-1,1]){const x0=s*t.W*.60,x1=s*t.W*.93;for(let i=0;i<14;i++){const a=i/14*Math.PI-.15,b=(i+1)/14*Math.PI-.15+.02,R=t.r+.06;g.quad([x0,t.r+Math.sin(a)*R,z+Math.cos(a)*R],[x1,t.r+Math.sin(a)*R,z+Math.cos(a)*R],[x1,t.r+Math.sin(b)*R,z+Math.cos(b)*R],[x0,t.r+Math.sin(b)*R,z+Math.cos(b)*R],[0,-Math.sin(a),-Math.cos(a)])}g.box(x0-.01,.2,z-t.r-.06,x0+.01,t.r*2+.1,z+t.r+.06)}
  g.box(-t.W*.6,.2,-H+.4,t.W*.6,.26,H-.4);
  for(const s of[-1,1]){const x=s*(t.W*.92),z=t.cab[0]-.32,y=t.belt+.02;g.set(0x0c0c0d,.4,.1,0,0).box(x,y,z-.02,x+s*.10,y+.035,z+.03);g.set(0x15161a,.25,.2,0,0).box(x+s*.07,y+.0,z-.045,x+s*.24,y+.135,z+.055);g.set(0xcfd8dc,.03,1,0,0).box(x+s*.085,y+.015,z-.052,x+s*.23,y+.12,z-.046)}
  if(t.police){g.set(0x101114,.3,.3,0,0).box(-.60,t.top+.0,-.42,.60,t.top+.05,-.18)}
  if(t.armor){const W=t.W,y=t.belt+.02,Y=t.top-.1; // steel plates over the sides, gold stripe, back doors, vents and a beacon
    g.set(0x3d4a44,.5,.45,0,0);for(const s of[-1,1]){g.box(s*(W-.1),y,-2.95,s*(W+.035),Y,1.0);g.set(0xd8a93a,.4,.4,.12,0).box(s*(W+.03),y+.28,-2.95,s*(W+.05),y+.46,1.0);g.set(0x0c0d0e,.2,.4,0,0).box(s*(W+.03),y+.62,.1,s*(W+.05),y+.84,.75);g.set(0x3d4a44,.5,.45,0,0)}
    g.box(-W+.06,.55,-H-.04,W-.06,Y,-H+.3);g.set(0x232a27,.6,.3,0,0).box(-.02,.6,-H-.06,.02,Y-.05,-H);g.set(0xb9bdc0,.3,.9,0,0);for(const s of[-1,1]){g.cbox(s*.16,1.25,-H-.08,.06,.5,.06);for(const k of[.8,2.1])g.cbox(s*(W-.16),k,-H-.06,.16,.1,.06)}g.set(0xd8a93a,.4,.4,.12,0).box(-W+.06,y+.28,-H-.055,W-.06,y+.46,-H-.03);
    g.set(0x2c3531,.6,.3,0,0).box(-.8,t.top-.02,-2.4,.8,t.top+.1,.4);g.set(0xffa51e,.4,0,2.4,0).cbox(0,t.top+.08,.7,.5,.12,.2);g.set(0x15181a,.6,.4,0,0).box(-W+.05,.42,H-.12,W-.05,.78,H+.1)}
  if(t.bed){const W=t.W*.9;g.set(0x0b0b0c,.6,.2,0,0);for(const s of[-1,1])g.box(s*W,t.belt+.01,t.cab[3]-.03,s*(W-.05),t.belt+.07,-H+.12)}
  return g.geo()}
export class CarView{constructor(scene,type,color,plate){const t=this.t=TYPES[type];this.type=type;let G=geoC[type];if(!G){const m=paintMat(t);G=geoC[type]={body:bodyGeo(t),cab:cabinGeo(t,0,true),ext:extras(t),mat:m}}
  this.root=new THREE.Group;this.body=new THREE.Group;this.root.add(this.body);const m=this.mat=paintMat(t);this.u=m.userData.u;
  const b=new THREE.Mesh(G.body,m),c=new THREE.Mesh(G.cab,m),e=new THREE.Mesh(G.ext,mats.gen);b.castShadow=c.castShadow=true;b.receiveShadow=c.receiveShadow=true;this.body.add(b,c,e);
  this.pm=new THREE.MeshStandardMaterial({roughness:.4});const pg=new THREE.PlaneGeometry(.50,.125);const p1=new THREE.Mesh(pg,this.pm),p2=new THREE.Mesh(pg,this.pm);p1.position.set(0,t.r>.38?.60:.52,t.L/2+.012);p2.position.set(0,t.top>1.7?.62:.60,-t.L/2-.012);p2.rotation.y=Math.PI;this.body.add(p1,p2);
  this.wh=[];const wg=wheelGeo(t.r);for(const[z,s]of[[t.wb,1],[t.wb,-1],[-t.wb,1],[-t.wb,-1]]){const h=new THREE.Group,w=new THREE.Mesh(wg,mats.gen);w.castShadow=true;h.position.set(s*(t.W-.125),t.r,z);h.rotation.y=s<0?Math.PI:0;h.add(w);this.root.add(h);this.wh.push({h,w,s,f:z>0})}
  if(t.police){this.bar=[];for(const s of[-1,1]){const mm=new THREE.MeshStandardMaterial({color:s<0?0x300404:0x040a30,emissive:s<0?0xff1a10:0x1440ff,emissiveIntensity:0,roughness:.2});const q=new THREE.Mesh(new THREE.BoxGeometry(.52,.10,.2),mm);q.position.set(s*.31,t.top+.09,-.30);this.body.add(q);this.bar.push(mm)}}
  this.spin=0;this.pitch=0;this.roll=0;this.pv=0;this.setLook(color,plate);scene.add(this.root)}
 setLook(color,plate){if(color!==this.color){this.color=color;this.u.uP.value.set(PAINT[color]??0xffffff)}if(plate!==this.plate){this.plate=plate;this.pm.map=plateTex(plate);this.pm.needsUpdate=true}}
 update(c,dt,time){const bt=c.hp<=0;if(bt!==this.burnt){this.burnt=bt;if(bt)this.u.uP.value.set(0x0b0a09);else this.u.uP.value.set(PAINT[this.color]??0xffffff);this.u.uDirt.value=bt?.6:.15}const R=this.root;R.position.set(c.x,c.y||0,c.z);R.rotation.y=c.yaw;const v=c.v||0;const ac=clamp((v-this.pv)/Math.max(dt,.001),-14,14);this.pv=v;this.pitch=damp(this.pitch,-ac*.0032,6,dt);this.roll=damp(this.roll,clamp((c.steer||0)*v*.005,-.055,.055),5,dt);this.body.rotation.x=this.pitch;this.body.rotation.z=this.roll;this.body.position.y=Math.sin(time*31+c.id)*.0012*(c.on?1:0)-(c.hp<35?.01:0);
  this.spin+=v/this.t.r*dt;for(const w of this.wh){w.w.rotation.x=this.spin*w.s;if(w.f)w.h.rotation.y=(w.s<0?Math.PI:0)+(c.steer||0)*.55}
  const l=this.u.uLt.value;l.x=c.on?.25+.75*U.uNight.value:0;l.y=c.on?.3+.7*U.uNight.value:0;l.z=c.brake?1:0;l.w=0;
  if(this.bar){const s=c.siren;for(let i=0;i<2;i++)this.bar[i].emissiveIntensity=s&&(Math.floor(time*7+i)%2?Math.floor(time*28)%2:0)?14:.2}}
 dispose(){this.root.removeFromParent();this.mat.dispose();this.pm.dispose()}}
// ---- physics: bicycle model with separate forward and sideways speed ----
export function drive(c,inp,dt,cars){const t=TYPES[c.type];c.v??=0;c.lat??=0;c.steer??=0;const hp=c.hp??100;const pow=hp<=0?0:hp<30?.55:1;
  const sp=Math.abs(c.v);const maxS=lerp(1,.20,clamp(sp/34,0,1));c.steer=damp(c.steer,inp.steer*maxS,inp.steer?7:9,dt);
  let a=0;c.brake=false;if(inp.gas>0){a+=c.v<-.5?t.acc*2:inp.gas*t.acc*pow*Math.max(0,1-Math.pow(sp/t.vmax,1.7));c.brake=c.v<-.5}if(inp.gas<0){if(c.v>.6){a-=17;c.brake=true}else a-=t.acc*.55*Math.max(0,1-sp/11)}
  a-=c.v*.045+Math.sign(c.v)*Math.min(sp/dt,.5+(inp.gas?0:1.6));if(inp.hand){a-=Math.sign(c.v)*Math.min(sp/dt,7);c.brake=true}
  c.v+=a*dt;const grip=inp.hand?1.6:lerp(10,5.5,clamp(sp/45,0,1));const wb=t.wb*2;let yawR=c.v*Math.tan(c.steer*.60)/wb;const lim=(inp.hand?15:11.5)/Math.max(sp,4);yawR=clamp(yawR,-lim,lim);if(inp.hand)yawR*=1.25;c.yr=damp(c.yr||0,yawR,9,dt);
  c.yaw+=c.yr*dt;c.lat+=-c.yr*c.v*dt*(inp.hand?.62:.30);c.lat*=Math.exp(-grip*dt);c.slip=Math.abs(c.lat);
  const s=Math.sin(c.yaw),k=Math.cos(c.yaw);c.x+=(s*c.v+k*c.lat)*dt;c.z+=(k*c.v-s*c.lat)*dt;c.imp=0;
  // bumpers against walls
  for(const o of[t.L*.33,0,-t.L*.33]){const p={x:c.x+s*o,z:c.z+k*o,nx:0,nz:0};const x0=p.x,z0=p.z;if(collide(p,t.W+.06,.35,1.4)){const dx=p.x-x0,dz=p.z-z0;c.x+=dx;c.z+=dz;const vx=s*c.v+k*c.lat,vz=k*c.v-s*c.lat,vn=vx*p.nx+vz*p.nz;if(vn<0){const nvx=vx-p.nx*vn*1.25,nvz=vz-p.nz*vn*1.25;c.v=(nvx*s+nvz*k)*.96;c.lat=(nvx*k-nvz*s)*.9;c.imp=Math.max(c.imp,-vn);const cr=k*o*p.nx-s*o*p.nz;c.yaw+=clamp(cr*vn*-.012,-.05,.05)}}}
  if(cars)for(const q of cars){if(q===c||Math.abs(q.x-c.x)>6||Math.abs(q.z-c.z)>6||q.gone)continue;const T=TYPES[q.type],qs=Math.sin(q.yaw),qk=Math.cos(q.yaw);for(const o of[t.L*.31,-t.L*.31])for(const e of[T.L*.31,0,-T.L*.31]){const ax=c.x+s*o,az=c.z+k*o,bx=q.x+qs*e,bz=q.z+qk*e;let dx=ax-bx,dz=az-bz,d=Math.hypot(dx,dz),m=t.W+T.W+.05;if(d<m&&d>.001){dx/=d;dz/=d;const pen=m-d;c.x+=dx*pen*.7;c.z+=dz*pen*.7;q.px=(q.px||0)-dx*pen*.5;q.pz=(q.pz||0)-dz*pen*.5;const vx=s*c.v+k*c.lat,vz=k*c.v-s*c.lat,vn=vx*dx+vz*dz;if(vn<0){c.v-=(dx*s+dz*k)*vn*.75;c.lat-=(dx*k-dz*s)*vn*.75;c.imp=Math.max(c.imp,-vn*.8);q.hit=Math.max(q.hit||0,-vn);q.kx=(q.kx||0)+dx*vn*.35;q.kz=(q.kz||0)+dz*vn*.35;q.hitBy=c.id}}}}
  const gy=Math.max(groundY(c.x+s*t.wb,c.z+k*t.wb),groundY(c.x-s*t.wb,c.z-k*t.wb));c.y=damp(c.y||0,gy,14,dt);if(c.imp>12)c.hp=Math.max(hp>25?25:0,hp-(c.imp-12)*.35)}
export const seatPos=(t,i)=>{const f=(t.cab[0]+t.cab[1])/2;const z1=(t.cab[1]+t.cab[2])/2+.22,z2=z1-.86;const y=t.belt-.86+(t.top>1.7?.02:t.id===2?-.06:0);return[[.38,y,z1],[-.38,y,z1],[.38,y,z2],[-.38,y,z2],[0,y,z2]][i]||[0,y,z2]};
