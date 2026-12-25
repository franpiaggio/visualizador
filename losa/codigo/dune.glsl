// Losa · Francisco Piaggio
// Un techo de hormigón sin fin, a cuatrocientos metros de altura. Por los huecos cae la arena del desierto de
// arriba y entra el sol. Una sola persona sube la duna. Una tormenta apaga los haces, de lejos a cerca, y
// después la luz vuelve, hueco por hueco. Nada de la estructura se mueve.
// Medidas en metros. Una pasada, sin canales. Se puede pegar en la pestaña Image de Shadertoy.
#ifndef PACE
#define PACE 1.
#endif
// Mirada libre: giro y altura, en radianes. La página la toma del arrastre.
#ifndef LOOK
#define LOOK vec2(0.)
#endif

const float PI=3.141592654,TAU=6.283185307;
const float LOOP=120.;                       // duración del guion, en segundos
const float P=460.,ROW=1380.;                // entre pilares, y entre una nave con huecos y la siguiente
const float H0=400.,H1=480.;                 // cara de abajo y cara de arriba de la losa
const float FAR=4700.;
const vec3 L=vec3(0.,.691201,.722662);       // hacia el sol: la luz de un hueco cae justo en la duna del anterior
const vec3 SUN=vec3(1.,.84,.64);

// <camara>
const int KN=26;
const float KT[27]=float[27](0.,8.,13.,17.,20.,23.,26.,30.,33.,36.5,40.5,45.,48.5,52.,54.8,57.5,60.5,64.5,69.5,75.,82.,87.,93.5,99.,106.5,113.,120.);
const vec4 KA[27]=vec4[27](vec4(14.,11.,-120.,0.8),vec4(9.,11.5,-102.,0.8),vec4(5.,22.,-92.,0.8),vec4(1.,57.,-60.,0.8),vec4(-1.,104.,30.,0.79),vec4(-1.,186.,150.,0.79),vec4(0.,282.,280.,0.78),vec4(0.,414.,414.,0.77),vec4(0.,530.,456.,0.76),vec4(4.,634.,428.,0.75),vec4(9.,686.,402.,0.74),vec4(13.,706.,384.,0.74),vec4(15.,702.,376.,0.74),vec4(13.,676.,384.,0.74),vec4(10.,618.,406.,0.74),vec4(2.,478.,450.,0.75),vec4(-30.,310.,350.,0.76),vec4(-92.,140.,60.,0.77),vec4(-130.,62.,-176.,0.78),vec4(-136.,32.,-330.,0.78),vec4(-126.,24.,-366.,0.78),vec4(-122.,18.,-354.,0.78),vec4(-124.,13.,-322.,0.74),vec4(-116.,12.5,-296.,0.74),vec4(-76.,12.,-238.,0.79),vec4(-12.,11.5,-170.,0.8),vec4(14.,11.,-120.,0.8));
const vec4 MA[27]=vec4[27](vec4(0.6544,-0.0745,4.318,0.0001),vec4(-0.9483,0.343,1.6672,-0.0003),vec4(-0.8988,5.349,2.1017,0.0008),vec4(-0.9256,11.7593,19.9002,-0.0026),vec4(-0.3364,21.5183,36.773,-0.0015),vec4(0.2712,31.1674,43.0077,-0.0012),vec4(0.2517,31.812,41.1961,-0.0035),vec4(-0.203,36.9876,24.2411,-0.0028),vec4(0.5218,36.9343,1.634,-0.0033),vec4(1.4043,21.2753,-10.3618,-0.0029),vec4(1.0536,7.487,-4.3882,-0.0013),vec4(0.8278,1.4538,-3.6305,0.0003),vec4(0.0255,-4.0507,0.131,0.0001),vec4(-0.9298,-10.9655,3.1067,-0.0005),vec4(-1.2589,-37.2552,17.7684,0.0019),vec4(-6.1462,-58.5456,-1.1817,0.0041),vec4(-14.527,-52.2525,-60.4322,0.0028),vec4(-13.1791,-29.5943,-67.2409,0.0024),vec4(-3.4602,-7.6849,-35.3509,0.0011),vec4(0.6771,-3.0132,-17.3212,-0.0005),vec4(1.4468,-0.7777,1.3874,0.0011),vec4(0.0173,-1.2302,3.7953,-0.0033),vec4(0.2366,-0.3178,4.8674,-0.0047),vec4(2.6944,-0.011,5.4955,0.0046),vec4(8.8907,-0.0867,9.9228,0.0048),vec4(7.8781,-0.071,9.6834,-0.0001),vec4(0.6544,-0.0745,4.318,0.0001));
const vec4 KB[27]=vec4[27](vec4(-0.1047,0.2793,0.,0.1047),vec4(-0.0873,0.2967,0.,0.1047),vec4(-0.0873,0.192,0.,0.0524),vec4(-0.0698,-0.1571,0.,0.0524),vec4(-0.0175,0.1745,0.,0.0349),vec4(0.,0.6632,0.,0.0175),vec4(0.,0.7505,0.,0.),vec4(0.,0.7156,0.,0.),vec4(0.0524,0.3142,0.,0.),vec4(0.2793,-0.0698,0.,0.0349),vec4(0.7679,-0.1396,0.,0.0524),vec4(1.2566,-0.1222,0.,0.0524),vec4(1.2566,-0.0698,0.,0.0349),vec4(0.8029,0.0349,0.,0.),vec4(0.384,-0.0873,0.,0.),vec4(0.1047,-0.4189,0.,0.),vec4(0.,-0.2094,0.,0.),vec4(0.,0.0349,0.,0.),vec4(0.0524,0.1396,0.,0.),vec4(0.1222,0.192,0.,0.0349),vec4(0.1396,0.2269,0.,0.0698),vec4(-0.1047,0.3316,0.,0.0698),vec4(-0.733,0.733,0.,0.),vec4(-0.6283,0.7505,0.,0.),vec4(-0.0698,0.3491,0.,0.0873),vec4(0.,0.2793,0.,0.1047),vec4(-0.1047,0.2793,0.,0.1047));
const vec4 MB[27]=vec4[27](vec4(-0.0076,-0.0013,0.,0.0022),vec4(0.003,0.0101,0.,-0.0087),vec4(-0.0009,-0.0909,0.,-0.0044),vec4(0.0141,0.007,0.,-0.0021),vec4(0.0136,0.1791,0.,-0.0066),vec4(0.0013,0.097,0.,-0.0063),vec4(-0.0015,0.0087,0.,-0.003),vec4(0.0052,-0.0798,0.,-0.0008),vec4(0.0352,-0.1484,0.,0.0049),vec4(0.0969,-0.0613,0.,0.0094),vec4(0.1333,0.0037,0.,0.0014),vec4(0.0628,0.006,0.,-0.0018),vec4(-0.0735,0.0297,0.,-0.0095),vec4(-0.1579,0.0097,0.,-0.0049),vec4(-0.1329,-0.1179,0.,0.0013),vec4(-0.0687,-0.0409,0.,-0.0004),vec4(-0.0119,0.1037,0.,0.0003),vec4(0.0076,0.0332,0.,-0.0008),vec4(0.0123,0.0131,0.,0.0031),vec4(0.0128,0.0062,0.,0.007),vec4(-0.018,0.0066,0.,0.0035),vec4(-0.0887,0.0466,0.,-0.0062),vec4(-0.049,0.0441,0.,-0.0081),vec4(0.0676,-0.0359,0.,0.0079),vec4(0.0483,-0.0381,0.,0.0086),vec4(-0.0131,0.0018,0.,-0.0007),vec4(-0.0076,-0.0013,0.,0.0022));
// Lomo de la duna grande, por donde sube la persona. s: metros hasta la cumbre.
const vec2 ARM=vec2(-.6,-.8);
float bend(float s){ return 19.*sin(s*.040+.5)*s/(s+36.); }
// Dónde está. La tormenta la tapa en la cumbre; cuando se va, está otra vez abajo, subiendo.
vec3 person(float t){
 float s=max(t<60.?54.-t:174.-t,1.);
 vec2 q=ARM*s+vec2(-ARM.y,ARM.x)*bend(s);
 return vec3(q.x,49.-.31*sqrt(s*s+90.),q.y+30.);
}
// </camara>

