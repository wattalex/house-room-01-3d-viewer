import * as THREE from 'three';
const el=document.getElementById('view'),st=document.getElementById('status');
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(78,innerWidth/innerHeight,.01,100);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
el.appendChild(renderer.domElement);
let yaw=1.57+Math.PI,pitch=0,fov=78;
function draw(){
pitch=THREE.MathUtils.clamp(pitch,-1.50,1.50);
const c=Math.cos(pitch);
camera.lookAt(new THREE.Vector3(Math.sin(yaw)*c,Math.sin(pitch),-Math.cos(yaw)*c));
camera.fov=fov;camera.updateProjectionMatrix();renderer.render(scene,camera);
}
new THREE.TextureLoader().load('./Camera_01_PANORAMA_360.png',t=>{
t.colorSpace=THREE.SRGBColorSpace;
const g=new THREE.SphereGeometry(10,64,48);g.scale(-1,1,1);
const m=new THREE.MeshBasicMaterial({map:t,side:THREE.FrontSide});
scene.add(new THREE.Mesh(g,m));
st.textContent='Panoramă încărcată';
console.info('HOUSE360_READY');
draw();
setTimeout(()=>st.hidden=true,3000);
},undefined,e=>{st.textContent='Eroare la încărcare';console.error(e)});
function preset(k){
if(k==='window'){yaw=1.57+Math.PI;pitch=0;fov=78;}
if(k==='door'){yaw=1.57;pitch=0;fov=78;}
if(k==='ceiling')pitch=1.25;
if(k==='left')yaw-=.38;
if(k==='right')yaw+=.38;
if(k==='up')pitch+=.20;
if(k==='down')pitch-=.20;
if(k==='zoomin')fov=Math.max(35,fov-8);
if(k==='zoomout')fov=Math.min(98,fov+8);
if(k==='reset'){yaw=1.57+Math.PI;pitch=0;fov=78;}
draw();
}
document.querySelectorAll('button[data-key]').forEach(b=>b.addEventListener('click',()=>preset(b.dataset.key)));
let pressed=false,lastX=0,lastY=0;
el.addEventListener('pointerdown',e=>{pressed=true;lastX=e.clientX;lastY=e.clientY;el.setPointerCapture(e.pointerId)});
el.addEventListener('pointermove',e=>{if(!pressed)return;yaw+=(e.clientX-lastX)*.005;pitch-=(e.clientY-lastY)*.005;lastX=e.clientX;lastY=e.clientY;draw();});
el.addEventListener('pointerup',()=>pressed=false);
el.addEventListener('pointercancel',()=>pressed=false);
el.addEventListener('wheel',e=>{e.preventDefault();fov=THREE.MathUtils.clamp(fov+Math.sign(e.deltaY)*4,35,98);draw()},{passive:false});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);draw();});
draw();