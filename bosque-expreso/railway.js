import * as T from './vendor/three.module.min.js';
import { Batch,V,PI,sin,cos,abs,random,choose,tint } from './kit.js';

// Distancia sobre una vía cerrada. Los bogies se apoyan en ella por separado.
const curve=new T.CatmullRomCurve3([
  [0,0],[5,-.18],[10,-.85],[14,-2],[17,-4.9],[17.6,-8.9],
  [15.3,-13],[10,-14.7],[3,-14.35],[-5,-14.6],[-12,-14.4],
  [-16.4,-12.3],[-18.3,-8.5],[-17.4,-4.7],[-14.3,-2],[-10,-.8],[-5,-.18]
].map(([x,z])=>V(x,4.3,z)),true);
curve.arcLengthDivisions=1800;
export const loop=curve.getLength();
export function track(d) {
  return curve.getPointAt(((d%loop)+loop)%loop/loop);
}
export function yaw(d) {
  const f=track(d+.04).sub(track(d-.04));
  return Math.atan2(-f.z,f.x);
}
export function along(d,y=4.3,side=0) {
  const a=yaw(d), p=track(d);
  return V(p.x+sin(a)*side,y,p.z+cos(a)*side);
}

const stone=[0xb48969,0xa57b63,0xc49b75,0xb88d72,0xa48570,0xaa7962];
const sand=[0xe4c098,0xe6bb90,0xd7a77a,0xc79876];
const iron=0x42332c;

export function railway(scene) {
  const b=new Batch(), r=random(105);
  const block=(d,y,z,w,h,depth,color,angle=0)=>{
    b.box(along(d,y,z),w,h,depth,color,[0,yaw(d),angle]);
  };
  const width=3.6, rad=1.43, spring=1.64;
  // Cada arco tiene dovelas en las dos caras y un intradós continuo.
  for(let i=-2;i<=2;i++) {
    const d=i*width, group=new T.Group();
    const shape=new T.Shape();
    shape.moveTo(-width/2,-1);
    shape.lineTo(-rad,-1);
    shape.lineTo(-rad,spring);
    shape.absarc(0,spring,rad,PI,0,true);
    shape.lineTo(rad,-1);
    shape.lineTo(width/2,-1);
    shape.lineTo(width/2,3.97);
    shape.lineTo(-width/2,3.97);
    shape.closePath();
    const solid=new T.ExtrudeGeometry(shape,{depth:1.26,bevelEnabled:false,curveSegments:16});
    b.add(solid,along(d,0,-.63),V(1.018,1,1),0x996f56,[0,yaw(d),0]);
    solid.dispose();
    for(let f of [-1,1]) {
      for(let j=0;j<17;j++) {
        const a=PI*(j+.5)/17, keystone=j===8;
        block(d+1.575*cos(a),spring+1.575*sin(a),f*.664,.302,keystone? .47:.32,keystone? .245:.19,choose(r,sand),a-PI/2);
      }
      for(let row=0;row<11;row++) {
        const h=.202, y=spring+.105+row*h;
        const left=-1.8;
        let x=left;
        while(x<1.799) {
          const w=Math.min(1.8-x,(row%2 && x===left? .25:.45)+r()*.22);
          const closest=Math.max(0,abs(x+w*.5)-w*.5);
          if(closest**2+(y-spring-h/2)**2>1.57**2) block(d+x+w*.5,y,f*.635,w-.008,h-.009,.11,choose(r,stone));
          x+=w;
        }
      }
    }
  }
  for(let i=0;i<6;i++) {
    const d=-9+i*width;
    block(d,-.05,0,1.12,1.18,1.89,0x70554a);
    block(d,.52,0,1.04,.18,1.77,0xbb906e);
    for(let j=0;j<5;j++)block(d,.706+.207*j,0,.84,.2,1.51,choose(r,stone));
    block(d,1.64,0,.98,.16,1.64,choose(r,sand));
    for(let s of [-1,1]){
      block(d,2.77,.742*s,.25,2.08,.16,0xc29774);
      block(d,3.68,.74*s,.38,.22,.24,0xd7aa7e);
    }
  }

  const count=Math.ceil(loop/.32), step=loop/count;
  for(let i=0;i<count;i++){
    const d=step*i, bridge=Math.min(d,loop-d)<9.45;
    block(d,3.93,0,step*1.11,.26,1.58,bridge?0x8b6153:0x705745);
    block(d,4.097,0,.164,.095,1.15,choose(r,[0x5d3927,0x6b432f,0x573327,0x68452d]));
    for(let s of [-1,1]){
      block(d,4.197,.345*s,step*1.02,.115,.058,iron);
      block(d,4.27,.345*s,step*1.02,.06,.077,0xa89c87);
      if(bridge) {
        block(d,3.994,s*.77,step*1.04,.157,.227,choose(r,sand));
        block(d,4.45,s*.8,step*1.04,.034,.039,iron);
        block(d,4.28,s*.8,step*1.04,.023,.026,iron);
        if(i%2===0)block(d,4.25,s*.8,.045,.45,.045,iron);
      } else {
        for(let j=0;j<3;j++)block(d+r()*step,4.064,s*(.46+.32*r()),.09+r()*.09,.035+r()*.05,.14,tint(0x8d7061,.6+.7*r()));
      }
    }
  }
  const lamps=[];
  for(let d of [-14,-9,-5.4,-1.8,1.8,5.4,9,14,24,35,45,55,65,73]){
    const p=along(d,4.03,-.831);
    b.rod(p,p.clone().add(V(0,1.36,0)),.039,iron,.7);
    b.rod(p,p.clone().add(V(0,.28,0)),.083,iron,.72);
    block(d,5.31,-.831,.194,.063,.194,iron);
    block(d,5.44,-.831,.144,.202,.144,0xffda82);
    const top=along(d,5.54,-.831);
    b.rod(top,top.clone().add(V(0,.16,0)),.175,iron,.05,4);
    lamps.push(along(d,5.43,-.79));
  }
  b.mesh(scene);
  return lamps;
}
