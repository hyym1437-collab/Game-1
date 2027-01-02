// World simulation. Runs on the crew host only: walkers, traffic, witnesses, police and the wanted level
import {clamp,lerp,damp,dampAng,angDiff,dist2,TAU,collide,los,pick} from './util.js';
import {shops,loot,hideouts,parkSpots,bc,rc,NB,PITCH,LIM,groundY,shopAt,roomAt,isNight} from './city.js';
import {TYPES,drive} from './cars.js';
import {OUTFITS} from './chars.js';
import {Helpers,okTeam} from './crew.js';
import {Gangs} from './gangs.js';
import {HeliSim} from './heli.js';
import {Jobs} from './jobs.js';
const R=Math.random,N=NB; // road nodes 0..N on both axes
export const newKnown=()=>({o:[],c:[],p:[],f:[],h:-1});
export const newWanted=()=>({s:0,heat:0,k:newKnown(),x:0,z:0,sx:0,sz:0,t:0,lost:0,addr:0,seen:0,q:0,pat:0});
export const carSig=c=>c.type+'_'+c.color;
export class Sim{constructor(G){this.G=G;this.nid=100;this.t=0;this.acc=0;this.spawnT=0;this.polT=0;this.rob={};this.drill=null;this.parked=false;this.tips=[];this.tipT=0;this.off={};this.jam=0;this.stall=0;this.help=null;this.gangs=null;this.heli=new HeliSim(this);this.jobs=new Jobs(this)}
 helpers(roles,from){roles=okTeam(roles);if(this.help&&!roles){this.help.remove();this.help=null}else if(this.help)this.help.set(roles);else if(roles||from)this.help=new Helpers(this,roles,from)}
 // the streets go back to normal: no officers and no patrols until somebody commits a new crime
 calmStreets(){const G=this.G;for(const p of[...G.peds.values()])if(p.kind==='p')G.peds.delete(p.id);for(const c of[...G.cars.values()])if(c.type===4&&!c.own&&!G.players.has(c.drv))G.cars.delete(c.id);this.free=true;this.rob={};this.polT=4;this.heli.h=null;this.heli.w=0;this.jobs.calm();this.gangs?.clear()}
 // orders shouted at the people in a shop
 shout(pl,k){const s=shopAt(pl.x,pl.z);if(!s||!(pl.w>0||pl.m)||pl.hp<=0)return;if(k==='all')this.robbing(s,pl,2);const r=this.rob[s.id];let n=0;const far=[...(s.spots||[])].sort((a,b)=>dist2(b[0],b[1],s.door.x,s.door.z)-dist2(a[0],a[1],s.door.x,s.door.z))[0];
  for(const p of this.G.peds.values()){if(p.shop!==s.id+1||p.st===4||p.kind==='p'||p.ai.m==='fight'||p.kind==='g'&&p.ai.m!=='hands'||!shopAt(p.x,p.z))continue;const a=p.ai;if(k==='quiet'){if(a.m!=='call')continue;a.m='hands';a.t=6;continue}a.m='hands';a.sub=1;a.t=Math.max(a.t||0,9);p.w=p.aim=0;a.pos=k==='all'?'hands':k;a.ct=0;if(k==='corner'&&far){const g=n*2.4,q=.5+n*.22;a.cp=[far[0]+Math.cos(g)*q,far[1]+Math.sin(g)*q]}n++}
  if(r){if(k==='all')r.all=this.t+75;r.hush=this.t+(k==='quiet'?30:20);if(k==='quiet')r.p=Math.max(0,(r.p||0)-.4)}}
 // somebody standing in the shop whose pockets are still full
 canRob(p,s){return p.shop===s.id+1&&(p.kind==='c'||p.kind==='k')&&p.st!==4&&!p.rbd&&p.ai.m==='hands'&&shopAt(p.x,p.z)===s}
 robPed(pl,p,t){if(p.rbd)return;p.rbd=1;const k=Math.floor(R()*4),v=Math.round((180+R()*520)*(p.kind==='k'?.7:1)*[1.5,1,2.2,1.3][k]/10)*10;p.ai.t=Math.max(p.ai.t||0,6);this.G.emit('prob',p.id,pl.id,v,k,t?t.i:-1);const s=p.shop&&shops[p.shop-1];if(s)this.robbing(s,pl,2);this.crime(pl,2);this.jobs.rob(pl)}
 // what the crew's hacker can do
 hack(k,a){const G=this.G,W=G.wanted;if(k==='alarm')this.off[a]=this.t+150;else if(k==='jam')this.jam=this.t+40;else if(k==='stall')this.stall=this.t+13;else if(k==='vault'){if(this.drill)this.drill.p+=.35}
  else if(k==='decoy'){if(W.s>=2){let b=null,bd=-1;for(let i=0;i<5;i++){const x=rc(Math.floor(R()*(N+1))),z=rc(Math.floor(R()*(N+1))),[d]=this.near(x,z);if(d>bd){bd=d;b=[x,z]}}W.x=W.sx=b[0];W.z=W.sz=b[1];W.seen=Math.min(W.seen||0,this.t-6);for(const p of G.players.values())p.sus=0;for(const c of G.cars.values())if(c.drv==='p')c.nav=0}}
  else if(k==='wipe'){W.k.p=[];W.k.f=[];W.addr=0;if(W.s===4){W.s=3;W.t=0}}}
 id(){return this.nid++}
 // take over from a previous host: give every entity a fresh brain
 adopt(){const bots=this.G.botView,gv=this.G.gangView;this.help=null;this.jobs=new Jobs(this,this.G.jobView);let m=100;for(const p of this.G.peds.values()){m=Math.max(m,p.id);p.ai={}}for(const c of this.G.cars.values()){m=Math.max(m,c.id);c.ai=null}this.nid=m+1;this.parked=this.G.cars.size>8;for(const c of this.G.cars.values())if(c.type===4&&!c.drv){c.keep=1;for(const p of this.G.peds.values())if(p.kind==='p'&&!p.ai.car&&dist2(p.x,p.z,c.x,c.z)<60)p.ai.car=c.id}
  if(bots?.t?.length){const f={...bots,t:this.G.bots(1)};for(const p of[...this.G.peds.values()])if(p.kind==='b')this.G.peds.delete(p.id);this.help=new Helpers(this,'',f)}
  this.gangs=new Gangs(this,gv||null)}
 near(x,z){let d=1e9,b=null;for(const p of this.G.players.values()){const q=dist2(p.x,p.z,x,z);if(q<d){d=q;b=p}}return[d,b]}
 addPed(kind,x,z,seed,extra={}){const p={id:this.id(),kind,seed:seed??Math.floor(R()*99999),x,z,y:groundY(x,z),yaw:R()*TAU,v:0,st:0,w:0,aim:0,pitch:0,hp:kind==='p'?130:kind==='g'?90:70,ai:{},...extra};this.G.peds.set(p.id,p);return p}
 addCar(type,color,plate,x,z,yaw,extra={}){const c={id:this.id(),type,color,plate,x,z,y:groundY(x,z),yaw,v:0,steer:0,lat:0,hp:100,drv:'',on:0,brake:0,siren:0,...extra};this.G.cars.set(c.id,c);return c}
 randCar(){const t=[0,0,0,1,1,3,3,5,2][Math.floor(R()*9)];return[t,[0,0,1,2,2,3,4,5,6,7,7,8,9,10][Math.floor(R()*14)],Math.floor(R()*9e5)+1000]}

