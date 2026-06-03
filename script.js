const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("in");
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((el, index) => {
  el.style.transitionDelay = `${Math.min(index * 70, 420)}ms`;
  observer.observe(el);
});

const eventData = [
  { date: "2026-06-13", title: "1-1 Classes", detail: "Every Saturday, 11:00 AM-5:00 PM private sessions.", location: "New York, NY" },
  { date: "2026-06-20", title: "1-1 Classes", detail: "Every Saturday, 11:00 AM-5:00 PM private sessions.", location: "New York, NY" },
  { date: "2026-06-27", title: "1-1 Classes", detail: "Every Saturday, 11:00 AM-5:00 PM private sessions.", location: "New York, NY" }
];

function formatEventDate(isoDate) {
  const parsed = new Date(`${isoDate}T12:00:00`);
  return {
    day: parsed.toLocaleDateString("en-US", { weekday: "short" }),
    fullDate: parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  };
}

const eventsScroll = document.getElementById("events-scroll");
if (eventsScroll) {
  eventsScroll.innerHTML = eventData
    .map((event) => {
      const { day, fullDate } = formatEventDate(event.date);
      return `<article class="event-card"><p class="event-day">${day}</p><p class="event-date-full">${fullDate}</p><h3>${event.title}</h3><p>${event.detail}</p><p class="tiny">Location: ${event.location || "TBA"}</p></article>`;
    })
    .join("");
}

const STORAGE_KEYS = {
  users: "kobra_tt_users_v1",
  matches: "kobra_tt_matches_v1"
};

const defaultUsers = [
  { name: "Kai Zhang", birthday: "1997-06-22", location: "New York, United States", rating: 1600, technicalSkills: 2600, communityContribution: 200, wins: 0, losses: 0 },
  { name: "Lu Cao", birthday: "2000-04-20", location: "New York, United States", rating: 1600, technicalSkills: 1600, communityContribution: 100, wins: 0, losses: 0 }
];
const users = [...defaultUsers];
const matches = [];
let matchUnlocked = false;

const REGION_OPTIONS = {
  "United States": [
    "Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","District of Columbia","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming"
  ],
  Canada: [
    "Alberta","British Columbia","Manitoba","New Brunswick","Newfoundland and Labrador","Northwest Territories","Nova Scotia","Nunavut","Ontario","Prince Edward Island","Quebec","Saskatchewan","Yukon"
  ],
  China: [
    "Anhui","Beijing","Chongqing","Fujian","Gansu","Guangdong","Guangxi","Guizhou","Hainan","Hebei","Heilongjiang","Henan","Hong Kong","Hubei","Hunan","Inner Mongolia","Jiangsu","Jiangxi","Jilin","Liaoning","Macau","Ningxia","Qinghai","Shaanxi","Shandong","Shanghai","Shanxi","Sichuan","Tianjin","Tibet","Xinjiang","Yunnan","Zhejiang"
  ]
};

