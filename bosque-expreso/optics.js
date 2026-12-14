import * as T from './vendor/three.module.min.js';
import {mix} from './kit.js';

export function optics(renderer,scene,small){
  const sun=new T.DirectionalLight(0xffe1ac,2.92);
  sun.position.set(-19,24,9);
  sun.target.position.set(0,1.4,-5);
  const fill=new T.HemisphereLight(0xfff8e8,0xa4adc9,1.64);
  scene.add(sun,sun.target,fill);
  sun.castShadow=true;
  sun.shadow.mapSize.setScalar(small?1024:2048);
  Object.assign(sun.shadow.camera,{left:-25,right:25,top:22,bottom:-22,near:.3,far:78});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias=-.00022;
  sun.shadow.normalBias=.023;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  scene.fog=new T.Fog(0xf7d8b5,21,64);
  scene.background=new T.Color(0xffebca);

  // La banda de foco de una óptica de maqueta y los halos comparten la pirámide de mipmaps.
  const target=new T.WebGLRenderTarget(4,4,{
    generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter,
    samples:small?0:Math.min(4,renderer.capabilities.maxSamples)
  });
  const post=new T.Scene(), lens=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const uniforms={photo:{value:target.texture},night:{value:0},warm:{value:0},heightPx:{value:720},aperture:{value:1}};
  const film=new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 st;
      void main() {
        st=uv;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
    fragmentShader:`
      uniform sampler2D photo;
      uniform float night,warm,heightPx,aperture;
      varying vec2 st;
      float hash(vec2 a){return fract(52.982*(fract(dot(a,vec2(.06711,.005838)))));}
      void main(){
        vec2 q=st-.5;
        float band=smoothstep(.21,.55,abs(q.y-.025)+.11*q.x*q.x);
        float radius=max(1.,heightPx*.007*band*aperture);
        vec3 c=textureLod(photo,st,log2(radius)).rgb;
        vec3 bloom=textureLod(photo,st,3.15).rgb*.6+textureLod(photo,st,4.65).rgb*.4;
        c+=max(bloom-vec3(.4,.31,.23),0.)*vec3(.36,.32,.27);
        float l=dot(c,vec3(.23,.68,.09));
        c=mix(vec3(l),c,1.1);
        c=max(c,vec3(0.));
        vec2 d=(st-vec2(.078,1.03))*vec2(1.12,1.);
        float glow=exp(-4.3*dot(d,d));
        float shaft=pow(max(.0,.5+.5*sin(39.*st.x+16.*st.y+1.7*sin(st.x*62.+st.y*27.))),2.);
        c+=vec3(1.,.63,.23)*glow*(.17+.08*warm+.05*shaft)*(1.-night);
        c+=vec3(.015,.034,.047)*night*(1.-st.y)*.36;
        c*=1.065-.71*dot(q,q);
        c=pow(c,vec3(1.065,1.046,1.026));
        c+=vec3(.004,.011,.016)*(1.-smoothstep(.02,.38,l));
        c=mix(c,1.-.24*exp(-max(c-.76,vec3(0.))*4.15),step(.76,c));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(hash(gl_FragCoord.xy)-.5)/195.;
      }`
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),film);
  quad.frustumCulled=false;
  post.add(quad);
  const sunDay=new T.Color(0xffe0ac), sunNight=new T.Color(0x799ddc),skyDay=new T.Color(0xfff5e1),skyNight=new T.Color(0x7199c7);
  const fogDay=new T.Color(0xffdbac),fogNight=new T.Color(0x1c3359);
  const groundDay=new T.Color(0xacb7c9),groundNight=new T.Color(0x4e5589);
  let w=0,h=0;
  function resize(width,height){
    if(width===w&&height===h)return;
    w=width;h=height;
    renderer.setSize(w,h,false);
    target.setSize(w,h);
    uniforms.heightPx.value=h;
  }
  function draw(camera,focus,night,levels,close) {
    const {pad=0,drone=0,cloud=0}=levels;
    sun.color.copy(sunDay).lerp(sunNight,night);
    sun.intensity=mix(2.98,1.72,night)+.27*pad;
    fill.color.copy(skyDay).lerp(skyNight,night);
    fill.groundColor.copy(groundDay).lerp(groundNight,night);
    fill.intensity=mix(1.68,1.04,night)-drone*.13;
    scene.fog.near=focus*.84;
    scene.fog.far=focus+36;
    scene.fog.color.copy(fogDay).lerp(fogNight,night);
    scene.background.copy(scene.fog.color);
    uniforms.night.value=night;
    uniforms.warm.value=pad+cloud;
    uniforms.aperture.value=close? .38:1;
    renderer.setRenderTarget(target);
    renderer.render(scene,camera);
    renderer.setRenderTarget(null);
    renderer.render(post,lens);
  }
  return {resize,draw};
}
