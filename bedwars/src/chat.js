// ردود البوتات في دردشة الفريق: تفهم الأوامر الشائعة، وترد من حالة المباراة الحقيقية وتنفّذ
import{TEAMS,SWORDS,ARMOR}from'./sim.js';
export const norm=s=>' '+String(s).replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\u0621-\u064aa-zA-Z0-9]+/g,' ').replace(/([\u0621-\u064a])\1{2,}/g,'$1').toLowerCase().trim()+' ';
const TN=[/احمر|حمر/,/ازرق|زرق/,/اخضر|خضر/,/اصفر|صفر/],MON={s:/حديد/,g:/ذهب/,d:/الماس|دايمند/,e:/زمرد/},BLK=/بلوك|بلوكات|صوف|خشب/;
const NM={s:'حديد',g:'ذهب',d:'ألماس',e:'زمرد',wool:'صوف',wood:'خشب'};
// الترتيب مهم: الأخص قبل الأعم
export function intent(raw){const t=norm(raw),team=TN.findIndex(r=>r.test(t)),cur=Object.keys(MON).find(k=>MON[k].test(t))||(BLK.test(t)?'wool':/فلوس|فلوسك|مصاري/.test(t)?'any':null),all=/ كلكم | وينكم | انتم | كلنا | الكل | شباب | يا عيال | جميعا /.test(t);
  const R=(k,o={})=>({k,team,cur,all,...o});
  if(/ (لا|لاعاد|بلا|مو لازم) (تهجم|تروح|تهاجم|تجي|تتبعني|تلحقني|تهجمون|تروحون|تهاجمون)|لاتهجم|لاتروح|لاتجي| (وقف|اوقف|وقفوا|خلاص|ارجع|ارجعوا|كنسل) /.test(t))return R('stop');
  if(/ (كيف|شلون|من وين|وين) (اجيب|احصل|الاقي|القي|اجمع|نجيب|نحصل)/.test(t))return R('how');
  if(/ (عطني|اعطني|اعطيني|عطيني|عطنا|هات|ابي منك|ابغي منك|سلفني|اعطوني|عطوني) /.test(t))return R('give');
  if(/ (اجمع|اجمعوا|جمع|جيب|جيبوا|جب|روح للالماس|دور) .*(الماس|زمرد)|(روح|روحوا) (ل|جيب |حق )?(الالماس|الماس|للالماس|الزمرد)/.test(t))return R('mine');
  if(/ (اهجم|اهجموا|هجوم|نهجم|هاجم|هاجموا|خلنا نهجم|يلا نهجم|اكسر|اكسروا|كسر|كسروا|نكسر|اقتل|اقتلوا|اذبح|اذبحوا|ادخل عليهم) /.test(t)||(team>=0&&/ (روح|روحوا|نروح|عليهم|علي) /.test(t)&&!/ (وش|كيف|هل) /.test(t)))return R('attack');
  if(/ (دافع|دافعوا|احم|احمي|احموا|احرس|احرسوا|حرس|غط|غطوا|غطي|انتبه للسرير|انتبهوا للسرير) |(خلك|خليك|اجلس|اقعد|ابق|كن) (عند|جنب|علي) (السرير|سريرنا)|(انتبه|انتبهوا|خلوا بالكم|بالك) (علي|من|ل) ?(ال)?سرير/.test(t))return R('defend');
  if(/ (تعال|تعالوا|تعالو|ساعدني|ساعدوني|ساعدنا|فزعه|فزعتكم|الحقني|الحقوني|الحق علي|اتبعني|اتبعوني|امش معي|خلك معي|خليك معي|تعال معي|نجده|help) /.test(t))return R('come');
  if(/ (وين|وينك|وينكم|فينك) /.test(t)&&!/سرير/.test(t))return R('where');
  if(/ (كم|وش|ايش|شو|شنو) (معك|عندك|معكم|عندكم|معاك)/.test(t)||/ (كم|عندك|معك) .*(حديد|ذهب|الماس|زمرد|فلوس|بلوك|صوف)/.test(t))return R('have');
  if(/ (مين|من|كم|وش|ايش) .*(باقي|بقي|فاز|عايش|متبقي|الوضع|وضعنا)|(سرير|سريرنا) .*(موجود|سليم|باقي|انكسر|وضعه)|(كيف|وش) (السرير|سريرنا|الوضع|وضعنا)|كم (الوقت|باقي)/.test(t))return R('status');
  if(/ (وش|ايش|شو|كيف) (نسوي|اسوي|الخطه|خطتنا|نفوز|افوز|اشتري|نشتري|تنصحني)|الخطه|خطتك/.test(t))return R('plan');
  if(/ (وش|ايش|شو) (تسوي|تسوون|قاعد تسوي|جالس تسوي)/.test(t))return R('doing');
  if(/ (انت|انتم) (بوت|روبوت|حقيقي|انسان|مين)| (مين|من) انت| وش اسمك| انت مين/.test(t))return R('who');
  if(/ (كيفك|كيف حالك|شلونك|شخبارك|اخبارك|كيف الحال|علومك|وش اخبارك|كيفكم) /.test(t))return R('hru');
  if(/ (شكرا|مشكور|يعطيك العافيه|تسلم|الله يعطيك|thx|thanks) /.test(t))return R('thanks');
  if(/ (كفو|بطل|اسطوره|وحش|قوي|ممتاز|احسنت|gg|برافو|عاش|حلو) /.test(t))return R('praise');
  if(/ (غبي|فاشل|نوب|خايس|زباله|زفت|حمار|كلب) /.test(t))return R('insult');
  if(/ه{3,}|خ{3,}/.test(String(raw))||/ (هه|لول|lol) /.test(t))return R('lol');
  if(/ (هلا|هلا والله|السلام عليكم|سلام|مرحبا|اهلا|هاي|يا هلا|هلو|hi|hello) /.test(t))return R('hi',{sal:/السلام عليكم/.test(t)});
  if(/ (اسف|سوري|معليش) /.test(t))return R('sorry');
  if(/ (تمام|طيب|اوكي|اوك|ok|زين|ابشر|يلا|تم) /.test(t))return R('ok');
  if(/ (باي|مع السلامه|اشوفكم) /.test(t))return R('bye');
  if(/ (متت|مت|طحت|ذبحوني|قتلوني) /.test(t))return R('died');
  return R('?')}
