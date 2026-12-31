// المدينة: المخطط، المباني، البيوت، الأماكن. نفس المدينة عند كل اللاعبين
import{PLACES,FILL,HT,BUS}from'./data.js';
export const P=60,NX=8,NZ=7,WX=P*NX,WZ=P*NZ,ROAD=7,HB=P/2-ROAD;
export const hash=s=>{s=String(s);let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
export const rng=s=>{let a=hash(s);return()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const MAP=['L V harbor corn hotel L V V','V V C mosque mall C A V','A school C O O C hospital A','A A O K uni C safe A','S market C A C gas A V','S S S K C site A V','S S C S A S V V'].map(r=>r.split(' '));
export const AREA=(x,z)=>{const j=Math.floor(z/P),i=Math.floor(x/P);return z<P?'الواجهة البحرية':j>=4&&i<4?'الحارة القديمة':i>=6&&(j<2||j>=4)?'حي الفلل':j>=1&&j<=3&&i>=2&&i<=5?'وسط المدينة':'حي الشقق'};
export function makeCity(){
  const r=rng('riyal-city-1'),lots=[],col=[],homes=[],trees=[],lamps=[],bench=[],parks=[],place={},decks=[];
  const office=['bank','tech','engco','law','tv','air','games','mark','logi','real','solar','sanad'],shops=['baqala2','clothes','cafe2','pharm','library','gym','cafe','muni','salon','clothes2','bukh','flower','furn','tailor','courier','dent','pharm2','vet','taxi','gold','cars','furn2','space','baqala3','shaw','baqala','bakery',0,'salon2',0,0,'shaw2','phone',0,'bukh2',0,'workshop','wash','baqala4',0,'bakery2',0,'cafe3','baqala5',0,'shaw3',0,0];
  let si=0,oi=0,fi=0;const OF=['برج النخبة','برج الأعمال','مركز الأفق','مجموعة سند','برج الياسمين','بيت الاستشارات'];
  const add=(x,z,w,d,fl,face,kind,o={})=>{const s=face==='s'?1:-1,L={id:lots.length,x,z,w,d,fl,h:fl*3.3+(kind==='office'||kind==='shop'?1:.4),face,s,kind,dx:x,dz:z+s*d/2,seed:r(),...o};L.px=L.dx+(kind==='home'?1.9:2.1);L.pz=L.dz+s*1.7;lots.push(L);col.push([x-w/2,z-d/2,x+w/2,z+d/2,L.h]);
    if(L.yard){const Y=z+s*(d/2+3.6),X=w/2+2.6,B=z-s*d/2;L.walls=[[x-X,Y,x-1.7,Y],[x+1.7,Y,x+X,Y],[x-X,B,x-X,Y],[x+X,B,x+X,Y]];for(const[a,b,e,f]of L.walls)col.push([Math.min(a,e)-.14,Math.min(b,f)-.14,Math.max(a,e)+.14,Math.max(b,f)+.14,2.1])}
    if(L.place){place[L.place]=L}return L};
  const home=(L,t)=>{const id='h'+homes.length,v=.88+r()*.26;L.home=id;homes.push({id,t,lot:L,num:homes.length+1,rent:Math.round(HT[t].rent*v/50)*50,q:v})};
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=MAP[j][i],cx=i*P+P/2,cz=j*P+P/2;
    const corners=[[-1,-1],[1,-1],[-1,1],[1,1]];
    for(const[a,b]of corners)lamps.push({x:cx+a*21.7,z:cz+b*12,r:a>0?0:Math.PI});
    if(k==='S')for(const s of[-1,1])for(let n=0;n<4;n++)home(add(cx+(n-1.5)*10.6,cz+s*11,9.4,13+r()*2,1+(r()<.35?1:0),s>0?'s':'n','home',{sty:0}),'shabi');
    else if(k==='A')for(const[a,b]of corners)home(add(cx+a*10.4,cz+b*10.6,18,16.5,4+(r()*3|0),b>0?'s':'n','home',{sty:1}),r()<.5?'apt1':'apt2');
    else if(k==='V')for(const[a,b]of corners){const L=add(cx+a*10.8,cz+b*9.4,14,12.5,2,b>0?'s':'n','home',{sty:2,yard:1});home(L,r()<.42?'floor':'villa')}
    else if(k==='L')for(const a of[-1,1])home(add(cx+a*10.8,cz+2,17,20,3,'s','home',{sty:2,yard:1,lux:1}),'palace');
    else if(k==='C')for(const s of[1,-1])for(let n=0;n<3;n++){const p=shops[si++]||0;const base=p?p.replace(/\d$/,''):0;const key=p&&(PLACES[p]?p:base in PLACES?p:0);const L=add(cx+(n-1)*14.3,cz+s*9.6,13.6,16,2+(r()*2|0),s>0?'s':'n','shop',{place:key||undefined,pk:key?(PLACES[p]?p:base):0,sign:key?(PLACES[p]||PLACES[base]).n+(PLACES[p]?'':' ٢'.replace('٢',({2:'فرع 2',3:'فرع 3',4:'فرع 4',5:'فرع 5'})[p.slice(-1)])):FILL[fi++%FILL.length]});}
    else if(k==='O')for(const[a,b]of corners){const p=office[oi];const L=add(cx+a*10.6,cz+b*10.6,17,16,7+(r()*10|0),b>0?'s':'n','office',{place:p,pk:p,sign:p?PLACES[p].n:OF[(oi-6)%OF.length]});oi++}
    else if(k==='safe'){add(cx-11,cz-2,19,24,3,'s','civic',{place:'station',pk:'station',sign:PLACES.station.n});add(cx+11,cz-2,19,24,2,'s','civic',{place:'firest',pk:'firest',sign:PLACES.firest.n})}
    else if(k==='K'||k==='corn'){parks.push({x:cx,z:cz,sea:k==='corn'});for(let n=0;n<16;n++){const a=n/16*6.283+r()*.2,d=13+r()*6;trees.push({x:cx+Math.cos(a)*d,z:cz+Math.sin(a)*d,k:r()<.6?1:0,s:.8+r()*.5})}for(const[a,b]of[[7,0],[-7,0],[0,7],[0,-7]])bench.push({x:cx+a,z:cz+b,r:a?a>0?-Math.PI/2:Math.PI/2:b>0?Math.PI:0});
      if(k==='K'&&j===3)add(cx-15,cz+15,8,7,1,'s','kiosk',{place:'parks',pk:'parks',sign:PLACES.parks.n});if(k==='K'&&j===5)add(cx+15,cz+14,8,7,1,'s','kiosk',{wash:1,sign:'دورات مياه'})}
    else if(k==='mosque'){add(cx,cz-2,28,24,2,'s','mosque')}
    else{const big={harbor:[26,16,1],hotel:[34,22,9],mall:[37,30,3],hospital:[38,26,5],school:[38,22,3],uni:[38,24,4],market:[38,28,1],gas:[18,12,1],site:[24,24,5]}[k];add(cx,cz-(k==='gas'?10:5),big[0],big[1],big[2],'s',k==='site'?'site':k==='gas'?'shop':k==='market'||k==='harbor'?'market':k==='hotel'?'office':'civic',{place:k,pk:k,sign:PLACES[k].n,big:1});if(k==='gas')decks.push({x:cx,z:cz+12})}
    // نخل على الأرصفة
    if(!['K','corn'].includes(k))for(const a of[-1,1])for(const b of[-1,0,1])if(r()<.55)trees.push({x:cx+a*21.6,z:cz+b*16+3,k:0,s:.85+r()*.35});
  }
  // المعروض: بعض البيوت فاضية. أول الحارة دايم فيها بيوت لصاحب بيت طيب
  for(const h of homes){const q=rng('own'+h.id);h.ll='l'+(q()*10|0);h.vac=q()<.5;h.sale=q()<.3}
  const old=homes.filter(h=>h.t==='shabi').sort((a,b)=>Math.hypot(a.lot.x-210,a.lot.z-330)-Math.hypot(b.lot.x-210,b.lot.z-330));old.slice(0,5).forEach((h,i)=>{h.vac=true;h.ll='l'+[0,3,1,5,0][i];h.rent=[850,900,800,950,900][i]});
  for(const h of homes)if(h.t!=='shabi'&&(h.ll==='l0'||h.ll==='l1'))h.ll='l'+(4+hash(h.id)%6);
  for(const t of trees)col.push([t.x-.3,t.z-.3,t.x+.3,t.z+.3,5]);for(const b of bench)col.push([b.x-.7,b.z-.7,b.x+.7,b.z+.7,.9]);
  const stops=BUS.stops.map(k=>{const l=place[k],x=l.x+(l.w/2+(l.big||l.kind==='civic'?-3:5.4))*(l.x%60>30?-1:1),z=l.dz+l.s*Math.min(3.2,21-Math.abs(l.dz-(Math.floor(l.z/60)*60+30)));return{k,x,z,s:l.s}});for(const b of stops)col.push([b.x-1.4,b.z-.65*(b.s>0?1:0)-.05,b.x+1.4,b.z+.65*(b.s<0?1:0)+.05,2.4]);
  const grid=new Map(),G=20;col.forEach(c=>{for(let a=Math.floor(c[0]/G);a<=Math.floor(c[2]/G);a++)for(let b=Math.floor(c[1]/G);b<=Math.floor(c[3]/G);b++){const k=a+','+b;grid.has(k)?grid.get(k).push(c):grid.set(k,[c])}});
  const near=(x,z)=>grid.get(Math.floor(x/G)+','+Math.floor(z/G))||[];
  return{stops,lots,homes,trees,lamps,bench,parks,place,col,decks,near,map:MAP,home:Object.fromEntries(homes.map(h=>[h.id,h]))}}
export function push(list,p,rad){for(let n=0;n<2;n++)for(const c of list){const nx=Math.max(c[0],Math.min(p.x,c[2])),nz=Math.max(c[1],Math.min(p.z,c[3]));let dx=p.x-nx,dz=p.z-nz,d=Math.hypot(dx,dz);if(d>=rad)continue;if(d>1e-5){p.x=nx+dx/d*rad;p.z=nz+dz/d*rad}else{const l=p.x-c[0],R=c[2]-p.x,t=p.z-c[1],b=c[3]-p.z,m=Math.min(l,R,t,b);if(m===l)p.x=c[0]-rad;else if(m===R)p.x=c[2]+rad;else if(m===t)p.z=c[1]-rad;else p.z=c[3]+rad}}return p}
export const addr=(c,h)=>`${HT[h.t].n} ${h.num}، ${AREA(h.lot.x,h.lot.z)}`;
