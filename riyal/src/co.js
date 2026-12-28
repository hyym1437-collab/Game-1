// الشركات: شراء، موظفين، جودة، أرباح يومية، وبيع
import{CV,PLACES}from'./data.js';
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),r5=n=>Math.round(n/100)*100;
export const coNeed=k=>cl(Math.round(2+(Math.log10(CV[k])-4)*4.2),3,15);
export const coWage=k=>Math.round(CV[k]*.0055/coNeed(k));
export const coMgr=k=>Math.round(CV[k]*.0012);
export const coPrice=(S,k)=>r5(CV[k]*S.mkt);
export const coWorth=(S,k,c=S.cos[k])=>r5(CV[k]*S.mkt*(1+.2*c.lv)*(.62+.42*c.q/100));
export const coUp=(k,c)=>r5(CV[k]*(.2+.06*c.lv));
export const coAd=k=>r5(CV[k]*.01);
export function coDay(S,k,c=S.cos[k],luck=1){const v=CV[k],f=Math.min(1,c.emp/coNeed(k)),rev=v*.02*(1+.22*c.lv)*f*(.45+.7*c.q/100)*[.86,1,1.16][c.pr+1]*(c.ad>0?1.25:1)*luck,cost=c.emp*coWage(k)+(c.mgr?coMgr(k):0)+v*.0025;return{rev:Math.round(rev),cost:Math.round(cost),net:Math.round(rev-cost)}}
export const newCo=(k,day)=>({since:day,emp:Math.ceil(coNeed(k)*.6),q:62,lv:0,pr:0,mgr:0,ad:0,adc:0,h:[],v:0});
// كل ليلة
export function coNight(L){const S=L.S;let sum=0,n=0;for(const[k,c]of Object.entries(S.cos)){const d=coDay(S,k,c,.8+L.rand()*.4);n++;
    if(d.net>=0){L.earn(d.net,'أرباح '+PLACES[k].n)}else if(!L.pay(-d.net,'خسارة '+PLACES[k].n)){c.emp=Math.max(0,c.emp-1);c.q=cl(c.q-8,5,100);L.get('m:'+k,'ما قدرنا ندفع كل الرواتب، وطلع واحد من الموظفين. تابع الوضع.')}
    sum+=d.net;c.h.push(d.net);if(c.h.length>14)c.h.shift();c.q=cl(c.mgr?c.q+(76-c.q)*.2:c.q-3.5,5,100);c.q=cl(c.q+[1,0,-2][c.pr+1],5,100);if(c.ad>0)c.ad--;if(c.adc>0)c.adc--;
    if(L.rand()<.09&&!L.chat('m:'+k).ask){const v=CV[k],i=L.rand()*3|0,a=[r5(v*.004)||50,r5(v*.006)||80,r5(v*.012)||150][i];L.get('m:'+k,[`الموظفين تعبوا هالأسبوع ويستاهلون مكافأة. تكلّف ${a.toLocaleString('en')} ريال. وش رايك؟`,`تعطلت عندنا الأجهزة، والتصليح ${a.toLocaleString('en')} ريال.`,`جانا عقد كبير، بس نحتاج نصرف ${a.toLocaleString('en')} ريال قبل. ممكن نربح ثلاث أضعاف، وممكن يطير.`][i],{k:'co',c:k,e:i,n:a,o:[['وافق على المكافأة','صلّحوها','ندخل العقد'][i],['مو الحين','دبّروا أنفسكم','ما نغامر'][i]]})}}
  return{sum,n}}
export function coAnswer(L,id,a,i){const c=L.S.cos[a.c],say=t=>L.get(id,t);if(!c)return say('الشركة صارت لمالك ثاني.');const w=['مكافأة موظفين','تصليح أجهزة','عقد كبير'][a.e];if(i===0&&!L.pay(a.n,w))return say('الرصيد ما يكفي. بنأجلها.');
  if(a.e===0){c.q=cl(c.q+(i?-9:12),5,100);say(i?'وصّلت لهم. بصراحة زعلوا شوي.':'فرحوا فيها، والشغل بيتحسن.')}else if(a.e===1){c.q=cl(c.q+(i?-15:4),5,100);say(i?'بنمشّيها، بس الزباين بيلاحظون.':'رجعت الأجهزة تشتغل.')}
  else if(i)say('خير، يجي غيره.');else if(L.rand()<.4+c.q/400){L.earn(a.n*3,'ربح العقد الكبير');say(`تم العقد! دخل علينا ${(a.n*3).toLocaleString('en')} ريال.`)}else say('للأسف راح العقد لشركة ثانية.')}