float T,W;               // segundo del guion. W es un tiempo que va y vuelve: cierra con el bucle
float SLP,S0,S1,SM;      // cuánto se corre la luz por cada metro que baja, y al cruzar cada cara de la losa
float ZW,TOP,FRONT,BACK,STORM; // el muro de la tormenta, su altura, hasta dónde llega su sombra, el borde de atrás y cuánto oscurece
vec3 BEAM,AIR;           // color de los haces y del aire de abajo
vec3 Q; vec2 GO; float STEP,CLOUD;   // la persona, y a qué distancia está el muro de polvo

float sat(float x){ return clamp(x,0.,1.); }
float sq(float x){ return x*x; }
float h1(vec2 p){
 uvec2 q=uvec2(ivec2(floor(p)));
 uint n=q.x*1597334677u^q.y*3812015801u;
 n=(n^(n>>16u))*0x7feb352du;
 n=(n^(n>>15u))*0x846ca68bu;
 return float(n^(n>>16u))*2.32830644e-10;
}
float vn(vec2 p){
 vec2 i=floor(p),f=fract(p);
 f=f*f*(3.-2.*f);
 return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);
}
// Igual, pero se repite cada n celdas hacia abajo: así la arena cae sin saltos en el bucle.
float vw(vec2 p,float n){
 vec2 i=floor(p),f=p-i; float a=mod(i.y,n),b=mod(i.y+1.,n);
 f=f*f*(3.-2.*f);
 return mix(mix(h1(vec2(i.x,a)),h1(vec2(i.x+1.,a)),f.x),mix(h1(vec2(i.x,b)),h1(vec2(i.x+1.,b)),f.x),f.y);
}
// Más barato y menos parejo, para el polvo.
float fn(vec2 p){
 vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f);
 vec4 x=fract((i.x+vec4(0,1,0,1))*.1031),y=fract((i.y+vec4(0,0,1,1))*.1031),d=x*(y+33.33)+y*(x+33.33)+x*(x+33.33),h=fract((x+y+d*2.)*(x+d));
 h.xy=mix(h.xy,h.zw,f.y); return mix(h.x,h.y,f.x);
}

// ---------------------------------------------------------------- guion

// Relámpagos adentro de la tormenta. Son dos, lejanos.
float bolt(float t,float z,float x){
 float u=T-t; if(u<0.||u>3.)return 0.;
 return (smoothstep(0.,.12,u)*exp(-u*4.5)+.8*smoothstep(.26,.40,u)*exp(-max(u-.3,0.)*3.2))*exp(-sq((z-x)/1100.));
}
// Cuánta luz entra por lo que hay encima de la losa, a z metros. La sombra de la tormenta viene de lejos y se va igual.
float lightAt(float z){
 if(SLP<.5)return .030*smoothstep(57.5,59.,T)*(1.-smoothstep(64.,65.5,T))+.20*bolt(59.3,z,1900.)+.24*bolt(62.4,z,900.);
 float a=1.-smoothstep(-130.,130.,z-FRONT);
 return T<62.?a:a*smoothstep(-90.,90.,z-BACK);
}
// ---------------------------------------------------------------- arena

