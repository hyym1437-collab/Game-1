import{Game,TEAMS,SHOP,ITEM,SWORDS,ARMOR,PICKS,CURS,maxHp}from'./sim.js';
import{Host,Client,clean}from'./net.js';
import{World,G,W,B}from'./world.js';
import{View,blockColor}from'./render.js';
import{play,start as audio,snd}from'./audio.js';
const $=q=>document.querySelector(q),el=(t,c,h='')=>{const e=document.createElement(t);e.className=c;e.innerHTML=h;return e},hex=c=>'#'+c.toString(16).padStart(6,'0'),esc=s=>String(s).replace(/[<>&"]/g,'');
const cv=$('#c');let g,view,me,mode='menu',demo=true,acc=0,last=0,slot=0,third=false,pow=0,rCd=0,LB=false,RB=false,sel=null,gh=null,tip=0,endAt=0,spec=0,fps=60,lowQ=0,sens=1,feedT=0;
let net=null,free=true,cy=0,cp=-.3,mx=innerWidth/2,my=innerHeight/2,drag=null,faceT=0,hov=null,pend=null;
const keys={},store={get(k,d){try{return localStorage.getItem('hbw_'+k)??d}catch{return d}},set(k,v){try{localStorage.setItem('hbw_'+k,v)}catch{}}};
const SL=[['sword','السيف'],['wool','صوف'],['wood','خشب'],['stone','حجر'],['obs','صخر أسود'],['bow','القوس'],['apple','تفاحة'],['fire','كرة نار'],['tnt','متفجرات']];
const CUR={s:['حديد','#cfd8e2'],g:['ذهب','#ffc232'],d:['ألماس','#5ff0f0'],e:['زمرد','#3fdc7f']};
const LC=['#c08a4c','#a7b2bc','#eaf1f7','#5fe6ea'];
// أيقونات
export function ico(k,lv=0){const c=(k==='armor'?['#f1e6d2','#a5673c','#dfe7ee','#5fe6ea']:LC)[lv],T=me?hex(TEAMS[me.team].c):'#e5484d',cube=q=>`<path d="M20 5 34 12.5 20 20 6 12.5Z" fill="${q}"/><path d="M6 12.5 20 20V36L6 28Z" fill="${q}"/><path d="M6 12.5 20 20V36L6 28Z" fill="#000" opacity=".18"/><path d="M34 12.5 20 20V36L34 28Z" fill="${q}"/><path d="M34 12.5 20 20V36L34 28Z" fill="#000" opacity=".36"/>`;
  const S={sword:`<path d="M31 4 36 9 18 27 13 22Z" fill="${c}"/><path d="M31 4 33.500 6.500 15.500 24.500 13 22Z" fill="#fff" opacity=".4"/><path d="M9 20 20 31 17.500 33.500 6.500 22.500Z" fill="#e9b13b"/><path d="M10 27 13 30 7 36 4 33Z" fill="#7a4a2e"/>`,pick:`<path d="M8 34 5 31 23 13 26 16Z" fill="#8a5a2e"/><path d="M12 6C22 3 33 9 35 27L31 28C29 17 23 11 12 10Z" fill="${c}"/>`,wool:cube(T),wood:cube('#c08a4c'),stone:cube('#a7b2bc'),obs:cube('#5b4c86'),
   bow:'<path d="M12 5C30 8 33 24 34 32" fill="none" stroke="#b8793f" stroke-width="4" stroke-linecap="round"/><path d="M12 5 34 32" stroke="#fff" stroke-width="1.300"/><path d="M8 32 28 13" stroke="#e9d3a4" stroke-width="2.200"/><path d="M30 11 28 18 23 13Z" fill="#dfe7ee"/>',arrow:'<path d="M7 33 29 11" stroke="#e9d3a4" stroke-width="3"/><path d="M34 6 31 17 23 9Z" fill="#dfe7ee"/><path d="M5 29 11 35M8 26 14 32" stroke="#fff" stroke-width="2.500"/>',
   apple:'<circle cx="20" cy="23" r="12" fill="#f6b923"/><circle cx="16" cy="19" r="3.500" fill="#fff" opacity=".55"/><path d="M20 12C20 8 22 6 25 5" stroke="#7a4a2e" stroke-width="2.500" fill="none"/><path d="M22 10C27 6 31 8 31 8 29 13 24 13 22 10Z" fill="#6cc06a"/>',fire:'<circle cx="20" cy="22" r="12" fill="#ff6a1a"/><circle cx="20" cy="24" r="7.500" fill="#ffc53a"/><path d="M12 14C12 6 20 8 21 2 27 7 27 11 27 14Z" fill="#ff6a1a"/>',tnt:'<rect x="7" y="11" width="26" height="25" rx="3" fill="#d8432f"/><rect x="7" y="19" width="26" height="8" fill="#fff"/><path d="M20 11C20 6 24 7 26 3" stroke="#ddd" stroke-width="2" fill="none"/><circle cx="26" cy="3.500" r="2.500" fill="#ffc53a"/>',
   armor:`<path d="M12 5 5 11 9 18 12 16V35H28V16L31 18 35 11 28 5C26 10 14 10 12 5Z" fill="${c}"/><path d="M12 24H28V27H12Z" fill="#000" opacity=".25"/>`,me:'<circle cx="20" cy="10" r="7" fill="#3fdc7f"/><path d="M6 36C6 24 12 19 20 19S34 24 34 36Z" fill="#3fdc7f"/><path d="M20 22 27 29H23V35H17V29H13Z" fill="#fff"/>',up:'<path d="M20 4 34 18H26V35H14V18H6Z" fill="#5ff0f0"/>'};
  return`<svg viewBox="0 0 40 40">${S[k]||''}</svg>`}
const coin=k=>k==='e'?'<svg class="cn" viewBox="0 0 20 20"><path d="M6 1H14L18 6V14L14 19H6L2 14V6Z" fill="#3fdc7f"/><path d="M7 5H13L14 7V13L13 15H7L6 13V7Z" fill="#fff" opacity=".4"/></svg>':k==='s'?'<svg class="cn" viewBox="0 0 20 20"><path d="M5 5H15L19 15H1Z" fill="#cfd8e2"/><path d="M5 5H15L16 8H4Z" fill="#fff"/></svg>':k==='d'?'<svg class="cn" viewBox="0 0 20 20"><path d="M10 1 17 8 10 19 3 8Z" fill="#5ff0f0"/><path d="M10 1 13 8 10 19 3 8Z" fill="#fff" opacity=".35"/></svg>':`<svg class="cn" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="${CUR[k][1]}"/><circle cx="10" cy="10" r="5.500" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="2"/></svg>`;
const bedI=c=>`<svg class="bd" viewBox="0 0 30 20"><path d="M2 3V18M28 11V18M2 15H28" stroke="#8a5a2e" stroke-width="3"/><path d="M4 8H26A2 2 0 0 1 28 10V14H4Z" fill="${c}"/><rect x="4" y="5" width="8" height="5" rx="2" fill="#fff"/></svg>`;
function ui(m){mode=m;document.body.dataset.m=m}
function setGame(x){g=x;view=new View(cv,g);if(touch)view.phone();if(lowQ)view.low(lowQ);demo=false;slot=0;acc=0;tip=0;endAt=0;spec=0;pow=0;LB=RB=false;drag=null;pend=null;$('#feed').innerHTML='';$('#big').innerHTML='';$('#clog').innerHTML='';$('#end').hidden=true;drawMapBase()}
function newGame(){setGame(new Game({diff:1,seed:5}));demo=true;me=g.ents[0]}
function enterGame(x,pid){setGame(x);me=g.ents.find(e=>e.pid===pid)||null;third=free;if(!me){demo=true;me=g.ents[0];ui('lobby');return}face();buildHud();ui('play');lock();big('حرب الأسِرّة','احمِ سريرك واكسر أسرّة الباقين')}
function face(){cy=me.yaw;cp=free?-.32:0;me.aim=null}
function prof(){const n=clean($('#nm').value)||'أنت';store.set('n',n);audio();big1();return{name:n==='لاعب'?'أنت':n,team:+$('#teams .on').dataset.t}}
function begin(){const p=prof(),d=+$('#diff .on').dataset.d;store.set('t',p.team);store.set('d',d);quit();enterGame(new Game({diff:d,players:[{pid:'host',...p}]}),'host')}
function quit(){net?.close();net=null}
// ———— الغرف
function wire(){net.on('error',t=>{net=null;newGame();ui('menu');msg(t)}).on('open',c=>{ui('lobby');$('#code').textContent=c}).on('lobby',lobby).on('roster',()=>{g.ents.forEach(e=>view?.relabel?.(e))})
  .on('join',p=>feed(`<b>${esc(p.name)}</b> دخل الغرفة`)).on('left',p=>feed(`<b>${esc(p.name)}</b> طلع من الغرفة`)).on('start',x=>enterGame(x,net.pid)).on('fix',m=>view.mark(m.x,m.z))}
function msg(t,ok){$('#mmsg').textContent=t||'';$('#mmsg').className=ok?'ok':''}
function hostRoom(){const p=prof();quit();msg('نفتح الغرفة...',1);net=new Host(clean(p.name),p.team);net.set.diff=+store.get('d','0');wire()}
function joinRoom(){const c=$('#rc').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length!==5){msg('رمز الغرفة 5 حروف وأرقام');return}const p=prof();quit();msg('ندخل الغرفة...',1);net=new Client(c,clean(p.name),p.team);wire()}
function lobby(){if(!net)return;const H=net.isHost,P=net.players,S=net.set;if(mode==='menu'&&!H)ui('lobby');if(!H&&!net.live&&!demo){newGame();ui('lobby')}
  $('#lt').innerHTML=TEAMS.map((t,i)=>{const a=P.filter(p=>p.team===i);return`<button data-t="${i}" style="--c:${hex(t.c)}"><h3>${t.n}</h3>${[0,1,2,3].map(k=>a[k]?`<span class="pl${a[k].pid===net.pid?' me':''}">${esc(a[k].name)}</span>`:`<span class="em">${S.fill?'بوت':'فاضي'}</span>`).join('')}</button>`}).join('');
  $('#lc').textContent=`${P.length} من 16 لاعب`;$('#lhost').hidden=!H;$('#lwait').hidden=H;document.querySelectorAll('#ld button').forEach(b=>b.classList.toggle('on',+b.dataset.d===S.diff));document.querySelectorAll('#fill button').forEach(b=>{const o=+b.dataset.b===+!!S.fill;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)});$('#lmode').textContent=S.fill?'مع بوتات: يكمّلون الأماكن الناقصة':'بدون بوتات: أنتم فقط';$('#ldl').hidden=!S.fill;
  const tm=new Set(P.map(p=>p.team)).size,ok=S.fill||tm>1;$('#lgo').disabled=!ok;$('#lwarn').textContent=ok?'':P.length<2?'بدون بوتات لازم يدخل معك واحد من أصحابك على الأقل':'كلكم في نفس الفريق. خل واحد منكم يختار فريق ثاني'}