const TOP_COUNTRIES = ["United States", "Canada", "China"];
const ALL_COUNTRIES = [
  "Afghanistan","Albania","Algeria","Andorra","Angola","Antigua and Barbuda","Argentina","Armenia","Australia","Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados","Belarus","Belgium","Belize","Benin","Bhutan","Bolivia","Bosnia and Herzegovina","Botswana","Brazil","Brunei","Bulgaria","Burkina Faso","Burundi","Cabo Verde","Cambodia","Cameroon","Canada","Central African Republic","Chad","Chile","China","Colombia","Comoros","Congo","Costa Rica","Croatia","Cuba","Cyprus","Czechia","Democratic Republic of the Congo","Denmark","Djibouti","Dominica","Dominican Republic","Ecuador","Egypt","El Salvador","Equatorial Guinea","Eritrea","Estonia","Eswatini","Ethiopia","Fiji","Finland","France","Gabon","Gambia","Georgia","Germany","Ghana","Greece","Grenada","Guatemala","Guinea","Guinea-Bissau","Guyana","Haiti","Honduras","Hungary","Iceland","India","Indonesia","Iran","Iraq","Ireland","Israel","Italy","Jamaica","Japan","Jordan","Kazakhstan","Kenya","Kiribati","Kuwait","Kyrgyzstan","Laos","Latvia","Lebanon","Lesotho","Liberia","Libya","Liechtenstein","Lithuania","Luxembourg","Madagascar","Malawi","Malaysia","Maldives","Mali","Malta","Marshall Islands","Mauritania","Mauritius","Mexico","Micronesia","Moldova","Monaco","Mongolia","Montenegro","Morocco","Mozambique","Myanmar","Namibia","Nauru","Nepal","Netherlands","New Zealand","Nicaragua","Niger","Nigeria","North Korea","North Macedonia","Norway","Oman","Pakistan","Palau","Panama","Papua New Guinea","Paraguay","Peru","Philippines","Poland","Portugal","Qatar","Romania","Russia","Rwanda","Saint Kitts and Nevis","Saint Lucia","Saint Vincent and the Grenadines","Samoa","San Marino","Sao Tome and Principe","Saudi Arabia","Senegal","Serbia","Seychelles","Sierra Leone","Singapore","Slovakia","Slovenia","Solomon Islands","Somalia","South Africa","South Korea","South Sudan","Spain","Sri Lanka","Sudan","Suriname","Sweden","Switzerland","Syria","Taiwan","Tajikistan","Tanzania","Thailand","Timor-Leste","Togo","Tonga","Trinidad and Tobago","Tunisia","Turkey","Turkmenistan","Tuvalu","Uganda","Ukraine","United Arab Emirates","United Kingdom","United States","Uruguay","Uzbekistan","Vanuatu","Vatican City","Venezuela","Vietnam","Yemen","Zambia","Zimbabwe"
];

function getRegionOptions(country) {
  if (REGION_OPTIONS[country]) return REGION_OPTIONS[country];
  return [`${country} (General)`];
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
    localStorage.setItem(STORAGE_KEYS.matches, JSON.stringify(matches));
  } catch (_) {
    // Ignore storage failures (private mode/quota/etc).
  }
}

function loadState() {
  try {
    const rawUsers = localStorage.getItem(STORAGE_KEYS.users);
    const rawMatches = localStorage.getItem(STORAGE_KEYS.matches);
    if (rawUsers) {
      const parsedUsers = JSON.parse(rawUsers);
      if (Array.isArray(parsedUsers) && parsedUsers.length) {
        users.length = 0;
        parsedUsers.forEach((u) => users.push(u));
      }
    }
    if (rawMatches) {
      const parsedMatches = JSON.parse(rawMatches);
      if (Array.isArray(parsedMatches)) {
        matches.length = 0;
        parsedMatches.forEach((m) => matches.push(m));
      }
    }
  } catch (_) {
    // Fall back to defaults if parsing/storage fails.
  }
}

function yyFromBirthday(dateStr) {
  return dateStr.slice(2, 4);
}
function expectedScore(rA, rB) {
  return 1 / (1 + 10 ** ((rB - rA) / 400));
}
function kFactor(rating) {
  if (rating < 1500) return 32;
  if (rating < 1700) return 24;
  return 16;
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatMatchDate(value) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "Date unavailable";
  return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function formatRounds(rounds, aName, savedAName) {
  if (!Array.isArray(rounds) || !rounds.length) return "No score";
  return rounds
    .map((round) => {
      const aScore = Number(round.a);
      const bScore = Number(round.b);
      if (savedAName === aName) return `${aScore}-${bScore}`;
      return `${bScore}-${aScore}`;
    })
    .join(", ");
}

function renderMatchHistory(aName, bName) {
  const panel = document.getElementById("match-history-panel");
  if (!panel) return;

  if (!aName || !bName || aName === bName) {
    panel.innerHTML = "";
    return;
  }

  const headToHead = matches
    .filter((match) => (match.a === aName && match.b === bName) || (match.a === bName && match.b === aName))
    .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());

  const aWins = headToHead.filter((match) => match.winner === aName).length;
  const bWins = headToHead.filter((match) => match.winner === bName).length;
  const recent = headToHead.slice(0, 3);

  if (!headToHead.length) {
    panel.innerHTML = `<div class="history-empty"><strong>历史战绩</strong><span>No previous head-to-head matches for ${escapeHTML(aName)} vs ${escapeHTML(bName)}.</span></div>`;
    return;
  }

  panel.innerHTML = `
    <div class="history-summary">
      <strong>历史战绩</strong>
      <span>${escapeHTML(aName)} ${aWins} - ${bWins} ${escapeHTML(bName)}</span>
    </div>
    <div class="history-list">
      ${recent
        .map(
          (match) => `<div class="history-item">
            <span>${formatMatchDate(match.at)}</span>
            <strong>${escapeHTML(match.winner)} won</strong>
            <span>${formatRounds(match.rounds, aName, match.a)}</span>
          </div>`
        )
        .join("")}
    </div>
  `;
}

