import * as T from './vendor/three.module.min.js';
import {V,Batch,geometry,tint,choose,random,sat,smooth,mix,tau,abs,sin,cos,sqrt,exp,max,min,floor} from './kit.js';
import {track,loop,along,yaw} from './railway.js';

export const stationAt=along(11.94,3.98,-3.34);
export const stationYaw=yaw(11.94);
export const river=z=>.96*sin(.34*z-.1)-.72*cos(.64*z+.2)-.27;
export const width=z=>2.52+.34*cos(.68*z)-.27*sin(1.12*z)+.95*smooth(2,11,z);
const bank=(x,z)=>abs(x-river(z))-width(z);
const rail=Array.from({length:Math.ceil(loop*3)},(_,i)=>track(i*loop/Math.ceil(loop*3)));
function railDist(x,z) {
  let best=100;
  for(let i=0; i<rail.length;i++) {
    const p=rail[i];
    const a=(p.x-x)**2+(p.z-z)**2;
    if(a<best) best=a;
  }
  return sqrt(best);
}
function atStation(x,z) {
  const u=x-stationAt.x,v=z-stationAt.z;
  return max(abs(u*cos(stationYaw)-v*sin(stationYaw))-3.87,abs(u*sin(stationYaw)+v*cos(stationYaw))-2.2);
}
const undulate=(x,z)=>.58*sin(.75*x+1.3*sin(z*.66))+.33*cos(1.13*z+.7*x)+.16*sin(3.4*x-2.91*z)+.054*sin(7.9*z-5.11*x);

export function height(x,z,dist=railDist(x,z)) {
  const n=undulate(x,z);
  const b=bank(x,z)+n*.34;
  const fall=smooth(-8.2,-10,z+n*.22);
  const edge=smooth(-.39,.65,b)*.58+smooth(.55,6.3,b+.86*n)*3.62;
  const meadow=smooth(.88,4.4,dist)*smooth(0,1.4,atStation(x,z));
  const hills=(.38+n*.42+.93*sin(x*.29+z*.44)**2)*smooth(1.2,5.6,dist);
  const plain=3.972+meadow*(hills+.52*n+.21);
  const cliff=mix(-.48+edge+n*.18,plain,smooth(3.5,6.4,b));
  const low=mix(cliff,plain,fall);
  const underRail=smooth(1.55,.72,dist)*smooth(8.45,9.55,abs(x));
  const slope=smooth(3.5,9,z)*smooth(1.3,7,x)*smooth(19,11,x);
  const lake=smooth(-9.1,-9.9,z)*smooth(-14.1,-13.05,z)*smooth(2.57,1.54,abs(x-river(-9))+.23*n);
  return mix(mix(low,3.97,max(underRail,smooth(.5,0,atStation(x,z))))-slope*1.98,3.36,lake);
}

function carpet(scene,small) {
  const p=[],c=[],ix=[],r=random(81), nx=small?168:238,nz=small?130:175;
  for(let j=0;j<=nz;j++) for(let i=0;i<=nx;i++){
    const x=(i/nx-.5)*53+.075*(r()-.5),z=(j/nz)*41-23+.075*(r()-.5);
    const d=railDist(x,z), y=height(x,z,d);
    p.push(x,y,z);
    let col=new T.Color(0x9bb145);
    col.lerp(new T.Color(0x46763b),sat(.5+undulate(.58*x,z*.64)*.55));
    col.lerp(new T.Color(0xd9b749),.43*smooth(.25,1,undulate(x,z)));
    col.lerp(new T.Color(0x3a5841),smooth(.8,-.2,y));
    if(z<-8 && z>-10.2 && y<3.7) col.setHex(0x635949);
    if(d<1.07 && y>3.8) col.lerp(new T.Color(0x997450),smooth(1.06,.75,d));
    if(atStation(x,z)<.41) col.lerp(new T.Color(0xc99b5c),smooth(.42,.15,atStation(x,z)));
    col.multiplyScalar((.89+.21*r())*(.77+.24*smooth(-.1,2.4,y)));
    c.push(col.r,col.g,col.b);
    const k=j*(nx+1)+i;
    if(i*j) ix.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1);
  }
  const m=new T.Mesh(geometry(p,c,ix),new T.MeshLambertMaterial({vertexColors:true}));
  m.receiveShadow=true; m.castShadow=!small; scene.add(m);
}

