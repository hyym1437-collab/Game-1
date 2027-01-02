// Jobs around the city, run by the crew host: the money truck, small shops at night, and the search points after a robbery
import {clamp,dist2,angDiff,los,pick} from './util.js';
import {shops,shopAt,outside,rc,NB,PITCH,LIM,groundY,isNight} from './city.js';
import {TYPES} from './cars.js';
const R=Math.random,BAGS=6;
const banks=()=>shops.filter(s=>s.type==='bank');
export const nearBank=(x,z,r=62)=>banks().some(b=>dist2(b.door.x,b.door.z,x,z)<r);
// the back doors of the truck
export const rear=(c,o=.9)=>{const L=TYPES[6].L/2+o;return[c.x-Math.sin(c.yaw)*L,c.z-Math.cos(c.yaw)*L]};
export class Jobs{constructor(sim,from){this.sim=sim;this.G=sim.G;this.op=new Map;for(const i of from?.op||[])if(i>=1000)this.op.set(i%1000,'p');this.tk=null;this.tt=45+R()*40;this.cp=null;this.pend=null;this.nt=0;for(const c of[...this.G.cars.values()])if(c.type===6)this.G.cars.delete(c.id)}
 lead(){const P=[...this.G.players.values()].filter(p=>p.hp>0);return P.find(p=>p.id===this.G.chiefId())||P[0]||null}
 view(){const T=this.tk,t=this.sim.t,r=Math.round;return{op:[...this.op].map(([i,k])=>i+(k==='p'?this.sim.off[i]>t?2000:1000:0)),tk:T?[r(T.c.x),r(T.c.z),['go','park','stop','open','done'].indexOf(T.ph),T.n,T.c.id]:null,cp:this.cp?this.cp.P.map(p=>[r(p.x),r(p.z),p.ax,p.d,p.st]):[]}}
 // ---------- small shops close at ten, banks never do ----------
 picked(id){return this.op.get(id)==='p'}
 night(dt){this.nt-=dt;if(this.nt>0)return;this.nt=.5;const G=this.G,S=this.sim,n=isNight(G.hour);
  if(n!==this.was){if(this.was!=null||n)G.note(n?'night':'day');this.was=n;if(n){for(const s of shops)if(s.small&&!this.op.has(s.id)&&this.busy(s)){this.op.set(s.id,'x');s.xt=S.t}}else this.op.clear()}
  if(!n)return;
  for(const[id,k]of this.op){if(k!=='x')continue;const s=shops[id];let in_=0,P=0;for(const p of G.peds.values()){if(p.shop===id+1&&p.st!==4&&(['idle','walk','wait'].includes(p.ai.m)||S.t-s.xt>50)){p.shop=0;p.ai={m:'walk',wp:[s.door.x+(R()-.5)*3,s.door.z+(R()-.5)*3],dr:0}}if(p.st!==4&&shopAt(p.x,p.z)===s)in_++}for(const q of G.players.values())if(shopAt(q.x,q.z)===s)P++;
   if(!in_&&!P||S.t-s.xt>90&&!P){for(const p of[...G.peds.values()])if(p.kind!=='b'&&p.kind!=='r'&&shopAt(p.x,p.z)===s)G.peds.delete(p.id);this.op.delete(id);s.live=false}}}
 busy(s){for(const m of[this.G.peds,this.G.players])for(const p of m.values())if(shopAt(p.x,p.z)===s)return true;return false}
 pickLock(pl,id){const s=shops[id];if(!s?.small||!isNight(this.G.hour)||this.op.has(id)||dist2(pl.x,pl.z,s.door.x,s.door.z)>5)return;this.op.set(id,'p');for(const p of this.G.peds.values())if((p.kind==='c'||p.kind==='k')&&p.st!==4&&dist2(p.x,p.z,pl.x,pl.z)<13&&los(p.x,1.6,p.z,pl.x,1.3,pl.z))this.sim.witness(p,pl,1)}
 camera(pl,id){const S=this.sim,s=shops[id];if(!s||!this.picked(id)||S.off[id]>S.t||shopAt(pl.x,pl.z)!==s)return;S.robbing(s,pl,2);const r=S.rob[id];if(r.al)return;r.al=1;S.tips.push({...S.desc(pl),p:null});this.G.note('cam');S.report(s.door.x,s.door.z,2)}
 // ---------- the money truck: an armoured truck and a jeep of guards behind it ----------
 truck(dt,cars){const T=this.tk,G=this.G,S=this.sim;if(!T){if(!G.play)return;this.tt-=dt;if(this.tt<0){this.tt=12;const L=this.lead();if(L&&G.wanted.s<3)this.spawn(L)}return}
  const c=T.c,j=T.j;T.t+=dt;T.g=T.g.filter(p=>G.peds.has(p.id));if(!G.cars.has(c.id)){this.end();return}c.hp=Math.max(c.hp,25);let d=1e9;for(const p of G.players.values())d=Math.min(d,dist2(p.x,p.z,c.x,c.z));
  if(T.ph==='go'){S.traffic(c,dt,cars);this.tow(T,dt);T.pk-=dt;const r=c.ai;if(T.pk<0&&r?.pts&&r.i>(r.turn||0)+2&&r.i<r.pts.length-5&&!nearBank(c.x,c.z,70)&&!this.cp){T.ph='park';T.pt=24}if(T.t>420&&d>130)return this.end();this.threat(T,dt)}
  else if(T.ph==='park'){c.v=Math.max(0,c.v-9*dt);c.brake=1;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);c.x+=s*c.v*dt;c.z+=k*c.v*dt;this.tow(T,dt);T.pt-=dt;if(c.v<.5&&!T.g.length&&d<90)this.out(T,0);this.threat(T,dt);if(T.ph==='park'&&T.pt<0){for(const p of T.g)if(p.st!==4)G.peds.delete(p.id);T.g=T.g.filter(p=>p.st===4);T.ph='go';T.pk=45+R()*30}}
  else{if(T.call>0&&!(S.jam>S.t)&&(T.call-=dt)<=0&&T.g.some(p=>p.st!==4)){S.report(c.x,c.z,3)}if(d>(T.ph==='done'?60:120)||T.ph==='done'&&T.t>90&&d>25)this.end()}}
 spawn(L){const S=this.sim;for(let i=0;i<40;i++){const a=[Math.floor(R()*(NB+1)),Math.floor(R()*(NB+1))],b=pick(S.adj(a)),x=(rc(a[0])+rc(b[0]))/2,z=(rc(a[1])+rc(b[1]))/2,d=dist2(x,z,L.x,L.z);if(d<105||d>215||nearBank(x,z))continue;
   const r=S.route(a,b,.35),q=r.pts[0],yaw=Math.atan2(rc(b[0])-rc(a[0]),rc(b[1])-rc(a[1])),c=S.addCar(6,7,88200+Math.floor(R()*700),q[0],q[1],yaw,{own:'cash',drv:'b',on:1,patrol:1}),s=Math.sin(yaw),k=Math.cos(yaw);c.ai=r;c.v=7;const j=S.addCar(1,1,88100+Math.floor(R()*90),q[0]-s*10.5,q[1]-k*10.5,yaw,{own:'cash',drv:'b',on:1});
   const tr=[];for(let i=24;i>=0;i--)tr.push([c.x-s*i*.5,c.z-k*i*.5,yaw]);this.tk={c,j,tr,ph:'go',t:0,pk:25+R()*25,g:[],n:BAGS,val:Math.round((5200+R()*4200)/100)*100,bl:0};this.G.note('tk0');return true}return false}
 // the jeep drives exactly where the truck drove
 tow(T,dt){const c=T.c,j=T.j,tr=T.tr,l=tr[tr.length-1];if(dist2(c.x,c.z,l[0],l[1])>.5){tr.push([c.x,c.z,c.yaw]);if(tr.length>40)tr.shift()}if(!j)return;const q=tr[Math.max(0,tr.length-22)],k=1-Math.exp(-7*dt);j.x+=(q[0]-j.x)*k;j.z+=(q[1]-j.z)*k;j.yaw+=angDiff(j.yaw,q[2])*k;j.v=c.v;j.brake=c.brake;j.on=1;j.y=0}
 // three men on foot around the truck; fight=1: they come out shooting
 out(T,fight){const c=T.c,s=Math.sin(c.yaw),k=Math.cos(c.yaw);for(const[a,b]of[[2.3,1],[-2.3,-1.2],[2.2,-5.4]]){const x=c.x+k*a+s*b,z=c.z-s*a+k*b,y=c.yaw+(a>0?1:-1)*1.57,p=this.sim.addPed('g',x,z,Math.floor(R()*9999),{w:1,tk:1,yaw:y});p.ai={m:fight?'fight':'idle',hy:y,fire:fight?1+R():.8,tk:1};T.g.push(p)}}
 threat(T,dt){const G=this.G,c=T.c,s=Math.sin(c.yaw),k=Math.cos(c.yaw);let h=null;for(const p of G.players.values()){if(p.hp<=0)continue;const q=p.car?G.cars.get(p.car):null,o=q||p,dx=o.x-c.x,dz=o.z-c.z,d=Math.hypot(dx,dz);if(d>16)continue;const f=dx*s+dz*k,l=Math.abs(dx*k-dz*s),bad=p.m||p.w>0;if(q?f>2&&f<12&&l<3.2&&Math.abs(q.v)<2&&(bad||Math.abs(Math.sin(q.yaw-c.yaw))>.5||Math.cos(q.yaw-c.yaw)<0):bad&&d<14&&los(c.x,2.4,c.z,p.x,1.3,p.z))h=p}
  T.bl=h?T.bl+dt:0;if(T.bl>(h?.car?1.6:.8))this.alert(h)}
 alert(pl){const T=this.tk,S=this.sim;if(!T||T.ph!=='go'&&T.ph!=='park')return;const was=T.ph;T.ph='stop';T.t=0;T.call=16;for(const c of[T.c,T.j])if(c){c.v=0;c.drv='';c.on=0;c.keep=1;c.ai=null}if(was==='go')this.out(T,1);else for(const p of T.g){p.ai.m='fight';p.ai.fire=1+R()}if(pl)S.crime(pl,3);this.G.note('tk1')}
 open(pl,force){const T=this.tk;if(!T)return;if(!force&&(T.ph!=='stop'||dist2(pl.x,pl.z,...rear(T.c))>4.5))return;if(T.ph==='go'||T.ph==='park')this.alert(pl);if(T.ph!=='stop')return;T.ph='open';const c=T.c,k=Math.cos(c.yaw),s=Math.sin(c.yaw),[x,z]=rear(c,.7);for(const a of[-1.3,1.3]){const p=this.sim.addPed('g',x+k*a,z-s*a,Math.floor(R()*9999),{w:1,tk:1,yaw:c.yaw+Math.PI});p.ai={m:'fight',fire:1.5+R()*.8,tk:1};T.g.push(p)}this.G.note('tk2');this.rob(pl)}
 bag(pl,t){const T=this.tk;if(!T||T.ph!=='open'||T.n<1)return 0;if(!t&&dist2(pl.x,pl.z,...rear(T.c))>5)return 0;T.n--;const v=Math.round(T.val*(.85+R()*.3));this.sim.crime(pl,3);this.rob(pl);if(t)this.sim.help.gain(pl,t,v);else this.G.emit('tgain',pl.id,v);if(!T.n){T.ph='done';T.t=0;this.G.note('tk3')}return v}
 end(){const T=this.tk,G=this.G;if(!T)return;for(const c of[T.c,T.j])if(c&&!G.players.has(c.drv))G.cars.delete(c.id);else if(c)c.own='';for(const p of T.g)if(p.st!==4)G.peds.delete(p.id);this.tk=null;this.tt=150+R()*110}
 // somebody of the crew shot at one of the two cars, or a rocket landed next to them
 touch(id,pl){const T=this.tk;if(T&&(T.c.id===id||T.j?.id===id))this.alert(pl)}
 blast(pl,x,z){const T=this.tk;if(!T)return;if(dist2(T.c.x,T.c.z,x,z)<5.5)this.open(pl,1);else if(dist2(T.c.x,T.c.z,x,z)<20)this.alert(pl)}
 // thieves of the robots carry the sacks too
 bot(t,p,dt,L){const T=this.tk,S=this.sim;if(!T||T.ph!=='open'||T.n<1||t.role!=='s'||S.help.mode!=='follow'||L.car||dist2(L.x,L.z,T.c.x,T.c.z)>32||T.g.some(q=>q.st!==4&&q.ai.m==='fight'))return false;const s=Math.sin(T.c.yaw),k=Math.cos(T.c.yaw),[x,z]=rear(T.c,1.1),o=(t.i%3-1)*.9,a=x+k*o,b=z-s*o;p.aim=0;if(dist2(p.x,p.z,a,b)>1.2&&!(t.tb>0)){p.st=0;S.go(p,a,b,5.2,dt);return true}p.v=0;p.st=8;p.w=0;p.yaw=T.c.yaw;t.tb=(t.tb||0)+dt;if(t.tb>1.7){t.tb=0;p.st=0;this.bag(L,t)}return true}
 // ---------- after any robbery the street is closed on both sides and everybody is searched, seen or not ----------
 rob(pl,quiet){if(!pl||outside(pl.x,pl.z))return;const s=shopAt(pl.x,pl.z),x=s?s.door.x:pl.x,z=s?s.door.z:pl.z;if(this.cp&&dist2(this.cp.x,this.cp.z,x,z)<100){this.cp.t=Math.max(this.cp.t,150);return}if(this.pend){if(!quiet)this.pend.t=Math.min(this.pend.t,9);return}this.pend={t:quiet?38:9,x,z}}
 close(x,z){const S=this.sim,[cx,cz]=S.curb(x,z),vert=dist2(cx,0,rc(Math.round((cx+LIM)/PITCH)),0)<.1&&Math.abs(cz-rc(Math.round((cz+LIM)/PITCH)))>.1,u=vert?cz:cx,w=vert?cx:cz,i=clamp(Math.floor((u+LIM)/PITCH),0,NB-1),P=[],add=(u,w,v,d)=>{if(Math.abs(w)>LIM+1||Math.abs(u)>LIM-4)return;P.push({x:v?w:u,z:v?u:w,ax:v?1:0,d,st:0,t:0,S:{}})};
  for(const[e,d]of[[rc(i),-1],[rc(i+1),1]]){if(Math.abs(u-e)>34)add(e-d*12,w,vert,d);else{ // the shop is next to the crossing: close the three streets that leave it
    add(e+d*13,w,vert,d);for(const q of[-1,1])add(w+q*13,e,!vert,q)}}
  return P}
 check(dt){const G=this.G,S=this.sim,W=G.wanted,q=this.pend;if(q&&(q.t-=dt)<0){this.pend=null;const near=[...G.players.values()].some(p=>p.hp>0&&dist2(p.x,p.z,q.x,q.z)<170);if(near){if(this.cp)this.lift();const P=this.close(q.x,q.z);if(P.length){this.cp={x:q.x,z:q.z,t:170,P};G.note('ck')}}}
  const C=this.cp;if(!C)return;C.t-=dt;let d=1e9;for(const p of G.players.values())d=Math.min(d,dist2(p.x,p.z,C.x,C.z));if(C.t<0||d>190||!C.P.length){this.lift();return}
  for(const p of[...C.P]){p.t+=dt;const X=p.ax?0:1,Z=p.ax?1:0; // unit vector along the street
   if(!p.st){if(!p.c){p.y=Math.atan2(X*-p.d,Z*-p.d);p.c=S.addCar(4,0,Math.floor(R()*9e5)+1000,p.x,p.z,p.y,{drv:'b',on:1,siren:1,keep:1,ck:1,crew:0})}const k=clamp(p.t/4.5,0,1),r=70*(1-k)*(1-k),c=p.c;let a=(p.ax?p.z:p.x)+p.d*(r+3.8);a=clamp(a,-LIM-3,LIM+3);const o=6.3;c.x=p.ax?p.x+o:a;c.z=p.ax?a:p.z+o;c.v=k<1?30*(1-k):0;c.y=0;
     if(k>=1){p.st=1;c.drv='';c.v=0;p.L=[-.2,-5.6].map(o=>{const x=p.x+(p.ax?o:p.d*1.6),z=p.z+(p.ax?p.d*1.6:o),y=p.y,q=S.addPed('p',x,z,undefined,{yaw:y,w:1});q.ai={m:'seek',car:c.id,ck:[x,z,y]};return q})}continue}
   if(!p.L.some(q=>q.st!==4&&G.peds.has(q.id)&&q.ai.ck)){this.free(p);continue}
   for(const m of G.players.values()){const o=p.S[m.id],al=((p.ax?m.z-p.z:m.x-p.x))*p.d,la=Math.abs(p.ax?m.x-p.x:m.z-p.z);if(m.hp<=0||m.busted||la>9||Math.abs(al)>(o?17:13)){if(o&&!o.ok)G.emit('ckp',m.id,'left');if(!(o?.ok>S.t))delete p.S[m.id];continue}
    if(!o){p.S[m.id]={side:Math.sign(al)||1,t:0};G.emit('ckp',m.id,'stop');continue}if(o.ok)continue;
    const c=m.car?G.cars.get(m.car):null,v=Math.abs(c?c.v:m.v);if(al*o.side<-2.5){this.caught(p,m,'run');break}
    if(v<1.3){if(!o.t)G.emit('ckp',m.id,'srch');o.t+=dt;if(o.t>3.4){if(m.b||m.m||m.w||S.match(m,5)){this.caught(p,m,'bad');break}o.ok=S.t+60;G.emit('ckp',m.id,'ok')}}}}}
 caught(p,m,how){const S=this.sim,W=this.G.wanted;this.G.emit('ckp',m.id,how);S.identify(m);W.heat=Math.max(W.heat,2);for(const q of p.L||[]){q.ai.ck=0;q.ai.tg=m.id;q.ai.see=.4;q.ai.fire=1.2}this.free(p)}
 free(p){const C=this.cp;for(const q of p.L||[])q.ai.ck=0;if(p.c){p.c.ck=0;if(!p.st)this.G.cars.delete(p.c.id);else if(p.c.drv==='b')p.c.drv=''}if(C)C.P.splice(C.P.indexOf(p),1)}
 lift(){while(this.cp?.P.length)this.free(this.cp.P[0]);if(this.cp)this.G.note('ckoff');this.cp=null}
 calm(){if(this.cp)for(const p of this.cp.P)p.L=[];this.cp=null;this.pend=null}
 step(dt,cars){this.night(dt);this.truck(dt,cars);this.check(dt)}}
