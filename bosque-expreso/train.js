import * as T from './vendor/three.module.min.js';

const V = T.Vector3, X = new V(1,0,0), Y = new V(0,1,0), Z = new V(0,0,1);
const sides = [-1,1], tau = 2 * Math.PI;
const enamel = 0x087b66, pine = 0x075046, coal = 0x1b2127, iron = 0x38414b;
const roof = 0x303843, steel = 0xb7bab4, brass = 0xe59b36, gold = 0xffd777;
const red = 0xd43820, wine = 0x7c241c, ivory = 0xffe4a6;
const stackTop = new V(.86,1.89,0), lens = new V(1.32,1.19,0);

// Una malla por pieza rígida. Las primitivas comparten los búferes de color y posición.
function model() {
  const positions = [], normals = [], colors = [], indices = [];
  const p = new V(), color = new T.Color(), matrix = new T.Matrix4(), normal = new T.Matrix3();
  const cube = new T.BoxGeometry(), cylinders = new Map();
  function add(shape, paint, pos, scale, axis = Y) {
    const offset = positions.length/3;
    matrix.compose(pos, new T.Quaternion().setFromUnitVectors(Y,axis), scale);
    normal.getNormalMatrix(matrix);
    color.set(paint);
    const attrs = shape.attributes;
    for (let i=0; i<attrs.position.count; ++i) {
      p.fromBufferAttribute(attrs.position,i).applyMatrix4(matrix);
      positions.push(p.x,p.y,p.z);
      p.fromBufferAttribute(attrs.normal,i).applyNormalMatrix(normal);
      normals.push(p.x,p.y,p.z);
      colors.push(color.r,color.g,color.b);
    }
    if (shape.index) for (const i of shape.index.array) indices.push(i+offset);
    else for (let i=0; i<attrs.position.count; ++i) indices.push(i+offset);
  }
  function box(c,x,y,z,l,h,w) {
    add(cube,c,new V(x,y,z),new V(l,h,w));
  }
  function cyl(c,axis,x,y,z,r,l,top=r,n=16) {
    const key = n+'/'+top/r;
    if (!cylinders.has(key)) cylinders.set(key,new T.CylinderGeometry(top/r,1,1,n));
    add(cylinders.get(key),c,new V(x,y,z),new V(r,l,r),axis);
  }
  function bar(c,start,end,r) {
    const a = new V(...start), d = new V(...end).sub(a);
    const m = a.addScaledVector(d,.5), l = d.length();
    cyl(c,d.normalize(),m.x,m.y,m.z,r,l,r,6);
  }
  function canopy(x,y,l,w) {
    const shape = new T.Shape();
    shape.moveTo(-w/2,0);
    shape.quadraticCurveTo(0,.26,w/2,0);
    shape.lineTo(w/2,-.045);
    shape.lineTo(-w/2,-.045);
    const cover = new T.ExtrudeGeometry(shape,{depth:l,bevelEnabled:false,curveSegments:10});
    cover.rotateY(Math.PI/2);
    add(cover,roof,new V(x-l/2,y,0),new V(1,1,1));
    for (const s of sides) box(iron,x,y-.017,s*w/2,l,.055,.025);
  }
  function finish() {
    const geo = new T.BufferGeometry();
    geo.setIndex(indices);
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    return geo;
  }
  return { add, box, cyl, bar, canopy, finish };
}