// Perfiles quebrados en capas. Las laderas que miran al sur retienen más nieve.
function mountains(scene,r) {
  for(let layer=0;layer<3;layer++) {
    const p=[],c=[],ix=[],nx=181,ny=21, peaks=[];
    for(let k=0;k<24;k++) peaks.push([r()*160-80,5+r()*10+layer*6, .48+r()*.87]);
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++) {
      const x=i/nx*160-80, a=j/ny;
      let h=4;
      for(let [px,py,slope] of peaks) h=max(h,py-abs(px-x)*slope);
      h+=undulate(x,0)*1.65;
      const y=h*a-3+undulate(x,j)*.5,z=-21-layer*12-a*10+sin(x*.52+a*2)*1.7+undulate(x,a*7);
      p.push(x,y,z);
      const snow=smooth(12,14,y+undulate(x,a*8)*2.8);
      const col=new T.Color([0x325553,0x4d6072,0x738496][layer]).lerp(new T.Color(0xfff3dc),snow).multiplyScalar(.8+.2*r()+.17*a);
      c.push(col.r,col.g,col.b);
      const k=j*(nx+1)+i;
      if(i*j) ix.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);
    }
    const mesh=new T.Mesh(geometry(p,c,ix),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}));
    scene.add(mesh);
  }
}

// Ramas individuales con una falda irregular y dos hileras de puntas.
function spruce(seed,small) {
  const r=random(seed),p=[],c=[],ix=[];
  for(let j=0;j<7;j++) {
    const n=small?8:12,y=.18+.111*j,w=.232*(1-j*.113)*(.93+r()*.18);
    const start=p.length/3,off=r()*tau;
    for(let row=0;row<3;row++) for(let k=0;k<n;k++){
      const a=tau*k/n+off,rad=w*[.21, k%2? .77:1, .12][row]*(.86+r()*.25);
      const Y=y+[-.04,k%2? .036:0,.19-j*.008][row]+(r()-.5)*.055;
      const f=[.36,.7,1.18][row]*(.8+.071*j)*(.85+.33*r());
      p.push(cos(a)*rad,Y,sin(a)*rad);
      c.push(f*(.93+.03*j),f,f*(1.16-.072*j));
      if(row) {
        const k0=start+row*n+k,k1=start+row*n+(k+1)%n;
        ix.push(k0-n,k0,k1,k0-n,k1,k1-n);
      }
    }
  }
  return geometry(p,c,ix).toNonIndexed();
}

