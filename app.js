import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

const root=document.getElementById('viewport');
const status=document.getElementById('loading');
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.setSize(root.clientWidth,root.clientHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.25;
renderer.setClearColor(0x192020);
root.appendChild(renderer.domElement);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x192020);
const camera=new THREE.PerspectiveCamera(82,root.clientWidth/root.clientHeight,.02,60);
camera.up.set(0,1,0);
// Blender room coordinates: x across the room, y toward the front window, z height.
// GLB conversion: (x,z,-y). Initial viewpoint is within the room, about eye level.
const HOME=new THREE.Vector3(0,1.48,-2.72);
camera.position.copy(HOME);
let yaw=0,pitch=0,fov=82;
const light=new THREE.HemisphereLight(0xfff8e9,0x8d8072,3.0);
scene.add(light);
const ambient=new THREE.AmbientLight(0xffffff,.70);
scene.add(ambient);
const sun=new THREE.DirectionalLight(0xfff0d7,1.6);
sun.position.set(1.5,5,-3.5);
scene.add(sun);
function updateLook(){
 pitch=THREE.MathUtils.clamp(pitch,-1.49,1.49);
 const cp=Math.cos(pitch);
 const direction=new THREE.Vector3(Math.sin(yaw)*cp,Math.sin(pitch),-Math.cos(yaw)*cp);
 camera.lookAt(camera.position.clone().add(direction));
 camera.fov=fov;camera.updateProjectionMatrix();
 render();
}
let ready=false;
function render(){if(ready)renderer.render(scene,camera);}
const loader=new GLTFLoader();
loader.load('./Camera_01_3D.glb',gltf=>{
 const model=gltf.scene;
 let meshes=0;
 model.traverse(o=>{
  if(!o.isMesh)return;
  meshes++;
  const mats=Array.isArray(o.material)?o.material:[o.material];
  // Blender boards are frequently one-sided surfaces. Display both faces from inside.
  for(const m of mats){
   m.side=THREE.DoubleSide;
   m.needsUpdate=true;
   if(m.isMeshStandardMaterial){m.roughness=Math.max(.50,m.roughness);m.metalness=Math.min(m.metalness,.4);}
  }
  o.frustumCulled=false;
 });
 scene.add(model);
 ready=true;
 updateLook();
 status.textContent='3D încărcat';
 status.style.background='#1c483cdd';
 setTimeout(()=>{status.hidden=true;},4500);
 console.info('HOUSE3D_READY',meshes);
},e=>{
 if(e.total>0)status.textContent='Se încarcă: '+Math.floor(e.loaded/e.total*100)+'%';
},err=>{
 status.textContent='Nu am putut deschide modelul 3D.';
 status.style.background='#802f30';
 console.error('HOUSE3D_ERROR',err);
});
function reset(){camera.position.copy(HOME);yaw=0;pitch=0;fov=82;updateLook();}
function preset(name){
 switch(name){
  case 'window':yaw=0;pitch=0;fov=82;break;
  case 'door':yaw=Math.PI;pitch=0;fov=82;break;
  case 'ceiling':yaw=0;pitch=1.30;fov=82;break;
  case 'roof':yaw=1.2;pitch=.83;fov=82;break;
  case 'left':yaw-=.38;break;
  case 'right':yaw+=.38;break;
  case 'up':pitch+=.23;break;
  case 'down':pitch-=.23;break;
  case 'zoom-in':fov=Math.max(36,fov-8);break;
  case 'zoom-out':fov=Math.min(99,fov+8);break;
  case 'reset':reset();return;
 }
 updateLook();
}
document.querySelectorAll('#controls button').forEach(b=>b.addEventListener('click',()=>{
 preset(b.dataset.view);
 document.querySelectorAll('#controls button').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));
}));
let pressed=false,lastX=0,lastY=0;
root.addEventListener('pointerdown',e=>{
 pressed=true;lastX=e.clientX;lastY=e.clientY;
 root.setPointerCapture(e.pointerId);
});
root.addEventListener('pointermove',e=>{
 if(!pressed)return;
 yaw+=(e.clientX-lastX)*.0052;
 pitch-=(e.clientY-lastY)*.0052;
 lastX=e.clientX;lastY=e.clientY;updateLook();
});
root.addEventListener('pointerup',()=>pressed=false);
root.addEventListener('pointercancel',()=>pressed=false);
root.addEventListener('wheel',e=>{
 e.preventDefault();
 fov=THREE.MathUtils.clamp(fov+Math.sign(e.deltaY)*3.0,36,99);
 updateLook();
},{passive:false});
window.addEventListener('keydown',e=>{
 if(e.target?.tagName==='BUTTON')return;
 const keys={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down','+':'zoom-in','-':'zoom-out',Escape:'reset'};
 if(keys[e.key]){e.preventDefault();preset(keys[e.key]);}
});
window.addEventListener('resize',()=>{
 camera.aspect=root.clientWidth/root.clientHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(root.clientWidth,root.clientHeight);
 render();
});
const requestedView=new URLSearchParams(window.location.search).get('view');
if(['door','window','ceiling','roof'].includes(requestedView))preset(requestedView);
else updateLook();