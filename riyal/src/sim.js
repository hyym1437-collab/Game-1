// قوانين الحياة: الوقت، الفلوس، البيوت، النزلاء، الوظايف. ما فيها رسم
import{HT,BUY,OUT,AMEN,DECOR,JOBS,CERT,CV,RANK,TUBE,PLAQ,PLACES,VID,COM,VEH,DAYS,SK}from'./data.js';
import{rng,addr}from'./city.js';import{WEAR}from'./chars.js';import{person}from'./people.js';import{newCo,coNight,coAnswer,coPrice}from'./co.js';
export const cl=(v,a=0,b=100)=>Math.max(a,Math.min(b,v)),D=1440;
export const fresh=(name,look)=>({v:1,id:Math.random().toString(36).slice(2,10),name,look,t:8*60,money:1,fit:0,ward:0,wear:0,rep:20,sk:{hand:0,math:0,mem:0,quick:0,talk:0},cert:{},study:null,jobs:[],cool:{},pend:[],homes:{},main:null,beds:0,chats:{},vids:[],subs:0,lk:0,plq:0,buzz:{},tx:[],veh:'bike',les:0,mkt:1,off:{},pos:null,st:{guests:0,earned:0,shifts:0},goal:0,cos:{},gar:['bike'],esc:[],codes:{}});
// حفظ قديم؟ نكمّل الناقص
export const MAXJ=3;
export const fix=S=>{if(!Array.isArray(S.jobs))S.jobs=S.job?[S.job]:[];delete S.job;if(!Array.isArray(S.ward)){S.ward=[0,1,2,3].slice(0,(S.fit|0)+1);S.wear=S.fit|0}S.ward=S.ward.filter(i=>WEAR[i]);if(!S.ward.includes(S.wear))S.wear=S.ward[S.ward.length-1]||0;if(S.lk===undefined)S.lk=(S.vids||[]).reduce((a,v)=>a+(v.l||0),0);for(const v of S.vids||[])v.t??=(v.d-1)*1440;const f=fresh(S.name,S.look);for(const k in f)if(S[k]===undefined)S[k]=f[k];if(S.veh&&!S.gar.includes(S.veh))S.gar.push(S.veh);if(!S.gar.includes('bike'))S.gar.push('bike');if(!S.veh)S.veh='bike';S.look=S.look&&Number.isInteger(S.look.ch)?S.look:{ch:0,f:0};for(const k of['hunger','energy','clean'])delete S[k];return S};
export class Life{
  constructor(S,city){this.S=S;this.c=city;this.ev=[];this.rand=Math.random}
  get day(){return Math.floor(this.S.t/D)+1}get min(){return this.S.t%D}get hr(){return this.min/60}get wd(){return(this.day-1)%7}
  clock(m=this.min){const h=Math.floor(m/60),q=Math.floor(m%60),a=h%12||12;return`${a}:${String(q).padStart(2,'0')} ${h<12?'ص':'م'}`}
  say(k,d){this.ev.push([k,d])}
  note(t,k='i'){this.say('note',{t,k})}
  tx(n,w){const S=this.S,q=/^(حجوزات النزلاء|عاملات النظافة|فاتورة كهرباء وموية)$/.test(w)&&S.tx.slice(0,4).find(t=>t.w===w&&t.d===this.day);if(q){q.n+=n;return}S.tx.unshift({n,w,d:this.day});if(S.tx.length>60)S.tx.pop()}
  pay(n,w){n=Math.round(n);if(this.S.money<n)return false;this.S.money-=n;if(n){this.tx(-n,w);this.say('money',-n)}return true}
  earn(n,w){n=Math.round(n);if(n<=0)return;this.S.money+=n;this.S.st.earned+=n;this.tx(n,w);this.say('money',n)}
  up(k,n=1){const s=this.S.sk,b=Math.floor(s[k]);s[k]=cl(s[k]+n*(1-s[k]/13),0,10);if(Math.floor(s[k])>b)this.note(`زادت مهارة ${SK[k]} عندك إلى ${Math.floor(s[k])}`,'g')}
  // ───── الرسائل
  chat(id){return this.S.chats[id]||(this.S.chats[id]={m:[],rel:id[0]==='l'?10:20,un:0,t:this.S.t})}
  get(id,t,ask){if(this.fx)t=this.fx(t);const c=this.chat(id);c.m.push({me:0,t,d:this.S.t});if(c.m.length>60)c.m.shift();c.un++;c.t=this.S.t;if(ask)c.ask=ask;this.say('msg',{id,t})}
  sent(id,t){const c=this.chat(id);c.m.push({me:1,t,d:this.S.t});if(c.m.length>60)c.m.shift();c.t=this.S.t;return c}
  rel(id,n){const c=this.chat(id);c.rel=cl(c.rel+n)}
  // ───── الوقت
  advance(m,mode){while(m>0){const h0=Math.floor(this.S.t/60),k=Math.min(m,60-this.S.t%60);const S=this.S;S.t+=k;m-=k;      if(Math.floor(S.t/60)>h0)this.hour(Math.floor(S.t/60)%24);}}
  hour(h){this.tube();if(h===0)this.midnight();if(h===5)this.absent(1);if(h===10)this.checkout();if(h===9)this.morning();if(h>=16&&h<=22)this.bookings();if(h===12||h===18||h===20)this.social(h)}
  // ───── البيوت
  taken(h){return!h.vac||this.S.homes[h.id]||this.claims?.[h.id]||this.S.off[h.id]>this.day}
  buyPrice(h){return Math.round(h.rent*BUY*this.S.mkt/500)*500}
  homeQ(H,h){return .5+.13*H.decor+.07*Object.keys(H.am).length+.26*H.clean/100+(h.q-1)*.5}
  fair(H,h){return HT[h.t].fair*(.62+.5*this.homeQ(H,h))}
  take(h,kind,o={}){const S=this.S,H=S.homes[h.id]={k:kind,rent:o.rent??h.rent,ll:h.ll,due:this.day+30,since:this.day,clean:68,decor:h.t==='palace'?2:h.t==='villa'||h.t==='floor'?1:0,am:{},beds:h.t==='shabi'?1:0,price:HT[h.t].fair,open:false,g:[],rev:[],late:0,elec:0,paid:o.paid||0,cleaner:0,iss:0};if(kind==='own')H.rent=0;if(!S.main)S.main=h.id;this.chat(h.ll);return H}
  // موعد الإيجار
  rentDue(){return Object.entries(this.S.homes).filter(([,H])=>H.k==='rent').map(([id,H])=>({id,H,left:H.due-this.day})).sort((a,b)=>a.left-b.left)[0]}
  payRent(id){const H=this.S.homes[id];if(!H||H.k!=='rent')return false;if(!this.pay(H.rent,'إيجار '+HT[this.c.home[id].t].n))return false;const late=this.day>H.due;H.due+=30;H.late=0;this.S.rep=cl(this.S.rep+(late?-2:5));this.rel(H.ll,late?-3:12);const p=person(H.ll);this.get(H.ll,late?'وصل الإيجار. بس لا تتأخر المرة الجاية.':p.tr==='طيب'?'وصل الإيجار، الله يبارك لك ويرزقك يا ولدي.':p.tr==='مرح'?'وصل! والله إنك مستأجر ذهب.':'استلمت الإيجار. شكرًا على الالتزام.');return true}
  leave(id,why){const S=this.S,H=S.homes[id];if(!H)return;for(const g of H.g)if(why)this.rel(g.id,-10);S.beds+=Math.max(0,H.beds-(this.c.home[id].t==='shabi'?1:0));delete S.homes[id];S.off[id]=this.day+(why?25:3);if(S.main===id)S.main=Object.keys(S.homes)[0]||null;this.say('home',id)}
  sell(id,price){const H=this.S.homes[id];if(!H||H.k!=='own')return;this.earn(price,'بيع '+HT[this.c.home[id].t].n);H.sale=0;this.leave(id)}
  // كثرة البيوت: نقلّل رسايل النزلاء عشان ما تغرق المحادثات
  busyK(){return Math.min(1,6/Math.max(1,Object.values(this.S.homes).filter(H=>H.open).length))}
  // تجهيز كامل: أسرّة لكل الغرف، واي فاي ومكيف وشاشة وقهوة، مستوى فندق، وعاملة نظافة، ومفتوح للحجز
  furnish(id){const H=this.S.homes[id],h=this.c.home[id];if(!H)return;Object.assign(H,{beds:HT[h.t].rooms,decor:3,am:Object.fromEntries(Object.keys(AMEN).map(k=>[k,1])),clean:100,cleaner:1,open:true});H.price=Math.round(this.fair(H,h))}
  bookings(){const S=this.S;for(const[id,H]of Object.entries(S.homes)){if(!H.open)continue;const h=this.c.home[id],R=HT[h.t].rooms,used=H.g.map(g=>g.r);for(let r=0;r<Math.min(R,H.beds);r++){if(used.includes(r))continue;const f=this.fair(H,h),rate=H.rev.length?H.rev.slice(-12).reduce((a,b)=>a+b.s,0)/Math.min(12,H.rev.length):3.4;const p=cl(.088*Math.pow(f/H.price,1.7)*(.4+rate/5)*(1+Math.min(1.6,S.buzz[id]||0))*(H.clean<25?.35:1)*(this.wd>=4?1.25:1),0,.6);
        if(this.rand()<p)this.guest(id,r)}}}
  guest(id,r,o={}){const S=this.S,H=S.homes[id],g={id:o.id||'g'+(S.st.guests+1)+'_'+S.id.slice(0,3),r,left:1+(this.rand()<.5?0:1+(this.rand()*3|0)),price:H.price,mood:0,n:o.n};S.st.guests++;H.g.push(g);const p=person(g.id);if(o.paid!==true)this.earn(g.price*g.left,this.busyK()<1?'حجوزات النزلاء':'حجز '+(g.n||p.n));g.tot=g.price*g.left;this.say('guest',{id,g});
    if(!g.n&&this.rand()<.6*this.busyK())this.get(g.id,this.pick(p.f?['السلام عليكم، حجزت غرفة عندك ووصلت. وين المفتاح؟','هلا، أنا ضيفتك الجديدة. المكان هادي بالليل؟']:['السلام عليكم، حجزت عندك ووصلت. كلمة سر الواي فاي؟','يا هلا، أنا نزيلك الجديد. الغرفة جاهزة؟']),{k:'hello',h:id,o:['حياك الله، البيت بيتك. أي شي تحتاجه كلمني','تفضل، الغرفة جاهزة','دبّر نفسك']})}
  checkout(){const S=this.S;for(const[id,H]of Object.entries(S.homes)){const h=this.c.home[id];H.g=H.g.filter(g=>{g.left--;if(g.left>0)return true;const v=this.homeQ(H,h),val=this.fair(H,h)/g.price;let s=1.5+v*2.1+Math.min(.7,(val-.8)*.8)+g.mood*.55+(H.clean<30?-1.3:0)+(this.rand()-.5)*.9;s=cl(Math.round(s),1,5);
          const T={5:['مكان مرتب وصاحبه محترم. برجع أكيد','من أحلى الأماكن اللي نمت فيها'],4:['حلو ونظيف، ينقصه أشياء بسيطة','تجربة طيبة والسعر مناسب'],3:['عادي، يمشي الحال','مقبول بس يبي له ترتيب'],2:['توقعت أحسن من كذا','النظافة تحتاج شغل'],1:['ما نمت زين. ما أنصح','المكان مهمل']}[s];H.rev.push({s,t:this.pick(T),n:g.n||person(g.id).n});if(H.rev.length>30)H.rev.shift();S.rep=cl(S.rep+(s-3)*.7);H.clean=cl(H.clean-9);this.say('out',{id,g,s});return false});H.clean=cl(H.clean-1.5-H.g.length*2.2)}}
  cleanHome(id){const H=this.S.homes[id];H.clean=100;this.advance(70)}
  pick(a){return a[this.rand()*a.length|0]}
  // ───── نص الليل
  // الغياب: وظايف النهار تنحسب نص الليل، والليلية الساعة 5 الفجر لأن دوامها يمتد بعد 12
  absent(nt){const yd=this.day-1;if((yd-1)%7===5)return;for(const j of[...this.S.jobs]){if(!!JOBS[j.k].nt!==!!nt||j.last===yd||j.from>yd)continue;j.miss++;const m='m:'+j.place;if(j.miss>=4){this.get(m,'غبت أربع مرات. انتهى شغلك عندنا، بالتوفيق.');this.fire(j)}else if(j.miss>=2)this.get(m,'غيابك كثر. لو تكرر بنستغني عنك. وينك؟')}}
  midnight(){const S=this.S,d=this.day;this.absent(0);let el=0;
    for(const[id,H]of Object.entries(S.homes)){const h=this.c.home[id];H.elec+=1.2+HT[h.t].rooms*.6+H.g.length*2.4;
      if(H.cleaner){if(this.pay(20+HT[h.t].rooms*8,this.busyK()<1?'عاملات النظافة':'عاملة نظافة'))H.clean=cl(H.clean+34);else{H.cleaner=0;this.note('ما كفت الفلوس لعاملة النظافة، فوقفت')}}
      if((d-H.since)%30===0&&H.elec>1){const e=Math.round(H.elec);if(this.pay(e,'فاتورة كهرباء وموية')){el+=e;H.elec=0}else this.note(`عليك فاتورة كهرباء ${e} ريال`,'b')}
      if(H.k==='rent'){const l=H.due-d,p=person(H.ll);if(l===5||l===1)this.get(H.ll,(p.tr==='طيب'?'يا ولدي أذكّرك، ':'تذكير: ')+`الإيجار ${H.rent} ريال بعد ${l===1?'يوم واحد':'5 أيام'}.`,l===5?{k:'rent',h:id,o:['أبشر، بدفع في الموعد','ممكن تمهلني كم يوم؟']}:null);
        if(l===0)this.get(H.ll,`اليوم موعد الإيجار: ${H.rent} ريال. ادفعه من تطبيق البنك.`);if(l===-2)this.get(H.ll,'تأخرت يومين. وش السالفة؟',{k:'late',h:id,o:['بدفع خلال يومين، وعد','ظروفي صعبة، اصبر علي شوي']});
        if(l<0){S.rep=cl(S.rep-1.5);if(-l>4+H.late){this.get(H.ll,p.tr==='طيب'?'صبرت عليك كثير يا ولدي. لازم تطلع من البيت، سامحني.':'انتهت المهلة. أخليت البيت وغيّرت القفل.');S.rep=cl(S.rep-12);this.leave(id,1);this.say('evict',id)}}}
      else if(H.sale&&this.rand()<cl(.34*Math.pow(this.buyPrice(h)*(1+.06*H.decor)/H.sale,5),0,.8)){const b='b'+d+id,p=person(b),o=Math.round(H.sale*(.88+this.rand()*.12)/500)*500;this.get(b,`السلام عليكم، شفت ${addr(this.c,h)} في التطبيق. أشتريه بـ ${o.toLocaleString('en')} ريال، وش قلت؟`,{k:'buy',h:id,n:o,o:['موافق، مبروك عليك','ارفع السعر شوي','ما يناسبني']})}}
    if(el)this.note(`انخصمت فواتير الكهرباء والموية: ${el.toLocaleString('en')} ريال`);
    const cn=coNight(this);if(cn.n)this.note(`${cn.n>1?'شركاتك':'شركتك'} اليوم: ${cn.sum>=0?'ربح':'خسارة'} ${Math.abs(cn.sum).toLocaleString('en')} ريال`,cn.sum>=0?'g':'b');
    for(const k in S.buzz)S.buzz[k]*=.86;
    if(S.lk>=TUBE.likes){const e=S.vids.reduce((a,v)=>a+(v.e||0),0);if(e>=1){this.earn(e,'أرباح تيوب');S.vids.forEach(v=>v.e=0);this.note(`أرباح تيوب اليوم: ${Math.round(e).toLocaleString('en')} ريال`,'g')}}
    S.mkt=cl(S.mkt+(this.rand()-.48)*.018,.8,1.35);
    for(const h of this.c.homes)if(!S.homes[h.id]&&this.rand()<.012)S.off[h.id]=d+4+(this.rand()*8|0);
    for(const id in S.chats)if(/^[gb]/.test(id)&&d-Math.floor(S.chats[id].t/D)>7&&S.chats[id].rel<45&&!Object.values(S.homes).some(H=>H.g.some(g=>g.id===id)))delete S.chats[id]}
  morning(){const S=this.S;for(const p of S.pend.filter(p=>p.d<=this.day)){const j=JOBS[p.j],m='m:'+p.p;if(p.ok){this.get(m,`مبروك! قبلناك في وظيفة ${j.n}. ثلاث أيام تجربة بـ 60% من الراتب، وبعدها نثبّتك. نشوفك؟`,{k:'job',j:p.j,p:p.p,o:['موافق، أبدأ على طول','أشكركم، بس ما يناسبني']})}else{this.get(m,`شكرًا على حضورك. ما توفقت هالمرة في وظيفة ${j.n}. ${p.why}`);S.cool[p.j]=this.day+3}}S.pend=S.pend.filter(p=>p.d>this.day);
    for(const[id,H]of Object.entries(S.homes))for(const g of H.g)if(!g.n&&this.rand()<.13*this.busyK()){const p=person(g.id),I=[['المكيف ما يبرد زين، تقدر تشوف له حل؟','ac'],['في صوت من الحمام طول الليل.','wc'],['الغرفة تبي لها تنظيف.','dirt'],['ممكن بطانية زيادة؟','blk']],i=this.pick(H.am.ac?I.slice(1):I);this.get(g.id,i[0],{k:'iss',h:id,i:i[1],o:[i[1]==='blk'?'أبشر، الحين أجيبها':i[1]==='dirt'?'أنظفها لك اليوم':'أجيب فني اليوم (45 ريال)','آسف، ما أقدر الحين','هذا اللي عندنا']})}}
  social(h){const S=this.S,fr=Object.keys(S.chats).filter(i=>i[0]==='p'&&S.chats[i].rel>=28&&!S.chats[i].un);if(!fr.length||this.rand()>.3)return;const id=this.pick(fr),p=person(id),c=S.chats[id],F=(m,f)=>p.f?f:m;const T=[['وينك؟ ما سمعنا صوتك اليوم'],['وش علومك مع الشغل؟'],[`اليوم رحت ${this.pick(['البحر','السوق','المول','الحديقة'])}، الجو كان خيال`],[F('متفرّغ','متفرّغة')+' الليلة. تجي نتقهوى؟'],['شفت قناتك في تيوب؟ كمّل، شغلك حلو'],['سمعت إن الإيجارات تغيّرت. انتبه وأنت تدور بيت']];const m=T[this.rand()*(S.vids.length?6:4)|0];
    if(c.rel>50&&this.rand()<.3){const k=this.pick(Object.keys(JOBS).filter(k=>!JOBS[k].cert&&!S.jobs.some(j=>j.k===k)));S.ref={j:k,d:this.day+6};this.get(id,`سمعت إنهم يبون ${JOBS[k].n}، وأعرف المسؤول وكلمته عنك. مرّهم خلال هالأسبوع.`)}else this.get(id,m[0])}
  // ───── الوظايف
  // قطعة جديدة: تنضاف للخزانة ويلبسها. المقابلات تحسب أحسن مستوى عندك
  addWear(i){const S=this.S;if(!S.ward.includes(i))S.ward.push(i);S.wear=i;S.fit=Math.max(S.fit,WEAR[i].l)}
  look(j){const S=this.S,f=JOBS[j].fit;return cl(.62+(S.fit>f?.3:S.fit===f?.24:S.fit===f-1?-.12:-.36)+(S.hair>=this.day?.14:0),0,1)}
  lookSay(j){const S=this.S,f=JOBS[j].fit;return(S.fit<f?`لبسك ما يناسب الوظيفة، يبي لها «${OUT[f].n}»`:S.fit>f?'مظهرك ممتاز، واضح إنك مهتم':'مظهرك مناسب')+(S.hair>=this.day?'، وحلاقتك مرتبة.':'.')}
  can(j,p){const S=this.S,J=JOBS[j];if(S.jobs.some(q=>q.k===j))return'أنت تشتغل هنا';if(S.jobs.length>=MAXJ)return`عندك ${MAXJ} وظايف. اترك وحدة أول`;if(p&&S.cos[p])return'أنت صاحب الشركة';if(S.pend.some(p=>p.j===j))return'قابلتهم، وتنتظر الرد';if(S.cool[j]>this.day)return`رفضوك قبل. جرّب بعد ${S.cool[j]-this.day} يوم`;if(J.cert&&!S.cert[J.cert])return'لازم '+CERT[J.cert].n;if(this.hr<6||this.hr>=23.5)return'المقابلات من 6 الصبح إلى 11:30 الليل';return''}
  judge(j,place,test){const S=this.S,J=JOBS[j],look=this.look(j),ref=S.ref?.j===j&&S.ref.d>=this.day,score=look*.36+test*.6+S.sk.talk*.008+(S.rep-20)*.0012+(ref?.1:0),ok=score>=J.need&&test>=.35,low=look<test?'لبسك ومظهرك يبي لهم ترتيب.':'التجربة العملية يبي لها سرعة أكثر.';
    this.up('talk',.35);this.advance(45);if(ref)S.ref=null;const fast=J.need<.5;
    if(fast){if(!ok)S.cool[j]=this.day+1}else S.pend.push({j,p:place,ok,why:low,d:this.day+1});return{ok,fast,score,look,test,why:low}}
  hire(j,p){const S=this.S;if(S.jobs.length>=MAXJ||S.jobs.some(q=>q.k===j))return false;S.jobs.push({k:j,place:p,lv:0,days:0,trial:3,perf:[],last:0,miss:0,from:this.day+1});this.chat('m:'+p);this.say('hired',j);return true}
  // كل ما زادت وظايفك قصر الدوام، عشان يكفيها اليوم
  hours(n=this.S.jobs.length){return[8,8,6,5][n]}
  // هل يمديك تداوم فيها كلها بنفس اليوم؟
  fits(add){const l=this.S.jobs.map(j=>j.k);if(add)l.push(add);const H=this.hours(l.length)+.4,go=(t,q)=>!q.length||q.some((k,i)=>{const J=JOBS[k],s=Math.max(t,J.h[0]);return s<=(J.nt?28.9:J.h[1])&&go(s+H,q.filter((_,x)=>x!==i))});return go(6,l)}
  fire(j){const S=this.S;if(!S.jobs.includes(j))return;S.cool[j.k]=this.day+6;S.jobs=S.jobs.filter(q=>q!==j);this.say('fired',j.k)}
  title(j=this.S.jobs[0]){return JOBS[j.k].co?`${JOBS[j.k].n}، ${j.trial>0?RANK[0]:RANK[Math.min(6,j.lv+1)]}`:JOBS[j.k].n}
  newCo(k){this.S.cos[k]=newCo(k,this.day);this.S.jobs=this.S.jobs.filter(j=>j.place!==k);this.chat('m:'+k)}
  coTaken(k){return this.S.cos[k]||this.coc?.[k]}
  wage(j=this.S.jobs[0]){return Math.round(JOBS[j.k].pay*(1+(JOBS[j.k].co?.22:.14)*j.lv)*(j.trial>0?.6:1))}
  // الدوام الليلي مفتوح لين 5 الفجر، وينحسب على اليوم اللي قبله
  wday(j){return JOBS[j.k].nt&&this.hr<5?this.day-1:this.day}
  canWork(j){if(!j)return'ما عندك وظيفة';const[a,b]=JOBS[j.k].h,D=this.wday(j);if((D-1)%7===5)return'اليوم الجمعة، إجازة';if(j.last===D)return'خلصت دوامك اليوم. ارجع بكرة';if(D<this.day)return'';if(this.hr<a)return`الدوام يبدأ ${this.clock(a*60)}`;if(this.hr>b)return`تأخرت. لازم توصل قبل ${this.clock(b*60)}`;return''}
  shift(score,j){const S=this.S,J=JOBS[j.k],w=this.wage(j),d=this.wday(j);j.last=d;const n=Math.round(w*(.72+.5*score));this.advance(this.hours()*60,'work');if(!S.jobs.includes(j))return{n:0};this.earn(n,'راتب يوم: '+J.n);S.st.shifts++;j.days++;j.perf.push(score);if(j.perf.length>8)j.perf.shift();S.rep=cl(S.rep+.6);this.up(J.g==='quiz'?'talk':J.g,.35);const avg=j.perf.reduce((a,b)=>a+b,0)/j.perf.length;let res='';
    if(j.trial>0&&--j.trial===0){if(avg>=.42){res='trial';this.get('m:'+j.place,'خلصت التجربة وشغلك عجبنا. ثبّتناك براتب كامل، ألف مبروك!');S.rep=cl(S.rep+4)}else{res='out';this.get('m:'+j.place,'خلصت أيام التجربة، والأداء أقل من المطلوب. بالتوفيق في مكان ثاني.');this.fire(j)}}
    else if(j.trial===0&&j.days%7===0&&avg>.6&&j.lv<6){j.lv++;res='up';this.get('m:'+j.place,`شغلك ممتاز. ترقية! راتبك صار ${this.wage(j)} ريال في اليوم.`)}
    if(j&&j.miss>0&&j.days%5===0)j.miss--;return{n,res,avg}}
  // ───── الدراسة والقناة
  class_(k){const S=this.S,C=CERT[k];if(!this.pay(C.p,'حصة: '+C.n))return false;S.study=S.study||{};S.study[k]=(S.study[k]||0)+1;S.lastC=this.day;this.advance(180);return true}
  // المشاهدات تزيد كل ساعة، وأقواها أول يومين
  vidsToday(){return this.S.vids.filter(v=>v.d===this.day).length}
  watch(v,x){const S=this.S,n=Math.floor(x+this.rand());if(n<1)return;const r=p=>Math.floor(n*p+this.rand()),l=r(.075*(.5+v.q*.7));v.v+=n;v.l+=l;v.e=(v.e||0)+n*TUBE.pay;const b=S.lk,sb=S.subs;S.lk+=l;S.subs+=r(.014*(.4+v.q*.8)*(v.k==='zero'||v.k==='comp'?1.5:1));if(b<TUBE.likes&&S.lk>=TUBE.likes)this.note(`وصلت ${TUBE.likes} لايك وتفعّلت أرباح قناتك! تنزل كل ليلة`,'g');
    for(const[c,m]of PLAQ)if(sb<c&&S.subs>=c&&!(S.plq>=c)){S.plq=c;this.earn(m,'مكافأة درع تيوب');this.note(`وصلت ${c.toLocaleString('en')} مشترك! جاك درع ومعه ${m.toLocaleString('en')} ريال`,'g')}
    if(v.c.length<14&&this.rand()<.22){const h=VID[v.k].home;v.c.push({n:person('c'+(this.rand()*400|0)).n,t:this.pick(this.rand()<v.q*.6+.4?(h?COM.good:COM.any):COM.bad.slice(0,h?5:2))})}}
  tube(){const S=this.S;for(const v of S.vids){const a=(S.t-v.t)/D;if(a<30)this.watch(v,v.pot*Math.exp(-a/3.2)/24*(.6+this.rand()*.8))}}
  video(k,q,hid,ln){const S=this.S,V=VID[k],same=S.vids.filter(v=>v.d===this.day&&v.k===k).length,hot=this.rand()<.12,pot=(1500+Math.pow(S.subs,.6)*16)*V.v*(.35+q)*(hot?5:.75+this.rand()*.6)*Math.pow(.6,same),v={k,h:hid,q,d:this.day,t:S.t,pot,v:0,l:0,c:[],e:0,ln,pl:k==='day'?S.jobs[0]?.place:k==='comp'?this.pick(Object.keys(S.cos)):VID[k].pl,hot:hot?1:0};S.vids.unshift(v);if(S.vids.length>60)S.vids.pop();for(const id of hid?[hid]:Object.keys(S.homes))S.buzz[id]=Math.min(4,(S.buzz[id]||0)+V.b*(.35+q*.6)*(1+Math.log10(1+S.subs)*.3));this.watch(v,pot*.22);if(hot)this.note('المقطع طلع ترند! المشاهدات تطير','g');this.advance(45);this.up('talk',.25)}
  // ───── الهدف الحالي
  goalText(){const S=this.S,H=Object.values(S.homes),n=H.length;if(!n)return'دور لك بيت. دور على لوحة «للإيجار» في الحارة القديمة وكلّم صاحب البيت';const due=this.rentDue();
    if(!H.some(h=>h.open))return'افتح بيتك للنزلاء من تطبيق «نُزلي» في الجوال';if(!S.jobs.length&&!S.pend.length)return'دور وظيفة. شوف تطبيق «وظايف» وروح قابلهم بنفسك';if(!S.jobs.length)return'انتظر رد المقابلة، يوصلك في المحادثات';if(!S.vids.length)return'صوّر فيديو لبيتك في «تيوب» عشان يجون نزلاء';if(due&&S.money<due.H.rent)return`اجمع إيجارك: ${S.money} من ${due.H.rent} ريال، باقي ${Math.max(0,due.left)} يوم`;if(n<2)return S.money>18000&&!Object.keys(S.cos).length?'معك مبلغ زين. اشترِ أول شركة من تطبيق «شركاتي»':'وسّع شغلك: استأجر بيت ثاني وأجّره';if(!H.some(h=>h.k==='own'))return'الحلم الكبير: اشترِ بيت ملك لك';const C=Object.keys(S.cos);if(!C.length)return'اشترِ أول شركة لك. شوف تطبيق «شركاتي»';return C.length<3?'كبّر شركتك أو اشترِ ثانية':'صرت من كبار المدينة. كبّر إمبراطوريتك'}
  // ───── ردود الأزرار في المحادثات
  answer(id,i){const S=this.S,c=S.chats[id],a=c?.ask;if(!a)return;c.ask=null;this.sent(id,a.o[i]);const p=person(id),H=S.homes[a.h],g=H?.g.find(g=>g.id===id),L=t=>this.get(id,t),F=(m,f)=>p.f?f:m;
    if(a.k==='hello'){if(g)g.mood+=[1,.5,-1.2][i];this.rel(id,[6,3,-8][i]);L([F('الله يحييك، شكرًا','الله يحييك، مشكور'),'تمام، مشكور','طيب... شكرًا على الترحيب'][i])}
    else if(a.k==='iss'){if(i===0){const cost=/ac|wc/.test(a.i)?45:0;if(!this.pay(cost,'تصليح'))L('يعني ما تقدر؟ طيب');else{if(g)g.mood+=1;if(a.i==='dirt'&&H)H.clean=cl(H.clean+25);this.rel(id,8);L('ما قصرت، انحلت المشكلة')}}else{if(g)g.mood-=i===1?.6:1.6;this.rel(id,-4*i);L(i===1?'طيب، على أمل تنحل':'بكتبها في التقييم')}}
    else if(a.k==='rent'){if(i===0){this.rel(id,3);L('كفو. هذا العشم.')}else this.delay(id,a.h)}
    else if(a.k==='late'){if(H){const ok=p.tr!=='جاد'||S.chats[id].rel>35;if(ok){H.late=Math.max(H.late,i?3:2);L('طيب، أصبر عليك. بس لا تخليني أندم.')}else L('الوعد ما يدفع فاتورتي. عندك يومين.')}}
    else if(a.k==='job'){if(i===0){if(!this.hire(a.j,a.p)){L(`عندك ${MAXJ} وظايف الحين. اترك وحدة وبعدها وافق.`);c.ask=a;return}L(`حياك. دوامك يبدأ بكرة، ولازم توصل قبل ${this.clock(JOBS[a.j].h[1]*60)}.`)}else L('على راحتك، بالتوفيق.')}
    else if(a.k==='buy'){if(!H||H.k!=='own')return L('شكل البيت راح. خيرها بغيرها');if(i===0){L('الله يبارك. حوّلت المبلغ الحين');this.sell(a.h,a.n);this.note(`بعت البيت بـ ${a.n.toLocaleString('en')} ريال`,'g')}else if(i===1&&this.rand()<.5+S.sk.talk*.03){const n=Math.min(H.sale,Math.round(a.n*1.05/500)*500);this.get(id,`آخر كلام عندي ${n.toLocaleString('en')} ريال`,{k:'buy2',h:a.h,n,o:['تم، على البركة','لا، شكرًا']})}else L('الله يوفقك، بدور غيره')}
    else if(a.k==='buy2'){if(i===0&&H?.k==='own'){L('مبروك علينا كلنا');this.sell(a.h,a.n)}else L('خيرها بغيرها')}
    else if(a.k==='co')coAnswer(this,id,a,i);
    else if(a.k==='lend'){if(i===0&&this.pay(a.n,'سلف لـ '+p.n)){this.rel(id,14);c.owe=a.n;c.back=this.day+4;L('الله يفرّجها عليك، أرجّعها خلال أيام')}else L('ما عليه، الله يعينك')}}
  delay(id,hid){const H=this.S.homes[hid],p=person(id),c=this.chat(id);if(!H)return;const ok=!H.asked&&(p.tr==='طيب'||p.tr==='حكيم'||c.rel>35);H.asked=1;if(ok){H.due+=3;this.get(id,'أمهلتك ثلاث أيام زيادة. دبّر نفسك.')}else this.get(id,'ما أقدر، علي التزامات. الموعد مثل ما هو.')}
  hudRent(){const r=this.rentDue();return r?r.left:null}
}