let canLock=true;function lock(){if(free||!canLock)return;try{const p=cv.requestPointerLock();p?.catch?.(er=>{if(er.name==='NotSupportedError'||er.name==='WrongDocumentError'||er.name==='SecurityError')canLock=false;else if(mode==='play'&&!document.pointerLockElement)setTimeout(()=>{if(mode==='play'&&!document.pointerLockElement)pause()},50)})}catch{canLock=false}}
function pause(){if(mode==='play'||mode==='shop'){stopTouch();LB=false;ui('pause')}}
document.addEventListener('pointerlockchange',()=>{if(!free&&!document.pointerLockElement&&mode==='play'&&!g.over)pause()});
const turn=(dx,dy)=>{const s=.0023*sens;if(Math.abs(dx)>300||Math.abs(dy)>300)return;cy-=dx*s;cp=Math.max(-1.5,Math.min(1.5,cp-dy*s))};
let hSig='',hold=0,tapP=false,rowY=null,rCd2=0,gy=20;const moving=()=>!!(jv.x||jv.y||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||(!free&&(keys.ArrowUp||keys.ArrowLeft||keys.ArrowRight||keys.ArrowDown)));
const locked=()=>free||!canLock||document.pointerLockElement;
document.addEventListener('mousemove',e=>{if(touch)return;mx=e.clientX;my=e.clientY;if(mode!=='play'||!me)return;if(free){if(drag){drag.d+=Math.abs(e.movementX)+Math.abs(e.movementY);if(drag.d>5)turn(e.movementX*1.7,e.movementY*1.7)}}else if(locked())turn(e.movementX,e.movementY)});
// ضغط ورفع زر الاستخدام: مشترك بين الماوس واللمس
function down(){LB=true;hold=0;rowY=null;if(!me.alive){spec++;return}if(slot>=1&&slot<=4){tapP=moving();if(!tapP)use()}else use()}
function up(){if(LB&&tapP&&hold<.25&&mode==='play'&&me.alive)use();LB=false;tapP=false;if(slot===5&&pow>0&&mode==='play'){aimNow();if(pow>.15&&!g.shoot(me,Math.min(1,pow)))play('no',.5)}pow=0}
document.addEventListener('mousedown',e=>{if(touch)return;mx=e.clientX;my=e.clientY;if(mode!=='play'||e.target.closest?.('button,.sl,#ci'))return;if($('#chat').classList.contains('open'))chatClose();if(!locked()){lock();return}
  if(e.button===0)down();if(e.button===2){if(free)drag={d:0};else if(me.alive){if(slot===5)pow=.001;else use()}}});
