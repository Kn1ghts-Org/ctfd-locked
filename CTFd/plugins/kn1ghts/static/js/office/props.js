import { dossierGeometry } from "./dossier.js";
import * as T from "./three.js";
import {
  pi,
  v,
  lit,
  flat,
  ink,
  brass,
  bronze,
  paper,
  dark,
  walnut,
  paint,
  mesh,
  group,
  box,
  ball,
  cyl,
  rod,
  ring,
  plate,
  picture,
  shadow,
} from "./studio.js";

const height = 1.073;
function insideCover(cover) {
  return paint(760, 940, (c, w, h) => {
    c.fillStyle = "#f1cc90";
    c.fillRect(0, 0, w, h);
    c.globalAlpha = 0.6;
    c.globalCompositeOperation = "multiply";
    c.drawImage(
      cover.image,
      cover.image.width * 0.36,
      0,
      cover.image.width * 0.32,
      cover.image.height * 0.43,
      0,
      0,
      w,
      h,
    );
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
    c.fillStyle = "#341e14";
    c.textAlign = "center";
    c.font = "bold 25px monospace";
    c.fillText("K N 1 G H T S    /    B U R E A U   0 7", 380, 104);
    c.fillRect(66, 137, 628, 5);
    c.font = "900 105px Georgia, serif";
    c.fillText("Case Files", 380, 258, 620);
    c.fillRect(66, 298, 628, 3);
    c.save();
    c.translate(369, 536);
    c.rotate(-0.098);
    c.fillStyle = "#3923139c";
    c.fillRect(-235, -135, 500, 343);
    c.fillStyle = "#efdbac";
    c.fillRect(-250, -154, 500, 344);
    c.drawImage(
      cover.image,
      cover.image.width * 0.1,
      cover.image.height * 0.7,
      cover.image.width * 0.258,
      cover.image.height * 0.16,
      -231,
      -133,
      462,
      269,
    );
    c.fillStyle = "#392212";
    c.font = "italic bold 24px Georgia,serif";
    c.fillText("Field Office   •   Personnel", 0, 172);
    c.fillStyle = "#dbc389a8";
    c.fillRect(-83, -182, 166, 58);
    c.restore();
    c.translate(406, 817);
    c.rotate(0.065);
    c.strokeStyle = c.fillStyle = "#79190e";
    c.lineWidth = 6;
    c.strokeRect(-239, -43, 478, 86);
    c.font = "bold 52px Georgia,serif";
    c.fillText("CONFIDENTIAL", 0, 18, 442);
  });
}

function dossier(p, cover) {
  const g = group(p, -0.24, height, 0.16);
  g.rotation.y = 0.17;
  shadow(g, 0.04, 0.006, 0.035, 3.2, 2.65);
  box(g, walnut, 0, 0.025, 0, 2.35, 0.04, 2.02);
  box(g, bronze, 0, 0.047, 0, 2.29, 0.012, 1.95);
  box(g, ink, 0, 0.056, 0, 2.26, 0.012, 1.92);

  const folder = group(g, -0.15, 0.064, 0);
  const stock = lit(0xe5dac7, { map: cover });
  const backing = mesh(folder, dossierGeometry(false), stock);
  backing.scale.set(0.071, 0.057, 0.064);
  const spine = group(folder, -0.831, 0.038, 0);
  const flap = mesh(spine, dossierGeometry(true), stock, 0.831, -0.038, 0);
  flap.scale.copy(backing.scale);
  const inside = picture(
    spine,
    flat(0xffedcb, { map: insideCover(cover) }),
    0.687,
    -0.006,
    0,
    1.375,
    1.692,
  );
  inside.rotation.set(pi / 2, 0, pi);
  box(folder, 0x9e6031, -0.113, 0.011, 0, 1.43, 0.012, 1.693);
  const tabs = [0x743528, 0x374939, 0x765023, 0x303a44, 0x54343a, 0x34514a];
  for (let i = 0; i < tabs.length; i++) {
    const file = group(folder, -0.114 + 0.004 * i, 0.019 + i * 0.004, 0.014);
    file.rotation.y = (i % 2 ? 1 : -1) * 0.014;
    box(
      file,
      i === tabs.length - 1 ? 0xd3a369 : 0xf8dda2,
      0,
      0,
      0,
      1.329,
      0.004,
      1.584,
    );
    box(file, tabs[i], 0.692, 0, -0.61 + i * 0.244, 0.055, 0.005, 0.211);
  }
  // In compact views the interactive directory is below the desk.
  const slips = group(folder, -0.106, 0.051, 0.01);
  for (let i = 0; i < tabs.length; i++) {
    const paper = group(slips, 0, 0.003 * i, -0.58 + 0.231 * i);
    box(paper, tabs[i], -0.445, 0, -0.09, 0.31, 0.002, 0.09);
    box(paper, 0xf2d399, 0, 0, 0, 1.19, 0.003, 0.18);
    for (let j = 0; j < 3; j++)
      box(
        paper,
        0x5a3e22,
        -0.48 + 0.077 * j,
        0.002,
        -0.046 + 0.043 * j,
        0.157 + j * 0.154,
        0.001,
        0.014,
      );
  }
  function open(t, compact) {
    folder.position.set(-0.15 + 0.99 * t, 0.064 + 0.19 * t, 0.12 * t);
    folder.rotation.y = -0.06 - 0.11 * t;
    spine.rotation.z = (pi - 0.029) * t;
    inside.visible = t > 0;
    slips.visible = !!compact && t > 0;
  }
  open(0);
  const pen = group(g, 0.97, 0.102, 0.15);
  pen.rotation.y = -0.133;
  rod(pen, ink, v(0, 0, -0.56), v(0, 0, 0.34), 0.042);
  for (const z of [-0.51, -0.18, 0.29])
    rod(pen, brass, v(0, 0, z), v(0, 0, z + 0.024), 0.046);
  cyl(pen, brass, 0, 0, 0.442, 0.004, 0.045, 0.204).rotation.x = pi / 2;
  return { desk: g, folder, open };
}