const pick=(g,a)=>{let i=g.r()*a.length|0;if(a[i]===g.lastP)i=(i+1)%a.length;return g.lastP=a[i]},TEAMN=i=>TEAMS[i].n;
export function place(g,e){if(!e.alive)return e.out?'طلعت من المباراة':'طحت، وراجع بعد شوي';for(const b of g.w.bases)if(Math.hypot(e.x-b.cx,e.z-b.cz)<11)return b.i===e.team?'عند قاعدتنا':'عند قاعدة '+TEAMN(b.i);if(Math.hypot(e.x-56,e.z-56)<13)return'في الجزيرة الوسطى';if(g.w.dia.some(d=>Math.hypot(e.x-d.x,e.z-d.z)<7))return'في جزيرة الألماس';return'على الجسر'}
const money=e=>{const a=['s','g','d','e'].filter(k=>e.inv[k]).map(k=>`${e.inv[k]} ${NM[k]}`);return a.length?a.join(' و'):''};
const near=(g,t)=>g.teams.filter(q=>q.i!==t&&!q.out).sort((a,b)=>Math.hypot(a.base.cx-g.teams[t].base.cx,a.base.cz-g.teams[t].base.cz)-Math.hypot(b.base.cx-g.teams[t].base.cx,b.base.cz-g.teams[t].base.cz))[0];
function doing(g,b){const e=b.e,k=b.goal?.k;if(!e.alive)return place(g,e);return k==='atk'?'رايح أكسر سرير '+TEAMN(b.goal.t):k==='hunt'?'ألاحق لاعبين '+TEAMN(b.goal.o.team):k==='dia'?'رايح أجمع ألماس وزمرد':k==='guard'?'أحرس السرير':k==='cover'?'أغطي السرير بالبلوكات':k==='come'?'جاي لك':'أجمع فلوس عند الجهاز'}
export function reply(g,b,from,I){const e=b.e,T=g.teams[e.team],P=a=>pick(g,a),n=from.name;
  switch(I.k){
    case'hi':return I.sal?'وعليكم السلام '+n:P([`هلا ${n}!`,`هلا والله ${n}`,`يا هلا ${n}، يلا نفوز`]);
    case'hru':return P(['بخير، جاهز للعب. وأنت؟','تمام الحمد لله، يلا نركز','طيب، بس نبي نفوز بهذي']);
    case'thanks':return P(['العفو','ولو، حنا فريق','حاضرين']);case'praise':return P(['تسلم! كلنا أبطال','كفو عليك أنت','نفوزها إن شاء الله']);case'insult':return P(['خلنا نركز على اللعب أحسن','قل لي وش أسوي وأسويه','معليش، أعوضها لك']);
    case'lol':return P(['ههههه','هههه ركّز لا تطيح']);case'sorry':return P(['عادي، ولا يهمك','حصل خير']);case'ok':return P(['تمام','يلا']);case'bye':return'مع السلامة '+n;case'died':return T.bed?'ولا يهمك، سريرنا موجود وبترجع':'انتبه، سريرنا مكسور';
    case'who':return`أنا ${e.name}، بوت في فريقك. قل لي أهجم أو أدافع وأنفّذ`;
    case'where':return'أنا '+place(g,e);case'doing':return doing(g,b);
    case'have':{const m=money(e);return(m?'معي '+m:'ما معي فلوس الحين')+`، و${SWORDS[e.sword].n} و${ARMOR[e.armor].n}`+(b.blk?` و${b.blk} بلوك`:'')}
    case'status':{const o=g.teams.filter(q=>q.i!==e.team&&!q.out).map(q=>`${q.n} ${q.bed?'سريره سليم':'بلا سرير'} (${g.ents.filter(x=>x.team===q.i&&!x.out).length})`);return(T.bed?'سريرنا سليم. ':'سريرنا مكسور، انتبهوا. ')+'الباقين: '+o.join('، ')}
    case'how':return I.cur==='e'?'الزمرد في الجزيرة الوسطى، وتكسبه إذا هزمت عدو أو كسرت سرير':I.cur==='d'?'الألماس في الجزر الأربع الصغيرة، والجهاز حقنا يطلع منه شوي':'وقّف عند جهاز الفلوس في قاعدتنا وبيجيك حديد وذهب';
    case'plan':{const q=near(g,e.team);if(!T.bed)return'سريرنا مكسور، فخلنا مع بعض ونلعب بحذر';if(!from.sword)return'اشترِ صوف وسيف حجر أول، وبعدها نهجم';if(!from.armor)return'خذ لبس من المتجر، ثم نهجم على '+(q?q.n:'الباقين');return q?`نهجم على ${q.n}${q.bed?' ونكسر سريره':'، سريره مكسور'}. اكتب «اهجموا» وأروح`:'خلنا نجمع ألماس'}
    case'stop':b.order=null;b.role=b.base;b.goal=null;b.th=0;return P(['تمام، وقفت','طيب، راجع لشغلي']);
    case'defend':if(!T.bed)return'سريرنا مكسور خلاص، بس بحمي الفريق';b.order=null;b.role='def';b.goal=null;b.th=0;return P(['تمام، أنا على السرير','أبشر، بحرس السرير']);
    case'mine':b.order=null;b.role='dia';b.goal=null;b.th=0;return b.ready()?P(['أبشر، رايح أجمع ألماس','تمام، بجيب ألماس']):'تمام، أشتري بلوكات وأروح للألماس';
    case'attack':{let t=I.team;if(t===e.team)return'هذا فريقنا!';if(t>=0&&g.teams[t].out)return TEAMN(t)+' طلعوا من المباراة خلاص';if(t<0)t=near(g,e.team)?.i??-1;if(t<0)return'ما بقى أحد نهجم عليه';b.role='atk';g.cool[e.team+'go']=g.t+40;b.order={k:'atk',t};b.goal=null;b.th=0;return b.ready()?`يلا، رايح على ${TEAMN(t)}`:`تمام، أجهّز نفسي وأهجم على ${TEAMN(t)}`}
    case'come':if(!e.alive)return'أنا طايح الحين، أرجع وأجيك';b.order={k:'come',o:from,until:g.t+35};b.goal=null;b.th=0;return P(['جايك!','أبشر، جاي','ثواني وأنا عندك']);
    case'give':{if(!e.alive)return'أنا طايح الحين، ما معي شي';let k=I.cur;if(!k||k==='any')k=['g','s','d'].find(c=>e.inv[c]>=2)||'s';if(k==='wool'&&!e.inv.wool&&e.inv.wood)k='wood';const n=Math.floor(e.inv[k]/2);if(n<1)return'ما عندي '+NM[k]+' كفاية';
      if(from.alive&&Math.hypot(from.x-e.x,from.y-e.y,from.z-e.z)<6)return give(g,b,from,k);b.order={k:'come',o:from,until:g.t+40,give:k};b.goal=null;b.th=0;return`جاي أعطيك ${NM[k]}`}
  }
  return P(['ما فهمت عليك. اكتب مثلًا: اهجم على الأزرق','ما فهمت. تقدر تقول: دافع، تعال، عطني حديد','وضّح أكثر، مثل: اجمع ألماس أو احم السرير'])}
