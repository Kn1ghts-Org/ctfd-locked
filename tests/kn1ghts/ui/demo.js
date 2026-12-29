// Local preview fixtures only. All creators, submissions and records are synthetic.
(() => {
  const data = [
    [
      "dead-letter",
      "Dead Letter",
      "Rook",
      "Postal annex • 04:12",
      "A letter arrived this morning in the handwriting of a courier we buried in March. The envelope carries a postmark from the night office on Vale Street. That branch closed nine years ago.",
      "Follow the letter back to its sender. Identify the drop point before the last collection.",
      [
        [
          "Return to Sender",
          "Forensics",
          "Only V _ _ E is legible on the envelope. The sorting mark is 17. Which street did it come from? Submit the street name alone.\n\n14   VINE STREET\n17   VALE STREET\n71   VANE STREET",
          "VALE",
        ],
        [
          "Carbon Copy",
          "Steganography",
          "A note in the lining says to read the first letter of every line.\n\nPorters wait outside.\nInspect the brass plate.\nNever ring twice.",
          "PIN",
        ],
        [
          "Last Collection",
          "Logic",
          "The letter entered the box at 19:43. Collections are at 18:30, 19:35 and 20:15. Which collection took the letter? Give four digits in 24-hour time.",
          "2015",
        ],
        [
          "Misprint",
          "Forensics",
          "Compare the two machine impressions. Which digit changed on the second copy? Submit the new digit.\n\n0117082\n0119082",
          "9",
        ],
        [
          "Sorting Office",
          "Data recovery",
          "The sorter numbered three scraps. Put them in order and join their text.\n\n03  ER\n01  CA\n02  RT",
          "CARTER",
        ],
        [
          "Box Number",
          "Logic",
          "Carter used the only even box above 20 on this wall.\n\n12   17   21   34   45",
          "34",
        ],
      ],
    ],
    [
      "night-train",
      "Night Train",
      "Finch",
      "Station approach • 23:10",
      "At 23:10 a porter watched a passenger in a grey coat board the sleeper. At the next stop the seat was empty, the window was locked and a second ticket lay under the table.",
      "Reconstruct the passenger’s route and recover the name on the second booking.",
      [
        [
          "Platform Six",
          "Forensics",
          "Read the departure board. Which destination matches the sleeper boarding at 23:10?\n\n22:50   HARROW\n23:10   LYON\n23:40   EXETER",
          "LYON",
        ],
        [
          "Lost Minute",
          "Time analysis",
          "The platform clock was eleven minutes fast. It read 23:24 when the porter found the ticket. Give the real time in four digits.",
          "2313",
        ],
        [
          "Ticket Stub",
          "Data recovery",
          "Put the fragments in carriage order.\n\nC   17\nA   Q\nB   F",
          "QF17",
        ],
        [
          "Left Luggage",
          "Logic",
          "Lockers 14, 21 and 32 are open. The bag was in the only odd-numbered locker. Which one?",
          "21",
        ],
        [
          "Night Porter",
          "Steganography",
          "Read down the initial letters of the passenger list.\n\nMarsh\nIrwin\nLane\nEllis\nShaw",
          "MILES",
        ],
        [
          "End of Line",
          "Forensics",
          "Three reservations were recorded at Lyon. Give the surname linked to the second ticket QF17.\n\nQF71 / COLE\nQF17 / MILES\nQ17F / LEE",
          "MILES",
        ],
      ],
    ],
    [
      "wiretap",
      "Wiretap",
      "Echo",
      "Relay station • 00:09",
      "Every night a disconnected telephone rings on the fourth floor. Our listener recorded nine seconds of room tone, then a voice reading tomorrow’s weather word for word.",
      "Trace the call to its relay and identify the operator before the midnight broadcast.",
      [
        [
          "Room Tone",
          "Signal analysis",
          "The recorder logged five frequencies in hertz. Which one appears three times?\n\n440   820   440   220   440",
          "440",
        ],
        [
          "Dead Air",
          "Forensics",
          "One switch logged a call while its indicator was off. Give the switch letter.\n\nA  ON   3 calls\nB  OFF  1 call\nC  OFF  0 calls",
          "B",
        ],
        [
          "Nine Seconds",
          "Data recovery",
          "Place the three audio cuts in timestamp order and join the syllables.\n\n00:06  AY\n00:00  RE\n00:03  L",
          "RELAY",
        ],
        [
          "Cross Talk",
          "Steganography",
          "The operator stresses one word in each line. Read the uppercase words together.\n\nrequest SKY forecast\ncheck LINE now",
          "SKYLINE",
        ],
        [
          "Second Line",
          "Logic",
          "The relay is on an even floor below five. Floor two houses only the generator. Which floor carries the relay?",
          "4",
        ],
        [
          "Sign Off",
          "Forensics",
          "A single name occurs in both shifts. Submit that name.\n\nEvening   Moss, Reid, Hall\nNight   Page, West, Reid",
          "REID",
        ],
      ],
    ],
    [
      "glass-house",
      "Glass House",
      "Iris",
      "North entrance • 02:30",
      "The ambassador’s study was photographed from inside a locked house. A rain streak on the print runs upwards. In the window, a second photographer is looking back.",
      "Check the contact sheet for a false frame and locate the camera that took it.",
      [
        [
          "Contact Sheet",
          "Forensics",
          "The negatives run 18, 19, 20, 22, 23. Which frame is missing?",
          "21",
        ],
        [
          "Reflection",
          "Observation",
          "A reflection shows the building sign as HT RON. Reverse the letters and remove the space.",
          "NORTH",
        ],
        [
          "Long Exposure",
          "Time analysis",
          "The shutter opened at 02:29:48 and closed at 02:30:06. Give the duration in seconds.",
          "18",
        ],
        [
          "Lens Mark",
          "Forensics",
          "Find the lens serial shared by the two disputed images.\n\nA   C19 / L42\nB   C63 / L42",
          "L42",
        ],
        [
          "Darkroom",
          "Data recovery",
          "Join the negatives in order of exposure.\n\n2  TIC\n1  AT",
          "ATTIC",
        ],
        [
          "Blind Spot",
          "Logic",
          "Camera A faces east, B faces north and C faces west. Which camera looks directly at sunrise?",
          "A",
        ],
      ],
    ],
    [
      "undertow",
      "Undertow",
      "Marlin",
      "River crossing • 05:40",
      "A shipping manifest washed up beside the old ferry pier. The listed vessel never left port, yet every crate has a delivery stamp from the opposite bank.",
      "Match the cargo seals to the dock ledger and find the crossing the crew used.",
      [
        [
          "Low Water",
          "Forensics",
          "The pier log lists water levels in metres. What time was the level lowest? Use four digits.\n\n04:00  2.8\n05:40  1.2\n06:15  1.9",
          "0540",
        ],
        [
          "Broken Seal",
          "Observation",
          "Which crate has a different arrival seal? Give its letter.\n\nA  330 / 330\nB  303 / 330\nC  033 / 033",
          "B",
        ],
        [
          "Manifest",
          "Logic",
          "The hold weighed 520 kg loaded and 340 kg empty. Enter the weight of cargo in kilograms as a number.",
          "180",
        ],
        [
          "Buoy Signal",
          "Steganography",
          "Read the first letter on each buoy in river order.\n\nDelta\nOcean\nCape\nKeel",
          "DOCK",
        ],
        [
          "Ferry Log",
          "Time analysis",
          "The ferry takes 17 minutes to cross. It arrived at 06:07. Give its departure time in four digits.",
          "0550",
        ],
        [
          "Opposite Bank",
          "Forensics",
          "Find the only pier that appears in both ledgers.\n\nRiver patrol   Ash, Bell, Reed\nDockmaster   Gate, Reed, Stone",
          "REED",
        ],
      ],
    ],
    [
      "cold-print",
      "Cold Print",
      "Sable",
      "Records office • 01:16",
      "The evidence clerk found a fresh fingerprint inside a sealed archive. It belongs to an agent whose personnel file consists of six blank pages and a single staple.",
      "Rebuild the agent’s record from the index cards. Find who checked out the missing pages.",
      [
        [
          "Paper Trail",
          "Data recovery",
          "Read the initials on these index tabs in order.\n\nReed\nOak\nSnow\nElm",
          "ROSE",
        ],
        [
          "Duplicate",
          "Forensics",
          "One evidence number occurs twice. Give that number.\n\n018   104   171   104   115",
          "104",
        ],
        [
          "After Hours",
          "Time analysis",
          "The archive closes at 21:00. Which officer signed in after closing?\n\n19:48 ASH\n21:16 BELL\n20:58 COLE",
          "BELL",
        ],
        [
          "Carbon Dust",
          "Observation",
          "Only one card carries the same fingerprint on both sides. Give its letter.\n\nK  31 / 13\nL  24 / 42\nM  52 / 52",
          "M",
        ],
        [
          "Loose Leaves",
          "Logic",
          "Pages 1 through 6 weigh 5 grams each. The envelope contains 20 grams of paper. How many pages are missing?",
          "2",
        ],
        [
          "Checkout Slip",
          "Forensics",
          "The record number is 104. Read the last name on its checkout line.\n\n014  WEST\n104  MARSH\n140  STONE",
          "MARSH",
        ],
      ],
    ],
  ];
  let wave = 1;
  const completed = new Set();
  const docs = document.getElementById("missions");
  const release = document.createElement("button");
  release.type = "button";
  release.className = "action wave-toggle";
  release.textContent = "Preview wave 2";
  docs.querySelector("[data-refresh-cases]").replaceWith(release);
  release.dataset.refreshCases = "";
  const sync = () => {
    const slug = location.hash.split("/")[1];
    const pos = data.findIndex((file) => file[0] === slug);
    if (pos >= 0) docs.dataset.operation = String(pos + 1);
    else delete docs.dataset.operation;
  };
  sync();
  window.addEventListener("hashchange", sync);
  release.addEventListener("click", () => {
    wave = 3 - wave;
    release.textContent = wave === 1 ? "Preview wave 2" : "Reset to wave 1";
    const route = location.hash.split("/stage/")[0];
    if (route !== location.hash) location.hash = route;
  });
  function mission(file, details = false) {
    const [slug, title, creator, , story, order, stages] = file;
    const live = stages.slice(0, wave * 3).map(([name, category], i) => {
      const ref = slug + "-" + (i + 1);
      return {
        name,
        category,
        ordinal: i + 1,
        state: completed.has(ref) ? "solved" : "available",
        challenge_ref: ref,
        points: [100, 150, 200, 250, 300, 350][i],
      };
    });
    const item = {
      slug,
      title,
      creator,
      state: "released",
      available: live.length,
      solved: live.filter((s) => s.state === "solved").length,
    };
    if (!details) return item;
    return {
      ...item,
      sections: [
        { heading: "Situation", body: story, asset_ids: [] },
        { heading: "Your orders", body: order, asset_ids: [] },
      ],
      stages: live,
      next_wave: true,
    };
  }
  const users = [
    { name: "Rook", score: 930, country: "IN", affiliation: "Blackbird" },
    { name: "Cipher", score: 775, country: "SG", affiliation: "Blackbird" },
    { name: "Sable", score: 625, country: "IN", affiliation: "Blackbird" },
  ];
  const ranking = [
    "Night Watch",
    "Blackbird",
    "Red Signal",
    "Paper Trail",
    "Wiretap",
  ].map((name, i) => ({
    name,
    rank: i + 1,
    score: [2540, 2330, 2200, 1790, 1510][i],
  }));
  const records = {
    "users/me": users[0],
    team: {
      name: "Blackbird",
      members: users.map((u, i) => ({
        name: u.name,
        slot: i + 1,
        link: "/users/" + (i + 1),
      })),
    },
    teams: {
      items: ranking.filter((u) => u.name !== "Blackbird"),
      next_cursor: null,
    },
    standings: { state: "live", items: ranking, next_cursor: null },
    announcements: { items: [], unread_count: 0, next_cursor: null },
    wanted: {
      items: Array.from({ length: 5 }, (_, i) => ({
        id: i + 1,
        team: [
          "Last Tram",
          "East Gate",
          "Carbon Copy",
          "The Lookouts",
          "Station Nine",
        ][i],
        status: i === 1 ? "overturned" : "upheld",
        disqualified: i === 0 || i === 4,
        appeal_status: [
          "none",
          "overturned",
          "under_appeal",
          "upheld",
          "upheld",
        ][i],
        summary: [
          "A second account submitted flags for another team.",
          "A duplicate submission was a scoring error.",
          "A point deduction is under review.",
          "Points for the disputed solve were removed.",
          "The review confirmed that solutions had been shared.",
        ][i],
      })),
      next_cursor: null,
    },
  };
  users.forEach((u, i) => (records["users/" + (i + 1)] = u));
  const normal = window.fetch.bind(window);
  window.fetch = async (input, options) => {
    if (!String(input).startsWith("/api/")) return normal(input, options);
    const key = String(input)
      .split("?")[0]
      .replace(/^\/api\/v1\/(kn1ghts\/)?/, "");
    if (key === "bootstrap") return normal(input, options);
    const [type, ref, action] = key.split("/");
    let value = records[key];
    if (type === "missions") {
      const file = data.find((f) => f[0] === ref);
      value = ref
        ? file
          ? mission(file, true)
          : null
        : { items: data.map((f) => mission(f)) };
    }
    if (type === "stages") {
      for (const file of data) {
        const stage = mission(file, true).stages.find(
          (s) => s.challenge_ref === ref,
        );
        if (!stage) continue;
        const [name, , note, answer] = file[6][stage.ordinal - 1];
        if (action === "attempt") {
          const submission = JSON.parse(options.body)
            .submission.trim()
            .toUpperCase();
          const ok = submission === "KN1GHTS{" + answer + "}";
          if (ok) completed.add(ref);
          value = { status: ok ? "correct" : "incorrect" };
        } else
          value = {
            name,
            points: stage.points,
            description:
              note +
              "\n\nFlag format  KN1GHTS{ANSWER}  ·  Use capitals and omit spaces.",
          };
        break;
      }
    }
    return value
      ? Response.json({ success: true, data: value })
      : Response.json(
          { success: false, error: { code: "unavailable" } },
          { status: 404 },
        );
  };

  docs.querySelector("[data-stage-close]").textContent = "Back to briefing";
})();