document.addEventListener('mouseup',e=>{if(touch)return;if(e.button===2&&free){const d=drag;drag=null;if(d&&d.d<=5&&mode==='play'&&me.alive&&slot!==5)use();return}if(e.button===0||e.button===2)up()});
// ———— اللمس: جوال وآيباد
let touch=false,joy=null,eye=null,TB=false;const jv={x:0,y:0};
const mid=()=>{mx=innerWidth/2;my=innerHeight*.42};
function setTouch(v){if(touch===v)return;touch=v;document.body.classList.toggle('touch',v);if(v){free=true;third=true;mid();view?.phone()}else{free=store.get('cam','1')!=='0';third=free;stopTouch()}}
function stopTouch(){joy=eye=null;jv.x=jv.y=0;TB=false;$('#joy').classList.remove('on');keys.Space=false}
addEventListener('pointerdown',e=>{const t=e.pointerType!=='mouse';if(t!==touch)setTouch(t)},true);
const big1=()=>{if(!touch)return;try{const p=document.documentElement.requestFullscreen?.({navigationUI:'hide'});p?.then(()=>screen.orientation?.lock?.('landscape')).catch(()=>{})}catch{}};
cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});cv.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(!touch||mode!=='play')return;if($('#chat').classList.contains('open'))chatClose();const x=e.clientX,y=e.clientY;try{cv.setPointerCapture(e.pointerId)}catch{}
  if(!joy&&x<innerWidth*.38&&y>innerHeight*.36){joy={id:e.pointerId,x,y};const J=$('#joy');J.style.left=x+'px';J.style.top=y+'px';J.classList.add('on');J.firstChild.style.transform='';return}
  if(!eye){const o=eye={id:e.pointerId,x,y,X:x,Y:y,drag:false,held:false};o.tm=setTimeout(()=>{if(eye===o&&!o.drag&&mode==='play'&&!TB){o.held=true;mx=o.X;my=o.Y;down()}},260)}});
cv.addEventListener('pointermove',e=>{if(joy?.id===e.pointerId){let x=e.clientX-joy.x,y=e.clientY-joy.y;const l=Math.hypot(x,y),R=52,k=l>R?R/l:1;$('#joy').firstChild.style.transform=`translate(${x*k}px,${y*k}px)`;const d=l<9?0:Math.min(1,(l-6)/34);jv.x=l?x/l*d:0;jv.y=l?y/l*d:0}
  else if(eye?.id===e.pointerId){const o=eye,dx=e.clientX-o.X,dy=e.clientY-o.Y;o.X=e.clientX;o.Y=e.clientY;if(o.held){mx=o.X;my=o.Y;return}if(!o.drag&&Math.hypot(o.X-o.x,o.Y-o.y)>9){o.drag=true;clearTimeout(o.tm)}if(o.drag&&mode==='play')turn(dx*2.6,dy*2.2)}});
const lift=e=>{if(joy?.id===e.pointerId){joy=null;jv.x=jv.y=0;$('#joy').classList.remove('on')}else if(eye?.id===e.pointerId){const o=eye;eye=null;clearTimeout(o.tm);if(mode!=='play')return;if(o.held)up();else if(!o.drag&&e.type==='pointerup'&&!TB){mx=o.x;my=o.y;down();up()}mid()}};
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);
function btn(id,dn,upf){const b=$(id);b.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});b.addEventListener('pointerdown',e=>{if(!touch)return;try{b.setPointerCapture(e.pointerId)}catch{}b.classList.add('dn');dn()});const u=()=>{if(b.classList.contains('dn')){b.classList.remove('dn');upf?.()}};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('lostpointercapture',u)}
btn('#act',()=>{if(mode!=='play')return;TB=true;if(!eye?.held)mid();down()},()=>{if(TB){up();TB=false}});
btn('#jmp',()=>{keys.Space=true},()=>{keys.Space=false});
btn('#snk',()=>{keys.ShiftLeft=!keys.ShiftLeft;$('#snk').classList.toggle('on',keys.ShiftLeft)});
btn('#shp',()=>{},()=>{if(mode==='play'&&me.alive&&g.nearShop(me))openShop()});btn('#pz',()=>{},pause);btn('#vw',()=>{},()=>{third=!third;cp=third?-.32:-.1});
// مساعدة التصويب لزر اللمس: أقرب عدو، ثم سرير العدو القريب
function assist(L){const ey=g.eye(me),to=(x,y,z)=>{const a=[x-me.x,y-ey,z-me.z],l=Math.hypot(...a)||1;return[a.map(v=>v/l),l]};
  if(slot===0){if(L.foe&&L.fd<3.6)return L;let b=null,bd=3.7;for(const o of g.ents){if(!o.alive||o.team===me.team)continue;const d=Math.hypot(o.x-me.x,o.y-me.y,o.z-me.z);if(d<bd){const[a,l]=to(o.x,o.y+1,o.z);if(!g.w.ray(me.x,ey,me.z,...a,l-.4)){b=o;bd=d}}}
    if(b){L.foe=b;L.fd=bd;L.aim=to(b.x,b.y+1,b.z)[0];return L}
    for(const T of g.teams)if(T.bed&&T.i!==me.team)for(const[x,z]of T.base.bed){const[a,l]=to(x+.5,G+.3,z+.5);if(l>REACH)continue;const h=g.w.ray(me.x,ey,me.z,...a,REACH);if(h&&canMine(h)){L.h=h;L.foe=null;L.aim=a;return L}}}
  else if(slot===5||slot===7){const r=L.ray.slice(3);let b=null,bc=.94;for(const o of g.ents){if(!o.alive||o.team===me.team)continue;const[a,l]=to(o.x,o.y+1,o.z);if(l>32)continue;const c=a[0]*r[0]+a[2]*r[2],n=Math.hypot(a[0],a[2])*Math.hypot(r[0],r[2])||1;if(c/n>bc&&!g.w.ray(me.x,ey,me.z,...a,l-.5)){bc=c/n;b=[o,l]}}
    if(b){const[o,l]=b;L.aim=to(o.x+o.vx*l/36,o.y+1+(slot===5?l*l*.0062:-.4),o.z+o.vz*l/36)[0]}}
  return L}