function renderLeaderboard() {
  const ranked = [...users]
    .map((u) => {
      const totalScore = u.technicalSkills + u.communityContribution;
      return { ...u, totalScore };
    })
    .sort((a, b) => b.totalScore - a.totalScore);

  const body = document.getElementById("leaderboard-body");
  if (!body) return;
  body.innerHTML = ranked
    .map(
      (u, i) => `<tr>
        <td>${i + 1}</td><td>${u.name}</td>
        <td>${u.technicalSkills}</td><td>${u.communityContribution}</td><td>${u.wins}</td><td>${u.losses}</td><td><strong>${u.totalScore}</strong></td>
      </tr>`
    )
    .join("");
}

function initCountryOptions() {
  const countrySelect = document.getElementById("user-country");
  if (!countrySelect) return;
  const remaining = ALL_COUNTRIES.filter((c) => !TOP_COUNTRIES.includes(c));
  const optionMarkup = [
    ...TOP_COUNTRIES.map((c) => `<option value="${c}">${c}</option>`),
    '<option value="" disabled>──────────</option>',
    ...remaining.map((c) => `<option value="${c}">${c}</option>`)
  ].join("");
  countrySelect.innerHTML = `<option value="">Select country</option>${optionMarkup}`;
}

function refreshPlayerSelects() {
  const a = document.getElementById("match-player-a");
  const b = document.getElementById("match-player-b");
  if (!a || !b) return;
  const options = users.map((u) => `<option value="${u.name}">${u.name}</option>`).join("");
  a.innerHTML = `<option value="">Select</option>${options}`;
  b.innerHTML = `<option value="">Select</option>${options}`;
}

function renderGameInputs() {
  const bestOf = Number(document.getElementById("best-of").value);
  const wrap = document.getElementById("games-wrap");
  if (!wrap) return;
  wrap.innerHTML = "";
  for (let i = 1; i <= bestOf; i += 1) {
    wrap.insertAdjacentHTML(
      "beforeend",
      `<div class="game-row"><label>G${i} A <input class="ga" type="number" min="0" max="30" /></label><label>G${i} B <input class="gb" type="number" min="0" max="30" /></label></div>`
    );
  }
  validateGameGrid();
}

function isValidTTRound(a, b) {
  if (a === b) return false;
  const hi = Math.max(a, b);
  const lo = Math.min(a, b);
  return hi >= 11 && hi - lo >= 2;
}