 // ---------- crime and witnesses ----------
 desc(pl){const G=this.G,car=pl.car?G.cars.get(pl.car):null;return{o:pl.o,peer:pl.id,m:pl.m,c:car?carSig(car):null,p:car?car.plate:null}}
 crime(pl,sev,x=pl.x,z=pl.z,loud=0){this.free=false;const W=this.G.wanted;W.lastC=this.t;for(const p of this.G.peds.values()){if(p.kind==='p'||p.kind==='b'||p.kind==='r'||p.st===4)continue;const d=dist2(p.x,p.z,x,z);if(d<30&&los(p.x,p.y+1.6,p.z,pl.x,pl.y+1.3,pl.z)){this.witness(p,pl,sev,d)}else if(loud&&d<loud)this.scare(p,x,z,null)}
  for(const c of this.G.cars.values())if(c.drv==='n'&&loud&&dist2(c.x,c.z,x,z)<45)c.panic=6}
 witness(p,pl,sev,d=5){const W=this.G.wanted;const q=this.desc(pl);if(d>20)q.p=null;if(p.ai.mem&&p.ai.mem.o===q.o&&!q.c){}else p.ai.mem={...(p.ai.mem||{}),...q,c:q.c||p.ai.mem?.c||null,p:q.p||p.ai.mem?.p||null};p.ai.sev=Math.max(p.ai.sev||0,sev);if(W.s===0){W.s=1;W.t=0;this.G.note('w1')}else if(W.s===1)W.t=0;W.heat=Math.max(W.heat,Math.min(sev,W.s<2?2:5));if(p.ai.m!=='hands'&&p.ai.m!=='call'&&p.ai.m!=='flee')this.scare(p,pl.x,pl.z,pl)}
 // an armed or masked robber is in the room this person is in
 // a bank guard gives up only to a gun close to him; the others reach for theirs after a moment
 guard(p,q,dt){const a=p.ai;if(!q&&this.help?.plan?.go&&this.help.plan.s.id===p.shop-1&&this.help.free().some(t=>t.p.w>0&&shopAt(t.p.x,t.p.z)?.id===p.shop-1))q=this.help.lead();if(!q){a.al=null;return}const s=shops[p.shop-1];let c=null,cd=8.5;const see=o=>{const d=dist2(o.x,o.z,p.x,p.z);if(d<cd&&los(p.x,p.y+1.5,p.z,o.x,o.y+1.4,o.z)){cd=d;c=o}};for(const o of this.G.players.values())if(o.hp>0&&!o.car&&o.w>0&&o.w<3)see(o);for(const t of this.help?.free()||[])if(t.p.w>0&&shopAt(t.p.x,t.p.z)===s)see(t.p);
  if(c&&(a.m!=='fight'||p.hp<50||cd<3.2)){a.m='hands';a.t=Math.max(a.t||0,7);a.sub=1;p.w=p.aim=0;this.witness(p,q,3,4);return}if(a.m==='fight'||a.m==='hands'&&a.t>.4)return;a.al=(a.al??(1.4+R()*3.2))-dt;if(a.al<0){a.al=null;a.m='fight';p.st=0;this.witness(p,q,3,4)}}
 // guards on their feet with a gun out, for the robots to answer
 gfight(x,z){const s=shopAt(x,z),L=[];for(const p of this.jobs.tk?.g||[])if(p.st!==4&&p.ai.m==='fight'&&dist2(p.x,p.z,x,z)<42)L.push(p);if(!s?.guards)return L;for(const p of this.G.peds.values())if(p.kind==='g'&&p.shop===s.id+1&&p.st!==4&&p.ai.m==='fight')L.push(p);return L}
 held(p){if(!p.shop||p.ai.m==='flee'&&!shopAt(p.x,p.z))return null;const s=shops[p.shop-1];for(const q of this.G.players.values())if(q.hp>0&&!q.car&&(q.w>0||q.m)&&shopAt(q.x,q.z)===s)return q;return null}
 scare(p,x,z){if(p.kind==='p'||p.kind==='g'||p.kind==='b'||p.kind==='r'||p.st===4)return;if(p.shop&&(p.ai.m==='hands'||this.held(p))){p.ai.m='hands';p.ai.t=Math.max(p.ai.t||0,4);return}if(p.ai.m==='flee'){p.ai.fx=x;p.ai.fz=z;return}p.ai.m=R()<.16?'cower':'flee';p.ai.fx=x;p.ai.fz=z;p.ai.t=p.ai.m==='cower'?5+R()*5:3.5+R()*4;p.ai.wp=null}
 report(x,z,sev){this.free=false;const W=this.G.wanted;W.heat=clamp(Math.max(W.heat,sev),1,5);if(W.s<2){W.s=2;W.t=0;W.k=W.k||newKnown();this.G.note('w2')}W.t=0;W.x=W.sx=x;W.z=W.sz=z;W.q=0}
 learn(m,face=true){const k=this.G.wanted.k;let n=0;const add=(l,v)=>{if(v!=null&&!l.includes(v)){l.push(v);if(l.length>6)l.shift();n++}};add(k.o,m.o);add(k.c,m.c);add(k.p,m.p);if(face&&!m.m)add(k.f,m.peer);if(n)this.G.note('know');return n}
 // does this player still fit what the police know?
 match(pl,d,W=this.G.wanted){const k=W.k,car=pl.car?this.G.cars.get(pl.car):null;if(car){if(k.p.includes(car.plate)&&d<26)return 1;if(k.c.includes(carSig(car))&&d<48)return 1;return d<9&&(k.o.includes(pl.o)||(!pl.m&&k.f.includes(pl.id)))}
  if(k.o.includes(pl.o)){if(pl.m||pl.w>0)return d<45?1:0;
   // mask off and hands empty: the description came from a masked robber, so an officer has to stand close and stare
   if(d<9&&!shopAt(pl.x,pl.z)){pl.sp=this.t-(pl.spT||0)>2?0:(pl.sp||0)+.28;pl.spT=this.t;if(pl.sp>4)return 1}}
  if(!pl.m&&k.f.includes(pl.id)&&d<(pl.gl?9:22))return 1;return 0}
 needs(){const k=this.G.wanted.k,r=new Set;for(const p of this.G.players.values()){if(k.o.includes(p.o))r.add('o');if(k.f.includes(p.id)&&!p.m)r.add('f');const c=p.car?this.G.cars.get(p.car):null;if(c){if(k.p.includes(c.plate))r.add('p');if(k.c.includes(carSig(c)))r.add('c')}}return r}
 identify(pl){const W=this.G.wanted;pl.sus=this.t;W.seen=this.t;W.lost=0;W.x=pl.x;W.z=pl.z;W.vx=pl.x;W.vz=pl.z;const q=this.desc(pl);this.learn(q);W.pat=540;if(W.s<3){W.s=3;W.t=0;W.heat=Math.max(W.heat,1);this.G.note('w3')}}
 clearWanted(){this.tips.length=0;this.tipT=0;Object.assign(this.G.wanted,newWanted())}
 arrested(){this.clearWanted();for(const p of this.G.peds.values())if(p.ai.mem){p.ai.mem=null;p.ai.sev=0}}

