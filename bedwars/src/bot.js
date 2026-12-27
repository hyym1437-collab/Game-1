// ذكاء اللاعبين الآليين
import{W,B,G,HARD,DIRS}from'./world.js';
import{PICKS,TEAMS}from'./sim.js';
import{give}from'./chat.js';
const N=W*W,gs=new Float32Array(N),ys=new Int8Array(N),from=new Int32Array(N),seen=new Int32Array(N),done=new Int32Array(N);let stamp=0;
class Heap{constructor(){this.a=[];this.p=[]}push(v,p){const a=this.a,q=this.p;let i=a.length;a.push(v);q.push(p);while(i){const j=i-1>>1;if(q[j]<=p)break;a[i]=a[j];q[i]=q[j];i=j}a[i]=v;q[i]=p}
 pop(){const a=this.a,q=this.p,r=a[0],v=a.pop(),p=q.pop(),n=a.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&q[c+1]<q[c])c++;if(q[c]>=p)break;a[i]=a[c];q[i]=q[c];i=c}a[i]=v;q[i]=p}return r}}
export function path(w,e,tx,tz,R,blocks){
  stamp++;const h=new Heap(),s=(x,y,z)=>w.get(x,y,z),sx=Math.floor(e.x),sz=Math.floor(e.z);let sy=Math.floor(e.y+.05);
  const k0=sx+sz*W;gs[k0]=0;ys[k0]=sy;from[k0]=-1;seen[k0]=stamp;h.push(k0,0);const pk=PICKS[e.pick].s;let it=0;
  while(h.a.length&&it++<9000){
    const k=h.pop();if(done[k]===stamp)continue;done[k]=stamp;const x=k%W,z=k/W|0,y=ys[k];
    if(Math.hypot(x+.5-tx,z+.5-tz)<=R){const o=[];let c=k;while(c>=0){o.push([c%W,ys[c],c/W|0]);c=from[c]}return o.reverse()}
    for(const[a,b]of DIRS){const nx=x+a,nz=z+b;if(nx<2||nz<2||nx>W-3||nz>W-3)continue;const n=nx+nz*W;if(done[n]===stamp)continue;
      let ny=y,c=1;const f=s(nx,y,nz),hd=s(nx,y+1,nz);
      const br=yy=>{const q=s(nx,yy,nz);if(!q)return 0;if(q>=20||!w.placed(nx,yy,nz))return 1e6;return 2+HARD(q)*5/pk};
      if(f&&!hd&&!s(nx,y+2,nz)&&!s(x,y+2,z)&&f<20){ny=y+1;c=1.4}
      else if(f||hd){c+=br(y)+br(y+1);if(c>1e5)continue;if(!s(nx,y-1,nz)){if(blocks<=0)continue;c+=2.6}}
      else if(!s(nx,y-1,nz)){let d=2;while(d<=4&&!s(nx,y-d,nz))d++;if(d<=4){ny=y-d+1;c=1.2}else{if(blocks<=0)continue;c=3}}
      if(ny<9)continue;
      const g=gs[k]+c;if(seen[n]===stamp&&g>=gs[n])continue;seen[n]=stamp;gs[n]=g;ys[n]=ny;from[n]=k;h.push(n,g+(Math.abs(nx+.5-tx)+Math.abs(nz+.5-tz)))}
  }
  return null}
