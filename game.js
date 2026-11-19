(() => {
  "use strict";

  const ROUNDS_PER_GAME = 7;
  const MAX_POINTS = 100;
  const MIN_POINTS = 5;
  const STORE_PREFIX = "deepcut:";

  // ---------- Dates ----------
  const pad = (n) => String(n).padStart(2, "0");
  const localDateKey = (d = new Date()) =>
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const dayNumber = (key) => {
    const [y, m, d] = key.split("-").map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  };

  const todayKey = localDateKey();
  const dayIndex = Math.max(0, dayNumber(todayKey) - dayNumber(START_DATE));
  const gameNumber = dayIndex + 1;
  const rounds = GAMES[dayIndex % GAMES.length].slice(0, ROUNDS_PER_GAME);

  // ---------- Matching ----------
  const normalize = (s) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9 ]+/g, " ")
      .replace(/^(the|a|an) /, "")
      .replace(/\s+/g, " ")
      .trim();

  const compact = (s) => s.replace(/ /g, "");

  const singular = (s) =>
    s.endsWith("ies") ? s.slice(0, -3) + "y" :
    s.endsWith("es") && s.length > 4 ? s.slice(0, -2) :
    s.endsWith("s") && s.length > 3 ? s.slice(0, -1) : s;

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(
          prev[j] + 1,
          cur[j - 1] + 1,
          prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
      prev = cur;
    }
    return prev[b.length];
  }

  const typoAllowance = (len) => (len >= 9 ? 2 : len >= 5 ? 1 : 0);

  // Prepares each round's answers once: name, pct, points, normalized keys.
  function prepareRound(round) {
    const maxPct = Math.max(...round.answers.map((a) => a[1]));
    const answers = round.answers.map(([name, pct, ...aliases]) => {
      const keys = [name, ...aliases].map((s) => compact(normalize(s)));
      const keySet = new Set(keys.flatMap((k) => [k, singular(k)]));
      const points = Math.max(
        MIN_POINTS,
        Math.round(MAX_POINTS * (1 - Math.sqrt(pct / maxPct)) )
      );
      return { name, pct, points, keys: [...keySet] };
    });
    // The most common answer is always worth the minimum.
    answers.forEach((a) => { if (a.pct === maxPct) a.points = MIN_POINTS; });
    return { ...round, answers };
  }

  function findAnswer(round, raw) {
    const q = compact(normalize(raw));
    if (!q) return null;
    const qs = singular(q);
    for (const a of round.answers) {
      if (a.keys.includes(q) || a.keys.includes(qs)) return a;
    }
    let best = null;
    let bestDist = Infinity;
    for (const a of round.answers) {
      for (const k of a.keys) {
        const allow = typoAllowance(Math.min(k.length, q.length));
        if (!allow || Math.abs(k.length - q.length) > allow) continue;
        const d = levenshtein(q, k);
        if (d <= allow && d < bestDist) { best = a; bestDist = d; }
      }
    }
    return best;
  }

  const prepared = rounds.map(prepareRound);

  // ---------- Tiers ----------
  const tierOf = (pts) => (pts >= 90 ? 4 : pts >= 70 ? 3 : pts >= 40 ? 2 : pts > 0 ? 1 : 0);
  const TIER_EMOJI = ["⬛", "🟨", "🟩", "🟦", "🟪"];
  const TIER_WORD = ["No score", "Common", "Solid", "Rare", "Deep cut!"];

  const rankFor = (score) =>
    score >= 600 ? "Crate digger legend" :
    score >= 500 ? "B-side royalty" :
    score >= 400 ? "Certified deep cut" :
    score >= 300 ? "Off the beaten path" :
    score >= 200 ? "Warming up" :
    score >= 100 ? "Top 40 brain" : "Radio edit";

  // ---------- Storage ----------
  const load = (k, fallback) => {
    try { return JSON.parse(localStorage.getItem(STORE_PREFIX + k)) ?? fallback; }
    catch { return fallback; }
  };
  const save = (k, v) => {
    try { localStorage.setItem(STORE_PREFIX + k, JSON.stringify(v)); } catch {}
  };

  const params = new URLSearchParams(location.search);
  if (params.has("reset")) {
    localStorage.removeItem(STORE_PREFIX + "day:" + todayKey);
    history.replaceState(null, "", location.pathname);
  }

  let day = load("day:" + todayKey, { results: [], startedAt: null, done: false });

  function recordStats(total) {
    const s = load("stats", { played: 0, total: 0, best: 0, streak: 0, lastDate: null });
    if (s.lastDate === todayKey) return;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    s.streak = s.lastDate === localDateKey(yesterday) ? s.streak + 1 : 1;
    s.played += 1;
    s.total += total;
    s.best = Math.max(s.best, total);
    s.lastDate = todayKey;
    save("stats", s);
  }

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const screens = ["intro", "round", "reveal", "results"];
  const show = (name) =>
    screens.forEach((s) => $("screen-" + s).classList.toggle("hidden", s !== name));

  const prettyDate = new Date().toLocaleDateString(undefined, {
    weekday: "long", month: "long", day: "numeric",
  });
  $("introDate").textContent = `Game #${gameNumber} · ${prettyDate}`;
  $("resultsDate").textContent = `Game #${gameNumber} · ${prettyDate}`;
  $("introSecs").textContent = SECONDS_PER_ROUND;
  document.querySelectorAll(".secs").forEach((el) => (el.textContent = SECONDS_PER_ROUND));

  const totalScore = () => day.results.reduce((sum, r) => sum + r.points, 0);

  function renderPips() {
    const el = $("pips");
    el.innerHTML = "";
    for (let i = 0; i < prepared.length; i++) {
      const pip = document.createElement("div");
      pip.className = "pip";
      const r = day.results[i];
      if (r) pip.classList.add("t" + tierOf(r.points));
      else if (i === day.results.length) pip.classList.add("current");
      el.appendChild(pip);
    }
  }

  // ---------- Round flow ----------
  let rafId = null;
  let deadline = 0;
  let locked = false;
  let revealedAt = 0;

  function startRound() {
    const i = day.results.length;
    if (i >= prepared.length) return finish();
    const round = prepared[i];

    if (!day.startedAt) {
      day.startedAt = Date.now();
      save("day:" + todayKey, day);
    }
    deadline = day.startedAt + SECONDS_PER_ROUND * 1000;
    locked = false;

    $("roundLabel").textContent = `Round ${i + 1} / ${prepared.length}`;
    $("scoreLabel").textContent = `${totalScore()} pts`;
    $("promptText").textContent = round.prompt;
    $("answerInput").value = "";
    $("inputHint").innerHTML = "&nbsp;";
    renderPips();
    show("round");
    $("answerInput").focus();
    tick();
  }

  function tick() {
    const left = Math.max(0, deadline - Date.now());
    const frac = left / (SECONDS_PER_ROUND * 1000);
    $("timerFill").style.transform = `scaleX(${frac})`;
    $("timerFill").classList.toggle("low", left < 5000);
    $("timerNum").textContent = Math.ceil(left / 1000);
    if (left <= 0) {
      submit(null);
      return;
    }
    rafId = requestAnimationFrame(tick);
  }

  function submit(raw) {
    if (locked) return;
    locked = true;
    cancelAnimationFrame(rafId);

    const i = day.results.length;
    const round = prepared[i];
    const typed = raw == null ? "" : raw.trim();
    const match = typed ? findAnswer(round, typed) : null;

    const result = {
      typed,
      name: match ? match.name : null,
      pct: match ? match.pct : null,
      points: match ? match.points : 0,
      timeout: raw == null,
    };
    day.results.push(result);
    day.startedAt = null;
    if (day.results.length >= prepared.length) day.done = true;
    save("day:" + todayKey, day);
    if (day.done) recordStats(totalScore());

    reveal(i);
  }

  function fmtPct(p) {
    if (p >= 1) return `${Math.round(p)}%`;
    if (p >= 0.1) return `${p.toFixed(1)}%`;
    return "<0.1%";
  }

  function reveal(i) {
    const round = prepared[i];
    const r = day.results[i];
    const tier = tierOf(r.points);

    $("revealRoundLabel").textContent = `Round ${i + 1} / ${prepared.length}`;
    $("revealScoreLabel").textContent = `${totalScore()} pts`;
    $("revealPrompt").textContent = round.prompt;

    const v = $("verdict");
    v.className = "verdict t" + tier;
    if (r.timeout) {
      $("verdictAnswer").textContent = "Time's up";
      $("verdictSub").textContent = "No answer, no points.";
    } else if (!r.name) {
      $("verdictAnswer").textContent = `"${r.typed}"`;
      $("verdictSub").textContent = "Not on our list. 0 points.";
    } else {
      $("verdictAnswer").textContent = r.name;
      $("verdictSub").textContent = `${TIER_WORD[tier]} · ${fmtPct(r.pct)} of players said this`;
    }
    $("verdictPoints").textContent = `+${r.points}`;

    const byPct = [...round.answers].sort((a, b) => b.pct - a.pct);
    const fill = (el, list) => {
      el.innerHTML = "";
      list.forEach((a) => {
        const li = document.createElement("li");
        if (a.name === r.name) li.classList.add("mine");
        const n = document.createElement("span");
        n.textContent = a.name;
        const p = document.createElement("span");
        p.textContent = `${a.points} pts`;
        li.append(n, p);
        el.appendChild(li);
      });
    };
    fill($("topList"), byPct.slice(0, 5));
    fill($("rareList"), byPct.slice(-5).reverse());

    $("nextBtn").textContent = i + 1 >= prepared.length ? "See results" : "Next prompt";
    show("reveal");
    revealedAt = performance.now();
    $("nextBtn").focus();
  }

  // ---------- Results ----------
  function shareText() {
    const grid = day.results.map((r) => TIER_EMOJI[tierOf(r.points)]).join("");
    return `Deep Cut #${gameNumber}\n${totalScore()}/700 · ${rankFor(totalScore())}\n${grid}\n${location.origin}`;
  }

  function finish() {
    const total = totalScore();
    $("finalScore").textContent = total;
    $("finalRank").textContent = rankFor(total);

    const bd = $("breakdown");
    bd.innerHTML = "";
    day.results.forEach((r, i) => {
      const row = document.createElement("div");
      row.className = "bd-row";
      const e = document.createElement("span");
      e.textContent = TIER_EMOJI[tierOf(r.points)];
      const mid = document.createElement("div");
      const q = document.createElement("div");
      q.className = "q";
      q.textContent = prepared[i].prompt;
      const a = document.createElement("div");
      a.className = "a";
      a.textContent = r.timeout ? "Time's up" : r.name || `"${r.typed}" (invalid)`;
      mid.append(q, a);
      const p = document.createElement("span");
      p.className = "p";
      p.textContent = r.points;
      row.append(e, mid, p);
      bd.appendChild(row);
    });

    show("results");
    startCountdown();
  }

  let countdownTimer = null;
  function startCountdown() {
    clearInterval(countdownTimer);
    const update = () => {
      const now = new Date();
      const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      let s = Math.max(0, Math.floor((next - now) / 1000));
      if (s === 0) return location.reload();
      const h = Math.floor(s / 3600); s -= h * 3600;
      const m = Math.floor(s / 60); s -= m * 60;
      $("countdown").textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
    };
    update();
    countdownTimer = setInterval(update, 1000);
  }

  async function share() {
    const text = shareText();
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    const t = $("toast");
    t.classList.remove("hidden");
    setTimeout(() => t.classList.add("hidden"), 2000);
  }

  // ---------- Modals ----------
  function openModal(id) {
    $(id).classList.remove("hidden");
  }
  function closeModals() {
    document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
    if (!$("screen-round").classList.contains("hidden")) $("answerInput").focus();
  }
  function openStats() {
    const s = load("stats", { played: 0, total: 0, best: 0, streak: 0, lastDate: null });
    $("stPlayed").textContent = s.played;
    $("stAvg").textContent = s.played ? Math.round(s.total / s.played) : 0;
    $("stBest").textContent = s.best;
    $("stStreak").textContent = s.streak;
    openModal("statsModal");
  }

  // ---------- Wire up ----------
  $("startBtn").addEventListener("click", startRound);
  $("nextBtn").addEventListener("click", () => {
    if (performance.now() - revealedAt < 400) return; // ignore held Enter key
    startRound();
  });
  $("answerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const val = $("answerInput").value;
    if (!val.trim()) {
      $("inputHint").textContent = "Type something first.";
      return;
    }
    submit(val);
  });
  $("shareBtn").addEventListener("click", share);
  $("helpBtn").addEventListener("click", () => openModal("helpModal"));
  $("statsBtn").addEventListener("click", openStats);
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", closeModals));
  document.querySelectorAll(".modal").forEach((m) =>
    m.addEventListener("click", (e) => { if (e.target === m) closeModals(); })
  );
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModals(); });

  // ---------- Boot ----------
  if (day.done) {
    finish();
  } else if (day.startedAt) {
    // Reloaded mid-round: the clock kept running.
    startRound();
  } else if (day.results.length > 0) {
    reveal(day.results.length - 1);
  } else {
    show("intro");
    if (!load("seenHelp", false)) {
      openModal("helpModal");
      save("seenHelp", true);
    }
  }
})();