function engine(body,glass) {
  const { box, cyl, bar, canopy } = body;
  // Bastidor, caldera de esmalte y puerta de la caja de humos.
  box(wine,-.05,.49,0,2.68,.27,.47);
  box(coal,.963,.31,0,.34,.258,.413);
  box(coal,-.055,.685,0,2.72,.075,1.01);
  box(red,-.055,.715,0,2.73,.037,1.025);
  cyl(enamel,X,.07,1.046,0,.345,1.28,.345,24);
  cyl(coal,X,.919,1.046,0,.358,.452,.358,24);
  for (const x of [-.43,-.08,.32,.686,1.11]) {
    const r = x>.6 ? .364 : .353;
    cyl(brass,X,x,1.046,0,r,.038,r,24);
    cyl(gold,X,x+.01,1.046,0,r+.002,.009,r+.002,24);
  }
  cyl(iron,X,1.15,1.046,0,.308,.03);
  cyl(coal,X,1.17,1.046,0,.28,.023,.245);
  cyl(brass,X,1.201,.97,0,.07,.047);
  bar(gold,[1.23,.89,-.09],[1.23,1.05,.09],.014);
  for (let i=0; i<12; ++i) cyl(steel,X,1.171,1.046+.29*Math.sin(i*tau/12),.29*Math.cos(i*tau/12),.012,.017,.012,6);
  cyl(brass,X,1.239,1.19,0,.129,.141);
  cyl(iron,X,1.3,1.19,0,.119,.024);
  glass.cyl(0xffed9c,X,1.317,1.19,0,.1,.016);

  // Chimenea acampanada, domos y silbato.
  cyl(iron,Y,.86,1.408,0,.17,.103,.098);
  cyl(coal,Y,.86,1.53,0,.094,.18,.104);
  cyl(brass,Y,.86,1.607,0,.119,.039);
  cyl(coal,Y,.86,1.738,0,.107,.238,.199);
  cyl(brass,Y,.86,1.848,0,.208,.035);
  cyl(iron,Y,.86,1.878,0,.221,.031);
  cyl(0x090e14,Y,.86,1.895,0,.176,.007);
  for (const x of [-.24,.366]) {
    cyl(brass,Y,x,1.39,0,.157,.065,.113);
    cyl(x<0 ? brass : pine,Y,x,1.456,0,.116,.113);
    cyl(x<0 ? gold : enamel,Y,x,1.532,0,.117,.049,.077);
  }
  cyl(gold,Y,-.438,1.485,.148,.031,.32);
  cyl(brass,Y,-.438,1.621,.148,.047,.065);

  // Placa 38, por los ciclos de la partitura.
  box(pine,-.958,.914,0,.864,.382,.986);
  box(enamel,-.958,1.284,0,.855,.525,.976);
  canopy(-.963,1.563,.995,1.123);
  box(coal,-1.015,1.698,0,.38,.06,.356);
  box(iron,-1.015,1.736,0,.419,.02,.398);
  for (const s of sides) {
    const z = s*.5;
    for (const x of [-1.156,-.781]) {
      box(brass,x,1.318,z,.338,.377,.03);
      box(coal,x,1.318,z*1.031,.301,.332,.019);
      glass.box(0xffc05b,x,1.316,z*1.054,.264,.288,.013);
      box(wine,x,1.389,z*1.075,.277,.019,.012);
    }
    box(gold,-.958,1.088,z,.868,.022,.034);
    box(brass,-.958,.908,z,.366,.205,.028);
    box(wine,-.958,.908,z*1.03,.329,.174,.014);
    for (const digit of [0,1]) {
      const x = -.958+s*(digit ? .07 : -.07);
      for (const dy of [-.056,0,.056]) box(gold,x,.908+dy,z*1.05,.087,.017,.011);
      box(gold,x+s*.039,.908,z*1.05,.017,.12,.011);
      if (digit) box(gold,x-s*.039,.908,z*1.05,.017,.12,.011);
    }
    for (const x of [-1.334,-.576]) cyl(brass,Y,x,.951,z*1.072,.017,.447);
    for (const y of [.27,.443,.606]) box(iron,-1.285,y,z*1.032,.236,.034,.103);
    cyl(brass,X,.251,1.126,z*.756,.02,1.564);
    for (const x of [-.355,.138,.61,.974]) cyl(brass,Z,x,1.126,z*.711,.019,.076);
    cyl(iron,X,1.026,.343,z*.935,.109,.379);
    cyl(brass,X,1.205,.343,z*.935,.113,.045);
    cyl(steel,X,1.235,.343,z*.935,.079,.023);
  }

  // Miriñaque rojo en abanico.
  box(red,1.256,.569,0,.122,.18,1.061);
  box(wine,1.386,.123,0,.079,.064,1.023);
  for (let i=-6; i<=6; ++i) {
    const z = i/12;
    bar(red,[1.292,.489,z*.93],[1.561-.318*Math.abs(z),.115,z],.023);
  }
  for (const s of sides) {
    bar(red,[1.562,.111,0],[1.398,.111,s*.51],.036);
    cyl(coal,X,1.341,.568,s*.339,.066,.111);
    cyl(iron,X,1.397,.568,s*.339,.091,.033);
  }
}