// Perfil de una duna: sube despacio de cara al viento y cae de golpe del otro lado.
float crest(float x){ x=fract(x); return x<.17?x/.17:(1.-x)/.83; }
float dunes(vec2 q){
 float a=crest(q.y*.0021+.15*sin(q.x*.0060+1.)+.06*sin(q.x*.0157+q.y*.003)+.3),b=crest(q.y*.0069+.24*sin(q.x*.0121+2.)+.10*sin(q.x*.0290+.7)+q.x*.0008);
 return 10.*a*a+7.*b*b*(.35+.65*a);
}
float smax(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return max(a,b)+h*h*k*.25; }
vec2 cell(vec2 q){ return vec2(q.x-ROW*round(q.x/ROW),q.y-P*round(q.y/P)); }
// Abajo: dunas bajas, arena juntada al pie de los pilares y una duna grande, de lomo curvo, debajo de cada hueco.
float low(vec2 q){
 vec2 c=cell(q),a=abs(mod(q,P)-P*.5);
 float h=smax(.55*dunes(q),15.-.50*length(max(a-26.,0.)),8.);
 c.y-=30.; if(mod(round(q.y/P),2.)>.5)c.x=-c.x;
 if(dot(c,c)<40000.){
  float s=dot(c,ARM),t=dot(c,vec2(-ARM.y,ARM.x)); t-=s>0.?bend(s):13.*sin(s*.035);
  h=smax(h,46.06-(s>0.?.31:.40)*(sqrt(s*s+90.)-9.487)-(t>0.?.60:.46)*abs(t),9.);
 }
 return h;
}
// Arriba: otro desierto, que se escurre por los huecos como en un reloj de arena.
float high(vec2 q){
 vec2 v=abs(mod(q,P)-P*.5);
 float h=12.+1.2*dunes(q+vec2(730.,140.));
 h=smax(h,31.-.48*length(max(v-vec2(36.,15.),0.)),9.);
 return H1+1.+min(h,.56*max(length(cell(q))-115.,-1.));
}

void script(){
 bool dark=T>57.5&&T<65.5;
 SLP=dark?0.:1.04552; S0=SLP*H0; S1=SLP*H1; SM=SLP*440.;
 float t=T<62.?T:T-LOOP,v=82.5-T;
 float u=54.6-t; ZW=460.+u*(90.+4.35*abs(u)); TOP=500.+400.*smoothstep(31.,48.,t); FRONT=ZW-SLP*TOP; BACK=460.+v*(150.+6.*abs(v));
 STORM=smoothstep(45.,56.,T)*(1.-smoothstep(68.,84.,T));
 BEAM=dark?vec3(.88,.78,.68):SUN;
 AIR=mix(vec3(.0036,.0039,.0044),vec3(.0036,.0031,.0027),STORM);
 Q=person(T); Q.y=low(Q.xz); vec3 q=person(T+.5)-Q; GO=normalize(q.xz+vec2(1e-5,0.)); if(T>59.5&&T<60.)GO=-ARM;
 STEP=TAU*.9*T;
}

// Lo mismo, como distancia: está apoyada en la losa y termina en el borde del hueco.
float upper(vec3 p){ return max(max((p.y-high(p.xz))*.8,H1-1.-p.y),113.-length(cell(p.xz))); }

// ---------------------------------------------------------------- hormigón

float solid(vec3 p){
 float r=length(cell(p.xz)),d;
 // la losa. El hueco tiene un escalón
 d=max(max(H0-p.y,p.y-H1),-min(r-115.,max(r-127.,p.y-430.)));
 if(p.y>440.){
  // la punta de cada pilar asoma por arriba, cortada en diagonal
  vec2 v=mod(p.xz,P)-P*.5; float k=h1(floor(p.xz/P)+50.),e=max(max(abs(v.x)-36.,abs(v.y)-15.),(p.y-H1-70.-150.*k-v.x*(k>.5?.6:-.6))*.86);
  e=max(e,min(3.5-abs(v.x),e+6.));
  return min(min(d,e),190.);
 }
 // casetones, vigas y pilares
 vec2 c=abs(mod(p.xz,23.)-11.5),a=abs(mod(p.xz,P)-P*.5); float m=max(c.x,c.y);
 d=max(d,-max(min(max(m-8.8,p.y-413.),max(m-5.8,p.y-421.)),144.-r));
 d=min(d,max(min(a.x,a.y)-11.,374.-p.y));
 // cada pilar es una pirámide escalonada, puesta al revés
 m=max(a.x,a.y); float k=clamp(floor((m+p.y-122.)/50.),0.,7.),j=min(k+1.,7.);
 float e=min(max(m-26.-12.*k,k>0.?96.+38.*k-p.y:-1e3),max(m-26.-12.*j,96.+38.*j-p.y));
 return min(d,max(e,min(3.-min(a.x,a.y),e+4.)));
}
float map(vec3 p){
 float d=solid(p);
 if(p.y>440.)return min(d,p.y>H1+110.?p.y-H1-60.:upper(p));
 return p.y>d+50.?d:min(d,p.y>90.?p.y-50.:(p.y-low(p.xz))*.8);
}
float march(vec3 ro,vec3 rd,float px){
 float t=0.;
 for(int i=0;i<120;i++){
  vec3 p=ro+rd*t; float d=map(p);
  if(d<.004+px*t*.5)break;
  t+=d;
  if(t>FAR||(p.y>760.&&rd.y>=0.)){ t=1e5; break; }
 }
 return t;
}
vec3 normalAt(vec3 p,float h){
 vec3 n=vec3(0.);
 for(int i=0;i<4;i++){
  vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);
  n+=e*solid(p+e*h);
 }
 return normalize(n);
}
float occ(vec3 p,vec3 n){
 float a=0.,h=1.6,s=1.;
 for(int i=0;i<5;i++){ a+=s*sat(1.-map(p+n*h)/h); h*=2.3; s*=.86; }
 return exp(-.62*a);
}

// ---------------------------------------------------------------- luz

