// الأكواد: عشر لوحات مخبّاة في المدينة. كل كود مرة وحدة لكل حساب، وأقصى واحد 10,000 ريال
import*as T from'three';import{CERT}from'./data.js';
export const GIFTS=[
  ['KHUDAR1',1000,'market','back','ورا مكان تشتري منه الخضار'],
  ['QALAM2',2000,'school','back','ورا مكان فيه طلاب وطابور صباح'],
  ['SAMAK3',3000,'harbor','back','بين البحر ومكان الصيادين'],
  ['BANZIN4',4000,'gas','back','ورا مكان تعبّي منه السيارة'],
  ['KITAB5',5000,'uni','back','ورا المكان اللي تاخذ منه الشهادات'],
  ['DAWA6',6000,'hospital','back','ورا مكان الدكاترة'],
  ['NAJDA7',7000,'station','back','ورا مكان ما يحبه الحرامي'],
  ['SOOQ8',8000,'mall','back','ورا أكبر مكان للتسوق'],
  ['MOJ9',9000,'hotel','back','بين البحر ومكان ينامون فيه السياح'],
  ['RIYAL10',10000,'games','R','في ممر ضيق بين الأبراج، جنب ناس يسوون ألعاب']];
export const spots=city=>GIFTS.map(([,,k,s],i)=>{const l=city.place[k],n=s==='back'?[0,-l.s]:[s==='R'?1:-1,0];return{i,x:n[0]?l.x+n[0]*(l.w/2+1):l.x+l.w*.3,z:n[0]?l.z:l.z+n[1]*(l.d/2+1.1),nx:n[0],nz:n[1]}});
export const norm=v=>String(v||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).toUpperCase().replace(/[^A-Z0-9]/g,'');
export function boards(scene,list){const c=document.createElement('canvas');c.width=1024;c.height=1280;const g=c.getContext('2d');GIFTS.forEach(([code],i)=>{const x=i%2*512,y=(i>>1)*256;g.fillStyle='#f2d98b';g.fillRect(x,y,512,256);g.strokeStyle='#14302b';g.lineWidth=12;g.strokeRect(x+16,y+16,480,224);g.fillStyle='#14302b';g.textAlign='center';g.direction='rtl';g.font='700 50px "IBM Plex Sans Arabic",sans-serif';g.fillText('كود هدية',x+256,y+92);g.direction='ltr';g.font='700 82px "IBM Plex Sans Arabic",sans-serif';g.fillText(code,x+256,y+194)});
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;const pm=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.28,roughness:.8}),wm=new T.MeshStandardMaterial({color:0x6b4a2c,roughness:.9}),pg=[];
  for(const s of list){const o=new T.Group(),p=new T.PlaneGeometry(1.2,.6),u=p.attributes.uv;for(let q=0;q<4;q++)u.setXY(q,(s.i%2+u.getX(q))/2,1-((s.i>>1)+1-u.getY(q))/5);const m=new T.Mesh(p,pm);m.position.set(0,1.4,.05);const b=new T.Mesh(new T.BoxGeometry(1.3,.7,.07),wm);b.position.y=1.4;for(const x of[-.5,.5]){const l=new T.Mesh(new T.BoxGeometry(.08,1.75,.08),wm);l.position.set(x,.875,-.06);l.castShadow=true;o.add(l)}b.castShadow=true;o.add(m,b);o.position.set(s.x,.12,s.z);o.rotation.y=Math.atan2(s.nx,s.nz);scene.add(o)}}