function suspension({box, bar}, span) {
  box(coal,0,.314,0,span*2+.26,.201,.5);
  for (const s of sides) {
    box(iron,0,.325,s*.251,span*2+.247,.082,.04);
    for (const x of [-span,span]) {
      box(coal,x,.233,s*.214,.148,.192,.073);
      bar(iron,[x,.195,s*.252],[x*.64,.334,s*.252],.03);
    }
  }
}

function tender(body) {
  suspension(body,.423);
  const { box, cyl, add } = body;
  box(iron,0,.446,0,1.35,.105,.95);
  box(red,0,.498,0,1.366,.042,.99);
  box(pine,0,.751,0,1.299,.475,.943);
  box(brass,0,.988,0,1.33,.037,.975);
  box(coal,0,1.008,0,1.269,.018,.921);
  for (const s of sides) {
    box(enamel,0,.753,s*.479,1.211,.364,.02);
    box(gold,0,.622,s*.493,1.115,.018,.015);
    cyl(brass,Z,0,.786,s*.495,.128,.03);
    cyl(wine,Z,0,.786,s*.517,.104,.022);
    for (let i=-1; i<=1; ++i) box(gold,i*.045,.786,s*.53,.023,i ? .08 : .136,.012);
    cyl(iron,Y,-.68,.724,s*.188,.016,.737);
  }
  for (let i=0; i<5; ++i) cyl(steel,Z,-.68,.428+i*.146,0,.012,.416);
  const lump = new T.IcosahedronGeometry(1);
  for (let i=0; i<40; ++i) {
    const x = (i%8-3.5)*.144, z = (Math.floor(i/8)-2)*.159;
    const h = 1.099-.191*(x*x+z*z)+.044*Math.sin(i*54);
    add(lump,i%3 ? coal : iron,new V(x,h,z),new V(.14,.122,.12),new V(Math.cos(i),1,Math.sin(i)).normalize());
  }
}

function coach(body,glass) {
  const { box, cyl, canopy } = body;
  suspension(body,.824);
  box(iron,0,.461,0,2.365,.091,.993);
  box(wine,0,.684,0,2.299,.385,.97);
  box(ivory,0,1.138,0,2.299,.523,.971);
  canopy(0,1.425,2.356,1.058);
  box(iron,0,1.557,0,1.927,.099,.41);
  box(roof,0,1.616,0,1.995,.045,.49);
  for (const x of [-.627,0,.627]) {
    cyl(coal,Y,x,1.648,0,.061,.05);
    cyl(iron,Y,x,1.682,0,.083,.03,.061);
  }
  for (const s of sides) {
    const z = .491*s;
    box(red,0,.682,z,2.252,.334,.033);
    box(gold,0,.568,z*1.04,2.252,.019,.018);
    box(brass,0,.871,z,2.315,.035,.065);
    box(red,0,1.351,z,2.294,.053,.051);
    for (let i=-3; i<=3; ++i) {
      const x = i*.308;
      box(wine,x,1.112,z,.263,.382,.027);
      box(coal,x,1.112,z*1.032,.226,.344,.019);
      glass.box(i%3 ? 0xffc865 : 0xffaf49,x,1.112,z*1.055,.2,.304,.012);
      box(wine,x,1.198,z*1.075,.215,.022,.011);
      if (i<3) box(wine,x+.154,.707,z*1.047,.015,.228,.012);
      if (Math.abs(i)<3) glass.box(0xffbc53,x,1.563,.209*s,.226,.044,.011);
    }
    for (const x of [-1.103,1.103]) {
      box(wine,x,.935,z,.054,.86,.059);
      cyl(brass,Y,x,.809,s*.552,.014,.47);
      box(iron,x,.355,z,.204,.051,.137);
    }
    box(wine,s*1.154,.942,0,.039,.855,.472);
    box(iron,s*1.174,.916,0,.027,.788,.394);
    glass.box(0xffb759,s*1.191,1.096,0,.011,.339,.261);
    cyl(coal,X,-1.171,.664,s*.33,.067,.073);
    glass.cyl(0xff3516,X,-1.214,.664,s*.33,.053,.023);
  }
}

