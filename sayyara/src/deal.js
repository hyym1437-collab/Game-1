// المفاصلة: البايع معك، والزبون معك. كل واحد له طبع وحد أدنى وصبر
import{vary,pick as pickR,nf,cl}from'./util.js';import{MODELS,PARTS,partName}from'./data.js';import{value,partLoss,bad,title,clean,bodyLoss,loose,IDS}from'./cars.js';import{TYP}from'./carobj.js';
const pick=(a,r)=>r?pickR(a,r):vary(a);
import{norm,money,parts,has,YES,NO,HI,TH,HOW,BAD,BYE,LOL,LOVE}from'./nlu.js';
const r1=v=>Math.round(v/100)*100;
const BODY=/صدم|مصدوم|طعج|حادث|حوادث|مرشوش|مصبوغ|صدا|صدى|دهان|رش|بودي|خدوش|هيكل|بويه|سمكر/;
const WHY=['بشتري أكبر منها، العيال كبروا.','مسافر وأبي أخلص منها قبل السفر.','عندي سيارتين وما أحتاج إلا وحدة.','صار دوامي قريب من البيت وما عاد أحتاجها.','أبي أجدد، هذي معي من زمان.','كانت لأخوي وتركها عندي.'];
export function newSeller(c,ask,r){const tr=pick(['صادق','عنيد','مستعجل','كتوم','صادق','مرح'],r),k={صادق:.92,عنيد:.965,مستعجل:.86,كتوم:.91,مرح:.9}[tr];return{ask,cur:ask,min:r1(ask*(k+r()*.025)),m0:0,pat:tr==='عنيد'?4:6,tr,why:WHY[r()*WHY.length|0],used:{},off:0}}
// رد البايع. ad: الإعلان. يرجع {t, deal}
export function seller(ad,text){const n=ad.s,c=ad.c,s=norm(text),P=money(text),ps=parts(text);n.m0||=n.min;if(n.mad>0)return{t:pick(['قلت لك ما نتفق. جرّب وقت ثاني.','خلنا نوقف اليوم، تعبت من الكلام.'])};
  if(BAD.test(s)){n.pat-=2;if(n.pat<=0)return mad(n);return{t:'احترم نفسك وخلنا نتكلم زين.'}}
  const floor=()=>n.min=Math.max(r1(n.m0*.78),n.min);
  // يذكر عيب
  const about=ps.length||BODY.test(s),ask=/\?|؟/.test(text)||/^(كيف|هل|وش|ايش|شلون|فيها|فيه|هي|متي|كم|ليش)/.test(s);
  const claim=/خرب|تعبان|تلف|يبي|تبي له|تحتاج|يحتاج|شفت|لقيت|مو زين|مب زين|ضعيف|خالص|ممسوح|مكسور|واضح|لازم|مشقق|قديم|يهرب|تهرب/.test(s)||!ask&&s.split(' ').length>=3;
  if(/غيرت|متي اخر|اخر مره/.test(s)&&/زيت/.test(s))return{t:bad(c,'oil')?'والله ما أذكر، له فترة طويلة.':'قبل شهر تقريبًا، والمصفاة معه.'};
  if(about&&!P){if(!claim)return{t:answer(ad,ps,s)};
    let cut=0,ok=[],no=[],un=[];for(const t of ps){const ids=IDS.filter(i=>TYP(i)===t&&bad(c,i));if(!ids.length)ps.eng||no.push(PARTS[t].d);else if(n.used[t])ok.push(0);else if(!ids.some(i=>c.f[i]))un.push(PARTS[t].d);else{n.used[t]=1;cut+=ids.reduce((a,i)=>a+partLoss(c,i),0);ok.push(PARTS[t].d)}}
    if(ps.eng&&!ok.length&&!un.length)no.push('المكينة');
    if(BODY.test(s)&&!n.used.body){const b=bodyLoss(c.bs)-Math.min(.05,c.bs.dirt*.07);if(b>.02){n.used.body=1;cut+=clean(c)*b*.35;ok.push('البودي')}else no.push('البودي')}
    if(cut){const d=r1(Math.min(cut*.5,n.cur*.09))||100;n.cur=Math.max(r1(n.m0*.78),n.cur-d);n.min-=d;floor();n.cur=Math.max(n.cur,n.min);return{t:pick([`معك حق في ${ok.filter(Boolean).join(' و')}. أنزّل لك وتصير بـ ${nf(n.cur)}.`,`إيه، فيه شغل على ${ok.filter(Boolean).join(' و')}. خذها بـ ${nf(n.cur)} وصلّحها على كيفك.`,`ما أنكر، كلامك صحيح عن ${ok.filter(Boolean).join(' و')}. آخذ ${nf(n.cur)}.`])}}
    if(un.length)return{t:`وش عرّفك إن العطل من ${un[0]}؟ افحصها قدامي وورّني.`};if(no.length){n.pat--;return n.pat<=0?mad(n):{t:`${no[0]} ما فيها شي. شيّك بنفسك.`}}return{t:'هذي حسبناها ونزّلت لك عشانها.'}}
  if(P)return offer(n,P,ad);
  if(n.off&&/^(تم|موافق|اتفقنا|خلاص|اوكي|اوك|تمام|ماشي|يلا|ابشر|شريت|اخذها|باخذها)/.test(s)||/اشتريها|شريتها|باخذها|بشتريها|اخذها بسعر/.test(s))return{t:pick([`تم، هي لك بـ ${nf(n.cur)}. ادفع والمفتاح في يدك.`,`مبروك عليك. ${nf(n.cur)} وتصير باسمك.`]),deal:n.cur};
  if(BYE.test(s))return{t:pick(['مع السلامة. إذا رجعت لها أنا موجود.','الله معك. السيارة هنا إذا غيّرت رأيك.'])};
  if(/بفكر|افكر|اشوف غيرها|ارجع لك|خلني اشوف/.test(s))return{t:pick(['خذ راحتك، بس ما أضمن لك تبقى.','فكّر على مهلك. أنا هنا.'])};
  if(/اخر كلام|نهائي|حدك/.test(s)){n.cur=Math.max(n.min,r1(n.cur-(n.cur-n.min)*(n.last?.15:.35)));n.last=1;return{t:pick([`آخر كلام ${nf(n.cur)}، وما أنزل بعدها كثير.`,`النهائي عندي ${nf(n.cur)}.`])}}
  if(/نزل|تنزيل|خفض|غالي|حرام|مبالغ|راعني|راعيني|خصم|كثير|ارخص/.test(s)){n.pat-=.5;if(!n.r1){n.r1=1;n.cur=Math.max(n.min,r1(n.cur-(n.cur-n.min)*.3));return{t:`عشانك تصير بـ ${nf(n.cur)}. قل لي أنت كم بتدفع؟`}}return{t:pick(['اعطني رقم وأقول لك.','قل كم في بالك بالضبط.'])}}
  if(/اخر سعر|كم سعر|بكم|كم تبي|كم اخر|السعر|حدها|حدك/.test(s)){if(/اخر|حد/.test(s)&&!n.last){n.last=1;n.cur=Math.max(n.min,r1(n.cur-(n.cur-n.min)*.35))}return{t:pick([`آخرها ${nf(n.cur)}.`,`أبي فيها ${nf(n.cur)}، وشوفها قبل تتكلم.`,`${nf(n.cur)}، وأنت وعرضك.`])}}
  if(/ليش|سبب|لماذا/.test(s))return{t:n.why};
  if(/ممشي|ماشي|كيلو|عداد/.test(s))return{t:`ماشية ${nf(c.km)} كيلو، والعداد قدامك.`};
  if(/موديل|سنه|كم سنه/.test(s))return{t:`موديل ${c.yr}.`};
  if(/عيوب|عيب|مشاكل|مشكل|تشتكي|خراب|عطل|سليم|نظيف|شرط/.test(s))return{t:answer(ad,[],s)};
  if(/اجرب|جرب|اسوق|لفه|مشوار/.test(s))return{t:'المفتاح فيها، خذ لك لفة ولا تبعد.',act:'try'};
  if(/افحص|فحص|اشيك|اشوف|كبوت|تفحص/.test(s))return{t:'خذ راحتك، افتح الكبوت وشف كل شي.',act:'look'};
  if(/تقسيط|دين|بعدين ادفع|اخر الشهر/.test(s))return{t:'لا والله، كاش أو تحويل.'};if(/بدل|تبادل/.test(s))return{t:'ما أبدّل، أبي أبيع.'};if(/استماره|اوراق|ملكيه|باسمك/.test(s))return{t:'الاستمارة باسمي وننقلها على طول.'};
  if(/صاحب|ملاك|مالك|استخدام/.test(s))return{t:c.yr>2016?'أنا المالك الثاني.':'أنا المالك الثالث، واللي قبلي كان محافظ عليها.'};
  if(/لتر|بنزين|تصرف|مصروف/.test(s))return{t:bad(c,'plugs')||bad(c,'airf')?'تصرف شوي زيادة هالفترة، ما أدري ليش.':'مصروفها عادي مثل باقي السيارات.'};
  if(/تحويل|كاش|شبكه|ادفع/.test(s))return{t:'كاش أو تحويل، اللي يريحك.'};if(/توصل|تجيبها|توصيل/.test(s))return{t:'لا، تستلمها من هنا. خلّ أحد من عمالك يجيبها.'};
  if(/اسمك|وش اسم|من انت/.test(s))return{t:`أنا ${ad.nm||'صاحب السيارة'}. وأنت حياك الله.`};if(/من وين انت|وين ساكن/.test(s))return{t:'من أهل المدينة، وبيتي قريب من هنا.'};if(/رقمك|جوالك|واتس/.test(s))return{t:'أنا قدامك، نخلصها هنا أسهل.'};
  if(/ضمان/.test(s))return{t:'مستعملة وما عليها ضمان. افحصها قبل تشتري.'};if(/جديده|مخزن/.test(s))return{t:`لا، مستعملة. موديل ${c.yr} وماشية ${nf(c.km)} كيلو.`};
  if(LOL.test(s))return{t:'الله يسعدك. نرجع للسيارة، وش قلت؟'};if(LOVE.test(s))return{t:'الله يسلمك. نتفق على السعر؟'};if(/مستعجل|بسرعه/.test(s))return{t:'وأنا بعد. عطني رقمك الأخير ونخلص.'};
  if(/^(كم|بكم)$/.test(s))return{t:`${nf(n.cur)} ريال.`};if(/^ليش/.test(s))return{t:n.why};
  if(/وين|موقع|مكان/.test(s))return{t:'السيارة قدامك هنا.'};if(HOW.test(s))return{t:'الحمد لله بخير، وأنت؟ شف السيارة وخذ راحتك.'};if(HI.test(s))return{t:pick(['وعليكم السلام، حياك الله. هذي السيارة قدامك.','هلا والله. تفضل شفها.'])};if(TH.test(s))return{t:'العفو، على راحتك.'};if(NO.test(s))return{t:'براحتك. إذا غيّرت رأيك أنا هنا.'};if(YES.test(s))return{t:`يعني نتفق على ${nf(n.cur)}؟ قل «تم» وهي لك.`,_:n.off=1};
  return{t:pick([`ما وصلتني. تبي تفحصها، تجربها، ولا نتكلم في السعر؟`,`السيارة قدامك وسعرها ${nf(n.cur)}. وش تبي تعرف عنها؟`,'قلها لي بكلام ثاني، ما فهمت قصدك.'])}}
