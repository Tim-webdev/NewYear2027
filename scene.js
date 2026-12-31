"use strict";
/* Happy New Year 2027 in 3D. drawAt(t) renders any instant, so it can be exported frame by frame. */
const DUR=18,BURST=3.6,W=window.EXPORT?1080:720,H=window.EXPORT?1920:1280;
const sat=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{x=sat((x-a)/(b-a));return x*x*(3-2*x)};
const mix=(a,b,t)=>a+(b-a)*t;
const back=x=>{x=sat(x)-1;return 1+x*x*(2.7*x+1.7)};          // overshoot and settle
function rng(seed){return(a=0,b=1)=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return a+(b-a)*((t^t>>>14)>>>0)/4294967296}}

const renderer=new THREE.WebGLRenderer({canvas:document.getElementById("c"),antialias:true,preserveDrawingBuffer:!!window.EXPORT});
renderer.setSize(W,H,false);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x02030c);
scene.fog=new THREE.FogExp2(0x07071c,.0062);
const camera=new THREE.PerspectiveCamera(56,W/H,.1,700);

/* ---------- studio reflections for the gold ---------- */
{const env=new THREE.Scene();env.background=new THREE.Color(0x0b0a18);
 const panel=(c,k,x,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)};
 panel(0xfff2d0,5,0,9,5,14,4);panel(0xff2e88,3,-10,1,2,4,14);panel(0x25c8ff,3,10,1,2,4,14);panel(0xffa030,2.5,0,-7,7,16,3);panel(0xffffff,3,6,5,9,3,3);
 scene.environment=new THREE.PMREMGenerator(renderer).fromScene(env,.03).texture;}
scene.add(new THREE.HemisphereLight(0x5566aa,0x100808,.5));
const sun=new THREE.DirectionalLight(0xffe2b0,.9);sun.position.set(5,20,20);scene.add(sun);

/* ---------- solid 3D lettering ---------- */
const font=new THREE.FontLoader().parse(window.FONT);
const metal=(color,glow,k)=>new THREE.MeshStandardMaterial({color,metalness:1,roughness:.2,emissive:glow,emissiveIntensity:k,envMapIntensity:1.35,fog:false});
const gold=[metal(0xffc54a,0xff8a00,.22),metal(0xb86a12,0xff5a00,.12)];
const pink=[metal(0xffd0e4,0xff1e78,.55),metal(0xc01c66,0xff1e78,.35)];
const ice=[metal(0xd8f6ff,0x18bfff,.55),metal(0x1678a8,0x18bfff,.3)];
function word(text,size,depth,mats,y,maxWidth){
 const group=new THREE.Group(),letters=[];let x=0;
 for(const ch of text){
  if(ch===" "){x+=size*.45;continue}
  const g=new THREE.TextGeometry(ch,{font,size,height:depth,curveSegments:10,bevelEnabled:true,bevelThickness:size*.05,bevelSize:size*.028,bevelSegments:4});
  g.computeBoundingBox();const b=g.boundingBox,w=b.max.x-b.min.x;
  g.translate(-(b.min.x+w/2),-size/2,-depth/2);
  const m=new THREE.Mesh(g,mats);m.userData.x=x+w/2;x+=w+size*.13;group.add(m);letters.push(m);
 }
 const total=x-size*.13;for(const m of letters){m.userData.x-=total/2;m.position.x=m.userData.x}
 group.position.y=y;group.scale.setScalar(Math.min(1,maxWidth/total));scene.add(group);
 return{group,letters};
}
const happy=word("HAPPY",3.2,.9,pink,19.6,14);
const newyear=word("NEW YEAR",2.5,.7,pink,15.9,14.5);
const welcome=word("WELCOME TO",1.35,.4,ice,12.9,12);
const year=word("2027",5.4,2,gold,8.4,15.4);
const counts=["3","2","1"].map(n=>word(n,8,2.4,gold,9,20));

