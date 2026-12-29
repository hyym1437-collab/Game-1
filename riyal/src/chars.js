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
export function charLook(i,fit){const c=CHARS[i]||CHARS[0],h=c.hs,o={skin:c.skin,hair:c.hair,beard:false,f:!!c.f,h:c.f?.95:1,suit:fit===3,old:0,dress:'shirt',c1:c.o[fit?1:0],c2:c.p[fit?1:0],hs:/hijab|abaya|shem/.test(h)?null:h,shem:null};
  if(c.f){if(h==='abaya')o.dress='abaya';if(h==='hijab')o.hij=c.o[1];if(fit===2)Object.assign(o,h==='abaya'?{dress:'abaya'}:{dress:'long',c1:[0x7a2f4a,0x1f5a50,0x3a2f6a,0x24506a,0x8a5a24,0x17171b][i>>1]});if(fit===3)Object.assign(o,{dress:h==='abaya'?'abaya':'shirt',c1:0x2a2338,c2:0x1d1a26})}
  else{if(h==='shem'){o.shem='red';if(fit)o.dress='thobe'}if(fit===2){o.dress='thobe';o.shem=['red','white','red','red','white','red'][i>>1];o.hs=null}if(fit===3)Object.assign(o,{dress:'shirt',c1:0x23262e,c2:0x1b1e25,shem:null,hs:h==='shem'?'short':h})}return o}
export function portraits(T,Human){const c=document.createElement('canvas');c.width=150;c.height=230;const r=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(150,230,false);r.toneMapping=T.ACESFilmicToneMapping;const s=new T.Scene(),k=new T.PerspectiveCamera(24,150/230,.1,20);k.position.set(.55,1.25,4.5);k.lookAt(0,.93,0);const l=new T.DirectionalLight(0xfff0dc,3);l.position.set(2,3,4);s.add(l,new T.HemisphereLight(0xcfe0f0,0xa08a6a,1.7));const out=CHARS.map((_,i)=>{const h=new Human(charLook(i,1));h.anim(.3,0,'');h.g.rotation.y=.12;s.add(h.g);r.render(s,k);s.remove(h.g);return c.toDataURL('image/png')});r.dispose();r.forceContextLoss();return out}
