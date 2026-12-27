// يجمع اللعبة كلها في ملف واحد: node build.mjs
import{buildSync}from'esbuild';import{readFileSync as R,writeFileSync as Wr}from'fs';
const js=buildSync({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,format:'esm',legalComments:'none'}).outputFiles[0].text.replace(/<\/script/g,'<\\/script');
const f=(p,n,w)=>`@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${R('node_modules/@fontsource/'+p).toString('base64')}) format("woff2")}`;
const ff=['arabic','latin'].map(s=>{const u=s==='arabic'?'U+0600-06FF,U+200C-200E,U+FB50-FEFF':'U+0000-00FF,U+2000-206F,U+00D7';return[['lalezar/files/lalezar-S-400-normal.woff2','Lalezar',400],...[600,700,800].map(w=>[`baloo-bhaijaan-2/files/baloo-bhaijaan-2-S-${w}-normal.woff2`,'Baloo Bhaijaan 2',w])].map(([p,n,w])=>f(p.replace('-S-',`-${s}-`),n,w).replace('}',`;unicode-range:${u}}`)).join('')}).join('');
Wr('index.html',R('src/page.html','utf8').replace('/*FONTS*/',()=>ff).replace('/*JS*/',()=>js));console.log('index.html',(R('index.html').length/1024|0)+'KB');