// Cuánto sol llega a un punto de abajo: pasa si entra por la boca de arriba y sale por la de abajo.
float lit(vec3 p){
 float x=p.x-ROW*round(p.x/ROW),z=p.z-SLP*p.y,k=P*round((z+SM)/P);
 float a=115.-length(vec2(x,z+S1-k)); if(p.y<H0)a=min(a,127.-length(vec2(x,z+S0-k)));
 return smoothstep(-1.,1.,a/(1.2+.005*max(H0-p.y,0.)))*lightAt(z+S1);
}
// Lo que rebota: cada duna con sol alumbra hacia arriba, cada hueco hacia abajo y el polvo encendido, de costado.
vec3 bounce(vec3 p,vec3 n){
 float x=p.x-ROW*round(p.x/ROW),k=round(p.z/P),u=0.,w=0.,b=0.;
 for(int i=-1;i<=1;i++){
  float z=(k+float(i))*P,S=lightAt(SLP<.5?z:z+P); b+=S;
  vec3 v=vec3(-x,20.-p.y,z+25.-p.z); float d=dot(v,v); v*=inversesqrt(d);
  u+=S*sat(.20+.80*dot(n,v))*(.42+.58*max(-v.y,0.))/(1.+d/30000.);
  v=vec3(-x,H0-p.y,z-p.z); d=dot(v,v); v*=inversesqrt(d);
  w+=lightAt(z)*sat(.25+.75*dot(n,v))*max(v.y,0.)/(1.+d/30000.);
 }
 b*=.33*(.30+.50*max(n.y,0.)+.70*sat(-sign(x)*n.x))*exp(-abs(x)/300.);
 return BEAM*(u*.185+b*.022)+(SLP<.5?BEAM*w*.45:vec3(.78,.90,1.)*w*.055);
}
float phase(float c){ return .060+.085*pow(.5+.5*c,4.)+.20*pow(max(c,0.),14.)+.30*pow(max(c,0.),80.); }

// Hormigón con nervaduras de encofrado cada siete metros, juntas de colada y manchas.
vec3 concrete(vec2 uv,float w,float seed,float rib){
 float x=uv.x/7.2,f=abs(fract(x)-.5)*7.2,a=max(.18,w*.7),g=1.-smoothstep(.75-a,.75+a,3.6-f);
 float tone=1.-.50*rib*g*min(1.,1.5/(1.5+w*w*.5));
 if(rib<.5){ vec2 m=vec2(12.,6.),i=floor(uv/m),e=(.5-abs(fract(uv/m)-.5))*m; a=max(.08,w*.7); tone*=(1.-.45*(1.-smoothstep(a*.3,a,min(e.x,e.y)))*min(1.,.12/a))*(1.+.10*(h1(i+seed*9.)-.5)*(1.-smoothstep(3.,8.,w))); }
 tone*=1.+.10*(h1(vec2(floor(x),seed))-.5)*(1.-smoothstep(3.,9.,w));
 float y=abs(fract(uv.y/14.+seed*.3)-.5)*14.; a=max(.12,w*.7); tone*=1.-.40*rib*(1.-smoothstep(a*.4,a,7.-y))*min(1.,.20/a);
 float b0=vn(uv*.0085+seed*2.),b1=vn(uv*.037+seed),b2=vn(uv*.21+9.),s0=vn(vec2(uv.x*.085+seed,uv.y*.0065)),s1=vn(vec2(uv.x*.42,uv.y*.021+seed));
 tone*=.42+.46*b0+.26*b1+.14*b2*(1.-smoothstep(1.,4.,w))+.05;
 tone*=1.-(.10+.34*rib)*smoothstep(.50,.92,.62*s0+.38*s1);
 float fine=1.-smoothstep(.02,.14,w);
 if(fine>0.){ float y=uv.y/.24,k=floor(y); tone*=1.+fine*(.18*(h1(vec2(k,floor(uv.x/3.4+h1(vec2(k,2.)))))-.5)-.26*(1.-smoothstep(0.,.09+w*3.,min(y-k,1.-y+k)))); }
 return mix(vec3(.205,.203,.200),vec3(.292,.284,.268),sat(.2+.6*b1))*max(tone,.08);
}
// Luz del cielo arriba de la losa. Cuando llega la tormenta queda solo la que viene de atrás.
vec3 open(vec3 n,float S){ return mix(vec3(.0150,.0125,.0104)*(.6+.4*n.y-.5*n.z),vec3(.034,.036,.038)*(.55+.45*n.y)+SUN*.020*sat(.4+.6*dot(n,L)),S); }

vec3 shade(vec3 p,vec3 rd,float t,float w){
 bool up=p.y>440.; float g=up?upper(p):(p.y-low(p.xz))*.8; vec3 n,c,E;
 if(g>solid(p)){
  n=normalAt(p,max(.02,w*.8)); float ao=occ(p,n),v=w/max(.15,-dot(n,rd)),r=length(cell(p.xz)); vec3 m=abs(n);
  vec2 uv=m.y>.7?p.xz:r<131.&&p.y>399.?vec2(atan(cell(p.xz).x,cell(p.xz).y)*120.,p.y):m.x>m.z?vec2(p.z,p.y):vec2(p.x,p.y);
  c=concrete(uv,v,m.x>m.z?3.:7.,m.y>.7||(p.y>H0&&!up)?0.:.75);
  float nl=dot(n,L);
  float S=lightAt(p.z+(H1-p.y)*SLP);
  if(p.y>H1)E=open(n,S)*ao+SUN*.42*S*max(nl,0.);
  else{
   E=bounce(p,n)+AIR*.8;
   if(p.y>H0)E+=(open(n,S)*1.5+SUN*S*.36*sat(.3-.7*n.z))*smoothstep(H0-20.,H1,p.y);   // adentro del hueco entra luz de arriba y rebota de un lado al otro
   E=E*ao+(nl>0.?BEAM*.42*nl*lit(p):vec3(0.));
  }
  return c*E;
 }
 // arena
 vec2 q=p.xz; float e=max(.3,w*.8),v;
 n=up?vec3(high(q-vec2(e,0.))-high(q+vec2(e,0.)),2.*e,high(q-vec2(0.,e))-high(q+vec2(0.,e))):vec3(low(q-vec2(e,0.))-low(q+vec2(e,0.)),2.*e,low(q-vec2(0.,e))-low(q+vec2(0.,e)));
 n=normalize(n); v=w/max(.07,-dot(rd,n));                         // cuánto suelo tapa un píxel
 float n0=vn(q*.021+3.),n1=vn(q*.16+11.),n2=vn(q*.9),k=1.-smoothstep(.05,.30,v),j=1.-smoothstep(.22,1.,v),l=1.-smoothstep(.012,.05,v);
 // ondas que deja el viento
 float g0=q.y*.62-q.x*.11+3.2*n1+9.*n0,a=q.y*4.3+q.x*1.05+5.*n1+9.*n0,b=q.y*18.+q.x*3.4+10.*n1+3.*n2;
 vec2 o=vec2(.29,.96)*(.026*cos(g0)*(1.-smoothstep(2.,9.,v))+.065*cos(a)*j*(.3+.7*n0)+.15*cos(b)*l)+(vec2(n1,n2)-.5)*vec2(.05*j,.06*k);
 n=normalize(n+vec3(o.x,0.,o.y));
 c=vec3(.262,.226,.182)*(.80+.24*n0+.14*(n1-.5)+.10*(n2-.5)*k);
 float nl=max(dot(n,L),0.);
 if(up){
  float S=lightAt(p.z+(H1-p.y)*SLP),z=P*(floor(q.y/P)+.5); if(z<q.y)z+=P;
  // la sombra que tira el pilar que asoma adelante
  float x=mod(q.x,P)-P*.5,h=h1(vec2(floor(q.x/P),floor(z/P))+50.),y=70.+150.*h+x*(h>.5?.6:-.6)-(p.y-H1),d=z-15.-q.y,pn=.6+.010*d;
  S*=1.-smoothstep(-pn,pn,36.-abs(x))*smoothstep(-pn,pn,y*SLP-d);
  E=open(n,S)+SUN*.42*S*nl;
 }else{
  E=bounce(p,n)+AIR*.8; vec3 u=p-Q; float d=length(u.xz),S=lit(p);
  if(S>0.){ if(d<7.)S*=1.-.92*step(u.z,.1)*(1.-smoothstep(-.05-v*.5,.05+v*.5,abs(u.x)-.20))*smoothstep(-2.2,-1.6,u.z); E+=BEAM*.42*S*nl; }
  // huellas
  vec2 f=vec2(q.x,q.y-30.); float s=dot(f,ARM),y=dot(f,vec2(-ARM.y,ARM.x))-bend(max(s,0.)),r=174.-T; if(T<60.)r=54.-T;
  if(abs(y)<2.&&s>r&&s<130.)c*=1.-.42*(1.-smoothstep(.16,.30+v*.5,abs(abs(y)-.12)))*min(1.,.5/(.2+v));
 }
 return c*E;
}