function lamp(p, scene) {
  const g = group(p, -1.96, height, -0.64);
  const enamel = new T.MeshPhongMaterial({
    color: 0x282822,
    specular: 0xe2ba74,
    shininess: 15,
  });
  shadow(g, 0, 0.006, 0, 1.36, 0.97);
  cyl(g, ink, 0, 0.046, 0, 0.411, 0.47, 0.091);
  cyl(g, brass, 0, 0.108, 0, 0.397, 0.412, 0.035);
  cyl(g, enamel, 0, 0.178, 0, 0.228, 0.395, 0.11);
  const a = v(0, 0.32, 0),
    b = v(-0.12, 1.27, -0.05),
    c = v(0.76, 1.83, 0.1);
  for (const point of [a, b, c]) {
    ball(g, enamel, ...point.toArray(), 0.126);
    cyl(
      g,
      brass,
      point.x,
      point.y,
      point.z + 0.02,
      0.077,
      0.077,
      0.24,
    ).rotation.x = pi / 2;
    ball(g, ink, point.x, point.y, point.z + 0.137, 0.042);
  }
  for (const [start, end] of [
    [a, b],
    [b, c],
  ]) {
    rod(g, bronze, start, end, 0.055);
    rod(
      g,
      brass,
      start.clone().add(v(-0.025, 0, 0.036)),
      end.clone().add(v(-0.025, 0, 0.036)),
      0.013,
    );
    rod(
      g,
      ink,
      start.clone().add(v(0.045, 0, -0.1)),
      end.clone().add(v(0.045, 0, -0.1)),
      0.034,
    );
  }
  const head = group(g, c.x, c.y, c.z);
  const dir = v(0.94, -1.74, 1.01).normalize();
  head.quaternion.setFromUnitVectors(v(0, -1, 0), dir);
  cyl(head, brass, 0, -0.15, 0, 0.116, 0.128, 0.153);
  const profile = [
    [0.1, -0.2],
    [0.206, -0.223],
    [0.304, -0.292],
    [0.38, -0.388],
    [0.434, -0.516],
    [0.45, -0.59],
  ];
  const shell = new T.LatheGeometry(
    profile.map((pt) => new T.Vector2(...pt)),
    40,
  );
  enamel.side = T.DoubleSide;
  mesh(head, shell, enamel, 0, 0, 0);
  for (const [y, r] of [
    [-0.24, 0.24],
    [-0.59, 0.45],
  ])
    ring(head, brass, 0, y, 0, r, 0.024).rotation.x = pi / 2;
  cyl(head, flat(0xffd381), 0, -0.585, 0, 0.431, 0.438, 0.019);
  ball(head, flat(0xfffac6), 0, -0.565, 0, 0.145);
  const source = c.clone().add(g.position).addScaledVector(dir, 0.64);
  const lamp = new T.SpotLight(0xffdb95, 7.5, 4.5, 0.86, 0.55, 2);
  lamp.position.copy(p.localToWorld(source.clone()));
  lamp.target.position.copy(p.localToWorld(source.clone().add(dir)));
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.camera.near = 0.08;
  lamp.shadow.normalBias = 0.008;
  lamp.shadow.bias = -0.0003;
  scene.add(lamp, lamp.target);
  // A small pool of bounced light on the wood and shade.
  const warm = new T.PointLight(0xffb45c, 4.6, 4.7);
  warm.position.copy(lamp.position).add(v(0.3, -0.2, 0.47));
  scene.add(warm);
  const halo = paint(256, 256, (c) => {
    const bloom = c.createRadialGradient(128, 128, 1, 128, 128, 128);
    bloom.addColorStop(0, "#ffd188a0");
    bloom.addColorStop(0.25, "#ffbd5445");
    bloom.addColorStop(0.64, "#ffac3220");
    bloom.addColorStop(1, "#ff8c2100");
    c.fillStyle = bloom;
    c.fillRect(0, 0, 256, 256);
  });
  const glow = flat(0xffffff, {
    map: halo,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  picture(p, glow, source.x, source.y, source.z + 0.51, 3.15, 2.46);
  // Translucent light volume, brightest at the lip of the enamel shade.
  const beam = new T.ShaderMaterial({
    vertexShader:
      "varying vec2 st; varying float elevation;void main(){elevation=(modelMatrix*vec4(position,1.)).y;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "varying vec2 st; varying float elevation;void main(){gl_FragColor=vec4(1.,.73,.32,.31*st.y*st.y*smoothstep(1.44,1.92,elevation));}",
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  cyl(head, beam, 0, -1.744, 0, 0.422, 1.68, 2.29, 40);
  return (reading) => {
    glow.visible = beam.visible = !reading;
    lamp.intensity = reading ? 3.25 : 7.5;
    warm.intensity = reading ? 2.6 : 4.6;
  };
}

export function props(root, scene, cover) {
  const exposure = lamp(root, scene);
  const well = group(root, -2.34, height, 0.58);
  shadow(well, 0, 0.006, 0, 0.74, 0.64);
  cyl(well, ink, 0, 0.13, 0, 0.184, 0.224, 0.25, 8);
  cyl(well, brass, 0, 0.264, 0, 0.121, 0.19, 0.045, 8);
  cyl(well, ink, 0, 0.316, 0, 0.1, 0.105, 0.084);
  ring(well, brass, 0, 0.358, 0, 0.11, 0.016).rotation.x = -pi / 2;
  const quill = group(well, 0, 0.32, 0);
  quill.rotation.z = 0.36;
  quill.scale.setScalar(0.73);
  plate(
    quill,
    paper,
    0,
    0.18,
    0,
    [
      [0, 0],
      [-0.11, 0.22],
      [-0.11, 0.36],
      [-0.06, 0.33],
      [-0.12, 0.44],
      [-0.09, 0.64],
      [0, 0.91],
      [0.105, 0.59],
      [0.046, 0.52],
      [0.115, 0.54],
      [0.11, 0.38],
      [0.026, 0.3],
      [0.096, 0.31],
      [0.09, 0.18],
    ],
    0.012,
    0.002,
  );
  rod(quill, bronze, v(0, 0, 0.023), v(0, 1, 0.023), 0.012);
  for (let i = 0; i < 3; i++) {
    const book = group(root, 2.1, height + 0.091 + i * 0.175, -0.85);
    book.rotation.y = 0.22 - i * 0.18;
    box(book, paper, 0, 0, 0, 0.81, 0.116, 0.62);
    for (const side of [-1, 1])
      box(
        book,
        [dark, 0x62251a, walnut][i],
        0,
        side * 0.073,
        0,
        0.86,
        0.03,
        0.67,
      );
    box(book, walnut, 0, 0, 0.32, 0.86, 0.16, 0.062);
    for (const side of [-1, 1])
      box(book, brass, side * 0.31, 0, 0.357, 0.022, 0.147, 0.01);
  }
  return { ...dossier(root, cover), exposure };
}
