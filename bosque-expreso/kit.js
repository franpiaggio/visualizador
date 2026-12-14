import * as T from './vendor/three.module.min.js';

export const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
export const {sin,cos,PI,abs,sqrt,exp,pow,max,min,floor} = Math;
export const tau = PI*2;
export const sat = x => max(0,min(1,x));
export const mix = (a,b,t) => a+(b-a)*t;
export function smooth(a,b,t) {
  const k = sat((t-a)/(b-a));
  return k*k*(3-2*k);
}

export function random(seed) {
  return () => (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
}
export const choose = (r, colors) => colors[floor(colors.length*r())];
export const tint = (color, amount) => new T.Color(color).multiplyScalar(amount);

const box = new T.BoxGeometry(), rock = new T.DodecahedronGeometry(.5), orb = new T.IcosahedronGeometry(.5,1);
const cylinders = new Map();
const tmp = V(), normal = V(), mat = new T.Matrix4(), normat = new T.Matrix3(), rot = new T.Quaternion();
const up = V(0,1,0);
function cylinder(ratio,n) {
  const key = n+':'+ratio;
  if (!cylinders.has(key)) cylinders.set(key,new T.CylinderGeometry(.5*ratio,.5,1,n));
  return cylinders.get(key);
}

// Unificar por material. Una sola llamada de dibujo para todas las piezas fijas.
export class Batch {
  constructor() {
    this.p=[]; this.n=[]; this.c=[]; this.i=[];
  }
  add(geo,pos,size,color,rotation) {
    const q = rotation?.isQuaternion ? rotation : rot.setFromEuler(new T.Euler(...(rotation||[0,0,0]),'YXZ'));
    mat.compose(pos,q,size);
    normat.getNormalMatrix(mat);
    const a=geo.attributes, base=this.p.length/3, c=new T.Color(color);
    for(let i=0;i<a.position.count;i++) {
      tmp.fromBufferAttribute(a.position,i).applyMatrix4(mat);
      normal.fromBufferAttribute(a.normal,i).applyNormalMatrix(normat);
      this.p.push(tmp.x,tmp.y,tmp.z);
      this.n.push(normal.x,normal.y,normal.z);
      this.c.push(c.r,c.g,c.b);
    }
    if (geo.index) for(const idx of geo.index.array) this.i.push(base+idx);
    else for(let i=0;i<a.position.count;i++) this.i.push(base+i);
  }
  box(p,w,h,d,c,r) { this.add(box,p,V(w,h,d),c,r); }
  rock(p,w,h,d,c,r) { this.add(rock,p,V(w,h,d),c,r); }
  orb(p,w,h,d,c,r) { this.add(orb,p,V(w,h,d),c,r); }
  rod(a,b,r,c,ratio=1,n=7) {
    const v=b.clone().sub(a), len=v.length();
    if(len<1e-5) return;
    const q=new T.Quaternion().setFromUnitVectors(up,v.normalize());
    this.add(cylinder(ratio,n),a.clone().lerp(b,.5),V(2*r,len,2*r),c,q);
  }
  mesh(scene,cast=true,material=new T.MeshLambertMaterial({vertexColors:true})) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));
    g.setIndex(this.i);
    const mesh=new T.Mesh(g,material);
    mesh.castShadow=cast; mesh.receiveShadow=true;
    scene.add(mesh);
    this.p=this.c=this.n=this.i=null;
    return mesh;
  }
}

export function geometry(pos,col,index) {
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  if(index) g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
