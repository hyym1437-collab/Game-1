// Sky dome, sun, day cycle and image-based light
import * as THREE from 'three';
import {U,lerp,clamp} from './util.js';
export class Sky{constructor(scene,renderer){this.scene=scene;this.r=renderer;
  this.mat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:{uSun:U.uSun,uTime:U.uTime,uNoise:U.uNoise,zen:{value:new THREE.Color},hor:{value:new THREE.Color},glow:{value:new THREE.Color},night:U.uNight,flat_:{value:0}},
   vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
   fragmentShader:`varying vec3 vD;uniform vec3 uSun,zen,hor,glow;uniform float uTime,night,flat_;uniform sampler2D uNoise;
   float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}
   void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(hor,zen,pow(clamp(y*1.05,0.,1.),.42));float s=max(dot(d,uSun),0.);
    c+=glow*(pow(s,6.)*.28+pow(s,60.)*.5)*(1.-night);c+=vec3(1.,.9,.72)*glow*step(.99965,s)*28.*(1.-night);
    if(d.y>.02){vec2 p=d.xz/(d.y+.12)*.16;float a=texture2D(uNoise,p+uTime*.0007).b,b=texture2D(uNoise,p*2.7-uTime*.0011).b,e=texture2D(uNoise,p*7.).b;float cl=smoothstep(.56,.95,a*.62+b*.32+e*.14)*smoothstep(.02,.22,d.y);vec3 cc=mix(hor*1.1+glow*.35*pow(s,2.),vec3(1.)*max(max(zen.r,zen.g),zen.b)*1.7+glow*.15,.45);c=mix(c,cc,cl*.7);}
    if(night>.3&&d.y>0.){vec3 q=floor(d*230.);float st=step(.9975,h(q))*(.4+.6*h(q+3.));c+=st*night*.7*smoothstep(0.,.3,d.y);vec3 m=normalize(vec3(-.4,.62,-.5));float md=dot(d,m);c+=vec3(.85,.9,1.)*smoothstep(.9994,.9996,md)*2.*night+vec3(.10,.13,.2)*pow(max(md,0.),40.)*night;}
    if(d.y<0.)c=mix(hor,vec3(.30,.25,.19)*max(hor.g,.02),smoothstep(0.,-.25,d.y));gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});
  this.dome=new THREE.Mesh(new THREE.SphereGeometry(10,32,20),this.mat);this.dome.frustumCulled=false;this.dome.renderOrder=-10;scene.add(this.dome);
  this.sun=new THREE.DirectionalLight(0xffffff,3);this.sun.castShadow=true;const c=this.sun.shadow.camera;c.left=c.bottom=-70;c.right=c.top=70;c.near=1;c.far=420;this.sun.shadow.bias=-.0004;this.sun.shadow.normalBias=.06;scene.add(this.sun,this.sun.target);
  this.hemi=new THREE.HemisphereLight(0xffffff,0x8a7050,.4);scene.add(this.hemi);scene.fog=new THREE.Fog(0xffffff,90,900);
  this.pm=new THREE.PMREMGenerator(renderer);this.envScene=new THREE.Scene();this.envDome=new THREE.Mesh(new THREE.SphereGeometry(10,24,16),this.mat.clone());this.envDome.material.uniforms={...this.mat.uniforms};this.envScene.add(this.envDome);this.envT=-9;this.last=-9}
 set(hour,focus,dt){const a=(hour-6)/12*Math.PI,el=Math.sin(a);const day=clamp((el+.06)/.22,0,1),hi=clamp(el/.75,0,1);U.uNight.value=1-clamp((el+.10)/.2,0,1);
  const S=U.uSun.value.set(Math.cos(a)*.85,Math.max(el,-.2),.42).normalize();const night=U.uNight.value;
  const u=this.mat.uniforms,C=(t,a,b,c)=>{t.value.setRGB(...a.map((v,i)=>lerp(v,lerp(b[i],c[i],hi),day)))};
  C(u.zen,[.004,.007,.018],[.15,.20,.34],[.10,.23,.54]);C(u.hor,[.022,.022,.035],[.92,.46,.22],[.52,.64,.78]);C(u.glow,[.0,.0,.0],[1.5,.62,.22],[.75,.66,.5]);
  const L=this.sun;if(day>.02){L.color.setRGB(1,lerp(.58,.93,hi),lerp(.30,.80,hi));L.intensity=lerp(1.6,4.1,hi)*clamp(el*7+.15,0,1);L.position.copy(S).multiplyScalar(200).add(focus)}else{L.color.setRGB(.55,.68,1);L.intensity=.22;L.position.set(-80,140,-90).add(focus)}
  // snap shadow frustum to texels to stop shimmering
  const t=140/L.shadow.mapSize.x;L.target.position.set(Math.round(focus.x/t)*t,0,Math.round(focus.z/t)*t);const off=L.position.clone().sub(focus);L.position.copy(L.target.position).add(off);
  this.hemi.color.copy(u.hor.value).lerp(u.zen.value,.5);this.hemi.intensity=lerp(.75,.8,day);
  this.scene.fog.color.copy(u.hor.value).multiplyScalar(.92);this.scene.fog.near=lerp(60,110,hi);this.scene.fog.far=lerp(620,1050,hi);
  if(Math.abs(hour-this.last)>.12){this.last=hour;const old=this.rt;this.rt=this.pm.fromScene(this.envScene,.0,.1,40);this.scene.environment=this.rt.texture;this.scene.environmentIntensity=lerp(1.5,.62,day);old?.dispose()}
 }}