/* ---------- city ---------- */
function windows(seed){
 const c=document.createElement("canvas");c.width=64;c.height=128;const g=c.getContext("2d"),r=rng(seed);
 g.fillStyle="#000";g.fillRect(0,0,64,128);
 for(let y=4;y<124;y+=8)for(let x=4;x<60;x+=8){const k=r();if(k>.66){g.fillStyle=k>.95?"#53d6ff":k>.92?"#ff5fa0":k>.78?"#ffc468":"#7a5a30";g.fillRect(x,y,4,5)}}
 const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;return t;
}
{const mats=[1,2,3,4,5,6].map(s=>new THREE.MeshStandardMaterial({color:0x0b0e1c,roughness:.6,metalness:.3,emissive:0xffffff,emissiveMap:windows(s*17),emissiveIntensity:1.1,envMapIntensity:.25}));
 const r=rng(42),trim=[0xff2e88,0x25c8ff,0xffa030,0x9a5cff].map(c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(1.6)}));
 const add=(x,z,w,h,d,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mats[i%6]);m.position.set(x,h/2,z);scene.add(m);
  if(r()>.45){const s=new THREE.Mesh(new THREE.BoxGeometry(w+.15,.16,d+.15),trim[i%4]);s.position.set(x,h+.08,z);scene.add(s)}
  if(r()>.7){const s=new THREE.Mesh(new THREE.BoxGeometry(.14,h*.8,.14),trim[(i+1)%4]);s.position.set(x-Math.sign(x)*w/2,h*.45,z+d/2);scene.add(s)}};
 let i=0;
 for(const side of[-1,1])for(let z=62;z>-90;z-=9){const w=r(5,9);add(side*(11+w/2+r(0,2)),z,w,r(6,20),r(5,8),i++)}
 for(let x=-70;x<=70;x+=8){add(x+r(-2,2),r(-135,-105),r(5,8),r(8,30),6,i++)}
}

/* ---------- wet street with real reflections ---------- */
const wet={
 uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},time:{value:0}},
 vertexShader:`uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 vW;
 void main(){vUv=textureMatrix*vec4(position,1.);vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float time;varying vec4 vUv;varying vec3 vW;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
 float rings(vec2 p){vec2 i=floor(p),f=fract(p)-.5;float ph=fract(time*.9+h(i));float d=length(f)-ph*.48;return sin(d*60.)*exp(-d*d*500.)*(1.-ph);}
 void main(){
  vec2 p=vW.xz;float pool=smoothstep(.38,.62,n(p*.16)*.65+n(p*.53)*.35);
  float grit=n(p*7.);float rough=mix(1.,.16,pool);
  vec2 d=vec2(n(p*1.7+time*.35)-.5,n(p*1.7-time*.3+9.)-.5)*.012+(vec2(grit,n(p*9.+3.))-.5)*.018*rough+rings(p*.9)*.012*pool+rings(p*1.4+4.3)*.01*pool;
  vec2 uv=vUv.xy/vUv.w+d;vec3 c=vec3(0.);
  for(int k=-4;k<=4;k++){float f=float(k);c+=texture2D(tDiffuse,uv+vec2(f*.0007*rough,f*.0085*rough+f*.0006)).rgb;}
  c/=9.;
  vec3 v=normalize(cameraPosition-vW);float fres=.3+.6*pow(1.-clamp(v.y,0.,1.),2.);
  vec3 base=vec3(.006,.008,.018)*(.5+grit);
  float line=step(abs(p.x),.12)*step(.5,fract(p.y*.18))+step(abs(abs(p.x)-8.6),.1);
  c=base+c*fres*mix(.6,1.,pool)+line*vec3(.11,.095,.06);
  float dist=length(cameraPosition-vW);c=mix(c,vec3(.003,.003,.018),1.-exp(-dist*dist*.00004));
  gl_FragColor=vec4(c,1.);}`};
const ground=new THREE.Reflector(new THREE.PlaneGeometry(600,600),{textureWidth:W/2,textureHeight:H/2,shader:wet,clipBias:.003});
ground.rotation.x=-Math.PI/2;scene.add(ground);

