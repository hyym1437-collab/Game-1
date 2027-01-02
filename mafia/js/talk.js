// What the helpers answer when somebody talks to them. Plain word matching: it also understands orders
import {dist2} from './util.js';
import {shops,shopAt,hideAt} from './city.js';
const pick=a=>a[Math.floor(Math.random()*a.length)];
const norm=x=>String(x).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[^\u0621-\u064Aa-zA-Z0-9؟? ]/g,' ').replace(/\s+/g,' ').trim().toLowerCase();
const NM=[['سالم'],['ماجد'],['نواف'],['فهد'],['راكان'],['تركي']],RO={s:['سارق','حرامي'],w:['مراقب','حارس'],h:['هكر','هاكر'],j:['جاسوس']},RT={s:'سارق',w:'مراقب',h:'هكر',j:'جاسوس'};
const DG=x=>String(x).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)),NW=[['واحد',1],['اثنين',2],['ثنين',2],['ثلاث',3],['اربع',4],['خمس',5],['ست',6]];
const num=c=>{const m=c.match(/\d+/);if(m)return+m[0];for(const[w,n]of NW)if(new RegExp('(^| |و)'+w).test(c))return n;return null};
// «4 من الباب الخلفي والباقي من قدام»: who goes where
function sides(x,T){const B=x.search(/خلفي|الخلف|من ورا/),F=x.search(/قدام|امام|رئيسي|الواجهه/);if(B<0&&F<0)return null;const cut=(a,b)=>x.slice(b>=0&&b<a?b:0,a),part=(a,b)=>{if(a<0)return null;const c=cut(a,b).replace(/(خلفي|الخلف|ورا|قدام\S*|امام\S*|رئيسي|الواجهه)/g,' '),N=T.filter(t=>NM[t.i].some(n=>c.includes(n)));return N.length?{N}:/باق|الكل|كلكم|كلنا|كلهم/.test(c)?{rest:1}:{n:num(c)}};let b=part(B,F),f=part(F,B);let L=[...T].sort((p,q)=>(p.role==='s')-(q.role==='s')),back=[],front=[];const take=(o,to)=>{if(!o)return;const S=o.N||(o.n!=null?L.slice(0,Math.max(0,o.n)):[]);for(const t of S){to.push(t);L=L.filter(q=>q!==t)}};for(const[o,to]of[[b,back],[f,front]])if(o?.N)take(o,to);for(const[o,to]of[[b,back],[f,front]])if(o&&!o.N)take(o,to);
 if(L.length)(b?.rest||!f&&b&&b.n==null&&!b.N?back:front).push(...L);return{back,front,want:b?.n}}