const driverR = .326, smallR = .19, crankR = .161;
const driverPositions = [-1,-.321,.358];
function wheelset(big) {
  const { cyl, bar, finish } = model();
  const r = big ? driverR : smallR;
  cyl(coal,Z,0,0,0,.047,.79);
  for (const s of sides) {
    cyl(coal,Z,0,0,.297*s,r+.018,.021);
    cyl(steel,Z,0,0,.345*s,r,.084,r,24);
    cyl(big ? red : iron,Z,0,0,.386*s,r-.024,.02,r-.024,24);
    cyl(coal,Z,0,0,.399*s,r-.049,.014);
    const phase = s>0 ? 0 : Math.PI/2;
    for (let i=0; i<(big?12:6); ++i) {
      const a = phase+tau*i/(big?12:6);
      bar(big ? red : iron,[0,0,.409*s],[(r-.033)*Math.cos(a),(r-.033)*Math.sin(a),.409*s],big ? .019 : .014);
    }
    cyl(big ? red : iron,Z,0,0,.427*s,big ? .084 : .058,.048);
    cyl(brass,Z,0,0,.457*s,big ? .045 : .03,.021);
    if (big) {
      const x = crankR*Math.cos(phase), y = crankR*Math.sin(phase);
      bar(red,[0,0,.444*s],[x,y,.444*s],.041);
      cyl(iron,Z,x,y,.46*s,.046,.065);
    }
  }
  return finish();
}

function linkage() {
  const tie = model(), rod = model(), piston = model();
  tie.box(steel,0,0,0,1.363,.052,.036);
  for (const x of [-.679,0,.679]) {
    tie.cyl(brass,Z,x,0,0,.06,.063);
    tie.cyl(coal,Z,x,0,0,.027,.076);
  }
  rod.box(brass,.511,0,0,1.022,.045,.035);
  rod.cyl(steel,Z,0,0,0,.047,.05);
  piston.cyl(steel,X,.164,0,0,.025,.329);
  piston.cyl(iron,Z,0,0,0,.041,.058);
  return [tie.finish(),rod.finish(),piston.finish()];
}