function validateGameGrid() {
  const msg = document.getElementById("match-msg");
  const submitBtn = document.getElementById("submit-match-btn");
  const gaEls = [...document.querySelectorAll(".ga")];
  const gbEls = [...document.querySelectorAll(".gb")];

  let invalid = false;
  const rounds = [];

  gaEls.forEach((aEl, index) => {
    const bEl = gbEls[index];
    if (!bEl) return;
    aEl.classList.remove("invalid-score");
    bEl.classList.remove("invalid-score");

    const aRaw = aEl.value.trim();
    const bRaw = bEl.value.trim();

    if (!aRaw && !bRaw) return;
    if (!aRaw || !bRaw) {
      invalid = true;
      aEl.classList.add("invalid-score");
      bEl.classList.add("invalid-score");
      return;
    }

    const a = Number(aRaw);
    const b = Number(bRaw);
    if (!Number.isFinite(a) || !Number.isFinite(b) || !isValidTTRound(a, b)) {
      invalid = true;
      aEl.classList.add("invalid-score");
      bEl.classList.add("invalid-score");
      return;
    }

    rounds.push({ a, b });
  });

  if (submitBtn) submitBtn.disabled = invalid || rounds.length === 0;
  if (msg) {
    if (invalid) {
      msg.textContent = "Invalid score grid. Use table tennis scoring (11+ and win by 2).";
    } else {
      msg.textContent = "";
    }
  }

  return { invalid, rounds };
}

document.getElementById("best-of")?.addEventListener("change", renderGameInputs);
document.getElementById("games-wrap")?.addEventListener("input", validateGameGrid);

document.getElementById("create-user-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const firstName = document.getElementById("user-first-name").value.trim();
  const lastName = document.getElementById("user-last-name").value.trim();
  const email = document.getElementById("user-email").value.trim();
  const password = document.getElementById("user-password").value;
  const usattId = document.getElementById("user-usatt-id").value.trim();
  const birthday = document.getElementById("user-birthday").value;
  const country = document.getElementById("user-country").value;
  const regionSelect = document.getElementById("user-region-select").value;
  const region = regionSelect;
  const name = `${firstName} ${lastName}`.trim();
  const location = `${region}, ${country}`;
  if (!firstName || !lastName || !email || !password || !birthday || !country || !region) return;
  if (users.some((u) => u.name.toLowerCase() === name.toLowerCase())) return;
  users.push({
    name,
    email,
    password,
    usattId: usattId || null,
    birthday,
    location,
    rating: 1600,
    technicalSkills: 0,
    communityContribution: 0,
    wins: 0,
    losses: 0
  });
  refreshPlayerSelects();
  renderLeaderboard();
  saveState();
  e.target.reset();
  handleCountryChange();
});

function handleCountryChange() {
  const country = document.getElementById("user-country")?.value;
  const selectWrap = document.getElementById("region-select-wrap");
  const regionSelect = document.getElementById("user-region-select");
  if (!selectWrap || !regionSelect) return;

  if (!country) {
    selectWrap.classList.add("hidden");
    regionSelect.removeAttribute("required");
    regionSelect.innerHTML = "";
  } else {
    const options = getRegionOptions(country);
    regionSelect.innerHTML = options.map((r) => `<option value="${r}">${r}</option>`).join("");
    selectWrap.classList.remove("hidden");
    regionSelect.setAttribute("required", "required");
  }
}

document.getElementById("user-country")?.addEventListener("change", handleCountryChange);

document.getElementById("match-next-btn")?.addEventListener("click", () => {
  const setupMsg = document.getElementById("match-setup-msg");
  const progress = document.getElementById("match-progress");
  const aName = document.getElementById("match-player-a").value;
  const bName = document.getElementById("match-player-b").value;
  const startA = document.getElementById("start-yy-a").value.trim();
  const startB = document.getElementById("start-yy-b").value.trim();

  const playerA = users.find((u) => u.name === aName);
  const playerB = users.find((u) => u.name === bName);

  if (!playerA || !playerB || playerA.name === playerB.name) {
    if (setupMsg) setupMsg.textContent = "Choose two different users.";
    renderMatchHistory("", "");
    return;
  }

  const aYY = yyFromBirthday(playerA.birthday);
  const bYY = yyFromBirthday(playerB.birthday);
  if (startA !== aYY || startB !== bYY) {
    if (setupMsg) setupMsg.textContent = "Start verification failed.";
    renderMatchHistory("", "");
    return;
  }

  matchUnlocked = true;
  if (setupMsg) setupMsg.textContent = "Verified. Enter scores below.";
  if (progress) progress.classList.remove("hidden");
  renderMatchHistory(playerA.name, playerB.name);
  document.getElementById("end-yy-a")?.setAttribute("required", "required");
  document.getElementById("end-yy-b")?.setAttribute("required", "required");
  renderGameInputs();
});

