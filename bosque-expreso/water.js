import * as T from './vendor/three.module.min.js';
import {V,random,cos,sin,PI,tau,Batch,choose,smooth} from './kit.js';
import {river} from './land.js';

const ripples=/* glsl */`
uniform float clock, swell;
uniform vec4 rings[6];
varying vec3 streamPos;
float hash21(vec2 p) {
  vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float flowNoise(vec2 p) {
  vec2 f=fract(p),i=floor(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),
             mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y);
}
vec3 stream(vec2 p) {
  float shore=.96*sin(.34*p.y-.1)-.72*cos(.64*p.y+.2)-.27;
  float x=p.x-shore;
  float u=clock*.85;
  float slow=flowNoise(vec2(p.x*1.3,p.y*2.1-u));
  float n=flowNoise(p*vec2(3.1,12.)+vec2(slow,-u*2.2+slow*2.5));
  float w=flowNoise(p*vec2(1.7,17.)+vec2(slow*.56,u*1.6+slow*.79));
  vec3 deep=vec3(.012,.165,.18);
  vec3 aqua=vec3(.045,.49,.419);
  vec3 col=mix(deep,aqua,smoothstep(.0,3.,abs(x)+.47*slow)+.18*n);
  float white=smoothstep(.65,.91,n)*smoothstep(.45,.84,w+slow*.3);
  col+=vec3(.18,.34,.38)*(n-.41)*.46+vec3(1.,.9,.63)*white;
  // Reflejo de los pilares y el canto de los arcos en el plano del agua.
  vec3 ray=normalize(vec3(p.x,0.,p.y)-cameraPosition);
  ray.y=-ray.y;
  vec2 hit=vec2(p.x,0.)+ray.xy*max(0.,-p.y/min(-.1,ray.z));
  hit+=vec2(.19,.26)*(n+w-1.);
  float dx=abs(mod(hit.x+1.8,3.6)-1.8);
  float mask=1.-smoothstep(4.,4.24,hit.y);
  mask*=smoothstep(1.38,1.5,length(vec2(dx,max(0.,hit.y-1.64))))*step(.05,p.y);
  col=mix(col,vec3(.18,.19,.13)+.1*n,mask*.51);
  float echo=0.;
  for(int i=0;i<6;i++){
    vec4 ring=rings[i];
    float a=clock-ring.z;
    float d=length(p-ring.xy)-a*1.68;
    echo+=ring.w*exp(-1.27*max(0.,a)-abs(d)*12.)*(.8+.2*cos(d*26.));
  }
  col+=vec3(.65,1.1,1.12)*(echo+swell*.13*n);
  float foam=length((p-vec2(-.68,-7.66))*vec2(.56,1.));
  col+=vec3(.63,.87,.75)*(1.-smoothstep(.55,1.33,foam+.35*n-.18*slow));
  return max(col,vec3(.001));
}
`;

export function water(scene,small) {
  const r=random(913), clock={value:0}, swell={value:0};
  const rings=Array.from({length:6},()=>new T.Vector4(0,0,-30,0));
  const mat=new T.MeshLambertMaterial({color:0xffffff,emissive:0x0a2625});
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{clock,swell,rings:{value:rings}});
    shader.vertexShader='varying vec3 streamPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n streamPos=(modelMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader=ripples+shader.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=stream(streamPos.xz);');
  };
  const lake=new T.Mesh(new T.PlaneGeometry(21,29),mat);
  lake.rotation.x=-PI*.5;
  lake.position.set(0,.015,4);
  lake.receiveShadow=true;
  scene.add(lake);

  const pool=new T.Mesh(new T.PlaneGeometry(4.92,4.01),mat);
  pool.rotation.x=-PI*.5;
  pool.position.set(river(-9),3.914,-11.88);
  pool.receiveShadow=true;
  scene.add(pool);

  // Las cintas de agua salen del borde del salto y caen en parábola.
  const foam=new Batch(), cliff=new Batch(), p=[],uv=[],ix=[];
  const xc=river(-9);
  for(let i=0;i<96;i++) {
    const side=i%2?1:-1,x=xc+side*(1.35+r()*2.2), y=.12+r()*4.58;
    const size=.42+r()*.86;
    cliff.rock(V(x,y,-8.93+r()*.72),size*1.4,size*1.6,size*1.5,choose(r,[0x4a544b,0x655446,0x786959,0x515b56]),[r(),r(),r()]);
  }
  cliff.mesh(scene);
  const count=26;
  for(let i=0;i<=count;i++) {
    const x=xc+(i/count-.5)*3.2, rim=3.928+.04*sin(2.5*x);
    for(let j=0;j<=24;j++) {
      const t=j/24, y=rim-(rim+.08)*t*t;
      const z=-10.14+2.49*t+.16*sin(i*.7)+.074*sin(i*2.8);
      p.push(x+.13*sin(3*x)*t,y,z);
      uv.push(i/count,t);
      const k=i*25+j;
      if(i*j)ix.push(k-26,k-25,k,k-26,k,k-1);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(ix);
  const veil=new T.ShaderMaterial({
    uniforms:{clock,dusk:{value:0}},side:T.DoubleSide,
    vertexShader:`varying vec2 coord;
    void main(){coord=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float clock, dusk; varying vec2 coord;
    void main(){
      vec2 p=coord;
      float phase=sin(57.*p.x+1.3*sin(24.*p.x));
      float froth=sin(p.y*19.-clock*11.+phase*4.)*.08+sin(101.*p.x+clock*1.5-p.y*12.)*.12;
      vec3 c=mix(vec3(.06,.39,.42),vec3(.76,.97,.86),clamp(.34+.3*phase+froth+.3*p.y,0.,1.));
      gl_FragColor=vec4(c*mix(vec3(1.),vec3(.25,.39,.57),dusk),1.);
      #include <colorspace_fragment>
    }`
  });
  scene.add(new T.Mesh(geo,veil));
  for(let i=0;i<74;i++){
    const x=xc+(r()-.5)*3.7,s=.13+r()*.46;
    foam.rock(V(x,.075+r()*.23,-7.76+r()*.55),s*1.35,s,s,choose(r,[0xcaefe5,0xedfce9,0x9cd8cd]),[r(),r(),r()]);
  }
  const froth=foam.mesh(scene,false);
  const n=small?70:150;
  const spray=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({color:0xeafff4}),n);
  spray.frustumCulled=false;
  scene.add(spray);
  const drop=new T.Object3D();
  let index=0;
  return {
    ring(x,z,amp) { rings[index++%rings.length].set(x,z,clock.value,amp) },
    update(t,bass,night=0) {
      veil.uniforms.dusk.value=night;
      clock.value=t; swell.value=bass;
      froth.position.y=.036*sin(t*4.7);
      for(let i=0;i<n;i++) {
        const a=(i*.618+t*(1.19+.25*sin(i)))%1;
        drop.position.set(xc+1.59*sin(i*359.6)+a*.12*sin(i),.18+a*(1-a)*(1.95+sin(i)),-7.65+a*(.52+.47*cos(i)));
        drop.scale.setScalar((.009+.019*(.5+.5*sin(i*19)))*sin(a*PI));
        drop.updateMatrix(); spray.setMatrixAt(i,drop.matrix);
      }
      spray.instanceMatrix.needsUpdate=true;
    }
  };
}