const mad=n=>{n.mad=360;return{t:'خلاص، ما بيننا نصيب اليوم.',end:1}};
function answer(ad,ps,s){const n=ad.s,c=ad.c,NM=ps.eng?'المكينة':ps.length?PARTS[ps[0]].d:'';if(/مرشوش|مصبوغ|رش/.test(s))return'الرش اللي عليها هو اللي تشوفه، ما أخفيت شي.';if(BODY.test(s)&&!ps.length){const b=c.w0.dent>.35||c.w0.rust>.35;if(!b)return'البودي زين، شفه بعينك.';return n.tr==='كتوم'?'فيها أشياء بسيطة، شوف بنفسك.':'فيها ضربات وصدا من الزمن، ما أكذب عليك.'}
  const ids=IDS.filter(i=>bad(c,i)&&(!ps.length||ps.includes(TYP(i)))),ts=[...new Set(ids.map(TYP))];if(!ts.length)return ps.length?vary([`${NM}؟ ما اشتكيت أبد.`,`${NM}؟ أموره طيبة، وتأكد بنفسك.`,`${NM}؟ ما مرت علي مشكلة منه.`]):'ما فيها شي أعرفه، والفحص لك.';
  if(n.tr==='صادق'||n.tr==='مرح'){for(const i of ids.slice(0,ps.length?9:2))c.f[i]=1;return`بصراحة، عندها مشكلة في ${ts.slice(0,ps.length?9:2).map(t=>PARTS[t].d).join(' و')}.${!ps.length&&ts.length>2?' والباقي افحصه أنت.':''}`}
  if(n.tr==='كتوم')return ps.length?`${NM}؟ ما لاحظت شي.`:'السيارة تمشي وتوديك وتجيبك.';return vary(['سيارة مستعملة، أكيد فيها شي. افحصها زين.','ما أقول لك كاملة. شفها بعينك وعلى كيفك.'])}
