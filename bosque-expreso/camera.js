import * as T from './vendor/three.module.min.js';
import {V,PI,sin,cos,max,min,mix,smooth} from './kit.js';
import {loop,track} from './railway.js';

// Cada hito es distancia sobre la vía, posición de cámara y punto de interés.
// La vía y la cámara cierran la vuelta con la misma tangente.
const shots=[
  [ 3.3,  6.65,11.6,22.2,    .92,3.76,-1.8],
  [11,    9.4,10.75,13.3,    8.17,4.56,-2.1],
  [17,   10.2,13.15,10.7,   12.3,4.81,-3],
  [24,    9.8,20,5.5,       13.65,4.5,-7.3],
  [32,   10.7,25,3.4,       11.24,4.63,-11.38],
  [39,    6,32.5,6,          5.6,4.6,-10.2],
  [48,   -1,38,11.8,         -.4,3.9,-8.2],
  [56,   -7.3,31.4,8.1,     -7.4,4.03,-10.17],
  [64,   -9.2,23.7,4.6,    -13.7,4.4,-9.8],
  [72,   -8.6,18.4,6.3,    -14.98,4.7,-4.9],
  [79,   -4.1,13.6,12.4,    -9.34,4.8,-2],
  [85,    2.3,12,19.3,      -4.74,4,-1.45],
];
function follow(d) {
  const n=shots.length;
  d=(d-shots[0][0]+loop)%loop+shots[0][0];
  let i=0;
  while(i<n-1&&shots[i+1][0]<=d)i++;
  function at(j){const s=shots[(j+n)%n].slice();s[0]+=Math.floor(j/n)*loop;return s}
  const a=at(i-1),b=at(i),c=at(i+1),e=at(i+2);
  const span=c[0]-b[0],k=(d-b[0])/span;
  const point=j=>mix(b[j],c[j],k*k*(3-2*k))+k*(1-k)*span*((1-k)*(c[j]-a[j])/(c[0]-a[0])-k*(e[j]-b[j])/(e[0]-b[0]));
  return [V(point(1),point(2),point(3)),V(point(4),point(5),point(6))];
}

export function cameraRig(camera) {
  const aim=V(),offset=V(),sph=new T.Spherical();
  let mode=0, manual=false,init=false,angle=0,pitch=0,zoom=1;
  let fixed;
  function lock() {
    if(manual)return;
    manual=true;
    fixed=[camera.position.clone(),aim.clone()];
  }
  function pan(x,y) {
    lock();
    angle-=x*.0051;
    pitch-=y*.0038;
  }
  function scale(f){
    lock();
    zoom=max(.34,min(1.78,zoom*f));
  }
  function select(m){
    mode=m;
    manual=false;
    angle=pitch=0;
    zoom=1;
  }
  function update(dist,dt,aspect) {
    let [eye,center]=manual?fixed.map(p=>p.clone()):follow(mode===0?dist:3.3);
    if(!manual&&mode===2){eye.set(1.45,7.23,14.8);center.set(-.94,2.86,1.36)}
    if(!manual&&mode===3){eye.set(9.85,9.31,8.71);center.set(10.35,5.13,-3.15)}
    const portrait=smooth(1.36,.54,aspect);
    if(!manual) {
      const direction=eye.clone().sub(center);
      if(mode===0) {
        const front=track(dist-1.55);
        front.y=4.41;
        center.lerp(front,portrait*.808);
      }
      eye.copy(center).addScaledVector(direction,1+.33*portrait);
    }
    sph.setFromVector3(eye.sub(center));
    sph.theta=max(-.89,min(.89,sph.theta+angle));
    sph.phi=max(.16,min(1.33,sph.phi+pitch));
    sph.radius=max(5,min(59,sph.radius*zoom));
    const target=offset.setFromSpherical(sph).add(center);
    target.y=max(target.y,center.y+2.65);
    const ease=init?1-Math.exp(-dt*(manual?14:3.3)):1;
    init=true;
    camera.position.lerp(target,ease);
    aim.lerp(center,ease);
    camera.lookAt(aim);
    camera.updateMatrixWorld();
    return camera.position.distanceTo(aim);
  }
  return {update,pan,scale,select,get mode(){return mode},get manual(){return manual}};
}