$('#bar').addEventListener('pointerdown',e=>{const b=e.target.closest('.sl');if(b&&mode==='play'){setSlot([...$('#bar').children].indexOf(b));e.stopPropagation()}});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('wheel',e=>{if(mode==='play')setSlot((slot+(e.deltaY>0?1:-1)+9)%9)},{passive:true});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;LB=RB=false;drag=null;pow=0;stopTouch();$('#snk').classList.remove('on')});addEventListener('resize',()=>{view?.size();if(touch)mid()});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'){if(e.code==='Enter'){if(e.target.id==='rc')joinRoom()}return}const c=e.code;if(['Space','Tab','ArrowUp','ArrowDown'].includes(c))e.preventDefault();if(e.repeat)return;keys[c]=true;
  if(mode==='play'){if(/^Digit[1-9]$/.test(c))setSlot(+c[5]-1);if(c==='Enter'||c==='NumpadEnter'||c==='KeyT'){e.preventDefault();chatOpen();return}if(c==='KeyF'&&me.alive)use();if(c==='KeyE'){if(!me.alive)return;if(g.nearShop(me))openShop();else{toast('ارجع لجزيرتك وقرّب من المتجر');play('no',.4)}}if(c==='KeyV'){third=!third;if(free)cp=third?-.32:-.1}if(c==='KeyQ')setSlot(slot===0?1:0);if(c==='KeyM')mute();if(c==='Escape'&&(free||!canLock))pause();if(c==='KeyP'){document.exitPointerLock?.();pause()}}
  else if(mode==='shop'&&(c==='KeyE'||c==='Escape'))closeShop();else if(mode==='pause'&&(c==='KeyP'||c==='Enter'))resume()});
addEventListener('keyup',e=>{keys[e.code]=false});
function mute(){snd.on=!snd.on;toast(snd.on?'الصوت شغّال':'الصوت مقفل');$('#mute').textContent=snd.on?'الصوت: شغّال':'الصوت: مقفل'}
function resume(){ui('play');lock()}
function setSlot(i){if(slot!==i){slot=i;pow=0;const[k,n]=SL[i];toast(k==='sword'?SWORDS[me.sword].n:n)}}
const canMine=h=>h.b>=20?h.b-20!==me.team:g.w.placed(h.x,h.y,h.z);
// شعاع التصويب: من المؤشر في الكاميرا العادية، ومن نص الشاشة في الحرة
function rayDir(){const c=view.cam;c.updateMatrixWorld();const v=view.v3,x=free?mx/innerWidth*2-1:0,y=free?1-my/innerHeight*2:0;v.set(x,y,.5).unproject(c);const p=c.position,l=Math.hypot(v.x-p.x,v.y-p.y,v.z-p.z)||1;return[p.x,p.y,p.z,(v.x-p.x)/l,(v.y-p.y)/l,(v.z-p.z)/l]}
const REACH=5.4;
function look(){const[ox,oy,oz,dx,dy,dz]=rayDir(),ey=g.eye(me),h=g.w.ray(ox,oy,oz,dx,dy,dz,60),T=h?h.t:60;let foe=null,bt=T+.6;
  for(const o of g.ents){if(!o.alive||o.team===me.team)continue;const cx=o.x-ox,cyy=o.y+.95-oy,cz=o.z-oz,t=cx*dx+cyy*dy+cz*dz;if(t<0||t>bt)continue;const w=free?.8:.62;if(Math.hypot(cx-dx*t,cz-dz*t)<w&&Math.abs(cyy-dy*t)<1.2){foe=o;bt=t}}
  const t=foe?bt:T,P=foe?[foe.x,foe.y+1,foe.z]:[ox+dx*t,oy+dy*t,oz+dz*t],a=[P[0]-me.x,P[1]-ey,P[2]-me.z],l=Math.hypot(...a)||1;
  return{h:h&&Math.hypot(h.x+.5-me.x,h.y+.5-ey,h.z+.5-me.z)<REACH?h:null,any:h,foe,fd:foe?Math.hypot(foe.x-me.x,foe.y-me.y,foe.z-me.z):99,aim:a.map(v=>v/l),ray:[ox,oy,oz,dx,dy,dz]}}
function aimNow(){hov=look();if(TB)hov=assist(hov);me.aim=hov.aim;return hov}
function lookKeeper(){const s=g.w.bases[me.team].shop,[ox,oy,oz,dx,dy,dz]=rayDir(),x=s.x-ox,y=G+1-oy,z=s.z-oz,t=x*dx+y*dy+z*dz;return Math.hypot(s.x-me.x,s.z-me.z)<5.4&&t>0&&Math.hypot(x-dx*t,z-dz*t)<.6&&Math.abs(y-dy*t)<1.1}
function target(){const L=hov;if(!L)return null;const h=L.h;if(h){const p={x:h.x+h.n[0],y:h.y+h.n[1],z:h.z+h.n[2]};if(g.canPlace(p.x,p.y,p.z))return p}
  // فوق الفراغ: البلوك اللي على مستوى أرضك وتحت المؤشر، أو أقرب مكان باتجاهه
  if(!L.any||!h){const y=Math.floor(me.y+.05)-1,[ox,oy,oz,,dy]=L.ray,dx=L.ray[3],dz=L.ray[5];if(dy<-.02){const t=(y+1-oy)/dy,X=ox+dx*t,Z=oz+dz*t;if(t>0&&Math.hypot(X-me.x,Z-me.z)<4.4){const p={x:Math.floor(X),y,z:Math.floor(Z)};if(g.canPlace(p.x,p.y,p.z))return p}
      const vx=X-me.x,vz=Z-me.z,l=Math.hypot(vx,vz)||1;for(let d=0;d<Math.min(l,4);d+=.25){const p={x:Math.floor(me.x+vx/l*d),y,z:Math.floor(me.z+vz/l*d)};if(g.canPlace(p.x,p.y,p.z))return p}}}return null}
// ضغط مطوّل: يبني تحت طريقك وأنت تمشي، أو يكمّل بالمؤشر على نفس المستوى
function holdBuild(dt){hold+=dt;rCd2-=dt;if(me.ground)gy=me.y;if(rCd2>0)return;const k=SL[slot][0];if(me.inv[k]<=0)return;
  if(moving()&&(me.ground||me.y>gy-.3)){const y=Math.floor(gy+.05)-1,l=Math.hypot(me.in.mx,me.in.mz)||1,dx=me.in.mx/l,dz=me.in.mz/l,X0=Math.floor(me.x),Z0=Math.floor(me.z);let px=X0,pz=Z0;
    for(let d=0;d<=1.5;d+=.1){const x=Math.floor(me.x+dx*d),z=Math.floor(me.z+dz*d);if(!g.w.get(x,y,z))for(const[a,b]of[[x,z],[x,pz],[px,z]])if(g.canPlace(a,y,b)&&g.place(me,k,a,y,b)){rowY=y;rCd2=.07;tapP=false;faceT=0;return}px=x;pz=z}}
  const sg=[mx/9|0,my/9|0,cy*20|0,cp*20|0]+'';if(tapP||rowY==null||hold<.2||sg===hSig)return;aimNow();const p=target();if(p&&p.y===rowY&&g.place(me,k,p.x,p.y,p.z)){rCd2=.13;faceT=.3;hSig=sg}}