const firs=[0x215341,0x35603a,0x387153,0x4f733d,0x184939,0x547b44,0x1c5149];
const autumn=[0xdf6429,0xf29a22,0xe2b533,0xd74018,0xa9af29,0xd58426];
function woods(scene,r,small) {
  const trunk=new Batch(), foliage=new Batch(), stones=new Batch();
  const pines=[];
  const firShapes=Array.from({length:5},(_,i)=>{const g=spruce(i*350+7,small);g.computeVertexNormals();return g});
  const sites=[];
  function plant(x,z,h,kind) {
    const d=railDist(x,z), y=height(x,z,d);
    if(y<.33||z<-9.32&&y<3.75||d<1.32+h*.098||atStation(x,z)<.58+h*.13||bank(x,z)<.45&&z>-9) return;
    if(sites.some(p=>(p.x-x)**2+(p.z-z)**2 < ((h+p.h)*.098)**2)) return;
    sites.push({x,z,h});
    if(x>7&&x<14&&z>-.35&&z<6.85) h*=.39;
    const leaning=(r()-.5)*.105;
    const root=V(x,y-.27,z);
    trunk.rod(root,V(x+h*.034,y+h*.74,z),h*.034,choose(r,[0x513324,0x673c25,0x50352a]),.32,6);
    if(kind===0){
      const s=h*(.82+.32*r());
      const shape=choose(r,firShapes);
      pines.push({shape,mat:new T.Matrix4().compose(V(x,y-.07,z),
        new T.Quaternion().setFromEuler(new T.Euler(leaning,r()*tau,leaning*.8,'YXZ')),V(s,h,s)),
        color:tint(choose(r,firs),.82+r()*.4)});
    }else{
      const base=choose(r,kind===1?autumn:[0x789128,0x639036,0x839633,0x447639]);
      for(let j=0;j<9;j++){
        const a=j*2.4, side=h*.146*sqrt(j/8), w=h*(.33+r()*.17);
        const mid=V(x+cos(a)*side,y+h*(.86-.037*j),z+sin(a)*side);
        if(j>4)trunk.rod(V(x,y+.23*h,z),mid,h*.021,0x62422a,.23,5);
        foliage.rock(mid,w*.91,w,w,tint(base,1.35-j*.084+r()*.24),[r(),a,r()]);
      }
    }
  }
  for(const [x,z,h,k] of [[-9,-2.2,4.3,0],[-11,-4,5.2,0],[-7.9,-3.3,2.65,1],[6.9,-3.4,3.2,0],[6.4,-4.8,3.95,0],[15,-6.8,5.2,0],[-7.2,5.8,3.9,0],[-8.1,6,5.2,0],[10.5,6.35,3.3,0],[9.5,6.2,2.95,1],[-4,-10.9,3.6,0],[2.1,-11,3.3,0]]) plant(x,z,h,k);
  for(let j=0;j<(small?740:1190);j++) {
    const x=(r()-.5)*49,z=r()*35-22.5;
    if(z>-.7 && z<10 && abs(x)<12.6 && abs(x)<5.8+r()*6.7) continue;
    if(z>4 && abs(x)<5.2+z*.31) continue;
    if(z>-2.35 && z<2 && x>5 && x<13) continue;
    if(z < -1 && z>-10 && abs(x)<4.4)continue;
    let h=(1.23+3.82*pow2(r()))*(z<-16?1.35:1);
    if(z>-.6 && abs(x)<10)h*=.62;
    plant(x,z,h,r()<.72?0:r()<.68?1:2);
  }
  for(let i=0;i<(small?1020:1720);i++){
    const z=r()*29-13,x=river(z)+(r()<.5?-1:1)*(width(z)-.59+pow2(r())*5.9);
    const y=height(x,z);
    if(y<-.46||railDist(x,z)<.95||atStation(x,z)<.1)continue;
    const s=.07+pow2(r())*(y<.6? .78:1.12);
    const col=choose(r,[0x707367,0x827869,0x91846e,0x425957,0x686354,0x77725f]);
    stones.rock(V(x,y-.012,z),s*1.32,s*(.6+r()*.65),s,tint(col,.7+r()*.5),[r()*.45,r()*tau,r()*.55]);
    if(i%4===0&&y>.35) stones.rock(V(x,y+.23*s,z),s*1.18,s*.66,s,0x89942c,[.28,r()*tau,.41]);
  }
  for(let j=0;j<(small?360:485);j++){
    const x=(r()-.5)*38,z=r()*23-12,y=height(x,z);
    if(y<.16||railDist(x,z)<1.14||atStation(x,z)<.26||abs(x)<7&&z>-6&&r()<.56)continue;
    if(z<-9.4&&y<3.7)continue;
    const base=choose(r,[0x69842c,0x85912e,0xb79f23,0x386533,0x527830,0x97a333]);
    for(let k=0;k<4;k++){
      const s=.26+r()*.63;
      foliage.rock(V(x+r()*.52,y+s*.16,z+r()*.32),s,s*.91,s,tint(base,.76+.46*r()),[r(),r(),r()]);
    }
  }
  trunk.mesh(scene);
  foliage.mesh(scene,true,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  stones.mesh(scene);
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  for(const shape of firShapes) {
    const items=pines.filter(p=>p.shape===shape),mesh=new T.InstancedMesh(shape,mat,items.length);
    items.forEach(({mat,color},i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,color)});
    mesh.receiveShadow=mesh.castShadow=true;
    scene.add(mesh);
  }
}
const pow2=x=>x*x;

// Ramilletes de hierbas y lupinos.
function grasses(scene,r,small) {
  const p=[],ix=[],c=[];
  const colors=[0xf3bb26,0xffefa1,0xf47a40,0xdd6e87,0xab7cd7,0xfafece];
  for(let j=0;j<(small?2200:3500);j++){
    const x=r()*32-16,z=r()*17-6.8,y=height(x,z);
    if(y<.08||railDist(x,z)<.95||atStation(x,z)<.25) continue;
    const flower=r()<.23, color=new T.Color(choose(r,colors)), green=new T.Color(choose(r,[0x8f9c30,0x779526,0xc8bd41,0xa5ad38]));
    for(let k=0;k<8;k++) {
      const xx=x+r()*.33,zz=z+r()*.3,w=.016+r()*.023,h=.075+r()*.22;
      const lean=.14*(r()-.5),idx=p.length/3;
      p.push(xx-w,y-.067,zz,xx+w,y-.067,zz+w,xx+lean,y+h,zz+.02);
      c.push(.04,.096,.01,.05,.12,.011,green.r,green.g,green.b);
      ix.push(idx,idx+1,idx+2);
      if(flower&&k<4){
        const q=idx+3,X=xx+lean,Y=y+h*.81,W=.028+r()*.027;
        p.push(X-W,Y,zz,X+W,Y,zz,X,Y+W*2.45,zz+.02,X,Y+W*.46,zz+W);
        ix.push(q,q+1,q+2,q,q+3,q+1,q,q+2,q+3,q+1,q+3,q+2);
        for(let i=0;i<4;i++)c.push(color.r,color.g,color.b);
      }
    }
  }
  const g=geometry(p,c,ix), mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const grass=new T.Mesh(g,mat);
  grass.receiveShadow=true; scene.add(grass);
}

export function landscape(scene,small) {
  const r=random(5009);
  carpet(scene,small);
  mountains(scene,r);
  woods(scene,r,small);
  grasses(scene,r,small);
}