// ---------------------------------------------------------------- cielo y tormenta

vec3 sky(vec3 rd){
 float c=max(dot(rd,L),0.),y=max(rd.y,0.); vec2 q=rd.xz/(rd.y+.22);
 vec3 a=mix(vec3(.060,.055,.048),vec3(.026,.030,.034),1.-exp(-2.4*y));
 a*=.80+.42*vn(q*vec2(.8,2.2)+vec2(W*.01,3.))+.16*vn(q*vec2(2.4,6.)+W*.015);
 a+=SUN*(.055*pow(c,5.)+.10*pow(c,40.)+.30*pow(c,420.));
 return a+SUN*2.4*sq(smoothstep(.99974,.99998,c));
}
// Bultos redondos con grietas entre medio, como los de una nube de polvo.
// n: cuántos tamaños de bulto. Puede no ser entero, para que el detalle aparezca de a poco.
float puff(vec2 q,float n){
 float s=0.,a=1.; q+=.13*vec2(fn(q*2.3+3.),fn(q*2.3+19.));
 for(float i=0.;i<n;i++){ s+=a*mix(.36,abs(2.*fn(q)-1.),min(n-i,1.)); q=mat2(.8,.6,-.6,.8)*q*2.17+vec2(7.3,3.1); a*=.54; }
 return s;
}
vec3 dusk(vec3 rd){ return mix(vec3(.016,.0105,.0064),vec3(.0052,.0034,.0024),smoothstep(52.,59.,T))*(.8+.5*rd.y); }

// Aire de arriba: calima pareja y, cuando llega, el muro de la tormenta.
vec3 over(vec3 c,vec3 ro,vec3 rd,float t0,float t1){
 vec3 hz=mix(vec3(.056,.051,.045),vec3(.030,.024,.018),smoothstep(38.,52.,T)*(T<62.?1.:0.)*smoothstep(-.2,.7,rd.z))+SUN*.05*pow(max(dot(rd,L),0.),5.);
 if(t1<FAR)c=mix(hz,c,exp(-.00026*(t1-t0)));
 if(ro.y<440.){ c=mix(dusk(rd),c,SLP<.5?0.:lightAt(ro.z+rd.z*t0+260.)); if(T>50.)return c; }
 if(T<26.||T>60.)return c;
 if(rd.z>.02&&ro.z<ZW){
  float t=(ZW-ro.z)/rd.z,h,J=mix(90.,230.,smoothstep(250.,1100.,ZW-ro.z))*(.12+.88*smoothstep(0.,.5,rd.z)); vec3 p; vec2 q; const float K=.0019;
  // Lo más cerca que puede estar el muro y a qué altura lo cruza el rayo. Si queda detrás del suelo o el rayo le pasa por arriba, no hay nada que calcular.
  float m=max((ZW-1.84*J-ro.z)/rd.z,0.),y=ro.y-H1+rd.y*m;
  if(m<min(t1+20.,7500.)&&(rd.y>0.?y<1.36*TOP+40.:y>-40.)){
  for(int i=0;i<5;i++){ p=ro+rd*t; h=p.y-H1; q=vec2(p.x,h-T*7.)*K; t=max((ZW+.42*max(h-90.,0.)-J*puff(q,3.)-ro.z)/rd.z,0.); }
  p=ro+rd*t; h=p.y-H1; q=vec2(p.x,h-T*7.)*K;
  float top=.98*TOP*(.78+.34*vn(vec2(p.x*.0014,3.)))+.255*TOP*(.55*fn(q*2.1+5.)+.30*fn(q*4.9+vec2(0.,2.))+.17*fn(q*11.)*smoothstep(5000.,2000.,t));
  float a=(1.-smoothstep(-150.,40.,h-top))*smoothstep(-20.,40.,t1-t)*step(-40.,h)*(1.-smoothstep(3000.,7500.,t));
  if(a>0.){
  float n=6.-1.1*log2(max(t/1400.,1.)),b=puff(q,n),u=sat(.42+.95*(b-puff(q+vec2(.03,.13),n))+.80*(b-puff(q+vec2(.01,.035),n)));
  vec3 D=vec3(.36,.26,.17)*mix(vec3(.013,.0125,.012),vec3(.082,.077,.071),u)*(.35+.60*b)*(.60+.40*sat(h/700.))*mix(1.,.62,smoothstep(45.,54.,T));
  D+=SUN*vec3(1.,.72,.46)*(.10+.5*pow(max(dot(rd,L),0.),8.))*exp(-max(top-h,0.)/75.);
  D=mix(hz*.95,D,exp(-.00030*t)); c=mix(c,D,a); if(a>.5)CLOUD=t;
  }}
 }
 // el polvo llega antes que el muro: primero borra lo lejano y al final lo que está al lado
 float G=.013*exp(-max(ZW-160.-ro.z,0.)/110.);
 if(G>1e-6){                                                         // adentro pasa a los costados de la cámara
  vec2 u=rd.xy*2./(1.15+rd.z)+vec2(.10,-.06); float r=length(u),g=atan(u.y,u.x),l=log(r+.25);
  float s=.80+smoothstep(.1,.9,r)*(.20*fn(vec2(g*5.+l*2.,l*2.6-T*1.5))+.16*fn(vec2(g*17.,l*3.-T*2.6))-.18)+.40*(fn(u*1.7+vec2(T*.35,-T*.2)+.6*fn(u*3.1+T*.5))-.5)+.20*(fn(u*5.3+vec2(T*.9,-T*.5))-.5);
  c=mix(c,dusk(rd)*s,1.-exp(-G*(min(t1,3000.)-t0)));
 }
 return c;
}

