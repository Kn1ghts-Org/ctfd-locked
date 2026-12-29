const $ = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const clamp = (x) => Math.max(0, Math.min(1, x));
const tabs = all("nav [aria-controls]");
let page = 0;
function activate(index) {
  page = (index + tabs.length) % tabs.length;
  tabs.forEach((tab, i) => {
    tab.setAttribute("aria-pressed", i === page);
    document.getElementById(tab.getAttribute("aria-controls")).hidden =
      i !== page;
  });
  history.replaceState(
    null,
    "",
    "#" + tabs[page].getAttribute("aria-controls"),
  );
}
tabs.forEach((tab, i) => (tab.onclick = () => activate(i)));
all(".step button").forEach(
  (btn, i) => (btn.onclick = () => activate(page + (i ? 1 : -1))),
);
activate(
  Math.max(
    0,
    tabs.findIndex(
      (t) => t.getAttribute("aria-controls") === location.hash.slice(1),
    ),
  ),
);

const clues = [
  [
    0.252,
    0.52,
    "The courier",
    "He left with two envelopes.<br>He came back with one.",
  ],
  [0.487, 0.388, "The tram", "The last one crossed the river<br>an hour ago."],
  [0.648, 0.725, "The cab", "The meter is running.<br>Where is the driver?"],
  [
    0.833,
    0.21,
    "The bridge",
    "Look at the lights.<br>Three short, three long.",
  ],
];
let active = -1;
function inspect(x, y, forced) {
  const lens = $("#lens");
  lens.style.left = x * 100 + "%";
  lens.style.top = y * 100 + "%";
  const offset = (f) => ((f * 149 - 17) / 115) * 100 + "%";
  lens.style.backgroundPosition =
    offset(x) + " " + ((y * 149 - 25.5) / 98) * 100 + "%";
  const distance = ([u, v]) => Math.hypot(x - u, (y - v) / 1.5);
  const current =
    forced ??
    clues.indexOf(clues.reduce((a, b) => (distance(a) < distance(b) ? a : b)));
  if (current !== active) {
    active = current;
    $("#finding b").textContent = clues[active][2];
    $("#finding p").innerHTML = clues[active][3];
  }
}
function locate(event) {
  const el = event.currentTarget;
  const box = el.getBoundingClientRect();
  const angle = (6 * Math.PI) / 180;
  const dx = event.clientX - box.left - box.width / 2,
    dy = event.clientY - box.top - box.height / 2;
  inspect(
    0.11 +
      0.78 *
        clamp(
          0.5 +
            (dx * Math.cos(angle) - dy * Math.sin(angle)) /
              (el.clientWidth * 0.78),
        ),
    0.17 +
      0.66 *
        clamp(
          0.5 +
            (dy * Math.cos(angle) + dx * Math.sin(angle)) /
              (el.clientHeight * 0.66),
        ),
  );
}
$("#negative").onpointermove = locate;
$("#negative").onpointerdown = locate;
$("#negative").onkeydown = (e) => {
  if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
  e.preventDefault();
  const i =
    (active + (e.key === "ArrowRight" ? 1 : -1) + clues.length) % clues.length;
  inspect(clues[i][0], clues[i][1], i);
};
inspect(0.252, 0.52);
const stories = [
  [
    "Cab returns without driver",
    "A yellow cab on its usual route through the city.",
    "At dawn the cab was found outside a shuttered shop. Its engine was warm. The meter showed a single fare from Howrah Station, and the thin strip of paper in the glove box bore tomorrow’s date.",
  ],
  [
    "Inspector goes missing",
    "The inspector’s office, photographed early this morning.",
    "When the night clerk opened the office, he found a pot of tea still steaming under the window. The inspector’s coat hung by the door. Every clock in the building had stopped at the same minute.",
  ],
  [
    "A portrait changes hands",
    "The buyer on her way out of the auction house.",
    "The woman in the front row paid in cash and asked the porter to take the picture out of its frame. Then she took the empty frame and left the painting on the steps of the auction house.",
  ],
];
const buttons = all(".stories button");
buttons.forEach(
  (button, i) =>
    (button.onclick = () => {
      buttons.forEach((b) => b.setAttribute("aria-pressed", b === button));
      $("#picture").dataset.image = i;
      [
        $("#headline").textContent,
        $("figcaption").textContent,
        $("#lead").textContent,
      ] = stories[i];
    }),
);
buttons[0].click();
const slider = $("#tuning"),
  dial = $(".dial");
const waves = [
  [690, "Station clock is seven minutes slow."],
  [920, "Leave the envelope on the last tram."],
  [1110, "Meet under the bridge at first light."],
];
for (let i = 0; i <= 6; i++) {
  const n = document.createElement("span");
  n.textContent = 600 + i * 100;
  n.style.left = 3.5 + i * 15.5 + "%";
  $(".ruler").prepend(n);
}
function tune() {
  const f = Number(slider.value);
  $(".dial div").style.transform = "rotate(" + (f - 900) * 0.48 + "deg)";
  $("#freq").textContent = f + " kHz";
  const [station, message] = waves.reduce((a, b) =>
    Math.abs(f - a[0]) < Math.abs(f - b[0]) ? a : b,
  );
  const power = Math.max(0, 1 - Math.abs(station - f) / 65);
  $("#transmission").textContent =
    power > 0.82 ? message : power > 0.22 ? "Weak signal" : "";
  const c = $("#scope").getContext("2d");
  c.clearRect(0, 0, 1300, 420);
  c.strokeStyle = "#4c866255";
  for (let i = 0; i < 1300; i += 65) c.strokeRect(i, 0, 65, 420);
  for (let i = 18; i < 420; i += 65) c.strokeRect(0, i, 1300, 65);
  c.beginPath();
  for (let x = 0; x <= 1300; x++) {
    const amp = 16 + 90 * Math.abs(Math.sin(0.014 * x) * Math.sin(0.008 * x));
    c.lineTo(
      x,
      215 +
        power * amp * Math.sin((x + f) * 0.15) +
        (1 - power) * 86 * Math.sin(813 * x + 107 * f) * Math.cos(1.91 * x),
    );
  }
  c.save();
  c.lineWidth = 3;
  c.strokeStyle = "#96ffab";
  c.shadowColor = "#6ff687";
  c.shadowBlur = 10;
  c.stroke();
  c.restore();
}
slider.oninput = tune;
function rotate(e) {
  const box = dial.getBoundingClientRect();
  const angle = Math.atan2(
    e.clientX - box.x - box.width / 2,
    box.y + box.height / 2 - e.clientY,
  );
  slider.value = 900 + (angle * 375) / Math.PI;
  tune();
}
dial.onpointerdown = (e) => {
  dial.setPointerCapture(e.pointerId);
  rotate(e);
};
dial.onpointermove = (e) => {
  if (dial.hasPointerCapture(e.pointerId)) rotate(e);
};
tune();
