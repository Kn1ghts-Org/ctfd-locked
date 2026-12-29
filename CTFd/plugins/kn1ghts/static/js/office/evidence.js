import * as T from "./three.js";
import {
  ball,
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
  clip(-1.66, 0.76, 0.82, 0.11, 316, 133, 157, 90);
  clip(-1.65, -0.47, 0.78, -0.08, 1125, 755, 182, 210);
  clip(1.63, 0.54, 0.82, -0.12, 1213, 343, 238, 210);
  clip(1.67, -0.62, 0.82, 0.09, 345, 558, 170, 124);
  for (const [a, b] of [
    [0, 1],
    [2, 3],
    [0, 3],
    [1, 2],
  ])
    rod(parent, red, pins[a], pins[b], 0.009);
}

function portrait(c, variant) {
  c.save();
  c.translate(320, 384);
  c.fillStyle = "#bd9e74";
  c.fillRect(-207, -149, 414, 299);
  c.fillStyle = "#644731";
  for (let y = -128; y < 150; y += 39) {
    c.fillRect(-205, y, 410, 2);
    c.fillRect(-205, y, 22, 5);
  }
  // Three anonymous ink silhouettes. No profile photos or team member data.
  c.fillStyle = "#251d1b";
  c.fill(
    new Path2D(
      "M-173 150 Q-163 96 -127 87 L-57 53 L-48 17 L46 17 L55 54 L133 91 Q165 101 173 150 Z",
    ),
  );
  c.beginPath();
  c.ellipse(0, -21, 70, 91, 0, 0, 2 * Math.PI);
  c.fill();
  if (variant === 0) {
    c.rotate(-0.085);
    c.fill(
      new Path2D(
        "M-79 -66 L-64 -128 Q-38 -144 -8 -131 Q55 -150 68 -122 L80 -63 Q185 -44 105 -33 Q0 -19 -123 -39 Q-158 -57 -79 -66 Z",
      ),
    );
    c.fillStyle = "#79573d";
    c.fill(new Path2D("M-72 -87 Q0 -69 72 -87 L78 -64 Q0 -47 -78 -65Z"));
  } else if (variant === 1) {
    c.fill(
      new Path2D(
        "M-122 93 Q-92 58 -95 -12 Q-100 -126 -9 -138 Q89 -146 99 -11 Q92 43 128 95 Z",
      ),
    );
    c.strokeStyle = "#725139";
    c.lineWidth = 5;
    c.stroke(new Path2D("M-77 48 Q-101 -62 0 -95 Q89 -62 82 37"));
  } else {
    c.fill(
      new Path2D(
        "M-63 -55 Q-124 -116 -30 -126 Q36 -138 91 -78 L131 -47 L53 -53 L-51 -37Z",
      ),
    );
    c.fillStyle = "#8d6949";
    c.fillRect(-67, -66, 145, 6);
  }
  c.fillStyle = "#ead2a4";
  c.font = "bold 113px Georgia,serif";
  c.fillText("?", 0, 53);
  c.restore();
}

function poster(c, atlas, team, message, number) {
  const w = 640,
    h = 890;
  c.textAlign = "center";
  const wash = c.createLinearGradient(0, 0, w, h);
  wash.addColorStop(0, "#d6ae73");
  wash.addColorStop(0.48, "#fff0c6");
  wash.addColorStop(1, "#cca56d");
  c.fillStyle = wash;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "#432b1a";
  c.lineWidth = 6;
  c.strokeRect(19, 19, w - 38, h - 38);
  c.lineWidth = 2;
  c.strokeRect(29, 29, w - 58, h - 58);
  c.fillStyle = "#312017";
  c.font = "bold 23px monospace";
  c.fillText("K N 1 G H T S    /    F A I R   P L A Y", 320, 91);
  c.font = "900 115px Georgia,serif";
  c.fillText("WANTED", 320, 200, 551);
  c.fillRect(51, 215, 538, 7);
  portrait(c, number % 3);
  c.lineWidth = 4;
  c.strokeRect(112, 234, 416, 302);
  if (team) {
    c.save();
    c.translate(320, 551);
    c.rotate(-0.077);
    c.strokeStyle = "#982218";
    c.fillStyle = "#982218";
    c.lineWidth = 6;
    c.fillRect(-232, -44, 464, 88);
    c.fillStyle = "#ffe3aa";
    c.strokeRect(-240, -52, 480, 104);
    c.font = "900 53px Georgia,serif";
    c.fillText("DISQUALIFIED", 0, 19, 438);
    c.restore();
    c.font = "bold 65px Georgia,serif";
    const parts = Array.from(team);
    if (c.measureText(team).width > 520) {
      const mid = Math.ceil(parts.length / 2);
      c.fillText(parts.slice(0, mid).join(""), 320, 679, 528);
      c.fillText(parts.slice(mid).join(""), 320, 748, 528);
    } else c.fillText(team, 320, 716, 528);
  } else {
    c.font = "bold 57px Georgia,serif";
    c.fillText(message || "Fair Play", 320, 685, 526);
  }
  c.fillRect(56, 774, 528, 4);
  c.font = "bold 26px monospace";
  c.fillText(team ? "DECISION UPHELD" : "DECISIONS AND APPEALS", 320, 823);
  c.save();
  c.globalCompositeOperation = "soft-light";
  c.globalAlpha = 0.47;
  c.drawImage(atlas.image, 1170, 0, 1100, 765, 0, 0, w, h);
  c.restore();
}

function pinned(parent, atlas) {
  const card = group(parent);
  box(card, ink, 0.04, -0.05, -0.025, 1.31, 1.82, 0.012);
  box(card, 0xb38955, 0, 0, 0, 1.3, 1.81, 0.02);
  pin(card, 0, 0.84, 0.05);
  const map = paint(640, 890, () => {});
  picture(card, lit(0xffffff, { map }), 0, 0, 0.014, 1.3, 1.81);
  return (slot, count, team, message, number) => {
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
    poster(map.image.getContext("2d"), atlas, team, message, number);
    map.needsUpdate = true;
  };
}
export function evidence(parent, world, atlas, bytes) {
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
  clippings(model, atlas);

  // Posters stay out of the static batch so paging can move each pin and sheet.
  const display = group(world);
  display.position.copy(model.position);
  display.rotation.copy(model.rotation);
  const cards = Array.from({ length: 3 }, () => pinned(display, atlas));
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
      cards.forEach((draw, i) =>
        draw(i, names.length || 1, names[i], message, offset + i),
      );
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
  return { model, watch };
}