export function give(g,b,to,k){const n=Math.floor(b.e.inv[k]/2);if(n<1)return'ما بقى معي '+NM[k];b.e.inv[k]-=n;to.inv[k]+=n;g.emit('coin',{e:to,k:'sgde'.includes(k)?k:'s',n});return`تفضل، عطيتك ${n} ${NM[k]}`}
// من يرد؟ اللي انذكر اسمه، أو كلهم إذا قلت «كلكم»، وإلا الأنسب
export function answer(g,from,text){const I=intent(text),t=norm(text),bots=g.ents.filter(e=>e.team===from.team&&e.brain&&!e.out);if(!bots.length)return;
  const named=bots.filter(e=>t.includes(norm(e.name))||t.includes(' يا'+norm(e.name).trim()+' ')),humans=g.ents.some(e=>e.team===from.team&&e.pid!=null&&e!==from&&!e.out);
  if(I.k==='?'&&humans&&!named.length)return;if(['lol','ok'].includes(I.k)&&!named.length&&g.r()<.5)return;
  let who=named;if(!who.length){const d=e=>Math.hypot(e.x-from.x,e.z-from.z),A=bots.filter(e=>e.alive),L=A.length?A:bots;
    if(I.all||(I.k==='attack'&&/وا | نهجم | هجوم | نكسر /.test(t)))who=I.k==='attack'?L.filter(e=>e.brain.role!=='def'||I.all):L;
    else if(I.k==='defend')who=[L.find(e=>e.brain.role!=='def')||L[0]];else if(I.k==='attack')who=[L.find(e=>e.brain.role==='atk')||L[0]];else if(I.k==='mine')who=[L.find(e=>e.brain.role==='dia')||L[0]];
    else if(I.k==='give'){const k=I.cur&&I.cur!=='any'?I.cur:'s';who=[[...L].sort((a,b)=>b.inv[k]-a.inv[k])[0]]}else if(I.k==='stop')who=L;else who=[[...L].sort((a,b)=>d(a)-d(b))[0]];if(!who.length)who=[L[0]]}
  who.forEach((e,i)=>g.later.push({t:g.t+.7+g.r()*.7+i*.8,f:()=>{if(e.brain&&!g.over){const x=reply(g,e.brain,from,I);if(i<3)g.chat(e,x,true)}}}))}
