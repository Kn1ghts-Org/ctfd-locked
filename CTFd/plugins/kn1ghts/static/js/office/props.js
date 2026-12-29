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
  cyl,
  rod,
  picture,
  shadow,
} from "./studio.js";

const height = 1.073;
// Each face is a photographic print on a single piece of scored card.
function coverPrint(cover, photo, inside, sheets) {
  return paint(912, 1128, (c, w, h) => {
    c.fillStyle = inside ? "#d1aa70" : "#c69c61";
    c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = "multiply";
    c.globalAlpha = 0.55;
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
    if (inside && sheets) {
      // The inside cover is heavy kraft stock, scored across the grain.
      c.globalAlpha = 0.76;
      c.drawImage(
        sheets,
        0,
        0,
        sheets.width / 2,
        sheets.height,
        -38,
        -28,
        w + 102,
        h + 165,
      );
    }
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    const edge = c.createLinearGradient(
      inside ? w : 0,
      0,
      inside ? w - 105 : 105,
      0,
    );
    edge.addColorStop(0, "#3b210abc");
    edge.addColorStop(0.32, "#462c1335");
    edge.addColorStop(0.35, "#f7e6bc36");
    edge.addColorStop(1, "#efce9400");
    c.fillStyle = edge;
    c.fillRect(0, 0, w, h);
    if (!inside) {
      if (photo) {
        c.save();
        c.translate(368, 582);
        c.rotate(-0.17);
        c.shadowColor = "#311904a8";
        c.shadowOffsetY = 14;
        c.shadowBlur = 14;
        c.fillStyle = "#f5e6c7";
        c.fillRect(-299, -203, 598, 427);
        c.shadowColor = "transparent";
        c.drawImage(photo, 285, 257, 599, 343, -280, -186, 560, 321);
        c.fillStyle = "#2d1d14";
        c.font = '35px "Special Elite",monospace';
        c.fillText("Howrah Bridge", -257, 198);
        c.restore();
      }
      c.fillStyle = "#302116";
      c.font = '800 118px "Big Shoulders",sans-serif';
      c.fillText("CASE FILES", 101, 219, 632);
      c.fillRect(98, 247, 697, 6);
      c.fillStyle = "#32180f77";
      c.fillRect(0, 726, w, 16);
      c.fillStyle = "#97372a";
      c.fillRect(0, 722, w, 10);
      c.fillStyle = "#e69568";
      c.fillRect(0, 722, w, 3);
      for (const r of [52, 47, 38, 15, 8]) {
        c.fillStyle = {
          52: "#542415",
          47: "#882b1b",
          38: "#a6361c",
          15: "#ebb15c",
          8: "#40281a",
        }[r];
        c.beginPath();
        c.arc(771, 725, r, 0, pi * 2);
        c.fill();
      }
      return;
    }
    c.translate(440, 568);
    c.rotate(-0.06);
    c.shadowBlur = 18;
    c.shadowOffsetY = 13;
    c.shadowColor = "#2b180bc2";
    // Worn print with an exposed caption margin and a lifted corner.
    c.beginPath();
    c.moveTo(-356, -449);
    c.lineTo(347, -450);
    c.lineTo(359, -439);
    c.lineTo(360, 447);
    c.quadraticCurveTo(95, 454, -352, 448);
    c.lineTo(-360, 440);
    c.closePath();
    c.fillStyle = "#f5e7ca";
    c.fill();
    c.shadowColor = "transparent";
    c.save();
    c.clip();
    if (photo) c.drawImage(photo, 40, 0, 525, 600, -338, -428, 676, 772);
    else
      c.drawImage(
        cover.image,
        cover.image.width * 0.1,
        cover.image.height * 0.7,
        cover.image.width * 0.258,
        cover.image.height * 0.16,
        -338,
        -428,
        676,
        772,
      );
    if (sheets) {
      c.globalCompositeOperation = "multiply";
      c.globalAlpha = 0.54;
      // Crop inside the punched margin so the grain continues over the print.
      c.drawImage(
        sheets,
        sheets.width * 0.58,
        74,
        sheets.width * 0.36,
        sheets.height - 126,
        -360,
        -450,
        720,
        900,
      );
    }
    c.restore();
    c.strokeStyle = "#9c261c";
    c.lineWidth = 5;
    c.beginPath();
    c.ellipse(-96, 83, 143, 215, 0.17, -0.46, 6.32);
    c.stroke();
    c.fillStyle = "#413626";
    c.font = '32px "Special Elite",monospace';
    c.fillText("Howrah Bridge, 11:58 pm", -313, 409);
    const clip = new Path2D(
      "M-261 -450 L-256 -350 C-255 -320 -218 -321 -219 -352 L-225 -469 C-227 -506 -280 -503 -278 -466 L-276 -450",
    );
    c.shadowOffsetX = 4;
    c.shadowOffsetY = 5;
    c.shadowBlur = 4;
    c.shadowColor = "#180901af";
    for (const [color, width] of [
      ["#392313", 10],
      ["#bda47d", 6],
      ["#ffeece", 2],
    ]) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke(clip);
      c.shadowColor = "transparent";
    }
  });
}