// ---------------------------------------------------------------- aire de abajo

// Cada haz es un cilindro inclinado, así que el tramo de rayo que lo cruza se calcula exacto y no deja grano.
vec4 under(vec3 ro,vec3 rd,float t0,float t1){
 float sg=mix(.00040,.00075,STORM),ph=phase(dot(rd,L)),D=t1-t0; if(SLP<.5)ph=.16;
 vec3 I=AIR*(1.-exp(-sg*D));
 vec2 d=vec2(rd.x,rd.z-SLP*rd.y); float A=dot(d,d)+1e-6,z0=ro.z-SLP*ro.y,X0=ROW*round(ro.x/ROW);
 for(int j=0;j<2;j++){
  float X=X0+(j==0?0.:rd.x>0.?ROW:-ROW),x=ro.x-X,ta=t0,tb=t1;
  if(abs(rd.x)>1e-4){ vec2 u=(vec2(-360.,360.)-x)/rd.x; ta=max(ta,min(u.x,u.y)); tb=min(tb,max(u.x,u.y)); }
  if(tb<=ta)continue;
  float za=round((z0+d.y*ta+SM)/P),zb=round((z0+d.y*tb+SM)/P),n=min(abs(zb-za),10.),s=zb<za?-1.:1.;
  for(float i=0.;i<=n;i++){
   float c=(za+s*i)*P; vec2 u=vec2(x,z0+S1-c),v=vec2(x,z0+S0-c),m=.5*(u+v);
   float bu=dot(u,d),bv=dot(v,d),hu=bu*bu-A*(dot(u,u)-13225.),hv=bv*bv-A*(dot(v,v)-16129.),S=lightAt(c);
   if(hu>0.&&hv>0.&&SLP>.5){
    hu=sqrt(hu); hv=sqrt(hv); float a=max(max(-bu-hu,-bv-hv)/A,t0),b=min(min(-bu+hu,-bv+hv)/A,t1);
    if(b>a){
     vec3 p=ro+rd*mix(a,b,.3),q=ro+rd*mix(a,b,.75); float y=max(p.y,0.),e=min(115.-sqrt(max(dot(u,u)-bu*bu/A,0.)),127.-sqrt(max(dot(v,v)-bv*bv/A,0.)));
     float w=(.35+.65*fn(vec2(p.x,p.z-SLP*p.y)*.045+c)+.45*fn(vec2(q.x,q.z-SLP*q.y)*.11+c))*(.55+.80*fn(vec2(q.x*.011-W*.05+q.y*.004,q.y*.008-W*.06+q.z*.004)))*smoothstep(0.,26.,e);
     I+=BEAM*lightAt(z0+d.y*.5*(a+b)+S1)*ph*w*(1.+1.9*exp(-y/38.))*(exp(-sg*(a-t0))-exp(-sg*(b-t0)))*1.15;
    }
   }
   // y alrededor, lo que rebota adentro del polvo
   float t=clamp(-dot(m,d)/A,t0,t1),r=length(m+d*t);
   I+=BEAM*S*.052*exp(-r/140.)*exp(-sg*(t-t0))*(1.-exp(-sg*min(340./sqrt(A),D)));
  }
 }
 // polvo pegado al piso
 float H=17.,y0=max(ro.y+rd.y*t0,0.),y1=max(ro.y+rd.y*t1,0.),tr=exp(-sg*D);
 if(min(y0,y1)<80.){
  float g=abs(rd.y),m=g*D>.05?H*abs(exp(-y0/H)-exp(-y1/H))/g:D*exp(-y0/H); vec3 p=ro+rd*(rd.y<0.?max(t1-H/max(g,.03),t0):t0+min(120.,D));
  float n=mix(.45,smoothstep(.18,.85,.6*fn(p.xz*.008+vec2(W*.03,0.))+.4*fn(p.xz*.027+vec2(0.,W*.06))),smoothstep(0.,.06,g)),a=1.-exp(-.0034*m*n);
  I=mix(I,AIR*1.7+BEAM*.0055*lightAt(ro.z+rd.z*min(D,500.)),a*tr*.8); tr*=1.-a*.8;
 }
 return vec4(I,tr);
}
// Arena que cae. Se escurre por el borde del hueco y baja en cortinas. Con la tormenta cae por todos lados.
vec4 falls(vec3 ro,vec3 rd,float s,float px){
 vec4 o=vec4(0.,0.,0.,1.); float A=dot(rd.xz,rd.xz),X=ROW*round(ro.x/ROW),x=ro.x-X; if(A<1e-5||ro.y>470.)return o;
 float ta=0.,tb=s; if(abs(rd.x)>1e-4){ vec2 u=(vec2(-107.,107.)-x)/rd.x; ta=max(ta,min(u.x,u.y)); tb=min(tb,max(u.x,u.y)); } if(tb<=ta)return o;
 float za=round((ro.z+rd.z*ta)/P),zb=round((ro.z+rd.z*tb)/P),n=min(abs(zb-za),8.),g=zb<za?-1.:1.;
 for(float i=0.;i<=n;i++){
  float c=za+g*i; vec2 v=vec2(x,ro.z-c*P); float b=dot(v,rd.xz),h=b*b-A*(dot(v,v)-11236.); if(h<0.)continue; h=sqrt(h);
  for(int j=0;j<2;j++){
   float t=(-b+(j==0?-h:h))/A; if(t<1.||t>s)continue;
   vec3 p=ro+rd*t; vec2 e=(v+rd.xz*t)/106.; if(p.y>474.)continue;
   float m=smoothstep(.0,.42,abs(dot(e,rd.xz))/sqrt(A))*(smoothstep(.70,.93,e.y+.16*sin(c*2.1)*e.x)+.8*smoothstep(.985,.998,dot(e,vec2(cos(c*1.9+.4),sin(c*1.9+.4))))); m=mix(m,max(m,.40*smoothstep(.0,.5,abs(dot(e,rd.xz))/sqrt(A))),STORM); if(m<.01)continue;
   float a=atan(e.x,e.y)*106.,y=p.y+26.*T,w=px*t,f=H0+70.-p.y,l=1.-smoothstep(.6,3.,w),k=1.-smoothstep(3.,14.,w);
   float q=mix(.5,vw(vec2(a*.10+c*17.,y/52.),60.),k),r=mix(.5,vw(vec2(a*.36+c*7.,y/26.),120.),k),u=mix(.5,vw(vec2(a*1.4,y/13.),240.),l),z=vn(vec2(a*.12+c*31.,2.5));
   float D=m*smoothstep(.20,.75,z*.7+.3*q)*(.35+.65*q)*(.40+.60*r+.45*(u-.5))*exp(-f/420.)*1.5; D=(1.-exp(-D*(1.+1.5*STORM)))*smoothstep(2.,60.,t)*(1.-smoothstep(440.,470.,ro.y))*(1.-smoothstep(448.,472.,p.y));
   vec3 V=vec3(.262,.222,.175)*(BEAM*lit(p)*(.30+1.1*phase(dot(rd,L)))+bounce(p,-rd)*1.3+AIR);
   o.rgb+=o.a*D*V*exp(-.0004*t); o.a*=1.-D*.85;
  }
 }
 return o;
}

