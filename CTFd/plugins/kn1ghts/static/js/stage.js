import { mountTouchscreen } from "./office/touchscreen.js";
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

// Load the interactive room only after navigation, keeping the illustration
// available when WebGL is disabled or the texture cannot be loaded.
const roomStage = document.querySelector(".stage-room");
if (roomStage) {
  const frame = roomStage.parentElement;
  mountTouchscreen(frame);
  const office = frame.querySelector(".office");
  const title = office.querySelector("h1");
  const arrows = office.querySelectorAll("[data-step]");
  const links = office.querySelectorAll(".hotspot");
  const still = roomStage.querySelector(".room-still");
  const toggle = document.querySelector("[data-motion]");
  const key = "kn1ghts.room.motion";
  let preference;
  try {
    preference = localStorage.getItem(key);
  } catch {}
  function syncMotion() {
    const enabled = !reduce.matches && preference !== "off";
    frame.toggleAttribute("data-instant", !enabled);
    toggle.setAttribute("aria-pressed", String(enabled));
    toggle.disabled = reduce.matches;
    toggle.title = reduce.matches
      ? "Animations disabled by system preference"
      : enabled
        ? "Turn off room animations"
        : "Turn on room animations";
  }
  toggle.addEventListener("click", () => {
    preference = frame.hasAttribute("data-instant") ? "on" : "off";
    try {
      localStorage.setItem(key, preference);
    } catch {}
    syncMotion();
  });
  reduce.addEventListener("change", syncMotion);
  syncMotion();
  const views = {
    office: {
      name: "Detective room",
      left: "archives",
      forward: "desk",
      right: "evidence",
      links: ".approach,.board,.records",
    },
    desk: {
      name: "Writing desk",
      left: "archives",
      forward: "office",
      right: "evidence",
      links: ".desk,.phone",
    },
    archives: {
      name: "Agency archives",
      left: "evidence",
      forward: "office",
      right: "desk",
      links: ".records",
    },
    evidence: {
      name: "Wanted board",
      left: "desk",
      forward: "office",
      right: "archives",
      links: ".board",
    },
  };
  function step(direction) {
    const next = views[frame.dataset.vantage][direction];
    const view = views[next];
    frame.dataset.vantage = next;
    frame.dispatchEvent(new Event("viewchange"));
    const [first, last] = view.name.split(" ");
    title.querySelector("span").textContent = first;
    title.querySelector("em").textContent = last;
    for (const link of links) link.hidden = !link.matches(view.links);
    for (const button of arrows) {
      const label = views[view[button.dataset.step]].name;
      button.setAttribute("aria-label", label);
      button.querySelector("span").textContent = label;
    }
    if (!frame.hasAttribute("data-model")) showStill();
  }
  still.addEventListener("load", () => {
    if (still.complete) frame.removeAttribute("data-still-loading");
  });
  function showStill() {
    const view = frame.hasAttribute("data-files")
      ? "missions"
      : frame.dataset.destination === "phone"
        ? "phone"
        : frame.dataset.vantage;
    const src = still.getAttribute("data-still-" + view);
    if (src && still.getAttribute("src") !== src) {
      still.src = src;
      frame.toggleAttribute("data-still-loading", !still.complete);
    }
  }
  office.querySelector(".approach").addEventListener("click", () => {
    step("forward");
    title.focus({ preventScroll: true });
  });
  for (const button of arrows)
    button.addEventListener("click", () => step(button.dataset.step));
  document.addEventListener("keydown", (event) => {
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      office.hidden ||
      frame.dataset.destination ||
      frame.hasAttribute("data-art-failed") ||
      document.querySelector("dialog[open]")
    )
      return;
    const back = frame.dataset.vantage !== "office";
    const direction = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: !back && "forward",
      ArrowDown: back && "forward",
      Escape: back && "forward",
    }[event.key];
    if (direction && !event.repeat) {
      event.preventDefault();
      step(direction);
    }
  });
  const fallback = new MutationObserver(() => {
    if (!frame.hasAttribute("data-model")) showStill();
  });
  fallback.observe(frame, {
    attributes: true,
    attributeFilter: ["data-destination", "data-files"],
  });
  if (frame.dataset.destination || frame.hasAttribute("data-files"))
    showStill();
  roomStage.addEventListener("webglcontextlost", showStill, true);
  const visible = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    visible.disconnect();
    import("./office/index.js")
      .then(({ mount }) => mount(roomStage))
      .catch((error) => console.warn("Using illustrated room", error))
      .finally(() => roomStage.setAttribute("data-ready", ""));
  });
  // Direct case links use the painted desk without downloading the 3D office.
  visible.observe(office);
}
