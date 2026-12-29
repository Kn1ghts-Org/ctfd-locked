const apps = [
  ["Profile", "me"],
  ["My team", "team"],
  ["Members", "members"],
  ["Leaderboard", "standings"],
  ["Inbox", "announcements"],
  ["Directory", "teams"],
];

function node(tag, text = "", style = "") {
  const n = document.createElement(tag);
  n.textContent = text;
  n.className = style;
  return n;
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
  const hint = login?.parentElement.querySelector("p");
  const defaultHint = hint?.textContent;
  const header = node("div", "", "terminal-bar"),
    body = node("div", "", "terminal-body");
  body.setAttribute("aria-live", "polite");
  screen.replaceChildren(header, body);
  // Team, Directory and Inbox share one selection and one request with the full panel.
  const phone = document.querySelector("#phone[data-phone]");
  const tabs = new Map(
    Array.from(phone?.querySelectorAll("[data-handset]") ?? [], (tab) => [
      tab.dataset.handset,
      tab,
    ]),
  );
  function syncSelection() {
    for (const button of body.querySelectorAll("[data-app]")) {
      const selected =
        tabs.get(button.dataset.app)?.getAttribute("aria-selected") === "true";
      if (selected) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    }
  }
  phone?.addEventListener("phone:selection", () => {
    if (body.classList.contains("apps")) syncSelection();
    else home();
  });
  let pending;
  function home(focus) {
    if (hint) hint.textContent = defaultHint;
    pending?.abort();
    header.replaceChildren();
    body.className = "terminal-body apps";
    body.replaceChildren();
    for (const [name, id] of apps) {
      const tab = tabs.get(id);
      const b = action(name, () => {
        if (tab) tab.dispatchEvent(new Event("phone:open"));
        else open(name, id);
      });
      b.dataset.app = id;
      body.append(b);
      if (id === focus) b.focus({ preventScroll: true });
    }
    syncSelection();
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
    btn.textContent = "←";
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
    if (hint && id !== "standings") {
      const messages = {
        me: "Sign in to see your profile and score.",
        team: "Sign in to open your team file.",
        members: "Sign in to see who’s on your team.",
        announcements: "Sign in to read your messages.",
        teams: "Sign in to browse the team directory.",
      };
      hint.textContent = messages[id];
      body.append(
        node("p", "Private channel", "terminal-name"),
        node("p", "Agency credentials required."),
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
          row(
            (entry.rank ? "#" + entry.rank + "  " : "") + entry.name,
            entry.score + " pts",
          );
        }
        if (!data.items.length) body.append(node("p", "No teams listed."));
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
