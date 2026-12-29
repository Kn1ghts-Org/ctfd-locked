import { stageReference } from "./challenge.js";

const pad = (n) => String(n).padStart(2, "0");

function tag(name, cls, text = "") {
  const el = document.createElement(name);
  el.className = cls;
  el.textContent = text;
  return el;
}

export function fileProgress(count, solved, available) {
  count.textContent = solved + " / " + available;
  count.setAttribute("aria-label", solved + " of " + available + " solved");
}

export function fileTab(link, mission, index) {
  link.dataset.file = pad(index);
  link.append(
    tag("span", "agent-name", "By " + mission.creator),
    tag("strong", "agent-title", mission.title),
  );
  const count = tag("span", "agent-count");
  fileProgress(count, mission.solved, mission.available);
  link.append(count);
}

function challenge(stage, openStage) {
  const done = ["completed", "solved"].includes(stage.state);
  const row = tag("li", "task-line");
  const button = tag("button", "open-task");
  button.type = "button";
  button.dataset.stageRef = stageReference(stage);
  const title = tag(
    "strong",
    "task-title",
    stage.name || "Challenge " + stage.ordinal,
  );
  const label = tag("span", "task-info");
  label.append(title, tag("span", "task-kind", stage.category || "Challenge"));
  const points = tag(
    "span",
    "task-value",
    done
      ? "✓ Solved"
      : Number.isFinite(stage.points)
        ? stage.points + " pts"
        : "Open",
  );
  button.append(tag("span", "task-num", pad(stage.ordinal)), label, points);
  button.addEventListener("click", () => openStage(stage));
  if (done) row.classList.add("is-solved");
  row.append(button);
  return row;
}

function redaction(ordinal) {
  const row = tag("li", "task-line classified");
  row.setAttribute(
    "aria-label",
    "Challenge " + ordinal + " redacted until the next wave",
  );
  row.append(tag("span", "task-num", pad(ordinal)));
  const bars = tag("span", "ink-strips");
  bars.setAttribute("aria-hidden", "true");
  bars.append(tag("i", "blot"), tag("i", "blot"));
  row.append(bars, tag("span", "lock-stamp", "Redacted"));
  return row;
}

// Only released references can open a stage. The next wave consists of
// three blank placeholders, with no hidden titles, scores or links.
export function waveBriefing(data, openStage, stagesByRef) {
  const container = tag("section", "challenge-waves");
  const released = data.stages.filter(
    (stage) =>
      Number.isSafeInteger(stage.ordinal) &&
      stage.ordinal > 0 &&
      stageReference(stage) &&
      [
        "released",
        "available",
        "open",
        "eligible",
        "solved",
        "completed",
      ].includes(stage.state),
  );
  const groups = new Map();
  for (const stage of released) {
    stagesByRef.set(stageReference(stage), stage);
    const number = Math.ceil(stage.ordinal / 3);
    if (!groups.has(number)) groups.set(number, []);
    groups.get(number).push(stage);
  }
  const addGroup = (number, stages) => {
    const group = tag("section", "wave");
    const heading = tag("h3", "wave-label", "Wave " + pad(number));
    const list = tag("ol", "wave-rows");
    if (stages) {
      const count = stages.filter((s) =>
        ["completed", "solved"].includes(s.state),
      ).length;
      heading.append(
        tag("span", "wave-state", count + " / " + stages.length + " solved"),
      );
      for (const stage of stages) list.append(challenge(stage, openStage));
    } else {
      heading.append(tag("span", "wave-state", "Awaiting release"));
      for (let i = 1; i <= 3; i++) list.append(redaction((number - 1) * 3 + i));
    }
    group.append(heading, list);
    container.append(group);
  };
  for (const [n, stages] of groups) addGroup(n, stages);
  if (data.next_wave === true)
    addGroup(Math.max(0, ...groups.keys()) + 1, null);
  return container;
}
