// شخصيات اللاعب: 6 أولاد و6 بنات. fit اللبس: 0 قديم، 1 نظيف، 2 رسمي، 3 فاخر
const C=(n,f,skin,hair,hs,o,p)=>({n,f,skin,hair,hs,o,p});
export const CHARS=[
 C('سلمان',0,0xc98f66,0x17120f,'short',[0x8b8069,0x2f6a78],[0x5a5140,0x2c313c]),
 C('نورة',1,0xd9a57e,0x241510,'long',[0x8c6f7a,0xb5486a],[0x4b4650,0x2d3040]),
 C('ريان',0,0xb57a50,0x120d0a,'curly',[0x7d6a4e,0xd08a2e],[0x4a4a44,0x23364a]),
 C('لمى',1,0xc98f66,0x17120f,'pony',[0x77806a,0x2f8a72],[0x565046,0x33333b]),
 C('فيصل',0,0xe0b48f,0x3a2416,'cap',[0x6f7680,0xa83a32],[0x55524c,0x2a2c30]),
 C('جود',1,0xe0b48f,0x5a3420,'bun',[0x8a7d62,0x6a55a0],[0x4d463e,0x3a3f52]),
 C('تركي',0,0xd9a57e,0x17120f,'shem',[0xb9b09a,0xf1efe8],[0x5a5140,0x3b3b45]),
 C('حلا',1,0xb57a50,0x17120f,'hijab',[0x7b7265,0x3f7fa0],[0x4a463f,0x2f3440]),
 C('بدر',0,0x8d5b3a,0x0f0b09,'short',[0x6b7357,0x4b8a3f],[0x4d473c,0x22252b]),
 C('شهد',1,0x8d5b3a,0x0f0b09,'braid',[0x80644e,0xd9822b],[0x4c453c,0x2b2f3b]),
 C('زياد',0,0xc98f66,0x6a4526,'mess',[0x6a6f78,0x33479a],[0x57503f,0x2c2c30]),
 C('دانة',1,0xd9a57e,0x17120f,'abaya',[0x3a3a3e,0x17171b],[0x2a2a2e,0x17171b])];
export function charLook(i,fit){if(fit>3&&WEAR[fit])return charLookNew(i,fit);const c=CHARS[i]||CHARS[0],h=c.hs,o={skin:c.skin,hair:c.hair,beard:false,f:!!c.f,h:c.f?.95:1,suit:fit===3,old:0,dress:'shirt',c1:c.o[fit?1:0],c2:c.p[fit?1:0],hs:/hijab|abaya|shem/.test(h)?null:h,shem:null};
  if(c.f){if(h==='abaya')o.dress='abaya';if(h==='hijab')o.hij=c.o[1];if(fit===2)Object.assign(o,h==='abaya'?{dress:'abaya'}:{dress:'long',c1:[0x7a2f4a,0x1f5a50,0x3a2f6a,0x24506a,0x8a5a24,0x17171b][i>>1]});if(fit===3)Object.assign(o,{dress:h==='abaya'?'abaya':'shirt',c1:0x2a2338,c2:0x1d1a26})}
  else{if(h==='shem'){o.shem='red';if(fit)o.dress='thobe'}if(fit===2){o.dress='thobe';o.shem=['red','white','red','red','white','red'][i>>1];o.hs=null}if(fit===3)Object.assign(o,{dress:'shirt',c1:0x23262e,c2:0x1b1e25,shem:null,hs:h==='shem'?'short':h})}return o}