 // ---------- events from crew members ----------
 onEvent(pl,e){const G=this.G,[,t,a,b,c,d,f]=e;if(!pl)return;
  if(t==='hit'){ // a=ped id b=damage c=head
   const p=G.peds.get(a);if(p?.kind==='r'){this.gangs?.hit(pl,p,+b||0)}else if(p&&p.kind!=='b'&&p.st!==4){p.hp=p.kind==='p'?p.hp-b:0;if(p.kind==='p')this.crime(pl,4);if(p.hp<=0){p.st=4;p.v=0;p.ai.dt=this.t;const W=G.wanted;W.heat=clamp(Math.max(W.heat+(p.kind==='p'?.5:0),p.kind==='p'?4:3),0,5);this.crime(pl,p.kind==='p'?4:3,p.x,p.z,40);if(p.kind==='p')this.identify(pl)}else if(p.kind!=='p'&&p.kind!=='g'){this.witness(p,pl,3)}else if(p.kind==='p')this.identify(pl)}}
  else if(t==='npick')this.jobs.pickLock(pl,a);else if(t==='ncam')this.jobs.camera(pl,a);else if(t==='topen')this.jobs.open(pl);else if(t==='tbag')this.jobs.bag(pl);else if(t==='gfact')this.gangs?.flagAct(pl,a,b);else if(t==='gmen'){if(this.gangs)this.gangs.men=a?1:0}
  else if(t==='chit'){this.jobs.touch(a,pl);const q=G.cars.get(a);if(q){q.hp=Math.max(0,q.hp-b);if(q.drv==='n')q.panic=8;if(q.hp<=0&&(q.drv==='n'||q.drv==='p'))this.bail(q,q.drv==='p')}}
  else if(t==='blast'){this.blast(pl,a,b)}
  else if(t==='shot'){this.crime(pl,2,a,b,70);const T=this.jobs.tk;if(T&&dist2(a,b,T.c.x,T.c.z)<30)this.jobs.alert(pl)}
  else if(t==='crime'){this.crime(pl,a)}
  else if(t==='ran'){const p=G.peds.get(a);if(p?.kind==='r'){this.gangs?.hit(pl,p,+b||0)}else if(p&&p.kind!=='b'&&p.st!==4){p.hp-=b;if(p.hp<=0){p.st=4;p.ai.dt=this.t;this.crime(pl,3,p.x,p.z,25)}else this.witness(p,pl,2)}}
  else if(t==='loot'){const l=loot[a];if(l&&!(G.looted[a]>G.now())){G.looted[a]=G.now()+(l.kind==='cash'?720:480);const s=shops[l.shop];const sev=s.type==='bank'?(l.kind==='cash'?4:3):s.type==='jewel'?3:2;const q=this.jobs.picked(s.id);this.robbing(s,pl,sev);if(!q)this.crime(pl,sev);this.jobs.rob(pl,q)}}
  else if(t==='enter'){const q=G.cars.get(a);if(q){if(b===0){if(q.drv==='n'||q.drv==='p')this.bail(q,q.drv==='p');q.drv=pl.id;q.ai=null;q.siren=0;q.keep=0;if(q.own==='cash'){this.jobs.touch(q.id,pl);if(this.jobs.tk)this.jobs.tk.j=null;q.own=''}if(!q.own)this.crime(pl,1);q.on=1}}}
  else if(t==='exit'){const q=G.cars.get(a);if(q&&q.drv===pl.id){q.drv='';q.v*=.4;q.on=0;q.ai=null}}
  else if(t==='mycar'){for(const q of G.cars.values())if(q.own===pl.id)G.cars.delete(q.id);this.addCar(a,b,c,d,f,e[7],{own:pl.id,hp:e[8]??100})}
  else if(t==='paint'){const q=G.cars.get(a);if(q){q.color=b;q.plate=c;q.hp=100}}
  else if(t==='own'){const q=G.cars.get(a);if(q){for(const z of G.cars.values())if(z.own===pl.id&&z!==q)z.own='';q.own=pl.id}}
  else if(t==='drill'){const s=shops[a];if(s&&s.vault&&!(G.vaults[a]>G.now())&&!this.drill){this.drill={s,p:0};this.robbing(s,pl,4);this.crime(pl,4)}}
  else if(t==='bust'||t==='dead'){pl.sus=0;if(![...G.players.values()].some(p=>p.id!==pl.id&&p.hp>0)||t==='bust'){this.arrested();this.calmStreets();if(this.help&&![...G.players.values()].some(p=>p.id!==pl.id&&p.hp>0))this.help.home()}}
  else if(t==='bot'){if(a==='team'){const r=okTeam(b);if(!this.help){this.helpers(r);if(this.help)this.help.boss=pl.id}else if(!r)this.helpers('');else this.help.order('team',r,pl)}else this.help?.order(a,b,pl)}
  else if(t==='btalk'){if(typeof a==='string')this.help?.hear(pl,a.slice(0,100))}
  else if(t==='brev'){const p=G.peds.get(a);if(p?.kind==='b'&&p.st===4&&dist2(p.x,p.z,pl.x,pl.z)<5){p.hp=100;p.st=0}}
  else if(t==='shout'){if(['lie','corner','hands','quiet','all'].includes(a))this.shout(pl,a)}
  else if(t==='face'){const k=G.wanted.k;k.f=k.f.filter(x=>x!==pl.id)}
  else if(t==='chief'){if(pl===G.me||pl.id===G.chiefId())if(G.players.has(a)){G.setChief(a);G.emit('cnote',a)}}
  else if(t==='gtalk'){if((pl.id===G.chiefId()||this.gangs?.hos?.by===pl.id)&&typeof a==='string'&&this.gangs){const x=a.slice(0,100);G.emit('gmsg',-1,x,pl.name||'الرئيس');this.gangs.hear(x,pl)}}
  else if(t==='gpark'){const q=G.cars.get(a);if(q&&q.own===pl.id&&!(q.drv&&q.drv!==pl.id)){if(this.gangs?.hos?.c===a)this.gangs.hos.c=0;G.cars.delete(a)}}
  else if(t==='hdown')this.heli.down();else if(t==='prb'){const p=G.peds.get(a);if(p&&!p.rbd&&p.shop&&dist2(p.x,p.z,pl.x,pl.z)<4&&p.st!==4)this.robPed(pl,p)}
  else if(t==='gsnatch')this.gangs?.snatch(pl,a);else if(t==='ghos')this.gangs?.hostage(pl,a,b);else if(t==='greply'){if(pl.id===G.chiefId())this.gangs?.reply(a,b)}
  else if(t==='gsur')this.gangs?.surrender(pl);else if(t==='gkid')this.gangs?.prisoner(pl,a)
  else if(t==='gact'){if(pl.id===G.chiefId()&&['ally','war','help','pass'].includes(b)&&Number.isInteger(a))this.gangs?.act(a,b)}
  else if(t==='moved'){G.hide=a;G.wanted.newHome=1}
  else if(t==='hack')this.hack(a,b);
  else if(t==='honk'){for(const q of G.cars.values())if(q.drv==='n'&&dist2(q.x,q.z,pl.x,pl.z)<18)q.hurry=3}}
 // rockets only hurt vehicles; crew cars are safe from friendly fire
 blast(pl,x,z){const G=this.G,W=G.wanted;this.jobs.blast(pl,x,z);let n=0;for(const c of G.cars.values()){if(dist2(c.x,c.z,x,z)>5.2||c.own||G.players.has(c.drv)||c.hp<=0)continue;n++;if(c.drv==='p'||c.type===4)W.heat=clamp(Math.max(W.heat,4),0,5);else if(c.drv==='n')W.heat=clamp(Math.max(W.heat,3),0,5);c.hp=0;c.drv='';c.crew=0;c.keep=0;c.siren=0;c.on=0;c.ai=null;c.v=0;c.pk=0;c.boom=this.t;const a=Math.atan2(c.x-x,c.z-z);c.kx=Math.sin(a)*5;c.kz=Math.cos(a)*5}
  for(const p of G.peds.values())if(p.kind!=='p'&&p.kind!=='b'&&p.kind!=='r'&&!p.shop&&p.st!==4&&dist2(p.x,p.z,x,z)<60)this.scare(p,x,z);this.crime(pl,n?4:2,x,z,80);if(n){this.polT=Math.max(this.polT,11);if(W.s<2&&W.s>0)W.t=0}return n}
 bail(q,cop){const s=Math.sin(q.yaw),k=Math.cos(q.yaw);const p=this.addPed(cop?'p':'c',q.x+k*1.6,q.z-s*1.6);p.yaw=q.yaw;if(cop){p.w=1;p.ai={m:'seek',car:q.id}}else{p.ai={m:'flee',fx:q.x,fz:q.z,t:5};}q.drv='';q.ai=null}
 robbing(s,pl,sev){const r=this.rob[s.id]=this.rob[s.id]||{t:0,sev:0,al:0};r.t=this.t;r.sev=Math.max(r.sev,sev);r.o=this.desc(pl);if(!r.start)r.start=this.t}

 // ---------- main step ----------
 update(dt){const G=this.G;this.t+=dt;this.spawnT-=dt;this.acc+=dt;const W=G.wanted;
  if(!this.parked){this.parked=true;for(const s of parkSpots){const[t,c,p]=this.randCar();this.addCar(t===2&&R()<.5?0:t,c,p,s.x,s.z,s.yaw,{pk:1})}}
  if(this.spawnT<0){this.spawnT=.35;this.population()}
  if(this.acc>.22){this.think(this.acc);this.acc=0}
  if(this.drill){const s=this.drill.s;let n=0;for(const p of G.players.values())if(p.hp>0&&dist2(p.x,p.z,...s.vault.p)<7)n++;if(n){this.drill.p+=dt/((G.save.drill?28:38)/(1+.3*(n-1)));if(this.drill.p>1){G.vaults[s.id]=G.now()+720;this.drill=null;G.note('vault')}}else{this.drill.p-=dt*.02;if(this.drill.p<=0)this.drill=null}}
  const cars=[...G.cars.values()];
  for(const c of cars){if(c.drv==='n')this.traffic(c,dt,cars);else if(c.drv==='p')this.policeCar(c,dt,cars);else if(!c.drv){c.on=c.siren=c.keep&&W.s>=2?1:0;if(Math.abs(c.v)>.1||c.px||c.pz||c.kx||c.kz){c.v*=Math.exp(-2.4*dt);const s=Math.sin(c.yaw),k=Math.cos(c.yaw);c.x+=s*c.v*dt;c.z+=k*c.v*dt}}
   if(c.px||c.pz||c.kx||c.kz){c.kx=(c.kx||0)*Math.exp(-3*dt);c.kz=(c.kz||0)*Math.exp(-3*dt);const q={x:c.x+(c.px||0)+c.kx*dt,z:c.z+(c.pz||0)+c.kz*dt};collide(q,.95,.4,1.3);if(!G.players.has(c.drv)){c.x=q.x;c.z=q.z;c.y=groundY(c.x,c.z)}c.px=c.pz=0;if(Math.abs(c.kx)+Math.abs(c.kz)<.05)c.kx=c.kz=0}
   if(c.hit>3&&c.drv==='n')c.v*=.2; // a fender-bender is just an accident: nobody calls the police
   c.hit=0}
  this.heli.step(dt);this.jobs.step(dt,cars);if(this.help)this.help.step(dt,cars);for(const p of[...G.peds.values()])if(p.kind==='p')this.cop(p,dt);else if(p.kind!=='b'&&p.kind!=='r')this.walker(p,dt);if(this.G.play){this.gangs??=new Gangs(this);this.gangs.step(dt)}}

