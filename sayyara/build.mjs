// يجمع اللعبة كلها في ملف واحد: node build.mjs
import{buildSync}from'esbuild';import{readFileSync as R,writeFileSync as Wr}from'fs';
const js=buildSync({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,format:'esm',target:'es2022',legalComments:'none'}).outputFiles[0].text.replace(/<\/script/g,'<\\/script');
const U={arabic:'U+0600-06FF,U+200C-200E,U+FB50-FEFF',latin:'U+0000-00FF,U+2000-206F,U+2212'},ff=[];
for(const s of['arabic','latin'])for(const[p,n,w]of[['alexandria','Alexandria',800],...[500,600,700].map(w=>['ibm-plex-sans-arabic','IBM Plex Sans Arabic',w])])ff.push(`@font-face{font-family:"${n}";font-weight:${w};src:url(data:font/woff2;base64,${R(`node_modules/@fontsource/${p}/files/${p}-${s}-${w}-normal.woff2`).toString('base64')}) format("woff2");unicode-range:${U[s]}}`);
Wr('index.html',R('src/page.html','utf8').replace('/*FONTS*/',()=>ff.join('')).replace('/*JS*/',()=>js));console.log('index.html',(R('index.html').length/1024|0)+'KB');