// الملابس: l المستوى (1 نظيف، 2 رسمي، 3 فاخر)، b شكلها على الولد، g على البنت. أول أربعة هي القديمة
const W=(n,p,l,b,g,ng)=>({n,p,l,b,g:g||b,ng:ng||n}),S0={dress:'shirt'},JN=0x34506e,BK=0x1b1c20,GD=0xd9a93a;
export const WEAR=[W('ملابس قديمة',0,0),W('ملابس نظيفة',120,1),W('ثوب رسمي',380,2,0,0,'فستان رسمي'),W('بدلة فاخرة',1600,3),
 W('بلوزة وجينز',90,1,{c1:0xf1f0ea,c2:JN,shoe:0xf0f0ee},{c1:0xe7a7b4,c2:JN,shoe:0xf0f0ee}),
 W('قميص مخطط',130,1,{c1:0xf0ece0,c2:0x3b4252,bd:0x2c5f8a},{c1:0xf0ece0,c2:0x3b4252,bd:0xb0475f}),
 W('لبس كورة',140,1,{c1:0x1f7a4d,c2:0xf2f2ee,st:0xf2f2ee,sh:1,shoe:0xe8632c},{c1:0x1f7a4d,c2:0x17402b,st:0xf2f2ee,shoe:0xe8632c}),
 W('هودي',160,1,{c1:0x3c4a8a,c2:0x2b2d34,hd:1,shoe:0xf0f0ee},{c1:0x9a6fb0,c2:0x2b2d34,hd:1,shoe:0xf0f0ee}),
 W('بدلة رياضية',190,1,{c1:0x20242c,c2:0x20242c,st:0xe8632c,tr:0xe8632c,shoe:0xf0f0ee},{c1:0x24504e,c2:0x24504e,st:0xf2f2ee,tr:0xf2f2ee,shoe:0xf0f0ee}),
 W('لبس الكشتة',240,1,{c1:0xcdbf9c,c2:0x6b6a45,vt:0x5a5c38,shoe:0x6b4a2f},{c1:0xcdbf9c,c2:0x6b6a45,vt:0x7a5a38,shoe:0x6b4a2f}),
 W('جاكيت جينز',260,1,{c1:0xf1f0ea,c2:0x23262e,jk:0x44678c,shoe:0xf0f0ee},{c1:0xf0d9a8,c2:0x23262e,jk:0x5b80a6,shoe:0xf0f0ee}),
 W('قميص وكرفتة',340,2,{c1:0xf4f4f0,c2:0x23262e,tie:0x23406e},{c1:0xf4f4f0,c2:0x23262e,sc:0x7b2f4a},'قميص رسمي'),
 W('ثوب شتوي',420,2,{dress:'thobe',tc:0x6a4a34,shem:'red'},{dress:'long',c1:0x6a4a34,sc:0xd9c39a},'فستان شتوي'),
 W('ثوب رمادي',450,2,{dress:'thobe',tc:0x7d838b,shem:'white'},{dress:'abaya',ac:0x2b3f5e},'عباية كحلية'),
 W('ثوب وصديري',620,2,{dress:'thobe',vt:0x2a2c33,shem:'red'},{dress:'long',c1:0x8a1f3a,blt:GD},'فستان سهرة'),
 W('بليزر',780,2,{c1:0xf4f4f0,c2:0xb9a98a,jk:0x26385e},{c1:0xf4f4f0,c2:0x2b2d34,jk:0xc9825a}),
 W('جاكيت جلد',900,2,{c1:0xb8b8b4,c2:0x23262e,jk:BK},{c1:0xf1f0ea,c2:0x23262e,jk:0x5a2a22}),
 W('كوت طويل',1100,2,{c1:0x2b2d34,c2:0x23262e,ct:0x8a6a45,sc:0xa33a32},{c1:0xf1f0ea,c2:0x23262e,ct:0xb79a78,sc:0x4a5a7a}),
 W('بدلة كحلية',1900,3,{c1:0x1f2f52,c2:0x1b2847,suit:1},{c1:0x1f2f52,c2:0x1b2847,suit:1}),
 W('بدلة بيضاء',2600,3,{c1:0xe9e7e0,c2:0xe2dfd6,suit:1,tie:0x1b1c20,shoe:0x7a5433},{c1:0xe9e7e0,c2:0xe2dfd6,suit:1,tie:GD}),
 W('بدلة مخمل',3800,3,{c1:0x5a1626,c2:0x17181c,suit:1,tie:0x17181c},{c1:0x5a1626,c2:0x17181c,suit:1,tie:GD}),
 W('زي طيّار',4500,3,{c1:0xf4f4f0,c2:0x1b2438,tie:0x1b2438,ep:1,pc:1},{c1:0xf4f4f0,c2:0x1b2438,tie:0x1b2438,ep:1}),
 W('بشت ملكي',6500,3,{dress:'thobe',bs:0x17140f,shem:'white'},{dress:'abaya',bs:0x17171b},'عباية مطرّزة بالذهب'),
 W('بدلة رائد فضاء',25000,3,{c1:0xeceae4,c2:0xeceae4,sp:1,shoe:0xd9d6cc}),
 W('بدلة ذهبية',100000,3,{c1:0xd9a93a,c2:0xb98a24,suit:1,tie:0x17181c,shoe:0x17181c})];
export const wn=(i,f)=>f?WEAR[i].ng:WEAR[i].n;
function charLookNew(i,w){const c=CHARS[i]||CHARS[0],q=WEAR[w],o=charLook(i,1),d={...S0,...(c.f?q.g:q.b)};Object.assign(o,{shem:null,suit:0,hs:o.hs||(c.f?null:'short')},d);if(d.shem)o.hs=null;
  // اللي تلبس عباية تبقى عبايتها فوق اللبس، والحجاب ما يتغيّر
  if(c.f&&c.hs==='abaya'){o.hij=0x17171b;if(d.dress==='shirt'&&!d.sp){o.ct=d.ct||0x17171b}else if(d.dress==='long')Object.assign(o,{dress:'abaya'})}
  return o}
export function portraits(T,Human,L=CHARS.map((_,i)=>[i,1])){const c=document.createElement('canvas');c.width=150;c.height=230;const r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(150,230,false);r.toneMapping=T.ACESFilmicToneMapping;const s=new T.Scene(),k=new T.PerspectiveCamera(24,150/230,.1,20);k.position.set(.55,1.25,4.5);k.lookAt(0,.93,0);const l=new T.DirectionalLight(0xfff0dc,3);l.position.set(2,3,4);s.add(l,new T.HemisphereLight(0xcfe0f0,0xa08a6a,1.7));const out=L.map(([i,w])=>{const h=new Human(charLook(i,w));h.anim(.3,0,'');h.g.rotation.y=.12;s.add(h.g);r.render(s,k);s.remove(h.g);return c.toDataURL('image/png')});r.dispose();r.forceContextLoss();return out}