export function offer(n,P,ad){n.off=1;if(P>=n.cur)return{t:pick([`تم بـ ${nf(n.cur)}. مبروك عليك.`,`اتفقنا، ${nf(n.cur)}. الله يبارك لك فيها.`]),deal:n.cur};
  if(P>=n.min){if(P>=n.min+(n.cur-n.min)*.3||n.pat<3||n.tr==='مستعجل')return{t:pick([`يلا، عشانك تم بـ ${nf(P)}.`,`تم بـ ${nf(P)}، والله إنها رخيصة.`]),deal:P};n.pat--;n.cur=Math.max(n.min,r1((n.cur+P)/2+50));return{t:pick([`قرّبت. خلها ${nf(n.cur)} ونتفق.`,`نقسم الفرق، ${nf(n.cur)}.`])}}
  const k=P/n.min;n.pat-=k<.7?2:1;if(n.pat<=0)return mad(n);if(k<.7)return{t:pick(['هذا سعر تشليح مو سعر سيارة.','لا يا رجل، بهالسعر أخليها عندي.'])};n.cur=Math.max(n.min,r1(n.cur-(n.cur-n.min)*.4));return{t:pick([`${nf(P)} قليل. آخذ ${nf(n.cur)}.`,`ما توصل لي بـ ${nf(P)}. ${nf(n.cur)} وحلال عليك.`,`زيد شوي. ${nf(n.cur)} زين لي ولك.`])}}