export function answer(H,pl,text){const G=H.G,x=norm(DG(text)),W=G.wanted,T=H.team.filter(t=>t.in||t.p.st!==4);if(!H.team.length)return[];if(!T.length)return[[H.team[0],'كلنا طايحين… عالجنا!']];
 const has=(...w)=>w.some(q=>x.includes(q)),L=T.filter(t=>NM[t.i].some(n=>x.includes(n))),a=L[0]||pick(T),of=r=>L.find(t=>t.role===r)||T.find(t=>t.role===r),two=(p,q)=>{const b=T.find(t=>t!==a);return b&&!L.length?[[a,p],[b,q]]:[[a,p]]};
 const boss=String(pl.name||'').slice(0,14)||'زعيم';
 // change a job: «فهد صر هكر»
 for(const r of'swhj')if(RO[r].some(w=>x.includes(w))&&has('صر','صير','خلك','كن ','ابيك','غير')){const l=[...H.roles],i=H.team.indexOf(a);l[i]=r;H.set(l.join(''));return[[a,`تم، من الحين أنا ${RT[r]}`]]}
 // ---- the bank plan ----
 if(H.plan&&!H.plan.go&&has('هجوم','اهجم','ادخلوا','ابدوا','ابدا','نفذوا','الحين','ندخل','يلا')&&!/خلفي|قدام|امام/.test(x)){H.attack();return two('داخلين! محد يتحرك!','تغطية!')}
 if(H.plan&&has('الغ','كنسل','بطلنا','خلاص')){H.endPlan();return two('لغينا الخطة، راجعين لك','تمام')}
 if(has('مدني','يحسب','احسب','عد الحراس','يعد ','كم حارس','استكشف','استطلع','اماكنهم')){if(pl.car)return[[a,'انزل من السيارة أول وقرّب من البنك']];const s=H.bankBy(pl);if(!s)return[[a,'ما فيه بنك قريب. ودّنا عند بنك وقل لي مرة ثانية']];if(shopAt(pl.x,pl.z)===s&&(pl.w||pl.m))return[[a,'صرنا داخل! فات وقت العد']];const t=L.find(t=>!t.in)||T.find(t=>t.role==='j'&&!t.in)||T.find(t=>t.role==='w'&&!t.in)||T.find(t=>!t.in);if(!t)return[[a,'خلنا ننزل من السيارة أول']];H.scout(t,s);return[[t,`تمام، ألبس لبس عادي وأدخل ${s.name} كأني زبون. انتظرني برا`]]}
 {const P=sides(x,T.filter(t=>!t.in));if(P&&(P.back.length||P.front.length)){const s=H.bankBy(pl);if(!s)return[[a,'أي بنك؟ قرّبنا منه أول وقل الخطة']];H.setPlan(s,P.back,P.front);const nm=l=>l.map(t=>t.name).join(' و'),r=[];if(P.back.length)r.push([P.back[0],`${nm(P.back)} من الباب الخلفي`]);if(P.front.length)r.push([P.front[0],`${nm(P.front)} من قدام معك`]);if(P.want>P.back.length)r.push([r[0][0],`حنا ${P.back.length+P.front.length} بس، زيد الربوتات من زر الفريق لو تبي أكثر`]);return r}}
 if(has('عالج','اسعف','انقذ','طحت','ساعد'))return[[a,pl.hp<=0?'جايك! اثبت مكانك':'صحتك تمام، بس أنا جاهز لو طحت']];
 if(has('سيارتكم','بسيارتكم','لحالكم')){H.order('ride',0,pl);return two('أوكي، نجي بسيارتنا وراك','لا تسرع علينا!')}
 if(has('اركب','سيارتي','معي بالسياره')){H.order('ride',1,pl);return two('تمام، نركب معك','أنا قدام!')}
 if(has('انتظر','استن','وقف','خلكم','خليكم','اثبت','مكانكم')){H.order('wait',0,pl);return two('واقفين هنا، نادنا متى ما تبي','ما نتحرك')}
 if(has('ارجعوا','ارجع البيت','المخبا','للبيت','روحوا')){H.order('home',0,pl);return two('راجعين المخبأ','نجهّز لك القهوة هناك')}
 if(has('تعال','الحق','معي','يلا','يالله','امش','ورا','نمشي','تحرك')){H.order('follow',0,pl);return two(pick(['جايين معك','وراك يا '+boss,'يلا بنا']),pick(['جاهز','سلاحي معبّى']))}
 if(has('وينكم','وينك','وين انت','مكانكم')){const d=Math.round(dist2(a.p.x,a.p.z,pl.x,pl.z));return[[a,a.in?`بالسيارة، أبعد عنك ${d} متر`:d<8?'جنبك! طالع وراك':`أبعد عنك ${d} متر`]]}
 if(has('انذار','كامير','اخترق','هكر','هاكر','لابتوب')){const h=of('h');if(!h)return[[a,'ما معنا هكر. غيّر دور واحد منا من زر الفريق']];H.hcd=Math.min(H.hcd,.5);return[[h,pick(['شغّال عليها الحين','أصابعي على الكيبورد','عطني ثانيتين'])]]}
 if(has('فجر','صاروخ','قاذف','دمر')){const w=of('w');return[[w||a,!w?'ما معنا مراقب، والقاذف مع المراقب بس':w.rk<=0?'خلصت صواريخي':W.s>=2?`أول دورية تقرّب بفجّرها، معي ${w.rk}`:`ما فيه دوريات الحين، معي ${w.rk} صواريخ`]]}
 if(has('شرطه','دوري','عسكر','نجوم','يدور'))return[[a,W.s===0?'الوضع هادي، محد يدورنا':W.s===1?'فيه ناس شافونا، نبعد أحسن':W.s===2?'جايين للموقع بس ما يعرفوننا':W.s===3?'عرفونا! غيّر ملابسك ولوحتك ونختفي':'عرفوا بيتنا! لازم مخبأ جديد']];
 if(has('بنك','خزنه'))return two(W.s>1?'الحين؟ الشرطة تدورنا! نهدى أول':'البنك فيه 8 حراس. خل واحد منا يدخل بلبس مدني ويحسبهم أول',pick(['بنك مرة وحدة؟ أعجبتني','أحب ريحة الكاش']));
 if(has('نسرق','اسرق','محل','مجوهرات','عمليه','مهمه')){let b=null,bd=1e9;for(const s of shops){if(!s.loot.some(i=>!(G.looted[i]>G.now()))||s.type==='bank')continue;const d=dist2(s.door.x,s.door.z,pl.x,pl.z);if(d<bd){bd=d;b=s}}return[[a,shopAt(pl.x,pl.z)?'طلّع سلاحك وحنا نجمع':b?`أقرب محل ${b.name}، على ${Math.round(bd)} متر. ادخل وحنا معك`:'كل اللي حولنا فاضي']]}
 if(has('فلوس','كم معنا','كم جمع','الشنطه'))return[[a,pl===G.me?(G.save.carry?`بالشنطة ${G.save.carry.toLocaleString('en')}، نودّيها المخبأ؟`:'الشنطة فاضية، يبي لها شغل'):'شف شنطتك يا '+boss]];
 if(has('السلام','سلام'))return two('وعليكم السلام يا '+boss,'هلا والله');
 if(has('هلا','مرحبا','هاي','اهلا','hi','hello'))return two('هلا يا '+boss,pick(['هلا هلا','حيّ الله الزعيم']));
 if(has('كيف','شلون','اخبار','شخبار'))return[[a,W.s>=3?'والله الشرطة ورانا وتسأل عن الحال!':pick(['تمام، وأنت؟','بخير دامك معنا','متحمس، متى الشغل؟','يدي تحكّني، يعني فيه فلوس جاية','أحسن من الشرطة أكيد'])]];
 if(has('شكر','كفو','بطل','ممتاز','حلو','احسنت','مشكور','وحش'))return two(pick(['الله يسلمك','تلميذك يا '+boss,'هذا واجبنا']),'لا تنسى نصيبي بس');
 if(has('جاسوس','تجسس','سجن','مسكونا','حبس')){const j=of('j');return[[j||a,j?pick(['لو مسكوكم كلكم أنا أطلعكم، ومحد يدري من فتح الباب','أنا الظل اللي وراهم. لا تخاف من السجن','محد يعرف شكلي، وهذا شغلي']):'ما معنا جاسوس. غيّر دور واحد منا لجاسوس، يطلعنا لو انسجنا']]}
 if(has('مروحيه','هليكوبتر','طياره'))return two('إذا سمعتها ادخل محل أو تحت سقف، ما تشوفك','المراقب يقدر يسقطها بالقاذف');
 if(has('عصاب','ذياب','عقارب','نمور','صقور','كواسر','قراصن'))return two(pick(['ما أثق فيهم، اللي يبتسم لك اليوم يبيعك بكرة','خلنا ننتبه، حتى الحليف ممكن يخون']),pick(['حنا المافيا، هم اللي يخافون','لو قالوا نتمشى… خل يدك على سلاحك']));
 if(has('جوع','اكل','شاورما','برجر','قهوه'))return two(pick(['شاورما على حسابك يا '+boss,'بعد العملية العشا عليّ']),'أنا أبي دبل جبن');
 if(has('تعبان','نوم','نعسان'))return[[a,pick(['نرتاح في المخبأ شوي ونرجع','اشرب قهوة، الليل طويل'])]];
 if(has('طلعوا كل','جوالات','ساعات','فتش'))return[[of('s')||a,'قل لهم «طلعوا كل شي» داخل المحل وأنا أمرّ عليهم واحد واحد']];
 if(has('خطه','كيف نسرق','وش نسوي','نخطط'))return two('قل «واحد يلبس مدني ويحسب الحراس»، وأرجع لك بعددهم وأماكنهم','وبعدها وزّعنا: «4 من الباب الخلفي والباقي من قدام»، وقل «هجوم»');
 if(has('نكته','طفش','ملل','ضحك'))return[[a,pick(['مرة سرقت محل ساعات… وطلعت متأخر','مرة مراقب نام، صحّاه الشرطي وقال له وين أصحابك؟','ليش الحرامي ما يلعب شطرنج؟ لأن الملك ما ينشال بالشنطة'])]];
 if(has('مين انت','من انت','اسمك','وش دورك','وش شغلك','ادوار'))return L.length?[[a,`أنا ${a.name}، ${RT[a.role]}`]]:T.slice(0,3).map(t=>[t,`${t.name}، ${RT[t.role]}`]);
 if(has('خايف','خوف','نموت'))return[[a,'لا تخاف، حنا وراك']];if(has('احبك','نحبك'))return[[a,'وحنا بعد يا '+boss]];if(has('اسكت','غبي','حمار','فاشل','زفت'))return[[a,pick(['حاضر، نتعدّل','خلاص لا تزعل علينا'])]];if(has('باي','مع السلامه','تصبح'))return[[a,'في أمان الله، نلقاك في المخبأ']];
 if(/^(اي|ايه|ايوه|نعم|تمام|اوكي|اوك|طيب|زين)\b|^(اي|ايه|ايوه|نعم|تمام|اوكي|اوك|طيب|زين)$/.test(x))return[[a,pick(['تمام','على خير','يلا أجل'])]];if(/^(لا|لأ|مو)( |$)/.test(x))return[[a,'على راحتك']];
 if(L.length&&x.split(' ').length<3)return[[a,'سمّ يا '+boss]];
 const S=shopAt(pl.x,pl.z);return[[a,S&&(pl.w||pl.m)?'مو وقت سوالف، عبّ الشنطة!':W.s>=3?'خلنا نضيّع الشرطة أول وبعدين نسولف':x.includes('؟')||x.includes('?')||has('ليش','متى','وش','ايش','كم')?pick(['والله ما أدري، أنت الزعيم','سؤال صعب، اسألني عن الشرطة أو المحلات','اسأل الهكر، هو اللي يعرف كل شي','لو عرفت كان صرت أنا الزعيم']):hideAt(pl.x,pl.z)?pick(['متى نطلع؟','البيت هادي زيادة، نبي شغل','نظّفت سلاحي مرتين وأنا أنتظرك']):pick(['معك يا '+boss,'فهمت عليك','سمعتك، كمّل','اللي تشوفه يا '+boss,'صح كلامك','وأنا أقول نفس الشي','على أمرك، قل «تعالوا» أو «انتظروا» أو «ارجعوا»'])]]}
