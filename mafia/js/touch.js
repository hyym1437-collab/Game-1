// On-screen controls for phones and tablets: stick on the left, look on the right, action buttons around the thumb
export function touchControls(G,canvas,KEYS,mouse){const $=i=>document.getElementById(i),tc=$('tc'),st=$('stick'),kn=st.firstElementChild;let jp=null,lp=null,jx=0,jy=0,lx=0,ly=0;
 const on=()=>{if(G.touch)return;G.touch=true;document.body.classList.add('touch')};G.touch=false;if(matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches)on();
 addEventListener('pointerdown',e=>{if(e.pointerType==='touch')on()},true);
 // a real mouse or trackpad on the same device takes over again
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&G.touch&&(e.movementX||e.movementY)&&matchMedia('(any-pointer:fine)').matches){G.touch=false;G.stick=null;document.body.classList.remove('touch')}},true);
 const R=()=>st.offsetWidth/2;const stop=()=>{jp=null;G.stick=null;KEYS.ShiftLeft=0;kn.style.transform='';st.style.left=st.style.top='';st.classList.remove('live')};
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||!G.play||G.ui.open)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);if(e.clientX<innerWidth*.42&&jp==null){jp=e.pointerId;jx=e.clientX;jy=e.clientY;st.classList.add('live');st.style.left=jx-R()+'px';st.style.top=jy-R()+'px';G.stick={x:0,y:0}}else if(lp==null){lp=e.pointerId;lx=e.clientX;ly=e.clientY}});
 canvas.addEventListener('pointermove',e=>{if(e.pointerId===jp){let x=(e.clientX-jx)/R(),y=(e.clientY-jy)/R();const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}kn.style.transform=`translate(${x*R()*.62}px,${y*R()*.62}px)`;const d=.16;G.stick={x:Math.abs(x)<d?0:x,y:Math.abs(y)<d?0:y};KEYS.ShiftLeft=l>.93?1:0}else if(e.pointerId===lp){look(e)}});
 const look=e=>{mouse.dx+=(e.clientX-lx)*2.3;mouse.dy+=(e.clientY-ly)*2;lx=e.clientX;ly=e.clientY};
 for(const t of['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(t,e=>{if(e.pointerId===jp)stop();if(e.pointerId===lp)lp=null});
 // buttons: hold keys stay down while pressed, tap keys fire once
 const hold=(b,dn,up)=>{let id=null;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();id=e.pointerId;try{b.setPointerCapture(id)}catch{}b.classList.add('dn');dn(e)});const off=e=>{if(e.pointerId!==id)return;id=null;b.classList.remove('dn');up?.(e)};for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,off);b.addEventListener('contextmenu',e=>e.preventDefault())};
 tc.querySelectorAll('button').forEach(b=>{const k=b.dataset.k;if(k==='fire'){hold(b,e=>{mouse.l=1;lx=e.clientX;ly=e.clientY},()=>mouse.l=0);b.addEventListener('pointermove',e=>{if(b.classList.contains('dn'))look(e)})}
  else if(k==='aim')hold(b,()=>{mouse.r=mouse.r?0:1;b.classList.toggle('on',!!mouse.r)});
  else if(k==='gun')hold(b,()=>{const w=G.me.w;const s=G.save;G.pl.draw(w===0?(G.role==='h'||G.me.car&&G.me.seat===0?1:2):w===2?1:w===1&&!G.me.car&&(!G.role||G.role==='w')&&(s.ammo[2]||s.mag[2])?3:0);if(!G.me.w){mouse.r=0;tc.querySelector('[data-k=aim]').classList.remove('on')}});
  else if(k==='pause')hold(b,()=>0,()=>G.pause());else if(k==='map')hold(b,()=>0,()=>G.ui.bigmap());
  else if(b.dataset.h!=null)hold(b,()=>{KEYS[k]=1;G.pl.key(k)},()=>KEYS[k]=0);else hold(b,()=>G.pl.key(k))});
 hold($('prompt'),()=>{if(!G.touch)return;KEYS.KeyE=1;G.pl.key('KeyE')},()=>KEYS.KeyE=0);hold($('carp'),()=>G.touch&&G.pl.key('KeyF'));
 G.touchHud=()=>{if(!G.touch)return;const m=G.me,car=!!m.car,drv=car&&m.seat===0;tc.dataset.m=drv?'drive':car?'ride':'foot';tc.classList.toggle('armed',!!m.w);tc.hidden=!!G.ui.open;tc.querySelector('[data-k=KeyT]').hidden=!!G.role&&G.role!=='h'||drv;tc.querySelector('[data-k=KeyB]').hidden=!!G.code;tc.querySelector('[data-k=Digit4]').hidden=!G.save.kits||m.hp>=100;const mk=tc.querySelector('[data-k=KeyG]');mk.classList.toggle('on',!!m.m);tc.querySelector('[data-k=KeyC]').classList.toggle('on',!!m.cr);if(G.ui.open&&jp!=null)stop()}}
