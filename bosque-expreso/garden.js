import * as T from './vendor/three.module.min.js';
import {V,Batch,tau,random,sin,cos,exp,sat,abs,max} from './kit.js';
import {height,river,width} from './land.js';
import {along} from './railway.js';

const pitches=[0xf49343,0xb94e68,0xff6336,0xeb7a36,0xffbd16,0x81c580,0xef5967,0x60b7b8,0x8991ed,0xa782dd,0xc27f97,0xffefac];
const colorOf=n=>pitches[(n.midi%12+12)%12];
const flare={melody:0xffbc38,arp:0x83eefe,pad:0xffb451,drone:0xf68032,cloud:0xffd399,sonar:0x78efdf,sparks:0xfff8aa,sub:0xf69b47};

function planting(n,r) {
  const i=n.number;
  let x,z,h;
  switch(n.kind) {
    case 'melody':
    case 'arp': {
      const left=n.kind==='melody', rows=left?10:8;
      z=.98+(i%rows)*.515+r()*.12;
      x=river(z)+(left?-1:1)*(width(z)+.72+Math.floor(i/rows)*.65+.13*r());
      h=left? .57+(n.midi-71)*.026:.33+(n.midi-45)*.007;
      break;
    }
    case 'pad': {
      const p=along((i<12?-1:1)*(9.8+(i%12)*.99),0,1.13);
      x=p.x;z=p.z;h=.89;break;
    }
    case 'cloud': x=(i%2?-1:1)*(5.21+r()*.63);z=-2.16-Math.floor(i/2)*.89;h=1.15+r()*.83;break;
    case 'drone': x=(i%2?-1:1)*(4.9+Math.floor(i/2)*.88);z=-1.56;h=.68;break;
    case 'sparks': z=6.48+(i%6)*.67;x=river(z)+(i<6?-1:1)*(width(z)+.6);h=.43;break;
    case 'sonar': z=-2.26-(i%4)*1.19;x=river(z)+(i<4?-1:1)*(width(z)+.78);h=.75;break;
    default: z=-3.24-(i%4)*.92;x=river(z)+(i<4?-1:1)*(width(z)+1.82);h=.5;
  }
  return {base:V(x,height(x,z)-.05,z),h:max(.26,h)};
}