/* ---------- glowing particles ---------- */
const spriteMap=(()=>{const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
 q.addColorStop(0,"#fff");q.addColorStop(.25,"rgba(255,255,255,.85)");q.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
function cloud(n,size){
 const g=new THREE.BufferGeometry();
 g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(n*3),3));
 g.setAttribute("color",new THREE.BufferAttribute(new Float32Array(n*3),3));
 const p=new THREE.Points(g,new THREE.PointsMaterial({size,map:spriteMap,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
 p.frustumCulled=false;scene.add(p);
 let i=0;
 return{begin(){i=0},put(x,y,z,c,a){if(i>=n)return;g.attributes.position.setXYZ(i,x,y,z);g.attributes.color.setXYZ(i,c.r*a,c.g*a,c.b*a);i++},
  end(){g.setDrawRange(0,i);g.attributes.position.needsUpdate=true;g.attributes.color.needsUpdate=true}};
}
const HUES=[0xffb52e,0xff2e78,0x25c8ff,0x6dff57,0x9a5cff,0xff6a1a].map(c=>new THREE.Color(c));
const WHITE=new THREE.Color(0xfff2d8);

/* ---------- fireworks ---------- */
const shells=[];
{const add=(t,x,y,z,v,a,b,n)=>shells.push({t,x,y,z,v,a,b,n});
 const g=HUES[0];
 add(BURST,0,13,-14,30,g,WHITE,520);add(BURST+.2,-13,22,-35,24,HUES[1],g,300);add(BURST+.4,14,20,-30,24,HUES[2],WHITE,300);add(BURST+.65,0,30,-50,34,HUES[4],HUES[1],380);
 const r=rng(77);let t=4.8,k=0;
 while(t<17){const a=HUES[r(0,6)|0];add(t,(k%2?-1:1)*r(4,26),r(14,42),r(-80,-18),r(15,28),a,k%3?HUES[r(0,6)|0]:WHITE,240);t+=t>14?r(.14,.28):r(.3,.55);k++}
 for(let i=0;i<5;i++)add(.3+i*.6,(i%2?-1:1)*r(10,30),r(18,34),r(-90,-60),12,HUES[(i*2+1)%6],WHITE,130);
 shells.forEach((s,i)=>{const q=rng(i*1013+5);s.p=Array.from({length:s.n},(_,j)=>{const a=q(0,6.2832),u=q(-1,1),w=Math.sqrt(1-u*u),v=s.v*(j%4?q(.9,1.05):q(.35,.65));return[Math.cos(a)*w*v,u*v,Math.sin(a)*w*v,q()]})})}
const fire=cloud(90000,.75),flare=cloud(60,13);
const lamp=new THREE.PointLight(0xffaa44,0,90,2);lamp.position.set(0,13,7);scene.add(lamp);
function fireworks(t){
 fire.begin();flare.begin();
 for(const s of shells){
  const age=t-s.t;
  if(age<0){const u=1+age/.9;if(u<0||s.n<200)continue;
   for(let i=0;i<20;i++){const v=u-i*.014;if(v<0)break;fire.put(s.x+Math.sin(v*11+s.x)*.3,s.y*(1-(1-v)*(1-v)),s.z,HUES[0],1-i/20)}continue}
  if(age>2.6)continue;
  if(age<.45)flare.put(s.x,s.y,s.z,s.a,.8*(1-age/.45));
  const fade=(1-age/2.6)**1.6,k=1.9;
  s.p.forEach(([vx,vy,vz,ph],j)=>{
   const c=j%4?s.a:s.b;
   for(let q=0;q<9;q++){
    const a=age-q*.028;if(a<0)break;
    if(!q&&age>1.2&&(t*7+ph*13)%1<.4)continue;
    const e=(1-Math.exp(-k*a))/k;
    fire.put(s.x+vx*e,s.y+vy*e-4.2*(a-e)/k,s.z+vz*e,c,fade*(q?.55*(1-q/9):1.5));
   }
  });
 }
 fire.end();flare.end();
}

/* ---------- rain, confetti, dust of gold ---------- */
const rain=(()=>{const n=1400,a=new Float32Array(n*6),g=new THREE.BufferGeometry(),r=rng(8);
 const d=Array.from({length:n},()=>[r(-30,30),r(0,40),r(-30,70),r(22,34)]);
 g.setAttribute("position",new THREE.BufferAttribute(a,3));
 const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x8aa4ff,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false}));
 m.frustumCulled=false;scene.add(m);
 return t=>{d.forEach(([x,y,z,v],i)=>{const h=((y-t*v)%40+40)%40;a.set([x,h,z,x-.08,h+.8,z],i*6)});g.attributes.position.needsUpdate=true}})();
