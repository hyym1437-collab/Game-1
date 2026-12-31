export const hash=s=>{s=String(s);let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
export const rng=s=>{let a=hash(s);return()=>{a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
export const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=cl((v-a)/(b-a));return v*v*(3-2*v)};
export const wrapA=e=>Math.atan2(Math.sin(e),Math.cos(e));
export const pick=(a,r=Math.random)=>a[r()*a.length|0];
export const nf=n=>'\u2066'+Math.round(n).toLocaleString('en-US')+'\u2069';
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lastP=new Map();export const vary=a=>{const k=a.length+a[0].slice(0,14),l=lastP.get(k);let i;do i=Math.random()*a.length|0;while(a.length>1&&i===l);lastP.set(k,i);return a[i]};
