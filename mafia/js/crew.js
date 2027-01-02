// Computer-controlled helpers, up to six. The crew picks how many and what each one does; they have a van of their own
import {clamp,damp,dampAng,angDiff,dist2,collide,los,money} from './util.js';
import {shops,loot,hideouts,groundY,shopAt,hideAt,LIM,NB,rc,outside,ramp} from './city.js';
import {TYPES,drive} from './cars.js';
import {answer} from './talk.js';
const R=Math.random;
export const HACKS={alarm:'طفّى إنذار المحل وكاميراته',jam:'قطع الاتصالات، محد يقدر يتصل بالشرطة',stall:'عطّل سيارات الشرطة',decoy:'أرسل الشرطة لمكان غلط',wipe:'مسح لوحتكم ووجيهكم من سجل الشرطة',vault:'سرّع فتح الخزنة'};
export const BOTN=['سالم','ماجد','نواف','فهد','راكان','تركي'],BOTMAX=6;export const LOOK=[[8,2],[10,1],[2,3],[11,0],[6,2],[9,1]],SPOT=[[-2.4,-1.5],[2.6,-1],[-.4,-3],[1.4,-2.7],[-1.8,-3.1],[2.2,.6]];
export const okTeam=t=>typeof t==='string'?t.replace(/[^swhj]/g,'').slice(0,BOTMAX):'';
export class Helpers{constructor(sim,roles,from){this.sim=sim;const G=this.G=sim.G;this.mode=from?.m||'follow';this.ride=from?.r?1:0;this.hcd=8;this.boss=from?.b||G.me.id;this.team=[];this.quiet={};const H=hideouts[G.hide];
  let c=null;for(const q of G.cars.values())if(q.own==='bots'){if(from&&!c)c=q;else G.cars.delete(q.id)}this.car=c||sim.addCar(5,1,77012,H.car[0]-(H.house?6:0),H.car[1]+(H.house?3:7),H.carYaw,{own:'bots'});if(c){c.rem=0;c.ai=null;c.drv=c.drv&&G.players.has(c.drv)?c.drv:''}
  // a new room owner carries on with the helpers exactly as they were
  this.hold=null;if(from)for(const v of from.t){const t=this.make(v.role,v.i);t.hp=v.hp;this.team.push(t);if(v.in){t.in=G.cars.has(v.in)?v.in:this.car.id;t.p={x:v.x,z:v.z,y:0,yaw:0,v:0,st:0,hp:v.hp,ai:{}}}else{this.put(t,v.x,v.z);t.p.st=v.st===4?4:0}}
  else this.set(roles,1)}
 make(role,i){return{i,role,name:BOTN[i],o:LOOK[i][0],sk:LOOK[i][1],rk:5,hp:100,in:0,p:null}}
 // choose how many and what each one does
 set(roles,fresh){roles=okTeam(roles);const H=hideouts[this.G.hide],c=this.car;for(let i=0;i<BOTMAX;i++){let t=this.team.find(q=>q.i===i);const r=roles[i];if(!r){if(t){if(!t.in)this.G.peds.delete(t.p.id);this.team.splice(this.team.indexOf(t),1)}}else if(t){if(t.role!==r){t.role=r;t.l=null;if(t.p)t.p.role=r}}else{t=this.make(r,i);this.team.push(t);if(fresh)this.put(t,H.spawn[0]+SPOT[i][0],H.spawn[1]+SPOT[i][1]);else this.put(t,c.x+Math.cos(c.yaw)*(2+i*.4),c.z-Math.sin(c.yaw)*(2+i*.4))}}this.team.sort((a,b)=>a.i-b.i)}
 get roles(){return this.team.map(t=>t.role).join('')}
 put(t,x,z){t.in=0;const p=this.sim.addPed('b',x,z,1,{hp:t.hp??100,role:t.role,name:t.name,o:t.o,sk:t.sk});collide(p,.34);p.ai={m:'b'};t.p=p}
 board(t,c){t.hp=t.p.hp;this.G.peds.delete(t.p.id);t.in=c.id;t.l=null;t.want=0}
 drop(t,c,k=0){const s=Math.sin(c.yaw),q=Math.cos(c.yaw),o=[1.9,-1.9,1.9,-1.9,1.9,-1.9][k%6],b=[.8,.6,-1.2,-1.3,2.4,2.3][k%6];this.put(t,c.x+q*o+s*b,c.z-s*o+q*b)}
 remove(){for(const t of this.team)if(t.p&&!t.in)this.G.peds.delete(t.p.id);if(!this.G.players.has(this.car.drv))this.G.cars.delete(this.car.id);else this.car.own=''}
 // everybody back at the hideout, fit again
 home(){const H=hideouts[this.G.hide],c=this.car;this.team.forEach(t=>{if(!t.in)this.G.peds.delete(t.p.id);t.hp=100;t.l=null;t.dn=0;t.rv=0;this.put(t,H.spawn[0]+SPOT[t.i][0],H.spawn[1]+SPOT[t.i][1])});if(!this.G.players.has(c.drv)){c.x=H.car[0]-(H.house?6:0);c.z=H.car[1]+(H.house?3:7);c.yaw=H.carYaw;c.y=groundY(c.x,c.z);c.v=0;c.drv='';c.ai=null;c.hp=100}this.mode='follow'}
 say(t,x){this.G.emit('bsay',t.i,x)}
 view(){return{m:this.mode,r:this.ride,b:this.boss,t:this.team.map(t=>[t.in?0:t.p.id,t.i,t.role,Math.round(Math.max(0,t.in?t.hp:t.p.hp)),t.in?0:t.p.st,t.p.m?1:0,t.in||0,t.p.o??t.o])}}
 lead(){let L=this.G.players.get(this.boss);if(!L){this.boss=this.G.me.id;L=this.G.me}return L}
 order(k,v,pl){if(pl&&this.G.players.has(pl.id))this.boss=pl.id;const L=this.lead();if(k==='ride')this.ride=v?1:0;else if(k==='team')this.set(v);else if(['follow','wait','home'].includes(k)){this.mode=k;this.hold=k==='wait'?[L.x,L.z,L.yaw]:null;for(const t of this.team){t.at=0;t.tr=0;if(k==='wait')t.l=null}}}
 // ---- a plan for a bank, written in the chat: somebody counts the guards, then everyone takes a side ----
 bankBy(pl){let b=null,bd=190;for(const s of shops)if(s.guards){const d=dist2(s.door.x,s.door.z,pl.x,pl.z)-(this.seen===s.id?60:0);if(d<bd){bd=d;b=s}}return b}
 scout(t,s){t.job={k:'scout',s,i:0,n:0};t.l=null;this.mode='follow'}
 setPlan(s,back,front){this.mode='follow';this.seen=s.id;this.plan={s,t:0,go:0};back.forEach((t,i)=>t.job={k:'b',s,i,w:0});front.forEach((t,i)=>t.job={k:'f',s,i,w:0});for(const t of[...back,...front])t.l=null}
 endPlan(){this.plan=null;for(const t of this.team)if(t.job&&t.job.k!=='scout'){t.job=null;if(t.p)t.p.ai.bk=0}}
 attack(){const P=this.plan;if(!P||P.go)return false;P.go=this.sim.t;return true}
 count(s){const L=[...this.G.peds.values()].filter(p=>p.kind==='g'&&p.shop===s.id+1&&p.st!==4),n=[0,0,0,0,0];if(s.live)for(const p of L)n[p.zone??0]++;else for(const g of s.guards)n[g.k]++;return n}
 report(s){const n=this.count(s),N=['عند الباب الرئيسي','بالصالة','ورا الموظفين','عند الخزنة','عند الباب الخلفي'];return`عدّيتهم: ${n.reduce((a,b)=>a+b,0)} حراس. `+n.map((v,i)=>v?`${v} ${N[i]}`:'').filter(Boolean).join('، ')}
 jobstep(t,p,dt,L){const S=this.sim,G=this.G,j=t.job,s=j.s;p.hp=Math.min(100,p.hp+dt*3);if(j.k==='scout'){p.w=p.aim=p.m=0;p.st=0;p.o=8;j.n+=dt;if(j.n>75)j.i=4;const c=s.T.c,n=s.T.s,W=(a,b)=>[s.T.x+a*c+b*n,s.T.z-a*n+b*c],R_=[[s.door.x,s.door.z],W(0,8.5),W(-6,1.2),W(6,1.2)];
   if(j.i<4){const g=R_[j.i];if(S.go(p,...g,1.9+(j.i?0:2.6),dt)||dist2(p.x,p.z,...g)<1){j.h=(j.h||0)+dt;p.v=damp(p.v,0,9,dt);p.yaw=dampAng(p.yaw,s.yaw+Math.PI+Math.sin(j.h*2.2)*1.2,4,dt);if(j.h>(j.i?2.2:.3)){j.h=0;if(++j.i===4)j.r=this.report(s)}}return true}
   const d=dist2(p.x,p.z,L.x,L.z);if(d>5&&j.n<110){S.go(p,L.x,L.z,d>16?5.4:3,dt);return true}this.seen=s.id;this.say(t,j.r||this.report(s));this.q=this.q||[];this.q.push([S.t+1.6,t,'فيه باب خلفي للموظفين ورا البنك. قل الخطة مثل: 4 من الباب الخلفي والباقي من قدام']);G.emit('scout',s.id);p.o=t.o;t.job=null;return true}
  const P=this.plan;if(!P){t.job=null;p.ai.bk=0;return false}p.st=0;p.aim=0;const back=j.k==='b';p.ai.bk=back?1:0;const inside=shopAt(p.x,p.z)===s;
  if(P.go){p.m=1;p.w=t.role==='h'?1:2;const gf=S.gfight(p.x,p.z);let b=null,bd=26;for(const q of gf){const d=dist2(q.x,q.z,p.x,p.z);if(d<bd&&los(p.x,p.y+1.5,p.z,q.x,q.y+1.3,q.z)){bd=d;b=q}}if(b){this.shoot(t,p,b,dt,L,.5);return true}
   const C=s.cov[j.k],g=C[j.i%C.length];if(!inside||dist2(p.x,p.z,...g)>1)S.go(p,...g,5.4,dt);else{p.v=damp(p.v,0,8,dt);p.yaw=dampAng(p.yaw,back?s.yaw+Math.PI+Math.PI*(j.i%2):s.yaw+Math.PI,4,dt)}return true}
  // take a place outside and wait for the word
  p.m=0;p.w=0;const A=back?s.around:null;if(back&&j.w<3){const n=j.w===0&&dist2(p.x,p.z,...A[1])<dist2(A[0][0],A[0][1],...A[1])?1:j.w,g=A[n];j.w=n;if(S.go(p,...g,5.2,dt)||dist2(p.x,p.z,...g)<1.5)j.w=n+1;return true}
  const o=j.i,c=s.T.c,n=s.T.s,g=back?[s.back.x+(o%3-1)*1.1*c-(o/3|0)*1.1*n,s.back.z-(o%3-1)*1.1*n-(o/3|0)*1.1*c]:[s.door.x+(3.2+o*1.1)*(o%2?-1:1)*c+1.5*n,s.door.z-(3.2+o*1.1)*(o%2?-1:1)*n+1.5*c];if(dist2(p.x,p.z,...g)>.9&&!j.ok)S.go(p,...g,4.8,dt);else{j.ok=1;p.v=damp(p.v,0,8,dt);p.yaw=dampAng(p.yaw,back?s.yaw:s.yaw+Math.PI,4,dt)}return true}
 // one robot shooting at one man
 shoot(t,p,b,dt,me,acc=.36){const G=this.G,S=this.sim;p.w=p.w||2;p.aim=1;p.v=damp(p.v,0,8,dt);p.yaw=dampAng(p.yaw,Math.atan2(b.x-p.x,b.z-p.z),9,dt);t.f=(t.f??.5)-dt;if(t.f<0){t.n=(t.n||0)+1;t.f=t.n%4===0?1:.13;const hit=R()<acc;G.emit('fire',p.id,+(b.x+(hit?0:R()-.5)*1.5).toFixed(1),+(b.y+1.2).toFixed(1),+(b.z+(hit?0:R()-.5)*1.5).toFixed(1));if(hit){b.hp-=24;if(b.hp<=0){b.st=4;b.v=0;b.aim=0;b.ai.dt=S.t}}}}
 planstep(dt,L){const P=this.plan,S=this.sim;if(!P)return;P.t+=dt;const T=this.team.filter(t=>t.job&&t.job.k!=='scout'&&!t.in&&t.p.st!==4);if(!T.length||P.t>240&&!P.go||!P.go&&dist2(L.x,L.z,P.s.x,P.s.z)>160){this.endPlan();return}
  if(!P.go){if(!P.said&&T.every(t=>t.job.ok)){P.said=1;const b=T.find(t=>t.job.k==='b');this.say(b||T[0],b?'وصلنا الباب الخلفي وجاهزين. قل «هجوم» وندخل مع بعض':'كلنا جاهزين عند الباب. قل «هجوم»')}if((L.w>0||L.m)&&shopAt(L.x,L.z)===P.s)P.go=S.t;return}
  // it is over once nobody in there is a danger any more
  if(S.t-P.go>7){const g=[...this.G.peds.values()].filter(p=>p.kind==='g'&&p.shop===P.s.id+1&&p.st!==4&&p.ai.m!=='hands');P.cl=g.length?0:(P.cl||0)+dt;if(P.cl>1.5||S.t-P.go>45){this.say(T[0],g.length?'باقي حراس، انتبهوا!':'المكان تحت السيطرة! عبّوا الشنط');this.endPlan();if(shopAt(L.x,L.z)!==P.s&&!L.w)this.seen=P.s.id}}}
 hear(pl,x){const K=this.sim.gangs;if(K?.hos&&K.hos.by===pl.id&&K.named(x)&&K.price(x)){this.G.emit('gmsg',-1,x,pl.name||'الرئيس');K.hear(x,pl);return}if(K?.kid?.p===pl.id){if(K.kid.s)this.q=[...(this.q||[]),[this.sim.t+1,this.team[0],'جايينك، لا تكتب كثير لا يشوفونك']];else K.prisoner(pl,'sos');return}this.boss=pl.id;let d=.7;for(const[t,r]of answer(this,pl,x)){this.q=this.q||[];this.q.push([this.sim.t+d+Math.min(1.2,r.length*.02),t,r]);d+=1.1}}
 gain(L,t,v){const G=this.G;if(L===G.me){G.save.carry+=v;G.save.stats.loot+=v;G.ui?.gain(`${t.name} +${money(v)}`)}else G.emit('gain',L.id,v,t.i)}
 // on their feet, in the street and not somebody's prisoner
 free(){return this.team.filter(t=>!t.in&&t.p.st!==4&&!t.cap&&!t.spy)}
 get spy(){return this.team.find(t=>t.role==='j'&&!t.cap&&(t.in||t.p.st!==4))}
 // prisoners and a spy on his way are moved by the gangs' code, everybody else here
 step(dt,cars){const all=this.team,o=all.filter(t=>t.cap||t.spy);if(!o.length)return this.step_(dt,cars);this.team=all.filter(t=>!o.includes(t));try{this.step_(dt,cars)}finally{const add=this.team.filter(t=>!all.includes(t));this.team=[...all,...add]}}
 step_(dt,cars){const G=this.G,S=this.sim,c=this.car;if(this.q?.length&&this.q[0][0]<S.t){const[,t,r]=this.q.shift();if(this.team.includes(t))this.say(t,r)}if(!this.team.length)return;const L=this.lead();if(!G.cars.has(c.id))G.cars.set(c.id,c);c.hp=Math.max(c.hp,40);const H=hideouts[G.hide],pdrv=G.players.has(c.drv);
  // somebody is down: the closest helper on his feet goes to him, players first
  const alive=t=>t.in||t.p.st!==4;let D=null,dt_=null;for(const p of G.players.values())if(p.hp<=0){D=p;break}if(!D){const t=this.team.find(t=>!alive(t));if(t){D=t.p;dt_=t}}
  let R_=null;if(D){let b=1e9;for(const t of this.team)if(!t.in&&alive(t)){const q=dist2(t.p.x,t.p.z,D.x,D.z)-(t===this.res?4:0);if(q<b){b=q;R_=t}}if(b>120)R_=null}this.res=R_;
  const inVan=this.team.filter(t=>t.in===c.id),emer=D&&!R_&&inVan.length;
  const mc=L.car?G.cars.get(L.car):null,goal=emer?[D.x,D.z]:this.mode==='home'?[H.car[0]+5,H.car[1]]:this.mode==='wait'?(this.hold||[L.x,L.z]):[L.x,L.z],foot=emer||(this.mode==='follow'?!L.car:true),cd=dist2(c.x,c.z,goal[0],goal[1]);
  // passengers in the leader's own car
  let k=0;for(const t of this.team)if(t.in&&t.in!==c.id){const q=G.cars.get(t.in);if(!q)this.put(t,L.x+1,L.z+1);else{t.p.x=q.x;t.p.z=q.z;if((L.car!==t.in||this.mode!=='follow'||D||q.hp<=0)&&Math.abs(q.v)<4)this.drop(t,q,k++)}}
  let used=0;if(mc){for(const p of G.players.values())if(p.car===mc.id)used++;for(const t of this.team)if(t.in===mc.id)used++}let free=mc&&mc.hp>0&&(mc===c||this.ride)&&this.mode==='follow'?(mc===c?BOTMAX+5:TYPES[mc.type].seats)-used:0;
  let left=0;for(const t of this.team){if(t.in)continue;const p=t.p;if(p.st===4){this.act(t,p,goal,dt,L);continue}if(t===R_){this.rescue(t,p,D,dt_,dt);continue}t.rv=0;if(t.job&&this.mode==='follow'&&this.jobstep(t,p,dt,L))continue;if(t.job&&this.mode!=='follow'){t.job=null;p.o=t.o;p.ai.bk=0}
    if(free>0&&Math.abs(mc.v)<4&&dist2(p.x,p.z,mc.x,mc.z)<34){free--;p.w=p.aim=p.st=0;S.go(p,mc.x+Math.cos(mc.yaw)*1.5,mc.z-Math.sin(mc.yaw)*1.5,6.2,dt);if(dist2(p.x,p.z,mc.x,mc.z)<3.2)this.board(t,mc);continue}
    const d=dist2(p.x,p.z,goal[0],goal[1]);const go=!pdrv&&(emer?0:this.mode==='follow'?(mc&&mc!==c&&(Math.abs(mc.v)>2.5||d>28))||(d>(t.role==='h'?95:62)&&cd>40):d>75);
    if(go||t.want){t.want=(t.want||0)+dt;left++;p.w=p.aim=p.st=0;S.go(p,c.x+Math.cos(c.yaw)*1.5,c.z-Math.sin(c.yaw)*1.5,6.2,dt);if(pdrv)t.want=0;else if(dist2(p.x,p.z,c.x,c.z)<3||t.want>7){left--;this.board(t,c);c.ai=null}}else this.act(t,p,goal,dt,L)}
  if(!pdrv){if(!inVan.length){if(c.drv==='b')c.drv='';c.on=0}
   else{const gp=S.curb(goal[0],goal[1]),near=cd<20||(dist2(c.x,c.z,gp[0],gp[1])<13&&cd<85&&!outside(goal[0],goal[1]));c.drv='b';if(left||foot&&near){drive(c,{gas:Math.abs(c.v)>1?-1:0,steer:0,hand:1},dt,cars);if(!left&&Math.abs(c.v)<2){c.drv='';c.v=0;c.on=0;inVan.forEach((t,i)=>this.drop(t,c,i))}}else{c.on=1;this.drive(c,goal,mc&&!emer?mc:null,dt,cars);// jammed for good: start again from the next crossing, out of sight
      if(dist2(c.x,c.z,...(c.wp||[1e9,0]))>6){c.wp=[c.x,c.z];c.wt=0}else if(cd>40&&(c.wt=(c.wt||0)+dt)>9){c.wt=0;let b=null,bd=1e9;for(let i=0;i<=NB;i++)for(let j=0;j<=NB;j++){const x=rc(i)+3,z=rc(j)+3,q=dist2(x,z,goal[0],goal[1]),o=dist2(x,z,c.x,c.z);if(o>12&&q>35&&q+o*.3<bd&&![...G.players.values()].some(p=>dist2(p.x,p.z,x,z)<45)){bd=q+o*.3;b=[x,z]}}if(b){c.x=b[0];c.z=b[1];c.v=0;c.ai=null;c.rev=0}}}for(const t of inVan)if(t.in){t.p.x=c.x;t.p.z=c.z}}}
  this.planstep(dt,L);this.hacker(dt,L)}
 rescue(t,p,D,b,dt){const S=this.sim;p.w=p.aim=0;if(!t.rv)t.rv=.001,this.say(t,b?`جايك يا ${b.name}`:'اثبت، جاي أعالجك!');const d=dist2(p.x,p.z,D.x,D.z);if(d>1.7){p.st=0;this.sim.go(p,D.x,D.z,6.4,dt);return}p.v=damp(p.v,0,9,dt);p.st=8;p.yaw=dampAng(p.yaw,Math.atan2(D.x-p.x,D.z-p.z),8,dt);t.rv+=dt;if(t.rv>1){t.rv=0;p.st=0;if(b){D.st=0;D.hp=70;b.dn=0}else{if(this.lr===D.id&&S.t-this.lrt<2)return;this.lr=D.id;this.lrt=S.t;this.G.emit('revive',D.id)}}}
 // the van uses the same roads as everyone else, plus the track to the old house
 drive(c,g,lead,dt,cars){const S=this.sim;let tx=g[0],tz=g[1];const sand=outside(c.x,c.z),gs=outside(tx,tz);if(sand&&!gs){[tx,tz]=ramp(c.x,c.z)}else if(!sand&&gs){const r=ramp(tx,tz);if(dist2(c.x,c.z,...r)>13){tx=r[0];tz=r[1]}else c.off=2}else if(sand&&gs){const a=ramp(c.x,c.z),b=ramp(tx,tz);if(dist2(...a,...b)>70&&dist2(c.x,c.z,...a)>11)[tx,tz]=a}c.off=(c.off||0)-dt;
  const d=dist2(c.x,c.z,tx,tz);if(dist2(c.x,c.z,g[0],g[1])>250){this.lt=(this.lt||0)+dt;if(this.lt>5){this.lt=0;let b=null,bd=1e9;for(let i=0;i<=NB;i++)for(let j=0;j<=NB;j++){const q=dist2(rc(i),rc(j),g[0],g[1]);if(q>75&&q<bd){bd=q;b=[rc(i),rc(j)]}}if(b){c.x=b[0]+3;c.z=b[1]+3;c.v=0;c.ai=null}}}else this.lt=0;
  c.nav=(c.nav||0)-dt;let px,pz,sp=29;if(d<40&&los(c.x,1.2,c.z,tx,1.2,tz)||sand||c.off>0&&gs){px=tx;pz=tz;c.ai=null;sp=lead?clamp(Math.abs(lead.v)+(d-13)*.9,0,36):clamp(d*.8,4,16);if(lead&&d<9)sp=0}
  else{if(!c.ai?.path||c.nav<0){c.nav=3;c.ai={path:S.path(c.x,c.z,tx,tz,c.yaw),i:0}}const P=c.ai.path;let q=P[c.ai.i];while(q&&dist2(c.x,c.z,q[0],q[1])<7&&c.ai.i<P.length-1)q=P[++c.ai.i];px=q?q[0]:tx;pz=q?q[1]:tz;const n=P[c.ai.i+1];if(q&&n){const a=Math.abs(angDiff(Math.atan2(px-c.x,pz-c.z),Math.atan2(n[0]-px,n[1]-pz))),e=dist2(c.x,c.z,px,pz);if(a>.5&&e<32)sp=Math.min(sp,8+e*.42)}}
  if(c.rev>0){c.rev-=dt;drive(c,{gas:-1,steer:c.rs,hand:0},dt,cars);return}const w=angDiff(c.yaw,Math.atan2(px-c.x,pz-c.z));if(Math.abs(c.v)<1&&sp>2){c.stk=(c.stk||0)+dt;if(c.stk>1.6){c.stk=0;c.rev=1.3;c.rs=w>0?-1:1;c.nav=0}}else c.stk=0;if(Math.abs(w)>1)sp=Math.min(sp,8);
  // slow down for people and traffic ahead
  const s=Math.sin(c.yaw),k=Math.cos(c.yaw);for(const o of cars)if(o!==c&&Math.abs(o.x-c.x)<22&&Math.abs(o.z-c.z)<22){const X=o.x-c.x,Z=o.z-c.z,f=X*s+Z*k-2.6,l=Math.abs(X*k-Z*s);if(f>0&&f<4+c.v*.6&&l<1.9)sp=Math.min(sp,Math.max(2,Math.abs(o.v||0)+f*.5))}
  drive(c,{gas:c.v<sp?1:c.v>sp+2.5?-1:0,steer:clamp(w*2.2,-1,1),hand:0},dt,cars)}
 act(t,p,goal,dt,me){const G=this.G,S=this.sim,W=G.wanted;if(p.st===4){t.dn=(t.dn||0)+dt;if(t.dn>30){t.dn=0;p.st=0;p.hp=70}return}t.dn=0;p.st=0;p.aim=0;p.pitch=0;p.hp=Math.min(100,p.hp+dt*3);
  const shop=me.car?null:shopAt(me.x,me.z),raid=shop&&(me.w>0||me.m)&&this.mode==='follow'?shop:null;p.m=raid||(W.s>1&&t.role!=='h'&&me.m)?1:0;const i=this.team.indexOf(t),n=this.team.length;
  // return fire at officers who are close
  const foes=[...(S.gangs?.foes()||[]),...S.gfight(p.x,p.z)];if(t.role!=='h'&&t.role!=='j'&&(W.s>=3||foes.length)&&(!hideAt(p.x,p.z)||S.gangs?.sq.some(q=>q.raid))){let b=null,bd=34;for(const q of[...foes.filter(f=>!f.calm),...(W.s>=3?[...G.peds.values()].filter(q=>q.kind==='p'):[])])if(q.st!==4){const d=dist2(q.x,q.z,p.x,p.z);if(d<bd&&los(p.x,p.y+1.5,p.z,q.x,q.y+1.3,q.z)){bd=d;b=q}}if(b){p.w=2;p.aim=1;p.v=damp(p.v,0,8,dt);p.yaw=dampAng(p.yaw,Math.atan2(b.x-p.x,b.z-p.z),9,dt);t.f=(t.f??.6)-dt;if(t.f<0){t.n=(t.n||0)+1;t.f=t.n%4===0?1.1:.13;const hit=R()<.36;G.emit('fire',p.id,+(b.x+(hit?0:R()-.5)*1.5).toFixed(1),+(b.y+1.2).toFixed(1),+(b.z+(hit?0:R()-.5)*1.5).toFixed(1));if(hit){b.hp-=24;if(b.hp<=0){if(b.kind==='r')S.gangs.down(b,me);else{b.st=4;b.v=0;b.ai.dt=S.t}}}}return}}
  if(t.role==='w'){ // rockets for patrol cars once the police are on their way
   t.cd=(t.cd||0)-dt;if(W.s>=2&&t.rk>0&&t.cd<0){let b=null,bd=72;for(const c of G.cars.values())if(c.type===4&&c.siren&&c.hp>0){const d=dist2(c.x,c.z,p.x,p.z);if(d>13&&d<bd&&los(p.x,p.y+1.7,p.z,c.x,1.1,c.z)){bd=d;b=c}}if(b){p.w=3;p.aim=1;p.v=damp(p.v,0,8,dt);p.yaw=dampAng(p.yaw,Math.atan2(b.x-p.x,b.z-p.z),9,dt);t.am=(t.am||0)+dt;if(t.am>.9){t.am=0;t.cd=9;t.rk--;G.botRocket?.(p,b);this.say(t,`ضربت دورية! باقي معي ${t.rk}`)}return}t.am=0}
   if(raid){const s=raid,c=s.T.c,n=s.T.s,k=(i%2?-1:1)*(2.6+(i>>1)*1.2);p.w=2;if(this.sim.go(p,s.door.x+c*k,s.door.z-n*k,4.6,dt))p.yaw=dampAng(p.yaw,s.yaw+Math.sin(S.t*.6)*.9,3,dt);return}}
  if(t.role==='s'&&raid){p.w=2;if(S.rob[raid.id]?.all>S.t){let v=t.v&&G.peds.get(t.v);if(!v||!S.canRob(v,raid)){t.v=0;t.vt=0;let bd=1e9;for(const q of G.peds.values())if(S.canRob(q,raid)&&!this.team.some(o=>o!==t&&o.v===q.id)){const d=dist2(q.x,q.z,p.x,p.z);if(d<bd){bd=d;t.v=q.id;v=q}}if(!t.v)v=null}
    if(v){const d=dist2(v.x,v.z,p.x,p.z);t.vt=(t.vt||0)+dt;if(d>1.5&&t.vt<9)S.go(p,v.x,v.z,4.6,dt);else{p.v=damp(p.v,0,9,dt);p.w=0;p.st=8;p.yaw=dampAng(p.yaw,Math.atan2(v.x-p.x,v.z-p.z),9,dt);t.vg=(t.vg||0)+dt;if(t.vg>1.1){t.vg=0;t.vt=0;t.v=0;S.robPed(me,v,t)}}return}}
let l=t.l!=null?loot[t.l]:null;if(!l||l.shop!==raid.id||G.looted[l.id]>G.now()){t.l=null;t.lt=0;let bd=1e9;for(const id of raid.loot){const q=loot[id];if(G.looted[id]>G.now()||this.team.some(o=>o!==t&&o.l===id)||q.kind==='cash'&&!(G.vaults[raid.id]>G.now()))continue;const d=dist2(q.x,q.z,p.x,p.z)+(dist2(q.x,q.z,me.x,me.z)<2?30:0);if(d<bd){bd=d;t.l=id}}}
   if(t.l!=null&&true){l=loot[t.l];const x=l.x+raid.T.s*1.15,z=l.z+raid.T.c*1.15,d=dist2(p.x,p.z,l.x,l.z);if(d>1.9)S.go(p,x,z,4.4,dt);else{p.v=damp(p.v,0,9,dt);p.yaw=dampAng(p.yaw,Math.atan2(l.x-p.x,l.z-p.z),8,dt);p.w=0;p.st=8}t.lt+=d<1.9?dt:d<8?dt*.35:0;if(t.lt>l.time*1.5+1){t.lt=0;const v=Math.round(l.val*(.8+R()*.3));G.looted[l.id]=G.now()+480;this.gain(me,t,v);S.robbing(raid,me,raid.type==='bank'?3:2);t.l=null}return}}
  if(t.role==='h'&&this.mode!=='follow'){p.w=0;if(this.stay(t,p,i,n,goal,dt,me))p.st=10;return}
  if(t.role==='h'){p.w=0;const q=this.mode==='follow'?[this.car.x+Math.cos(this.car.yaw)*(2+i*.5),this.car.z-Math.sin(this.car.yaw)*(2+i*.5)]:goal;const home=hideAt(p.x,p.z)&&hideAt(me.x,me.z);if(home||this.mode==='follow'&&dist2(this.car.x,this.car.z,me.x,me.z)>80&&dist2(p.x,p.z,me.x,me.z)<9||S.go(p,...(this.mode==='follow'&&dist2(this.car.x,this.car.z,me.x,me.z)>80?[me.x,me.z]:q),3.6,dt)){p.v=damp(p.v,0,8,dt);p.st=10}return}
  p.w=raid?2:me.w?(me.w===3?2:me.w):0;if(this.mode==='follow'&&hideAt(me.x,me.z)&&hideAt(p.x,p.z)){p.v=damp(p.v,0,8,dt);p.w=0;p.yaw=dampAng(p.yaw,Math.atan2(me.x-p.x,me.z-p.z),2,dt);return}
  // told to wait or to go home: a fixed place each, and they stay there
  if(this.mode!=='follow'){this.stay(t,p,i,n,goal,dt,me);return}
  // walk a few steps behind, side by side
  const a=me.yaw+Math.PI+(i-(n-1)/2)*(n>3?.55:.9),r=(this.mode==='follow'?2.4:3.2)+(i%2)*.9,gx=goal[0]+Math.sin(a)*r,gz=goal[1]+Math.cos(a)*r,d=dist2(p.x,p.z,gx,gz);if(d>1.3||(p.v>.5&&d>.7))S.go(p,gx,gz,d>9?6.2:Math.max(1.5,Math.min(6,Math.abs(me.v)+1.2)),dt);else{p.v=damp(p.v,0,8,dt);p.yaw=dampAng(p.yaw,me.yaw,3,dt)}}
 stay(t,p,i,n,goal,dt,me){const H=hideouts[this.G.hide],home=this.mode==='home',y=this.hold?.[2]||0,g=home?[H.spawn[0]+SPOT[t.i][0],H.spawn[1]+SPOT[t.i][1]]:[goal[0]+Math.cos(y)*(i-(n-1)/2)*1.3,goal[1]-Math.sin(y)*(i-(n-1)/2)*1.3];const d=dist2(p.x,p.z,g[0],g[1]);t.tr=(t.tr||0)+dt;
  if(t.at&&d>7){t.at=0;t.tr=0}if(!t.at){if(d<.9||t.tr>25&&d<14)t.at=1;else{p.st=0;this.sim.go(p,g[0],g[1],d>6?4.6:2.4,dt);return false}}p.st=0;p.w=0;p.v=damp(p.v,0,9,dt);const near=dist2(me.x,me.z,p.x,p.z)<12;p.yaw=dampAng(p.yaw,near?Math.atan2(me.x-p.x,me.z-p.z):home?Math.atan2(H.spawn[0]-p.x,H.spawn[1]-p.z):y,2.5,dt);return true}
 // several hackers simply work faster
 hacker(dt,me){this.hcd-=dt;if(this.hcd>0)return;this.hcd=.5;const G=this.G,S=this.sim,W=G.wanted,Q=this.team.filter(t=>t.role==='h'&&(t.in||t.p.st!==4));if(!Q.length)return;const t=Q[this.hn=((this.hn||0)+1)%Q.length];const shop=me.car?null:shopAt(me.x,me.z);const use=(k,a,cd)=>{S.hack(k,a);this.hcd=cd/Q.length;this.say(t,HACKS[k])};
  if(shop&&(me.w>0||me.m)&&!(S.off[shop.id]>S.t)&&!S.rob[shop.id]?.al)return use('alarm',shop.id,14);if(S.drill&&S.drill.p<.6)return use('vault',0,40);
  if([...G.peds.values()].some(p=>p.ai.m==='call'))return use('jam',0,42);if(W.s>=2&&me.car&&[...G.cars.values()].some(c=>c.type===4&&c.siren&&dist2(c.x,c.z,me.x,me.z)<38))return use('stall',0,55);
  if(W.s>=3&&W.lost>5&&W.lost<50)return use('decoy',0,55);if(W.s>=3&&(W.k.p.length||W.k.f.length))return use('wipe',0,65)}}
