// الناس: لكل شخص اسم وطبع وشكل ثابت
import{rng}from'./city.js';import{PLACES}from'./data.js';
const M=['فهد','ناصر','سعود','يوسف','علي','محمد','خالد','عمر','بندر','ماجد','سلمان','حمد','جاسم','رائد','أنس','مازن','طارق','عادل','وائل','هشام','كريم','باسم','نبيل','صقر','ياسين','مالك'],W=['نورة','هند','سارة','مها','أمل','دانة','ليلى','جواهر','شهد','غادة','رنا','فاطمة','مريم','العنود'],L=['العتيبي','الحربي','القحطاني','الشمري','الدوسري','الغامدي','الزهراني','المطيري','السبيعي','الخالدي','البلوي','الأنصاري','الهاشمي','النجار','الحداد','المصري','السوداني','اليمني'];
export const TR=['طيب','جاد','مرح','حكيم'];
const JB=['معلّم','محاسب','طالب جامعة','موظف','متقاعد','مصمم','سواق','بيّاع','مهندس','طباخ','ممرّض','رسّام','مدرب رياضة','صاحب بسطة'];
const HB=['الكورة','الطبخ','المشي على البحر','القهوة','القراءة','التصوير','السيارات','الألعاب','النباتات','السفر','الصيد'];
const LL=[['أبو سعد','طيب',1],['أم خالد','طيب',1],['أبو راكان','جاد',0],['العم حمدان','حكيم',1],['أبو متعب','جاد',0],['أبو جاسم','مرح',0],['أم نايف','حكيم',0],['المهندس سعيد','جاد',0],['أبو لؤي','مرح',0],['الشيخة موضي','جاد',0]];
const cache={};
export function person(id){if(cache[id])return cache[id];const r=rng('per'+id),pk=a=>a[r()*a.length|0];let o;
  if(id[0]==='l'){const[n,tr,soft]=LL[+id.slice(1)];o={n,tr,soft,f:/^أم|الشيخة/.test(n),old:1,role:'landlord',job:'صاحب عقار'}}
  else if(id.startsWith('m:')){const k=id.slice(2),p=PLACES[k]||PLACES[k.replace(/\d$/,'')];o={n:p.m,f:!!p.f,tr:pk(TR),role:'manager',place:k,old:/العم|أبو|الريّس/.test(p.m),job:'مسؤول '+p.n}}
  else{const q=r(),f=id[0]==='p'?+id.slice(1)>=70||q<.36:q<.5;o={n:(f?pk(W):pk(M))+' '+pk(L),f,tr:pk(TR),role:id[0]==='g'?'guest':'ped',old:r()<.2,job:pk(JB)}}
  Object.assign(o,{id,hob:pk(HB),skin:pk([0xc98f66,0xb57a50,0xd9a57e,0x8d5b3a,0xe0b48f]),dress:o.f?(r()<.75?'abaya':'long'):r()<(o.old?.95:.5)?'thobe':'shirt',c1:pk([0x31506b,0x7a3b3b,0x4d6b4a,0xd8d3c6,0x3b3b45,0xa8713a,0x5d7f91]),c2:pk([0x2a2f3a,0x4a4238,0x5b6472,0x232323]),shem:!o.f&&r()<(o.old?.95:.6)?pk(['red','red','white']):null,beard:!o.f&&r()<.6,hair:pk([0x17120f,0x2a1c14,0x3a3a3a]),h:.94+r()*.12-(o.f?.05:0)});
  if(o.role==='manager'&&/معلم|الأسطى|شاكر|العم/.test(o.n)){o.dress='shirt'}if(o.place==='site')o.helmet=1;if(o.place==='station')Object.assign(o,{dress:'shirt',c1:0x5b5a3c,c2:0x45442f,cap:1});if(o.place==='firest')Object.assign(o,{dress:'shirt',c1:0x2c3a52,c2:0x232c3e,cap:1});
  if(o.role==='landlord'&&o.f)o.job='صاحبة عقار';if(o.f&&!o.old&&o.role!=='landlord'){const h=rng('sty'+id)();if(h<.5)o.hij=[0xb5486a,0x2f8a72,0x6a55a0,0xd9c7a8,0x3f7fa0,0xf0ece2,0x8a3a4a][h*14|0]}return cache[id]=o}
export const PEDS=90;
