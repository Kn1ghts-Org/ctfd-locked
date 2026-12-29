import {
  pi,
  v,
  lit,
  flat,
  ink,
  brass,
  bronze,
  paper,
  oak,
  dark,
  walnut,
  grain,
  random,
  paint,
  box,
  group,
  ball,
  cyl,
  ring,
  rod,
  picture,
  shadow,
} from "./studio.js";

function clock(parent) {
  const g = group(parent, -2.0, 4.11, -3.93);
  g.scale.setScalar(0.75);
  cyl(g, ink, 0, 0, 0, 0.65, 0.65, 0.18, 48).rotation.x = pi / 2;
  ring(g, brass, 0, 0, 0.112, 0.59, 0.038);
  const map = paint(512, 512, (c, w, h) => {
    c.translate(w / 2, h / 2);
    c.fillStyle = "#c9aa83";
    c.beginPath();
    c.arc(0, 0, 255, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#20140b";
    c.font = "900 43px Georgia";
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let i = 1; i <= 12; i++)
      c.fillText(
        i,
        194 * Math.sin((i * pi) / 6),
        -194 * Math.cos((i * pi) / 6),
      );
    for (let i = 0; i < 60; i++) {
      c.fillRect(-2, 224, 4, i % 5 ? 8 : 21);
      c.rotate(pi / 30);
    }
  });
  picture(
    g,
    lit(0xffffff, { map, transparent: true, alphaTest: 0.5 }),
    0,
    0,
    0.12,
    1.135,
    1.135,
  );
  rod(g, ink, v(0, 0, 0.15), v(-0.16, 0.26, 0.15), 0.025);
  rod(g, ink, v(0, 0, 0.155), v(0.1, 0.38, 0.155), 0.013);
  ball(g, bronze, 0, 0, 0.175, 0.052);
}

export function desk(p) {
  shadow(p, 0, -0.324, 0.18, 8.7, 5.3);
  for (const side of [-1, 1]) {
    for (const z of [-1.19, 1.19]) {
      const x = side * 2.51;
      box(p, walnut, x, 0.245, z, 0.19, 1.18, 0.19);
      box(p, bronze, x, -0.23, z, 0.205, 0.05, 0.205);
      box(p, dark, x, 0.58, z, 0.236, 0.16, 0.236);
      shadow(p, x, -0.322, z, 1.1, 1.1);
    }
  }
  box(p, walnut, 0, 0.739, 0, 5.43, 0.34, 2.64);
  for (let i = -1; i <= 1; i++) {
    const x = 1.756 * i;
    box(p, dark, x, 0.733, 1.331, 1.723, 0.273, 0.053);
    box(p, bronze, x, 0.743, 1.37, 0.405, 0.119, 0.024);
    rod(p, brass, v(x - 0.139, 0.743, 1.43), v(x + 0.139, 0.743, 1.43), 0.025);
    for (const side of [-1, 1])
      box(p, brass, x + side * 0.14, 0.743, 1.39, 0.045, 0.044, 0.08);
  }
  box(p, dark, 0, 0.864, 0, 5.59, 0.092, 2.73);
  box(p, bronze, 0, 0.926, 0, 5.7, 0.038, 2.8);
  box(p, dark, 0, 0.987, 0, 5.84, 0.105, 2.92);
  for (let i = 0; i < 6; i++)
    box(p, oak, 0, 1.053, -1.21 + i * 0.484, 5.8, 0.038, 0.48);
  const spill = lit(0x120c0c);
  for (const [x, z, r] of [
    [2.29, 1.3, 0.231],
    [2.49, 1.235, 0.17],
    [2.22, 1.42, 0.137],
    [2.65, 1.12, 0.043],
    [2.13, 1.12, 0.048],
    [1.98, 1.31, 0.026],
  ]) {
    ball(p, spill, x, 1.074, z, r).scale.set(1.22, 0.045, 0.55);
  }
  for (const [x, h] of [
    [2.17, 0.11],
    [2.25, 0.29],
    [2.31, 0.13],
  ]) {
    cyl(p, spill, x, 1.071 - h / 2, 1.458, 0.047, 0.019, h);
    ball(p, spill, x, 1.071 - h, 1.458, 0.027).scale.y = 1.54;
  }
}

