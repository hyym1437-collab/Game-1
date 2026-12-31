// الأونلاين: صاحب الغرفة يوصّل بين الأجهزة (WebRTC). كل لاعب فلوسه وحفظه عنده
import Peer from'peerjs';import{okT}from'./trade.js';
const PRE='hussain-riyal-v5-',AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',num=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
export const clean=(s,n=14)=>String(s??'').replace(/[<>&"'`\\\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n);
const opts=()=>{const b=new URLSearchParams(location.search).get('broker');if(!b||!/^(localhost|127\.0\.0\.1):\d+$/.test(b))return{};const[h,p]=b.split(':');return{host:h,port:+p,path:'/',secure:false,config:{iceServers:[]}}};
export const ERR={'peer-unavailable':'ما لقينا غرفة بهذا الرمز. تأكد منه وإن صاحبك فاتح اللعبة','browser-incompatible':'متصفحك ما يدعم اللعب مع الأصحاب. جرّب Chrome أو Edge',full:'الغرفة مليانة (8 لاعبين)',lost:'انقطع الاتصال بصاحب الغرفة. لعبتك محفوظة وتقدر تكمّل',net:'ما قدرنا نتصل. تأكد من الإنترنت وجرّب مرة ثانية'};
// الحالة: [x,z,اتجاه,سرعة,مكان,مركبة,لبس]
const okS=s=>Array.isArray(s)&&num(s[0],-500,9000)&&num(s[1],-500,900)&&num(s[2],-1e3,1e3)&&num(s[3],-60,60)&&(s[4]===0||typeof s[4]==='string'&&s[4].length<8)&&(s[5]===0||['bike','old','sedan','suv','super','race'].includes(s[5]))&&Number.isInteger(s[6])&&num(s[6],0,24)&&num(s[7],0,11);
const ids=(a,x)=>Array.isArray(a)?a.filter(s=>typeof s==='string'&&s.length<10&&x.test(s)).slice(0,60):[];
const okI=i=>i&&typeof i==='object'?{name:clean(i.name)||'لاعب',homes:Array.isArray(i.homes)?i.homes.filter(h=>/^h\d{1,3}$/.test(h)).slice(0,60):[],open:/^h\d{1,3}$/.test(i.open)?i.open:0,price:num(i.price,1,9999)?Math.round(i.price):0,job:clean(i.job,40),own:ids(i.own,/^h\d{1,3}$/),cos:ids(i.cos,/^[a-z]+\d?$/),gar:ids(i.gar,/^[a-z]+$/),day:num(i.day,1,1e6)?i.day|0:1}:null;
export class Room{
  constructor(info,cb){this.info=info;this.cb=cb;this.pl=new Map();this.con=new Map();this.n=0}
  fire(k,...a){this.cb[k]?.(...a)}
  host(k=0){this.isHost=true;this.me='h';this.code=Array.from(crypto.getRandomValues(new Uint8Array(5)),v=>AB[v%AB.length]).join('');const p=this.peer=new Peer(PRE+this.code,opts());p.on('open',()=>{this.open=true;this.fire('open')});p.on('error',e=>{if(e.type==='unavailable-id'&&k<5){p.destroy();this.host(k+1)}else if(!this.open)this.fail(e.type)});this.keep(p);
    p.on('connection',c=>{c.on('data',m=>{try{this.hmsg(c,m)}catch(e){console.warn(e)}});c.on('close',()=>this.drop(c));c.on('error',()=>this.drop(c))});this.iv=setInterval(()=>{const t=Date.now();for(const[c,q]of this.con)if(t-q.seen>15000)this.drop(c);const w={h:this.state};for(const[id,q]of this.pl)if(q.s)w[id]=q.s;this.all({t:'w',w})},125)}
  keep(p){p.on('disconnected',()=>{if(!this.dead&&!p.destroyed)setTimeout(()=>{try{!this.dead&&p.disconnected&&p.reconnect()}catch{}},2000)})}
  join(code){this.me=null;this.code=clean(code,5).toUpperCase();const p=this.peer=new Peer(opts());p.on('error',e=>{if(!this.open)this.fail(e.type)});this.keep(p);this.to=setTimeout(()=>{if(!this.open)this.fail('net')},20000);
    p.on('open',()=>{const c=this.h=p.connect(PRE+this.code,{reliable:true});c.on('open',()=>c.send({t:'hi',i:this.info}));c.on('data',m=>{try{this.cmsg(m)}catch(e){console.warn(e)}});c.on('close',()=>this.fail('lost'));});this.iv=setInterval(()=>{if(this.open){this.raw({t:'s',s:this.state});if(Date.now()-this.seen>15000)this.fail('lost')}},125)}
  raw(m){try{this.h?.open&&this.h.send(m)}catch{}}
  all(m,x){for(const c of this.con.keys())if(c!==x&&c.open)try{c.send(m)}catch{}}
  list(){const l={h:this.info};for(const[k,q]of this.pl)l[k]=q.i;this.all({t:'pl',l});this.fire('list')}
  hmsg(c,m){if(!m||typeof m!=='object')return;let q=this.con.get(c);if(!q){if(m.t!=='hi')return;if(this.pl.size>=7){c.send({t:'no'});return}const i=okI(m.i);if(!i)return;q={id:'c'+(++this.n),i,seen:Date.now()};this.con.set(c,q);this.pl.set(q.id,q);c.send({t:'you',id:q.id});this.list();this.fire('join',i.name);return}
    q.seen=Date.now();if(m.t==='s'){if(okS(m.s))q.s=m.s}else if(m.t==='i'){const i=okI(m.i);if(i){q.i=i;this.list()}}else if(m.t==='m')this.route({...m,from:q.id},c)}
  val(m){return m.k==='c'?clean(m.v,160):/^t.$/.test(m.k)?okT(m.v):num(m.v,0,1e12)?Math.round(m.v):0}
  // رسالة: k نوعها، to للشخص أو 'all'
  route(m,x){const o={t:'m',k:['c','pay','book','ok','no','tr','ta','tf','tn','tx'].includes(m.k)?m.k:'c',to:String(m.to).slice(0,5),from:m.from,v:this.val(m)};if(o.v===null)return;if(o.to==='all'){this.all(o,x);if(o.from!=='h')this.fire('msg',o)}else if(o.to==='h')this.fire('msg',o);else for(const[c,q]of this.con)if(q.id===o.to)c.send(o)}
  send(k,to,v){const m={t:'m',k,to,v,from:this.me};this.isHost?this.route(m):this.raw(m)}
  cmsg(m){this.seen=Date.now();if(m.t==='no')return this.fail('full');if(m.t==='you'){this.me=m.id;this.open=true;clearTimeout(this.to);this.fire('open')}else if(m.t==='pl'){const old=this.pl;this.pl=new Map();for(const k in m.l)if(k!==this.me){const i=okI(m.l[k]);if(i)this.pl.set(k,{id:k,i,s:old.get(k)?.s})}this.fire('list')}else if(m.t==='w'){for(const k in m.w){const q=this.pl.get(k);if(q&&okS(m.w[k]))q.s=m.w[k]}}else if(m.t==='m'&&m.from!==this.me){const v=this.val(m);if(v!==null)this.fire('msg',{...m,v})}}
  drop(c){const q=this.con.get(c);if(!q)return;this.con.delete(c);this.pl.delete(q.id);this.list();this.fire('left',q.i.name)}
  update(info){this.info=info;this.isHost?this.list():this.raw({t:'i',i:info})}
  fail(t){if(this.dead)return;this.close();this.fire('fail',ERR[t]||ERR.net)}
  close(){this.dead=true;clearInterval(this.iv);clearTimeout(this.to);try{this.peer?.destroy()}catch{}}}
