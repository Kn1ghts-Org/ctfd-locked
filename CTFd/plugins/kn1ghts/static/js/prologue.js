const desktop = matchMedia("(min-width: 768px)");
const landing = document.querySelector('[data-room-view="landing"]');
const find = (name) => landing.querySelector(`[data-${name}]`);
const menu = find("entry-menu");
const replies = find("replies");
const next = find("advance");
const auto = find("auto");
const log = find("logbook");
const line = find("line");
const restore = find("restore");

// This public conversation never writes to the authenticated briefing.
const opening = line.textContent;
const question = "That’s your signature across the seal. How did it get there?";
const answers = {
  deny: "Then we have a problem. The signature on the other side is mine.",
  ask: "A photograph of the two of us. You’re standing exactly where you are now.",
};
const ending = [
  "Now look at the postmark. Tomorrow’s date.",
  "You can take the desk by the window. I’ll leave the envelope with you.",
];
let script = [opening, question];
let position = 0;
let timer;

function setAuto(enabled) {
  clearTimeout(timer);
  auto.setAttribute("aria-pressed", String(enabled));
  if (enabled) timer = setTimeout(advance, 5200);
}

function showLine() {
  const choosing = position === 1;
  const last = position === script.length - 1 && !choosing;
  const playing = auto.getAttribute("aria-pressed") === "true";
  line.textContent = script[position];
  if (matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    line.animate(
      [
        { opacity: 0.6, transform: "translateY(3px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 120, easing: "ease-out" },
    );
  }
  menu.hidden = choosing;
  replies.hidden = !choosing;
  next.hidden = choosing;
  next.querySelector("span").textContent = last ? "Replay" : "Next";
  setAuto(playing && !choosing && !last);
  auto.disabled = choosing || last;
  if (choosing) replies.querySelector("button").focus({ preventScroll: true });
}

function reset() {
  script = [opening, question];
  position = 0;
  setAuto(false);
  showLine();
}

function advance() {
  if (!replies.hidden) return;
  if (position === script.length - 1) return reset();
  position++;
  showLine();
}

for (const reply of replies.querySelectorAll("[data-reply]")) {
  reply.addEventListener("click", () => {
    script.push(reply.textContent, answers[reply.dataset.reply], ...ending);
    position = 3;
    showLine();
    next.focus({ preventScroll: true });
  });
}
find("menu").addEventListener("click", () => {
  reset();
  menu.querySelector("a").focus();
});
find("controls").hidden = false;
next.addEventListener("click", advance);
line.addEventListener("click", advance);
auto.addEventListener("click", () => {
  setAuto(auto.getAttribute("aria-pressed") !== "true");
});
find("log").addEventListener("click", () => {
  setAuto(false);
  log.querySelector("ol").replaceChildren(
    ...script.slice(0, position + 1).map((text, index) => {
      const item = document.createElement("li");
      const name = document.createElement("strong");
      name.textContent = index === 2 ? "You" : "Director";
      item.append(name, text);
      return item;
    }),
  );
  log.showModal();
  log.scrollTop = log.scrollHeight;
});

function showMenu(visible) {
  setAuto(false);
  landing.toggleAttribute("data-art-only", !visible);
  restore.hidden = visible;
  (visible ? find("hide") : restore).focus({ preventScroll: true });
}
find("hide").addEventListener("click", () => showMenu(false));
restore.addEventListener("click", () => showMenu(true));
landing.addEventListener("click", (event) => {
  if (event.target === landing && !restore.hidden) showMenu(true);
});

document.addEventListener("keydown", (event) => {
  if (
    !desktop.matches ||
    landing.hidden ||
    event.defaultPrevented ||
    event.repeat ||
    document.querySelector("dialog[open]")
  )
    return;
  if (event.key === "Escape") {
    if (!restore.hidden) showMenu(true);
    else if (!replies.hidden) find("menu").click();
  }
  if (
    ["Enter", " "].includes(event.key) &&
    restore.hidden &&
    !event.target.closest(
      "button, a, input, textarea, select, [contenteditable]",
    )
  ) {
    event.preventDefault();
    advance();
  }
});
window.addEventListener("hashchange", () => {
  setAuto(false);
  if (log.open) log.close();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) setAuto(false);
});

const rain = document.querySelector("[data-rain]");
const sounds = document.querySelectorAll("[data-ambience]");
function soundState() {
  for (const button of sounds)
    button.setAttribute("aria-pressed", String(!rain.paused));
}
rain.addEventListener("play", soundState);
rain.addEventListener("pause", soundState);
for (const button of sounds) {
  button.hidden = false;
  button.addEventListener("click", async () => {
    if (!rain.paused) return rain.pause();
    try {
      await rain.play();
    } catch {
      for (const toggle of sounds) {
        toggle.title = "Rain ambience unavailable";
        toggle.setAttribute("aria-label", toggle.title);
        toggle.disabled = true;
      }
    }
  });
}

desktop.addEventListener("change", () => {
  if (desktop.matches) return;
  if (log.open) log.close();
  landing.removeAttribute("data-art-only");
  restore.hidden = true;
  rain.pause();
  reset();
});

const fullscreen = find("fullscreen");
if (document.fullscreenEnabled) {
  fullscreen.hidden = false;
  fullscreen.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      fullscreen.hidden = true;
    }
  });
  document.addEventListener("fullscreenchange", () => {
    fullscreen.setAttribute(
      "aria-pressed",
      String(!!document.fullscreenElement),
    );
  });
}