export function createTrain(scene, track) {
  const paint = new T.MeshPhongMaterial({vertexColors:true,specular:0x252021,shininess:24});
  const light = new T.MeshBasicMaterial({vertexColors:true});
  function mesh(geo,parent,material=paint) {
    const obj = new T.Mesh(geo,material);
    obj.castShadow = obj.receiveShadow = material===paint;
    parent.add(obj);
    return obj;
  }
  function build(make) {
    const body = model(), glass = model(), group = new T.Group();
    make(body,glass);
    mesh(body.finish(),group);
    if (make!==tender) mesh(glass.finish(),group,light);
    return group;
  }
  function batch(geo,count,material=paint) {
    const obj = new T.InstancedMesh(geo,material,count);
    obj.frustumCulled = false;
    obj.castShadow = obj.receiveShadow = true;
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(obj);
    return obj;
  }
  const loco = build(engine), car = build(coach);
  const stock = [loco,build(tender),car,car.clone(),car.clone()];
  const offsets = [0,2.4,4.55,7.255,9.96];
  const axles = [1,.423,.824,.824,.824];
  const links = batch(new T.BoxGeometry(1,.085,.107),4,new T.MeshLambertMaterial({color:coal}));
  scene.add(...stock);

  const driving = wheelset(true), small = wheelset(false);
  const drivers = driverPositions.map(x => {
    const axle = mesh(driving,loco);
    axle.position.set(x,driverR,0);
    return axle;
  });
  const pony = mesh(small,loco);
  pony.position.set(1,smallR,0);
  const trailing = batch(small,8);
  const parts = linkage();
  const gear = sides.map(() => parts.map(part => mesh(part,loco)));

  const chimney = new V(), headlamp = new V();
  const a = new V(), b = new V(), delta = new V(), pose = new T.Object3D();
  function update(distance, timeSeconds, pulse=0, warmth=0) {
    for (let i=0; i<stock.length; ++i) {
      const d = distance-offsets[i], span = axles[i], frame = stock[i];
      a.copy(track(d-span));
      b.copy(track(d+span));
      frame.position.lerpVectors(a,b,.5);
      frame.quaternion.setFromUnitVectors(X,delta.subVectors(b,a).normalize());
      if (!i) {
        // Equilibrar el desplazamiento lateral de los tres ejes rígidos en curvas cerradas.
        frame.position.lerp(track(d),.5);
        continue;
      }
      for (let side=0; side<2; ++side) {
        pose.position.copy(side ? b : a);
        pose.position.y += smallR;
        const at = d+sides[side]*span;
        delta.copy(track(at+.024)).sub(track(at-.024)).normalize();
        pose.quaternion.setFromUnitVectors(X,delta);
        pose.rotateZ(-d/smallR);
        pose.scale.setScalar(1);
        pose.updateMatrix();
        trailing.setMatrixAt((i-1)*2+side,pose.matrix);
      }
      // Cada enganche une los extremos reales de ambas cajas en la curva.
      const previous = stock[i-1];
      a.set(i===1 ? -1.36 : i===2 ? -.64 : -1.109,.401,0).applyQuaternion(previous.quaternion).add(previous.position);
      b.set(i===1 ? .64 : 1.109,.401,0).applyQuaternion(frame.quaternion).add(frame.position);
      pose.position.lerpVectors(a,b,.5);
      pose.scale.x = delta.subVectors(b,a).length();
      pose.quaternion.setFromUnitVectors(X,delta.normalize());
      pose.updateMatrix();
      links.setMatrixAt(i-1,pose.matrix);
    }
    links.instanceMatrix.needsUpdate = trailing.instanceMatrix.needsUpdate = true;

    const rotation = -distance/driverR;
    for (const axle of drivers) axle.rotation.z = rotation;
    pony.rotation.z = -distance/smallR;
    // Desfase de un cuarto de vuelta. La biela conserva su largo y mueve el pistón.
    for (let i=0; i<2; ++i) {
      const angle = rotation+(i ? 0 : Math.PI/2);
      const x = driverPositions[1]+crankR*Math.cos(angle);
      const y = driverR+crankR*Math.sin(angle);
      const dy = .343-y;
      const [tie,rod,piston] = gear[i];
      tie.position.set(x,y,sides[i]*.493);
      rod.position.set(x,y,sides[i]*.536);
      rod.rotation.z = Math.asin(dy/1.022);
      piston.position.set(x+Math.sqrt(1.022**2-dy*dy),.343,sides[i]*.536);
    }
    light.color.setScalar(.93+.67*warmth+.24*pulse+.02*Math.sin(timeSeconds*5));
    loco.localToWorld(chimney.copy(stackTop));
    loco.localToWorld(headlamp.copy(lens));
  }
  update(0,0);
  return { update, chimney, headlamp };
}