// Both surfaces share a hinge. A slight bend trails the leading edge during
// the turn. Only the few vertices across the crease need to move.
function folderCover(folder, cover, photo, sheets) {
  const spine = group(folder, -0.831, 0.098, 0);
  const surface = new T.PlaneGeometry(1.377, 1.698, 24, 1);
  surface.translate(0.6885, 0, 0);
  surface.rotateX(-pi / 2);
  const front = lit(0xffffff, { map: coverPrint(cover, photo, false) });
  const back = flat(0xfff4e2, {
    map: coverPrint(cover, photo, true, sheets),
    side: T.BackSide,
  });
  back.map.repeat.x = -1;
  back.map.offset.x = 1;
  mesh(spine, surface, front, 0, 0, 0);
  mesh(spine, surface, back, 0, 0, 0);
  const pos = surface.attributes.position;
  const rest = pos.array.slice();
  return (turn) => {
    spine.rotation.z = (pi + 0.064) * turn;
    const bend = Math.sin(pi * turn);
    for (let i = 0; i < pos.count; i++) {
      const x = rest[i * 3],
        u = x / 1.377;
      pos.setY(i, -bend * u * (1 - u) * (0.47 + rest[i * 3 + 2] * 0.1));
    }
    pos.needsUpdate = true;
    surface.computeVertexNormals();
    back.color.setScalar(0.55 + 0.45 * turn);
  };
}

function dossier(p, cover, photo, { stationery, sheets }) {
  const g = group(p, -0.24, height, 0.16);
  g.rotation.y = 0.17;
  shadow(g, 0.04, 0.006, 0.035, 3.2, 2.65);
  box(g, walnut, 0, 0.025, 0, 2.35, 0.04, 2.02);
  box(g, bronze, 0, 0.047, 0, 2.29, 0.012, 1.95);
  box(g, ink, 0, 0.056, 0, 2.26, 0.012, 1.92);

  const folder = group(g, -0.15, 0.064, 0);
  const stock = lit(0xe5dac7, { map: cover });
  const backing = mesh(folder, dossierGeometry(), stock);
  backing.scale.set(0.071, 0.057, 0.064);
  const turnCover = folderCover(folder, cover, photo, sheets);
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
  // Keep a real sheet under the cover through the whole turn. Only the text
  // and links are HTML, so the page never flashes in above a moving flap.
  // Bake the deckled edge and its contact shadow into the page once.
  const index = sheets
    ? paint(768, 1024, (c, w, h) => {
        c.fillStyle = "#bd9060";
        c.fillRect(0, 0, w, h);
        c.globalCompositeOperation = "multiply";
        c.drawImage(stationery.image, 0, 0, w, h);
        c.globalCompositeOperation = "source-over";
        c.shadowColor = "#351904d9";
        c.shadowOffsetX = 4;
        c.shadowOffsetY = 8;
        c.shadowBlur = 9;
        c.drawImage(
          sheets,
          sheets.width / 2,
          0,
          sheets.width / 2,
          sheets.height,
          0,
          0,
          w,
          h,
        );
      })
    : stationery;
  const leaf = picture(
    folder,
    flat(0xfff3dd, { map: index }),
    -0.105,
    0.044,
    0.01,
    1.303,
    1.555,
  );
  leaf.rotation.x = -pi / 2;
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
  let lastTurn = -1;
  function open(t, compact) {
    // Slide the file clear of the lamp first, keeping it on the blotter.
    const slide = T.MathUtils.smoothstep(t, 0, 0.66);
    const turn = T.MathUtils.smoothstep(t, 0.25, 1);
    folder.position.set(-0.15 + 0.99 * slide, 0.064, 0.12 * slide);
    folder.rotation.y = -0.06 - 0.11 * slide;
    if (turn !== lastTurn) {
      turnCover(turn);
      lastTurn = turn;
    }
    slips.visible = compact && turn > 0;
  }
  open(0);
  const pen = group(g, 0.03, 0.05, 1.14);
  pen.rotation.y = 1.52;
  rod(pen, ink, v(0, 0, -0.56), v(0, 0, 0.34), 0.042);
  for (const z of [-0.51, -0.18, 0.29])
    rod(pen, brass, v(0, 0, z), v(0, 0, z + 0.024), 0.046);
  cyl(pen, brass, 0, 0, 0.442, 0.004, 0.045, 0.204).rotation.x = pi / 2;
  return { folder, open };
}