const CONFETTI=420,conf=new THREE.InstancedMesh(new THREE.PlaneGeometry(.32,.18),new THREE.MeshStandardMaterial({metalness:.8,roughness:.25,side:THREE.DoubleSide,emissive:0x553311}),CONFETTI);
const confData=(()=>{const r=rng(55);return Array.from({length:CONFETTI},(_,i)=>{conf.setColorAt(i,HUES[i%3?0:r(0,6)|0]);return[r(-14,14),r(24,62),r(-9,14),r(2.2,4.2),r(0,6.3),r(2,7)]})})();
conf.frustumCulled=false;scene.add(conf);
const dummy=new THREE.Object3D();
function confetti(t){
 conf.visible=t>BURST;const a=t-BURST;
 confData.forEach(([x,y,z,v,ph,spin],i)=>{dummy.position.set(x+Math.sin(a*1.7+ph),((y-a*v)%34+34)%34,z+Math.cos(a+ph));dummy.rotation.set(a*spin+ph,a*spin*.6,ph);dummy.updateMatrix();conf.setMatrixAt(i,dummy.matrix)});
 conf.instanceMatrix.needsUpdate=true;
}
const spark=cloud(1800,.34),sparkData=(()=>{const r=rng(2027);return Array.from({length:1800},()=>[r(-8,8),r(5.5,11.5),r(-1.5,1.8),r(0,6.3),r(10,34),r(0,.5)])})();
const shock=new THREE.Mesh(new THREE.TorusGeometry(1,.035,8,128),new THREE.MeshBasicMaterial({color:new THREE.Color(0xffc86a).multiplyScalar(3),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
shock.position.set(0,8.4,0);scene.add(shock);
const halo=[0xff2e88,0xffb52e,0x25c8ff].map((c,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(10+i*.9,.05,8,160),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(2),fog:false}));m.position.set(0,12,-7-i);scene.add(m);return m});
const beams=[-1,1,-1,1].map((s,i)=>{const g=new THREE.CylinderGeometry(11,.3,200,24,1,true);g.translate(0,100,0);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:HUES[[1,2,4,0][i]],transparent:true,opacity:.025,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
 m.position.set(s*(16+i*5),0,-55-i*6);scene.add(m);return m});

/* ---------- film finish ---------- */
const composer=new THREE.EffectComposer(renderer,new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:4}));
composer.addPass(new THREE.RenderPass(scene,camera));
composer.addPass(new THREE.UnrealBloomPass(new THREE.Vector2(W/2,H/2),.75,.45,.86));
const finish=new THREE.ShaderPass({
 uniforms:{tDiffuse:{value:null},flash:{value:0},fade:{value:1}},
 vertexShader:"varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
 fragmentShader:`uniform sampler2D tDiffuse;uniform float flash,fade;varying vec2 v;
 void main(){vec2 o=(v-.5)*dot(v-.5,v-.5)*.012;
  vec3 c=vec3(texture2D(tDiffuse,v+o).r,texture2D(tDiffuse,v).g,texture2D(tDiffuse,v-o).b)+flash;
  c*=.8;c*=1.-.75*dot(v-.5,v-.5);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2))*fade,1.);}`});
composer.addPass(finish);

