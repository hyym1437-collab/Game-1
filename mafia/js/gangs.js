// Rival gangs. They turn up in front of the crew; the crew's leader decides: alliance, attack or walk on.
// Runs on the crew host only, like the rest of the city
import {NG,clamp,damp,dampAng,dist2,collide,los} from './util.js';
import {shops,shopAt,hideAt,roomAt,LIM} from './city.js';
const R=Math.random,pick=a=>a[Math.floor(R()*a.length)];
// every gang has its own temper. tr: trust, an: how fast they attack, n: how many, sk: aim, sp: pace, bet: may betray
export const GANGS=[
 {n:'الذيابة',l:'أبو ذيب',c:'#e0566a',d:'عصبيين',tr:-.1,an:.2,n_:4,sk:.03,sp:0,
  meet:['وقّفوا! مين سمح لكم تدخلون منطقتنا؟','عيونكم تحت! معنا ولا ضدنا؟'],yes:['تم. بس اللي يغلط علينا نكسره'],no:['تحالف؟ اضحك عليّ زيادة','انقلعوا قبل ما أعصّب'],war:['أخيرًا! كنت أبيها من زمان','بناكلكم!'],hi:['وش تبي؟ بسرعة'],chat:['اللي يمر من شارعنا بدون إذن ما يلوم إلا نفسه']},
 {n:'العقارب',l:'عقرب',c:'#e8b83a',d:'غدّارين',tr:.15,an:.05,n_:3,sk:.02,sp:0,bet:1,
  meet:['هلا بالحبايب… وش رايكم نتفاهم؟','ابتسم، حنا أصحابك. لين الحين'],yes:['أكيد، حنا معكم… لين تتغير المصلحة'],no:['اليوم لا. السعر ما عجبنا'],war:['اللدغة تجي من ورا','غلطتوا، وبتعرفون متى'],hi:['هلا هلا، عندك خبر حلو؟'],chat:['سمعنا أحد يبي يبيعكم… مو حنا طبعًا']},
 {n:'الظل',l:'خيال',c:'#a98bff',d:'قليلين كلام',tr:0,an:0,n_:3,sk:.1,sp:0,
  meet:['شفناكم قبل ما تشوفونا. تحالف أو حرب؟'],yes:['اتفقنا.'],no:['لا.'],war:['انتهيتوا.'],hi:['نسمع.'],chat:['…نراقبكم.']},
 {n:'النمور',l:'الشيخ نمر',c:'#ff9a4d',d:'تجّار',tr:.05,an:-.05,n_:4,sk:.03,sp:0,cash:2,
  meet:['السلام عليكم. نتكلم فلوس ولا نضيّع وقت؟','عندنا عرض: يد وحدة والفلوس تكبر'],yes:['صفقة ممتازة. مبروك علينا وعليكم'],no:['الأرقام ما تمشي معنا الحين'],war:['الحرب مكلفة، وأنتم اللي بتدفعون'],hi:['هلا، كم المبلغ؟'],chat:['السوق اليوم حلو. محل المجوهرات مليان']},
 {n:'الصقور',l:'أبو صقر',c:'#6fc3ff',d:'كلمتهم وحدة',tr:.1,an:-.1,n_:5,sk:.05,sp:0,
  meet:['حيّاكم. الرجّال يعرف من كلمته: معنا أو ضدنا؟'],yes:['كلمتنا وحدة. دمكم دمنا'],no:['ما نعطي كلمتنا لأحد ما نعرفه'],war:['اخترتوا. ونحن ما نرجع في كلمتنا'],hi:['حيّاكم الله'],chat:['اللي يوفي معنا نوفي معه']},
 {n:'البرق',l:'صاروخ',c:'#4fe0c4',d:'سريعين',tr:0,an:.08,n_:4,sk:0,sp:1.3,
  meet:['بسرعة بسرعة! معنا أو ضدنا؟','ما عندنا وقت، قرّر!'],yes:['تم! يلا يلا يلا'],no:['لا، مستعجلين!'],war:['قبل ما ترمش بنكون عندك!'],hi:['هلا، اختصر!'],chat:['سرقنا محل وطلعنا في عشر ثواني. جرّبوا تسبقونا']},
 {n:'الملثمين',l:'اللثام',c:'#d9dde2',d:'مجهولين وخطرين',tr:-.2,an:.25,n_:4,sk:.07,sp:0,
  meet:['محد يشوف وجيهنا ويعيش. وش تبون؟'],yes:['يدكم معنا. ولا تسألون عن أسامينا'],no:['ما نثق في أحد يورّي وجهه'],war:['بتختفون وما يلقاكم أحد'],hi:['من أعطاكم رقمنا؟'],chat:['الليلة لنا']},
 {n:'عيال الحارة',l:'بو حارة',c:'#b6e05a',d:'فزّاعين ومزوح',tr:.35,an:-.25,n_:5,sk:-.07,sp:0,
  meet:['يا هلا والله! وش عندكم؟ نلعب معكم ولا ضدكم؟','أوه! شكلكم كشخة، نصير أصحاب؟'],yes:['كفوووو! من اليوم حنا إخوانكم'],no:['أمي تقول لا تمشي مع ناس ما تعرفهم'],war:['أفا! طيب لا تزعلون لو خسرتوا'],hi:['هلا باللي له الخاطر'],chat:['أحد عنده شاورما؟','منو يبي يسابقنا للكورنيش؟']}];