export function garden(scene,notes) {
  const r=random(7421), group=new T.Group(), b=new Batch();
  const clusters=new Map(), props=[];
  const up=V(0,1,0);
  for(const note of notes) {
    const {base,h}=planting(note,r), top=base.clone().addScaledVector(up,h);
    const k=note.kind;
    if(k==='melody') {
      b.rod(base,top,.029,0x476a22,.6,5);
      for(let side of [-1,1])b.rock(base.clone().add(V(side*.082,h*.48,0)),.28,.084,.12,0x63922c,[0,r()*.4,side*.66]);
    } else if(k==='arp'){
      b.rod(base,top,.103,0xffedc2,.63,8);
    } else if(k==='drone') {
      b.rock(base,.76,h*1.98,.56,0x676568,[.05,r(),.09]);
    } else if(k==='sub'){
      b.rod(base,top,.23,0xb93823,1,10);
      b.rod(top,top.clone().add(V(0,.06,0)),.24,0xffcc71,1,10);
    } else {
      b.rod(base,top,.036,0x5d3e28,.75);
      if(k==='pad'||k==='cloud'){
        b.rod(top.clone().add(V(0,.17,0)),top.clone().add(V(0,.29,0)),.187,0x853c27,.05,6);
        b.rod(top.clone().add(V(0,-.18,0)),top.clone().add(V(0,-.15,0)),.133,0xb55a28,.9);
      }
    }
    const prop={...note,base,top,h,light:0,attack:0,phase:r()*tau,color:new T.Color(colorOf(note))};
    props.push(prop);
    if(!clusters.has(k))clusters.set(k,[]);
    clusters.get(k).push(prop);
  }
  b.mesh(group);
  const batches=[];
  function add(kind,shape,size,part,mat,custom) {
    const list=clusters.get(kind);
    if(!list?.length){shape.dispose();mat.dispose();return}
    const mesh=new T.InstancedMesh(shape,mat,list.length);
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.frustumCulled=false;
    group.add(mesh);
    batches.push({list,mesh,size,part,custom});
  }
  const lit=()=>new T.MeshLambertMaterial();
  const bud=()=>new T.IcosahedronGeometry(1,0);
  for(let j=0;j<6;j++) add('melody',bud(),[.135,.071,.088],j,lit());
  add('melody',bud(),[.094,.096,.094],-1,lit(),0xffb80f);
  add('arp',new T.SphereGeometry(1,12,5,0,tau,0,Math.PI*.54),[.247,.216,.247],-1,lit());
  add('arp',new T.CylinderGeometry(.223,.167,.059,10),[1,1,1],-2,lit(),0xffeacf);
  add('pad',new T.CylinderGeometry(1,.83,2,6),[.122,.15,.122],-1,lit(),0xffb934);
  add('cloud',new T.SphereGeometry(1,8,5),[.16,.206,.16],-1,lit(),0xff8651);
  add('sonar',new T.CylinderGeometry(.54,1,2,10),[.187,.14,.187],-1,lit(),0xe4aa45);
  add('sparks',bud(),[.096,.15,.096],-1,lit(),0xddf66c);
  add('sub',new T.CylinderGeometry(1,1,.04,12),[.213,1,.213],-1,lit(),0xffe1b3);
  add('drone',bud(),[.127,.125,.125],-1,lit(),0x9bc1b3);
  scene.add(group);

  const pose=new T.Object3D(), col=new T.Color(),v=V();
  function update(t,dt,glow) {
    for(const n of props) {
      n.light*=exp(-3.9*dt);
      n.attack*=exp(-7.3*dt);
      n.top.copy(n.base);
      n.top.y+=n.h+.18*(n.light-n.attack)+.012*sin(t*1.35+n.phase);
      if(n.kind==='sub')n.top.y+=.06;
      if(n.light>.015)glow(n.top,flare[n.kind],1.55+1.45*n.light,n.light*1.9);
    }
    for(const {list,mesh,size,part,custom} of batches) {
      for(let j=0;j<list.length;j++) {
        const n=list[j], a=n.phase+part*tau/6;
        pose.position.copy(n.top);
        pose.rotation.set(0,n.phase,0);
        if(n.kind==='melody'){
          // La corola está inclinada hacia el río y la cámara.
          const theta=.74+.13*sin(n.phase+t*.78)-.37*n.light;
          if(part>=0) {
            pose.position.add(v.set(.122*cos(a),-.122*sin(a)*sin(theta),.122*sin(a)*cos(theta)));
            pose.rotation.set(theta,-a,0);
          } else pose.position.add(v.set(0,.054*cos(theta),.054*sin(theta)));
        }
        if(part===-2)pose.position.y-=.014;
        pose.scale.set(...size).multiplyScalar(1+.32*n.light);
        pose.updateMatrix();
        mesh.setMatrixAt(j,pose.matrix);
        if(custom)col.setHex(custom);else col.copy(n.color);
        col.r+=n.light*2;col.g+=n.light*1.55;col.b+=n.light*.69;
        mesh.setColorAt(j,col);
      }
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
    }
  }
  function strike(e) {
    const list=clusters.get(e.kind);
    if(!list?.length)return;
    const n=list.find(n=>n.start<=e.loc?.start && n.end>e.loc?.start)
      || list.find(n=>n.midi===e.midi) || list[e.uid%list.length];
    if(!n)return;
    n.light=max(n.light,e.amp);
    n.attack=e.amp;
    return n.top;
  }
  function pick(x,y,camera,touch) {
    let best=(touch?23:13)**2, hit;
    for(const n of props) {
      v.copy(n.top).project(camera);
      if(v.z>1||v.z<0)continue;
      const d=((v.x+1)*innerWidth*.5-x)**2+((1-v.y)*innerHeight*.5-y)**2;
      if(d<best){hit=n;best=d}
    }
    return hit;
  }
  function dispose() {
    scene.remove(group);
    group.traverse(o=>{o.geometry?.dispose(); o.material?.dispose(); if(o.isInstancedMesh)o.dispose()});
  }
  return {update,pick,strike,dispose};
}
