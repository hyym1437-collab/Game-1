// داخل البيت: صالة وغرف وأسرّة، والنزلاء ينامون فيها فعلًا
import*as T from'three';import{HT,DECOR}from'./data.js';import{tint,merge,Human}from'./models.js';import{person}from'./people.js';import{hash}from'./city.js';
export const OX=3000;const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.78}),R=4.2,DP=4.4,LV=5.2;
export class Home{
  constructor(L,id){const h=L.c.home[id],H=L.S.homes[id],n=HT[h.t].rooms+1,two=n>5,cols=two?Math.ceil(n/2):n,W=Math.max(9,cols*R),D=DP+LV+(two?DP:0),a=[],col=[],I=this.I=[];this.id=id;this.g=new T.Group();this.g.position.set(OX,0,0);const dl=H.decor;
    const wall=[0xd3c6ad,0xe6dfd0,0xece6da,0xf2ece0][dl],floor=[0x9b8468,0xb89a74,0x8a6242,0x6d4a33][dl],acc=[0x8a7a5c,0x3f7f78,0x2f5d73,0x6b2f3f][dl];
    const b=(w,hh,d,c,x,y,z)=>a.push(tint(new T.BoxGeometry(w,hh,d).translate(x,y+hh/2,z),c)),c4=(x0,z0,x1,z1)=>col.push([OX+x0,z0,OX+x1,z1,3]);
    const wl=(x0,z0,x1,z1,hh)=>{const w=Math.abs(x1-x0)+.16,d=Math.abs(z1-z0)+.16;b(w,hh,d,wall,(x0+x1)/2,0,(z0+z1)/2);b(w+.02,.12,d+.02,0xf4efe6,(x0+x1)/2,0,(z0+z1)/2);c4(Math.min(x0,x1)-.08,Math.min(z0,z1)-.08,Math.max(x0,x1)+.08,Math.max(z0,z1)+.08)};
    b(W+.4,.1,D+.4,0x3a332b,W/2,-.12,D/2);for(let i=0;i<Math.ceil(W);i++)b(.985,.02,D,new T.Color(floor).offsetHSL(0,0,((i*37%7)-3)*.007).getHex(),Math.min(W-.5,i+.5),-.02,D/2);
    wl(0,0,W,0,2.7);wl(0,0,0,D,1.5);wl(W,0,W,D,1.5);wl(0,D,W,D,.5);this.rooms=[];this.w=W;
    const room=(k,x,z0,z1,dr)=>{ // dr: جهة الباب
      const zz=dr>0?z1:z0,hh=dr>0?1.25:1.0;if(x>0)wl(x,z0,x,z1,1.4);wl(x,zz,x+1.0,zz,hh);wl(x+2.1,zz,x+R,zz,hh);b(1.1,.03,.5,acc,x+1.55,0,zz+dr*.45);
      const bx=x+R-1.0,bz=dr>0?z0+1.25:z1-1.25,own=k===0,has=own||k-1<H.beds;
      if(has){const q=own?acc:[0xb9563f,0x3f6f8a,0x6b8a4a,0xc49a43,0x7a5580][k%5];b(1.35,.32,2.1,[0x5d4a38,0x6d5236,0x54381f,0x2f2019][dl],bx,0,bz);b(1.3,.2,2.02,0xf3efe6,bx,.32,bz);b(1.35,.95,.1,[0x5d4a38,0x6d5236,0x54381f,0x2f2019][dl],bx,0,bz-dr*1.05);b(.62,.13,.4,0xffffff,bx,.52,bz-dr*.75);b(1.36,.1,1.2,q,bx,.49,bz+dr*.4);b(.45,.45,.4,0x6d5236,bx-1.0,0,bz-dr*.8);b(.12,.28,.12,0xf1d9a0,bx-1,.45,bz-dr*.8);c4(bx-.7,bz-1.1,bx+.7,bz+1.1)}
      else b(1.35,.02,2.1,0xc9b48c,bx,0,bz);
      b(.6,1.25,1.2,[0x7a6a54,0x9b7b54,0x5d4029,0x3d2a1f][dl],x+.42,0,dr>0?z0+.75:z1-.75);c4(x+.1,dr>0?z0+.1:z1-1.4,x+.75,dr>0?z0+1.4:z1-.1);if(H.am.ac&&dr>0)b(1,.3,.25,0xffffff,x+R/2,2.1,z0+.2);
      this.rooms[k]={x:OX+bx,z:bz,dr};I.push({k:own?'bed':'room',r:k-1,x:OX+bx-1.15,z:bz+dr*.3,n:own?'سريرك':'غرفة '+k});if(own){b(1.1,.06,1.1,0xdfe8ea,x+.75,0,dr>0?z1-.85:z0+.85);b(.06,1.4,1.1,0xaecbd0,x+1.3,0,dr>0?z1-.85:z0+.85)}};
    for(let k=0;k<n;k++){if(k<cols)room(k,k*R,0,DP,1);else room(k,(k-cols)*R,DP+LV,D,-1)}
    const z=DP+LV/2;b(3.2,.02,2.3,acc,3.6,.005,z+.2);b(2.3,.42,.85,[0x7d6f5a,0x587a80,0xb09a78,0x54312a][dl],3.6,0,z+1.25);b(2.3,.42,.22,[0x6d604d,0x4b6a70,0x9d8866,0x452722][dl],3.6,.42,z+1.6);c4(2.4,z+.8,4.8,z+1.7);b(1.1,.38,.55,0x5b4330,3.6,0,z+.15);c4(3,z-.1,4.2,z+.4);
    if(H.am.tv){b(1.5,.45,.35,0x3a2d22,3.6,0,DP+.4);b(1.35,.78,.06,0x0d1114,3.6,.5,DP+.4)}if(H.am.kit){b(.9,.9,.5,0x4a3626,6.4,0,DP+.45);b(.25,.35,.25,0xc99a3a,6.3,.9,DP+.45);b(.12,.1,.12,0xffffff,6.65,.9,DP+.45)}if(H.am.wifi){b(.3,.06,.2,0x15181a,1,1.2,D-.1)}
    b(2.6,.9,.62,0xcfc6b6,W-1.5,0,z+1.9);b(2.6,.05,.66,0x4b4a48,W-1.5,.9,z+1.9);b(.7,1.75,.65,0xe8e8e4,W-.5,0,z-.2);c4(W-2.8,z+1.55,W-.1,z+2.3);c4(W-.9,z-.6,W-.1,z+.2);
    for(let i=0;i<Math.round((100-H.clean)/7);i++){const q=hash(id+i);b(.16+q%5*.05,.015+(q%3)*.04,.2,[0x6b5c48,0xb5a68b,0x8b3f34,0xd9d5c9][q%4],1.2+(q%100)/100*(W-2.6),0,DP+.5+(q>>8)%100/100*(LV-1.4))}
    b(1.1,.03,.7,0x7d3f31,.9,.004,z);I.push({k:'exit',x:OX+.7,z,n:'الباب'},{k:'kitchen',x:OX+W-1.6,z:z+1.1,n:'المطبخ'});
    const o=new T.Mesh(merge(a),m);o.castShadow=o.receiveShadow=true;this.g.add(o);const lp=this.lp=new T.PointLight(0xffdca8,14,14,1.4);lp.position.set(W/2,3,z);this.g.add(lp);this.col=col;this.spawn={x:OX+1.3,z,yaw:Math.PI/2};this.G=[];
    for(const g of H.g){const r=this.rooms[g.r+1];if(!r)continue;const M=new Human(g.n?{...person('p7'),h:1}:person(g.id));const p=new T.Group();p.position.set(r.x-OX,.5,r.z-.02);p.rotation.y=r.dr>0?0:Math.PI;p.add(M.g);this.g.add(p);this.G.push({M,g,p,r})}}
  tick(dt,h){for(const{M,p,r,g}of this.G){const sl=h>=22||h<8;if(sl){p.position.set(r.x-OX,.5,r.z);M.anim(dt,0,'lie');M.g.position.set(0,0,-.05)}else{p.position.set(r.x-OX-.95,0,r.z+r.dr*.9);M.g.position.set(0,0,0);M.anim(dt,0,g.r%2?'phone':'talk')}}}
  kill(s){s.remove(this.g);this.g.traverse(o=>{if(o.geometry&&o.parent===this.g)o.geometry.dispose()})}
}
