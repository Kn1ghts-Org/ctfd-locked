const views = new Map(
  Array.from(document.querySelectorAll("[data-room-view]"), (view) => [
    view.dataset.roomView,
    view,
  ]),
);
const nav = document.querySelectorAll("[data-room-nav] [data-nav]");
const masthead = document.querySelector("[data-room-nav]");
const shell = document.querySelector("[data-room-shell]");
const scene = document.querySelector("[data-scene]");
const camera = matchMedia(
  "(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
);
const sourceLinks = new Map();
let opening;
let dossierModule;
let phoneModule;
let standingsModule;
let boardModule;
let current;

function preparePhone() {
  const phone = views.get("phone");
  if (!phone?.hasAttribute("data-phone") || phoneModule) return;
  phoneModule = import("./notifications.js").catch(() => {
    const status = phone.querySelector("[data-phone-status]");
    status.textContent = "The spy phone could not load. Refresh to try again.";
  });
}

function prepareDossier(view) {
  const status = view.querySelector("[data-case-status]");
  if (!status || dossierModule) return;
  status.textContent = "Loading case files…";
  dossierModule = import("./missions.js").catch(() => {
    status.textContent =
      "Case files could not be loaded. Refresh to try again.";
    view
      .querySelector("[data-refresh-cases]")
      .addEventListener("click", () => location.reload(), { once: true });
  });
}

function showRoute({ focus = false } = {}) {
  const hash = location.hash.slice(1);
  if (hash === "main") return;
  const route = hash.startsWith("missions/")
    ? "missions"
    : hash === "phone/inbox"
      ? "phone"
      : hash;
  const next = views.has(route) ? route : "landing";
  const inRoom = next !== "landing";
  masthead.hidden = !inRoom;
  shell.hidden = !inRoom;
  const restore =
    next === "room" && current !== "landing" ? sourceLinks.get(current) : null;
  // Navigate immediately. Only the decorative stage stays behind for the
  // camera move, so loading the destination never waits on an animation.
  if (
    (next === "phone" && !scene.hasAttribute("data-art-failed")) ||
    (current === "room" && opening === next && camera.matches)
  ) {
    scene.dataset.destination = next;
  } else if (next !== current) {
    delete scene.dataset.destination;
  }
  scene.toggleAttribute(
    "data-files",
    hash === "missions" && !scene.hasAttribute("data-art-failed"),
  );
  opening = undefined;
  for (const [key, view] of views) view.hidden = next !== key;
  if (next !== "room") inspect(null);
  if (inRoom) preparePhone();
  if (next === "missions") prepareDossier(views.get(next));
  if (next === "board" && next !== current) {
    const board = views.get(next);
    boardModule ??= import("./board.js")
      .then(({ mountBoard }) => mountBoard(board))
      .catch(() => {
        board.querySelector("[data-wanted-posters]").textContent =
          "The board could not load. Refresh the page to try again.";
      });
    boardModule.then((list) => list?.load());
  }
  if (next === "standings" && !standingsModule) {
    const result = views.get(next).querySelector("[data-standings-table]");
    standingsModule = import("./standings.js")
      .then(({ mountStandings }) => mountStandings(result).load())
      .catch(() => {
        result.textContent =
          "Standings could not load. Refresh the page to try again.";
      });
  }
  for (const link of nav) {
    if (link.dataset.nav === next) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (next !== current && (focus || inRoom)) {
    const target = restore?.getClientRects().length
      ? restore
      : views.get(next).querySelector("h1");
    if (next === "board" || next === "standings") {
      target.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    } else target.focus();
  }
  current = next;
}

document.addEventListener("click", (event) => {
  if (
    event.defaultPrevented ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.shiftKey ||
    event.button !== 0
  )
    return;
  const link = event.target.closest("a");
  if (!link || !link.matches(".hotspot, [data-nav]")) return;
  const destination = link.hash.slice(1);
  if (
    current === "room" &&
    event.pointerType === "mouse" &&
    ["missions", "phone", "board", "standings"].includes(destination) &&
    !scene.hasAttribute("data-art-failed")
  ) {
    opening = destination;
  }
  if (destination !== "room") sourceLinks.set(destination, link);
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    !event.defaultPrevented &&
    !document.querySelector("dialog[open]") &&
    current &&
    !["landing", "room"].includes(current)
  ) {
    const phone = views.get("phone");
    if (current === "phone" && phone.hasAttribute("data-native")) {
      location.assign(phone.dataset.nativeUrl);
    } else if (current === "missions" && location.hash.includes("/stage/")) {
      location.hash = location.hash.split("/stage/")[0];
    } else if (
      current === "missions" &&
      location.hash.startsWith("#missions/")
    ) {
      location.hash = "missions";
    } else location.hash = "room";
  }
});

window.addEventListener("hashchange", () => showRoute({ focus: true }));
// If the pointer is parked over a prop, Tab must still inspect the focused one.
let inspected;
scene.addEventListener("viewchange", () => inspect(null));
function inspect(link) {
  if (inspected === link) return;
  inspected?.removeAttribute("data-inspected");
  inspected = link;
  inspected?.setAttribute("data-inspected", "");
}
for (const link of scene.querySelectorAll(".hotspot")) {
  link.addEventListener("focus", () => {
    if (link.matches(":focus-visible, :hover")) inspect(link);
  });
  link.addEventListener("blur", () =>
    inspect(scene.querySelector(".hotspot:hover")),
  );
  link.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch") inspect(link);
  });
  link.addEventListener("pointerleave", () =>
    inspect(scene.querySelector(".hotspot:focus-visible")),
  );
}

function handleArtFailure() {
  scene.setAttribute("data-art-failed", "");
  scene.removeAttribute("data-files");
  for (const link of scene.querySelectorAll(".hotspot"))
    link.hidden = link.matches(".approach");
}
for (const art of scene.querySelectorAll("img")) {
  art.addEventListener("error", handleArtFailure);
  if (art.complete && !art.naturalWidth) handleArtFailure();
}
showRoute();