const ALL=GANGS.map((_,i)=>i);
const norm=x=>String(x).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
const KEY=[['ذياب','ذيب'],['عقارب','عقرب'],['الظل','ظل ','خيال'],['نمور','نمر'],['صقور','صقر'],['البرق','برق '],['ملثم','اللثام'],['الحاره','حاره ']];
export class Gangs{constructor(sim,from){this.sim=sim;const G=this.G=sim.G,s=G.save;this.rel=ALL.map(i=>clamp((from?.rel||s.gangs||[])[i]|0,-1,1));this.mood=GANGS.map(g=>g.tr+R()*.2-.1);this.lostN=ALL.map(()=>0);this.cd=ALL.map(()=>0);this.hcd=ALL.map(()=>0);this.sq=[];this.next=35+R()*20;this.q=[];this.chat=50+R()*40;
  // a new room owner takes the gangs over where they stand
  if(from)for(const[g,m]of from.sq||[]){const L=[...G.peds.values()].filter(p=>p.kind==='r'&&p.seed%NG===g);if(L.length){for(const p of L){p.ai={m:'r'};p.hp??=90}this.sq.push({g,m,t:m==='talk'?8:40,L})}}}
 save(){this.G.save.gangs=[...this.rel]}
 view(){const e=this.enc;return{rel:this.rel,enc:e?e.g:-1,sq:this.sq.map(q=>[q.g,q.m])}}
 lead(){const G=this.G,L=[...G.players.values()].filter(p=>p.hp>0);return L.find(p=>p.id===G.chiefId())||L[0]||null}
 get enc(){return this.sq.find(q=>q.m==='talk')}
 msg(g,x,d=0){this.q.push([this.sim.t+d,g,x])}
 setRel(g,v){if(this.rel[g]===v)return;this.rel[g]=v;this.save();for(const q of this.sq)if(q.g===g){q.m=v===1?'ally':v===-1?'war':'leave';q.t=v===1?120:v===-1?100:25;if(v===-1)for(const p of q.L)p.ai.fire=.5+R()*.7}}
 // appear somewhere close that nobody is looking at
 spawn(g,n,m,far=0){const S=this.sim,T=this.lead();if(!T)return null;const base=shopAt(T.x,T.z)?.door||T;let b=null;for(let i=0;i<70;i++){const a=R()*6.28,r=26+far+R()*22,x=base.x+Math.sin(a)*r,z=base.z+Math.cos(a)*r;if(Math.abs(x)>LIM+4||Math.abs(z)>LIM+4||roomAt(x,z))continue;const p={x,z,y:0};collide(p,1.2);if(dist2(p.x,p.z,x,z)>.05)continue;const seen=[...this.G.players.values()].some(q=>dist2(q.x,q.z,x,z)<18||los(q.x,q.y+1.6,q.z,x,1.5,z));if(seen&&i<55)continue;b=[x,z];break}if(!b)return null;
  const q={g,m,t:m==='come'?45:m==='ally'?150:110,L:[]};for(let i=0;i<n;i++){const p=S.addPed('r',b[0]+(i%2)*1.3-.6,b[1]+(i>>1)*1.3-.6,g+NG*(i+8*Math.floor(R()*30)),{hp:90,w:m==='war'?2:0});collide(p,.34);p.ai={m:'r'};q.L.push(p)}this.sq.push(q);return q}
 drop(q){for(const p of q.L)if(p.st!==4)this.G.peds.delete(p.id);this.sq.splice(this.sq.indexOf(q),1)}
 clear(){while(this.sq.length)this.drop(this.sq[0]);this.next=60+R()*30;this.war_=0}
 // hostile or friendly people for the helpers and the police to look at
 foes(){const L=[];for(const q of this.sq)if(q.m==='war')for(const p of q.L)if(p.st!==4)L.push(p);return L}
 allies(){const L=[];for(const q of this.sq)if(q.m==='ally')for(const p of q.L)if(p.st!==4)L.push(p);return L}
 // the crew's leader answers a gang, on the street or in the chat
 act(g,k){const N=GANGS[g],t=this.sim.t;if(!N)return;const r=this.rel[g];
  if(k==='ally'){if(r===1)return this.msg(g,pick(['حنا معكم من أول، وش السالفة؟','التحالف قايم يا زعيم']),.8);if(this.cd[g]>t){this.mood[g]-=.05;return this.msg(g,'قلنا لا. ارجع لنا بعدين',.8)}const ok=R()<(r===-1?.25+this.lostN[g]*.4:.7)+this.mood[g];if(ok){this.setRel(g,1);this.lostN[g]=0;this.G.emit('gnote',g,1);this.msg(g,r===-1?pick(['كفاية دم. من اليوم صلح وتحالف','طيب، نوقف الحرب. حنا معكم']):pick(N.yes),.9)}else{this.cd[g]=t+40;this.msg(g,r===-1?pick(['بعد اللي سويتوه؟ لا','الحرب ما خلصت']):pick(N.no),.9);const e=this.enc;if(e?.g===g){e.m='leave';e.t=25}}}
  else if(k==='war'){if(r===-1)return this.msg(g,'حنا أصلًا في حرب. تعالوا!',.8);this.setRel(g,-1);this.G.emit('gnote',g,-1);this.msg(g,r===1?pick(['خنتونا! بتندمون','كذا؟ طيب، الدم بيننا']):pick(N.war),.9);if(!this.sq.some(q=>q.g===g))this.war_=t+18+R()*12;this.wg=g}
  else if(k==='help'){if(r!==1)return this.msg(g,r===-1?'نفزع لكم؟ حنا اللي ضدكم!':'ما بيننا تحالف. تحالفوا معنا أول',.8);if(this.hcd[g]>t)return this.msg(g,'رجالنا توهم راجعين، عطونا دقيقتين',.8);const L=this.lead();if(!L||hideAt(L.x,L.z))return this.msg(g,'اطلعوا من المخبأ وبنجيكم',.8);if(this.sq.some(q=>q.g===g&&q.m==='ally'))return this.msg(g,'حنا عندكم الحين!',.6);if(this.spawn(g,GANGS[g].n_,'ally')){this.hcd[g]=t+150;this.msg(g,pick(['جايينكم، اثبتوا!','فزعة! دقيقة وحنا عندكم']),.7)}else this.msg(g,'الطريق مسكّر، جرّبوا بعد شوي',.8)}
  else if(k==='pass'){const e=this.enc;if(e?.g===g){if(r===0&&R()<.15+N.an-this.mood[g]*.3){this.setRel(g,-1);this.G.emit('gnote',g,-1);this.msg(g,'تمشون وتخلّونا؟ هجوم!',.4)}else{e.m='leave';e.t=25;this.msg(g,pick(['امشوا، بس لا تطولون في منطقتنا','هالمرة نعدّيها']),.6)}}}}
 hear(x){const t=norm(x)+' ',has=(...w)=>w.some(q=>t.includes(q));let L=ALL.filter(g=>KEY[g].some(k=>t.includes(k)));const all=!L.length;const say=(a,n=1)=>{(all?[...ALL].sort(()=>R()-.5).slice(0,n):L).forEach((g,i)=>this.msg(g,typeof a==='function'?a(g):pick(a),.9+i*1.2))};
  const to=k=>{if(all){const e=this.enc;const c=e?[e.g]:k==='help'?ALL.filter(g=>this.rel[g]===1).slice(0,1):[];if(!c.length)return say([k==='help'?'ما لكم حلفاء للحين':'مع مين تقصد؟ اكتب اسم العصابة: الذيابة، الصقور، عيال الحارة…']);L=c}for(const g of L)this.act(g,k)};
  if(has('ما نبي حرب','ما ابي حرب','بدون حرب','نوقف الحرب','وقف الحرب','وقفوا الحرب','صلح','هدنه'))return to('ally');if(has('ما نبي تحالف','نفك التحالف','انتهي التحالف','نلغي التحالف')){for(const g of L)if(this.rel[g]===1){this.setRel(g,0);this.G.emit('gnote',g,0)}return say(['على راحتكم. كل واحد في طريقه'])}
  if(has('فزعه','افزع','ساعد','تعالوا','نحتاجكم','الحقونا'))return to('help');if(has('حرب','هجوم','نهجم','بنهجم','نذبحكم','بنمسحكم'))return to('war');if(has('تحالف','حلف','نتحالف','معنا','يد وحده','شراكه'))return to('ally');
  if(has('سلام','هلا','مرحبا','اهلا'))return say(g=>this.rel[g]===-1?'لا سلام بيننا':this.rel[g]===1?'هلا بالحلفاء':pick(GANGS[g].hi),2);if(has('وينكم','وين انتم','مكانكم'))return say(g=>this.rel[g]===1?'حولكم، قولوا فزعة ونجيكم':'مو شغلكم. بتشوفونا فجأة');
  if(has('مين','من انتم','اسمكم'))return say(g=>`${GANGS[g].l}، زعيم ${GANGS[g].n}`,3);if(has('غبي','كلب','حمار','جبان','خواف','تافه','زفت')){(L.length?L:ALL).forEach(g=>this.mood[g]-=.2);return say(['احترم لسانك قبل ما نقصّه','هالكلام ثمنه غالي'],2)}
  if(has('شكر','كفو','ابطال','رجال')){(L.length?L:ALL).forEach(g=>this.mood[g]+=.12);return say(['العفو','كفو عليكم'])}if(has('شرطه','دوري'))return say(g=>this.sim.G.wanted.s>=3?'سمعنا إنهم وراكم. حظًا موفق':'الشوارع هادية الحين');if(has('فلوس','بنك','نسرق'))return say(g=>this.rel[g]===1?'سووا عمليتكم، ولو ضاقت عليكم قولوا فزعة':'نصيبنا كم؟');
  say(['قولوها صريحة: تحالف ولا حرب؟','ما فهمنا. تبون تحالف أو حرب؟'])}
 // somebody of the crew hurt one of them
 hit(pl,p,b){const q=this.sq.find(q=>q.L.includes(p));if(p.st===4)return;p.hp-=b;const g=p.seed%NG;if(q&&q.m!=='war'){this.setRel(g,-1);this.G.emit('gnote',g,-1);this.msg(g,'أطلقوا علينا! ردّوا عليهم!',.2)}if(p.hp<=0)this.down(p,pl)}
 down(p,pl){p.st=4;p.v=0;p.aim=0;p.ai.dt=this.sim.t;if(pl&&this.G.players.has(pl.id))this.G.emit('gdrop',pl.id,(400+Math.floor(R()*9)*100)*(GANGS[p.seed%NG].cash||1))}
 step(dt){const G=this.G,S=this.sim,W=G.wanted,t=S.t;while(this.q.length&&this.q.some(m=>m[0]<=t)){const i=this.q.findIndex(m=>m[0]<=t),[,g,x]=this.q.splice(i,1)[0];G.emit('gmsg',g,x)}
  const L=this.lead();if(!L)return;const c=L.car?G.cars.get(L.car):null,calm=!hideAt(L.x,L.z)&&Math.abs(L.x)<LIM+10&&Math.abs(L.z)<LIM+10&&!(c&&Math.abs(c.v)>4);
  if(calm&&this.sq.length<2&&!this.sq.some(q=>q.m!=='ally'&&q.m!=='leave')){this.next-=dt;if(this.war_&&this.war_<t){this.war_=0;const g=this.rel[this.wg]===-1?this.wg:this.rel.indexOf(-1);if(g>=0&&this.spawn(g,GANGS[g].n_,'war'))this.msg(g,'لقيناهم! هجوم!',.3)}
   else if(this.next<0&&W.s<4){this.next=10;const o=ALL.filter(g=>W.s<3||this.rel[g]===1),f=o.filter(g=>g!==this.last&&!this.sq.some(q=>q.g===g)),g=pick(f.length?f:[0]);if(f.length){this.last=g;const r=this.rel[g];if(this.spawn(g,GANGS[g].n_,r===-1?'war':r===1?'ally':'come')){this.next=35+R()*40;if(r===-1)this.msg(g,pick(['لقيناهم! هجوم!','ما نسينا الحرب']),.3);else if(r===1)this.msg(g,'شفناكم، نمشي معكم شوي',.8)}}}}
  // now and then a gang writes first
  this.chat-=dt;if(this.chat<0){this.chat=90+R()*90;const g=Math.floor(R()*NG);if(GANGS[g].bet&&this.rel[g]===1&&R()<.6){this.setRel(g,-1);G.emit('gnote',g,-1);this.msg(g,'سامحونا يا حبايب… غيرنا دفع أكثر');this.war_=t+20;this.wg=g;return}this.msg(g,R()<.5?pick(GANGS[g].chat):this.rel[g]===1?pick(['الوضع عندنا تمام. تحتاجون شي؟','سمعنا إن البنك فيه كاش كثير اليوم']):this.rel[g]===-1?pick(['قريب نجيكم','ناموا بعين مفتوحة']):pick(['مين هالعصابة الجديدة؟','المدينة ما تكفي الكل. معنا أو ضدنا؟']))}
  for(const q of[...this.sq])this.squad(q,dt,L);}
 squad(q,dt,L){const G=this.G,S=this.sim,N=GANGS[q.g];q.t-=dt;const A=q.L.filter(p=>p.st!==4&&G.peds.has(p.id));if(!A.length){this.sq.splice(this.sq.indexOf(q),1);if(q.m==='war'){this.lostN[q.g]++;this.war_=S.t+110+R()*60;this.wg=q.g;this.msg(q.g,this.lostN[q.g]>1?'خسرنا كثير. تبون صلح؟ قولوا «تحالف»':'هالجولة لكم. بنرجع!',1.5)}return}
  const near=p=>{let d=1e9;for(const o of G.players.values())d=Math.min(d,dist2(o.x,o.z,p.x,p.z));return d};const dn=Math.min(...A.map(near));
  if(dn>130||(q.m==='leave'&&(dn>62||q.t<-40))){this.drop(q);return}const room=roomAt(L.x,L.z),X=A.reduce((s,p)=>s+p.x,0)/A.length,Z=A.reduce((s,p)=>s+p.z,0)/A.length;
  if(q.m==='come'){const g=room?room.door:L,d=dist2(A[0].x,A[0].z,g.x,g.z);if(!room&&d<8.5){if(this.enc){q.m='leave';return}q.m='talk';q.t=22;G.emit('gsee',q.g,A[0].id);this.msg(q.g,pick(N.meet),.3)}else if(q.t<0){q.m='leave';q.t=25}}
  else if(q.m==='talk'){const d=dist2(X,Z,L.x,L.z);if(q.t<0||d>30){const w=R()<.25+N.an-this.mood[q.g]*.3;if(w&&d<30){this.setRel(q.g,-1);G.emit('gnote',q.g,-1);this.msg(q.g,'سكتوا؟ يعني حرب!',.2)}else{q.m='leave';q.t=25;this.msg(q.g,'ما عندكم رد. نمشي',.3)}}}
  else if((q.m==='ally'||q.m==='war')&&q.t<0&&!(q.m==='war'&&dn<30)){q.m='leave';q.t=25;if(q.m!=='war'&&this.rel[q.g]===1)this.msg(q.g,'مهمتنا خلصت، نشوفكم',.2)}
  if(q.m==='war'&&hideAt(L.x,L.z)&&G.players.size<2){q.m='leave';q.t=25}
  A.forEach((p,i)=>{p.hp=Math.min(90,p.hp+dt);let foe=null,fd=1e9;if(q.m==='war'||q.m==='ally'){const C=q.m==='war'?[...[...G.players.values()].filter(o=>o.hp>0&&!hideAt(o.x,o.z)),...(S.help?S.help.team.filter(t=>!t.in&&t.p.st!==4&&!hideAt(t.p.x,t.p.z)).map(t=>t.p):[]),...this.allies()]:[...this.foes(),...(G.wanted.s>=3?[...G.peds.values()].filter(o=>o.kind==='p'&&o.st!==4):[])];for(const o of C){const d=dist2(o.x,o.z,p.x,p.z);if(d<fd){fd=d;foe=o}}}
   if(foe&&fd<(q.m==='war'?70:32)){p.w=i%2?1:2;const see=los(p.x,p.y+1.5,p.z,foe.x,(foe.y||0)+1.3,foe.z);if(see&&fd<20+i*2){S.shootAt(p,foe,fd,dt,(q.m==='war'?.19:.32)+N.sk);return}p.aim=0;p.st=0;if(q.m==='war'||fd<32){S.go(p,foe.x+Math.sin(i*2)*2.5,foe.z+Math.cos(i*2)*2.5,5.4+N.sp,dt);return}}
   p.aim=0;p.st=0;p.pitch=0;
   if(q.m==='talk'){p.w=0;p.v=damp(p.v,0,8,dt);p.yaw=dampAng(p.yaw,Math.atan2(L.x-p.x,L.z-p.z),6,dt);return}
   if(q.m==='leave'){p.w=0;const a=Math.atan2(X-L.x,Z-L.z);S.go(p,p.x+Math.sin(a)*12+i*.6,p.z+Math.cos(a)*12,2.6,dt);return}
   const g=room&&q.m!=='ally'?room.door:room&&!hideAt(L.x,L.z)?room.door:hideAt(L.x,L.z)?hideAt(L.x,L.z).door||L:L,a=(q.m==='ally'?L.yaw+Math.PI:Math.atan2(X-g.x,Z-g.z))+(i-(A.length-1)/2)*.42,r=q.m==='ally'?5:5.5,x=g.x+Math.sin(a)*r,z=g.z+Math.cos(a)*r,d=dist2(p.x,p.z,x,z);p.w=q.m==='ally'&&L.w?1:0;
   if(d>1.4||p.v>.5&&d>.8)S.go(p,x,z,d>10?5.4:q.m==='come'?3.2:Math.max(1.6,Math.min(6,Math.abs(L.v)+1)),dt);else p.v=damp(p.v,0,8,dt)})}}
