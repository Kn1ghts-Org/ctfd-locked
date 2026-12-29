import * as T from "./three.js";
import {
  ball,
  flat,
  box,
  brass,
  group,
  ink,
  lit,
  mesh,
  paint,
  picture,
  red,
  rod,
  v,
  walnut,
} from "./studio.js";
import { wantedTeams } from "../wanted.js";

// PoliceBoard.fbx, baked in world space. Each triangle vertex stores XYZ
// in 1/400 model units and UVs for the trimmed BOARD texture.
function frameGeometry(bytes) {
  const words = new Int16Array(bytes);
  const positions = [],
    uv = [];
  for (let i = 0; i < words.length; i += 5) {
    positions.push(words[i] / 400, words[i + 1] / 400, words[i + 2] / 400);
    uv.push(words[i + 3] / 32767, words[i + 4] / 32767);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.computeVertexNormals();
  return geometry;
}

function pin(parent, x, y, z) {
  ball(parent, red, x, y, z, 0.044);
  ball(parent, brass, x - 0.012, y + 0.014, z + 0.036, 0.013);
  return v(x, y, z);
}

// Keep the neutral map, fingerprint and street clippings from the
// illustrated side. The central sheet belongs to the public records feed.
function clippings(parent, atlas) {
  const pins = [];
  function clip(x, y, width, tilt, sx, sy, w, h) {
    const mat = atlas.clone();
    mat.offset.set(sx / 3064, 1 - (sy + h) / 1040);
    mat.repeat.set(w / 3064, h / 1040);
    mat.needsUpdate = true;
    const height = (width * h) / w;
    const card = group(parent, x, y, 0.05);
    card.rotation.z = tilt;
    box(card, ink, 0.036, -0.05, -0.014, width + 0.08, height + 0.14, 0.01);
    box(card, 0xe1c896, 0, -0.025, 0, width + 0.07, height + 0.12, 0.01);
    picture(
      card,
      lit(0xffffff, { map: mat, emissive: 0xe5d4bf, emissiveMap: mat }),
      0,
      0,
      0.009,
      width,
      height,
    );
    pins.push(
      pin(card, 0, height / 2, 0.04)
        .applyAxisAngle(v(0, 0, 1), tilt)
        .add(card.position),
    );
  }
  clip(-1.66, 0.76, 0.98, 0.11, 316, 133, 157, 90);
  clip(-1.58, -0.5, 0.92, -0.08, 1125, 755, 182, 210);
  clip(1.58, 0.68, 0.99, -0.12, 1213, 343, 238, 210);
  clip(1.61, -0.68, 0.89, 0.09, 345, 558, 170, 124);
  const thread = flat(0xb53324);
  const knot = pin(parent, -0.98, -0.86, 0.082);
  const corner = pin(parent, 1.14, 1.22, 0.082);
  rod(parent, thread, knot, pins[0], 0.008);
  rod(parent, thread, knot, pins[3], 0.008);
  rod(parent, thread, corner, pins[3], 0.008);
  for (const [a, b] of [
    [0, 1],
    [2, 3],
    [0, 3],
    [1, 2],
  ])
    rod(parent, thread, pins[a], pins[b], 0.009);
}

// A detail from the case print keeps the subject anonymous on every notice.
function printDetail(c, photo, atlas) {
  if (photo) c.drawImage(photo, 72, 146, 324, 254, 58, 211, 524, 409);
  else c.drawImage(atlas.image, 345, 558, 170, 124, 58, 211, 524, 409);
  c.fillStyle = "#b7763736";
  c.fillRect(58, 211, 524, 409);
}

function poster(c, atlas, photo, team, message, stock) {
  c.textAlign = "center";
  const wash = c.createLinearGradient(0, 0, 640, 890);
  wash.addColorStop(0, "#d3b587");
  wash.addColorStop(0.5, "#f6dfb4");
  wash.addColorStop(1, "#c49a66");
  c.fillStyle = wash;
  c.fillRect(0, 0, 640, 890);
  c.fillStyle = "#311f17";
  c.fillRect(55, 52, 530, 4);
  c.font = '900 148px "Big Shoulders",sans-serif';
  c.fillText("WANTED", 320, 185, 533);
  c.fillRect(55, 205, 530, 421);
  printDetail(c, photo, atlas);
  c.fillStyle = "#311f17";
  if (team) {
    c.save();
    c.translate(320, 566);
    c.rotate(-0.064);
    c.fillStyle = c.strokeStyle = "#921f14";
    c.lineWidth = 5;
    c.fillRect(-201, -43, 402, 86);
    c.strokeRect(-208, -50, 416, 100);
    c.fillStyle = "#ffebbe";
    c.font = '800 67px "Big Shoulders",sans-serif';
    c.fillText("DISQUALIFIED", 0, 26, 378);
    c.restore();
    c.font = "bold 59px Georgia,serif";
    const parts = Array.from(team);
    if (c.measureText(team).width > 520) {
      const mid = Math.ceil(parts.length / 2);
      c.fillText(parts.slice(0, mid).join(""), 320, 688, 525);
      c.fillText(parts.slice(mid).join(""), 320, 752, 525);
    } else c.fillText(team, 320, 727, 525);
  } else {
    c.font = "bold 70px Georgia,serif";
    c.fillText("Fair Play", 320, 728, 523);
  }
  c.fillRect(55, 774, 530, 4);
  c.font = '30px "Special Elite", monospace';
  const footer = team ? "Decision upheld" : message || "Decisions and appeals";
  c.fillText(footer, 320, 832, 535);
  c.save();
  c.globalCompositeOperation = "soft-light";
  c.globalAlpha = 0.4;
  c.drawImage(stock, 0, 0, 640, 890);
  c.globalCompositeOperation = "source-over";
  // A worn cross-fold catches light on one lip and darkens the other.
  for (const horizontal of [true, false]) {
    const crease = horizontal
      ? c.createLinearGradient(0, 411, 0, 460)
      : c.createLinearGradient(302, 0, 336, 0);
    for (const [at, color] of [
      [0, "#41210500"],
      [0.43, "#50280439"],
      [0.48, "#f6e9bc75"],
      [0.56, "#ffefc72b"],
      [1, "#fff3bd00"],
    ])
      crease.addColorStop(at, color);
    c.fillStyle = crease;
    c.fillRect(0, 0, 640, 890);
  }
  c.restore();
}

// A pinned sheet bows out at its free corners. Keep the same silhouette on
// the shadow so a torn corner never leaves a rectangular patch on the cork.
function noticeSheet(seed) {
  const across = 64,
    down = 54;
  const sheet = new T.PlaneGeometry(1.3, 1.81, across, down);
  const pos = sheet.attributes.position;
  const noise = (i) => {
    const n = Math.sin(i * 71.33 + seed * 33.41) * 1579.179;
    return 2 * (n - Math.floor(n)) - 1;
  };
  for (let i = 0; i < pos.count; i++) {
    const col = i % (across + 1),
      row = Math.floor(i / (across + 1));
    const u = col / across,
      v = row / down;
    const corner = Math.max(0, u + v - 1.79);
    const torn = Math.exp(-Math.abs(u - (0.19 + 0.17 * seed)) * 89);
    const dx =
      col === 0 || col === across
        ? noise(i) * 0.004 + 0.008 * Math.sin(v * 9)
        : 0;
    const dy =
      row === down
        ? 0.008 * noise(i) + 0.036 * torn + 0.009 * Math.cos(16 * u)
        : row === 0
          ? 0.004 * noise(i)
          : 0;
    const lift =
      0.026 * u * u +
      0.025 * Math.sin(10 * u + seed) * v +
      corner * corner * 2.8;
    pos.setXYZ(
      i,
      pos.getX(i) + dx - 0.55 * corner,
      pos.getY(i) + dy + 0.29 * corner,
      lift,
    );
  }
  sheet.computeVertexNormals();
  return sheet;
}

function pinned(parent, atlas, photo, stock, seed) {
  const card = group(parent);
  const sheet = noticeSheet(seed);
  const shade = flat(0x130a05, {
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  mesh(card, sheet, shade, 0.038, -0.055, -0.054);
  pin(card, 0, 0.855, 0.053);
  const map = paint(640, 890, () => {});
  mesh(
    card,
    sheet,
    lit(0xffffff, { map, emissive: 0x8c7861, emissiveMap: map }),
    0,
    0,
    0.014,
  );
  return (slot, count, team, message) => {
    card.visible = slot < count;
    if (!card.visible) return;
    const middle = slot - (count - 1) / 2;
    card.position.set(
      middle * (count === 2 ? 1.85 : 1.42),
      [0.18, -0.09, 0.11][slot],
      0.16,
    );
    card.scale.setScalar(count === 1 ? 1.32 : count === 2 ? 1.17 : 1);
    card.rotation.z = [0.071, -0.031, -0.076][slot];
    poster(map.image.getContext("2d"), atlas, photo, team, message, stock);
    map.needsUpdate = true;
  };
}
export function evidence(parent, world, atlas, bytes, photo, stock) {
  const model = group(parent, 2.76, 3.92, -3.99);
  model.rotation.z = -0.012;
  box(model, walnut, 0, 0, -0.09, 4.79, 3.2, 0.12);
  const frame = mesh(
    model,
    frameGeometry(bytes),
    lit(0xffffff, { map: atlas, emissive: 0x867363, emissiveMap: atlas }),
    0,
    0,
    0,
  );
  frame.scale.set(0.0318, 0.0318, 0.044);
  frame.userData.outline = true;
  for (const side of [-1, 1]) {
    box(model, brass, 0, side * 1.54, 0.018, 4.65, 0.018, 0.019, false);
    box(model, brass, side * 2.32, 0, 0.018, 0.018, 3.1, 0.019, false);
    for (const end of [-1, 1]) {
      box(
        model,
        brass,
        side * 2.26,
        end * 1.5,
        0.033,
        0.18,
        0.035,
        0.022,
        false,
      );
      box(
        model,
        brass,
        side * 2.33,
        end * 1.43,
        0.033,
        0.035,
        0.18,
        0.022,
        false,
      );
    }
  }
  clippings(model, atlas);

  // Posters stay out of the static batch so paging can move each pin and sheet.
  const display = group(world);
  display.position.copy(model.position);
  display.rotation.copy(model.rotation);
  const cards = Array.from({ length: 3 }, (_, i) =>
    pinned(display, atlas, photo, stock, i),
  );
  function watch(scene, request) {
    const office = scene.querySelector(".office");
    const summary = office.querySelector("#wanted-summary");
    const controls = office.querySelector(".poster-pages");
    const [previous, next] = controls.querySelectorAll("button");
    let current,
      teams = [],
      page = 0;
    function show(message) {
      const offset = page * cards.length;
      const names = teams.slice(offset, offset + cards.length);
      const pages = Math.ceil(teams.length / cards.length);
      controls.hidden = pages <= 1;
      controls.querySelector("span").textContent = page + 1 + " / " + pages;
      previous.disabled = !page;
      next.disabled = page + 1 >= pages;
      summary.textContent = names.length
        ? "Upheld disqualifications shown here include " +
          names.join(", ") +
          "."
        : message || "";
      cards.forEach((draw, i) => draw(i, names.length || 1, names[i], message));
      request();
    }
    previous.addEventListener("click", () => {
      page--;
      show();
    });
    next.addEventListener("click", () => {
      page++;
      show();
    });
    async function refresh() {
      current?.abort();
      page = 0;
      teams = [];
      if (office.hidden || scene.dataset.vantage !== "evidence") {
        current = null;
        show();
        return;
      }
      current = new AbortController();
      const { signal } = current;
      show("Checking records…");
      try {
        const rows = await wantedTeams(signal);
        if (signal.aborted) return;
        teams = rows;
        show("No published disqualifications");
      } catch {
        if (!signal.aborted) show("Records unavailable");
      }
    }
    const observer = new MutationObserver(refresh);
    observer.observe(office, { attributes: true, attributeFilter: ["hidden"] });
    observer.observe(scene, {
      attributes: true,
      attributeFilter: ["data-vantage"],
    });
    refresh();
  }
  return { watch };
}
