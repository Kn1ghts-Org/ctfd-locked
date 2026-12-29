import { evidence } from "./evidence.js";
import { communicator } from "./communicator.js";
import * as T from "./three.js";
import { desk, room } from "./room.js";
import { props } from "./props.js";
import { batch, group, v } from "./studio.js";

export async function mount(stage) {
  const frame = stage.parentElement;
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false });
  if (!gl) return;
  const loader = new T.TextureLoader();
  async function geometry(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Missing room mesh");
    return response.arrayBuffer();
  }
  const [atlas, cover, device, frameMesh] = await Promise.all([
    loader.loadAsync(new URL("../../assets/wanted.webp", import.meta.url).href),
    loader.loadAsync(
      new URL("../../assets/dossier.webp", import.meta.url).href,
    ),
    geometry(new URL("../../assets/communicator.bin", import.meta.url)),
    geometry(new URL("../../assets/wanted.bin", import.meta.url)),
  ]);
  for (const texture of [atlas, cover]) {
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
  }
  const renderer = new T.WebGLRenderer({ canvas, context: gl });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const world = new T.Scene();
  world.background = new T.Color(0x070b0e);
  world.fog = new T.Fog(0x070d11, 14, 29);
  const camera = new T.PerspectiveCamera(36, 1, 0.08, 60);
  const root = group(world);
  const walls = room(root);
  const board = evidence(root, world, atlas, frameMesh);
  const table = group(root, 0, 0.35, 0);
  table.scale.set(0.8, 1, 0.89);
  desk(table);

  const { dock, hinge, screen } = communicator(table, device);
  const { desk: blotter, folder, open, exposure } = props(table, world, cover);
  const targets = {
    ...walls,
    board: board.model,
    desk: blotter,
    phone: dock,
    approach: table,
  };
  const sky = new T.HemisphereLight(0x9cb6cc, 0x8b8c99, 0.25);
  const sun = new T.DirectionalLight(0x92bcdd, 0.33);
  sun.position.set(-5.8, 5.4, 2.8);
  sun.target.position.set(0.18, 0.36, 0.44);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -5,
    right: 5,
    top: 5,
    bottom: -5,
    near: 0.1,
    far: 14,
  });
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00025;
  const fill = new T.PointLight(0xffdbad, 1, 5);
  fill.position.set(2.64, 4.2, -1.8);
  const hall = new T.PointLight(0x9cbcc3, 1.2, 5);
  hall.position.set(-4.41, 2.95, -1.96);
  const bounce = new T.PointLight(0xffb976, 2.8, 5);
  bounce.position.set(-0.68, 1.62, 3.31);
  const keyLight = new T.PointLight(0xffefda, 0, 2.15);
  keyLight.position.set(1.52, 2.74, 1.49);
  world.add(hall, bounce, keyLight);
  world.add(sky, sun, sun.target, fill);

  // Project each model's corners into the same viewport as the semantic links.
  root.updateMatrixWorld();
  const touch = frame.querySelector(".touchscreen");
  const glass = Array.from({ length: 4 }, (_, index) =>
    v(0, 0, 0)
      .fromBufferAttribute(screen.geometry.attributes.position, index)
      .applyMatrix4(screen.matrixWorld),
  );
  function alignScreen() {
    const [a, b, c] = glass.map((corner) => {
      const p = corner.clone().project(camera);
      return { x: ((1 + p.x) * width) / 2, y: ((1 - p.y) * height) / 2 };
    });
    const w = b.x - a.x,
      h = c.y - a.y;
    Object.assign(touch.style, {
      left: a.x + "px",
      top: a.y + "px",
      width: w + "px",
      height: h + "px",
      transform:
        "matrix(1," + (b.y - a.y) / w + "," + (c.x - a.x) / h + ",1,0,0)",
    });
  }
  const links = Object.entries(targets).map(([key, model]) => {
    const bounds = new T.Box3();
    model.traverse((part) => {
      if (part.isMesh && !part.material.transparent)
        bounds.expandByObject(part);
    });
    const { min, max } = bounds;
    const corners = [];
    for (const x of [min.x, max.x])
      for (const y of [min.y, max.y])
        for (const z of [min.z, max.z]) corners.push(v(x, y, z));
    return { key, link: frame.querySelector(".hotspot." + key), corners };
  });
  const pivot = group(world);
  pivot.matrixAutoUpdate = false;
  pivot.matrix.copy(hinge.parent.matrixWorld);
  pivot.add(hinge);
  const binding = group(world);
  binding.matrixAutoUpdate = false;
  binding.matrix.copy(folder.parent.matrixWorld);
  binding.add(folder);
  batch(root);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  // Fixed, composed shots. Position, point of interest, vertical field of view.
  const shots = {
    office: [v(0, 3.46, 13.85), v(0, 1.8, 0), 38],
    desk: [v(0.04, 4.1, 4.93), v(0, 1.92, 0.12), 37],
    archives: [v(-3.53, 2.04, 1.97), v(-4.4, 1.83, -3.28), 48],
    evidence: [v(2.52, 3.92, 1.36), v(2.73, 3.88, -3.7), 43],
    missions: [v(-0.16, 5.05, 0.32), v(-0.16, 1.71, 0.14), 36],
    compact: [v(1.41, 2.33, 2.52), v(1.44, 2.02, 0.23), 26],
    phone: [v(1.41, 2.33, 2.52), v(1.72, 2.07, 0.26), 37],
  };
  const eye = shots.office[0].clone(),
    aim = shots.office[1].clone();
  let fov = shots.office[2],
    elapsed = 0,
    start,
    raf,
    width,
    height;
  let shot = "office";
  let spread = 0,
    initialSpread = 0;
  let openness = 0,
    initialOpen = 0;
  const point = v(0, 0, 0);
  function project() {
    if (width < 768) return;
    for (const { key, corners, link } of links) {
      let left = 1,
        top = 1,
        right = 0,
        bottom = 0;
      for (const corner of corners) {
        point.copy(corner).project(camera);
        const x = (point.x + 1) / 2,
          y = (1 - point.y) / 2;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
      const pad = key === "board" ? 0.021 : key === "approach" ? 0 : 0.008;
      left = T.MathUtils.clamp(left + pad, 0, 0.92);
      right = T.MathUtils.clamp(right - pad, 0.08, 1);
      top = T.MathUtils.clamp(top + pad, 0.1, 0.82);
      bottom = T.MathUtils.clamp(bottom - pad, 0.18, 0.95);
      for (const [prop, value] of Object.entries({
        x: (left + right) / 2,
        y: (top + bottom) / 2,
        w: right - left,
        h: bottom - top,
      })) {
        link.style.setProperty("--" + prop, (100 * value).toFixed(3) + "%");
      }
    }
  }

  function draw(now) {
    raf = 0;
    if (!width || !height || gl.isContextLost()) return;
    const route = frame.hasAttribute("data-files")
      ? "missions"
      : frame.dataset.destination;
    const next =
      (route === "board"
        ? "evidence"
        : route === "standings"
          ? "archives"
          : route) ||
      frame.dataset.vantage ||
      "office";
    if (next !== shot) {
      start = [eye.clone(), aim.clone(), fov];
      initialOpen = openness;
      initialSpread = spread;
      shot = next;
      elapsed = now;
      delete canvas.dataset.shot;
    }
    const closePhone = shot === "phone" && width < 690;
    const [position, look, angle] = shots[closePhone ? "compact" : shot];
    const instant =
      !start || reduce.matches || frame.hasAttribute("data-instant");
    // Finish the camera before the hinge settles. Navigation never waits for either.
    const t = instant ? 1 : Math.min(1, (now - elapsed) / 75);
    const goal = shot === "phone" ? 1 : 0;
    const lidTime =
      instant || initialOpen === goal
        ? 1
        : Math.min(1, (now - elapsed) / (goal ? 250 : 155));
    const fileGoal = shot === "missions" ? 1 : 0;
    const fileTime =
      instant || initialSpread === fileGoal
        ? 1
        : Math.min(1, (now - elapsed) / (fileGoal ? 295 : 155));
    spread =
      initialSpread +
      (fileGoal - initialSpread) * fileTime * fileTime * (3 - 2 * fileTime);
    open(spread, width < 768 || height < 580);
    exposure(shot === "missions");
    if (fileTime === 1) canvas.dataset.folder = fileGoal ? "open" : "closed";
    else canvas.dataset.folder = "moving";
    const progress = lidTime * lidTime * (3 - 2 * lidTime);
    openness = initialOpen + (goal - initialOpen) * progress;
    hinge.rotation.y = -Math.PI + openness * (Math.PI - 0.24);
    if (lidTime === 1) canvas.dataset.cover = goal ? "open" : "closed";
    else canvas.dataset.cover = "moving";
    const blend = t * t * (3 - 2 * t);
    if (start) {
      eye.lerpVectors(start[0], position, blend);
      aim.lerpVectors(start[1], look, blend);
      fov = start[2] + (angle - start[2]) * blend;
    }
    if (!start) {
      eye.copy(position);
      aim.copy(look);
      fov = angle;
    }
    camera.position.copy(eye);
    camera.lookAt(aim);
    // A single damped roll and brief warm exposure lift during travel.
    const pulse = t === 1 ? 0 : Math.sin(Math.PI * t);
    camera.rotateZ(0.0032 * pulse * Math.sin(2 * Math.PI * t));
    canvas.style.filter = pulse
      ? "brightness(" +
        (1 + 0.085 * pulse) +
        ") saturate(" +
        (1 + 0.07 * pulse) +
        ") blur(" +
        0.65 * pulse +
        "px)"
      : "";

    const aspectScale = Math.max(
      1,
      (closePhone ? 0.64 : shot === "phone" ? 1.11 : 1.48) / camera.aspect,
    );
    camera.fov = T.MathUtils.radToDeg(
      2 * Math.atan(Math.tan(T.MathUtils.degToRad(fov * 0.5)) * aspectScale),
    );
    // Read from below the shade so it cannot obscure the open folder.
    camera.near = shot === "missions" ? 2.77 : 0.08;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    fill.intensity = 1.15 + 6.6 * Math.max(0, Math.min(1, aim.x / 2.7));
    hall.intensity = 1.4 + 4 * Math.max(0, Math.min(1, -aim.x / 4.4));
    keyLight.intensity = 1.2 + openness * 3.6;
    if (goal && lidTime === 1) alignScreen();
    if (fileGoal && fileTime === 1) {
      const corner = (x, z) =>
        folder.localToWorld(v(x, 0.045, z)).project(camera);
      const a = corner(-0.744, -0.725),
        b = corner(0.49, 0.74);
      const style = frame.parentElement.style;
      style.setProperty("--file-left", ((a.x + 1) * width) / 2 + "px");
      style.setProperty("--file-top", ((1 - a.y) * height) / 2 + "px");
      style.setProperty("--file-width", ((b.x - a.x) * width) / 2 + "px");
      style.setProperty("--file-height", ((a.y - b.y) * height) / 2 + "px");
    }
    renderer.render(world, camera);
    if (!frame.hasAttribute("data-model")) frame.setAttribute("data-model", "");
    if (!route) project();
    if (t < 1 || lidTime < 1 || fileTime < 1) request();
    else {
      start = undefined;
      canvas.dataset.shot = route || shot;
    }
  }
  function request() {
    if (!raf) raf = requestAnimationFrame(draw);
  }
  // Draw on demand; a stationary room needs no animation loop.
  const observer = new ResizeObserver(() => {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75, 2000 / width));
    renderer.setSize(width, height, false);
    request();
  });
  observer.observe(stage);
  const active = new MutationObserver(request);
  active.observe(frame, {
    attributes: true,
    attributeFilter: [
      "data-destination",
      "data-vantage",
      "data-instant",
      "data-files",
    ],
  });
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    frame.removeAttribute("data-model");
    touch.removeAttribute("style");

    for (const { link } of links) link.removeAttribute("style");
  });
  canvas.addEventListener("webglcontextrestored", () => {
    renderer.shadowMap.needsUpdate = true;
    request();
  });
  canvas.className = "office-render";
  stage.append(canvas);
  board.watch(frame, request);
}