// ضغطة واحدة = بلوك واحد
function use(){const k=SL[slot][0];if(!me.alive)return;const L=aimNow();faceT=.6;if(lookKeeper()&&!(L.foe&&L.fd<3.6)){openShop();return}
  if(k==='bow'){if(!me.bow){toast('ما عندك قوس، اشترِه من المتجر');play('no',.4)}else pow=.001;return}
  if(slot>=1&&slot<=4||k==='tnt'){if(me.inv[k]<=0){toast('ما عندك '+SL[slot][1]+'، اشترِ من المتجر');play('no',.4);return}const p=target();if(!p||!g.place(me,k,p.x,p.y,p.z))play('no',.25);else{rowY=p.y;rCd2=.16;hSig=[mx/9|0,my/9|0,cy*20|0,cp*20|0]+''}}
  else if(k==='apple'){if(!g.eat(me)){toast(me.inv.apple?'صحتك كاملة':'ما عندك تفاح');play('no',.4)}}else if(k==='fire'){if(!g.fireball(me)){toast('ما عندك كرات نار');play('no',.4)}}
  else if(L.foe||!L.h||!canMine(L.h))g.attack(me,L.foe?.id)}
function control(dt){const i=me.in;const on=mode==='play';let f=0,s=0;if(on){f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0);s=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)}
  if(on){f-=jv.y;s+=jv.x}
  if(free&&on){if(keys.ArrowRight){s-=1;cy-=dt*2.4}if(keys.ArrowLeft){s+=1;cy+=dt*2.4}}
  const sy=Math.sin(cy),c=Math.cos(cy);i.mx=-sy*f+c*s;i.mz=-c*f-sy*s;i.jump=on&&!!keys.Space;i.sneak=on&&!!(keys.ShiftLeft||keys.ShiftRight||keys.KeyC);i.run=(f>0||(free&&third&&(f||s)))&&!i.sneak&&!keys.ControlLeft;
  const k=SL[slot][0];me.hold=slot>=1&&slot<=4?'block':k;me.want=null;faceT-=dt;if(!me.alive){me.mine=null;return}
  // وجه اللاعب: مع الكاميرا، أو باتجاه المشي في الكاميرا العادية
  if(!free||!third){me.yaw=cy;me.pitch=cp}else{const[ax,ay,az]=me.aim||[0,0,-1];let w=me.yaw;if(faceT>0||pow>0){w=Math.atan2(-ax,-az);me.pitch=Math.asin(Math.max(-1,Math.min(1,ay)))}else{me.pitch*=.9;if(f||s)w=Math.atan2(-i.mx,-i.mz)}let d=w-me.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));me.yaw+=d*Math.min(1,dt*14)}
  if(!on){me.mine=null;return}
  if(LB&&slot>=1&&slot<=4)holdBuild(dt);
  if(LB&&slot===0){const L=aimNow();faceT=.4;if(L.foe&&L.fd<3.7){me.mine=null;g.attack(me,L.foe.id)}else if(L.h&&canMine(L.h)){if(g.meE)g.mineAt(me,L.h.x,L.h.y,L.h.z,dt);else me.want=[L.h.x,L.h.y,L.h.z]}else me.mine=null}else me.mine=null;
  if(pow>0){pow=Math.min(1,pow+dt*1.15);aimNow()}}
// ———— واجهة اللعب
function buildHud(){const h=$('#bar');h.innerHTML='';SL.forEach(([k,n],i)=>{const b=el('div','sl');b.title=n;h.append(b)});$('#tm').innerHTML=g.teams.map(t=>`<div class="t" style="--c:${hex(t.c)}"></div>`).join('');hc.clear()}
const hc=new Map(),put=(q,h)=>{if(hc.get(q)!==h){hc.set(q,h);$(q).innerHTML=h}};
function hud(){const i=me.inv,e=me;
  document.querySelectorAll('#bar .sl').forEach((b,n)=>{const k=SL[n][0],c=k==='sword'?null:k==='bow'?(e.bow?i.arrow:0):i[k],h=`<i>${n+1}</i>${ico(k,e.sword)}${c==null?'':`<b>${c||''}</b>`}`,cl='sl'+(n===slot?' on':'')+(c===0?' no':'');if(b.className!==cl)b.className=cl;if(b._h!==h){b._h=h;b.innerHTML=h}});
  document.querySelectorAll('#tm .t').forEach((b,n)=>{const t=g.teams[n],a=g.ents.filter(x=>x.team===n&&!x.out).length,h=(t.bed?bedI(hex(t.c)):t.out?'<em>✕</em>':'<em class="nb">بلا سرير</em>')+`<b>${t.out?0:a}</b>${n===me.team?'<u>فريقك</u>':''}`;b.classList.toggle('out',t.out);if(b._h!==h){b._h=h;b.innerHTML=h}});
  put('#mon',[...CURS].map(k=>`<div>${coin(k)}<b>${i[k]}</b><span>${CUR[k][0]}</span></div>`).join(''));
  $('#hpf').style.width=Math.max(0,e.hp/maxHp(e)*100)+'%';$('#hpf').className=e.hp<7?'lo':'';put('#hpn',Math.ceil(e.hp)+'');put('#gear',ico('armor',e.armor)+`<span>${ARMOR[e.armor].n}</span>`+(e.pick?ico('pick',e.pick):''));
  const left=Math.max(0,480-g.t),m=left|0;put('#clk',left>0?`الأسِرّة تختفي بعد <b dir="ltr">${m/60|0}:${String(m%60).padStart(2,'0')}</b>`:'<b>بدون أسِرّة، آخر فريق يفوز</b>');
  const p=me.mine?me.mine.p:pow;$('#ring').style.setProperty('--p',p);$('#ring').style.opacity=p>0?1:0;$('#red').style.opacity=me.hurt>0?.55:me.hp<6&&me.alive?.3:0;
  const near=me.alive&&g.nearShop(me);$('#pr').hidden=!near||mode!=='play'||touch;if(touch){$('#shp').hidden=!near;put('#act',ico(SL[slot][0],me.sword)+`<span>${slot===0?'ضرب':slot<=4?'بناء':slot===5?'اضغط واترك':'استخدم'}</span>`)}
  // خطوات البداية
  const own=g.w.bases[me.team],away=Math.hypot(me.x-own.cx,me.z-own.cz)>13;if(tip===0&&i.s>=8)tip=1;if(tip===1&&i.wool)tip=2;if(tip===2&&away)tip=3;if(tip===3&&me.st.beds)tip=4;
  const TT=touch?['قف عند جهاز الفلوس خلفك لين تجمع 8 حديد','قرّب من المتجر واضغط زر المتجر، واشترِ صوف','اختر الصوف وامش للحافة وأنت ضاغط زر البناء','اختر السيف واضغط مطوّل عند سرير العدو لين ينكسر']:['قف عند جهاز الفلوس خلفك لين تجمع 8 حديد','روح للمتجر واضغط <kbd>E</kbd> واشترِ صوف','اختر الصوف <kbd>2</kbd> وامش للحافة وأنت ضاغط الزر الأيسر، ويبني تحتك','ارجع للسيف <kbd>1</kbd> واضغط مطوّل على سرير العدو لين ينكسر'];put('#tip',TT[tip]||'');$('#tip').hidden=!TT[tip]||!me.alive;
  if(!me.alive&&!g.over){put('#dead',me.out?`<h2>طلعت من المباراة</h2><p>سريرك مكسور، فما ترجع. تتابع <b>${esc(spc().name)}</b>، واضغط لتبديل اللاعب</p>`:`<h2>طحت!</h2><p>راحت أغراضك وفلوسك</p><p>ترجع بعد <b>${Math.max(1,Math.ceil(me.resp))}</b></p>`);$('#dead').hidden=false}else $('#dead').hidden=true;
  drawMap()}
