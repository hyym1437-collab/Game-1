// اللعب مع الأصحاب: جهاز صاحب الغرفة يدير المباراة، والباقين يتصلون فيه مباشرة (WebRTC)
import Peer from'peerjs';
import{Game,ITEM,SWORDS,PICKS,CURS,maxHp}from'./sim.js';
import{G,W,H,HARD}from'./world.js';
const PRE='hussain-bedwars-v1-',AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',HOLD=['sword','block','bow','apple','fire','tnt','pick'];
export const clean=s=>String(s??'').replace(/[<>&"'`\\\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,12)||'لاعب';
const q2=v=>Math.round(v*100)/100,num=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b,int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
function opts(){const b=new URLSearchParams(location.search).get('broker');if(!b)return{};const[h,p]=b.split(':');return{host:h,port:+p,path:'/',secure:false,config:{iceServers:[]}}}
export const ERR={'peer-unavailable':'ما لقينا غرفة بهذا الرمز. تأكد منه وإن صاحبك فاتح الغرفة','browser-incompatible':'متصفحك ما يدعم اللعب مع الأصحاب. جرّب Chrome أو Edge',full:'الغرفة مليانة (16 لاعب)',ver:'نسختك تختلف عن نسخة صاحبك. خذ منه آخر ملف للعبة',lost:'انقطع الاتصال بصاحب الغرفة',net:'ما قدرنا نتصل. تأكد من الإنترنت وجرّب مرة ثانية'};
export const VER=3;
class Base{constructor(){this.cb={};this.dead=false}on(k,f){this.cb[k]=f;return this}fire(k,...a){this.cb[k]?.(...a)}
  fail(t){if(this.dead)return;this.close();this.fire('error',ERR[t]||ERR.net)}
  close(){this.dead=true;clearInterval(this.iv);try{this.peer?.destroy()}catch{}}}
export class Host extends Base{
  constructor(name,team){super();this.isHost=true;this.pid='host';this.players=[{pid:'host',name,team}];this.con=new Map();this.set={diff:0,fill:true};this.n=0;this.g=null;this.start()}
  start(k=0){this.code=Array.from(crypto.getRandomValues(new Uint8Array(5)),v=>AB[v%AB.length]).join('');const p=this.peer=new Peer(PRE+this.code,opts());
    p.on('open',()=>{this.open=true;this.fire('open',this.code);this.fire('lobby')});
    p.on('error',e=>{if(e.type==='unavailable-id'&&k<5){p.destroy();this.start(k+1)}else if(!this.open)this.fail(e.type)});
    p.on('disconnected',()=>{if(!this.dead&&!p.destroyed)setTimeout(()=>{try{!this.dead&&p.disconnected&&p.reconnect()}catch{}},2000)});
    p.on('connection',c=>{c.on('data',m=>{try{this.msg(c,m)}catch(e){console.warn(e)}});c.on('close',()=>this.drop(c));c.on('error',()=>this.drop(c))});
    clearInterval(this.iv);this.iv=setInterval(()=>{const n=Date.now();for(const[c,p]of this.con)if(n-p.seen>12000)this.drop(c)},2000)}
  send(c,m){if(c.open)try{c.send(m)}catch{}}
  all(m){for(const c of this.con.keys())this.send(c,m)}
  lobby(){this.all({t:'lobby',players:this.players.map(({pid,name,team})=>({pid,name,team})),set:this.set,code:this.code,live:!!this.g});this.fire('lobby')}
  room(t){return this.players.filter(p=>p.team===t).length<4}
  move(p,t){if(!int(t,0,3)||this.g||p.team===t||!this.room(t))return;p.team=t;this.lobby()}
  msg(c,m){if(!m||typeof m!=='object')return;let p=this.con.get(c);
    if(!p){if(m.t!=='hi')return;if(m.v!==VER){this.send(c,{t:'no',r:'ver'});return}if(this.players.length>=16){this.send(c,{t:'no',r:'full'});return}
      const cnt=[0,1,2,3].map(t=>this.players.filter(q=>q.team===t).length);p={pid:'p'+(++this.n),name:clean(m.name),team:int(m.team,0,3)&&cnt[m.team]<4?m.team:cnt.indexOf(Math.min(...cnt)),seen:Date.now(),q:[]};
      this.con.set(c,p);this.players.push(p);this.send(c,{t:'you',pid:p.pid});this.fire('join',p);this.lobby();if(this.g&&!this.g.over){const e=this.g.enter({...p});if(e){p.team=e.team;this.roster()}this.sendStart(c)}return}
    p.seen=Date.now();if(m.t==='team')this.move(p,m.team);else if(m.t==='bye')this.drop(c);
    const g=this.g,e=g?.ents.find(e=>e.pid===p.pid);if(!e)return;
    if(m.t==='i'){if(m.ep!==e.ep||!e.alive)return;if(!num(m.x,-40,W+40)||!num(m.y,-60,80)||!num(m.z,-40,W+40)||![m.vx,m.vy,m.vz,m.yaw,m.pitch].every(v=>num(v,-1e4,1e4)))return;
      Object.assign(e,{x:m.x,y:m.y,z:m.z,vx:m.vx,vy:m.vy,vz:m.vz,yaw:m.yaw,pitch:m.pitch,ground:!!m.gr,hold:HOLD.includes(m.h)?m.h:'sword'});e.in.run=!!m.run;this.aim(e,m.a);
      const w=m.m;e.want=Array.isArray(w)&&w.length===3&&w.every(v=>int(v,0,W))&&Math.hypot(w[0]+.5-e.x,w[1]+.5-e.y-1.5,w[2]+.5-e.z)<7?w:null;if(!e.want)e.mine=null}
    else if(m.t==='a'){this.aim(e,m.a);const k=m.k;
      if(k==='atk')g.attack(e,int(m.h,0,15)?m.h:-1);
      else if(k==='pl'){const{x,y,z}=m;if(!int(x,0,W)||!int(y,0,H)||!int(z,0,W))return;const ok=['wool','wood','stone','obs','tnt'].includes(m.i)&&Math.hypot(x+.5-e.x,y+.5-e.y-1,z+.5-e.z)<8&&g.place(e,m.i,x,y,z);if(!ok)this.send(c,{t:'fix',x,y,z,b:g.w.get(x,y,z),p:+g.w.placed(x,y,z)})}
      else if(k==='sh')g.shoot(e,num(m.p,0,1)?m.p:.5);else if(k==='fi')g.fireball(e);else if(k==='eat')g.eat(e);
      else if(k==='buy'){if(typeof m.i==='string'&&Object.hasOwn(ITEM,m.i))g.buy(e,m.i)}
      else if(k==='say'){if(typeof m.x==='string')g.say(e,m.x)}
      else if(k==='fall'&&num(m.d,0,60)&&e.alive)g.damage(e,m.d,null,{kind:'fall'})}}
  aim(e,a){if(Array.isArray(a)&&a.length===3&&a.every(v=>num(v,-1.01,1.01)))e.aim=a}
  drop(c){const p=this.con.get(c);if(!p)return;this.con.delete(c);try{c.close()}catch{}this.players=this.players.filter(q=>q!==p);this.fire('left',p);if(this.g){const e=this.g.leave(p.pid);if(e)this.roster()}this.lobby()}
  begin(){const g=this.g=new Game({diff:this.set.diff,fill:this.set.fill,players:this.players.map(p=>({...p,remote:p.pid!=='host'}))});for(const p of this.players){const e=g.ents.find(e=>e.pid===p.pid);if(e)p.team=e.team}g.ev.length=0;for(const c of this.con.keys())this.sendStart(c);this.acc=0;this.q=[];return g}
  end(){this.g=null;this.lobby()}
  sendStart(c){this.con.get(c).q=[];const g=this.g,w=g.w,b=[];for(let i=0;i<w.v.length;i++)if(w.pl[i])b.push(i,w.v[i]);this.send(c,{t:'start',roster:g.ents.map(e=>[e.name,e.pid]),b,s:this.snap(this.con.get(c),[])})}
  roster(){this.all({t:'roster',r:this.g.ents.map(e=>[e.name,e.pid])});this.fire('roster')}
  collect(ev){for(const v of ev){if(v.t==='coin'&&!v.e.remote)continue;const o={...v};if(o.e)o.e=o.e.id;if(o.by)o.by=o.by.id;if(o.it)o.it=o.it.id;for(const k in o)if(typeof o[k]==='number')o[k]=q2(o[k]);this.q.push(o)}}
  snap(p,ev){const g=this.g,e=g.ents.find(e=>e.pid===p.pid);this.sh??=null;const S=this.sh||{T:q2(g.t),e:g.ents.map(e=>[q2(e.x),q2(e.y),q2(e.z),q2(e.vx),q2(e.vy),q2(e.vz),q2(e.yaw),q2(e.pitch),q2(e.hp),(e.alive?1:0)|(e.out?2:0)|(e.ground?4:0),e.sword,e.armor,e.pick,HOLD.indexOf(e.hold),e.st.k,e.st.d,e.st.beds]),G:g.gens.map(x=>x.n),tm:g.teams.map(t=>[+t.bed,+t.out,t.up.sharp,t.up.prot,t.up.forge]),p:g.arrows.map(a=>[a.id,a.k,q2(a.x),q2(a.y),q2(a.z),q2(a.vx),q2(a.vy),q2(a.vz)]),b:g.tnts.map(a=>[a.id,q2(a.x),q2(a.y),q2(a.z),q2(a.t)]),o:g.over};
    return{t:'s',...S,ev,me:e?{inv:e.inv,pu:e.pu,bow:e.bow,resp:q2(Math.min(99,e.resp)),ep:e.ep}:null}}
  tick(dt){if(!this.g)return;this.acc+=dt;if(this.acc<.05)return;this.acc=0;const q=this.q;this.q=[];if(!this.con.size)return;this.sh=null;const base=this.snap({pid:'-'},q);this.sh=base;for(const[c,p]of this.con){const tm=this.g.ents.find(e=>e.pid===p.pid)?.team;p.q.push(...q.filter(v=>v.t==='chat'?v.team===tm:v.t!=='coin'||this.g.ents[v.e].pid===p.pid));if(c.dataChannel?.bufferedAmount>4e5)continue;const m=this.snap(p,p.q);p.q=[];this.send(c,m)}this.sh=null}
}
// نسخة اللاعب المتصل: تعرض ما يرسله صاحب الغرفة، وتحرك لاعبها محليًا عشان ما يحس بتأخير
export class Replica extends Game{
  constructor(m,net){super({roster:m.roster});this.net=net;this.acc=0;const w=this.w;for(let i=0;i<m.b.length;i+=2){w.v[m.b[i]]=m.b[i+1];w.pl[m.b[i]]=1}this.meE=this.ents.find(e=>e.pid===net.pid)||null;this.apply(m.s,true)}
  apply(m,first){this.t=m.T;m.e.forEach((a,i)=>{const e=this.ents[i],mine=e===this.meE&&!first;if(!mine){e.tx=a[0];e.ty=a[1];e.tz=a[2];if(first||!e.alive||Math.hypot(e.x-a[0],e.z-a[2])>5){e.x=a[0];e.y=a[1];e.z=a[2]}e.vx=a[3];e.vy=a[4];e.vz=a[5];e.yaw=a[6];e.pitch=a[7];e.ground=!!(a[9]&4);e.hold=HOLD[a[13]]||'sword'}
      e.hp=a[8];e.alive=!!(a[9]&1);e.out=!!(a[9]&2);e.sword=a[10];e.armor=a[11];e.pick=a[12];e.st={k:a[14],d:a[15],beds:a[16]}});
    m.G.forEach((n,i)=>this.gens[i].n=n);m.tm.forEach((a,i)=>{const T=this.teams[i];if(T.bed&&!a[0])T.base.bed.forEach(([x,z])=>this.w.set(x,G,z,0));T.bed=!!a[0];T.out=!!a[1];T.up={sharp:a[2],prot:a[3],forge:a[4]}});
    this.arrows=m.p.map(a=>({id:a[0],k:a[1],x:a[2],y:a[3],z:a[4],vx:a[5],vy:a[6],vz:a[7]}));this.tnts=m.b.map(a=>({id:a[0],x:a[1],y:a[2],z:a[3],t:a[4]}));
    const e=this.meE,o=m.me;if(e&&o){Object.assign(e.inv,o.inv);e.pu=o.pu;e.bow=o.bow;e.resp=o.resp;if(first)e.ep=o.ep}
    for(const v of m.ev){if(v.e!=null)v.e=this.ents[v.e];if(v.by!=null)v.by=this.ents[v.by];if(v.it)v.it=ITEM[v.it];
      if(v.t==='place'){this.w.set(v.x,v.y,v.z,v.b,1);if(v.e===e)continue}else if(v.t==='break')this.w.set(v.x,v.y,v.z,0);
      else if(v.t==='spawn'&&v.e===e){Object.assign(e,{x:v.x,y:v.y,z:v.z,vx:0,vy:0,vz:0,ep:v.ep,alive:true,fallY:v.y,mine:null});const b=this.w.bases[e.team];e.yaw=Math.atan2(b.ox,b.oz)}
      else if(v.t==='spawn'){Object.assign(v.e,{x:v.x,y:v.y,z:v.z})}
      else if(v.t==='hurt'){v.e.hurt=.38;if(v.e===e&&v.kb)this.push(e,v.kb)}
      else if((v.t==='swing'||v.t==='dig')&&v.e){if(v.e===e)continue;v.e.swing=.25}else if(v.t==='jump'&&v.e===e)continue;
      this.ev.push(v)}
    if(m.o&&!this.over)this.over=m.o}
  act(k,o={}){const e=this.meE;this.net.send({t:'a',k,a:this.dir(e).map(q2),...o})}
  attack(e,h){if(!e.alive||e.atkCd>0)return null;e.atkCd=.42;e.swing=.25;this.emit('swing',{e});this.act('atk',{h:h??-1});return null}
  place(e,k,x,y,z){if(!e.alive||e.inv[k]<=0||!this.canPlace(x,y,z))return false;e.inv[k]--;e.swing=.25;if(k!=='tnt'){const b=this.blockOf(e,k);this.w.set(x,y,z,b,1);this.emit('place',{x,y,z,e,b})}this.act('pl',{i:k,x,y,z});return true}
  mineAt(e,x,y,z,dt){const w=this.w,b=w.get(x,y,z);if(!b||(b<20&&!w.placed(x,y,z))||b-20===e.team){e.mine=null;return false}if(!e.mine||e.mine.x!==x||e.mine.y!==y||e.mine.z!==z)e.mine={x,y,z,p:0};const s=PICKS[e.pick].s,sp=b>=20||(b>=10&&b<14)?1+(s-1)*.3:s;e.mine.p=Math.min(.97,e.mine.p+dt*sp/HARD(b));if(e.swing<=0){e.swing=.25;this.emit('dig',{x,y,z,b})}return false}
  buy(e,id){if(!e.alive||!this.nearShop(e)||this.canBuy(e,id)!=='ok')return false;const it=ITEM[id];e.inv[it.cur]-=this.price(e,it);if(it.lv)e[it.lv[0]]=it.lv[1];else if(it.q)e.inv[id]+=it.q;this.act('buy',{i:id});return true}
  shoot(e,p){if(!e.bow||e.inv.arrow<=0||!e.alive)return false;this.act('sh',{p});return true}
  fireball(e){if(e.inv.fire<=0||!e.alive)return false;e.inv.fire--;this.act('fi');return true}
  eat(e){if(e.inv.apple<=0||e.hp>=maxHp(e)||!e.alive)return false;e.inv.apple--;this.act('eat');return true}
  say(e,x){x=String(x).trim().slice(0,90);if(!x)return false;this.act('say',{x});return true}
  damage(e,d,by,o){if(o?.kind==='fall')this.act('fall',{d:q2(d)})}
  kill(){}
  step(dt){this.t+=dt;const me=this.meE;for(const e of this.ents){e.swing-=dt;e.hurt-=dt;e.atkCd-=dt;if(e===me||!e.alive)continue;e.tx+=e.vx*dt;e.tz+=e.vz*dt;if(!e.ground)e.ty+=e.vy*dt;const f=Math.min(1,dt*14);e.x+=(e.tx-e.x)*f;e.y+=(e.ty-e.y)*f;e.z+=(e.tz-e.z)*f}
    if(me?.alive&&me.y>-30)this.move(me,dt);for(const a of this.arrows){a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;if(a.k==='arrow')a.vy-=13*dt}for(const b of this.tnts)b.t-=dt;
    this.acc+=dt;if(this.acc>=.033&&me){this.acc=0;const m=me.mine;this.net.send({t:'i',ep:me.ep,x:q2(me.x),y:q2(me.y),z:q2(me.z),vx:q2(me.vx),vy:q2(me.vy),vz:q2(me.vz),yaw:q2(me.yaw),pitch:q2(me.pitch),a:this.dir(me).map(q2),gr:+me.ground,run:+me.in.run,h:me.hold,m:m?[m.x,m.y,m.z]:0})}}
}
export class Client extends Base{
  constructor(code,name,team){super();this.players=[];this.set={};this.code=code;const p=this.peer=new Peer(opts());let ok=false;const to=setTimeout(()=>!ok&&this.fail('peer-unavailable'),15000);
    p.on('error',e=>{if(!ok||e.type==='peer-unavailable'){clearTimeout(to);this.fail(e.type)}});
    p.on('open',()=>{const c=this.c=p.connect(PRE+code,{reliable:true,serialization:'json'});c.on('open',()=>this.send({t:'hi',v:VER,name,team}));
      c.on('data',m=>{this.seen=Date.now();if(m.t==='you'){ok=true;clearTimeout(to);this.pid=m.pid;this.fire('open',code)}else if(m.t==='no'){clearTimeout(to);this.fail(m.r)}else if(m.t==='lobby'){this.players=m.players;this.set=m.set;this.live=m.live;if(!m.live)this.g=null;this.fire('lobby')}
        else if(m.t==='start'){this.g=new Replica(m,this);this.fire('start',this.g)}else if(this.g){const g=this.g;if(m.t==='s')g.apply(m);else if(m.t==='roster'){m.r.forEach(([n,p],i)=>{g.ents[i].name=n;g.ents[i].pid=p});this.fire('roster')}else if(m.t==='fix'){g.w.set(m.x,m.y,m.z,m.b,m.p);this.fire('fix',m)}}});
      c.on('close',()=>this.fail('lost'))});
    this.iv=setInterval(()=>{this.send({t:'hb'});if(ok&&Date.now()-this.seen>12000)this.fail('lost')},2500)}
  send(m){if(this.c?.open)try{this.c.send(m)}catch{}}
  close(){this.send({t:'bye'});this.dead=true;clearInterval(this.iv);const p=this.peer;setTimeout(()=>{try{p.destroy()}catch{}},150)}
}
