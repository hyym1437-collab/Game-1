// غرف الأصحاب: صاحب الغرفة يوصّل بين الأجهزة (WebRTC). كل لاعب كراجه وفلوسه عنده
import Peer from'peerjs';import{okCar}from'./cars.js';import{MODELS,SLOTS}from'./data.js';
const PRE='hussain-sayyara-v1-',AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',num=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
export const clean=(s,n=14)=>String(s??'').replace(/[<>&"'`\\\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n);
const opts=()=>{const b=new URLSearchParams(location.search).get('broker');if(!b||!/^(localhost|127\.0\.0\.1):\d+$/.test(b))return{};const[h,p]=b.split(':');return{host:h,port:+p,path:'/',secure:false,config:{iceServers:[]}}};
export const ERR={'peer-unavailable':'ما لقينا غرفة بهذا الرمز. تأكد منه وإن صاحبك فاتح اللعبة','browser-incompatible':'متصفحك ما يدعم اللعب مع الأصحاب. جرّب Chrome أو Edge',full:'الغرفة مليانة (8 لاعبين)',lost:'انقطع الاتصال بصاحب الغرفة. لعبتك محفوظة وتقدر تكمّل',net:'ما قدرنا نتصل. تأكد من الإنترنت وجرّب مرة ثانية'};
// الحالة: [x,z,اتجاه,سرعة,موديل أو 0,لون,دركسون,أنوار]
const okS=s=>Array.isArray(s)&&num(s[0],-500,900)&&num(s[1],-500,900)&&num(s[2],-1e3,1e3)&&num(s[3],-120,120)&&(s[4]===0||!!MODELS[s[4]])&&num(s[5],0,0xffffff)&&num(s[6],-2,2)&&num(s[7],0,1);
const okI=i=>i&&typeof i==='object'?{name:clean(i.name)||'لاعب',slot:num(i.slot,0,SLOTS-1)?i.slot|0:0,sold:num(i.sold,0,1e6)?i.sold|0:0,cars:Array.isArray(i.cars)?i.cars.slice(0,6).map(c=>c&&MODELS[c.m]&&num(c.lx,-14,14)&&num(c.lz,-16,12)&&num(c.ly,-9,9)?{m:c.m,col:num(c.col,0,0xffffff)?c.col|0:0,yr:num(c.yr,2000,2030)?c.yr|0:2015,lx:c.lx,lz:c.lz,ly:c.ly}:null).filter(Boolean):[]}:null;
const okT=v=>{if(!v||typeof v!=='object'||typeof v.id!=='string'||!/^t[a-z0-9]{3,14}$/.test(v.id))return null;const o={id:v.id};if(v.p!==undefined){if(!num(v.p,0,1e9))return null;o.p=Math.round(v.p)}if(v.c){o.c=okCar(v.c);if(!o.c)return null}return o};
export class Room{
  constructor(info,cb){this.info=info;this.cb=cb;this.pl=new Map();this.con=new Map();this.n=0;this.slot=0}
  fire(k,...a){this.cb[k]?.(...a)}
  host(k=0){this.isHost=true;this.me='h';this.code=Array.from(crypto.getRandomValues(new Uint8Array(5)),v=>AB[v%AB.length]).join('');const p=this.peer=new Peer(PRE+this.code,opts());p.on('open',()=>{this.open=true;this.fire('open')});p.on('error',e=>{if(e.type==='unavailable-id'&&k<5){p.destroy();this.host(k+1)}else if(!this.open)this.fail(e.type)});this.keep(p);clearInterval(this.iv);
    p.on('connection',c=>{c.on('data',m=>{try{this.hmsg(c,m)}catch(e){console.warn(e)}});c.on('close',()=>this.drop(c));c.on('error',()=>this.drop(c))});this.iv=setInterval(()=>{const t=Date.now();for(const[c,q]of this.con)if(t-q.seen>15000)this.drop(c);const w={h:this.state};for(const[id,q]of this.pl)if(q.s)w[id]=q.s;this.all({t:'w',w})},100)}
  keep(p){p.on('disconnected',()=>{if(!this.dead&&!p.destroyed)setTimeout(()=>{try{!this.dead&&p.disconnected&&p.reconnect()}catch{}},2000)})}
  join(code){this.me=null;this.code=clean(code,5).toUpperCase();const p=this.peer=new Peer(opts());p.on('error',e=>{if(!this.open)this.fail(e.type)});this.keep(p);this.to=setTimeout(()=>{if(!this.open)this.fail('net')},20000);
    p.on('open',()=>{const c=this.h=p.connect(PRE+this.code,{reliable:true});c.on('open',()=>c.send({t:'hi',i:this.info}));c.on('data',m=>{try{this.cmsg(m)}catch(e){console.warn(e)}});c.on('close',()=>this.fail('lost'))});this.iv=setInterval(()=>{if(this.open){this.raw({t:'s',s:this.state});if(Date.now()-this.seen>15000)this.fail('lost')}},100)}
  raw(m){try{this.h?.open&&this.h.send(m)}catch{}}
  all(m,x){for(const c of this.con.keys())if(c!==x&&c.open)try{c.send(m)}catch{}}
  list(){const l={h:{...this.info,slot:0}};for(const[k,q]of this.pl)l[k]=q.i;this.all({t:'pl',l});this.fire('list')}
  hmsg(c,m){if(!m||typeof m!=='object')return;let q=this.con.get(c);if(!q){if(m.t!=='hi')return;if(this.pl.size>=SLOTS-1){c.send({t:'no'});return}const i=okI(m.i);if(!i)return;const us=new Set([...this.pl.values()].map(q=>q.i.slot));let s=1;while(us.has(s))s++;i.slot=s;q={id:'c'+(++this.n),i,seen:Date.now()};this.con.set(c,q);this.pl.set(q.id,q);c.send({t:'you',id:q.id,slot:s});this.list();this.fire('join',i.name);return}
    q.seen=Date.now();if(m.t==='s'){if(okS(m.s))q.s=m.s}else if(m.t==='i'){const i=okI(m.i);if(i){i.slot=q.i.slot;q.i=i;this.list()}}else if(m.t==='m')this.route({...m,from:q.id},c)}
  val(m){return m.k==='c'?clean(m.v,160):/^t.$/.test(m.k)?okT(m.v):num(m.v,0,1e9)?Math.round(m.v):0}
  // k: c كلام، pay تحويل، to عرض سيارة، ty موافق، tn رفض، tf تم، tx سحب العرض
  route(m,x){const o={t:'m',k:['c','pay','to','ty','tn','tf','tx'].includes(m.k)?m.k:'c',to:String(m.to).slice(0,5),from:m.from};o.v=this.val({k:o.k,v:m.v});if(o.v===null)return;if(o.to==='all'){this.all(o,x);if(o.from!=='h')this.fire('msg',o)}else if(o.to==='h')this.fire('msg',o);else for(const[c,q]of this.con)if(q.id===o.to)c.send(o)}
  send(k,to,v){const m={t:'m',k,to,v,from:this.me};this.isHost?this.route(m):this.raw(m)}
  cmsg(m){this.seen=Date.now();if(m.t==='no')return this.fail('full');if(m.t==='you'){this.me=m.id;this.slot=num(m.slot,0,SLOTS-1)?m.slot|0:1;this.open=true;clearTimeout(this.to);this.fire('open')}else if(m.t==='pl'){const old=this.pl;this.pl=new Map();for(const k in m.l)if(k!==this.me){const i=okI(m.l[k]);if(i)this.pl.set(k,{id:k,i,s:old.get(k)?.s})}this.fire('list')}else if(m.t==='w'){for(const k in m.w){const q=this.pl.get(k);if(q&&okS(m.w[k]))q.s=m.w[k]}}else if(m.t==='m'&&m.from!==this.me){const v=this.val(m);if(v!==null)this.fire('msg',{...m,v})}}
  drop(c){const q=this.con.get(c);if(!q)return;this.con.delete(c);this.pl.delete(q.id);this.list();this.fire('left',q.i.name)}
  update(info){this.info=info;this.isHost?this.list():this.raw({t:'i',i:info})}
  fail(t){if(this.dead)return;this.close();this.fire('fail',ERR[t]||ERR.net)}
  close(){this.dead=true;clearInterval(this.iv);clearTimeout(this.to);try{this.peer?.destroy()}catch{}}}
