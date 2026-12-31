// التبادل بين الأصحاب: كل طرف تنحجز أغراضه لين يتم الاتفاق، ولو انقطع الاتصال ترجع لصاحبها
import{PLACES,VEH,HT,CV}from'./data.js';import{addr}from'./city.js';
const int=(v,b)=>Number.isInteger(v)&&v>=0&&v<=b,arr=(a,f)=>Array.isArray(a)&&a.length<=60&&a.every(f)&&new Set(a.map(x=>x?.id??x)).size===a.length;
const hid=h=>typeof h==='string'&&/^h\d{1,3}$/.test(h),cid=c=>typeof c==='string'&&Object.hasOwn(CV,c),vid=v=>typeof v==='string'&&v!=='bike'&&v!=='race'&&Object.hasOwn(VEH,v);
const AM=['wifi','ac','tv','kit'];
export function okT(v){if(!v||typeof v!=='object'||typeof v.id!=='string'||!/^\w{3,16}$/.test(v.id))return null;const o={id:v.id};
  if(v.g){const g=v.g;if(!int(g.m,1e12)||!arr(g.h,x=>x&&hid(x.id))||!arr(g.c,x=>x&&cid(x.id))||!arr(g.v,vid))return null;const n=(x,a,b,d)=>Number.isFinite(x)?Math.max(a,Math.min(b,x)):d;o.g={m:g.m,h:g.h.map(x=>({id:x.id,decor:n(x.decor,0,3,0)|0,beds:n(x.beds,0,10,0)|0,clean:n(x.clean,0,100,60),price:n(x.price,1,9999,50)|0,am:Object.fromEntries(AM.filter(k=>x.am?.[k]).map(k=>[k,1]))})),c:g.c.map(x=>({id:x.id,emp:n(x.emp,0,15,3)|0,q:n(x.q,5,100,60),lv:n(x.lv,0,5,0)|0,mgr:x.mgr?1:0})),v:[...g.v]}}
  if(v.w){const w=v.w;if(!int(w.m,1e12)||!arr(w.h,hid)||!arr(w.c,cid)||!arr(w.v,vid))return null;o.w={m:w.m,h:[...w.h],c:[...w.c],v:[...w.v]}}return o}
export const empty=w=>!w.m&&!w.h.length&&!w.c.length&&!w.v.length;
export function has(S,w){return S.money>=w.m&&w.h.every(h=>S.homes[h]?.k==='own')&&w.c.every(c=>S.cos[c])&&w.v.every(v=>S.gar.includes(v))}
export function dup(S,g){const id=x=>x.id||x;return g.h.some(h=>S.homes[id(h)])||g.c.some(c=>S.cos[id(c)])||g.v.some(v=>S.gar.includes(v))}
// يسحب الأغراض ويرجعها كحزمة
export function take(L,w,why){const S=L.S,g={m:w.m,h:[],c:[],v:[...w.v]};if(w.m)L.pay(w.m,why);for(const h of w.h){const H=S.homes[h];g.h.push({id:h,decor:H.decor,beds:H.beds,clean:H.clean,price:H.price,am:{...H.am}});delete S.homes[h];if(S.main===h)S.main=Object.keys(S.homes)[0]||null;L.say('home',h)}for(const c of w.c){const o=S.cos[c];g.c.push({id:c,emp:o.emp,q:o.q,lv:o.lv,mgr:o.mgr});delete S.cos[c]}for(const v of w.v)S.gar=S.gar.filter(x=>x!==v);if(w.v.includes(S.veh)){S.veh=S.gar[0]||null;S.vp=null;L.say('veh')}return g}
export function give(L,g,why){const S=L.S;if(g.m)L.earn(g.m,why);for(const x of g.h){if(S.homes[x.id])continue;const H=L.take(L.c.home[x.id],'own');Object.assign(H,{decor:x.decor,beds:x.beds,clean:x.clean,price:x.price,am:{...x.am}})}for(const x of g.c)if(!S.cos[x.id]){L.newCo(x.id);Object.assign(S.cos[x.id],{emp:x.emp,q:x.q,lv:x.lv,mgr:x.mgr})}for(const v of g.v)if(!S.gar.includes(v)){S.gar.push(v);if(!S.veh){S.veh=v;S.vp=null;L.say('veh')}}}
export const refund=(L,why='رجوع عرض')=>{const e=L.S.esc.splice(0);for(const x of e)give(L,x.g,why);return e.length};
export const match=(g,w)=>g.m===w.m&&[['h'],['c'],['v']].every(([k])=>g[k].length===w[k].length&&g[k].every(x=>w[k].includes(x.id||x)));
export const text=(city,g)=>[g.m?g.m.toLocaleString('en')+' ريال':'',...g.h.map(h=>addr(city,city.home[h.id||h])),...g.c.map(c=>PLACES[c.id||c].n),...g.v.map(v=>VEH[v].n)].filter(Boolean);