const BOX2=["K8TvAgWe2E5dEvCFZk6+2w==","Wep2e5r6wAmL2Uwa","9X7CjUQOReBYNAuN7g5IkifWmjv9Ubaa3HkJCfWQhhgbhdvRLYhYnxQ1hcvdFmxlJklppY2SYiM1WOdVvigADuePDDUUOKsK+ZwZcC/OxnpMa//lf4EKzUxTLUoLD9JLVz8i"];
const BOX=["gVSbM88NZPcp1WKKlcByew==","j0bZOJnkRca1sgDr","w49spfd7vEXLPD40QKIg0jyjTRgpgi/OacJuc3FRUqNBOAeF2bkfOyG4z3ismx7jEzQi0Vq0pYSPeTnx4lyJ8v1XZGKz8tf9H6iKCbCXq6u/SqbJw4L2I+/TA9aFJ6SKAAo="],un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function open(v,B){try{const[s,i,d]=B.map(un),k=await crypto.subtle.importKey('raw',new TextEncoder().encode(v),'PBKDF2',false,['deriveKey']),y=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:s,iterations:250000},k,{name:'AES-GCM',length:256},false,['decrypt']);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:i},y,d)))}catch{return null}}
// ينقل اليوم بدون ما يضيع شي: المواعيد (الإيجار، الدوام، المقاطع) تنتقل معه بنفس المدة الباقية
export function jump(L,day){const S=L.S,k=day-L.day;if(k<=0)return;const mv=(o,...f)=>{for(const x of f)if(o?.[x])o[x]+=k};S.t+=k*1440;for(const H of Object.values(S.homes))mv(H,'due','since','fx');for(const o of[S.off,S.cool])for(const x in o)o[x]+=k;for(const j of S.jobs)mv(j,'from','last','lea');mv(S.ref,'d');mv(S,'hair','lastC','lesD');for(const p of S.pend)p.d+=k;for(const c of Object.values(S.cos))mv(c,'since','v');for(const v of S.vids){v.d+=k;v.t+=k*1440}for(const c of Object.values(S.chats)){mv(c,'back','st');c.t+=k*1440}}
let wk=0;
// يرجّع [نجح، الرسالة]
export async function redeem(L,raw){if(wk)return[0,'لحظة، نتأكد من الكود'];const v=norm(raw),S=L.S,i=GIFTS.findIndex(g=>g[0]===v);if(!v)return[0,'اكتب الكود أول'];
  if(i>=0){if(S.codes[i])return[0,'استخدمت هذا الكود قبل'];S.codes[i]=1;L.earn(GIFTS[i][1],'كود هدية');return[1,`وصلك ${GIFTS[i][1].toLocaleString('en')} ريال`]}
  if(v.length===12){wk=1;const g=await open(v,BOX);wk=0;if(g){const ls=g.l.filter(k=>!S.cert[k]),lic=()=>{for(const k of ls){S.cert[k]=1;if(S.study)delete S.study[k]}return ls.map(k=>CERT[k].n).join(' و')};if(S.codes.x){const mv=S.codes.x===1&&L.day<g.d;if(!mv&&!ls.length)return[0,'استخدمت هذا الكود قبل'];S.codes.x=2;if(mv)jump(L,g.d);const t=lic();return[1,[mv?`يومك صار ${L.day}`:'',t?`وصلك: ${t}`:''].filter(Boolean).join('، و')]}if(g.c.some(k=>!S.cos[k]&&L.coTaken(k)))return[0,'وحدة من الشركات عند صاحبك في الغرفة. اطلع من الغرفة واستخدم الكود'];S.codes.x=2;jump(L,g.d);L.earn(g.m,'كود هدية');for(const k of g.c)if(!S.cos[k])L.newCo(k);return[1,`وصلك ${g.m.toLocaleString('en')} ريال و${g.c.length} شركات${ls.length?` و${lic()}`:''}، ويومك ${L.day}`]}}
  if(v.length===6){wk=1;const g=await open(v,BOX2);wk=0;if(g){if(S.codes.y)return[0,'استخدمت هذا الكود قبل'];const hs=[];for(const[t,c]of Object.entries(g.h)){const a=L.c.homes.filter(h=>h.t===t&&!S.homes[h.id]&&!L.claims?.[h.id]).sort((a,b)=>b.vac-a.vac).slice(0,c);if(a.length<c)return[0,L.claims&&Object.keys(L.claims).length?'بعض البيوت عند أصحابك في الغرفة. اطلع من الغرفة واستخدم الكود':'عندك بيوت كثيرة وما بقى عدد يكفي. بع كم بيت واستخدم الكود'];hs.push(...a)}S.codes.y=1;for(const h of hs)L.take(h,'own');S.fit=Math.max(S.fit,g.f);L.earn(g.m,'كود هدية');const n=g.l.filter(k=>!S.cert[k]);for(const k of n){S.cert[k]=1;if(S.study)delete S.study[k]}return[1,`وصلك ${g.m.toLocaleString('en')} ريال و${hs.length} بيت ولبس رسمي${n.map(k=>' و'+CERT[k].n).join('')}`]}}
  return[0,'الكود غلط. تأكد من الحروف والأرقام']}
