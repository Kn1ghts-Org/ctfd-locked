// Project the same camera movement at each plane's depth. Move the
// scenery only, so a target stays put as the pointer approaches it.
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const fine = matchMedia("(min-width: 768px) and (any-pointer: fine)");

for (const stage of document.querySelectorAll(".stage")) {
  const frame = stage.parentElement;
  const office = stage.classList.contains("stage-room");
  const layers = [...stage.querySelectorAll("[data-depth]")];
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0;
  let animation, previous;

  function draw(time) {
    const ease = 1 - Math.exp(-Math.min(64, time - previous || 16) / 94);
    previous = time;
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    const settled = Math.abs(targetX - x) + Math.abs(targetY - y) < 0.05;
    if (settled) {
      x = targetX;
      y = targetY;
    }
    for (const layer of layers) {
      const depth = Number(layer.dataset.depth);
      layer.style.translate = `${x * depth}px ${y * depth}px`;
    }
    animation = settled ? undefined : requestAnimationFrame(draw);
    if (settled) previous = undefined;
  }

  function pan(left, top) {
    targetX = left;
    targetY = top;
    if (animation === undefined) animation = requestAnimationFrame(draw);
  }

  frame.addEventListener("pointermove", (event) => {
    if (reduce.matches || !fine.matches || event.pointerType === "touch")
      return;
    const { left, top, width, height } = stage.getBoundingClientRect();
    if (!width || !height) return;
    const amplitude = office
      ? Math.min(46, width * 0.032)
      : Math.min(15, width * 0.011);
    pan(
      (1 - (2 * (event.clientX - left)) / width) * amplitude,
      (1 - (2 * (event.clientY - top)) / height) *
        amplitude *
        (office ? 0.48 : 0.58),
    );
  });
  frame.addEventListener("pointerleave", () => {
    if (!frame.dataset.destination) pan(0, 0);
  });
  function resetCamera() {
    if (reduce.matches || !fine.matches) {
      x = y = 0;
      pan(0, 0);
    }
  }
  reduce.addEventListener("change", resetCamera);
  fine.addEventListener("change", resetCamera);
}
