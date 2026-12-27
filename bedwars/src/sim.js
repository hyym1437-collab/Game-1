// قوانين اللعبة: بدون أي رسم، عشان نقدر نجرب مباريات كاملة بسرعة
import{World,B,G,H,HARD,rng}from'./world.js';
import{Brain}from'./bot.js';
import{answer}from'./chat.js';
export const TEAMS=[{n:'الأحمر',c:0xe5484d},{n:'الأزرق',c:0x3b82f6},{n:'الأخضر',c:0x35b36b},{n:'الأصفر',c:0xf2b61f}];
export const SWORDS=[{n:'سيف خشب',d:4},{n:'سيف حجر',d:5.2},{n:'سيف حديد',d:6.6},{n:'سيف ألماس',d:8.4}];
export const ARMOR=[{n:'ثوب الفريق',r:.05},{n:'لبس جلد',r:.2},{n:'لبس حديد',r:.34},{n:'لبس ألماس',r:.48}];
export const PICKS=[{n:'اليد',s:1},{n:'معول خشب',s:1.8},{n:'معول حديد',s:3.2},{n:'معول ألماس',s:6}];
// العملات: s حديد، g ذهب، d ألماس (الأشياء القوية)، e زمرد (تطوير نفسك)
export const CURS='sgde';
export const SHOP=[
 {id:'wool',cat:'بلوكات',n:'صوف',q:16,cur:'s',p:4,d:'سريع ورخيص، للجسور'},
 {id:'wood',cat:'بلوكات',n:'خشب',q:12,cur:'s',p:12,d:'أقوى من الصوف'},
 {id:'stone',cat:'بلوكات',n:'حجر',q:12,cur:'s',p:24,d:'يحمي السرير'},
 {id:'obs',cat:'بلوكات',n:'صخر أسود',q:4,cur:'d',p:3,d:'أقوى بلوك في اللعبة'},
 {id:'sw1',cat:'أسلحة',n:'سيف حجر',cur:'s',p:10,lv:['sword',1],d:'ضرر 5.2'},
 {id:'sw2',cat:'أسلحة',n:'سيف حديد',cur:'s',p:35,lv:['sword',2],d:'ضرر 6.6'},
 {id:'sw3',cat:'أسلحة',n:'سيف ألماس',cur:'d',p:4,lv:['sword',3],d:'ضرر 8.4، أقوى سيف'},
 {id:'bow',cat:'أسلحة',n:'قوس',cur:'g',p:8,own:'bow',d:'اضغط مطوّل ثم اترك'},
 {id:'arrow',cat:'أسلحة',n:'سهام',q:8,cur:'g',p:2,d:'ذخيرة القوس'},
 {id:'ar1',cat:'ملابس',n:'لبس جلد',cur:'s',p:20,lv:['armor',1],d:'يصد 20٪ من الضرر'},
 {id:'ar2',cat:'ملابس',n:'لبس حديد',cur:'s',p:45,lv:['armor',2],d:'يصد 34٪ من الضرر'},
 {id:'ar3',cat:'ملابس',n:'لبس ألماس',cur:'d',p:6,lv:['armor',3],d:'يصد 48٪، أقوى لبس'},
 {id:'pk1',cat:'أدوات',n:'معول خشب',cur:'s',p:10,lv:['pick',1],d:'تكسير أسرع'},
 {id:'pk2',cat:'أدوات',n:'معول حديد',cur:'s',p:30,lv:['pick',2],d:'تكسير سريع'},
 {id:'pk3',cat:'أدوات',n:'معول ألماس',cur:'d',p:3,lv:['pick',3],d:'أسرع تكسير'},
 {id:'apple',cat:'أدوات',n:'تفاحة ذهبية',q:1,cur:'g',p:3,d:'ترجع لك 8 صحة'},
 {id:'fire',cat:'أدوات',n:'كرة نار',q:1,cur:'g',p:4,d:'تنفجر وتدفع الأعداء'},
 {id:'tnt',cat:'أدوات',n:'متفجرات',q:1,cur:'g',p:4,d:'تفتح دفاع السرير'},
 {id:'meHp',cat:'طوّر نفسك',n:'صحة أكثر',cur:'e',me:'hp',ps:[1,2,4],d:'+4 صحة كل مستوى'},
 {id:'meSpd',cat:'طوّر نفسك',n:'سرعة',cur:'e',me:'spd',ps:[1,2,4],d:'أسرع 7٪ كل مستوى'},
 {id:'meDmg',cat:'طوّر نفسك',n:'قوة الضربة',cur:'e',me:'dmg',ps:[2,3,5],d:'ضرر +12٪ كل مستوى'},
 {id:'meJmp',cat:'طوّر نفسك',n:'قفزة أعلى',cur:'e',me:'jmp',ps:[2,4],d:'تقفز أعلى كل مستوى'},
 {id:'upSharp',cat:'تطوير الفريق',n:'سيوف حادة',cur:'d',up:'sharp',ps:[4],d:'ضرر +20٪ لكل الفريق'},
 {id:'upProt',cat:'تطوير الفريق',n:'حماية',cur:'d',up:'prot',ps:[3,6],d:'كل الفريق يتحمل أكثر'},
 {id:'upForge',cat:'تطوير الفريق',n:'جهاز أسرع',cur:'d',up:'forge',ps:[2,5],d:'فلوس +50٪ كل مستوى'},
];
export const maxHp=e=>20+4*e.pu.hp;
export const ITEM=Object.fromEntries(SHOP.map(i=>[i.id,i]));
const NAMES=['سعد','ماجد','فهد','نواف','تركي','بدر','راكان','سلطان','عبدالله','خالد','يزيد','مشاري','فيصل','ريان','زياد','وليد'];
export class Game{
  constructor(o={}){
    this.o=o;this.r=rng(o.seed||(Math.random()*1e9|0));this.w=new World();this.t=0;this.ev=[];this.over=null;this.arrows=[];this.tnts=[];this.pathT=0;this.crack=new Map();
    this.skill=[.55,.8,1][o.diff??1];
    this.teams=TEAMS.map((t,i)=>({...t,i,bed:true,out:false,up:{sharp:0,prot:0,forge:0},base:this.w.bases[i],alarm:-99}));
    this.gens=[];
    this.w.bases.forEach((b,i)=>{this.gens.push({kind:'s',x:b.gen.x,z:b.gen.z,every:.8,cap:48,n:0,t:0,team:i});this.gens.push({kind:'g',x:b.gen.x,z:b.gen.z,every:4,cap:12,n:0,t:0,team:i});this.gens.push({kind:'d',x:b.gen.x,z:b.gen.z,every:40,cap:4,n:0,t:0,team:i})});
    this.w.dia.forEach(d=>this.gens.push({kind:'d',x:d.x,z:d.z,every:22,cap:4,n:1,t:0,team:-1}));
    this.w.mid.forEach(d=>this.gens.push({kind:'e',x:d.x,z:d.z,every:15,cap:6,n:1,t:0,team:-1}));
    // اللاعبين: ناس حقيقيين أولًا، والبوتات تكمّل الناقص فقط
    this.ents=[];const nm=this.nm=[...NAMES,...NAMES.slice(0,4).map(n=>n+' 2')];for(let i=15;i>0;i--){const j=this.r()*(i+1)|0;[nm[i],nm[j]]=[nm[j],nm[i]]}
    this.later=[];this.cool={};this.fill=o.fill!==false;this.pid=0;
    for(let t=0;t<4;t++)for(let i=0;i<4;i++)this.ents.push({id:this.ents.length,team:t,slot:i,name:nm[t*4+i],pid:null,remote:false,brain:null,x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,aim:null,hp:20,alive:false,out:false,resp:0,ground:false,fallY:0,ep:0,want:null,
        inv:{s:0,g:0,d:0,e:0,wool:0,wood:0,stone:0,obs:0,arrow:0,apple:0,fire:0,tnt:0},pu:{hp:0,spd:0,dmg:0,jmp:0},sword:0,armor:0,pick:0,bow:false,atkCd:0,hurt:0,last:null,lastT:-99,safeT:0,mine:null,swing:0,
        in:{mx:0,mz:0,jump:false,run:false,sneak:false},st:{k:0,d:0,beds:0},hold:'sword'});
    if(o.roster){o.roster.forEach(([n,p],i)=>{this.ents[i].name=n;this.ents[i].pid=p});return}
    for(const p of o.players||[]){const e=this.freeSlot(p.team);if(e){e.pid=p.pid;e.name=p.name;e.remote=!!p.remote}}
    for(const e of this.ents){if(e.pid==null&&!this.fill){e.out=true;continue}this.spawn(e);if(e.pid==null)e.brain=new Brain(this,e)}
    for(const T of this.teams)if(this.ents.every(e=>e.team!==T.i||e.out)){T.bed=false;T.out=true;T.base.bed.forEach(([x,z])=>this.w.set(x,G,z,0))}
  }
  // دردشة: الحدث يحمل رقم الفريق، ولا يوصل لغيره
  chat(e,msg,bot=false){this.emit('chat',{e,msg,team:e.team,bot})}
  say(e,x){x=String(x??'').replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,90);if(!x||this.t-(e.sayT??-9)<.6)return false;e.sayT=this.t;this.chat(e,x);answer(this,e,x);return true}
  // نداء من بوت لفريقه، بدون إزعاج
  call(e,key,x,gap=30){const k=e.team+key;if(this.t<(this.cool[k]||0)||!this.ents.some(o=>o.team===e.team&&o.pid!=null))return;this.cool[k]=this.t+gap;this.chat(e,x,true)}
  freeSlot(t){for(const q of[t,0,1,2,3]){if(!(q>=0&&q<4))continue;for(const i of[0,3,2,1]){const e=this.ents[q*4+i];if(e.pid==null)return e}}return null}
  // دخول متأخر: ياخذ مكان بوت
  enter(p){const ok=e=>e.pid==null&&!this.teams[e.team].out&&(this.teams[e.team].bed||e.alive);const e=[p.team,0,1,2,3].flatMap(t=>[0,3,2,1].map(i=>this.ents[t*4+i])).find(e=>e&&ok(e));if(!e)return null;
    e.pid=p.pid;e.name=p.name;e.remote=true;e.brain=null;e.out=false;Object.assign(e.in,{mx:0,mz:0,jump:false,run:false,sneak:false});this.spawn(e);return e}
  leave(pid){const e=this.ents.find(e=>e.pid===pid);if(!e)return null;e.pid=null;e.remote=false;e.aim=null;e.want=null;e.name=this.nm[e.id];
    if(this.fill)e.brain=new Brain(this,e);else{e.alive=false;e.out=true;if(this.ents.every(q=>q.team!==e.team||q.pid==null||q.out)&&this.teams[e.team].bed)this.breakBed(e.team,null);this.checkOut(e.team)}return e}
  emit(t,o={}){this.ev.push({t,...o})}
  spawn(e){const b=this.w.bases[e.team],[x,z]=[b.spawn.x-b.oz*(e.slot-1.5),b.spawn.z+b.ox*(e.slot-1.5)];
    let y=G;while(this.w.hit(x,y,z,.3,1.8)&&y<H)y++;
    Object.assign(e,{x,y,z,vx:0,vy:0,vz:0,hp:maxHp(e),alive:true,aim:null,want:null,ep:e.ep+1,yaw:Math.atan2(b.ox,b.oz),pitch:0,fallY:y,last:null,mine:null,safe:2.5});if(e.brain)e.brain.reset();this.emit('spawn',{e,x,y,z,ep:e.ep})}
  eye(e){return e.y+1.55}
  dir(e){if(e.aim)return e.aim;const c=Math.cos(e.pitch);return[-Math.sin(e.yaw)*c,Math.sin(e.pitch),-Math.cos(e.yaw)*c]}
  nearShop(e){const s=this.w.bases[e.team].shop;return Math.hypot(e.x-s.x,e.z-s.z)<7.5}
  price(e,it){if(it.me)return it.ps[e.pu[it.me]];return it.up?it.ps[this.teams[e.team].up[it.up]]:it.p}
  canBuy(e,id){const it=ITEM[id],p=this.price(e,it);if(p==null)return'max';if(it.lv&&e[it.lv[0]]>=it.lv[1])return'own';if(it.own&&e[it.own])return'own';return e.inv[it.cur]>=p?'ok':'poor'}
  buy(e,id){if(!e.alive||!this.nearShop(e)||this.canBuy(e,id)!=='ok')return false;const it=ITEM[id];e.inv[it.cur]-=this.price(e,it);
    if(it.me){e.pu[it.me]++;if(it.me==='hp')e.hp+=4}else if(it.up){const t=this.teams[e.team];t.up[it.up]++;this.emit('up',{team:e.team,e,it})}
    else if(it.lv)e[it.lv[0]]=it.lv[1];else if(it.own){e[it.own]=true;e.inv.arrow+=8}else e.inv[id]+=it.q;
    this.emit('buy',{e,id});return true}
  blockOf(e,k){return k==='wool'?B.WOOL+e.team:k==='wood'?B.WOOD:k==='stone'?B.STONE:B.OBS}
  canPlace(x,y,z){const w=this.w;if(w.get(x,y,z)||y>32||y<8||x<1||z<1||x>110||z>110)return false;
    if(!(w.get(x+1,y,z)||w.get(x-1,y,z)||w.get(x,y+1,z)||w.get(x,y-1,z)||w.get(x,y,z+1)||w.get(x,y,z-1)))return false;
    for(const g of this.gens)if(y>=G&&y<G+3&&Math.abs(x+.5-g.x)<1.2&&Math.abs(z+.5-g.z)<1.2)return false;
    for(const b of w.bases){if(y>=G&&y<G+3&&Math.hypot(x+.5-b.spawn.x,z+.5-b.spawn.z)<2.2)return false;if(y>=G&&y<G+3&&Math.hypot(x+.5-b.shop.x,z+.5-b.shop.z)<1.6)return false}
    for(const e of this.ents)if(e.alive&&x+1>e.x-.3&&x<e.x+.3&&z+1>e.z-.3&&z<e.z+.3&&y+1>e.y+.01&&y<e.y+1.8)return false;
    return true}
  place(e,k,x,y,z){if(!e.alive||e.inv[k]<=0||!this.canPlace(x,y,z))return false;
    if(k==='tnt'){e.inv.tnt--;this.tnts.push({x:x+.5,y,z:z+.5,vy:0,t:2.2,e,id:++this.pid});this.emit('fuse',{x:x+.5,y,z:z+.5});e.swing=.25;return true}
    e.inv[k]--;this.w.set(x,y,z,this.blockOf(e,k),1);e.swing=.25;this.emit('place',{x,y,z,e,b:this.blockOf(e,k)});return true}
  // تكسير متواصل: ينادى كل إطار
  mineAt(e,x,y,z,dt){const w=this.w,b=w.get(x,y,z);
    if(!b||(b<20&&!w.placed(x,y,z))||b-20===e.team){e.mine=null;return false}
    if(!e.mine||e.mine.x!==x||e.mine.y!==y||e.mine.z!==z)e.mine={x,y,z,p:0};
    const sp=b>=20||(b>=10&&b<14)?1+(PICKS[e.pick].s-1)*.3:PICKS[e.pick].s;
    e.mine.p+=dt*sp/HARD(b);if(e.swing<=0){e.swing=.25;this.emit('dig',{x,y,z,b})}
    if(e.mine.p>=1){e.mine=null;if(b>=20)this.breakBed(b-20,e);else{w.set(x,y,z,0);this.emit('break',{x,y,z,b})}return true}
    return false}
  breakBed(t,e){const T=this.teams[t];if(!T.bed)return;T.bed=false;T.base.bed.forEach(([x,z])=>this.w.set(x,G,z,0));if(e){e.st.beds++;e.inv.e+=3}const mate=x=>this.ents.find(o=>o.team===x&&o.brain&&o.alive&&o!==e);if(mate(t))this.call(mate(t),'bed','سريرنا انكسر! لا تطيحون، ما فيه رجعة');if(e&&mate(e.team))this.call(mate(e.team),'won'+t,e.pid!=null?`كفو ${e.name}! كسرت سرير ${T.n}`:`انكسر سرير ${T.n}، كملوا عليهم`,5);const[x,z]=T.base.bed[0];this.emit('bed',{team:t,e,x,y:G,z});this.checkOut(t)}
  attack(e,hint){if(!e.alive||e.atkCd>(e.remote?.12:0))return null;e.atkCd=.42;e.swing=.25;
    const[dx,dy,dz]=this.dir(e),ey=this.eye(e);let best=null,bt=3.3;
    for(const o of this.ents){if(!o.alive||o.team===e.team)continue;
      const cx=o.x-e.x,cy=o.y+.95-ey,cz=o.z-e.z,t=cx*dx+cy*dy+cz*dz;if(t<0||t>bt+.4)continue;
      const px=cx-dx*t,py=cy-dy*t,pz=cz-dz*t;if(Math.hypot(px,pz)<.62&&Math.abs(py)<1.15){best=o;bt=t}}
    const q=this.ents[hint];if(!best&&q&&q.alive&&q.team!==e.team){const X=q.x-e.x,Y=q.y+1-ey,Z=q.z-e.z,l=Math.hypot(X,Y,Z);if(l<(e.remote?4.1:3.5)&&!this.w.ray(e.x,ey,e.z,X/l,Y/l,Z/l,l-.4))return this.strike(e,q,X/l,Z/l)}
    if(best){const h=this.w.ray(e.x,ey,e.z,dx,dy,dz,bt-.3);if(h)best=null}
    if(best)return this.strike(e,best,dx,dz);this.emit('swing',{e});return null}
  strike(e,best,dx,dz){this.emit('swing',{e});{const crit=!e.ground&&e.vy<-.5;this.damage(best,SWORDS[e.sword].d*(1+.2*this.teams[e.team].up.sharp)*(1+.12*e.pu.dmg)*(crit?1.35:1),e,{kx:dx,kz:dz,k:e.in.run?8.2:6.6,crit})}
    return best}
  damage(o,d,by,{kx=0,kz=0,k=0,up=0,kind='melee',crit=false}={}){
    if(!o.alive||this.over)return;if(o.safe>0&&by&&kind!=='void')return;if(o.hurt>0&&kind==='melee')return;
    if(kind!=='void'&&kind!=='fall')d*=1-Math.min(.75,ARMOR[o.armor].r+.09*this.teams[o.team].up.prot);
    o.hp-=d;o.hurt=.38;o.safeT=0;if(by&&by!==o){o.last=by;o.lastT=this.t}
    let kb;if(k){const l=Math.hypot(kx,kz)||1;kb=[kx/l*k,Math.max(4.4,up),kz/l*k];if(!o.remote)this.push(o,kb)}
    this.emit('hurt',{e:o,by,d,crit,kind,kb});if(o.hp<=0)this.kill(o,kind)}
  push(o,k){o.vx+=k[0];o.vz+=k[2];o.vy=Math.max(o.vy,k[1]);o.ground=false}
  kill(o,kind){o.alive=false;o.hp=0;o.mine=null;o.st.d++;const by=o.last&&this.t-o.lastT<8?o.last:null,T=this.teams[o.team],fin=!T.bed;
    if(by){by.st.k++;for(const c of CURS)by.inv[c]+=o.inv[c];by.inv.e++}
    const loot={};for(const c of CURS){loot[c]=o.inv[c];o.inv[c]=0}if(by)loot.e++;for(const k in o.inv)o.inv[k]=0;o.sword=o.armor=o.pick=0;o.bow=false;o.resp=fin?1e9:5;o.out=fin;
    this.emit('kill',{e:o,by,kind,fin,loot});if(fin)this.checkOut(o.team)}
  checkOut(t){const T=this.teams[t];if(T.out||T.bed)return;if(this.ents.some(e=>e.team===t&&(e.alive||!e.out)))return;T.out=true;this.emit('elim',{team:t});
    const L=this.teams.filter(x=>!x.out);if(L.length===1&&!this.over){this.over={team:L[0].i};this.emit('win',{team:L[0].i})}}
  shoot(e,pow){if(!e.bow||e.inv.arrow<=0||!e.alive)return false;e.inv.arrow--;const[x,y,z]=this.dir(e),v=16+22*pow;
    this.arrows.push({x:e.x+x*.5,y:this.eye(e)-.1+y*.5,z:e.z+z*.5,vx:x*v,vy:y*v,vz:z*v,e,d:2.5+5*pow,t:4,k:'arrow',id:++this.pid});this.emit('shoot',{e});return true}
  fireball(e){if(e.inv.fire<=0||!e.alive)return false;e.inv.fire--;const[x,y,z]=this.dir(e),v=21;
    this.arrows.push({x:e.x+x*.8,y:this.eye(e)+y*.8,z:e.z+z*.8,vx:x*v,vy:y*v,vz:z*v,e,t:3.5,k:'fire',id:++this.pid});this.emit('fire',{e});return true}
  eat(e){if(e.inv.apple<=0||e.hp>=maxHp(e)||!e.alive)return false;e.inv.apple--;e.hp=Math.min(maxHp(e),e.hp+8);this.emit('eat',{e});return true}
  boom(x,y,z,R,D,e){this.emit('boom',{x,y,z,R});const w=this.w,q=Math.ceil(R);
    for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++)for(let k=-q;k<=q;k++){const X=Math.floor(x)+i,Y=Math.floor(y)+j,Z=Math.floor(z)+k,d=Math.hypot(i,j,k);
      if(d>R||!w.placed(X,Y,Z))continue;const b=w.get(X,Y,Z);if(b===B.OBS||(b===B.STONE&&d>R*.55))continue;w.set(X,Y,Z,0);this.emit('break',{x:X,y:Y,z:Z,b,q:1})}
    for(const o of this.ents){if(!o.alive||(o.team===e.team&&o!==e))continue;const dx=o.x-x,dy=o.y+.9-y,dz=o.z-z,d=Math.hypot(dx,dy,dz);if(d>R+1.5)continue;
      const f=1-d/(R+2);this.damage(o,o===e?D*f*.3:D*f,e,{kx:dx,kz:dz,k:6+8*f,up:5+6*f,kind:'boom'})}}
  move(e,dt){const w=this.w,i=e.in;let l=Math.hypot(i.mx,i.mz);if(l>1){i.mx/=l;i.mz/=l}
    const sp=(i.sneak?1.9:i.run?6.1:4.5)*(1+.07*e.pu.spd),ac=e.ground?14:4.5,f=Math.min(1,ac*dt);
    e.vx+=(i.mx*sp-e.vx)*f;e.vz+=(i.mz*sp-e.vz)*f;
    if(i.jump&&e.ground){e.vy=8.5+1.1*e.pu.jmp;e.ground=false;this.emit('jump',{e})}
    e.vy=Math.max(-38,e.vy-26*dt);
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(e.vx),Math.abs(e.vy),Math.abs(e.vz))*dt/.35)),s=dt/n;
    for(let q=0;q<n;q++){
      let nx=e.x+e.vx*s,nz=e.z+e.vz*s;
      const edge=i.sneak&&e.ground,sup=(x,z)=>w.hit(x,e.y-.4,z,.28,.3);
      if(edge&&!sup(nx,e.z))nx=e.x;if(!w.hit(nx,e.y,e.z,.3,1.8))e.x=nx;else e.vx=0;
      if(edge&&!sup(e.x,nz))nz=e.z;if(!w.hit(e.x,e.y,nz,.3,1.8))e.z=nz;else e.vz=0;
      const ny=e.y+e.vy*s;
      if(!w.hit(e.x,ny,e.z,.3,1.8)){e.y=ny;if(e.vy<-1)e.ground=false}
      else if(e.vy<0){let g=Math.floor(ny)+1;if(w.hit(e.x,g,e.z,.3,1.8)||g-e.y>.01)g=w.hit(e.x,Math.floor(ny)+.57,e.z,.3,1.8)?e.y:Math.floor(ny)+.57;else if(!w.hit(e.x,Math.floor(ny)+.57,e.z,.3,1.8)&&Math.floor(ny)+.57>=ny)g=Math.floor(ny)+.57;
        e.y=g;const fd=e.fallY-e.y;if(!e.ground&&fd>4.5)this.damage(e,(fd-4)*1.1,null,{kind:'fall'});e.vy=0;e.ground=true}
      else e.vy=0;
    }
    if(e.ground)e.fallY=e.y;else e.fallY=Math.max(e.fallY,e.y);
    if(e.y<4&&e.alive)this.kill(e,'void')
  }
  step(dt){
    this.t+=dt;this.pathT=0;if(this.later.length){const L=this.later.filter(x=>x.t<=this.t);if(L.length){this.later=this.later.filter(x=>x.t>this.t);L.forEach(x=>x.f())}}
    if(!this.over){
      if(this.t>480&&!this.sud){this.sud=1;this.emit('sudden');for(const T of this.teams)if(T.bed)this.breakBed(T.i,null)}
      if(this.t>780){const c=this.teams.map(T=>this.ents.filter(e=>e.team===T.i&&e.alive).length*100+this.ents.filter(e=>e.team===T.i).reduce((a,e)=>a+e.st.k,0));const b=c.indexOf(Math.max(...c));this.over={team:b,time:1};this.emit('win',{team:b})}
    }
    for(const g of this.gens){const near=this.ents.filter(e=>e.alive&&Math.hypot(e.x-g.x,e.z-g.z)<1.9&&Math.abs(e.y-G)<2.5);
      const rate=g.team>=0?1+.5*this.teams[g.team].up.forge:1+(this.t>300?.5:0);g.t+=dt*rate;
      const give=(e,n)=>{e.inv[g.kind]+=n;this.emit('coin',{e,k:g.kind,n})};
      if(near.length&&g.n){give(near[this.r()*near.length|0],g.n);g.n=0}
      if(g.t>=g.every){g.t=0;if(near.length){if(g.team>=0)near.forEach(e=>give(e,1));else give(near[0],1)}else g.n=Math.min(g.cap,g.n+1)}}
    for(const e of this.ents){
      e.atkCd-=dt;e.hurt-=dt;e.swing-=dt;e.safeT+=dt;e.safe-=dt;
      if(!e.alive){if(!e.out){e.resp-=dt;if(e.resp<=0){if(!this.teams[e.team].bed&&e.resp<-1e8){}this.spawn(e)}}continue}
      if(e.safeT>5&&e.hp<maxHp(e))e.hp=Math.min(maxHp(e),e.hp+dt*.9);
      if(e.brain&&!this.over)e.brain.step(dt);else if(e.brain){e.in.mx=e.in.mz=0;e.in.jump=e.team===this.over.team&&e.ground}
      if(e.want&&!e.brain)this.mineAt(e,...e.want,dt);
      if(e.remote){if(e.y<4)this.kill(e,'void')}else this.move(e,dt)}
    // لا تداخل بين اللاعبين
    const A=this.ents;for(let i=0;i<16;i++)for(let j=i+1;j<16;j++){const a=A[i],b=A[j];if(!a.alive||!b.alive||Math.abs(a.y-b.y)>1.6)continue;const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d<.62&&d>1e-3&&a.team!==b.team){const f=(.62-d)*5;a.vx-=dx/d*f;a.vz-=dz/d*f;b.vx+=dx/d*f;b.vz+=dz/d*f}}
    for(const a of this.arrows){a.t-=dt;if(a.k==='arrow')a.vy-=13*dt;const v=Math.hypot(a.vx,a.vy,a.vz),L=v*dt,ux=a.vx/v,uy=a.vy/v,uz=a.vz/v;
      const h=this.w.ray(a.x,a.y,a.z,ux,uy,uz,L);let st=h?h.t:L,hit=null;
      for(const o of this.ents){if(!o.alive||o===a.e||o.team===a.e.team)continue;const cx=o.x-a.x,cy=o.y+.9-a.y,cz=o.z-a.z,t=Math.max(0,Math.min(st,cx*ux+cy*uy+cz*uz));if(Math.hypot(cx-ux*t,cz-uz*t)<.48&&Math.abs(cy-uy*t)<1){hit=o;st=t}}
      a.x+=ux*st;a.y+=uy*st;a.z+=uz*st;
      if(a.k==='fire'){if(hit||h||a.t<=0){a.t=-1;this.boom(a.x-ux*.2,a.y-uy*.2,a.z-uz*.2,2.3,9,a.e)}}
      else if(hit){this.damage(hit,a.d,a.e,{kx:ux,kz:uz,k:4.5,kind:'arrow'});a.t=-1}else if(h)a.t=-1;
      if(a.y<0)a.t=-1}
    this.arrows=this.arrows.filter(a=>a.t>0);
    for(const b of this.tnts){b.t-=dt;b.vy-=20*dt;const ny=b.y+b.vy*dt;if(this.w.solidAt(b.x,ny,b.z)){b.vy=0;b.y=Math.floor(ny)+1}else b.y=ny;if(b.t<=0)this.boom(b.x,b.y+.5,b.z,3.2,14,b.e)}
    this.tnts=this.tnts.filter(b=>b.t>0);
  }
}