 population(){const G=this.G,ps=[...G.players.values()];if(!ps.length)return;let civ=0,tr=0;const nt=isNight(G.hour),want=Math.round((G.quality===0?16:26)*(nt?.45:1));
  for(const p of G.peds.values()){if(p.kind==='b'||p.cap||p.ai.ck)continue;const[d]=this.near(p.x,p.z);if(p.kind==='c'){if(!p.shop)civ++;if(d>(p.ai.mem?170:115)){if(p.ai.mem){if(p.st!==4)this.tips.push(p.ai.mem);if(p.st!==4&&G.wanted.s===1&&p.ai.m!=='wait')this.report(p.ai.fx??p.x,p.ai.fz??p.z,p.ai.sev||1)}G.peds.delete(p.id)}}else if(p.kind==='p'){if(d>(G.wanted.s>1?190:100))G.peds.delete(p.id)}else if(p.kind==='r'){if(p.st===4&&d>95)G.peds.delete(p.id)}else if(d>95){if(p.ai.mem&&p.st!==4)this.tips.push(p.ai.mem);G.peds.delete(p.id)}if(p.st===4&&this.t-(p.ai.dt??=this.t)>45&&d>18)G.peds.delete(p.id)}
  // a patrol whose officers are all dead disappears, car and all
  {const A={},D={};for(const p of G.peds.values())if(p.kind==='p'&&p.ai.car){if(p.st===4)(D[p.ai.car]=D[p.ai.car]||[]).push(p);else A[p.ai.car]=1}for(const i in D){const c=G.cars.get(+i);if(A[i]||c&&(c.crew>0&&c.drv||G.players.has(c.drv)))continue;if(D[i].every(p=>this.t-(p.ai.dt??=this.t)>3)){for(const p of D[i])G.peds.delete(p.id);if(c&&!c.drv&&!c.own)G.cars.delete(c.id)}}
   for(const c of[...G.cars.values()])if(c.type===4&&c.keep&&!c.drv&&!c.own&&!A[c.id]&&!D[c.id]){c.al=(c.al||0)+.35;if(c.al>6)G.cars.delete(c.id)}else c.al=0}
  for(const c of G.cars.values()){if(c.drv==='n'||c.drv==='p'){const[d]=this.near(c.x,c.z);if(d>(c.drv==='p'?330:230)){G.cars.delete(c.id);continue}if(c.drv==='n')tr++}else if(c.boom&&this.t-c.boom>50){const[d]=this.near(c.x,c.z);if(d>30)G.cars.delete(c.id)}else if(!c.pk&&!c.own&&!c.drv){const[d]=this.near(c.x,c.z);if(d>150)G.cars.delete(c.id)}}
  for(let i=0;i<4&&civ<want;i++){const p=pick(ps),n=[Math.floor(clamp((p.x+LIM)/PITCH+(R()-.5)*2.2,0,N-.01)),Math.floor(clamp((p.z+LIM)/PITCH+(R()-.5)*2.2,0,N-.01))];const s=(R()*4)|0,o=(R()-.5)*74,e=37,x=bc(n[0])+(s===0?e:s===1?-e:o),z=bc(n[1])+(s===2?e:s===3?-e:o);const[d]=this.near(x,z);if(d<(this.t<2?6:38)||d>95)continue;const q=this.addPed('c',x,z);q.ai={m:'walk',b:n,s};civ++}
  if(tr<(G.quality===0?9:15)){for(let i=0;i<3;i++){const p=pick(ps),a=[Math.round(clamp((p.x+LIM)/PITCH+(R()-.5)*3.4,0,N)),Math.round(clamp((p.z+LIM)/PITCH+(R()-.5)*3.4,0,N))],b=pick(this.adj(a));const x=lerp(rc(a[0]),rc(b[0]),.4),z=lerp(rc(a[1]),rc(b[1]),.4);const[d]=this.near(x,z);if(d<(this.t<2?20:75)||d>200)continue;let free=true;for(const c of G.cars.values())if(dist2(c.x,c.z,x,z)<12&&c.drv)free=false;if(!free)continue;const pt=G.wanted.pat>0&&G.wanted.s<2,np=[...G.cars.values()].filter(c=>c.type===4&&c.drv).length,pol=pt?np<5&&R()<.6:!this.free&&G.wanted.s===0&&R()<.07&&!np;const[t,col,pl]=this.randCar();const c=this.addCar(pol?4:t,pol?0:col,pl,x,z,0,{drv:pol?'p':'n',on:1});if(pol)c.patrol=1;c.ai=this.route(a,b,.4);const q=c.ai.pts[0];c.x=q[0];c.z=q[1];c.yaw=Math.atan2(rc(b[0])-rc(a[0]),rc(b[1])-rc(a[1]));c.v=8;break}}
  // people inside shops
  for(const s of shops){if(nt&&s.small){if(s.live&&!this.jobs.op.has(s.id))s.live=false;continue}let d=1e9;for(const p of ps)d=Math.min(d,dist2(p.x,p.z,s.x,s.z));if(d<(s.type==='bank'?62:40)&&!s.live&&!(s.shut>this.t)){s.live=true;const mk=(k,p,yaw,ex)=>{const q=this.addPed(k,p[0],p[1],s.id*31+Math.floor(R()*5000));q.yaw=yaw;q.shop=s.id+1;q.ai={m:'idle',hx:p[0],hz:p[1],hy:yaw};Object.assign(q,ex)};
     if(s.tellers)for(const t of s.tellers)mk('k',t.p,t.yaw);else mk('k',s.clerk.p,s.clerk.yaw);if(s.guards)for(const q of s.guards)mk('g',q.p,q.yaw,{w:0,zone:q.k});const n=this.crowd(s);for(let i=0;i<n;i++){const q=this.freeSpot(s);if(q)mk('c',q,R()*TAU)}s.nx=this.t+8+R()*8}
   else if(d>(s.type==='bank'?98:66)&&s.live){s.live=false;for(const p of G.peds.values())if(p.shop===s.id+1)G.peds.delete(p.id)}
   else if(s.live&&!(s.nx>this.t)){s.nx=this.t+7+R()*8;if(!this.rob[s.id]&&G.wanted.s<2&&d<60&&![...G.players.values()].some(q=>shopAt(q.x,q.z)===s&&(q.w||q.m))){let n=0;for(const p of G.peds.values())if(p.shop===s.id+1&&p.kind==='c'&&p.st!==4)n++;const q=n<this.crowd(s)&&this.freeSpot(s);if(q){const p=this.addPed('c',s.door.x+(R()-.5)*2,s.door.z+(R()-.5)*2);p.shop=s.id+1;p.ai={m:'idle',hx:q[0],hz:q[1],hy:R()*TAU,mv:1,mt:0}}}}}}
 // how many customers a shop has, and a clear place to stand in it
 crowd(s){const lo=this.G.quality===0,k={bank:12,market:9,food:8,jewel:6,exch:6,garage:0,estate:4,guns:5}[s.type]??6;return s.type==='garage'?0:Math.max(3,Math.round((k+(s.id%3)-1)*(lo?.6:1)))}
 freeSpot(s){for(let i=0;i<40;i++){let x,z;if(i<6&&s.spots.length){const q=pick(s.spots);x=q[0]+(R()-.5)*2.4;z=q[1]+(R()-.5)*2.4}else{const a=(R()-.5)*(s.w-2.4),b=(R()-.5)*(s.d-2.4),c=s.T.c,n=s.T.s;x=s.x+a*c+b*n;z=s.z-a*n+b*c}if(shopAt(x,z)!==s)continue;const p={x,z};collide(p,.42);if(dist2(p.x,p.z,x,z)>.04)continue;if(dist2(x,z,s.inside.x,s.inside.z)<1.5||!this.reach(s,x,z))continue;let ok=1;for(const q of this.G.peds.values())if(q.shop===s.id+1&&(dist2(q.x,q.z,x,z)<1.1||q.kind==='k'&&dist2(q.x,q.z,x,z)<1.7||q.ai.hx!=null&&dist2(q.ai.hx,q.ai.hz,x,z)<1)){ok=0;break}if(ok)return[x,z]}return null}
 // customers stay on the public side: the place must be visible from the door side or from a usual standing spot
 reach(s,x,z){if(los(s.inside.x,.6,s.inside.z,x,.6,z))return true;for(const q of s.spots)if(los(q[0],.6,q[1],x,.6,z))return true;return false}
 adj([i,j]){const r=[];if(i>0)r.push([i-1,j]);if(i<N)r.push([i+1,j]);if(j>0)r.push([i,j-1]);if(j<N)r.push([i,j+1]);return r}