/* ---------- direction ---------- */
function drawAt(t){
 const a=t-BURST;
 /* camera: glide down the street, punch back at midnight, then sweep around the lettering */
 const glide=smooth(0,BURST,t),pull=smooth(BURST,BURST+2.2,t),orbit=smooth(6.8,9,t);
 const yaw=Math.sin((t-6.8)*.55)*.19*orbit;
 let dist=mix(mix(58,42,glide),36,pull)-smooth(10,DUR,t)*1.5;
 camera.position.set(Math.sin(yaw)*dist,mix(mix(13,4,glide),3.6+Math.sin(t*.4)*.6,pull),Math.cos(yaw)*dist);
 const shake=a>0?Math.exp(-a*4)*.7:0;
 camera.position.x+=Math.sin(t*71)*shake;camera.position.y+=Math.cos(t*83)*shake;
 camera.lookAt(0,mix(9,11.2,pull),0);

 counts.forEach((c,i)=>{const u=t/1.2-i;c.group.visible=u>=0&&u<1;if(!c.group.visible)return;
  const m=c.letters[0],inn=back(u/.45),out=smooth(.72,1,u);
  m.position.z=mix(-70,0,inn)+out*out*46;m.rotation.y=(1-inn)*4.2+out*.5;m.rotation.x=(1-inn)*-.8});

 year.group.visible=a>=0;
 year.letters.forEach((m,i)=>{const u=(a-.05-i*.16)/.9,k=back(u);m.visible=u>0;
  m.position.set(m.userData.x,(1-k)*16,(1-k)*-30);m.rotation.set((1-k)*3,(1-k)*(i%2?-5:5)+Math.sin(t*1.6+i*.8)*.09,0);
  m.scale.setScalar(Math.max(.001,smooth(0,.3,u)*(1+.025*Math.sin(t*4-i))))});
 const fly=(w,start,gap)=>w.letters.forEach((m,i)=>{const u=(a-start-i*gap)/.75,k=back(u);m.visible=u>0;
  m.position.set(m.userData.x,(1-k)*-3+Math.sin(t*2+i*.6)*.1,(1-k)*30);m.rotation.set((1-k)*-4.7,Math.sin(t*1.3+i*.5)*.1,0);m.scale.setScalar(Math.max(.001,smooth(0,.35,u)))});
 fly(happy,1.5,.11);fly(newyear,2.2,.09);fly(welcome,3.3,.06);

 spark.begin();
 if(a>=0)sparkData.forEach(([x,y,z,ph,rad,delay],i)=>{
  const u=smooth(delay,delay+1.3,a),orbitR=rad*(1-u)+(u>.99?.0:0),ang=ph+a*4*(1-u);
  const settle=smooth(1.3,2.4,a),drift=settle*(1.5+rad*.06);
  spark.put(x+Math.cos(ang)*orbitR+Math.sin(t+ph*3)*drift,y+Math.sin(ang)*orbitR*.7+Math.cos(t*.8+ph*5)*drift,z+Math.sin(ang*1.3)*orbitR+drift*Math.sin(ph*7),i%5?HUES[0]:WHITE,(1.3-settle)*(.6+.4*Math.sin(t*9+i)));
 });
 spark.end();
 const ring=sat(a/.9);shock.visible=a>0&&ring<1;shock.scale.setScalar(1+ring*34);shock.material.opacity=1-ring;
 halo.forEach((m,i)=>{const k=back((a-.8-i*.2)/1);m.visible=a>.8+i*.2;m.scale.setScalar(Math.max(.001,k));m.rotation.set(Math.sin(t*.5+i*2)*.22,Math.sin(t*.7+i*2)*.3,0)});
 beams.forEach((m,i)=>{m.visible=a>0;m.rotation.z=Math.sin(t*.7+i*1.9)*.45;m.rotation.x=Math.sin(t*.5+i)*.15});
 lamp.intensity=a>0?1.2+5*Math.exp(-a*2):0;

 fireworks(t);rain(t);confetti(t);
 wet.uniforms.time.value=t;ground.material.uniforms.time.value=t;
 finish.uniforms.flash.value=a>0?Math.exp(-a*8)*1.6:0;
 finish.uniforms.fade.value=smooth(0,.3,t)*(window.EXPORT?1-smooth(DUR-.5,DUR,t):1);
 composer.render();
}