// ---------------------------------------------------------------- la persona

float seg(vec2 p,vec2 a,vec2 b,float r,float s){ vec2 u=p-a,v=b-a; float h=sat(dot(u,v)/dot(v,v)); return length(u-v*h)-mix(r,s,h); }
// Silueta de alguien con abrigo, vista desde cualquier lado. right: hacia la derecha de quien mira.
// Devuelve cuánto cubre y cuán cerca está del borde. w: desenfoque, en metros.
vec2 figure(vec2 p,float w,vec2 right){
 if(abs(p.x)>1.||p.y>2.2||p.y<-.3)return vec2(0.);
 float a=dot(GO,right),b=sqrt(max(1.-a*a,0.)),y=p.y-.018*cos(STEP*2.),k=.8*sin(STEP),x=p.x-.05*a*sat(p.y); vec2 q=vec2(x,y);   // a: de perfil, b: de espaldas
 vec2 f0=vec2(.40*k*a+.085*b,.05+.12*max(cos(STEP),0.)),f1=vec2(-.40*k*a-.085*b,.05+.12*max(-cos(STEP),0.));
 float d=min(seg(q,vec2(.05*b,.84),f0,.085,.055),seg(q,vec2(-.05*b,.84),f1,.085,.055));
 d=min(d,min(seg(q,f0,f0+vec2(.10*a,-.01),.045,.035),seg(q,f1,f1+vec2(.10*a,-.01),.045,.035)));
 d=min(d,min(seg(q,vec2(.17*b,1.36),vec2(-.24*k*a+.25*b,.86),.062,.045),seg(q,vec2(-.17*b,1.36),vec2(.24*k*a-.25*b,.86),.062,.045)));
 float c=mix(.225,.165,smoothstep(.60,1.02,y))*(.72+.28*b)+.05*abs(k*a)*smoothstep(1.,.6,y); c=mix(c,.150+.050*b,smoothstep(1.02,1.30,y)); c-=.13*smoothstep(1.34,1.50,y);
 d=min(d,max(abs(x+.02*a*(y-1.))-c,abs(y-1.03)-.47));
 d=min(d,min(length((q-vec2(.035*a,1.64))*vec2(1.06,.84))-.098,seg(q,vec2(.01*a,1.46),vec2(.03*a,1.60),.075,.060)));
 return vec2(1.-smoothstep(-w,w,d),smoothstep(-.055,-.008,d));
}
vec4 alone(vec3 ro,vec3 rd,float s,float px,out float at){
 vec4 o=vec4(0.,0.,0.,1.); at=0.; float h=length(rd.xz); if(h<1e-3||ro.y>440.)return o;
 vec3 n=vec3(rd.x,0.,rd.z)/h; float z=dot(Q-ro,n)/h,w=px*z; if(z<.5||z>s+2.)return o;
 vec3 p=ro+rd*z-Q; vec2 u=vec2(dot(p.xz,vec2(n.z,-n.x)),p.y),f=figure(u,max(w*.5,.006),vec2(n.z,-n.x));
 if(rd.y<-.4){                                                     // desde arriba se ven los hombros y la cabeza
  vec2 k=(ro+rd*((Q.y+1.45-ro.y)/rd.y)-Q).xz; w=max(w*.7,.006);
  f.x=max(f.x,1.-smoothstep(-w,w,min(length(vec2(dot(k,vec2(GO.y,-GO.x)),dot(k,GO)*1.6))-.25,length(k-GO*.05)-.12))); u.y=1.3;
 }
 if(f.x<=0.)return o;
 vec3 g=vec3(0.,1.,0.),coat=u.y>1.53?mix(vec3(.105,.082,.068),vec3(.032,.026,.022),smoothstep(-.3,.3,n.z)):vec3(.040,.040,.043);
 vec3 E=bounce(Q+g,normalize(g*.4-n))*1.2+AIR+BEAM*.42*lit(Q+g*1.4)*(.75*sat(.15-n.z*L.z)+.60*f.y*sat(n.z*L.z)*smoothstep(.7,1.6,u.y));
 o.rgb=f.x*coat*E; o.a=1.-f.x; if(f.x>.5)at=z;
 return o;
}