function spc(){const a=g.ents.filter(e=>e.alive&&e.team===me.team),b=a.length?a:g.ents.filter(e=>e.alive);return b[spec%b.length]||me}
let mb;const MS=168;function drawMapBase(){mb=document.createElement('canvas');mb.width=mb.height=W;const x=mb.getContext('2d');for(let i=0;i<W;i++)for(let k=0;k<W;k++){for(let y=33;y>8;y--){const b=g.w.get(i,y,k);if(b){x.fillStyle=hex(blockColor(b));x.fillRect(i,k,1,1);break}}}}
let mt=0;function drawMap(){const c=$('#map'),x=c.getContext('2d');if(++mt%6)return;if(mt%60===0)drawMapBase();x.clearRect(0,0,MS,MS);const s=MS/W;x.imageSmoothingEnabled=false;x.drawImage(mb,0,0,MS,MS);
  for(const t of g.teams)if(t.bed){const[a,b]=t.base.bed[0];x.fillStyle='#fff';x.fillRect(a*s-4,b*s-4,9,9);x.fillStyle=hex(t.c);x.fillRect(a*s-2.5,b*s-2.5,6,6)}
  for(const e of g.ents)if(e.alive&&e!==me&&(e.team===me.team||Math.hypot(e.x-me.x,e.z-me.z)<18)){x.fillStyle=hex(TEAMS[e.team].c);x.strokeStyle='#14122a';x.lineWidth=1.5;x.beginPath();x.arc(e.x*s,e.z*s,3.4,0,7);x.fill();x.stroke()}
  if(me.alive){x.save();x.translate(me.x*s,me.z*s);x.rotate(-cy);x.fillStyle='#fff';x.strokeStyle='#14122a';x.lineWidth=2;x.beginPath();x.moveTo(0,-8);x.lineTo(5.5,6);x.lineTo(0,3);x.lineTo(-5.5,6);x.closePath();x.stroke();x.fill();x.restore()}}
let tt;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),1600)}
let bt;function big(a,b,c='#ffe3b0'){$('#big').innerHTML=`<h1 style="color:${c}">${a}</h1><p>${b||''}</p>`;$('#big').className='';void $('#big').offsetWidth;$('#big').className='on';clearTimeout(bt);bt=setTimeout(()=>$('#big').className='',3400)}
let sig='';
const nm=e=>`<b style="color:${hex(TEAMS[e.team].c)}">${esc(e.name)}</b>`;
function feed(h){const d=el('div','f',h);$('#feed').append(d);while($('#feed').children.length>5)$('#feed').firstChild.remove();setTimeout(()=>d.remove(),6500)}
// ———— المتجر
let cat='بلوكات';const cats=[...new Set(SHOP.map(i=>i.cat))];
function openShop(){stopTouch();ui('shop');LB=RB=false;drag=null;pow=0;document.exitPointerLock?.();shop()}
function closeShop(){ui('play');lock()}
function icOf(i){return i.up?ico('up'):i.me?ico('me'):i.lv?ico(i.lv[0],i.lv[1]):ico(i.id)}
function shop(){$('#cats').innerHTML=cats.map(c=>`<button class="${c===cat?'on':''}" data-c="${c}">${c}</button>`).join('');$('#smon').innerHTML=[...CURS].map(k=>`<span>${coin(k)}<b>${me.inv[k]}</b></span>`).join('');
  $('#items').innerHTML=SHOP.filter(i=>i.cat===cat).map(i=>{const s=g.canBuy(me,i.id),p=g.price(me,i),lv=i.up?` ${g.teams[me.team].up[i.up]}/${i.ps.length}`:i.me?` ${me.pu[i.me]}/${i.ps.length}`:'';return`<button class="it ${s}" data-i="${i.id}">${icOf(i)}<span class="n">${i.n}${i.q>1?` <small>×${i.q}</small>`:''}<small dir="ltr">${lv}</small></span><span class="d">${i.d}</span><span class="p">${s==='own'?'عندك':s==='max'?'مكتمل':coin(i.cur)+`<b>${p}</b> `+CUR[i.cur][0]}</span></button>`}).join('')}