// The green glass and the filing cabinet share the left-hand view.
function archives(parent) {
  const bay = group(parent);
  const door = group(bay, -5.28, 0, -4.02);
  const enamel = grain("#3a4443");
  const tarnish = lit(0x97765a);
  box(door, ink, 0, 1.84, 0, 2.21, 3.68, 0.12);
  box(door, enamel, 0, 1.75, 0.085, 1.94, 3.5, 0.11);
  for (const side of [-1, 1]) {
    box(door, walnut, side * 1.07, 1.81, 0.117, 0.17, 3.62, 0.2);
    box(door, tarnish, side * 0.974, 1.73, 0.184, 0.026, 3.46, 0.025);
    box(door, ink, side * 0.39, 0.76, 0.158, 0.67, 1.1, 0.032);
    box(door, enamel, side * 0.39, 0.76, 0.18, 0.58, 1, 0.026);
  }
  box(door, walnut, 0, 3.62, 0.14, 2.44, 0.19, 0.26);
  box(door, bronze, 0, 3.77, 0.14, 2.53, 0.09, 0.26);
  box(door, ink, 0, 2.42, 0.17, 1.59, 1.84, 0.06);
  const glass = paint(512, 600, (c, w, h) => {
    const light = c.createRadialGradient(286, 230, 0, 298, 270, 404);
    light.addColorStop(0, "#799388");
    light.addColorStop(1, "#233138");
    c.fillStyle = light;
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#12202698";
    for (let i = -3; i < 10; i++) {
      c.beginPath();
      c.moveTo(0, i * 82);
      c.lineTo(w, 156 + i * 82);
      c.lineTo(w, 184 + i * 82);
      c.lineTo(0, 28 + i * 82);
      c.fill();
    }
    for (let x = 0; x < w; x += 9) {
      c.fillStyle = "#e4ebd929";
      c.fillRect(x, 0, 3, h);
      c.fillStyle = "#111f2755";
      c.fillRect(x + 5, 0, 3, h);
    }
    c.fillStyle = "#131719";
    c.textAlign = "center";
    c.font = "bold 64px Georgia";
    c.fillText("ARCHIVES", 256, 308, 426);
    c.fillRect(52, 327, 408, 4);
    c.fillRect(52, 242, 408, 4);
    c.font = "bold 34px Georgia";
    c.fillText("◆", 256, 221);
    c.font = "bold 20px Georgia";
    c.fillText("S T A F F   O N L Y", 256, 375);
    for (let i = 0; i < 32000; i++) {
      c.fillStyle = random() < 0.5 ? "#080e1466" : "#bbcfb52e";
      c.fillRect(random() * w, random() * h, random() * 3, 2);
    }
  });
  picture(door, flat(0x9cadab, { map: glass }), 0, 2.42, 0.202, 1.49, 1.74);
  box(door, bronze, 0.82, 1.41, 0.19, 0.15, 0.44, 0.065);
  ball(door, brass, 0.82, 1.47, 0.29, 0.099);
  ball(door, ink, 0.82, 1.3, 0.226, 0.023);
  box(door, flat(0x4d5a51), 0, 0.024, 0.16, 1.87, 0.038, 0.05);

  const files = group(bay, -3.38, 0, -3.37);
  const slate = grain("#465054");
  box(files, slate, 0, 1.23, 0, 1.27, 2.46, 1.14);
  box(files, enamel, 0, 2.47, 0, 1.33, 0.076, 1.19);
  for (let i = 0; i < 4; i++) {
    const drawer = group(files, 0, 0.36 + i * 0.586, i === 2 ? 0.16 : 0);
    box(drawer, ink, 0, 0, 0.29, 1.18, 0.555, 0.64);
    box(drawer, slate, 0, 0, 0.62, 1.14, 0.52, 0.066);
    box(drawer, tarnish, 0, 0.086, 0.676, 0.5, 0.157, 0.036);
    const label = paint(384, 96, (c, w, h) => {
      c.fillStyle = "#d6bc8d";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#281b15";
      c.textAlign = "center";
      c.font = "bold 50px Georgia";
      c.fillText(
        [
          "IV   •   31 – 40",
          "III   •   21 – 30",
          "II   •   11 – 20",
          "I   •   01 – 10",
        ][i],
        192,
        65,
        358,
      );
    });
    picture(
      drawer,
      lit(0xffffff, { map: label }),
      0,
      0.086,
      0.696,
      0.456,
      0.12,
    );
    for (const side of [-1, 1])
      box(drawer, bronze, side * 0.138, -0.117, 0.688, 0.04, 0.052, 0.09);
    rod(
      drawer,
      tarnish,
      v(-0.144, -0.117, 0.735),
      v(0.144, -0.117, 0.735),
      0.025,
    );
  }
  for (let i = 0; i < 7; i++) {
    box(
      files,
      paper,
      -0.038,
      2.528 + i * 0.036,
      0.03,
      0.93,
      0.036,
      0.71,
    ).rotation.y = 0.3 * random() - 0.15;
  }
  box(files, dark, -0.05, 2.79, 0.03, 1, 0.063, 0.78).rotation.y = 0.12;
  shadow(parent, -3.28, 0.009, -3, 3.06, 2.52);
  return bay;
}

