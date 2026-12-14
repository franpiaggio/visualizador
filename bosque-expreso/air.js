import * as T from './vendor/three.module.min.js';
import {V,random,sin,cos,exp,PI,tau,smooth,min,max} from './kit.js';
import {along} from './railway.js';

function motes(scene,capacity,steam=false) {
  const geo=new T.InstancedBufferGeometry();
  const quad=new T.PlaneGeometry(1,1);
  geo.index=quad.index;
  geo.setAttribute('position',quad.attributes.position);
  const pos=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);
  const paint=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);
  geo.setAttribute('origin',pos);
  geo.setAttribute('paint',paint);
  const mat=new T.ShaderMaterial({
    transparent:true, depthWrite:false, blending:steam?T.NormalBlending:T.AdditiveBlending,
    vertexShader:`
      attribute vec4 origin,paint;
      varying vec2 local;
      varying vec4 dye;
      void main(){
        local=position.xy*2.;
        vec4 p=modelViewMatrix*vec4(origin.xyz,1.);
        p.xy+=position.xy*origin.w;
        dye=paint;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 local;
      varying vec4 dye;
      void main(){
        vec2 p=local;
        float q=dot(p,p);
        if(q>1.)discard;
        float a=${steam?'(1.-smoothstep(.12,.95,q))*.74':'(exp(-q*7.)*.54+exp(-q*135.)*.47+exp(-q*570.)*1.6)*(1.-q)'};
        gl_FragColor=vec4(dye.rgb,dye.a*a);
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(geo,mat);
  mesh.frustumCulled=false;
  mesh.renderOrder=steam?2:3;
  scene.add(mesh);
  const c=new T.Color();
  let count=0;
  return {
    put(p,color,size,alpha){
      if(count>=capacity||alpha<=.002)return;
      c.set(color);
      pos.setXYZW(count,p.x,p.y,p.z,size);
      paint.setXYZW(count,c.r,c.g,c.b,alpha);
      count++;
    },
    flush(){
      geo.instanceCount=count;
      pos.needsUpdate=paint.needsUpdate=true;
      count=0;
    }
  };
}

function swallows(scene) {
  const g=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array(9*8*3),3);
  const ix=[];
  for(let i=0;i<9;i++)for(let j=0;j<2;j++) {
    const k=8*i+4*j;
    ix.push(k,k+1,k+2,k+1,k+3,k+2);
  }
  g.setAttribute('position',pos);g.setIndex(ix);
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({color:0x423633,side:T.DoubleSide}));
  mesh.frustumCulled=false;
  scene.add(mesh);
  return (t,age)=>{
    mesh.visible=age<11;
    if(!mesh.visible)return;
    for(let i=0;i<9;i++){
      const a=age-i*.16, x=-10+3.12*a+i*.16, y=5.2+3.21*smooth(0,4.5,a)+.46*sin(i*5+age), z=-5.7+1.2*sin(i*2.5)+.49*a;
      const flap=sin(t*14+i*16)*(.42+.2*cos(t*3+i))+.28;
      for(let j=0;j<2;j++) {
        const k=8*i+4*j, side=j*2-1;
        pos.setXYZ(k,x+.12,y,z);
        pos.setXYZ(k+1,x+.06,y+.16*flap,z+.17*side);
        pos.setXYZ(k+2,x-.13,y,z);
        pos.setXYZ(k+3,x-.09,y+.39*flap-.075,z+side*(.37-.08*flap*flap));
      }
    }
    pos.needsUpdate=true;
  };
}

function leaves(scene,count) {
  const g=new T.BufferGeometry();
  const pos=[0,-1,0, -.53,-.33,0, -.56,.2,.08, 0,1,0, .55,.15,.1, .47,-.42,0, 0,-.02,.24];
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setIndex([0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);
  g.computeVertexNormals();
  const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({side:T.DoubleSide}),count);
  const v=new T.Object3D();
  for(let i=0;i<count;i++)m.setColorAt(i,new T.Color([0xf6a329,0xe49d19,0xef5024,0xf7cf54][i%4]));
  m.frustumCulled=false;
  scene.add(m);
  let drift=0;
  return (t,dt,gust)=>{
    drift+=dt*(.74+gust*1.7);
    for(let i=0;i<count;i++){
      const age=(i*.618+t*(.071+.029*cos(i)))%1;
      const a=i*74.32+t*(1.7+.61*cos(i*5));
      v.position.set(17-((drift+17+i*13.273)%34)+.61*cos(a),
        10.4-10*age+.22*sin(a*2),-14+(i*14.42)%25+.34*sin(a));
      v.rotation.set(a*.72,2*a,.4*sin(a)+i+.51*gust);
      v.scale.setScalar((.049+.029*sin(i*8))*sin(PI*age));
      v.updateMatrix();m.setMatrixAt(i,v.matrix);
    }
    m.instanceMatrix.needsUpdate=true;
  };
}

export function atmosphere(scene,lamps,train,chimney,small) {
  const glow=motes(scene,640),steam=motes(scene,164,true),birds=swallows(scene);
  const r=random(105), dust=[], tails=[], clouds=[];
  const p=V(), wind=leaves(scene,small?64:128);
  const steamColor=new T.Color(), white=new T.Color(0xfff6d8), blue=new T.Color(0x879cb4);
  const lampHits=new Float32Array(lamps.length);
  let flight=-30, lastPuff=-1;
  for(let i=0;i<(small?118:218);i++)
    dust.push({x:(r()-.5)*30,y:.44+9*r(),z:-14+26*r(),a:tau*r(),s:.14+.31*r()});
  const beam=new T.PointLight(0xffb94b,1,4.7,2);
  scene.add(beam);

  function burst(t,e,origin){
    if(e.kind==='melody'||e.kind==='arp') {
      const i=(e.midi+e.echo*2)%lamps.length;
      lampHits[i]=max(lampHits[i],e.amp);
    }
    if(e.kind==='sparks'&&!e.echo&&t-flight>10)flight=t;
    if(!origin||e.amp<.14)return;
    const gold=['melody','sparks','pad','cloud'].includes(e.kind);
    for(let j=0;j<(e.echo?1:e.kind==='melody'?6:3);j++){
      tails.push({p:origin.clone(),angle:r()*tau,t,life:.58+r()*1.3,amp:e.amp,
        color:gold?0xffba32:0x65dedc});
    }
  }

  function puff(source,t,boost,home=false){
    if(clouds.length>=155) clouds.shift();
    clouds.push({p:source.clone(),t,a:r()*tau,s:.81+r()*.32,h:home? .57:1+boost*.44,home});
  }
  function prime(dist) {
    for(let i=46;i>0;i--)puff(along(dist+.86-i*.052,6.18),-i*.052,0);
  }

  function update(t,dist,night,levels,dt) {
    birds(t,t-flight);
    const {sub=0,pad=0,breath=0,dust:high=0,cloud=0,melody=0,arp=0}=levels;
    wind(t,dt,breath);
    steamColor.copy(white).lerp(blue,night);
    beam.position.copy(train.headlamp);
    beam.intensity=.52+night*3.8+sub;
    glow.put(train.headlamp,0xffd071,1.97+sub*.59,.68+.45*night+.25*melody);
    for(let i=0;i<lamps.length;i++) {
      const k=lamps[i];
      lampHits[i]*=exp(-3.1*dt);
      glow.put(k,0xffac34,.9+night*.8+lampHits[i]*1.1,.25+.65*night+.28*pad+lampHits[i]*1.25);
    }
    for(let j=0;j<3;j++){
      const q=along(dist-4.66-j*2.72,5.16,.546);
      glow.put(q,0xff9924,2.38,.065+.21*night+.15*pad);
    }
    if(t-lastPuff>.044){
      puff(train.chimney,t,sub);
      if(r()<.32)puff(chimney,t,0,true);
      lastPuff=t;
    }
    for(let i=clouds.length-1;i>=0;i--) {
      const f=clouds[i], age=t-f.t;
      if(age>3){clouds.splice(i,1);continue}
      const rad=(.24+.62*age)*f.s;
      p.copy(f.p);
      p.x-=age*(.51+.12*breath)+.16*age*cos(f.a);
      p.y+=f.h*(1.04*age+.18*sin(age*3+f.a)*age);
      p.z+=.23*age*sin(f.a)+age*.15;
      steam.put(p,steamColor,rad,.58*(1-smooth(.14,2.83,age))*(f.home? .44:1));
    }
    for(const d of dust) {
      const a=d.a+t*.69;
      p.set(d.x+.67*sin(a*.81),d.y+.69*sin(a),d.z+cos(d.a+t*.33));
      const blink=.5+.5*sin(d.a*49+t*1.77);
      glow.put(p,0xffcf53,d.s*(.62+night+.48*high),blink*(.34+1.05*night+.3*cloud));
    }
    for(let j=tails.length-1;j>=0;j--) {
      const f=tails[j], a=(t-f.t)/f.life;
      if(a>1){tails.splice(j,1);continue}
      p.copy(f.p);
      p.x+=a*(cos(f.angle)+.28*sin(a*4));
      p.z+=a*.94*sin(f.angle);
      p.y+=a*(1.61+sin(f.angle*3))+.26*sin(a*PI);
      glow.put(p,f.color,.31+.42*f.amp,(1-a)*f.amp*2.2);
    }
    glow.flush();steam.flush();
  }
  return {update,burst,prime,glow:glow.put};
}
