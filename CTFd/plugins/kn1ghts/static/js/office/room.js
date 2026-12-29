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
  g.scale.setScalar(0.86);
  cyl(g, ink, 0, 0, 0, 0.65, 0.65, 0.18, 48).rotation.x = pi / 2;
  ring(g, bronze, 0, 0, 0.085, 0.618, 0.048);
  ring(g, brass, 0, 0, 0.124, 0.57, 0.016);
  const dial = paint(512, 512, (c) => {
    c.translate(256, 256);
    const face = c.createRadialGradient(-70, -94, 2, 0, 0, 259);
    face.addColorStop(0, "#ffefcb");
    face.addColorStop(0.86, "#d8be89");
    face.addColorStop(1, "#907045");
    c.fillStyle = face;
    c.beginPath();
    c.arc(0, 0, 255, 0, 2 * pi);
    c.fill();
    c.fillStyle = "#1c1a17";
    c.strokeStyle = "#765835";
    c.lineWidth = 3;
    for (const r of [153, 246]) {
      c.beginPath();
      c.arc(0, 0, r, 0, 2 * pi);
      c.stroke();
    }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = '800 57px "Big Shoulders",sans-serif';
    for (let i = 1; i <= 12; i++) {
      const theta = (i * pi) / 6;
      c.fillText(i, 189 * Math.sin(theta), -189 * Math.cos(theta));
    }
    for (let i = 0; i < 60; i++) {
      c.fillRect(i % 5 ? -2 : -5, 219, i % 5 ? 4 : 10, i % 5 ? 9 : 20);
      c.rotate(pi / 30);
    }
    c.fillStyle = "#713328";
    c.font = "bold 16px Georgia";
    c.fillText("CALCUTTA", 0, 98);
    // Blued steel hands, with a long red seconds hand.
    for (const [angle, length] of [
      [-1.02, 136],
      [1.04, 199],
    ]) {
      c.save();
      c.rotate(angle);
      c.fillStyle = "#141c1c";
      c.beginPath();
      c.moveTo(-7, 30);
      c.lineTo(-14, -length * 0.7);
      c.lineTo(0, -length);
      c.lineTo(14, -length * 0.7);
      c.lineTo(7, 30);
      c.fill();
      c.restore();
    }
    c.rotate(2.95);
    c.fillStyle = "#9e2218";
    c.fillRect(-3, -224, 6, 270);
  });
  picture(
    g,
    flat(0xe4d7be, { map: dial, alphaTest: 0.5 }),
    0,
    0,
    0.125,
    1.116,
    1.116,
  );
  ball(g, brass, 0, 0, 0.15, 0.047);
}