$('#shop').addEventListener('click',e=>{const c=e.target.closest('[data-c]'),i=e.target.closest('[data-i]');if(c){cat=c.dataset.c;play('click');shop()}else if(i){const s=g.canBuy(me,i.dataset.i);if(!g.nearShop(me)||!me.alive)return closeShop();if(g.buy(me,i.dataset.i))shop();else{play('no',.6);i.classList.remove('sh');void i.offsetWidth;i.classList.add('sh');$('#smsg').textContent=s==='poor'?`تحتاج ${CUR[ITEM[i.dataset.i].cur][0]} أكثر`:'عندك هذا أو أحسن منه'}}});
$('#sx').onclick=closeShop;
// ———— أحداث المباراة
const DV={click:1};
// ———— دردشة الفريق
function chatLine(v){const d=el('div','c',`<b style="color:${hex(TEAMS[v.e.team].c)}">${esc(v.e.name)}${v.bot?' <small>بوت</small>':''}</b> <span></span>`);d.querySelector('span').textContent=v.msg;const L=$('#clog');L.append(d);while(L.children.length>30)L.firstChild.remove();setTimeout(()=>d.classList.add('old'),11000);L.scrollTop=1e6;if(v.e!==me)play('click',.6)}
function chatOpen(){if(demo||mode!=='play')return;stopTouch();$('#snk').classList.remove('on');for(const k in keys)keys[k]=false;LB=RB=false;drag=null;pow=0;$('#chat').classList.add('open');$('#ci').value='';$('#ci').focus();$('#clog').scrollTop=1e6}
function chatClose(){$('#chat').classList.remove('open');$('#ci').blur()}
$('#ci').addEventListener('keydown',e=>{e.stopPropagation();if(e.isComposing)return;if(e.key==='Enter'){const x=$('#ci').value.trim();if(x&&!g.say(me,x)){toast('شوي شوي على الكتابة');return}chatClose()}else if(e.key==='Escape'){e.preventDefault();chatClose()}});
$('#ci').addEventListener('blur',()=>$('#chat').classList.remove('open'));$('#cbtn').onclick=chatOpen;
function vol(v){if(v.e===me||v.by===me)return 1;const p=v.e&&v.x==null?v.e:v;if(p.x==null)return .8;return Math.max(0,1-Math.hypot(p.x-me.x,(p.y||G)-me.y,p.z-me.z)/26)*.7}
function events(){if(net?.isHost&&net.g===g)net.collect(g.ev);for(const v of g.ev){if(v.t==='chat'){if(!demo&&v.team===me.team)chatLine(v);continue}if(v.t==='spawn'&&v.e===me&&!demo)face();view.event(v);if(demo)continue;const q=v.t,m=v.e===me;
  if(['place','break','dig','swing','shoot','fire','boom','fuse','jump','eat'].includes(q))play(q,vol(v));
  else if(q==='hurt'){play('hurt',vol(v));if(v.by===me){$('#hm').classList.remove('on');void $('#hm').offsetWidth;$('#hm').classList.add('on')}}
  else if(q==='coin'){if(m)play('coin',.8,v.k)}else if(q==='buy'){if(m)play('buy')}
  else if(q==='up'){if(v.team===me.team){toast(`فريقك طوّر: ${v.it.n}`);if(!m)play('buy',.5)}}
  else if(q==='kill'){feed(v.by?`${nm(v.by)} ${v.kind==='void'?'رمى':'هزم'} ${nm(v.e)}${v.fin?' <i>نهائيًا</i>':''}`:`${nm(v.e)} طاح في الفراغ`);if(m){play('die');me.mine=null;pow=0;if(mode==='shop')closeShop()}else if(v.by===me){play('kill');const l=v.loot,a=[...CURS].filter(k=>l[k]).map(k=>`+${l[k]} ${CUR[k][0]}`).join('  ');toast(`هزمت ${v.e.name} ${a}`)}}
  else if(q==='bed'){const T=TEAMS[v.team];if(!v.e)continue;play('bed',1);feed(`${nm(v.e)} كسر سرير الفريق ${T.n}`);if(v.team===me.team)big('سريرك انكسر!','إذا طحت الحين ما ترجع','#ff8a80');else big(`انكسر سرير ${T.n}`,v.e===me?'كفو! أنت اللي كسرته':`كسره ${esc(v.e.name)}`,hex(T.c))}
  else if(q==='sudden'){big('اختفت كل الأسِرّة','آخر فريق يبقى هو الفائز');play('bed')}
  else if(q==='elim'){feed(`خرج الفريق <b style="color:${hex(TEAMS[v.team].c)}">${TEAMS[v.team].n}</b>`)}
  else if(q==='win')endAt=g.t+2.4}g.ev.length=0}
function finish(){const w=g.over.team,y=w===me.team;play(y?'win':'lose');document.exitPointerLock?.();ui('end');$('#end').hidden=false;const L=g.ents.filter(e=>e.team===me.team);
  $('#eh').textContent=y?'فزتوا!':'خسرتوا هالمرة';$('#eh').style.color=y?'#ffd166':'#ff9d8f';$('#ep').textContent=y?'فريقك آخر فريق باقي':`الفائز: الفريق ${TEAMS[w].n}`;
  $('#again').textContent=net?'ارجع للغرفة':'العب مرة ثانية';$('#et').innerHTML='<tr><th>اللاعب</th><th>هزم</th><th>طاح</th><th>أسِرّة</th></tr>'+L.map(e=>`<tr class="${e===me?'me':''}"><td>${esc(e.name)}</td><td>${e.st.k}</td><td>${e.st.d}</td><td>${e.st.beds}</td></tr>`).join('')}
function camera(dt){const c=view.cam;if(demo){const a=performance.now()*.00006;c.position.set(56+Math.cos(a)*46,38,56+Math.sin(a)*46);c.lookAt(56,17,56);return{me:{x:56,z:56,team:0},o:{focus:{x:56,z:56}}}}
  const e=me.alive?me:spc();if(me.alive&&!third){view.ey=view.ey==null||Math.abs(view.ey-me.y)>1.5?me.y:view.ey+(me.y-view.ey)*Math.min(1,dt*26);c.position.set(me.x+me.vx*acc,view.ey+1.55-(me.in.sneak?.14:0),me.z+me.vz*acc);c.rotation.set(cp,cy,0);fov(dt,(me.in.run&&Math.hypot(me.vx,me.vz)>5?80:74)-(slot===5?pow*16:0));
    const L=mode==='play'?aimNow():null;const gh=ghost();return{me,o:{fp:me,held:SL[slot][0],pow:slot===5?pow:0,sel:slot===0&&L?.h&&canMine(L.h)?L.h:null,gh,gc:gh?blockColor(g.blockOf(me,SL[slot][0])):0}}}
  const p=e===me?e:view.ppl[e.id].position,own=e===me,ya=own||free?cy:e.yaw,pi=own||free?cp:-.35,dx=-Math.sin(ya)*Math.cos(pi),dy=Math.sin(pi),dz=-Math.cos(ya)*Math.cos(pi);if(own)view.ey=view.ey==null||Math.abs(view.ey-me.y)>1.5?me.y:view.ey+(me.y-view.ey)*Math.min(1,dt*18);const ex=p.x+(own?me.vx*acc:0),ez=p.z+(own?me.vz*acc:0),ey=(own?view.ey:p.y)+1.75,D=free?6.2:4.6,h=g.w.ray(ex,ey,ez,-dx,-dy,-dz,D),q=Math.max(.5,(h?h.t:D)-.3);
  const tx=ex-dx*q,ty=ey-dy*q+.15,tz=ez-dz*q,k=own?1:Math.min(1,dt*6);c.position.x+=(tx-c.position.x)*k;c.position.y+=(ty-c.position.y)*k;c.position.z+=(tz-c.position.z)*k;c.rotation.set(pi,ya,0);fov(dt,(free?66:72)-(slot===5&&own?pow*12:0));
  if(own&&mode==='play')aimNow();const gh=own?ghost():null;return{me:e,o:{hide:own&&q<1.3?me:null,sel:own&&slot===0&&hov?.h&&canMine(hov.h)?hov.h:null,gh,gc:gh?blockColor(g.blockOf(me,SL[slot][0])):0}}}
