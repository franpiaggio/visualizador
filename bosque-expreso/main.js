import * as T from './vendor/three.module.min.js';
import {smooth,min,max,exp} from './kit.js';
import {landscape,stationAt,stationYaw,river} from './land.js';
import {railway,track,loop} from './railway.js';
import {createTrain} from './train.js';
import {createStation} from './station.js';
import {water} from './water.js';
import {garden} from './garden.js';
import {atmosphere} from './air.js';
import {optics} from './optics.js';
import {cameraRig} from './camera.js';
import {code,tokens,music} from './score.js';

const $=id=>document.getElementById(id);
const canvas=$('stage'), play=$('play'), body=document.body;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const small=matchMedia('(pointer:coarse)').matches || innerWidth<730;
const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false,powerPreference:'high-performance'});
const scene=new T.Scene();
const camera=new T.PerspectiveCamera(34,1,.16,170),rig=cameraRig(camera);
const film=optics(renderer,scene,small);
if(reduced)rig.select(1);

const lamps=railway(scene);
landscape(scene,small);
const station=createStation();
station.group.rotation.y=stationYaw;
station.group.position.copy(stationAt);
scene.add(station.group);
const train=createTrain(scene,track), stream=water(scene,small);
let beds=garden(scene,tokens(code));
const chimney=station.group.localToWorld(station.chimney.clone());
const air=atmosphere(scene,lamps,train,chimney,small);
const startAt=3.3;
air.prime(startAt);

let scale=1;
function resize(){
  const w=innerWidth,h=innerHeight;
  const ratio=min(devicePixelRatio,small?2:1.65,Math.sqrt((small?1500000:3600000)/(w*h)));
  film.resize(Math.round(w*ratio*scale),Math.round(h*ratio*scale));
  camera.aspect=w/h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize',resize);
resize();

let t=0,phase=0,night=0;
const levels={};
const decay={pad:1.1,drone:.75,sub:1.9,melody:5.6,arp:6,breath:.8,cloud:.87};
function strike(e) {
  const {kind,amp}=e;
  levels[kind]=max(amp,levels[kind]||0);
  const pos=beds.strike(e);
  air.burst(t,e,pos);
  if(kind==='sonar'||kind==='arp'&&!e.echo||kind==='sub'){
    const z=kind==='sub'?1.43:kind==='arp'?2.3+(e.midi%9)*.44:-2.35+(e.midi%7)*.88;
    stream.ring(river(z)+(e.midi%3-1)*.78,z,amp*(kind==='arp'? .38:1));
  }
}

let messageTimer,hideTimer;
function notice(message,delay=1700){
  clearTimeout(messageTimer);
  $('notice').textContent=message;
  if(delay)messageTimer=setTimeout(()=>$('notice').textContent='',delay);
}
function wake(){
  body.classList.remove('quiet');
  clearTimeout(hideTimer);
  hideTimer=setTimeout(()=>{
    if(audio.playing&&!body.classList.contains('show-editor'))body.classList.add('quiet');
  },3400);
}
function status(state) {
  const on=state==='playing',waiting=state==='loading';
  body.classList.toggle('playing',on);
  body.classList.toggle('loading',waiting);
  play.title=on?'Detener (espacio)':waiting?'Cancelar':'Reproducir (espacio)';
  play.setAttribute('aria-label',play.title);
  if(state==='error')notice('No se pudo iniciar Strudel. Revisá la conexión y volvé a intentar.',5200);
  else notice('');
  wake();
}
const audio=music(strike,status,notes=>{
  beds.dispose();
  beds=garden(scene,notes);
});

const names=['Seguir el tren','Viaducto','Orilla','Estación'];
function view(){
  rig.select(rig.manual?0:(rig.mode+1)%names.length);
  notice(names[rig.mode]);wake();
}
function editor(){
  const open=body.classList.toggle('show-editor');
  $('code').inert=!open;
  $('edit').setAttribute('aria-pressed',String(open));
  if(open)notice('Control + Enter para tocar los cambios',2600);
  wake();
}
async function full(){
  try {
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {notice('Pantalla completa no disponible')}
}

$('full').hidden=!document.fullscreenEnabled;
for(const [id,handle] of Object.entries({play:audio.toggle,view,edit:editor,full})){
  $(id).addEventListener('click',e=>{e.currentTarget.blur();handle();wake()});
}
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&body.classList.contains('show-editor')){editor();return}
  if(e.target.closest?.('#code') || e.ctrlKey || e.metaKey || e.altKey || e.repeat)return;
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();audio.toggle()}
  if(e.code==='KeyV')view();
  if(e.shiftKey&&e.code==='KeyC')editor();
  if(e.shiftKey&&e.code==='KeyF')full();
  if(e.shiftKey&&e.code==='KeyH'){clearTimeout(hideTimer);body.classList.toggle('quiet')}
});

