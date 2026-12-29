import * as T from "./three.js";

export const pi = Math.PI;
export const v = (x, y, z) => new T.Vector3(x, y, z);
export const lit = (color, options = {}) =>
  new T.MeshLambertMaterial({ color, ...options });
export const flat = (color, options = {}) =>
  new T.MeshBasicMaterial({ color, ...options });
export const ink = lit(0x191b1f);
export const brass = new T.MeshPhongMaterial({
  color: 0xd99a49,
  specular: 0xffdfa0,
  shininess: 16,
});
export const bronze = lit(0x905329);
export const paper = lit(0xffdf9d);
export const red = lit(0xd23219);

let seed = 37;
export function random() {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 4294967296;
}

// Canvas surfaces are painted once. The renderer handles perspective and occlusion.
export function paint(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function grain(color, wood = false) {
  const map = paint(512, 512, (c, w, h) => {
    c.fillStyle = color;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 21000; i++) {
      c.fillStyle = random() < 0.5 ? "#200e0635" : "#ffc57520";
      c.fillRect(
        random() * w,
        random() * h,
        random() * (wood ? 14 : 3),
        1 + random(),
      );
    }
    if (!wood) return;
    for (let i = 0; i < 160; i++) {
      const x = random() * 640 - 100,
        y = random() * h,
        d = random() * 220;
      c.fillStyle = i % 3 ? "#150900a8" : "#ffd68a80";
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + d * 0.55, y + random() * 16 - 8, x + d, y);
      c.lineTo(x + d * 0.33, y + random() * 4 - 2);
      c.fill();
    }
    for (let i = 0; i < 6; i++) {
      const x = random() * w,
        y = random() * h;
      for (let j = 0; j < 4; j++) {
        c.strokeStyle = "#28130588";
        c.lineWidth = 1.5;
        c.beginPath();
        c.ellipse(x, y, 8 + 11 * j, 2 + 3 * j, 0, 0, 2 * pi);
        c.stroke();
      }
    }
  });
  return lit(0xffffff, { map });
}
export const oak = grain("#976437", true);
export const dark = grain("#624332", true);
export const walnut = grain("#412f2a", true);
const materials = new Map();
const cube = new T.BoxGeometry();
export function add(parent, obj, x = 0, y = 0, z = 0) {
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
export function group(parent, ...args) {
  return add(parent, new T.Group(), ...args);
}
export function mesh(parent, geom, m, x, y, z) {
  if (typeof m === "number") {
    if (!materials.has(m)) materials.set(m, lit(m));
    m = materials.get(m);
  }
  const item = add(parent, new T.Mesh(geom, m), x, y, z);
  item.castShadow = !m.transparent && !m.isMeshBasicMaterial;
  item.receiveShadow = true;
  return item;
}
export function box(p, m, x, y, z, w, h, d, outline = true) {
  const item = mesh(p, cube, m, x, y, z);
  item.scale.set(w, h, d);
  item.userData.outline = outline;
  return item;
}
export function cyl(p, m, x, y, z, top, bottom, h, n = 24) {
  return mesh(p, new T.CylinderGeometry(top, bottom, h, n), m, x, y, z);
}
export function rod(p, m, a, b, r, n = 10) {
  const mid = a.clone().lerp(b, 0.5);
  const item = cyl(p, m, mid.x, mid.y, mid.z, r, r, a.distanceTo(b), n);
  item.quaternion.setFromUnitVectors(v(0, 1, 0), b.clone().sub(a).normalize());
  return item;
}
export function ball(p, m, x, y, z, r) {
  return mesh(p, new T.SphereGeometry(r, 20, 12), m, x, y, z);
}
export function ring(p, m, x, y, z, r, t) {
  return mesh(p, new T.TorusGeometry(r, t, 8, 40), m, x, y, z);
}
export function plate(p, m, x, y, z, points, depth, bevel = 0.01) {
  const shape = new T.Shape(points.map(([a, b]) => new T.Vector2(a, b)));
  return mesh(
    p,
    new T.ExtrudeGeometry(shape, {
      depth,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 1,
    }),
    m,
    x,
    y,
    z,
  );
}
export function picture(p, m, x, y, z, w, h) {
  const item = mesh(p, new T.PlaneGeometry(w, h), m, x, y, z);
  item.castShadow = false;
  return item;
}
export const shade = flat(0x170903, {
  transparent: true,
  opacity: 0.85,
  depthWrite: false,
  map: paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 1, 64, 64, 64);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.55, "#ffffffa0");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  }),
});
export function shadow(p, x, y, z, w, d) {
  const s = picture(p, shade, x, y, z, w, d);
  s.rotation.x = -pi / 2;
}

// Break smooth highlights into ink-like bands and outline grazing surfaces.
function inkShading(shader) {
  shader.vertexShader =
    "varying vec3 officePosition;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\n officePosition = (modelMatrix * vec4(position,1.)).xyz;",
    );
  shader.fragmentShader =
    "varying vec3 officePosition;\n" +
    shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    // Broken moonlight through slats, in room space so it stays on the wall.
    vec3 p = officePosition;
    float slat = fract((p.y + p.x*.42 - p.z*.09)*3.6);
    float bars = smoothstep(.14,.19,slat)*(1.-smoothstep(.49,.54,slat));
    float falloff = 1.-smoothstep(1.4,5.8,length(vec2(p.x+4.,p.y-3.2)));
    float high = smoothstep(1.,1.2,p.y)*smoothstep(1.,3.,-p.z);
    outgoingLight += diffuseColor.rgb*vec3(.12,.21,.24)*bars*falloff*high;
    float facing = abs(dot(normal,normalize(vViewPosition)));
    float luminance=dot(outgoingLight,vec3(.3,.6,.1));
    float cut=.53+.27*smoothstep(.019,.021,luminance)+.21*smoothstep(.11,.12,luminance);
    outgoingLight *= cut*mix(.14,1.,smoothstep(.047,.115,facing));
    float strokes=sin(580.*p.x+340.*p.y+490.*p.z+sin(p.x*40.));
    outgoingLight *= 1.-.16*step(.65,strokes)*(1.-smoothstep(.02,.13,luminance));
    outgoingLight += vec3(.001,.0015,.0025);
    #include <opaque_fragment>
  `,
    );
}

// Merge static pieces by material, keeping a single batch of inked edges.
export function batch(root) {
  root.updateMatrixWorld();
  const batches = new Map(),
    strokes = [];
  const edges = new T.EdgesGeometry(cube);
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    const { geometry: g, material: m, matrixWorld: matrix } = obj;
    if (obj.userData.outline) {
      const outline = g === cube ? edges.clone() : new T.EdgesGeometry(g, 20);
      strokes.push(outline.applyMatrix4(matrix));
    }
    if (!batches.has(m)) batches.set(m, []);
    const copy = g.index ? g.toNonIndexed() : g.clone();
    batches.get(m).push(copy.applyMatrix4(matrix));
  });
  root.clear();
  for (const [m, parts] of batches) {
    if (
      (m.isMeshLambertMaterial || m.isMeshPhongMaterial) &&
      !Object.hasOwn(m, "onBeforeCompile")
    )
      m.onBeforeCompile = inkShading;
    const item = mesh(root, T.mergeGeometries(parts), m, 0, 0, 0);
    if (m.transparent) item.receiveShadow = false;
  }
  root.add(
    new T.LineSegments(
      T.mergeGeometries(strokes),
      new T.LineBasicMaterial({ color: 0x080809 }),
    ),
  );
}