export class Brain{
  constructor(g,e){this.g=g;this.e=e;this.role=e.slot===1?'def':e.slot===2?'dia':'atk';this.base=this.role;this.order=null;this.r=g.r;this.wantBow=this.r()<.35;this.late=this.r()*50;this.reset()}
  reset(){this.goal=null;this.p=null;this.pi=0;this.th=this.r()*.5;this.stuck=0;this.pc=0;this.foe=null;this.str=1;this.strT=0;this.charge=0;this.def=0;this.coolP=0;this.away=0}
  gen(b){const q=(this.e.slot-1.5)*.85;return{k:'gen',x:b.gen.x-b.oz*q-b.ox*.5,z:b.gen.z+b.ox*q-b.oz*.5,R:.8}}
  get blk(){const i=this.e.inv;return i.wool+i.wood}
  ok(x,z){const w=this.g.w,X=Math.floor(x),Z=Math.floor(z),y=Math.floor(this.e.y+.05);for(let d=0;d<=3;d++)if(w.get(X,y-d,Z))return true;return false}
  shopping(){const g=this.g,e=this.e,i=e.inv,T=g.teams[e.team];if(!g.nearShop(e))return;
    const b=id=>g.canBuy(e,id)==='ok'&&g.buy(e,id);
    if(i.d){if(T.up.forge<1)b('upForge');else if(T.up.prot<1)b('upProt');else if(T.up.sharp<1)b('upSharp');else if(e.sword<3&&this.r()<.6)b('sw3');else if(e.armor<3)b('ar3');else b('upProt')||b('upForge')}
    const need=this.role==='def'?(this.def<2?24:16):56;
    if(i.wool<16)b('wool');if(e.sword<1)b('sw1');
    while(i.wool<need&&b('wool'));
    if(this.role==='def'&&this.def===1&&i.stone<12&&i.wood<12)b('wood')||b('stone');
    if(e.armor<1&&i.wool>=32)b('ar1');
    if(e.sword<2&&i.wool>=32)b('sw2');if(e.armor<2&&e.sword>=2)b('ar2');for(const u of['meDmg','meHp','meSpd'])if(i.e)b(u);if(e.pick<1&&i.wool>=32)b('pk1');if(e.pick===1&&e.armor>=2)b('pk2');
    if(this.wantBow&&e.sword>=2&&!e.bow)b('bow');if(e.bow&&i.arrow<6)b('arrow');
    if(e.sword>=2&&i.apple<1)b('apple');if(this.role==='atk'&&e.armor>=2&&i.tnt<1)b('tnt');if(i.wool>=40&&i.fire<1&&e.sword>=1&&e.armor>=1)b('fire')}
  ready(){const e=this.e,g=this.g,i=e.inv;if(this.role==='dia')return i.wool>=36&&e.sword>=1;const t=g.t;if(g.sud)return i.wool>=24&&e.sword>=1;if(this.order?.k==='atk')return i.wool>=28&&e.sword>=1;
    return i.wool>=44&&e.sword>=(t<150?1:2)&&e.armor>=(t<120?0:1)&&t>[190,135,95][g.o.diff??1]+e.slot*7+this.late}
  pick(){ // اختيار الهدف
    const g=this.g,e=this.e,w=g.w,b=w.bases[e.team],T=g.teams[e.team];
    if(!T.bed&&this.role==='def')this.role='atk';
    const O=this.order;if(O?.k==='come'){if(g.t>O.until||O.o.out)this.order=null;else if(O.o.alive){if(O.give&&Math.hypot(O.o.x-e.x,O.o.z-e.z)<4){g.chat(e,give(g,this,O.o,O.give),true);this.order=null}else return{k:'come',x:O.o.x,z:O.o.z,R:2.4}}}
    if(O?.k==='atk'&&g.teams[O.t].out)this.order=null;
    if(T.bed&&g.t-T.alarm<6&&Math.hypot(e.x-b.cx,e.z-b.cz)<22&&this.role!=='dia')return{k:'guard',x:b.bed[0][0]+.5,z:b.bed[0][1]+.5,R:2.6};
    if(this.role==='def'){if(this.def<2&&e.inv[this.def?(e.inv.wood>=8?'wood':'stone'):'wool']>=(this.def?8:12))return{k:'cover',x:b.bed[0][0]+.5,z:b.bed[0][1]+.5,R:3};
      if(e.sword<2||e.armor<2||this.def<2)return this.gen(b);
      return{k:'guard',x:b.bed[1][0]+.5,z:b.bed[1][1]+.5,R:3.2}}
    const cur=this.goal;
    if(cur&&(cur.k==='atk'||cur.k==='hunt')&&this.blk>=3&&e.hp>6){if(cur.k==='atk'&&g.teams[cur.t].bed)return cur}
    if(cur&&cur.k==='dia'&&e.inv.d+e.inv.e<4&&this.away<75&&this.blk>=3)return cur;
    if(cur&&cur.k!=='gen'&&cur.k!=='atk'&&cur.k!=='hunt'&&cur.k!=='come'&&(e.inv.d>=2||e.inv.e>=3))return this.gen(b);
    if(!this.ready())return this.gen(b);
    if(this.role==='dia'&&T.bed&&g.t<420){const o=[...w.dia].sort((p,q)=>Math.hypot(p.x-b.cx,p.z-b.cz)-Math.hypot(q.x-b.cx,q.z-b.cz)),mid=g.t>150&&this.r()<.5,s=mid?w.mid[this.r()*2|0]:o[this.r()*2|0];this.away=0;return{k:'dia',x:s.x,z:s.z,R:1.5}}
    const L=g.teams.filter(t=>t.i!==e.team&&!t.out);if(!L.length)return null;
    const sc=t=>Math.hypot(t.base.cx-e.x,t.base.cz-e.z)+(t.bed?0:12)+this.r()*45-(this.order?.t===t.i?500:0);let bt=null,bs=1e9;for(const t of L){const s=sc(t);if(s<bs){bs=s;bt=t}}
    if(bt.bed&&cur?.k!=='atk')g.call(e,'go',`رايح أهجم على ${TEAMS[bt.i].n}`,40);if(bt.bed)return{k:'atk',t:bt.i,x:bt.base.bed[1][0]+.5,z:bt.base.bed[1][1]+.5,R:2.3};
    let o=null,od=1e9;for(const q of g.ents)if(q.alive&&q.team===bt.i){const d=Math.hypot(q.x-e.x,q.z-e.z);if(d<od){od=d;o=q}}
    return o?{k:'hunt',o,x:o.x,z:o.z,R:1.6}:this.gen(b)}
  see(){const g=this.g,e=this.e;let b=null,bd=this.role==='def'?11:8;if(e.bow&&e.inv.arrow)bd=20;
    for(const o of g.ents){if(!o.alive||o.team===e.team)continue;const d=Math.hypot(o.x-e.x,o.y-e.y,o.z-e.z);if(d<bd){const dy=o.y+1.2-g.eye(e),l=Math.hypot(o.x-e.x,dy,o.z-e.z);if(!g.w.ray(e.x,g.eye(e),e.z,(o.x-e.x)/l,dy/l,(o.z-e.z)/l,l)){b=o;bd=d}}}
    return b}
  look(x,y,z,dt,s=12){const e=this.e,dx=x-e.x,dz=z-e.z,yw=Math.atan2(-dx,-dz),pt=Math.atan2(y-this.g.eye(e),Math.hypot(dx,dz));let d=yw-e.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));const f=Math.min(1,s*dt);e.yaw+=d*f;e.pitch+=(pt-e.pitch)*f;return Math.abs(d)}
  go(dx,dz,run=true){const l=Math.hypot(dx,dz)||1,i=this.e.in;i.mx=dx/l;i.mz=dz/l;i.run=run}
  step(dt){
    const g=this.g,e=this.e,w=g.w,i=e.in;i.mx=i.mz=0;i.jump=i.sneak=i.run=false;this.th-=dt;this.pc-=dt;this.coolP-=dt;this.strT-=dt;this.away+=dt;
    if(this.th<=0){this.th=.35+this.r()*.2;this.shopping();this.foe=this.see();
      const T=g.teams[e.team],b=w.bases[e.team];if(this.foe&&T.bed&&Math.hypot(this.foe.x-b.cx,this.foe.z-b.cz)<13){T.alarm=g.t;g.call(e,'alarm',`انتبهوا! فيه لاعب من ${TEAMS[this.foe.team].n} عند سريرنا`,30)}
      const n=this.pick();if(n!==this.goal){const o=this.goal;if(!o||!n||o.k!==n.k||Math.hypot(o.x-n.x,o.z-n.z)>2)this.p=null;this.goal=n}
      if(e.hp<9&&e.inv.apple)g.eat(e)}
    const f=this.foe,go=this.goal;let busy=false,e2=go&&go.k==='atk'&&g.teams[go.t].bed&&Math.hypot(e.x-go.x,e.z-go.z)<3.6;
    // قتال
    if(f&&f.alive){const dx=f.x-e.x,dz=f.z-e.z,d=Math.hypot(dx,dz);
      if(d<3.1&&Math.abs(f.y-e.y)<2.2){busy=!e2||d<2.6;if(busy){e.hold='sword';this.look(f.x,f.y+1,f.z,dt,8+10*g.skill);if(e.atkCd<=-.28*(1-g.skill)){if(this.r()<.35+.6*g.skill)g.attack(e);else{e.atkCd=.42;e.swing=.25}}
        if(this.strT<=0){this.strT=.5+this.r();this.str=this.r()<.5?-1:1}
        let mx=dx/d*(d>1.9?1:-.2)-dz/d*this.str*.6,mz=dz/d*(d>1.9?1:-.2)+dx/d*this.str*.6;const l=Math.hypot(mx,mz)||1;
        if(this.ok(e.x+mx/l*.9,e.z+mz/l*.9))this.go(mx,mz);else if(this.ok(e.x+dx/d*.8,e.z+dz/d*.8)&&d>1.6)this.go(dx,dz);if(this.r()<dt*.8)i.jump=true;e.mine=null}}
      else if(d<(this.role==='def'?11:7)&&!e2&&this.ok(e.x+dx/d*.9,e.z+dz/d*.9)&&this.ok(e.x+dx/d*2,e.z+dz/d*2)&&Math.abs(f.y-e.y)<2){busy=true;this.look(f.x,f.y+1,f.z,dt);this.go(dx,dz);if(Math.hypot(e.vx,e.vz)<1&&e.ground)i.jump=true;this.p=null}
      else if(e.inv.fire&&d>5&&d<13&&!e2){busy=true;e.hold='fire';if(this.look(f.x,f.y+.3,f.z,dt)<.1&&this.r()<dt*3)g.fireball(e)}
      else if(e.bow&&e.inv.arrow&&d>6&&d<20&&!e2){busy=true;e.hold='bow';this.look(f.x+f.vx*d/36,f.y+1+d*d*.0062,f.z+f.vz*d/36,dt);this.charge+=dt;if(this.charge>1.1){this.charge=0;e.yaw+=(this.r()-.5)*.12*(1.4-g.skill);g.shoot(e,.9)}}
      if(busy){if(!i.mx&&!i.mz&&Math.hypot(e.vx,e.vz)>3)i.sneak=true;return}}
    if(!go)return;
    // تكسير السرير
    if(e2){e.hold='pick';const[bx,bz]=g.teams[go.t].base.bed.map(b=>b).sort((a,b)=>Math.hypot(a[0]+.5-e.x,a[1]+.5-e.z)-Math.hypot(b[0]+.5-e.x,b[1]+.5-e.z))[0];
      const tx=bx+.5-e.x,ty=G+.3-g.eye(e),tz=bz+.5-e.z,l=Math.hypot(tx,ty,tz);this.look(bx+.5,G+.3,bz+.5,dt);
      const h=w.ray(e.x,g.eye(e),e.z,tx/l,ty/l,tz/l,5);
      if(h&&l<4.6&&(h.b>=20||w.placed(h.x,h.y,h.z))){
        if(h.b<20&&e.inv.tnt&&!this.tn){for(const[a,b]of DIRS)if(g.place(e,'tnt',bx+a,G+1,bz+b)||g.place(e,'tnt',Math.floor(e.x)+a,G,Math.floor(e.z)+b)){this.tn=1;break}}
        g.mineAt(e,h.x,h.y,h.z,dt*(.55+.45*g.skill));return}
      if(l>2)this.go(tx,tz,false);if(Math.hypot(e.vx,e.vz)<.4&&e.ground)i.jump=true}
    const d=Math.hypot(go.x-e.x,go.z-e.z);
    if(d<=go.R+.35&&!e2){
      if(go.k==='cover'){this.cover(dt);return}
      if(go.k==='gen'&&d>.35)this.go(go.x-e.x,go.z-e.z,false);
      if(go.k==='guard'||go.k==='gen'){const b=w.bases[e.team];this.look(b.cx-b.ox*20+Math.sin(g.t*.5+e.id)*12,G+1,b.cz-b.oz*20+Math.cos(g.t*.4+e.id)*12,dt,2)}
      e.hold='sword';return}
    // المشي على المسار
    if(!this.p&&this.coolP<=0&&g.pathT<2&&e.ground){g.pathT++;this.p=path(w,e,go.x,go.z,go.R,this.blk);this.pi=1;this.stuck=0;if(!this.p){this.coolP=1;this.goal=null;this.th=0;const b=w.bases[e.team];if(Math.hypot(e.x-b.cx,e.z-b.cz)>12&&this.blk<=0){this.lost=(this.lost||0)+1;if(this.lost>6){this.lost=0;e.last=null;g.kill(e,'void')}}}}
    const p=this.p;if(!p)return;if(this.pi>=p.length){this.p=null;return}
    const[nx,ny,nz]=p[this.pi],[cx,cy,cz]=p[this.pi-1]||p[0],tx=nx+.5-e.x,tz=nz+.5-e.z,td=Math.hypot(tx,tz);
    if(td<.3&&Math.abs(e.y-ny)<1.2){this.pi++;this.stuck=0;return}
    this.stuck+=dt;if(this.stuck>3.5||(td>2.6)){this.p=null;this.stuck=0;return}
    // عوائق
    if(e.ground)for(const yy of[ny+1,ny]){const q=w.get(nx,yy,nz);if(q&&q<20&&w.placed(nx,yy,nz)){e.hold='pick';this.look(nx+.5,yy+.5,nz+.5,dt);g.mineAt(e,nx,yy,nz,dt);this.stuck=0;const ox=cx+.5-e.x,oz=cz+.5-e.z;if(Math.hypot(ox,oz)>.2)this.go(ox*.5,oz*.5,false);return}else if(q&&q<20){this.p=null;return}}
    // جسر
    if(!w.get(nx,ny-1,nz)&&ny<=cy){e.hold='block';const ox=cx+.5-e.x,oz=cz+.5-e.z;this.look(nx+.5,ny-1,nz+.5,dt);
      if(td>1.3||!e.ground)this.go(ox,oz,false);else i.sneak=true;
      if(this.pc<=0&&td<1.7&&e.ground){this.pc=.2+.16*(1-g.skill);const k=e.inv.wool?'wool':e.inv.wood?'wood':null;if(!k){this.p=null;this.goal=null;return}if(!g.place(e,k,nx,ny-1,nz)&&this.r()<.05)this.p=null;else this.stuck=0}
      return}
    e.hold='sword';const nn=p[this.pi+2],lx=nn?nn[0]+.5:nx+.5,lz=nn?nn[2]+.5:nz+.5;this.look(lx,e.y+1.4,lz,dt,8);
    const nb=nn&&!w.get(nn[0],nn[1]-1,nn[2]);this.go(tx,tz,!nb&&go.k!=='gen');if(nb){i.mx*=.7;i.mz*=.7}
    if(ny>e.y+.3&&td<1.25&&e.ground)i.jump=true}
  cover(dt){const g=this.g,e=this.e,w=g.w,T=g.teams[e.team];if(this.pc>0)return;this.pc=.22;e.hold='block';
    const L=this.def,bs=T.base.bed,out=[];const k=L?(e.inv.wood>0?'wood':'stone'):'wool';
    for(let x=-3;x<=3;x++)for(let y=0;y<=2;y++)for(let z=-3;z<=3;z++){const X=bs[0][0]+x,Z=bs[0][1]+z;const m=Math.min(...bs.map(b=>Math.abs(X-b[0])+Math.abs(Z-b[1])+y));if(m===L+1&&!w.get(X,G+y,Z))out.push([X,G+y,Z])}
    out.sort((a,b)=>a[1]-b[1]);
    if(!out.length||e.inv[k]<=0){if(!out.length||L)this.def++;else this.goal=null;return}
    for(const[x,y,z]of out)if(g.place(e,k,x,y,z)){this.look(x+.5,y+.5,z+.5,1);this.tries=0;return}
    this.tries=(this.tries||0)+1;const b=T.base;this.go(b.gen.x-e.x,b.gen.z-e.z,false);if(this.tries>45){this.def++;this.tries=0}}
}