const pointers=new Map();
const pointerSpan=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
let moved=0,pinch=0;
canvas.addEventListener('pointerdown',e=>{
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  moved=pointers.size===1?0:100;
  if(pointers.size===2)pinch=pointerSpan();
  wake();
});
canvas.addEventListener('pointermove',e=>{
  const last=pointers.get(e.pointerId);
  if(!last) {
    canvas.style.cursor=beds.pick(e.clientX,e.clientY,camera,false)?'pointer':'grab';
    return;
  }
  const dx=e.clientX-last.x,dy=e.clientY-last.y;
  last.x=e.clientX;last.y=e.clientY;
  moved+=Math.hypot(dx,dy);
  if(pointers.size===2){
    const span=pointerSpan();
    if(pinch>0&&span>0)rig.scale(pinch/span);
    pinch=span;
  } else if(moved>5) rig.pan(dx,dy);
});
canvas.addEventListener('pointerup',e=>{
  if(!pointers.delete(e.pointerId)||moved>5)return;
  const note=beds.pick(e.clientX,e.clientY,camera,e.pointerType!=='mouse');
  if(note&&audio.ready)audio.tap(note);
  else if(!audio.wanted)audio.toggle();
});
for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>pointers.delete(e.pointerId));
canvas.addEventListener('wheel',e=>{e.preventDefault();rig.scale(Math.exp(e.deltaY*.001));wake()},{passive:false});
window.addEventListener('pointermove',wake,{passive:true});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();notice('Se interrumpió el dibujo. Recuperando…',0)});
canvas.addEventListener('webglcontextrestored',()=>notice(''));

let previous=0,total=0,frames=0;
function frame(ms) {
  const elapsed=previous?(ms-previous)*.001:1/60;
  previous=ms;
  const dt=min(.1,elapsed);
  t+=dt;
  audio.draw();
  if(audio.playing)phase=((audio.cycles%32)+32)%32/32;
  const distance=(startAt+phase*loop)%loop;
  const dusk=smooth(.19,.52,phase)*(1-smooth(.64,.965,phase));
  night+=(dusk-night)*(1-exp(-2.4*dt));
  for(const k in levels)levels[k]*=exp(-(decay[k]||2.7)*dt);
  const warmth=min(1,night*.7+(levels.pad||0)*.64);
  train.update(distance,t,levels.sub||0,warmth);
  station.update(t,warmth);
  beds.update(t,dt,air.glow);
  air.update(t,distance,night,levels,dt);
  stream.update(t,levels.sub||0,night);
  const focus=rig.update(distance,dt,camera.aspect);
  film.draw(camera,focus,night,levels,rig.mode===2||rig.manual);
  if(elapsed<.45&&t>1){total+=elapsed;frames++}
  if(frames===60) {
    const avg=total/frames;
    const next=avg>.041?max(.58,scale-.14):avg<.019?min(1,scale+.07):scale;
    if(next!==scale){scale=next;resize()}
    frames=total=0;
  }
  requestAnimationFrame(frame);
}
frame(performance.now());
$('loading').hidden=true;
window.sceneReady=true;
if(window.startEarly)audio.toggle();