// ---------------------------------------------------------------- escena

vec3 trace(vec3 ro,vec3 rd,float px,out float depth){
 float t=march(ro,rd,px),at=0.; CLOUD=9e3; depth=min(t,CLOUD);
 float k=abs(rd.y)>1e-4?(H1-ro.y)/rd.y:1e6; if(k<0.)k=1e6;            // dónde cruza la losa
 vec3 c=t<9e4?shade(ro+rd*t,rd,t,t*px):k<FAR==ro.y<H1?sky(rd)*mix(2.4,1.,smoothstep(300.,470.,ro.y)):vec3(0.);
 if(ro.y>H1){
  if(k<min(t,FAR)){ vec4 a=under(ro,rd,k,min(t,FAR)); c=c*a.a+a.rgb; }
  c=over(c,ro,rd,0.,min(k,t)); depth=min(depth,CLOUD); return c;
 }
 if(k<t)c=over(c,ro,rd,k,t);
 float s=min(min(k,t),FAR); vec4 a=under(ro,rd,0.,s),f=falls(ro,rd,s,px);
 c=(c*a.a+a.rgb)*f.a+f.rgb;
 f=alone(ro,rd,s,px,at);
 if(f.a<1.){ a=under(ro,rd,0.,length(Q+vec3(0.,1.,0.)-ro)); c=c*f.a+f.rgb*a.a+a.rgb*(1.-f.a); if(at>0.)depth=at; }
 return c;
}
// Resplandor en el lente cuando la cámara está adentro de un haz y ve el sol.
vec3 flare(vec3 ro,vec3 rd){
 float S=ro.y>H1?lightAt(ro.z+(H1-ro.y)*SLP):lit(ro),z=dot(rd,L); if(S<.003||z<.1||SLP<.5)return vec3(0.);
 vec2 k=vec2(rd.x,dot(rd,vec3(0.,L.z,-L.y)))/z*30.; float l=length(k);
 return SUN*S*(.16/(l*l+.6)+.050*exp(-l*.30)+.016*exp(-l*.08));
}

// <camara>
void camera(float t,out vec3 ro,out mat3 M,out float f){
 int i=0;
 for(int k=1;k<KN;k++)if(t>=KT[k])i=k;
 float h=KT[i+1]-KT[i],u=(t-KT[i])/h,v=u*u*(3.-2.*u);
 vec2 m=h*vec2(u*(u-1.)*(u-1.),u*u*(u-1.));
 vec4 a=mix(KA[i],KA[i+1],v)+MA[i]*m.x+MA[i+1]*m.y,b=mix(KB[i],KB[i+1],v)+MB[i]*m.x+MB[i+1]*m.y;
 ro=a.xyz; f=a.w;
 float yaw=b.x+LOOK.x,pit=clamp(b.y+b.w*smoothstep(.9,1.7,iResolution.y/iResolution.x)+LOOK.y,-1.45,1.45);
 vec3 w=vec3(sin(yaw)*cos(pit),sin(pit),cos(yaw)*cos(pit)),r=vec3(cos(yaw),0.,-sin(yaw)),up=cross(w,r);
 float c=cos(b.z),s=sin(b.z);
 M=mat3(r*c+up*s,up*c-r*s,w);
}
// </camara>
// <color>
// Curva AgX de Troy Sobotka. Ajuste polinómico de Benjamin Wrensch (MIT).
vec3 agx(vec3 c){
 c=mat3(.842479062,.042328242,.042375655,.0784336,.878468636,.0784336,.079223745,.079166127,.879142974)*max(c,0.);
 c=clamp((log2(max(c,1e-10))+12.47393)/16.5,0.,1.);
 vec3 a=c*c,b=a*a;
 return 15.5*b*a-40.14*b*c+31.96*b-6.868*a*c+.4298*a+.1191*c-.00232;
}
// Exposición, contraste y un tinte partido: sombras frías, luces de arena.
vec3 grade(vec3 c){
 c=max(agx(c*4.4),0.);
 c=pow(c,vec3(1.50))*1.17;
 float l=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(l),c,1.10)*mix(vec3(.94,.99,1.07),vec3(1.02,1.,.96),smoothstep(.05,.55,l));
 return clamp(c,0.,1.);
}
// </color>

void mainImage(out vec4 fragColor,in vec2 fragCoord){
 T=mod(iTime*PACE,LOOP); W=LOOP/TAU*sin(T*TAU/LOOP);
 script();
 vec3 ro; mat3 M; float f;
 camera(T,ro,M,f);
 float S=1./sqrt(iResolution.x*iResolution.y);
 vec2 uv=(fragCoord-.5*iResolution.xy)*S;
 float depth; vec3 rd=normalize(M*vec3(uv,f));
 vec3 c=trace(ro,rd,S/f,depth)+flare(ro,rd);
 // el ojo se acostumbra a la oscuridad y a la claridad
 c*=mix(1.5,.95,smoothstep(330.,520.,ro.y))*mix(1.,2.3,smoothstep(48.,58.,T)*(1.-smoothstep(74.,86.,T)));
#ifdef HOST
 fragColor=vec4(min(c,vec3(60.)),depth);
#else
 fragColor=vec4(grade(c*(1.-.35*dot(uv,uv))),1.);
#endif
}