function plasterWallpaper() {
  const map = paint(1536, 768, (c, w, h) => {
    c.fillStyle = "#58605e";
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 380; i++) {
      const x = random() * w,
        y = random() * h,
        r = 10 + random() * 135;
      const g = c.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, random() < 0.4 ? "#19252738" : "#c4b49323");
      g.addColorStop(1, "#1b242300");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    c.strokeStyle = "#21292859";
    c.lineWidth = 1.5;
    for (let x = 0; x <= w; x += 48) {
      for (let y = -72; y < h; y += 72) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 24, y + 36);
        c.lineTo(x, y + 72);
        c.lineTo(x - 24, y + 36);
        c.closePath();
        c.stroke();
        c.fillStyle = "#19222672";
        c.fillRect(x - 1, y + 31, 2, 10);
      }
    }
    for (let i = 0; i < 72000; i++) {
      c.fillStyle = random() < 0.55 ? "#0008173d" : "#ffe7b728";
      c.fillRect(random() * w, random() * h, random() * 3, 1 + random() * 2);
    }
    for (let i = 0; i < 230; i++) {
      c.fillStyle = "#100d1324";
      c.fillRect(random() * w, 0, random() * 4, random() * h);
    }
  });
  return lit(0xffffff, { map });
}

function hatStand(parent) {
  const stand = group(parent, 5.9, 0, -3.12);
  cyl(stand, walnut, 0, 1.7, 0, 0.047, 0.069, 3.32);
  ball(stand, bronze, 0, 3.4, 0, 0.098);
  for (let i = 0; i < 4; i++) {
    const arm = group(stand);
    arm.rotation.y = (i * pi) / 2 + 0.23;
    rod(arm, walnut, v(0, 0.46, 0), v(0.38, 0.025, 0), 0.05);
    rod(arm, bronze, v(0, 2.76, 0), v(0.35, 3.04, 0), 0.035);
    rod(arm, walnut, v(0.35, 3.04, 0), v(0.37, 3.27, 0), 0.037);
    ball(arm, bronze, 0.37, 3.28, 0, 0.06);
  }
  const hat = group(stand, -0.35, 3.23, 0.08);
  hat.rotation.z = 0.32;
  cyl(hat, ink, 0, 0, 0, 0.445, 0.44, 0.054).scale.z = 0.86;
  cyl(hat, walnut, 0, 0.167, 0, 0.242, 0.299, 0.3);
  cyl(hat, ink, 0, 0.095, 0, 0.314, 0.323, 0.108);
  shadow(stand, 0, 0.008, 0, 1.89, 1.54);
}

export function room(parent) {
  const plaster = plasterWallpaper();
  const panel = grain("#49392f", true);
  const trim = grain("#312e2a", true);
  // Coat the back and side walls as one continuous run of panels.
  for (const [x, z, yaw] of [
    [0, -4.28, 0],
    [-7.18, 2.9, pi / 2],
    [7.18, 2.9, -pi / 2],
  ]) {
    const wall = group(parent, x, 0, z);
    wall.rotation.y = yaw;
    box(wall, plaster, 0, 4.8, 0, 14.38, 7, 0.15);
    box(wall, trim, 0, 0.84, 0.03, 14.36, 1.68, 0.13);
    for (let i = 0; i < 18; i++) {
      const px = (i - 8.5) * 0.795;
      box(wall, panel, px, 0.85, 0.108, 0.706, 1.37, 0.028);
      box(wall, trim, px, 0.85, 0.13, 0.608, 1.25, 0.023);
    }
    box(wall, panel, 0, 1.64, 0.118, 14.36, 0.13, 0.143);
    box(wall, bronze, 0, 1.727, 0.14, 14.36, 0.033, 0.102);
    box(wall, trim, 0, 0.11, 0.127, 14.36, 0.22, 0.164);
    box(wall, trim, 0, 6.13, 0.11, 14.36, 0.33, 0.14);
    box(wall, bronze, 0, 5.94, 0.16, 14.36, 0.044, 0.13);
  }
  for (let i = 0; i < 30; i++) {
    box(
      parent,
      [walnut, panel, dark, panel][i % 4],
      (i - 14.5) * 0.48,
      -0.068,
      3.05,
      14.55,
      0.136,
      0.475,
    ).rotation.y = pi / 2;
  }
  const rug = grain("#492824");
  box(parent, rug, 0, 0.01, 1.1, 7.6, 0.015, 5.66);
  for (const sign of [-1, 1]) {
    for (const inset of [0.15, 0.24]) {
      box(
        parent,
        bronze,
        (3.8 - inset) * sign,
        0.02,
        1.1,
        0.022,
        0.004,
        5.37,
        false,
      );
      box(
        parent,
        bronze,
        0,
        0.02,
        1.1 + (2.83 - inset) * sign,
        7.32,
        0.004,
        0.022,
        false,
      );
    }
  }
  clock(parent);
  hatStand(parent);
  return { records: archives(parent) };
}