// The two CC0 models share a compact indexed format. Each part starts with
// vertex and index counts, then signed 16-bit position, normal and UV tuples.
function placeModel(parent, bytes, materials) {
  const words = new Int16Array(bytes);
  let offset = 0;
  for (const material of materials) {
    const count = words[offset++],
      length = words[offset++] & 0xffff;
    const positions = new Float32Array(count * 3);
    const normals = new Float32Array(count * 3);
    const uv = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      for (let k = 0; k < 3; k++)
        positions[3 * i + k] = (words[offset++] * 2) / 32767;
      for (let k = 0; k < 3; k++) normals[3 * i + k] = words[offset++] / 32767;
      uv[2 * i] = words[offset++] / 32767;
      uv[2 * i + 1] = words[offset++] / 32767;
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(positions, 3),
    );
    geometry.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
    geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    if (material.userData.quill)
      geometry.setAttribute("localPoint", geometry.attributes.position.clone());
    geometry.setIndex(Array.from(words.subarray(offset, offset + length)));
    offset += length;
    mesh(parent, geometry, material, 0, 0, 0);
  }
}

// Window reflections follow the view, with a broad pane and a fine mullion.
function windowLight(shader) {
  shader.fragmentShader = shader.fragmentShader.replace(
    "#include <opaque_fragment>",
    `
    vec3 r=reflect(-normalize(vViewPosition),normal);
    float windowX = r.x + .15*r.y;
    float pane = 1.-smoothstep(.055,.11,abs(windowX+.52));
    float strip = 1.-smoothstep(.01,.028,abs(windowX+.35));
    outgoingLight+=vec3(.29,.32,.28)*(pane+.7*strip)*smoothstep(-.15,.15,r.y);
    #include <opaque_fragment>
  `,
  );
}
function quillFinish(shader) {
  windowLight(shader);
  shader.vertexShader =
    "attribute vec3 localPoint; varying vec3 quillPoint;\n" +
    shader.vertexShader.replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nquillPoint=localPoint;",
    );
  shader.fragmentShader =
    "varying vec3 quillPoint;\n" +
    shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    float h=quillPoint.y;
    if(h<.425) {
      float fresnel=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
      outgoingLight *= vec3(.12,.26,.34);
      outgoingLight += vec3(.16,.23,.21)*fresnel;
      if(h>.36 && h<.40) outgoingLight+=vec3(.25,.105,.024);
    } else {
      float t=clamp((h-.43)/.84,0.,1.);
      float shaft=abs(quillPoint.x-(.009+.039*t+.119*t*t*t));
      float vane=h-1.02*shaft-.55*shaft*shaft;
      float grain=sin(460.*vane+sin(90.*vane));
      float detail=1.-smoothstep(.003,.015,fwidth(vane));
      outgoingLight *= vec3(1.6,1.14,.81)*(1.+detail*.28*grain);
      outgoingLight+=vec3(.15,.095,.04)*(1.-smoothstep(.001,.008,shaft));
    }
    #include <opaque_fragment>
  `,
    );
}

function lamp(p, scene, models) {
  const g = group(p, -2.015, height, -0.74);
  g.rotation.y = 0.54;
  shadow(g, 0, 0.006, 0, 1.65, 1.04);
  const patina = new T.MeshPhongMaterial({
    map: models.lampMap,
    specular: 0xcca663,
    shininess: 22,
    emissive: 0x392b1c,
    emissiveMap: models.lampMap,
  });
  const glass = new T.MeshPhongMaterial({
    color: 0x168062,
    emissive: 0x0a4938,
    specular: 0x94debc,
    shininess: 35,
  });
  glass.onBeforeCompile = patina.onBeforeCompile = windowLight;
  placeModel(g, models.lamp, [
    patina,
    glass,
    brass,
    flat(0xffcd77),
    flat(0xffebbb),
  ]);
  const source = g.position.clone().add(v(0.13, 1.33, 0.21));
  const dir = v(1.04, -1.35, 0.67).normalize();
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
  const warm = new T.PointLight(0xffb45c, 2.25, 4.7);
  warm.position.copy(lamp.position).add(v(0.3, -0.2, 0.47));
  scene.add(warm);
  const halo = paint(256, 256, (c) => {
    const bloom = c.createRadialGradient(128, 128, 1, 128, 128, 128);
    bloom.addColorStop(0, "#ffcf824d");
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
  picture(p, glow, source.x, source.y, source.z + 0.51, 2.45, 1.1);
  return (reading) => {
    glow.opacity = 1 - reading;
    lamp.intensity = 7.5 - 4.25 * reading;
    warm.intensity = 2.25 - 0.65 * reading;
  };
}

export function props(root, scene, cover, photo, models) {
  const exposure = lamp(root, scene, models);
  const well = group(root, -2.22, height, 0.73);
  shadow(well, 0, 0.006, 0, 0.74, 0.64);
  well.rotation.y = 3.1;
  const finish = new T.MeshPhongMaterial({
    map: models.quillMap,
    emissive: 0x756f65,
    emissiveMap: models.quillMap,
    specular: 0x57514b,
    shininess: 27,
    side: T.DoubleSide,
  });
  finish.userData.quill = true;
  finish.onBeforeCompile = quillFinish;
  placeModel(well, models.inkstand, [finish]);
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
  return { ...dossier(root, cover, photo, models), exposure };
}
