import * as T from "./three.js";
import {
  batch,
  box,
  cyl,
  ring,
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
const lidParts = new Set([1, 19]);
const pivot = 142.9;

function panels(bytes, base, cover) {
  const shell = lit(0x393a3c, { emissive: 0x090b0e });
  const trim = lit(0xb28448, { emissive: 0x311c0c });
  const glass = lit(0x006c79, { emissive: 0x005862 });
  const colors = {
    1: trim,
    5: ink,
    6: glass,
    8: brass,
    10: flat(0xff4634),
    11: bronze,
    15: ink,
    19: shell,
    21: brass,
    25: flat(0x61d6ca),
    28: brass,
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

// A quiet phosphor trace on the closed receiver.
function scope() {
  return flat(0xffffff, {
    map: paint(384, 272, (c, w, h) => {
      const phosphor = c.createRadialGradient(192, 136, 0, 192, 136, 234);
      phosphor.addColorStop(0, "#154a43");
      phosphor.addColorStop(1, "#061616");
      c.fillStyle = phosphor;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = "#367567";
      for (let i = 0; i < 12; i++) c.strokeRect(i * 32, 0, 32, h);
      for (let i = 0; i < 9; i++) c.strokeRect(0, i * 32 + 8, w, 32);
      c.strokeStyle = "#9ef5cb";
      c.lineWidth = 5;
      c.shadowColor = "#51ffb4";
      c.shadowBlur = 8;
      c.beginPath();
      for (let i = 0; i <= w; i++) {
        const amplitude = 80 * Math.exp(-(((i - 186) / 78) ** 2));
        c.lineTo(
          i,
          136 + amplitude * Math.sin(i * 0.102) * Math.cos(i * 0.031),
        );
      }
      c.stroke();
    }),
  });
}
// The receiver is entirely passive. Both the meter and speaker travel with the lid.
function receiver(lid) {
  const meter = paint(728, 336, (c, w, h) => {
    const glow = c.createRadialGradient(w / 2, 180, 30, w / 2, 170, 390);
    glow.addColorStop(0, "#ffedaf");
    glow.addColorStop(0.75, "#d9b474");
    glow.addColorStop(1, "#79522d");
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    c.save();
    c.translate(w / 2, 442);
    c.textAlign = "center";
    c.font = "bold 35px monospace";
    for (let i = 0; i <= 50; i++) {
      c.save();
      c.rotate((i - 25) * 0.032);
      c.fillStyle = i < 40 ? "#392920" : "#a63521";
      c.fillRect(-2, -332, 4, i % 5 ? 19 : 40);
      if (i % 5 === 0) c.fillText(i / 5, 0, -347);
      c.restore();
    }
    c.lineWidth = 9;
    c.strokeStyle = "#392920";
    c.beginPath();
    c.arc(0, 0, 285, -2.38, -1.1);
    c.stroke();
    c.strokeStyle = "#ad3822";
    c.beginPath();
    c.arc(0, 0, 285, -1.1, -0.76);
    c.stroke();
    c.rotate(0.34);
    c.fillStyle = "#a5291b";
    c.fillRect(-4, -351, 8, 336);
    c.restore();
    c.fillStyle = "#33271d";
    c.font = "bold 36px Georgia";
    c.textAlign = "center";
    c.beginPath();
    c.arc(364, 373, 86, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#33251c66";
    c.fillRect(0, 0, w, 12);
  });
  picture(lid, flat(0xffffff, { map: meter }), 313, 65, -7.5, 182, 84);
  // Cover the old key recesses with one inset faceplate.
  box(lid, ink, 313, -88, -4, 246, 204, 3, false);
  box(lid, flat(0x302e2b), 313, -88, -1, 239, 198, 3, false);
  for (const x of [208, 418])
    for (const y of [-68, -168]) {
      cyl(lid, bronze, x, y, 2, 4, 5, 3, 14).rotation.x = Math.PI / 2;
      box(lid, ink, x, y, 4, 6, 1, 1, false).rotation.z = 0.42;
    }
  const vents = paint(720, 162, (c, w, h) => {
    c.fillStyle = "#211f1c";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      const y = 9 + i * 25;
      c.fillStyle = "#080a0a";
      c.fillRect(14, y, w - 28, 18);
      c.fillStyle = "#68533c";
      c.fillRect(14, y + 17, w - 28, 3);
    }
    for (const x of [81, 353, 625]) {
      c.fillStyle = "#362e24";
      c.fillRect(x, 0, 10, h);
      c.fillStyle = "#a38151";
      c.fillRect(x, 0, 2, h);
    }
  });
  box(lid, bronze, 313, -23, 1, 220, 50, 2, false);
  picture(lid, flat(0xffffff, { map: vents }), 313, -23, 2.3, 216, 46);
  const dial = group(lid, 313, -119, 2);
  dial.scale.y = 0.98;
  const scale = paint(440, 440, (c) => {
    c.translate(220, 220);
    c.fillStyle = "#ceb88c";
    for (let i = 0; i < 40; i++) {
      if (i < 17 || i > 23) c.fillRect(-2, -213, 4, i % 4 ? 11 : 25);
      c.rotate(Math.PI / 20);
    }
    c.textAlign = "center";
    c.font = "bold 24px monospace";
  });
  picture(
    dial,
    flat(0xffffff, { map: scale, transparent: true, depthWrite: false }),
    0,
    0,
    0,
    112,
    112,
  );
  cyl(dial, ink, 0, 0, 3, 45, 46, 6, 48).rotation.x = Math.PI / 2;
  ring(dial, brass, 0, 0, 6, 42, 2);
  cyl(dial, ink, 0, 0, 10, 35, 39, 10, 48).rotation.x = Math.PI / 2;
  ring(dial, bronze, 0, 0, 15, 29, 1.4);
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18;
    box(
      dial,
      bronze,
      36 * Math.sin(a),
      36 * Math.cos(a),
      12,
      1.5,
      5,
      6,
      false,
    ).rotation.z = -a;
  }
  rod(dial, flat(0xffdd9c), v(-10, 12, 16), v(-21, 25, 16), 2);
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
  receiver(lid);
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
  // The outer face is readable with the flap shut.
  const front = group(lid, 304, -29, -18);
  front.rotation.y = Math.PI;
  box(front, bronze, 0, 7, 1, 200, 148, 5);
  box(front, ink, 0, 7, 4, 192, 140, 4);
  picture(front, scope(), 0, 7, 6.2, 186, 132);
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
  return { hinge, screen };
}