document.getElementById("match-form")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const msg = document.getElementById("match-msg");
  if (!matchUnlocked) {
    if (msg) msg.textContent = "Press Next after entering names and start YY.";
    return;
  }
  const aName = document.getElementById("match-player-a").value;
  const bName = document.getElementById("match-player-b").value;
  const startA = document.getElementById("start-yy-a").value.trim();
  const startB = document.getElementById("start-yy-b").value.trim();
  const endA = document.getElementById("end-yy-a").value.trim();
  const endB = document.getElementById("end-yy-b").value.trim();

  const playerA = users.find((u) => u.name === aName);
  const playerB = users.find((u) => u.name === bName);

  if (!playerA || !playerB || playerA.name === playerB.name) {
    msg.textContent = "Choose two different users.";
    return;
  }

  const aYY = yyFromBirthday(playerA.birthday);
  const bYY = yyFromBirthday(playerB.birthday);

  if (startA !== aYY || startB !== bYY || endA !== aYY || endB !== bYY) {
    msg.textContent = "Birthday year verification failed.";
    return;
  }

  const validation = validateGameGrid();
  const rounds = validation?.rounds || [];
  if (!rounds.length || validation?.invalid) {
    msg.textContent = "Invalid score grid. Fix red cells to continue.";
    return;
  }

  const bestOf = Number(document.getElementById("best-of").value);
  const needed = Math.floor(bestOf / 2) + 1;
  let aWins = 0;
  let bWins = 0;
  rounds.forEach((r) => (r.a > r.b ? (aWins += 1) : (bWins += 1)));

  if (aWins < needed && bWins < needed) {
    msg.textContent = "Match not complete yet for selected best-of format.";
    return;
  }

  const winner = aWins > bWins ? playerA : playerB;
  const loser = winner === playerA ? playerB : playerA;

  const expW = expectedScore(winner.rating, loser.rating);
  const expL = expectedScore(loser.rating, winner.rating);

  winner.rating = Math.round(winner.rating + kFactor(winner.rating) * (1 - expW));
  loser.rating = Math.round(loser.rating + kFactor(loser.rating) * (0 - expL));
  winner.technicalSkills += 5;
  loser.technicalSkills = Math.max(0, loser.technicalSkills - 5);
  winner.wins += 1;
  loser.losses += 1;

  matches.push({ a: playerA.name, b: playerB.name, winner: winner.name, rounds, bestOf, mode: "in_person_verified", at: new Date().toISOString() });

  renderLeaderboard();
  saveState();
  msg.textContent = `Match recorded. Winner: ${winner.name}.`;
  e.target.reset();
  matchUnlocked = false;
  document.getElementById("match-progress")?.classList.add("hidden");
  document.getElementById("match-setup-msg").textContent = "";
  renderMatchHistory("", "");
});

document.getElementById("reset-leaderboard-btn")?.addEventListener("click", () => {
  const ok = window.confirm("Reset leaderboard data for testing?");
  if (!ok) return;
  localStorage.removeItem(STORAGE_KEYS.users);
  localStorage.removeItem(STORAGE_KEYS.matches);
  users.length = 0;
  defaultUsers.forEach((u) => users.push({ ...u }));
  matches.length = 0;
  matchUnlocked = false;
  document.getElementById("match-progress")?.classList.add("hidden");
  document.getElementById("match-setup-msg").textContent = "";
  renderMatchHistory("", "");
  refreshPlayerSelects();
  renderLeaderboard();
});

refreshPlayerSelects();
renderGameInputs();
loadState();
initCountryOptions();
handleCountryChange();
renderLeaderboard();
