// Computer-controlled helpers for people who play alone: a robber, a lookout and a hacker with their own van
import {clamp,damp,dampAng,angDiff,dist2,collide,los,money} from './util.js';
import {shops,loot,hideouts,groundY,shopAt,hideAt,LIM,rc} from './city.js';
import {TYPES,drive} from './cars.js';
const R=Math.random;
export const HACKS={alarm:'طفّى إنذار المحل وكاميراته',jam:'قطع الاتصالات، محد يقدر يتصل بالشرطة',stall:'عطّل سيارات الشرطة',decoy:'أرسل الشرطة لمكان غلط',wipe:'مسح لوحتكم ووجيهكم من سجل الشرطة',vault:'سرّع فتح الخزنة'};
export class Helpers{constructor(sim){this.sim=sim;this.G=sim.G;this.mode='follow';this.hcd=8;this.team=[{role:'s',name:'سالم',o:8,sk:2},{role:'w',name:'ماجد',o:10,sk:1,rk:5},{role:'h',name:'نواف',o:2,sk:3}];this.car=null;this.inCar=false;
  const H=hideouts[this.G.hide];const c=sim.addCar(5,1,77012,H.car[0]-(H.house?6:0),H.car[1]+(H.house?3:7),H.carYaw,{own:'bots'});this.car=c;this.team.forEach((t,i)=>this.put(t,H.spawn[0]+[-2.4,2.6,-.4][i],H.spawn[1]+[-1.5,-1,-3][i]))}
 put(t,x,z){const p=this.sim.addPed('b',x,z,1,{hp:t.hp??100,role:t.role,name:t.name,o:t.o,sk:t.sk});p.ai={m:'b'};t.p=p}
 remove(){for(const t of this.team)if(t.p)this.G.peds.delete(t.p.id);if(this.car)this.G.cars.delete(this.car.id)}
 say(t){this.G.ui?.toast(t)}
 order(m){this.mode=m;this.hold=m==='wait'?[this.G.me.x,this.G.me.z]:null}
 step(dt,cars){const G=this.G,S=this.sim,me=G.me,c=this.car;if(!G.cars.has(c.id))G.cars.set(c.id,c);c.hp=Math.max(c.hp,40);const H=hideouts[G.hide];
  const goal=this.mode==='home'?[H.car[0]+5,H.car[1]]:this.mode==='wait'?this.hold:[me.x,me.z],foot=this.mode==='follow'?!me.car:true,cd=dist2(c.x,c.z,goal[0],goal[1]);
  if(this.inCar){const gp=S.curb(goal[0],goal[1]),near=cd<20||(dist2(c.x,c.z,gp[0],gp[1])<13&&cd<85&&goal[1]>-297);
    if(foot&&near){c.drv='b';drive(c,{gas:Math.abs(c.v)>1?-1:0,steer:0,hand:1},dt,cars);if(Math.abs(c.v)<2){this.inCar=false;c.drv='';c.v=0;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);this.team.forEach((t,i)=>{const o=[1.8,-1.8,1.8][i],b=[.8,.6,-1.4][i];this.put(t,c.x+k*o+s*b,c.z-s*o+k*b)})}}
    else{c.drv='b';c.on=1;this.drive(c,goal,me.car?G.cars.get(me.car):null,dt,cars)}}
  else{c.on=0;let far=0;for(const t of this.team)if(t.role!=='h')far=Math.max(far,dist2(t.p.x,t.p.z,goal[0],goal[1]));const mc=me.car?G.cars.get(me.car):null;const go=this.mode==='follow'?(mc&&(Math.abs(mc.v)>2.5||far>28))||(far>62&&cd>40):far>75;
    if(go){this.bt=(this.bt||0)+dt;let left=0;for(const t of this.team){const p=t.p;if(p.gone)continue;if(p.st===4){p.st=0;p.hp=60}p.w=0;p.aim=0;p.st=0;S.go(p,c.x+Math.cos(c.yaw)*1.5,c.z-Math.sin(c.yaw)*1.5,6.2,dt);if(dist2(p.x,p.z,c.x,c.z)<3||this.bt>7){p.gone=1;t.hp=p.hp;G.peds.delete(p.id)}else left++}if(!left){this.bt=0;this.inCar=true;c.ai=null;c.v=0}}
    else{this.bt=0;for(const t of this.team){if(t.p.gone){this.put(t,c.x+Math.cos(c.yaw)*2,c.z-Math.sin(c.yaw)*2)}this.act(t,t.p,goal,dt)}}}
  this.hacker(dt)}
 // the van uses the same roads as everyone else, plus the track to the old house
 drive(c,g,lead,dt,cars){const S=this.sim;let tx=g[0],tz=g[1];const sand=c.z<-297,gs=tz<-297;if(sand&&!gs){tx=96;tz=-284}else if(!sand&&gs&&dist2(c.x,c.z,96,-288)>13){tx=96;tz=-288}
  const d=dist2(c.x,c.z,tx,tz);if(dist2(c.x,c.z,g[0],g[1])>250){this.lt=(this.lt||0)+dt;if(this.lt>5){this.lt=0;let b=null,bd=1e9;for(let i=0;i<=6;i++)for(let j=0;j<=6;j++){const q=dist2(rc(i),rc(j),g[0],g[1]);if(q>75&&q<bd){bd=q;b=[rc(i),rc(j)]}}if(b){c.x=b[0]+3;c.z=b[1]+3;c.v=0;c.ai=null}}}else this.lt=0;
  c.nav=(c.nav||0)-dt;let px,pz,sp=29;if(d<40&&los(c.x,1.2,c.z,tx,1.2,tz)||sand){px=tx;pz=tz;c.ai=null;sp=lead?clamp(Math.abs(lead.v)+(d-13)*.9,0,36):clamp(d*.8,4,16);if(lead&&d<9)sp=0}
  else{if(!c.ai?.path||c.nav<0){c.nav=3;c.ai={path:S.path(c.x,c.z,tx,tz,c.yaw),i:0}}const P=c.ai.path;let q=P[c.ai.i];while(q&&dist2(c.x,c.z,q[0],q[1])<7&&c.ai.i<P.length-1)q=P[++c.ai.i];px=q?q[0]:tx;pz=q?q[1]:tz;const n=P[c.ai.i+1];if(q&&n){const a=Math.abs(angDiff(Math.atan2(px-c.x,pz-c.z),Math.atan2(n[0]-px,n[1]-pz))),e=dist2(c.x,c.z,px,pz);if(a>.5&&e<32)sp=Math.min(sp,8+e*.42)}}
  if(c.rev>0){c.rev-=dt;drive(c,{gas:-1,steer:c.rs,hand:0},dt,cars);return}const w=angDiff(c.yaw,Math.atan2(px-c.x,pz-c.z));if(Math.abs(c.v)<1&&sp>2){c.stk=(c.stk||0)+dt;if(c.stk>1.6){c.stk=0;c.rev=1.3;c.rs=w>0?-1:1;c.nav=0}}else c.stk=0;if(Math.abs(w)>1)sp=Math.min(sp,8);
  // slow down for people and traffic ahead
  const s=Math.sin(c.yaw),k=Math.cos(c.yaw);for(const o of cars)if(o!==c&&Math.abs(o.x-c.x)<22&&Math.abs(o.z-c.z)<22){const X=o.x-c.x,Z=o.z-c.z,f=X*s+Z*k-2.6,l=Math.abs(X*k-Z*s);if(f>0&&f<4+c.v*.6&&l<1.9)sp=Math.min(sp,Math.max(2,Math.abs(o.v||0)+f*.5))}
  drive(c,{gas:c.v<sp?1:c.v>sp+2.5?-1:0,steer:clamp(w*2.2,-1,1),hand:0},dt,cars)}
 act(t,p,goal,dt){const G=this.G,S=this.sim,me=G.me,W=G.wanted;if(p.st===4){t.dn=(t.dn||0)+dt;if(t.dn>14){t.dn=0;p.st=0;p.hp=70}return}t.dn=0;p.st=0;p.aim=0;p.pitch=0;p.hp=Math.min(100,p.hp+dt*3);
  const shop=me.car?null:shopAt(me.x,me.z),raid=shop&&(me.w>0||me.m)&&this.mode==='follow'?shop:null;p.m=raid||(W.s>1&&t.role!=='h'&&me.m)?1:0;const i=this.team.indexOf(t);
  // return fire at officers who are close
  if(t.role!=='h'&&W.s>=3){let b=null,bd=34;for(const q of G.peds.values())if(q.kind==='p'&&q.st!==4){const d=dist2(q.x,q.z,p.x,p.z);if(d<bd&&los(p.x,p.y+1.5,p.z,q.x,q.y+1.3,q.z)){bd=d;b=q}}if(b){p.w=2;p.aim=1;p.v=damp(p.v,0,8,dt);p.yaw=dampAng(p.yaw,Math.atan2(b.x-p.x,b.z-p.z),9,dt);t.f=(t.f??.6)-dt;if(t.f<0){t.n=(t.n||0)+1;t.f=t.n%4===0?1.1:.13;const hit=R()<.36;G.emit('fire',p.id,+(b.x+(hit?0:R()-.5)*1.5).toFixed(1),+(b.y+1.2).toFixed(1),+(b.z+(hit?0:R()-.5)*1.5).toFixed(1));if(hit){b.hp-=24;if(b.hp<=0){b.st=4;b.v=0;b.ai.dt=S.t}}}return}}
  if(t.role==='w'){ // rockets for patrol cars once the police are on their way
   t.cd=(t.cd||0)-dt;if(W.s>=2&&t.rk>0&&t.cd<0){let b=null,bd=72;for(const c of G.cars.values())if(c.type===4&&c.siren&&c.hp>0){const d=dist2(c.x,c.z,p.x,p.z);if(d>13&&d<bd&&los(p.x,p.y+1.7,p.z,c.x,1.1,c.z)){bd=d;b=c}}if(b){p.w=3;p.aim=1;p.v=damp(p.v,0,8,dt);p.yaw=dampAng(p.yaw,Math.atan2(b.x-p.x,b.z-p.z),9,dt);t.am=(t.am||0)+dt;if(t.am>.9){t.am=0;t.cd=9;t.rk--;G.botRocket?.(p,b);this.say(`${t.name}: ضربت دورية! باقي معي ${t.rk}`)}return}t.am=0}
   if(raid){const s=raid,c=s.T.c,n=s.T.s;p.w=2;if(this.sim.go(p,s.door.x+c*2.6,s.door.z-n*2.6,4.6,dt))p.yaw=dampAng(p.yaw,s.yaw+Math.sin(S.t*.6)*.9,3,dt);return}}
  if(t.role==='s'&&raid){p.w=2;let l=t.l!=null?loot[t.l]:null;if(!l||l.shop!==raid.id||G.looted[l.id]>G.now()){t.l=null;t.lt=0;let bd=1e9;for(const id of raid.loot){const q=loot[id];if(G.looted[id]>G.now()||q.kind==='cash'&&!(G.vaults[raid.id]>G.now()))continue;const d=dist2(q.x,q.z,p.x,p.z)+(dist2(q.x,q.z,me.x,me.z)<2?30:0);if(d<bd){bd=d;t.l=id}}}
   if(t.l!=null&&G.save.carry<G.save.cap){l=loot[t.l];const x=l.x+raid.T.s*1.15,z=l.z+raid.T.c*1.15,d=dist2(p.x,p.z,l.x,l.z);if(d>1.9)S.go(p,x,z,4.4,dt);else{p.v=damp(p.v,0,9,dt);p.yaw=dampAng(p.yaw,Math.atan2(l.x-p.x,l.z-p.z),8,dt);p.w=0;p.st=8}t.lt+=d<1.9?dt:d<8?dt*.35:0;if(t.lt>l.time*1.5+1){t.lt=0;const v=Math.min(G.save.cap-G.save.carry,Math.round(l.val*(.8+R()*.3)));G.looted[l.id]=G.now()+480;G.save.carry+=v;G.save.stats.loot+=v;S.robbing(raid,me,raid.type==='bank'?3:2);G.ui?.gain(`${t.name} +${money(v)}`);t.l=null}return}}
  if(t.role==='h'){p.w=0;const q=this.mode==='follow'?[this.car.x+Math.cos(this.car.yaw)*2,this.car.z-Math.sin(this.car.yaw)*2]:goal;const home=hideAt(p.x,p.z)&&hideAt(me.x,me.z);if(home||S.go(p,q[0],q[1],3.6,dt)){p.v=damp(p.v,0,8,dt);p.st=10}return}
  p.w=raid?2:me.w?(me.w===3?2:me.w):0;if(this.mode==='follow'&&hideAt(me.x,me.z)&&hideAt(p.x,p.z)){p.v=damp(p.v,0,8,dt);p.w=0;p.yaw=dampAng(p.yaw,Math.atan2(me.x-p.x,me.z-p.z),2,dt);return}
  // walk a few steps behind, side by side
  const a=me.yaw+(i?2.5:-2.5),r=this.mode==='follow'?2.5:3.5,gx=goal[0]+Math.sin(a)*r,gz=goal[1]+Math.cos(a)*r,d=dist2(p.x,p.z,gx,gz);if(d>1.3||(p.v>.5&&d>.7))S.go(p,gx,gz,d>9?6.2:Math.max(1.5,Math.min(6,Math.abs(me.v)+1.2)),dt);else{p.v=damp(p.v,0,8,dt);p.yaw=dampAng(p.yaw,me.yaw,3,dt)}}
 hacker(dt){this.hcd-=dt;if(this.hcd>0)return;this.hcd=.5;const G=this.G,S=this.sim,me=G.me,W=G.wanted,t=this.team[2];const shop=me.car?null:shopAt(me.x,me.z);const use=(k,a,cd)=>{S.hack(k,a);this.hcd=cd;this.say(`${t.name} الهكر ${HACKS[k]}`)};
  if(shop&&(me.w>0||me.m)&&!(S.off[shop.id]>S.t)&&!S.rob[shop.id]?.al)return use('alarm',shop.id,14);if(S.drill&&S.drill.p<.6)return use('vault',0,40);
  if([...G.peds.values()].some(p=>p.ai.m==='call'))return use('jam',0,42);if(W.s>=2&&me.car&&[...G.cars.values()].some(c=>c.type===4&&c.siren&&dist2(c.x,c.z,me.x,me.z)<38))return use('stall',0,55);
  if(W.s>=3&&W.lost>5&&W.lost<50)return use('decoy',0,55);if(W.s>=3&&(W.k.p.length||W.k.f.length))return use('wipe',0,65)}}
