(function () {
  "use strict";

  const EXAMPLE = { volume: 4, rules: 3, inputs: 2, checks: 3, risk: 3, review: 2, access: 3, baseline: 2 };
  const FACTORS = [
    { id: "volume", num: "01", title: "Volume & frequency", suggestion: "Start with a task that happens at least weekly and has enough volume to measure." },
    { id: "rules", num: "02", title: "Stable, documented rules", suggestion: "Write down the current steps and pick the most repeatable sub-task first." },
    { id: "inputs", num: "03", title: "Clean, digital inputs", suggestion: "Improve the inputs for 20 real examples before automating the whole workflow." },
    { id: "checks", num: "04", title: "Easy to verify output", suggestion: "Define a short acceptance checklist before building anything." },
    { id: "risk", num: "05", title: "Low cost of a mistake", suggestion: "Choose a lower-stakes draft or internal task; keep a human owner for high-risk steps." },
    { id: "review", num: "06", title: "Light human review", suggestion: "Design the workflow for spot checks and exceptions, not full re-reading of everything." },
    { id: "access", num: "07", title: "Safe pilot access", suggestion: "Run a shadow pilot on copies of 20 real examples with no write access to production." },
    { id: "baseline", num: "08", title: "Baseline already measured", suggestion: "Time 20 examples and record exceptions before the pilot starts." }
  ];

  const $ = (id) => document.getElementById(id);
  const form = $("scoreForm");
  const sliders = FACTORS.map((f) => $(f.id));
  let last = null;
  let touched = false;

  function shareUrl(rows) {
    const url = new URL(location.href);
    url.search = "";
    url.searchParams.set("s", rows.map((row) => row.value).join(""));
    return url.toString();
  }

  function band(score) {
    if (score >= 75) return { text: "Strong candidate for a bounded pilot", cls: "", summary: "The foundations look solid enough for a small, time-boxed test. That is not a guarantee: define a kill rule and measure review time, quality and cost during the pilot." };
    if (score >= 55) return { text: "Promising — de-risk first", cls: "mid", summary: "There is a credible use case, but at least one foundation is weak. Fix the lowest-scoring factors, then run the ROI calculator and a shadow pilot." };
    if (score >= 35) return { text: "Fix the foundations first", cls: "warn", summary: "Too many basics are missing to treat this as a ready automation project. Start with a smaller, clearer, lower-risk sub-task or improve data and measurement." };
    return { text: "Not a good first automation", cls: "bad", summary: "At these scores, this is a poor first candidate. Look for a higher-volume, cleaner, easier-to-check, lower-risk task before investing." };
  }

  function update() {
    const rows = FACTORS.map((factor, index) => {
      const input = sliders[index];
      const value = Math.max(0, Math.min(4, Number(input.value) || 0));
      input.style.setProperty("--fill", (value / 4 * 100) + "%");
      const card = input.closest(".question-card");
      const out = card.querySelector(".q-value");
      if (out) out.textContent = String(value);
      return { ...factor, value, index };
    });
    const sum = rows.reduce((total, row) => total + row.value, 0);
    const score = Math.round(sum / 32 * 100);
    const b = band(score);
    last = { score, rows, band: b };

    $("scoreValue").textContent = String(score);
    const verdict = $("scoreVerdict");
    verdict.textContent = b.text;
    verdict.className = "score-verdict " + b.cls;
    $("scoreSummary").textContent = b.summary;

    $("scoreBreakdown").innerHTML = rows.map((row) =>
      `<div class="breakdown-row"><span>${row.title.replace("&", "&amp;")}</span><span class="bd-track"><i class="bd-fill" style="width:${row.value / 4 * 100}%"></i></span><strong>${row.value}/4</strong></div>`
    ).join("");

    const sorted = [...rows].sort((a, b2) => a.value - b2.value || a.index - b2.index);
    let focus = sorted.filter((row) => row.value <= 2).slice(0, 3);
    if (!focus.length) focus = sorted.slice(0, 2);
    $("scoreFocus").innerHTML = focus.map((row) =>
      `<li><span>${row.num}</span><div><strong>${row.title.replace("&", "&amp;")} · ${row.value}/4</strong> ${row.suggestion}</div></li>`
    ).join("");
    if (touched) {
      try { history.replaceState(null, "", shareUrl(rows)); } catch (_) { /* file:// or restricted embed */ }
    }
  }

  function setValues(values) {
    for (const factor of FACTORS) $(factor.id).value = String(values[factor.id]);
    update();
  }

  function applyUrlParams() {
    const s = new URLSearchParams(location.search).get("s");
    if (!s || !/^[0-4]{8}$/.test(s)) return;
    FACTORS.forEach((factor, index) => { $(factor.id).value = s[index]; });
  }

  async function copyText(text, button, okLabel) {
    const original = button.textContent;
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch (_) {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
      document.body.removeChild(area);
    }
    button.textContent = ok ? okLabel : "Copy failed";
    setTimeout(() => { button.textContent = original; }, 1800);
  }

  form.addEventListener("input", () => { touched = true; update(); });
  form.addEventListener("submit", (event) => event.preventDefault());
  $("loadExample").addEventListener("click", () => { touched = true; setValues(EXAMPLE); });
  $("clearAll").addEventListener("click", () => { touched = true; setValues(Object.fromEntries(FACTORS.map((f) => [f.id, 0]))); });
  $("copyScoreLink").addEventListener("click", () => copyText(shareUrl(last.rows), $("copyScoreLink"), "Link copied ✓"));

  $("copyScore").addEventListener("click", () => {
    if (!last) return;
    const lines = [
      "Agent ROI Lab — AI automation readiness score",
      `Score: ${last.score}/100 — ${last.band.text}`,
      ...last.rows.map((row) => `${row.title}: ${row.value}/4`),
      "A readiness score is permission to run a small pilot, not a guarantee. Next: run the ROI calculator."
    ];
    const text = lines.join("\n");
    return copyText(text, $("copyScore"), "Copied ✓");
  });

  applyUrlParams();
  update();
})();
