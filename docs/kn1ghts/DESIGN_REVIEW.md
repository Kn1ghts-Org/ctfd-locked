# KN1GHTS desktop design review

An independent agent walked through the original site in Chrome at 1366 × 768 and 1440 × 900 without seeing the marked screenshots. The route covered the opening, room, desk, phone, Inbox, sealed dossier and demo mission list. The same reviewer returned after the first revision. This is a summary of the two passes and the resulting design decisions.

## First pass

### The first click was hard to find

At 1366 pixels wide, the desk occupied about 410 pixels. Dark floor filled the lower third, the archives nearly disappeared, and the lamp drew the eye away from the dossier. The arrows only revealed their destinations on hover. The reviewer liked the generous click areas and the descriptions that appeared on inspection.

The revised camera brings the desk forward. A visible **Approach desk** cue gives the player a starting point. The archive door and board stay in frame. Arrow keys still work.

### The phone looked like two unrelated interfaces

The reviewer singled out the hinged device and its working screen as memorable. The detached sign-in card sat high on the right above a large empty area. Opening Inbox could show three sign-in prompts. The physical keypad, Scan and Link looked as interactive as the actual screen. A direct link also showed a smaller device.

The hinge and cyan display remain. Six rows with a bright selection replace the tile grid. A waveform and quieter keys help distinguish the instrument panel from the touchscreen. Signed-out visitors get a single sign-in action beside the device, with a message specific to their choice. The keypad, Scan and Link remain decorative.

### The desk told the story best

The lamp, string-bound folder and blue phone formed a clear triangle. The photo and stamp suggested opening the folder without instructions. The bright white bulb and hard cone of light looked artificial. The reviewer also called out the angular quill and flat ink spill.

A green banker's lamp now lights the papers through a brass frame, with a pull chain and a smaller pool of warm light. The quill and spill retain their stylized shapes.

### The dossier worked better when it contained real choices

The reviewer liked the demo index because each paper strip carried a readable name and a distinct number. In the public view, an explanation sat in shadow far from the sign-in action. The sealed dossier now carries a short typed note with actions directly underneath. The file index heading has light lettering over a darker strip.

### The reviewer and the marked screenshots disagreed on the title

The reviewer liked the Director's portrait, diagonal red band and three-row menu. The phrase “Join recruitment” gave them pause. The marked screenshots called for a broader change.

The new opening uses a rain-soaked street and a silhouette carrying a red envelope. The envelope marks the active choice on hover and keyboard focus. **Register** makes the action explicit. The condensed wordmark repeats in the office, and the Director speaks in a short italic line. The portrait returns in the briefing.

### Loading sometimes exposed the scene in pieces

The reviewer saw a brief landing screen on a phone link, rows over the wrong room image and an error in the demo phone. The phone controller had attached to an image that shared its data attribute. The image now uses separate attributes. The stills come from the revised 3D scene, and the dossier has a paper background while its image loads.

## Second pass

The reviewer found the opening clearer, the first room action obvious and the two halves of the phone more cohesive. Three issues remained in that build.

| Observation                                                              | Follow-up                                                                                                             |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Inbox on the handset could leave My Team selected beside it.             | My Team, Directory and Inbox now share one selection and one results panel. Selecting a tab also updates the handset. |
| Switching from My Team to Directory moved the right column up 44 pixels. | The tabs now stay anchored and results grow below. All three tab positions matched in a 1440 × 900 browser check.     |
| The hanging streetlamp washed out the upper-right controls.              | A darker upper edge and closer shadow keep the controls legible over the illustration.                                |

The direct phone link and the desk route placed the touchscreen within one pixel of each other at 1440 × 900 and 2560 × 1400. Room moves take 182 ms, the hinge opens in 210 ms and the dossier opens in 225 ms. The motion switch or system reduced-motion preference makes these immediate. These durations describe the programmed transitions. Frame delivery depends on the browser and graphics hardware.
