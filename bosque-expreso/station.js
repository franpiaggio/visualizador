import * as T from './vendor/three.module.min.js';

// Estación y andén con el origen bajo el centro del edificio. El frente mira a +Z.
export function createStation() {
  const group = new T.Group();
  group.name = 'El Bosque';
  const pi = Math.PI, sides = [-1, 1];
  const dark = 0x462929, wood = 0x77422d, oak = 0xb87140, ink = 0x163f3f;
  const cream = 0xffe1a3, white = 0xfff2cc, gold = 0xf5b447, plaster = 0xeebf73;
  const red = 0xa72d20, tiles = [0xc83b23, 0xd44524, 0xe45229, 0xce3619, 0xb73722];
  const glass = new T.MeshStandardMaterial({color: 0xffc760, emissive: 0xff972e});
  const paint = new T.MeshStandardMaterial({vertexColors: true, roughness: .82});
  const chimney = new T.Vector3(1.9, 3.24, -.46);

  // Dos mallas estáticas. Los vértices de los detalles ya incluyen la transformación local.
  const batches = [paint, glass].map(material => ({
    material, positions: [], normals: [], colors: [], indices: [],
  }));
  const cube = new T.BoxGeometry(), orb = new T.SphereGeometry(1, 7, 4);
  const cylinders = new Map();
  const p = new T.Vector3(), q = new T.Quaternion(), m = new T.Matrix4();
  const normal = new T.Matrix3(), scale = new T.Vector3(), color = new T.Color();
  const xAxis = new T.Vector3(1, 0, 0), yAxis = new T.Vector3(0, 1, 0);
  let local = new T.Matrix4();
  function at(x, y, z, yaw, draw) {
    const save = local;
    local = new T.Matrix4().makeRotationY(yaw).setPosition(x, y, z).premultiply(save);
    draw();
    local = save;
  }
  function stamp(shape, c, x, y, z, w, h, d, rotation) {
    const b = batches[c === glass ? 1 : 0], off = b.positions.length / 3;
    const {position, normal: n} = shape.attributes;
    m.compose(p.set(x, y, z), rotation || q.identity(), scale.set(w, h, d)).premultiply(local);
    normal.getNormalMatrix(m);
    if (c !== glass) color.setHex(c);
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(m);
      b.positions.push(p.x, p.y, p.z);
      p.fromBufferAttribute(n, i).applyNormalMatrix(normal);
      b.normals.push(p.x, p.y, p.z);
      if (c !== glass) b.colors.push(color.r, color.g, color.b);
    }
    for (const i of shape.index.array) b.indices.push(i + off);
  }
  function box(c, x, y, z, w, h, d, pitch = 0) {
    stamp(cube, c, x, y, z, w, h, d, q.setFromAxisAngle(xAxis, pitch));
  }
  function ball(c, x, y, z, r, h = r, d = r) {
    stamp(orb, c, x, y, z, r, h, d);
  }
  function cyl(c, x, y, z, r, h, top = 1, steps = 10, rotation) {
    const key = top + '/' + steps;
    if (!cylinders.has(key)) cylinders.set(key, new T.CylinderGeometry(top, 1, 1, steps));
    stamp(cylinders.get(key), c, x, y, z, r, h, r, rotation);
  }
  function beam(c, a, b, w, d = w) {
    const v = new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
    const length = v.length();
    const mid = v.clone().multiplyScalar(.5).add(new T.Vector3().fromArray(a));
    stamp(cube, c, mid.x, mid.y, mid.z, w, length, d, q.setFromUnitVectors(yAxis, v.normalize()));
  }
  function disc(c, x, y, z, r, d) {
    cyl(c, x, y, z, r, d, 1, 20, q.setFromAxisAngle(xAxis, pi / 2));
  }

  // Andén de madera sobre un zócalo de mampostería.
  box(0x776050, 0, -.055, .18, 7.35, .35, 3.6);
  for (let i = 0; i < 38; i++) {
    box([0xc58150,0xd08f59,0xc98955][i % 3], (i-18.5)*.194, .153, .18, .191, .094, 3.64);
  }
  for (const side of sides) {
    box(wood, 0, .121, .18+side*1.81, 7.4, .11, .035);
    box(cream, 0, .203, .18+side*1.753, 7.38, .009, .075);
    for (let i = -6; i <= 6; i++) box(dark, i*.56, -.056, .18+side*1.813, .135, .34, .09);
  }

  // Tejas escalonadas. Se repite el perfil más chico sobre la buhardilla.
  function roof(halfLength, span, height, rows, cols, trim) {
    const pitch = Math.atan2(height, span), step = Math.hypot(height, span) / rows;
    for (const s of sides) {
      box(dark, 0, height*.5-trim*.5, s*span*.5, 2*halfLength, trim, step*rows, s*pitch);
      for (let i = 0; i < rows; i++) {
        const t = (i+.5) / rows, width = 2*halfLength / cols;
        for (let j = 0; j < cols; j++) {
          box(tiles[((j*1553 + i*4591 + 1667*i*j) >>> 4) % tiles.length], (j+.5)*width-halfLength,
            height*(1-t)+.28*trim, s*(span*t+.11*trim), width*.99, trim*.74, step*1.14, s*(pitch-.09));
        }
      }
      box(red, 0, -.02, s*span, 2*halfLength+.04, trim*1.4, trim);
      box(cream, 0, -.64*trim, s*span, 2*halfLength+.06, trim*.36, trim*1.08);
      for (const side of sides) {
        const edge = side*(halfLength+.013);
        beam(white, [edge, height+.35*trim, 0], [edge, 0, s*(span+.03)], trim*.92);
      }
    }
    box(red, 0, height+.55*trim, 0, 2*halfLength+.075, trim, trim*1.6);
  }
  function basket(x, y, z, width) {
    box(wood, x, y, z, width, .105, .156);
    box(oak, x, y+.039, z, width+.04, .042, .18);
    for (let j = 0; j < 6; j++) {
      const u = x + (j-2.5)*width*.15;
      ball(j%2 ? 0x478140 : 0x698433, u, y+.08, z, .085, .065, .075);
      ball([0xe8332c, 0xffcd40, 0xff7350][j%3], u, y+.114+.018*(j%2), z+.04, .055);
    }
  }
  function windowBay(x, door = false) {
    const w = door ? .56 : .45, y = door ? .23 : .57;
    const top = 1.167, h = top-y;
    for (const [c, inset, z] of [[dark, .068, .017], [cream, .037, .048], [glass, 0, .071]]) {
      disc(c, x, top, z, w*.5+inset, .032);
      box(c, x, y+h*.5, z, w+2*inset, h+.01, .035);
    }
    box(wood, x, y+h*.5+w*.25, .096, .033, h+w*.5, .031);
    for (const v of [top, top-.295]) box(wood, x, v, .099, w, .031, .04);
    if (door) {
      box(ink, x, .448, .098, w+.03, .474, .051);
      for (const s of sides) {
        box(0x325d55, x+s*.14, .441, .139, .195, .294, .034);
        ball(gold, x+s*.052, .71, .152, .036);
      }
    } else {
      box(white, x, y-.018, .075, w+.22, .073, .16);
      basket(x, .525, .164, w+.1);
    }
  }
  box(plaster, 0, 1.106, 0, 4.9, 1.812, 2.3);
  box(wood, 0, .3, 0, 4.96, .2, 2.36);
  box(dark, 0, 1.765, 0, 4.966, .108, 2.376);
  for (const s of sides) {
    at(0, 0, s*1.15, s>0 ? 0 : pi, () => {
      for (const x of [-2.414,-1.41,-.49,.49,1.41,2.414]) {
        box(wood, x, 1.081, .023, .096, 1.762, .121);
        beam(dark, [x,1.567,.024],[x,1.733,.206], .063);
      }
      for (const x of [-1.907,-.952,0,.952,1.907]) windowBay(x, x===0);
    });
    at(s*2.45, 0, 0, s*pi*.5, () => {
      const gable = new T.Shape([new T.Vector2(-1.15,2), new T.Vector2(1.15,2), new T.Vector2(0,3.03)]);
      stamp(new T.ShapeGeometry(gable), cream, 0, 0, 0, 1,1,1);
      for (const x of [-.55,.55]) windowBay(x);
      for (const x of [-1.12,0,1.12]) box(wood, x, 1.09, .012, .094, 1.78, .102);
      box(dark, 0, 2, .036, 2.4, .12, .11);
      for (const x of [-.64,-.33,0,.33,.64]) {
        const h = 1-Math.abs(x)*.9;
        box(wood, x, 2+h*.5, .04, .066, h, .078);
      }
      for (const dir of sides) beam(wood,[0,2.97,.025],[dir*1.14,1.955,.025],.102);
      disc(wood, 0, 2.391, .086, .24, .062);
      disc(glass, 0, 2.391, .123, .184, .036);
      box(dark, 0, 2.391, .15, .035,.37,.026);
      box(dark, 0, 2.391, .15, .37,.035,.026);
    });
  }
  at(0, 1.774, 0, 0, () => roof(2.686, 1.395, 1.265, 10, 27, .09));

  // Buhardilla y chimenea.
  at(1.09, 2.071, 1.128, 0, () => {
    box(cream, 0, .185, -.39, .87, .49, .78);
    const gable = new T.Shape([new T.Vector2(-.44,.427), new T.Vector2(.44,.427), new T.Vector2(0,.785)]);
    stamp(new T.ShapeGeometry(gable), cream, 0, 0, 0, 1,1,1);
    box(wood, 0, .227, .043, .537,.421,.086);
    box(glass, 0, .237, .094, .44,.315,.042);
    box(dark, 0, .231, .12, .035,.36,.031);
    box(dark, 0, .231, .12, .46,.035,.031);
    basket(0, .014, .131, .59);
    at(0,.36,-.372, -pi/2, () => roof(.538, .535, .442, 4, 6, .055));
  });
  at(chimney.x, chimney.y, chimney.z, 0, () => {
    box(0x9e3c28, 0, -.414, 0, .316,.789,.32);
    for (let i = 1; i <= 5; i++) box(0xcf6a42, 0, -.106*i, 0, .322,.022,.327);
    box(dark, 0, -.071, 0, .39,.096,.379);
    box(cream, 0, -.029, 0, .441,.055,.417);
    box(0x341f1a, 0, .001, 0, .269,.011,.263);
  });

  // Torre con cuatro esferas de reloj y remate de latón.
  at(-1.257, 3.111, .254, 0, () => {
    box(cream, 0,-.186,0,.91,1.137,.91);
    box(wood, 0,-.346,0,.977,.083,.977);
    for (let j = 0; j < 4; j++) at(0,0,0,j*pi/2, () => {
      box(wood, -.413,-.186,.459, .082,1.135,.071);
      disc(dark, 0,0,.464, .332,.061);
      disc(gold, 0,0,.501, .295,.039);
      disc(white, 0,0,.529, .264,.027);
      for (let i = 0; i < 12; i++) {
        const a = i*pi/6;
        const mark = r => [r*Math.sin(a), r*Math.cos(a), .551];
        beam(dark, mark(i%3 ? .21 : .185), mark(.244), i%3 ? .014 : .025);
      }
      beam(dark,[0,0,.559],[-.132,.076,.559],.033);
      beam(dark,[0,0,.564],[.164,.095,.564],.027);
      disc(red, 0,0,.576,.042,.026);
    });
    box(dark, 0,.395,0, 1.097,.102,1.097);
    box(red, 0,.45,0, 1.176,.065,1.176);
    cyl(0xca341b, 0,.691,0, .82,.445,.085,4,q.setFromAxisAngle(yAxis,pi/4));
    for (const s of sides) for (const t of sides) {
      beam(red, [s*.584,.473,t*.584],[0,.955,0],.038);
    }
    cyl(ink, 0,.969,0, .076,.204,.168);
    ball(gold, 0,1.052,0,.07);
  });

  // Marquesina, letras de madera y faroles.
  for (const s of sides) {
    box(ink, s*1.14,.899,1.798, .075,1.404,.075);
    box(ink, s*1.14,.35,1.798, .124,.298,.124);
    for (const y of [.505,1.267]) box(gold, s*1.14,y,1.798, .096,.058,.096);
    beam(ink,[s*1.14,1.195,1.798],[s*.844,1.521,1.798],.062);
    beam(ink,[s*1.14,1.195,1.798],[s*1.14,1.64,1.409],.062);
  }
  box(ink, 0,1.648,1.511, 2.722,.068,.81,.246);
  for (let i = -7; i <= 7; i++) box(0x306457, i*.184,1.679,1.528, .026,.032,.8,.246);
  box(ink, 0,1.55,1.92, 2.798,.117,.079);
  box(gold, 0,1.661,1.941, 1.924,.389,.074);
  box(ink, 0,1.661,1.984, 1.881,.346,.038);
  const letters = {
    E: ['40000646','0333'], L: ['000646'],
    B: ['06003041423303','3344453606'], O: ['103041453616050110'],
    S: ['413010010213334445361605'], Q: ['103041453616050110','2446'],
    U: ['000516364540'],
  };
  [...'EL BOSQUE'].forEach((letter, i) => {
    for (const path of letters[letter] || []) {
      const point = j => [(i-4.34)*.18 + Number(path[j])*.031, 1.764-Number(path[j+1])*.034, 2.012];
      for (let j = 0; j < path.length-2; j+=2) beam(white,point(j),point(j+2),.027,.016);
    }
  });
  for (const s of sides) {
    disc(gold,s*.863,1.661,2.007,.037,.029);
    at(s*3.297,.2,1.558,0, () => {
      cyl(ink,0,.786,0,.035,1.576,.815);
      cyl(ink,0,.144,0,.087,.288,.586);
      cyl(gold,0,.291,0,.062,.04);
      cyl(ink,0,1.408,0,.154,.072);
      cyl(glass,0,1.577,0,.111,.271,1.254,8);
      for (const i of sides) for (const j of sides) beam(ink,[i*.079,1.429,j*.079],[i*.1,1.708,j*.1],.015);
      cyl(ink,0,1.765,0,.209,.137,.184,8);
      ball(gold,0,1.849,0,.046);
    });
  }

  // Bancos, maletas y viajeros.
  function bench(x, z, angle) {
    at(x,.2,z,angle, () => {
      for (const s of sides) {
        for (const t of sides) box(ink,s*.432,.133,t*.112,.053,.266,.053);
        box(ink,s*.432,.324,-.147,.042,.465,.053);
      }
      for (let i = 0; i < 3; i++) {
        box(wood,0,.252,i*.108-.108,1.12,.049,.094);
        box(oak,0,.339+i*.088,-.161,1.12,.075,.046);
      }
    });
  }
  for (const s of sides) bench(s*3.069,.237, -s*.095);
  function luggage(x, y, z, angle, c) {
    at(x,y,z,angle, () => {
      box(c, 0,.122,0, .356,.244,.169);
      for (const s of sides) box(dark,s*.113,.122,0,.032,.25,.18);
      box(gold,0,.25,0,.122,.043,.051);
    });
  }
  luggage(2.575,.2,1.005,-.27,0xa75437);
  luggage(2.569,.46,1.012,-.174,0xdc9138);
  luggage(-.716,.2,1.486,.07,0x804029);
  function traveler(x,z,angle,conductor) {
    const cloth = conductor ? 0x24375c : 0xb43221, skin = 0xe9a375;
    at(x,.2,z,angle, () => {
      for (const s of sides) {
        cyl(dark,s*.068,.153,0,.039,.264,1.234);
        ball(0x301f1f,s*.068,.045,.022,.056,.044,.09);
        const wave = conductor && s===1;
        const end = wave ? [.178,.69,.104] : [s*.167,.281,.079];
        const elbow = wave ? [.261,.528,.043] : [s*.186,.391,.029];
        beam(cloth,[s*.09,.485,0],elbow,.079);
        beam(cloth,elbow,end,.069);
        ball(skin,...end,.046);
      }
      cyl(cloth,0,.384,0,.137,.277,.862);
      if (!conductor) cyl(0x146758,0,.245,0,.175,.19,.652);
      cyl(cream,0,.525,0,.081,.071);
      ball(wood,0,.633,-.032,.121,.128,.114);
      ball(skin,0,.633,.033,.112,.123,.102);
      for (const s of sides) ball(dark,s*.047,.646,.129,.014);
      cyl(conductor ? dark : cream,0,.717,.029,conductor ? .139 : .181,.033);
      cyl(conductor ? cloth : gold,0,.759,0,.112,.074,1.105);
      ball(gold,0,.749,.119,.022);
    });
  }
  traveler(-.354,1.579,-.233,true);
  traveler(2.085,1.394,-.508,false);

  for (const b of batches) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(b.positions, 3));
    geometry.setAttribute('normal', new T.Float32BufferAttribute(b.normals, 3));
    if (b.colors.length) geometry.setAttribute('color', new T.Float32BufferAttribute(b.colors, 3));
    geometry.setIndex(b.indices);
    const mesh = new T.Mesh(geometry, b.material);
    mesh.castShadow = mesh.receiveShadow = b.material === paint;
    group.add(mesh);
  }
  function update(timeSeconds, warmth = 0) {
    glass.emissiveIntensity = .48 + .88*warmth + .027*Math.sin(timeSeconds*2.37);
  }
  return {group, chimney, update};
}
