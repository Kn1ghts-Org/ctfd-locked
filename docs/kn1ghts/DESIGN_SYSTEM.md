# KN1GHTS case files

The red envelope in the rain marks the active menu choice. Inside the office, a green banker's lamp lights the dossier. Keep the case name visible above the flag form. Players can go straight to a case without waiting for the office to render.

## Player palette

| Role       | Value   | Use                               |
| ---------- | ------- | --------------------------------- |
| Background | #0B1012 | Room surround and flag input      |
| Panel      | #1B282C | Hover state                       |
| Inset      | #11191C | Challenge and resource panels     |
| Line       | #344144 | Dividers                          |
| Ink        | #FAF4E6 | Text on dark surfaces             |
| Muted      | #B2BFBC | Metadata                          |
| Paper      | #D8C7A2 | File tabs and stationery fallback |
| Paper ink  | #28251F | Case text                         |
| Brass      | #FFBF63 | Focus, points and active links    |
| Seal       | #FF6546 | Menu envelope and flag submission |
| Success    | #86D6B1 | Confirmed solve on dark surfaces  |

Big Shoulders Display sets the KN1GHTS wordmark. Special Elite marks the Director's cue and short typewritten notes. Newsreader carries the Director's dialogue and case titles. Hanken Grotesk is for controls and navigation. Use monospace for times, points, stage references and preformatted evidence. Preserve the native light and dark modes. Pair colour with a label for every state.

## Interaction

- The landing page offers direct access to cases for signed-in players. Registration, login and required rules use the real account and event state. Dialogue advances immediately. Audio and automatic playback require an explicit choice.
- The office loads WebGL when the player enters the room. A direct case link uses the painted desk. Both paths use regular links and buttons with keyboard access. The folder opens in 385 ms and closes in 290 ms. The camera moves while the cover turns on its spine. Hovering or focusing a destination outlines the object in both the WebGL and still views. The motion toggle and system reduced motion preference allow instant navigation.
- The index shows only the files returned for the current team. Use generic redactions for unreleased waves. Keep private evidence out of static assets. The local preview uses fictional cases and public artwork.
- Opening a stage folds the cover into a compact heading. Escape backs out one level at a time. Closing a stage returns keyboard focus to its entry.
- Enter and the submit button use the same form. Keep the flag masked, trim outer whitespace and select incorrect answers for replacement. Preserve edits across tab changes. Never log flags or store them in browser storage.
- If the connection drops, check team progress first. Retry a pending submission only by explicit action. Reuse its command key only for the same answer. Keep status, restrictions and retry actions accessible without relying on animation.

## Verification

Use the UI fixtures in `tests/kn1ghts/ui`. Check keyboard navigation, missing artwork, wrong answers, duplicate clicks, session expiry and the event cutoff. Run the live progression fixture against a disposable local server to verify team scores across both interfaces.
