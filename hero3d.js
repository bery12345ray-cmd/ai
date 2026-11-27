import * as THREE from 'three';
import {OrbitControls} from './vendor/OrbitControls.js';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';

const box=document.getElementById('c3d');
if(box){try{init()}catch(e){box.classList.add('fail');console.warn(e)}}

function init(){
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 box.appendChild(renderer.domElement);
 renderer.domElement.setAttribute('aria-label','3D 진묘수. 드래그해서 돌려볼 수 있어요');renderer.domElement.setAttribute('role','img');

 const scene=new THREE.Scene();
 const pm=new THREE.PMREMGenerator(renderer);
 scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
 scene.environmentIntensity=.4;

 const cam=new THREE.PerspectiveCamera(28,1,.1,100);
 cam.position.set(-3.9,2.6,8.4);

 scene.add(new THREE.HemisphereLight(0xffffff,0xc9d0e6,1.1));
 const key=new THREE.DirectionalLight(0xffffff,2.2);key.position.set(-3,6,4);key.castShadow=true;
 key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-3;key.shadow.camera.right=3;key.shadow.camera.top=3;key.shadow.camera.bottom=-3;key.shadow.radius=6;key.shadow.bias=-.0008;
 scene.add(key);
 const rim=new THREE.DirectionalLight(0xdfe4ff,1.2);rim.position.set(4,3,-4);scene.add(rim);

 const M=(c,o={})=>new THREE.MeshPhysicalMaterial(Object.assign({color:c,roughness:.36,clearcoat:.6,clearcoatRoughness:.25},o));
 const white=M(0xf6eee6,{roughness:.42,clearcoat:.45,sheen:.4,sheenColor:new THREE.Color(0xffffff)});
 const shade=M(0xeee7e1,{roughness:.5});
 const blue=M(0x8e9edd),blueD=M(0x7182cc),blueL=M(0xa6b3e8);
 const pink=M(0xf4a7bd,{roughness:.4}),pinkL=M(0xfbd3de,{roughness:.45}),dark=M(0x24212c,{roughness:.2,clearcoat:1}),gold=M(0xf3cf7a,{roughness:.3,metalness:.2});
 const g=new THREE.Group();scene.add(g);
 const add=(geo,mat,p,s,r)=>{const m=new THREE.Mesh(geo,mat);m.position.set(...p);if(s)m.scale.set(...s);if(r)m.rotation.set(...r);m.castShadow=true;m.receiveShadow=true;g.add(m);return m};
 const S=(r,seg=40)=>new THREE.SphereGeometry(r,seg,Math.round(seg*.75));

 // legs
 const leg=new THREE.CapsuleGeometry(.17,.22,8,20);
 for(const [x,z] of [[-.45,.34],[-.45,-.34],[.7,.34],[.7,-.34]])add(leg,blue,[x,.3,z]);
 // body
 add(new THREE.CapsuleGeometry(.62,.95,16,48),white,[.18,.98,0],[1,1,.98],[0,0,Math.PI/2]);
 // cloud ridge on the back and a cloud tail
 [[-.05,1.55,.18,.2],[.3,1.58,.2,-.15],[.62,1.55,.19,.12],[.92,1.45,.17,-.1],[.2,1.52,.17,-.3],[.55,1.5,.16,.3]].forEach(([x,y,r,z])=>add(S(r),white,[x,y,z]));
 [[1.38,1.12,0,.22],[1.5,1.32,.1,.16],[1.5,.95,-.08,.15]].forEach(([x,y,z,r])=>add(S(r),white,[x,y,z]));
 // blossoms on both flanks
 const petal=S(.075,20);
 const flower=(x,y,side,sc=1)=>{const f=new THREE.Group();for(let i=0;i<5;i++){const a=i/5*Math.PI*2,m=new THREE.Mesh(petal,i%2?pink:pinkL);m.position.set(Math.cos(a)*.085,Math.sin(a)*.085,0);m.scale.set(1,1,.35);f.add(m)}const c=new THREE.Mesh(S(.035,16),gold);c.position.z=.02;f.add(c);f.position.set(x,y,side*.6);f.scale.setScalar(sc);if(side<0)f.rotation.y=Math.PI;g.add(f)};
 for(const s of [1,-1]){flower(.62,1.12,s,1.15);flower(.95,.86,s,.9);flower(.4,.72,s,.8);flower(1.08,1.2,s,.7)}
 // swirl on each shoulder
 const pts=[];for(let i=0;i<=60;i++){const t=i/60,a=t*Math.PI*3.1,r=.04+.3*t;pts.push(new THREE.Vector3(Math.cos(a)*r,Math.sin(a)*r,0))}
 const swirl=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),120,.075,14,false);
 for(const s of [1,-1]){const m=add(swirl,white,[-.25,1.0,s*.66]);if(s<0)m.rotation.y=Math.PI}
 // mane: cloud collar behind the head
 for(let i=0;i<11;i++){const a=-.35+i/10*(Math.PI+.7),r=.56;add(S(i%2?.24:.28),white,[-.52,1.15+Math.sin(a)*r*.95,Math.cos(a)*r])}
 for(let i=0;i<7;i++){const a=.1+i/6*(Math.PI-.2);add(S(.2),shade,[-.32,1.15+Math.sin(a)*.5,Math.cos(a)*.5])}
 // head
 add(S(.5,48),blue,[-.98,1.22,0],[1.05,.93,.95]);
 add(S(.31,40),blueL,[-1.4,1.08,0],[1.12,.82,.92]);
 add(S(.16),white,[-.86,1.66,.05]);add(S(.13),white,[-.7,1.62,-.12]);
 // horn: a blue flame-like antler
 const hc=new THREE.CatmullRomCurve3([new THREE.Vector3(-1.02,1.55,0),new THREE.Vector3(-1.0,1.82,0),new THREE.Vector3(-.86,2.02,0),new THREE.Vector3(-.64,2.1,0)]);
 add(new THREE.TubeGeometry(hc,40,.075,12,false),blueD,[0,0,0]);add(S(.075,16),blueD,[-.64,2.1,0]);
 const hb=new THREE.CatmullRomCurve3([new THREE.Vector3(-1.0,1.78,0),new THREE.Vector3(-1.14,1.94,0),new THREE.Vector3(-1.2,2.08,0)]);
 add(new THREE.TubeGeometry(hb,20,.06,12,false),blueD,[0,0,0]);add(S(.06,16),blueD,[-1.2,2.08,0]);
 const hb2=new THREE.CatmullRomCurve3([new THREE.Vector3(-.9,1.96,0),new THREE.Vector3(-.86,2.16,0),new THREE.Vector3(-.92,2.28,0)]);
 add(new THREE.TubeGeometry(hb2,20,.05,12,false),blueD,[0,0,0]);add(S(.05,16),blueD,[-.92,2.28,0]);
 // face on both sides
 const smile=new THREE.TorusGeometry(.12,.018,10,24,Math.PI*.8);
 for(const s of [1,-1]){
  add(S(.06,20),dark,[-1.17,1.34,s*.39],[1,1.45,.55]);
  add(S(.018,10),M(0xffffff),[-1.19,1.37,s*.425]);
  add(S(.09,20),pinkL,[-1.06,1.12,s*.42],[1,.6,.3]);
  const sm=add(smile,dark,[-1.47,1.02,s*.22]);sm.rotation.set(0,s>0?-.5:Math.PI+.5,Math.PI*1.1);
  add(S(.025,10),dark,[-1.73,1.12,s*.07]);
 }

 // stone pedestal with a lotus-brick top
 const cv=document.createElement('canvas');cv.width=cv.height=1024;const x=cv.getContext('2d');
 x.fillStyle='#aab4d6';x.fillRect(0,0,1024,1024);
 x.translate(512,512);x.strokeStyle='#8e9ac6';x.lineWidth=6;
 for(const r of [470,400,180]){x.beginPath();x.arc(0,0,r,0,Math.PI*2);x.stroke()}
 x.fillStyle='#bcc5e2';
 for(let i=0;i<16;i++){x.save();x.rotate(i/16*Math.PI*2);x.beginPath();x.moveTo(0,-190);x.bezierCurveTo(-60,-260,-40,-360,0,-395);x.bezierCurveTo(40,-360,60,-260,0,-190);x.fill();x.stroke();x.restore()}
 x.setLineDash([6,18]);x.beginPath();x.arc(0,0,435,0,Math.PI*2);x.stroke();
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 const stone=M(0x7d88b8,{roughness:.85,clearcoat:0});
 const ped=new THREE.Mesh(new THREE.CylinderGeometry(2.0,2.12,.34,96),[stone,M(0xffffff,{map:tex,roughness:.8,clearcoat:0}),stone]);
 ped.position.y=-.17;ped.receiveShadow=true;scene.add(ped);
 const lip=new THREE.Mesh(new THREE.TorusGeometry(2.0,.04,12,96),M(0x9aa5d0,{roughness:.6}));lip.rotation.x=Math.PI/2;lip.position.y=.0;scene.add(lip);
 g.position.y=.08;

 const ctl=new OrbitControls(cam,renderer.domElement);
 ctl.target.set(0,.75,0);ctl.enableZoom=false;ctl.enablePan=false;ctl.enableDamping=true;ctl.dampingFactor=.08;
 ctl.autoRotate=true;ctl.autoRotateSpeed=.9;ctl.minPolarAngle=.75;ctl.maxPolarAngle=1.62;ctl.rotateSpeed=.8;
 let idle=null;ctl.addEventListener('start',()=>{ctl.autoRotate=false;clearTimeout(idle);box.classList.add('used')});ctl.addEventListener('end',()=>{idle=setTimeout(()=>ctl.autoRotate=true,3500)});
 ctl.update();

 const size=()=>{const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=28;cam.zoom=w/h<1?Math.max(.62,w/h*.95):1;cam.updateProjectionMatrix()};
 const ro=new ResizeObserver(size);ro.observe(box);size();

 let vis=true;new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(box);
 const clock=new THREE.Clock();
 g.scale.setScalar(.001);let grow=0;
 renderer.setAnimationLoop(()=>{
  if(!vis)return;const t=clock.getElapsedTime();
  grow=Math.min(1,grow+.025);const e=1-Math.pow(1-grow,3);g.scale.setScalar(.001+e*.999);g.rotation.y=(1-e)*-2.2;
  g.position.y=.08+Math.sin(t*1.6)*.05;
  ctl.update();renderer.render(scene,cam);
 });
 box.classList.add('ready');
}