// ───── الزبون اللي يبي يشتري منك
const BT=['عائلي','طالب','تاجر','مدقق','مستعجل'];
export function newBuyer(c,ask,rep,p){const tr=pick(BT),sk=tr==='مدقق'||tr==='تاجر',v=value(c),V=clean(c),b=bodyLoss(c.bs),seen=V*(1-b);const guess=sk?v*1.02:Math.min(seen,v*1.16);const max=Math.min(ask,r1(guess*({عائلي:1.06,طالب:.98,تاجر:.9,مدقق:1.0,مستعجل:1.1}[tr]+(Math.random()-.5)*.08)*(.96+rep*.016)));return{p,tr,max,cur:r1(Math.min(max,ask)*(.84+Math.random()*.08)),pat:tr==='مستعجل'?3:5,ask,st:'chat',told:{}}}
export const opener=(b,c)=>{const T=title(c);return pick([`السلام عليكم، ${T} موجودة؟`,`مرحبا، شفت إعلانك عن ${T}. كم آخر سعر؟`,`السلام عليكم، ${T} لونها حلو. تبيعها بـ ${nf(b.cur)}؟`])};
export function buyer(b,c,text){const s=norm(text),P=money(text);if(BAD.test(s)){b.st='gone';return{t:'الله يهديك. ما عاد أبيها.'}}
  if(P)return bprice(b,P,s);
  if(/^(تم|موافق|اتفقنا|خلاص|اوكي|اوك|تمام|ماشي|ابشر|حلال)/.test(s)&&b.offd){b.st='deal';b.price=b.cur;return{t:pick(['تمام، جايك للكراج الحين.','حلو. أنا في الطريق لك.']),come:1}}
  if(/اخر سعر|كم تدفع|عرضك|كم تبي تدفع|سومتك|كم سومتك|كم عندك|ارفع|زيد|قليل/.test(s)){if(/ارفع|زيد|قليل/.test(s)&&b.offd){b.pat--;if(b.pat<=0){b.st='gone';return{t:'هذا اللي عندي، الله يوفقك.'}}b.cur=Math.min(b.max,r1(b.cur+(b.max-b.cur)*.45))}b.offd=1;return{t:pick([`أدفع ${nf(b.cur)} كاش.`,`عندي ${nf(b.cur)}، وآخذها اليوم.`])}}
  if(/فيها|تحتاج|عيب|يبي له|تعبان|مشعور|صدم|خربان|للامانه|صراحه/.test(s)&&!/ما فيها|سليم|نظيف/.test(s)){const ids=IDS.filter(i=>bad(c,i)),ps=parts(text);const hit=ids.filter(i=>ps.includes(TYP(i)));for(const i of hit)b.told[i]=1;if(hit.length||!ids.length){b.max=Math.max(r1(b.max*.9),b.max-r1(hit.reduce((a,i)=>a+partLoss(c,i),0)*.35));b.cur=Math.min(b.cur,b.max);b.honest=1;return{t:'كفو على الصراحة. كذا أثق فيك أكثر.'}}b.told.all=1;return{t:'زين إنك قلت. بشيّك عليها لما أجي.'}}
  if(/سليم|نظيف|ما فيها|ممتاز|وكاله|فحص/.test(s)){b.claim=1;return{t:pick(['زين. بشوفها وأتأكد بنفسي.','حلو، هذا اللي أدوّره.'])}}
  if(/موجود|ايه|نعم|ايوه|متوفر|عندي/.test(s)||HI.test(s)){b.offd=1;return{t:pick([`زين. تمشي معك بـ ${nf(b.cur)}؟`,`حلو. وش رايك بـ ${nf(b.cur)}؟`])}}
  if(/تعال|شوفها|حياك|الموقع|الكراج|وينك|مر علي/.test(s)){b.offd=1;return{t:`أبي نتفق على السعر أول. ${nf(b.cur)} يناسبك؟`}}if(/ممشي|كيلو/.test(s))return{t:'زين، الممشى مناسب.'};if(NO.test(s)){if(!b.offd)return{t:'طيب، كم تبي فيها؟'};b.pat--;if(b.pat<=0){b.st='gone';return{t:'الله يوفقك، بشوف غيرها.'}}b.cur=Math.min(b.max,r1(b.cur+(b.max-b.cur)*.4));return{t:`طيب ${nf(b.cur)}؟`}}
  if(BYE.test(s)){b.st='gone';return{t:'مع السلامة، الله يرزقك.'}}if(/لون/.test(s))return{t:'اللون شفته في الإعلان ويناسبني.'};if(/جاي|تجي|متي/.test(s))return{t:b.offd?`إذا اتفقنا على ${nf(b.cur)} أجيك الحين.`:'أول نتفق على السعر وأجيك على طول.'};if(/لحظه|انتظر|دقيقه|شوي/.test(s))return{t:'خذ راحتك، أنتظر ردك.'};if(/كاش|تحويل/.test(s))return{t:'أدفع لك أول ما أستلمها.'};if(/ليش|غالي|رخيص/.test(s))return{t:`شفت مثلها في السوق بهالسعر. ${nf(b.cur)} عادل لي ولك.`};if(LOL.test(s)||LOVE.test(s))return{t:'الله يسعدك. وش قلت في السعر؟'};
  if(TH.test(s)||HOW.test(s))return{t:'بخير الله يسلمك. كم آخرها عندك؟'};if(/صور|صوره/.test(s))return{t:'الصور واضحة في الإعلان. بشوفها على الطبيعة.'};b.offd=1;return{t:pick([`عرضي ${nf(b.cur)}. يناسبك ولا عندك رقم ثاني؟`,'ما وصلتني. كم السعر اللي تبيه بالضبط؟','أنا مهتم فيها. عطني رقم ونتفاهم.'])}}
