// عالم المكعبات: الجزر والبلوكات والفيزياء
export const W=112,H=40,G=20; // G = ارتفاع سطح الوقوف
export const B={AIR:0,GRASS:1,SAND:2,ROCK:3,WOOD:4,STONE:5,OBS:6,MUD:7,TRUNK:8,LEAF:9,WOOL:10,TILE:14,TILE2:15,BED:20};
export const HARD=b=>b>=20?2.2:b>=10&&b<14?.55:b===B.WOOD?1.5:b===B.STONE?2.6:b===B.OBS?11:1;
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
const C=56,BD=42;
export class World{
  constructor(seed=7){
    this.v=new Uint8Array(W*W*H);this.pl=new Uint8Array(W*W*H);this.r=rng(seed);
    this.bases=DIRS.map(([ox,oz],i)=>{
      const cx=C+ox*BD,cz=C+oz*BD,at=(a,b)=>[cx+ox*a-oz*b,cz+oz*a+ox*b];
      const [gx,gz]=at(5,0),[sx,sz]=at(3,4),[px,pz]=at(1,0);
      return{i,cx,cz,ox,oz,at,gen:{x:gx+.5,z:gz+.5},shop:{x:sx+.5,z:sz+.5},spawn:{x:px+.5,z:pz+.5},bed:[at(-2,0),at(-3,0)]};
    });
    this.dia=[[32,32],[80,32],[80,80],[32,80]].map(([x,z])=>({x:x+.5,z:z+.5}));
    this.mid=[[52,52],[60,60]].map(([x,z])=>({x:x+.5,z:z+.5}));
    this.build();
  }
  k(x,y,z){return x+W*(z+W*y)}
  get(x,y,z){return x<0||z<0||y<0||x>=W||z>=W||y>=H?0:this.v[x+W*(z+W*y)]}
  set(x,y,z,b,p=0){if(x<0||z<0||y<0||x>=W||z>=W||y>=H)return;const k=this.k(x,y,z);this.v[k]=b;this.pl[k]=p}
  placed(x,y,z){return x>=0&&z>=0&&y>=0&&x<W&&z<W&&y<H&&this.pl[this.k(x,y,z)]===1}
  island(cx,cz,R,top){
    for(let x=cx-R-1;x<=cx+R+1;x++)for(let z=cz-R-1;z<=cz+R+1;z++){
      const d=Math.hypot(x-cx,z-cz),a=Math.atan2(z-cz,x-cx),e=R+Math.sin(a*5+cx)*.45;
      if(d>e)continue;
      const t=1-d/(R+1),dep=Math.max(1,Math.round(t*R*.95+this.r()*1.6));
      for(let j=0;j<=dep;j++)this.set(x,G-1-j,z,j===0?top(x,z,d):j<2?B.SAND:B.ROCK);
    }
  }
  palm(x,z,h){
    for(let i=0;i<h;i++)this.set(x,G+i,z,B.TRUNK);
    const y=G+h;this.set(x,y,z,B.LEAF);
    for(const[a,b]of DIRS){this.set(x+a,y,z+b,B.LEAF);this.set(x+a*2,y,z+b*2,B.LEAF);this.set(x+a*3,y-1,z+b*3,B.LEAF)}
    for(const a of[-1,1])for(const b of[-1,1]){this.set(x+a,y,z+b,B.LEAF);this.set(x+a*2,y-1,z+b*2,B.LEAF)}
  }
  build(){
    const r=this.r;
    this.bases.forEach(b=>{
      this.island(b.cx,b.cz,8,(x,z)=>r()<.22?B.SAND:B.GRASS);
      const S=(a,p,y,t)=>{const[x,z]=b.at(a,p);this.set(x,G+y,z,t)};
      for(let a=-7;a<=5;a++)for(let p=-1;p<=1;p++)if(p===0||a>-6)S(a,p,-1,B.TILE);
      for(let a=4;a<=6;a++)for(let p=-1;p<=1;p++)S(a,p,-1,B.TILE2);
      // جدار نجدي خلف المولّد بشرفات بلون الفريق
      for(let p=-4;p<=4;p++){for(let y=0;y<4;y++)S(7,p,y,B.MUD);if(p%2===0)S(7,p,4,B.WOOL+b.i)}
      for(const p of[-4,4]){for(let y=0;y<6;y++)S(6,p,y,B.MUD);S(6,p,6,B.WOOL+b.i)}
      // دكان
      for(let y=0;y<3;y++){S(2,5,y,B.WOOD);S(4,5,y,B.WOOD)}
      for(let a=2;a<=4;a++)for(let p=3;p<=5;p++)S(a,p,3,(a+p)%2?B.WOOL+b.i:B.TILE);
      const[tx,tz]=b.at(0,-5);this.palm(tx,tz,5);
      b.bed.forEach(([x,z])=>this.set(x,G,z,B.BED+b.i));
    });
    this.dia.forEach(d=>{const x=d.x|0,z=d.z|0;this.island(x,z,5,()=>r()<.4?B.GRASS:B.SAND);
      for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)this.set(x+a,G-1,z+c,B.TILE2);
      this.palm(x+3*(x<C?-1:1),z+2*(z<C?-1:1),4)});
    this.island(C,C,11,(x,z,d)=>d<7&&(x+z)%2===0?B.TILE:d<7?B.TILE2:r()<.3?B.GRASS:B.SAND);
    // برج الوسط بأقواس
    for(const a of[-2,2])for(const c of[-2,2])for(let y=0;y<5;y++)this.set(C+a,G+y,C+c,B.MUD);
    for(let a=-2;a<=2;a++)for(let c=-2;c<=2;c++){this.set(C+a,G+5,C+c,B.MUD);if((Math.abs(a)===2||Math.abs(c)===2)&&(a+c)%2===0)this.set(C+a,G+6,C+c,B.TILE)}
    [[-8,3],[8,-3],[3,8],[-3,-8]].forEach(([a,c],i)=>this.palm(C+a,C+c,4+i%3));
  }
  solidAt(x,y,z){return this.get(Math.floor(x),Math.floor(y),Math.floor(z))>0}
  // تصادم صندوق
  hit(x,y,z,hw,h){
    for(let j=Math.floor(y);j<=Math.floor(y+h-1e-4);j++)for(let i=Math.floor(x-hw);i<=Math.floor(x+hw-1e-6);i++)for(let k=Math.floor(z-hw);k<=Math.floor(z+hw-1e-6);k++)
      if(this.get(i,j,k)&&!(this.get(i,j,k)>=20&&y>=j+.56))return true;
    return false;
  }
  ray(ox,oy,oz,dx,dy,dz,max){
    let x=Math.floor(ox),y=Math.floor(oy),z=Math.floor(oz);
    const sx=dx>0?1:-1,sy=dy>0?1:-1,sz=dz>0?1:-1,tx=Math.abs(1/dx),ty=Math.abs(1/dy),tz=Math.abs(1/dz);
    let mx=tx*(dx>0?x+1-ox:ox-x),my=ty*(dy>0?y+1-oy:oy-y),mz=tz*(dz>0?z+1-oz:oz-z),t=0,n=[0,0,0];
    if(dx===0)mx=1e9;if(dy===0)my=1e9;if(dz===0)mz=1e9;
    while(t<=max){
      const b=this.get(x,y,z);if(b)return{x,y,z,b,t,n};
      if(mx<my&&mx<mz){t=mx;mx+=tx;x+=sx;n=[-sx,0,0]}else if(my<mz){t=my;my+=ty;y+=sy;n=[0,-sy,0]}else{t=mz;mz+=tz;z+=sz;n=[0,0,-sz]}
    }
    return null;
  }
}