// Each pull has a dark recess, a rolled brass lip and two screw heads.
function drawerPull(parent, x, y, z, width) {
  const pull = group(parent, x, y, z);
  pull.scale.x = width;
  box(pull, ink, 0, 0, 0, 1, 0.119, 0.016, false);
  box(pull, bronze, 0, 0.006, 0.009, 0.97, 0.095, 0.021, false);
  box(pull, ink, 0, -0.006, 0.026, 0.71, 0.074, 0.017, false);
  rod(pull, brass, v(-0.36, 0.012, 0.074), v(0.36, 0.012, 0.074), 0.024);
  for (const s of [-1, 1]) {
    rod(
      pull,
      brass,
      v(s * 0.35, 0.012, 0.071),
      v(s * 0.39, 0.005, 0.022),
      0.022,
    );
    ball(pull, brass, s * 0.427, 0.006, 0.024, 0.016);
  }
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
    box(p, ink, x, 0.701, 1.331, 1.722, 0.288, 0.046);
    box(p, dark, x, 0.704, 1.358, 1.663, 0.246, 0.027);
    box(p, walnut, x, 0.704, 1.379, 1.47, 0.181, 0.019, false);
    for (const s of [-1, 1]) {
      box(p, bronze, x, 0.704 + s * 0.091, 1.393, 1.476, 0.005, 0.006, false);
      box(p, bronze, x + s * 0.736, 0.704, 1.393, 0.006, 0.18, 0.006, false);
    }
    if (i === 0) {
      ring(p, brass, x, 0.716, 1.409, 0.047, 0.011);
      ball(p, ink, x, 0.718, 1.409, 0.025);
      box(p, ink, x, 0.689, 1.414, 0.021, 0.055, 0.015, false);
      for (const s of [-1, 1]) drawerPull(p, x + s * 0.46, 0.7, 1.4, 0.38);
    } else drawerPull(p, x, 0.7, 1.4, 0.48);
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
    const light = c.createRadialGradient(206, 232, 12, 255, 250, 396);
    light.addColorStop(0, "#c8d3b3");
    light.addColorStop(0.65, "#7eada2");
    light.addColorStop(1, "#214649");
    c.fillStyle = light;
    c.fillRect(0, 0, w, h);
    // Fluted glass with a clear oval for the painted lettering.
    for (let x = 0; x < w; x += 11) {
      c.fillStyle = "#f9f5ce3a";
      c.fillRect(x, 0, 3, h);
      c.fillStyle = "#15282350";
      c.fillRect(x + 6, 0, 3, h);
    }
    c.fillStyle = light;
    c.strokeStyle = "#143433";
    for (const [rx, ry] of [
      [234, 136],
      [225, 126],
    ]) {
      c.lineWidth = rx === 234 ? 6 : 2;
      c.beginPath();
      c.ellipse(256, 261, rx, ry, 0, 0, 2 * pi);
      c.fill();
      c.stroke();
    }
    c.fillStyle = "#152928";
    c.textAlign = "center";
    c.font = '800 105px "Big Shoulders",sans-serif';
    c.fillText("ARCHIVES", 256, 301, 371);
    c.font = "bold 27px Georgia";
    c.fillText("No.  7", 256, 199);
    c.fillRect(210, 329, 92, 3);
    c.lineWidth = 6;
    c.strokeRect(15, 15, w - 30, h - 30);
    for (let i = 0; i < 32000; i++) {
      c.fillStyle = random() < 0.5 ? "#080e1466" : "#bbcfb52e";
      c.fillRect(random() * w, random() * h, random() * 3, 2);
    }
  });
  picture(door, flat(0xb6b8a0, { map: glass }), 0, 2.42, 0.202, 1.49, 1.74);
  for (const s of [-1, 1]) {
    box(door, bronze, 0.794 * s, 2.42, 0.205, 0.036, 1.884, 0.028, false);
    box(door, bronze, 0, 2.42 + s * 0.924, 0.205, 1.62, 0.036, 0.028, false);
    box(door, walnut, 0, 2.42 + s * 0.956, 0.192, 1.7, 0.05, 0.081);
    for (const z of [-1, 1])
      box(
        door,
        tarnish,
        s * 0.39,
        0.76 + z * 0.504,
        0.202,
        0.6,
        0.016,
        0.015,
        false,
      );
  }
  box(door, bronze, 0.82, 1.41, 0.19, 0.15, 0.44, 0.065);
  ball(door, brass, 0.82, 1.47, 0.29, 0.099);
  ball(door, ink, 0.82, 1.3, 0.226, 0.023);
  box(door, flat(0x4d5a51), 0, 0.024, 0.16, 1.87, 0.038, 0.05);

  const files = group(bay, -3.38, 0, -3.37);
  const slate = grain("#48605b");
  box(files, slate, 0, 1.23, 0, 1.27, 2.46, 1.14);
  box(files, enamel, 0, 2.47, 0, 1.33, 0.076, 1.19);
  for (let i = 0; i < 4; i++) {
    const drawer = group(files, 0, 0.36 + i * 0.586, i === 2 ? 0.16 : 0);
    box(drawer, ink, 0, 0, 0.29, 1.18, 0.555, 0.64);
    box(drawer, slate, 0, 0, 0.62, 1.14, 0.52, 0.066);
    box(drawer, tarnish, 0, 0.086, 0.676, 0.596, 0.172, 0.036);
    for (const s of [-1, 1]) {
      box(drawer, enamel, 0, s * 0.227, 0.656, 1.06, 0.018, 0.019, false);
      ball(drawer, brass, 0.263 * s, 0.086, 0.697, 0.013);
    }
    const label = paint(384, 96, (c, w, h) => {
      c.fillStyle = "#d6bc8d";
      c.fillRect(0, 0, w, h);
      c.fillStyle = "#281b15";
      c.textAlign = "center";
      c.font = '55px "Special Elite",monospace';
      c.fillText(["S – Z", "M – R", "G – L", "A – F"][i], 192, 72, 350);
    });
    picture(
      drawer,
      flat(0xc8bca5, { map: label }),
      0,
      0.086,
      0.696,
      0.456,
      0.12,
    );
    drawerPull(drawer, 0, -0.109, 0.665, 0.468);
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
  for (const s of [-1, 1]) {
    box(files, bronze, s * 0.56, 1.24, 0.587, 0.022, 2.35, 0.033, false);
    box(files, walnut, s * 0.54, 2.735, 0, 0.045, 0.45, 0.86);
  }
  box(files, walnut, 0, 2.532, 0, 1.16, 0.051, 0.92);
  box(files, walnut, 0, 2.601, 0.467, 1.126, 0.146, 0.052);
  const ledger = group(files, -0.04, 2.876, 0.06);
  ledger.rotation.y = -0.12;
  box(ledger, 0x633025, 0, 0, 0, 0.85, 0.12, 0.56);
  for (const s of [-1, 1]) {
    box(ledger, brass, 0.31 * s, 0, 0.281, 0.019, 0.115, 0.006, false);
    box(ledger, walnut, 0, s * 0.063, 0, 0.89, 0.021, 0.6);
  }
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
  archives(parent);
}
