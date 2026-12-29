import { helmet } from "./helmet.js";
import * as T from "./three.js";
import {
  batch,
  box,
  brass,
  bronze,
  flat,
  group,
  ink,
  lit,
  mesh,
  paint,
  picture,
  rod,
  shadow,
  v,
} from "./studio.js";

// Mesh IDs follow the original FBX traversal. The small LCDs have custom artwork.
const lidParts = new Set([1, 2, 3, 9, 14, 16, 18, 19, 23, 24, 26, 30, 33, 34]);
const pivot = 142.9;

function panels(bytes, base, cover) {
  const shell = lit(0x393a3c, { emissive: 0x090b0e });
  const trim = lit(0xb28448, { emissive: 0x311c0c });
  const glass = lit(0x006c79, { emissive: 0x005862 });
  const keys = lit(0x645646, { emissive: 0x111111 });
  const colors = {
    1: trim,
    2: bronze,
    3: trim,
    5: ink,
    6: glass,
    8: brass,
    9: keys,
    10: flat(0xff4634),
    11: bronze,
    14: ink,
    15: ink,
    16: brass,
    18: trim,
    19: shell,
    21: brass,
    23: ink,
    24: keys,
    25: flat(0x61d6ca),
    26: keys,
    28: brass,
    30: brass,
    33: bronze,
    34: brass,
    37: flat(0xffb448),
    39: brass,
    43: shell,
  };
  // Indexed FBX parts, in signed 16-bit words. Positions use 1/64 model
  // units and normals are signed unit vectors. The device faces +Z.
  const data = new Int16Array(bytes);
  for (let i = 0; i < data.length; ) {
    const id = data[i++],
      count = data[i++],
      length = data[i++];
    // Skip the original LCD, rocker, and left-hand physical keys.
    if (!colors[id]) {
      i += count * 6 + length;
      continue;
    }
    const coords = new Float32Array(3 * count),
      normals = new Float32Array(3 * count);
    for (let j = 0; j < count * 3; j += 3) {
      for (let k = 0; k < 3; k++) coords[j + k] = data[i++] / 64;
      for (let k = 0; k < 3; k++) normals[j + k] = data[i++] / 32767;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
    geo.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
    geo.setAttribute(
      "uv",
      new T.Float32BufferAttribute(new Float32Array(2 * count), 2),
    );
    geo.setIndex(Array.from(data.subarray(i, i + length)));
    i += length;
    const part = mesh(
      lidParts.has(id) ? cover : base,
      geo,
      colors[id],
      0,
      0,
      0,
    );
    if (id === 6) part.name = "lens";
    part.userData.outline = [19, 43].includes(id);
  }
}

function insignia() {
  return flat(0xffffff, {
    map: paint(768, 544, (c) => {
      const bg = c.createRadialGradient(384, 260, 0, 384, 260, 380);
      bg.addColorStop(0, "#074461");
      bg.addColorStop(1, "#02121f");
      c.fillStyle = bg;
      c.fillRect(0, 0, 768, 544);
      c.strokeStyle = "#2398c9";
      c.lineWidth = 5;
      for (const x of [28, 740])
        for (const y of [28, 516]) {
          c.beginPath();
          c.moveTo(x, y + (y < 100 ? 51 : -51));
          c.lineTo(x, y);
          c.lineTo(x + (x < 100 ? 51 : -51), y);
          c.stroke();
        }
      c.translate(142, 28);
      c.scale(4.84, 4.84);
      const crest = new Path2D(helmet);
      c.shadowColor = "#00afff";
      c.shadowBlur = 32;
      c.fillStyle = "#36cdff";
      c.fill(crest);
      c.shadowBlur = 9;
      c.fillStyle = "#96f6ff";
      c.fill(crest);
      c.resetTransform();
      c.shadowBlur = 0;
      c.fillStyle = "#63daff16";
      for (let y = 0; y < 544; y += 7) c.fillRect(0, y, 768, 2);
    }),
  });
}
function radar() {
  return flat(0xffffff, {
    map: paint(640, 288, (c) => {
      c.fillStyle = "#051b20";
      c.fillRect(0, 0, 640, 288);
      c.strokeStyle = "#185055";
      c.lineWidth = 2;
      for (let x = 0; x < 640; x += 32)
        for (let y = 0; y < 288; y += 32) c.strokeRect(x, y, 32, 32);
      c.strokeStyle = "#28b7b9";
      for (let r = 42; r <= 126; r += 42) {
        c.beginPath();
        c.arc(166, 144, r, 0, Math.PI * 2);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(166, 144);
      c.arc(166, 144, 125, -1.2, -0.5);
      c.fillStyle = "#42d9cc50";
      c.fill();
      c.fillStyle = "#88f8eb";
      for (const [x, y] of [
        [225, 77],
        [142, 177],
        [103, 58],
      ]) {
        c.beginPath();
        c.arc(x, y, 7, 0, Math.PI * 2);
        c.fill();
      }
      c.font = "bold 39px monospace";
      c.fillText("KN1GHTS", 340, 108);
      c.font = "30px monospace";
      c.fillText("CH / 07", 340, 165);
      for (let i = 0; i < 12; i++) c.fillRect(340 + i * 18, 201, 12, 21);
    }),
  });
}

function markings(lid, base) {
  const lens = flat(0xffffff, {
    map: paint(240, 240, (c) => {
      const gradient = c.createRadialGradient(92, 72, 0, 120, 120, 116);
      gradient.addColorStop(0, "#82fff6");
      gradient.addColorStop(0.26, "#20b7b7");
      gradient.addColorStop(0.58, "#087a81");
      gradient.addColorStop(0.86, "#02333f");
      gradient.addColorStop(1, "#081c23");
      c.fillStyle = gradient;
      c.fillRect(0, 0, 240, 240);
      c.strokeStyle = "#b0fff4";
      c.lineWidth = 9;
      c.beginPath();
      c.arc(120, 120, 89, 3.58, 4.91);
      c.stroke();
      c.fillStyle = "#edfff7";
      c.beginPath();
      c.arc(83, 67, 15, 0, Math.PI * 2);
      c.fill();
    }),
  });
  // Convex lens with the highlight set in its local UV space.
  const dome = base.getObjectByName("lens");
  const pos = dome.geometry.attributes.position;
  const uv = dome.geometry.attributes.uv;
  for (let j = 0; j < pos.count; j++)
    uv.setXY(j, (pos.getX(j) + 138) / 61, (pos.getY(j) - 174) / 61);
  dome.material = lens;
  const legend = (parent, text, x, y, z, w, h, color = "#ffdf9b") => {
    const map = paint(256, 64, (c) => {
      c.fillStyle = color;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.font = "bold 48px monospace";
      c.fillText(text, 128, 34, 242);
    });
    picture(
      parent,
      flat(0xffffff, { map, transparent: true, depthWrite: false }),
      x,
      y,
      z,
      w,
      h,
    );
  };
  legend(lid, "SCAN", 258, -143, 0, 81, 18);
  legend(lid, "LINK", 368, -143, 3, 81, 18);
  legend(lid, "CH", 262, -92, 3, 76, 15);
  legend(base, "AGENCY 07", 68, 224, 18, 98, 15);
  const pad = paint(640, 128, (c) => {
    c.fillStyle = "#131719";
    c.fillRect(0, 0, 640, 128);
    for (let i = 0; i < 10; i++) {
      const x = (i % 5) * 128,
        y = Math.floor(i / 5) * 64;
      c.fillStyle = "#303236";
      c.fillRect(x + 3, y + 3, 122, 58);
      c.fillStyle = "#bfa16e";
      c.fillRect(x + 9, y + 3, 110, 2);
      c.fillStyle = "#f0cd90";
      c.textAlign = "center";
      c.font = "bold 33px monospace";
      c.fillText(String((i + 1) % 10), x + 64, y + 44);
    }
  });
  picture(lid, flat(0xffffff, { map: pad }), 316, -18, -8, 226, 46);
}

export function communicator(parent, bytes) {
  const dock = group(parent, 1.78, 1.073, 0.22);
  dock.rotation.y = -0.18;
  shadow(dock, 0, 0.005, 0, 1.4, 1.04);
  for (const [m, y, w, d] of [
    [ink, 0.035, 0.96, 0.68],
    [brass, 0.072, 0.93, 0.64],
    [ink, 0.1, 0.9, 0.62],
  ])
    box(dock, m, 0, y, 0, w, 0.042, d);
  box(dock, flat(0x62c7b7), 0, 0.04, 0.343, 0.19, 0.016, 0.01, false);
  const base = group(dock, 0, 0.648, 0.015);
  base.rotation.x = -0.142;
  base.scale.set(0.00265, 0.00217, 0.00239);
  const lid = new T.Group();
  panels(bytes, base, lid);
  markings(lid, base);

  // One uninterrupted glass surface in place of the button cluster.
  box(base, brass, -15, -46, -1, 256, 353, 6);
  box(base, ink, -15, -46, 3, 251, 347, 5);
  const screen = picture(base, flat(0x021623), -15, -46, 5.7, 242, 338);
  picture(lid, radar(), 313, 65, -7.5, 182, 84);
  // The outer face is readable with the flap shut.
  const front = group(lid, 304, -29, -18);
  front.rotation.y = Math.PI;
  box(front, bronze, 0, 7, 1, 200, 148, 5);
  box(front, ink, 0, 7, 4, 192, 140, 4);
  picture(front, insignia(), 0, 7, 6.2, 186, 132);
  for (const side of [-1, 1]) {
    box(front, ink, side * 48, 122, 2, 96, 21, 6);
    box(front, flat(0xd2301c), side * 48, 122, 6, 87, 12, 3, false);
    box(front, flat(0xff9065), side * 48, 125, 8, 82, 3, 1, false);
    rod(front, brass, v(0, -129, 5), v(side * 24, -109, 5), 5);
    box(front, brass, side * 112, 7, 3, 5, 138, 5, false);
    rod(front, brass, v(side * 112, 74, 3), v(side * 98, 90, 3), 2.6);
    rod(front, brass, v(side * 112, -62, 3), v(side * 98, -78, 3), 2.6);
  }
  // All cover details rotate together about the barrel, independently of
  // the batched static room. Bake them in hinge-local coordinates.
  lid.position.x = -pivot;
  batch(lid);

  const hinge = group(base, pivot, 0, 0);
  lid.position.set(0, 0, 0);
  hinge.add(lid);
  hinge.rotation.y = -Math.PI;
  return { dock, hinge, screen };
}
