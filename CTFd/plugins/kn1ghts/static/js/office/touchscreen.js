import { helmet } from "./helmet.js";

const apps = [
  [
    "Profile",
    "me",
    "M16 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 22v-2a8 5 0 0 1 16 0v2",
  ],
  ["My team", "team", "M12 2 21 5v6q0 6-9 11-9-5-9-11V5ZM8 11l3 3 5-6"],
  [
    "Members",
    "members",
    "M13 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20v-2q7-8 14 0v2M16 5q6 3 0 7m2 3q4 1 4 5",
  ],
  ["Leaderboard", "standings", "M2 21h20M3 20v-9h6v9m0 0V4h6v16m0 0v-6h6v6"],
  ["Inbox", "announcements", "M2 5h20v14H2ZM2 6l10 8L22 6"],
  [
    "Directory",
    "teams",
    "M4 3h15v18H4ZM2 7h4m-4 5h4m-4 5h4M10 8h5m-5 4h5m-5 4h3",
  ],
];

function node(tag, text = "", style = "") {
  const n = document.createElement(tag);
  n.textContent = text;
  n.className = style;
  return n;
}
function icon(path, crest = false) {
  const ns = "http://www.w3.org/2000/svg",
    svg = document.createElementNS(ns, "svg"),
    p = document.createElementNS(ns, "path");
  svg.setAttribute("viewBox", crest ? "0 0 100 100" : "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  p.setAttribute("d", path);
  p.setAttribute("fill", crest ? "currentColor" : "none");
  if (!crest) {
    p.setAttribute("stroke", "currentColor");
    p.setAttribute("stroke-width", "1.65");
    p.setAttribute("stroke-linejoin", "round");
    p.setAttribute("stroke-linecap", "round");
  }
  svg.append(p);
  return svg;
}
function action(text, fn, style = "") {
  const b = node("button", text, style);
  b.type = "button";
  b.addEventListener("click", fn);
  return b;
}

async function load(path, signal) {
  if (!path.startsWith("users/")) {
    const { caseRequest } = await import("../case-api.js");
    return caseRequest(path, { signal });
  }
  const r = await fetch("/api/v1/" + path, {
    cache: "no-store",
    signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
    redirect: "error",
    headers: { Accept: "application/json" },
  });
  const json = await r.json();
  if (!r.ok || !json.success || !json.data)
    throw new Error("Profile unavailable");
  return json.data;
}

export function mountTouchscreen(frame, request = load) {
  const screen = frame.querySelector(".touchscreen");
  const login = document.querySelector("#phone a.action.primary");
  const header = node("div", "", "terminal-bar"),
    body = node("div", "", "terminal-body");
  body.setAttribute("aria-live", "polite");
  screen.replaceChildren(header, body);
  let pending;
  function home(focus) {
    pending?.abort();
    header.replaceChildren(
      icon(helmet, true),
      node("strong", "KN1GHTS"),
      node("span", "▂▄▆", "signal"),
    );
    body.className = "terminal-body apps";
    body.replaceChildren();
    for (const [name, id, path] of apps) {
      const b = action(name, () => open(name, id));
      b.dataset.app = id;
      b.prepend(icon(path));
      body.append(b);
      if (id === focus) b.focus({ preventScroll: true });
    }
  }
  function row(key, value) {
    if (value == null || value === "") return;
    const el = node("div", "", "terminal-row");
    el.append(node("span", key), node("strong", String(value)));
    body.append(el);
  }
  function profile(data) {
    body.append(node("strong", data.name, "terminal-name"));
    row("Points", data.score);
    row("Place", data.place);
    row("Country", data.country);
    row("Affiliation", data.affiliation);
  }
  function panel(label, back) {
    const btn = action("", back);
    btn.setAttribute("aria-label", "Back");
    btn.append(icon("M20 12H4m7-7-7 7 7 7"));
    header.replaceChildren(btn, node("strong", label));
    body.className = "terminal-body";
    body.replaceChildren();
    body.scrollTop = 0;
    btn.focus({ preventScroll: true });
  }
  async function open(label, id, item = null, cursor = null) {
    pending?.abort();
    pending = new AbortController();
    const { signal } = pending;
    const back = () => open(label, id);
    panel(
      item ? item.name || "Message" : label,
      item || cursor ? back : () => home(id),
    );
    if (login && id !== "standings") {
      const link = node("a", "Sign in", "terminal-entry");
      link.href = login.href;
      body.append(node("p", "Sign in to access your agency account."), link);
      return;
    }
    if (id === "announcements" && item) {
      body.append(
        node("strong", item.title, "terminal-name"),
        node("p", item.body),
      );
      return;
    }
    let path = id === "me" ? "users/me" : id === "members" ? "team" : id;
    if (item) {
      // Only offer the public profiles explicitly linked in the roster.
      const match = /^\/users\/(\d+)$/.exec(item.link || "");
      if (!match) {
        row("Name", item.name);
        row("Slot", item.slot);
        body.append(node("p", "Profile not shared."));
        return;
      }
      path = "users/" + match[1];
    }
    if (cursor) path += "?cursor=" + encodeURIComponent(cursor);
    body.append(node("p", "Connecting…"));
    try {
      const data = await request(path, signal);
      if (signal.aborted) return;
      body.replaceChildren();
      if (path.startsWith("users/")) {
        profile(data);
        if (item) row("Slot", item.slot);
      } else if (path === "team") {
        body.append(node("strong", data.name, "terminal-name"));
        if (id === "team") row("Members", data.members.length);
        for (const member of data.members) {
          const b = action(
            member.name,
            () => open(label, id, member),
            "terminal-entry",
          );
          b.prepend(node("span", String(member.slot).padStart(2, "0")));
          body.append(b);
        }
      } else {
        if (data.state) body.append(node("small", data.state.toUpperCase()));
        for (const entry of data.items) {
          if (id === "announcements")
            body.append(
              action(
                entry.title,
                () => open(label, id, entry),
                "terminal-entry",
              ),
            );
          else
            row(
              (entry.rank ? "#" + entry.rank + "  " : "") + entry.name,
              entry.score + " pts",
            );
        }
        if (!data.items.length)
          body.append(
            node(
              "p",
              id === "announcements" ? "No messages." : "No teams listed.",
            ),
          );
        if (data.next_cursor != null)
          body.append(
            action(
              "Next page",
              () => open(label, id, null, data.next_cursor),
              "terminal-entry",
            ),
          );
      }
    } catch (error) {
      if (signal.aborted) return;
      body.replaceChildren(
        node("p", error.detail || "This view is unavailable."),
        action("Retry", () => open(label, id, item, cursor), "terminal-entry"),
      );
    }
  }
  // Match the rendered phone still when WebGL isn't available.
  const still = frame.querySelector(".room-still");
  function alignStill() {
    if (frame.hasAttribute("data-model") || screen.hidden) return;
    const bounds = still.getBoundingClientRect(),
      scene = frame.getBoundingClientRect();
    const scale = bounds.width / 1440;
    Object.assign(screen.style, {
      left: bounds.left - scene.left + 377 * scale + "px",
      top: bounds.top - scene.top + 293 * scale + "px",
      width: 298 * scale + "px",
      height: 426 * scale + "px",
      transform: "skewX(-.37deg)",
    });
  }
  const resize = new ResizeObserver(alignStill);
  resize.observe(still);
  resize.observe(frame);
  function update() {
    const visible = frame.dataset.destination === "phone";
    screen.hidden = !visible;
    if (visible) alignStill();
    if (!visible || !body.childElementCount) home();
  }
  new MutationObserver(update).observe(frame, {
    attributes: true,
    attributeFilter: ["data-destination", "data-model"],
  });
  update();
}
