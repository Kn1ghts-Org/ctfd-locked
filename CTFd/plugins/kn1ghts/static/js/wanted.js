import { caseRequest } from "./case-api.js";

export function confirmedDisqualification(item) {
  return (
    item.status === "upheld" &&
    item.disqualified === true &&
    (item.appeal_status === "none" || item.appeal_status === "upheld")
  );
}

// The public feed also includes corrections and other penalties. A page
// with no qualifying rows doesn't imply that the board is empty.
export async function wantedTeams(signal) {
  const teams = new Set();
  let cursor;
  do {
    const query = new URLSearchParams({ limit: "50" });
    if (cursor) query.set("cursor", cursor);
    const data = await caseRequest("wanted?" + query, { signal });
    for (const item of data.items) {
      if (confirmedDisqualification(item)) teams.add(item.team);
    }
    cursor = data.next_cursor;
  } while (cursor);
  return [...teams];
}