 // perception twice a second-ish: weapons in public, shop hold-ups, wanted state machine
 think(dt){const G=this.G,W=G.wanted;W.t+=dt;if(W.pat>0&&W.s<2){W.pat-=dt;if(W.pat<=0){W.pat=0;if(W.s===0){W.k=newKnown();G.note('patoff')}}}
  // nobody leaves a shop that is being robbed: everyone stands with hands on head until the robbers are gone
  for(const p of G.peds.values()){if(!p.shop||p.st===4||p.kind==='p')continue;const q=this.held(p);if(p.kind==='g'){this.guard(p,q,dt);continue}if(q){p.ai.m='hands';p.ai.t=3.5;p.w=0;p.aim=0;this.witness(p,q,q.w>0?2:1,4)}}
  for(const pl of G.players.values()){if(pl.hp<=0)continue;const armed=pl.w>0&&!pl.car;const fx=Math.sin(pl.yaw),fz=Math.cos(pl.yaw);
   if(armed)for(const p of G.peds.values()){if(p.kind==='p'||p.kind==='b'||p.kind==='r'||p.st===4||p.ai.m==='hands'&&p.shop)continue;const dx=p.x-pl.x,dz=p.z-pl.z,d=Math.hypot(dx,dz);if(d>22)continue;const facing=(dx*fx+dz*fz)/(d||1);if(!los(p.x,p.y+1.6,p.z,pl.x,pl.y+1.4,pl.z))continue;
     const inShop=p.shop&&p.ai.m!=='flee';if(((pl.aim&&facing>.86&&d<16)||(inShop&&p.kind!=='g'&&d<13&&pl.aim))){if(p.kind==='g'&&!p.ai.sub&&R()<.25&&d>4){p.ai.m='fight';continue}p.ai.m='hands';p.ai.t=2.6+R()*2;p.ai.sub=1;this.witness(p,pl,p.shop?2:1,d)}
     else if(p.kind==='g'){if(p.ai.m==='idle'&&!p.shop){p.ai.m='fight';this.witness(p,pl,2,d)}}else if(p.ai.m==='walk'||p.ai.m==='idle'){this.witness(p,pl,1,d)}}
   const s=armed?shopAt(pl.x,pl.z):null;if(s&&['garage'].indexOf(s.type)<0){this.robbing(s,pl,s.type==='bank'?3:2)}}
  // silent alarms: staff press the button when nobody is pointing a gun at them
  for(const id in this.rob){const r=this.rob[id],s=shops[id];if(this.t-r.t>40){delete this.rob[id];continue}if(r.al||this.off[id]>this.t)continue;const st=[...G.peds.values()].filter(p=>p.shop===s.id+1&&p.kind==='k'&&p.st!==4);if(!st.length)continue;const held=st.some(p=>p.st===0);r.p=(r.p||0)+dt*(held?1/7:1/38)*(r.hush>this.t?.35:1);if(r.p>1){r.al=1;if(r.o)this.tips.push({...r.o,p:null});G.note('alarm',s.id);this.report(s.door.x,s.door.z,r.sev)}}
  // wanted state machine
  if(W.s===1){const calling=[...G.peds.values()].some(p=>p.ai.mem&&p.st!==4&&(p.ai.m==='call'||p.ai.m==='flee'||p.ai.m==='hands'));if(!calling&&W.t>14){const pat=W.pat,k=W.k,x=W.x,z=W.z;this.clearWanted();if(pat>0){W.pat=pat;W.k=k;W.x=x;W.z=z}else G.note('w0')}}
  else if(W.s>=2){
   // out of sight the officers keep asking: every statement or shop camera reaches them in turn
   if(this.tips.length&&W.t>14){this.tipT+=dt;const near=[...G.players.values()].some(p=>dist2(p.x,p.z,W.sx,W.sz)<95);if(this.tipT>(near?22:9)){this.tipT=0;G.note('ask');this.learn(this.tips.shift());W.q=1;if(W.s===2)W.t=14}}
   W.lost=this.t-(W.seen||0);const n=this.needs();
   if(W.s===2){if((W.t>95||(W.t>32&&W.q&&!this.tips.length&&n.size===0&&W.lost>20))&&this.t-(W.lastC||0)>45){W.s=1;W.t=0}const enough=W.k.o.length+W.k.c.length+W.k.p.length;if(enough>=2&&W.q){W.s=3;W.t=0;G.note('w3b')}}
   if(W.s===3){const own=[...G.cars.values()].filter(c=>c.own&&W.k.p.includes(c.plate));if(own.length||W.k.f.length){W.addr+=dt/(own.length?70:55);if(W.addr>=1){W.s=4;W.k.h=G.hide;W.newHome=0;W.t=0;W.heat=Math.max(W.heat,3);G.note('w4')}}
     if((W.lost>12&&n.size===0)||W.lost>150+W.heat*25){W.s=1;W.t=4;W.addr=0;W.pat=Math.max(W.pat||0,420);W.heat=Math.max(1,W.heat-2);this.tips.length=0;G.note('pat');this.calm()}}
   if(W.s===4){this.trk=(this.trk||0)-dt;if(this.trk<0){this.trk=7;const p=pick([...G.players.values()].filter(p=>p.hp>0));if(p){W.x=p.x;W.z=p.z}}if(W.newHome&&n.size===0&&W.lost>8){W.s=1;W.t=4;W.k.h=-1;W.addr=0;W.pat=Math.max(W.pat||0,420);W.heat=1;G.note('pat');this.calm()}}
   this.dispatch(dt)}
  if(W.s<2)for(const c of G.cars.values())if(c.type===4&&c.drv==='p'){c.siren=0;if(!c.ai?.pts)c.ai=null}}
 calm(){for(const p of this.G.peds.values())if(p.kind==='p'){p.ai.m='seek';p.ai.tg=null}}
 dispatch(dt){const G=this.G,W=G.wanted;this.polT-=dt;if(this.polT>0)return;this.polT=5;let n=0;for(const c of G.cars.values())if(c.type===4&&c.drv==='p')n++;let cops=0;for(const p of G.peds.values())if(p.kind==='p'&&p.st!==4)cops++;const want=[0,0,Math.min(3,Math.ceil(W.heat/2)+1),Math.min(5,1+Math.ceil(W.heat*.8)),6][W.s];if(n>=want||cops>12)return;
  // come from a junction out of sight
  const L=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const d=dist2(rc(i),rc(j),W.x,W.z);const[e]=this.near(rc(i),rc(j));if(e>105&&d>110&&d<290)L.push([d+R()*60,i,j])}L.sort((a,b)=>a[0]-b[0]);if(!L.length)return;const q=L[Math.floor(R()*Math.min(4,L.length))];const a=[q[1],q[2]];const c=this.addCar(4,0,Math.floor(R()*9e5),rc(a[0]),rc(a[1]),0,{drv:'p',on:1,siren:1,crew:2});c.yaw=Math.atan2(W.x-c.x,W.z-c.z)}

 // ---------- walkers ----------
 go(p,tx,tz,sp,dt){const G=this.G;const A=roomAt(p.x,p.z),B=roomAt(tx,tz);if(A!==B){const r=A||B,bk=p.ai.bk&&r.backIn,ins=bk||r.inside,out=bk?r.back:r.door;if(A){if(dist2(p.x,p.z,ins.x,ins.z)>1.1&&!p.ai.dr){tx=ins.x;tz=ins.z}else{p.ai.dr=1;tx=out.x;tz=out.z}}else{if(dist2(p.x,p.z,out.x,out.z)>1.4&&!p.ai.dr){tx=out.x;tz=out.z}else{p.ai.dr=1;tx=ins.x;tz=ins.z}}}else p.ai.dr=0;
  let dx=tx-p.x,dz=tz-p.z;const d=Math.hypot(dx,dz);if(d<.35){p.v=damp(p.v,0,8,dt);return true}let yaw=Math.atan2(dx,dz);if(p.ai.side>0){p.ai.side-=dt;yaw+=p.ai.sd*1.35}p.yaw=dampAng(p.yaw,yaw,7,dt);p.v=damp(p.v,Math.min(sp,d*3+.4),5,dt);const ox=p.x,oz=p.z;p.x+=Math.sin(p.yaw)*p.v*dt;p.z+=Math.cos(p.yaw)*p.v*dt;collide(p,.32);p.y=groundY(p.x,p.z);if(Math.hypot(p.x-ox,p.z-oz)<p.v*dt*.35&&!(p.ai.side>0)){p.ai.side=.5+R()*.7;p.ai.sd=R()<.5?-1:1}return d<.8}
 walker(p,dt){const a=p.ai;if(p.st===4)return;const G=this.G;
  if(a.m==='walk'){if(!a.wp||this.go(p,a.wp[0],a.wp[1],1.25+(p.seed%7)*.06,dt)){a.b=a.b||[Math.floor((p.x+LIM)/PITCH),Math.floor((p.z+LIM)/PITCH)];const C=a.cn;const e=36.8+(p.seed%5)*.1;const cs=[[1,1],[1,-1],[-1,-1],[-1,1]];let n;if(C==null){let b=1e9;cs.forEach((q,i)=>{const d=dist2(p.x,p.z,bc(a.b[0])+q[0]*e,bc(a.b[1])+q[1]*e);if(d<b&&d>1){b=d;n=i}});a.dir=R()<.5?1:3}else{if(R()<.38){const q=cs[C],ax=R()<.5?0:1,nb=[...a.b];nb[ax]+=q[ax];if(nb[ax]>=0&&nb[ax]<NB){a.b=nb;const m=[...q];m[ax]*=-1;n=cs.findIndex(k=>k[0]===m[0]&&k[1]===m[1])}}if(n==null)n=(C+a.dir)%4}a.cn=n;a.wp=[bc(a.b[0])+cs[n][0]*e,bc(a.b[1])+cs[n][1]*e]}p.st=0}
  else if(a.m==='idle'){if(p.kind==='c'&&p.shop){a.mt=(a.mt??4+R()*14)-dt;if(a.mv){a.mv+=dt;if(this.go(p,a.hx,a.hz,1.15,dt)||a.mv>14){a.mv=0;a.mt=6+R()*14}p.st=0;return}if(a.mt<0){a.mt=8+R()*12;const s=shops[p.shop-1],q=this.freeSpot(s);if(q&&los(p.x,.6,p.z,q[0],.6,q[1])){a.hx=q[0];a.hz=q[1];a.hy=R()*TAU;a.mv=1}}}p.v=damp(p.v,0,8,dt);p.st=0;p.yaw=dampAng(p.yaw,a.hy+Math.sin(this.t*.3+p.id)*.3,2,dt)}
  else if(a.m==='flee'){p.st=0;a.t-=dt;const dx=p.x-a.fx,dz=p.z-a.fz,d=Math.hypot(dx,dz)||1;const rm=roomAt(p.x,p.z);if(rm)this.go(p,rm.door.x+dx/d,rm.door.z+dz/d,4.6,dt);else this.go(p,p.x+dx/d*9,p.z+dz/d*9,4.7,dt);if(a.t<0&&!rm){if(a.mem){a.m='call';a.t=5.5+R()*2.5;a.at=1}else{a.m='walk';a.wp=null;a.cn=null;a.b=null;if(Math.abs(p.x)>LIM-9||Math.abs(p.z)>LIM-9)G.peds.delete(p.id)}}}
  else if(a.m==='call'){p.st=2;p.v=damp(p.v,.0,6,dt);if(this.jam<this.t)a.t-=dt;if(a.t<0){this.report(a.fx??p.x,a.fz??p.z,a.sev||1);a.m='wait';a.t=60;p.st=0}}
  else if(a.m==='wait'){p.st=a.q?7:0;p.v=damp(p.v,0,6,dt);a.t-=dt;if(a.t<0||(!a.mem&&!a.q)){a.m=p.shop&&shopAt(p.x,p.z)?'idle':'walk';a.wp=null;a.cn=null;a.b=null;a.mem=null}}
  else if(a.m==='hands'){a.t-=dt;if(a.pos==='corner'&&a.cp&&(a.ct=(a.ct||0)+dt)<8&&dist2(p.x,p.z,...a.cp)>.6&&a.t>0){p.st=9;this.go(p,...a.cp,2.6,dt);return}p.st=a.pos==='lie'?11:p.shop?9:1;p.v=damp(p.v,0,9,dt);if(a.t<0)a.pos=null;if(p.st===11&&a.t>0)return;const[,b]=this.near(p.x,p.z);if(b)p.yaw=dampAng(p.yaw,Math.atan2(b.x-p.x,b.z-p.z),5,dt);if(a.t<0){p.st=0;if(p.kind==='g'){a.m='idle';a.mem=null}else if(p.kind==='k'&&a.mem){a.m='call';a.t=4+R()*3;a.fx=p.x;a.fz=p.z}else if(p.kind==='c'){a.m='flee';a.t=3;a.fx=b?.x??p.x;a.fz=b?.z??p.z}else{a.m='idle'}}}
  else if(a.m==='cower'){p.st=3;p.v=damp(p.v,0,9,dt);a.t-=dt;if(a.t<0){a.m=p.shop?'idle':'flee';a.t=4;p.st=0}}
  else if(a.m==='fight'){let[d,b]=this.near(p.x,p.z);if(b&&b.hp<=0){b=null;d=1e9}const s=p.shop&&shops[p.shop-1];if(s||p.tk)for(const t of this.help?.free()||[])if(t.p.w>0&&(!s||shopAt(t.p.x,t.p.z)===s)){const e=dist2(t.p.x,t.p.z,p.x,p.z);if(e<d-2){d=e;b=t.p}}p.w=1;if(!b||d>30){a.m='idle';p.w=0;p.aim=0;return}if((s||p.tk)&&!los(p.x,p.y+1.5,p.z,b.x,b.y+1.3,b.z)){p.aim=0;p.v=damp(p.v,0,8,dt);p.yaw=dampAng(p.yaw,Math.atan2(b.x-p.x,b.z-p.z),5,dt);return}this.shootAt(p,b,d,dt,s?.17:p.tk?.2:.5)}
  else{a.m=p.shop?'idle':'walk';a.hy??=p.yaw}}
 shootAt(p,b,d,dt,skill){const G=this.G;p.yaw=dampAng(p.yaw,Math.atan2(b.x-p.x,b.z-p.z),9,dt);p.aim=1;p.v=damp(p.v,0,8,dt);p.pitch=Math.atan2((b.y+1)-(p.y+1.4),d);const a=p.ai;a.fire=(a.fire??(.7+R()*.6))-dt;if(a.fire<0&&los(p.x,p.y+1.5,p.z,b.x,b.y+(b.cr?.7:1.3),b.z)){a.n=(a.n||0)+1;a.fire=a.n%(p.w===2?4:3)===0?.9+R()*.9:p.w===2?.13:.33;let h=skill*clamp(1.15-d/48,.08,.85)*(b.v>4?.55:1)*(b.cr?.7:1)*(b.car?.5:1);const hit=R()<h;const ex=hit?0:(R()-.5)*2.2,ez=hit?0:(R()-.5)*2.2;G.emit('fire',p.id,+(b.x+ex).toFixed(1),+(b.y+1.1+ex*.3).toFixed(1),+(b.z+ez).toFixed(1));if(hit){if(b.kind==='b'){b.hp-=9;if(b.hp<=0){b.st=4;b.v=0}}else if(b.kind){b.hp-=16;if(b.hp<=0&&b.st!==4){b.st=4;b.v=0;b.aim=0;b.ai.dt=this.t}}else G.emit('dmg',b.id,p.w===2?9:7)}}}

 // ---------- police on foot ----------
 cop(p,dt){const G=this.G,W=G.wanted,a=p.ai;if(p.st===4)return;p.w=p.w||1;a.see=(a.see??R()*.3)-dt;
  if(a.see<0){a.see=.28;let best=null,bd=1e9;for(const pl of G.players.values()){if(pl.hp<=0||pl.busted)continue;const dx=pl.x-p.x,dz=pl.z-p.z,d=Math.hypot(dx,dz);if(d>(pl.cr?34:58))continue;const fov=(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw))/(d||1);const hot=pl.sus&&this.t-pl.sus<7;if(fov<(hot?-.6:.1)&&d>5)continue;if(!los(p.x,p.y+1.6,p.z,pl.x,pl.y+(pl.cr?.8:1.4),pl.z))continue;
     const scene=W.s>=2&&dist2(pl.x,pl.z,W.sx,W.sz)<32&&(pl.w>0||pl.m||(pl.b&&d<14));const public_=(pl.w>0||(pl.m&&d<18))&&!pl.car&&d<38;if(hot||scene||public_||((W.s>=2||W.pat>0)&&this.match(pl,d))||(W.s===4&&d<30)){this.identify(pl);if(public_&&pl.w>0)W.heat=Math.max(W.heat,2);if(d<bd){bd=d;best=pl}}}
   a.tg=best?best.id:null;if(best)a.ls=[best.x,best.z]}
  const tg=a.tg&&G.players.get(a.tg);
  if(tg&&tg.hp>0){const d=dist2(p.x,p.z,tg.x,tg.z);if(a.wit){a.wit.ai.q=0;a.wit=null}const lethal=W.heat>=2||tg.w>0;if(W.heat>=4)p.w=2;
   if(tg.st===1||(!lethal&&!tg.car)){p.aim=d<14?1:0;if(this.go(p,tg.x,tg.z,5.4,dt)||d<1.7){}if(d<2.1&&!tg.car){a.cuff=(a.cuff||0)+dt;if(a.cuff>.7){a.cuff=0;G.emit('cuff',tg.id)}}else a.cuff=0}
   else{const ideal=tg.car?22:15;if(d>ideal){p.aim=0;this.go(p,tg.x,tg.z,5.2,dt);if(d<34&&R()<dt*1.4)a.stop=1.4}if(d<=ideal||a.stop>0){a.stop=(a.stop||0)-dt;this.shootAt(p,tg,d,dt,.32+W.heat*.055)}if(tg.hp<28&&d<2.4){G.emit('cuff',tg.id)}}
   return}
  if((this.help||this.gangs)&&W.s>=3){let b=null,bd=26;for(const q of[...(this.help?this.help.free().map(t=>t.p):[]),...(this.gangs?.allies()||[])]){if(!q||q.st===4||!q.w)continue;const d=dist2(q.x,q.z,p.x,p.z);if(d<bd&&los(p.x,p.y+1.6,p.z,q.x,q.y+1.3,q.z)){bd=d;b=q}}if(b){this.shootAt(p,b,bd,dt,.3);return}}
  p.aim=0;p.pitch=0;
  if(a.ck){p.st=0;if(dist2(p.x,p.z,a.ck[0],a.ck[1])>.8)this.go(p,a.ck[0],a.ck[1],3,dt);else{p.v=damp(p.v,0,8,dt);p.yaw=dampAng(p.yaw,a.ck[2],5,dt)}return}
  if(W.s<2){p.st=0;if(!a.hm){const cs=[...G.cars.values()].find(c=>c.type===4&&!c.drv&&dist2(c.x,c.z,p.x,p.z)<60);a.hm=cs?cs.id:-1}const c=G.cars.get(a.hm);if(c&&!c.drv){if(this.go(p,c.x,c.z,1.7,dt)||dist2(p.x,p.z,c.x,c.z)<2.6){G.peds.delete(p.id);if(![...G.peds.values()].some(q=>q.kind==='p'&&q.ai.hm===c.id)){c.drv='p';c.patrol=1;c.on=1;c.ai=null}}}else{a.wd=(a.wd||0)-dt;if(a.wd<0||!a.g){a.wd=6;a.g=[p.x+(R()-.5)*30,p.z+(R()-.5)*30]}this.go(p,...a.g,1.5,dt)}return}
  a.hm=0;
  // back to the patrol car when the suspect is far away
  {const c=G.cars.get(a.car);if(c&&!c.drv&&c.hp>0&&dist2(p.x,p.z,W.x,W.z)>58&&dist2(p.x,p.z,c.x,c.z)<45){if(a.wit){a.wit.ai.q=0;a.wit=null}if(this.go(p,c.x,c.z,5.2,dt)||dist2(p.x,p.z,c.x,c.z)<2.8){G.peds.delete(p.id);c.crew=(c.crew||0)+1;c.keep=0;c.drv='p';c.ai=null;c.wait=2.2}return}}
  // chase the last place a suspect was seen
  if(W.s>=3&&W.lost<9&&!a.wit){this.go(p,W.x+Math.sin(p.id*2)*3,W.z+Math.cos(p.id*2)*3,5,dt);return}
  // ask witnesses
  if(!a.wit){a.lk=(a.lk||0)-dt;if(a.lk<0){a.lk=1;let b=null,bd=46;for(const q of G.peds.values())if(q.ai.mem&&q.st!==4&&!q.ai.q&&(q.kind==='c'||q.kind==='k'||q.kind==='g')&&q.ai.m!=='flee'){const d=dist2(p.x,p.z,q.x,q.z);if(d<bd){bd=d;b=q}}if(b){a.wit=b;b.ai.q=1;a.qt=0}}}
  if(a.wit){const q=a.wit;if(q.st===4||!G.peds.has(q.id)||!q.ai.mem){q.ai.q=0;a.wit=null;p.st=0;return}const d=dist2(p.x,p.z,q.x,q.z);q.ai.t=Math.max(q.ai.t||0,8);if(d>1.7){p.st=0;this.go(p,q.x,q.z,4.2,dt)}else{p.v=damp(p.v,0,9,dt);p.st=7;q.st=7;q.v=0;p.yaw=dampAng(p.yaw,Math.atan2(q.x-p.x,q.z-p.z),6,dt);q.yaw=dampAng(q.yaw,Math.atan2(p.x-q.x,p.z-q.z),6,dt);if(!a.qt)G.note('ask');a.qt+=dt;if(a.qt>6.5){this.learn(q.ai.mem);W.q=1;W.t=0;q.ai.mem=null;q.ai.q=0;q.st=0;q.ai.m=q.shop?'idle':'walk';q.ai.wp=null;q.ai.cn=null;q.ai.b=null;a.wit=null;p.st=0}}return}
  p.st=0;a.wd=(a.wd||0)-dt;if(!a.g||a.wd<0){a.wd=5+R()*4;const r=W.s>=3?34:14;const cx=W.s>=3?W.x:W.sx,cz=W.s>=3?W.z:W.sz;a.g=[cx+(R()-.5)*r*2,cz+(R()-.5)*r*2]}if(this.go(p,...a.g,W.s>=3?3.6:2.6,dt))a.g=null}

 // ---------- cars on the road network ----------
 lane(a,b,o){const dx=Math.sign(b[0]-a[0]),dz=Math.sign(b[1]-a[1]);return{dx,dz,ox:-dz*o,oz:dx*o}}
 route(a,b,f=0){const L=this.lane(a,b,3.0),A=[rc(a[0])+L.ox,rc(a[1])+L.oz],B=[rc(b[0])+L.ox,rc(b[1])+L.oz],p=[];const s=f?f*PITCH:12.5;for(let d=s;d<=PITCH-12.5;d+=8)p.push([A[0]+L.dx*d,A[1]+L.dz*d]);p.push([B[0]-L.dx*12.5,B[1]-L.dz*12.5]);return{a,b,pts:p,i:0,ax:L.dx?0:1}}
 nextRoute(r,far){let o=this.adj(r.b).filter(n=>n[0]!==r.a[0]||n[1]!==r.a[1]);if(far){const q=o.filter(n=>!shops.some(s=>s.type==='bank'&&dist2(s.door.x,s.door.z,(rc(n[0])+rc(r.b[0]))/2,(rc(n[1])+rc(r.b[1]))/2)<58));if(q.length)o=q}const c=pick(o),n=this.route(r.b,c),p0=r.pts[r.pts.length-1],p2=n.pts[0];const L1=this.lane(r.a,r.b,3),L2=this.lane(r.b,c,3);const m=[L1.dx?p2[0]:p0[0],L1.dx?p0[1]:p2[1]];const same=L1.dx===L2.dx&&L1.dz===L2.dz;const t=[];for(let i=1;i<6;i++){const u=i/6;t.push(same?[lerp(p0[0],p2[0],u),lerp(p0[1],p2[1],u)]:[(1-u)*(1-u)*p0[0]+2*u*(1-u)*m[0]+u*u*p2[0],(1-u)*(1-u)*p0[1]+2*u*(1-u)*m[1]+u*u*p2[1]])}n.pts=[...t,...n.pts];n.turn=same?0:t.length;return n}
 traffic(c,dt,cars){const G=this.G;if(!c.ai?.pts){const i=Math.round((c.x+LIM)/PITCH),j=Math.round((c.z+LIM)/PITCH),a=[clamp(i,0,N),clamp(j,0,N)];c.ai=this.route(a,pick(this.adj(a)))}
  const r=c.ai;let q=r.pts[r.i];while(dist2(c.x,c.z,q[0],q[1])<3.6){r.i++;if(r.i>=r.pts.length){c.ai=this.nextRoute(r,c.type===6);return}q=r.pts[r.i]}
  const pan=c.panic>0;if(pan)c.panic-=dt;let tv=pan?17:c.patrol?9:11.5;if(r.turn&&r.i<=r.turn)tv=Math.min(tv,6.5);
  const s=Math.sin(c.yaw),k=Math.cos(c.yaw),L=TYPES[c.type].L/2;
  // red light
  if(!pan){const e=r.pts[r.pts.length-1],d=(e[0]-c.x)*s+(e[1]-c.z)*k-L+1;const gr=Math.floor(this.t/11)%2===r.ax&&this.t%11<8.6;if(!gr&&r.i>(r.turn||0)&&d>-.5&&d<16)tv=Math.min(tv,Math.max(0,d*.8-.4))}
  if(!pan&&this.jobs.cp)for(const p of this.jobs.cp.P)if(Math.abs(p.x-c.x)<16&&Math.abs(p.z-c.z)<16)tv=Math.min(tv,3.2);
  const block=(x,z,rad)=>{const dx=x-c.x,dz=z-c.z,f=dx*s+dz*k-L,l=Math.abs(dx*k-dz*s);if(f>-.5&&f<4+c.v*.95&&l<1.15+rad)tv=Math.min(tv,Math.max(0,(f-1.8-rad*.5)*.9))};
  for(const o of cars)if(o!==c&&Math.abs(o.x-c.x)<26&&Math.abs(o.z-c.z)<26)block(o.x,o.z,Math.abs(angDiff(o.yaw,c.yaw))>.6&&Math.abs(angDiff(o.yaw,c.yaw))<2.5?2:.75);if(!pan){for(const o of G.peds.values())if(Math.abs(o.x-c.x)<18&&Math.abs(o.z-c.z)<18&&o.st!==4)block(o.x,o.z,.35);for(const o of G.players.values())if(!o.car)block(o.x,o.z,.5)}
  c.stk=c.v<.4?(c.stk||0)+dt:0;if(c.stk>14){c.stk=0;c.ghost=2}if(c.ghost>0){c.ghost-=dt;tv=5}
  c.brake=c.v>tv+.6?1:0;c.v=c.v>tv?Math.max(tv,c.v-9*dt):Math.min(tv,c.v+3.4*dt);
  const w=angDiff(c.yaw,Math.atan2(q[0]-c.x,q[1]-c.z));c.steer=damp(c.steer||0,clamp(w*1.5,-1,1),9,dt);c.yaw+=clamp(c.v*Math.tan(c.steer*.75)/(TYPES[c.type].wb*2),-1.8,1.8)*dt;c.x+=Math.sin(c.yaw)*c.v*dt;c.z+=Math.cos(c.yaw)*c.v*dt;c.y=0;c.on=1}
 policeCar(c,dt,cars){const G=this.G,W=G.wanted;
  c.see=(c.see||0)-dt;if(c.see<0){c.see=.3;for(const pl of G.players.values()){if(pl.hp<=0||pl.busted)continue;const d=dist2(c.x,c.z,pl.x,pl.z);if(d>62)continue;const hot=pl.sus&&this.t-pl.sus<7,pub=(pl.w>0||(pl.m&&d<22))&&!pl.car&&d<40;if((hot||pub||((W.s>=2||W.pat>0)&&this.match(pl,d)))&&los(c.x,1.5,c.z,pl.x,pl.y+1.2,pl.z)){this.identify(pl);if(pub&&pl.w)W.heat=Math.max(W.heat,2)}}}
  if(this.stall>this.t){drive(c,{gas:Math.abs(c.v)>1?-1:0,steer:0,hand:0},dt,cars);c.siren=Math.floor(this.t*3)%4===0?1:0;c.on=0;return}
  if(W.s<2){c.siren=0;this.traffic(c,dt,cars);return}
  if(c.patrol){c.patrol=0;c.crew=2;c.ai=null}c.siren=1;c.on=1;let tx=W.x,tz=W.z,tg=null,td=1e9;for(const pl of G.players.values())if(pl.sus&&this.t-pl.sus<3.5&&pl.hp>0){const d=dist2(c.x,c.z,pl.x,pl.z);if(d<td){td=d;tg=pl}}if(tg){tx=tg.x;tz=tg.z}
  if(c.wait>0){c.wait-=dt;c.v=0;return}
  const d=dist2(c.x,c.z,tx,tz),tcar=tg&&tg.car?G.cars.get(tg.car):null,tslow=!tcar||Math.abs(tcar.v)<3;
  // let the officers out
  const gp=this.curb(tx,tz),atCurb=dist2(c.x,c.z,gp[0],gp[1])<13&&d<95;
  if(c.crew>0&&(d<(tg?20:17)||atCurb)&&tslow){c.ai=null;drive(c,{gas:Math.abs(c.v)>1?-1:0,steer:0,hand:1},dt,cars);if(Math.abs(c.v)<2.2){const s=Math.sin(c.yaw),k=Math.cos(c.yaw);for(let i=0;i<c.crew;i++){const o=(i?-1:1)*1.7;const p=this.addPed('p',c.x+k*o,c.z-s*o,W.heat>=4?1:2);p.yaw=c.yaw;p.w=W.heat>=3?2:1;p.swat=W.heat>=4?1:0;p.ai={m:'seek',car:c.id}}c.crew=0;c.drv='';c.siren=1;c.keep=1;c.v=0}return}
  // steering target: straight at them when close and visible, else along the road grid
  c.nav=(c.nav||0)-dt;let px,pz,sp=27;if(d<38&&los(c.x,1.2,c.z,tx,1.2,tz)){px=tx;pz=tz;c.ai=null;if(!tcar)sp=12;else{px+=Math.sin(tcar.yaw)*tcar.v*.4;pz+=Math.cos(tcar.yaw)*tcar.v*.4;sp=40}}
  else{if(!c.ai?.path||c.nav<0){c.nav=2.5;c.ai={path:this.path(c.x,c.z,tx,tz,c.yaw),i:0}}const P=c.ai.path;let q=P[c.ai.i];while(q&&dist2(c.x,c.z,q[0],q[1])<7&&c.ai.i<P.length-1)q=P[++c.ai.i];if(!q){px=tx;pz=tz}else{px=q[0];pz=q[1];const n=P[c.ai.i+1];if(n){const a=Math.abs(angDiff(Math.atan2(px-c.x,pz-c.z),Math.atan2(n[0]-px,n[1]-pz)));const e=dist2(c.x,c.z,px,pz);if(a>.5&&e<30)sp=Math.min(sp,9+e*.45)}}}
  if(c.rev>0){c.rev-=dt;drive(c,{gas:-1,steer:c.rs,hand:0},dt,cars);return}
  const w=angDiff(c.yaw,Math.atan2(px-c.x,pz-c.z));if(Math.abs(c.v)<1.2){c.stk=(c.stk||0)+dt;if(c.stk>1.6){c.stk=0;c.rev=1.3;c.rs=w>0?-1:1;c.nav=0}}else c.stk=0;
  if(Math.abs(w)>1)sp=Math.min(sp,8);drive(c,{gas:c.v<sp?1:c.v>sp+3?-1:0,steer:clamp(w*2.2,-1,1),hand:Math.abs(w)>1.3&&c.v>9?1:0},dt,cars)}
 // closest point of the road network to a target inside a block
 curb(tx,tz){const fx=(tx+LIM)/PITCH,fz=(tz+LIM)/PITCH,rx=clamp(Math.round(fx),0,N),rz=clamp(Math.round(fz),0,N);return Math.abs(fx-rx)<Math.abs(fz-rz)?[rc(rx),clamp(tz,-LIM,LIM)]:[clamp(tx,-LIM,LIM),rc(rz)]}
 // breadth-first over junctions, then right-hand lane points
 path(x,z,tx,tz,yaw){const nd=(x,z)=>[clamp(Math.round((x+LIM)/PITCH),0,N),clamp(Math.round((z+LIM)/PITCH),0,N)];const a=nd(x,z);
  // goal: the junction pair around the closest road to the target
  const fx=(tx+LIM)/PITCH,fz=(tz+LIM)/PITCH,rx=Math.round(fx),rz=Math.round(fz),onX=Math.abs(fx-rx)<Math.abs(fz-rz);const g=nd(tx,tz);const prev=new Map,k=n=>n[0]*20+n[1];const Q=[a];prev.set(k(a),null);while(Q.length){const n=Q.shift();if(n[0]===g[0]&&n[1]===g[1])break;for(const m of this.adj(n).sort(()=>R()-.5))if(!prev.has(k(m))){prev.set(k(m),n);Q.push(m)}}
  const S=[];let n=g;while(n){S.unshift(n);n=prev.get(k(n))}const P=[];if(S.length>1){const p=[rc(S[0][0]),rc(S[0][1])],q=[rc(S[1][0]),rc(S[1][1])];const back=(x-p[0])*(q[0]-p[0])+(z-p[1])*(q[1]-p[1])>600;if(back)S.shift()}
  for(let i=0;i<S.length;i++){const c=S[i],m=S[i+1];if(m){const L=this.lane(c,m,2.4);P.push([rc(c[0])+L.ox+L.dx*7,rc(c[1])+L.oz+L.dz*7]);P.push([rc(m[0])+L.ox-L.dx*9,rc(m[1])+L.oz-L.dz*9])}else P.push([rc(c[0]),rc(c[1])])}
  P.push(onX?[rc(clamp(rx,0,N)),clamp(tz,-LIM,LIM)]:[clamp(tx,-LIM,LIM),rc(clamp(rz,0,N))]);return P}}