function bprice(b,P,s){b.offd=1;if(P<=b.cur){b.cur=P;b.st='deal';b.price=P;return{t:pick([`تم بـ ${nf(P)}. جايك الحين.`,`اتفقنا بـ ${nf(P)}. أنا في الطريق.`]),come:1}}if(P<=b.max){if(P<=b.cur+(b.max-b.cur)*.6||b.pat<=2||b.tr==='مستعجل'){b.st='deal';b.price=P;return{t:`طيب، ${nf(P)} تم. جايك للكراج.`,come:1}}b.pat--;b.cur=r1((b.cur+P)/2);return{t:pick([`نقسمها بيننا، ${nf(b.cur)}؟`,`خلها ${nf(b.cur)} وأجيك الحين.`])}}
  b.pat-=P>b.max*1.3?2:1;if(b.pat<=0){b.st='gone';return{t:'غالية علي. الله يرزقك.'}}b.cur=Math.min(b.max,r1(b.cur+(b.max-b.cur)*.45));return{t:pick([`${nf(P)} كثير عليها. أدفع ${nf(b.cur)}.`,`السوق ما يقول كذا. آخرها عندي ${nf(b.cur)}.`])}}
// لما يوصل ويفحص السيارة بنفسه
export function inspect(b,c){const f=IDS.filter(i=>(bad(c,i)||loose(c,i))&&!b.told[i]),easy=f.filter(i=>/tire|light|wind|batt|belt/.test(i)),see=b.tr==='مدقق'||b.tr==='تاجر'?f:[...easy,...f.filter(i=>!easy.includes(i)&&Math.random()<.35)];const start=!((c.p.batt??1)>=.22)||IDS.some(i=>(c.p[i]??1)<0);if(start)return{ok:0,t:'السيارة ما تشتغل أو ناقصها قطع! ما أقدر آخذها كذا.',rep:-1};const loss=see.reduce((a,i)=>a+partLoss(c,i),0);if(loss<b.price*.02||b.price<=value(c)*1.0)return{ok:1,p:b.price,t:pick(['ما شاء الله مرتبة. تفضل المبلغ.','مثل ما قلت لي بالضبط. تم.']),rep:b.honest||!f.length?.18:.05};const p=Math.max(r1(b.price*.7),r1(b.price-loss*.6));b.price=p;return{ok:2,p,t:`لحظة، فيه مشكلة ما قلت لي عنها: ${[...new Set(see.slice(0,3).map(partName))].join(' و')}. آخذها بـ ${nf(p)} بس.`,rep:b.claim?-.6:-.2}}