const ghost=()=>mode==='play'&&slot>=1&&slot<=4&&me.inv[SL[slot][0]]>0?target():null;
function fov(dt,f){const c=view.cam;c.fov+=(f-c.fov)*Math.min(1,dt*9);c.updateProjectionMatrix()}
function loop(n){requestAnimationFrame(loop);if(window.__stop||document.hidden)return;tick(Math.min(.1,(n-last)/1000)||.016);last=n}
// لما تكون الصفحة مخفية: المباراة تستمر عشان أصحابك ما توقف عندهم
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'])));let t0=0;w.onmessage=()=>{const n=performance.now(),d=Math.min(.25,(n-t0)/1000);t0=n;if(!document.hidden||!net||!g||demo)return;last=n;acc+=d;while(acc>=1/60){control(1/60);g.step(1/60);acc-=1/60;if(g.ev.length)events()}if(net.isHost&&net.g===g)net.tick(d)}}catch{}
export function tick(dt){fps+=(1/dt-fps)*.02;if(fps<34&&g.t>4&&lowQ<2){lowQ=lowQ===1?2:1;view.low(lowQ);view.size();fps=50}
  if(!demo){document.body.dataset.free=+free;cv.style.cursor=mode==='play'&&free?(drag?'grabbing':'crosshair'):''}
  if(mode!=='pause'||net){acc+=dt;while(acc>=1/60){if(!demo)control(1/60);g.step(1/60);acc-=1/60;if(g.ev.length)events()}if(net?.isHost&&net.g===g)net.tick(dt);if(demo&&g.over)newGame()}
  if(!demo&&g.over&&mode!=='end'&&g.t>endAt)finish();
  if(!demo&&mode!=='menu'){if(mode==='shop'&&(feedT+=dt)>.3){feedT=0;$('#smon').innerHTML=[...CURS].map(k=>`<span>${coin(k)}<b>${me.inv[k]}</b></span>`).join('');document.querySelectorAll('#items .it').forEach(b=>{b.className='it '+g.canBuy(me,b.dataset.i)})}hud()}
  const v=camera(dt);view.frame(dt,v.me,v.o)}
// ———— القائمة
$('#teams').innerHTML=TEAMS.map((t,i)=>`<button data-t="${i}" style="--c:${hex(t.c)}">${bedI(hex(t.c))}${t.n}</button>`).join('');
const pickB=(box,k,d)=>{const s=q=>{document.querySelectorAll(box+' button').forEach(b=>{const o=b===q;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)})};$(box).addEventListener('click',e=>{const b=e.target.closest('button');if(b){s(b);audio();play('click')}});s($(box+` [data-${k}="${d}"]`)||$(box+' button'))};
pickB('#teams','t',store.get('t','0'));pickB('#diff','d',store.get('d','0'));$('#nm').value=store.get('n','');sens=+store.get('sens','1');$('#sens').value=sens;$('#sens').oninput=e=>{sens=+e.target.value;store.set('sens',sens)};
$('#go').onclick=begin;$('#res').onclick=resume;$('#mk').onclick=hostRoom;$('#jn').onclick=joinRoom;$('#rc').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5)};$('#mute').onclick=mute;for(const b of document.querySelectorAll('.home'))b.onclick=()=>{quit();newGame();msg('');ui('menu')};
$('#again').onclick=()=>{if(!net)return begin();if(net.isHost){net.end();newGame();ui('lobby');lobby()}else{newGame();ui('lobby');lobby()}};
$('#lt').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;play('click');const t=+b.dataset.t;if(net.isHost)net.move(net.players[0],t);else net.send({t:'team',team:t})};
$('#ld').onclick=e=>{const b=e.target.closest('[data-d]');if(b&&net?.isHost){net.set.diff=+b.dataset.d;store.set('d',b.dataset.d);net.lobby()}};$('#fill').onclick=e=>{const b=e.target.closest('[data-b]');if(b&&net?.isHost){net.set.fill=b.dataset.b==='1';play('click');net.lobby()}};
$('#lgo').onclick=()=>{if(net?.isHost)enterGame(net.begin(),'host')};
$('#cp').onclick=async()=>{const web=/^https?:/.test(location.protocol),t=`تعال العب معي «حرب الأسِرّة»! رمز الغرفة: ${net.code}`+(web?`\n${location.href.split(/[?#]/)[0]}#${net.code}`:'\nافتح ملف اللعبة، واكتب الرمز، واضغط «ادخل»');try{await navigator.clipboard.writeText(t);$('#cp').textContent='انتسخت الدعوة'}catch{$('#cp').textContent='انسخ الرمز بنفسك: '+net.code}setTimeout(()=>$('#cp').textContent='انسخ الدعوة',2200)};
function setFree(v){if(touch)v=true;free=v;third=v;store.set('cam',+v);document.querySelectorAll('.cam button').forEach(b=>{const o=+b.dataset.f===+v;b.classList.toggle('on',o);b.setAttribute('aria-pressed',o)});if(me&&!demo){cp=v?-.32:0;me.aim=null}}
for(const b of document.querySelectorAll('.cam button'))b.onclick=()=>{setFree(!!+b.dataset.f);play('click')};free=store.get('cam','1')!=='0';setFree(free);if(matchMedia('(pointer:coarse)').matches)setTouch(true);
addEventListener('beforeunload',()=>net?.close());if(/^#[A-Z0-9]{5}$/i.test(location.hash))$('#rc').value=location.hash.slice(1).toUpperCase();
window.__t={sim(d){control(d);g.step(d);if(g.ev.length)events();if(net?.isHost&&net.g===g)net.tick(d)},get g(){return g},get me(){return me},tick,keys,setSlot,openShop,get view(){return view},get touch(){return touch},get jv(){return jv},press:l=>{LB=l},use,target,ui,mouse:(x,y)=>{mx=x;my=y},cam:(y,p)=>{cy=y;cp=p},setFree,get net(){return net},get hov(){return hov},get mode(){return mode}};
const boot=()=>{newGame();ui('menu');requestAnimationFrame(n=>{last=n;loop(n)})};
const boot0=()=>{try{boot()}catch(e){console.error(e);document.body.dataset.m='nogl'}};
Promise.race([Promise.all(['700 40px "Baloo Bhaijaan 2"','40px Lalezar'].map(f=>document.fonts.load(f,'فلوس'))),new Promise(r=>setTimeout(r,1500))]).then(boot0,boot0);
