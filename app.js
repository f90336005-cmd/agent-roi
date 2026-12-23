(function () {
  "use strict";

  const DEFAULTS = {
    tasksPerMonth: 1200,
    minutesPerTask: 8,
    hourlyCost: 32,
    automationRate: 65,
    reviewMinutes: 2,
    aiCostPerTask: 0.15,
    monthlyFixed: 250,
    upfront: 3000
  };

  // A deliberately unimpressive scenario: partial coverage, slow review, real upkeep.
  const SKEPTICAL = {
    tasksPerMonth: 800,
    minutesPerTask: 10,
    hourlyCost: 35,
    automationRate: 35,
    reviewMinutes: 5,
    aiCostPerTask: 0.4,
    monthlyFixed: 600,
    upfront: 12000
  };

  const QUERY_PARAMS = {
    tasksPerMonth: "tasks",
    minutesPerTask: "minutes",
    hourlyCost: "hourly",
    automationRate: "automation",
    reviewMinutes: "review",
    aiCostPerTask: "aiCost",
    monthlyFixed: "fixed",
    upfront: "upfront"
  };
  let touched = false;

  const $ = (id) => document.getElementById(id);
  const form = $("roiForm");
  const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function read(id) {
    const value = Number($(id).value);
    return Number.isFinite(value) && value >= 0 ? value : 0;
  }

  function compute() {
    const tasks = read("tasksPerMonth");
    const minutes = read("minutesPerTask");
    const hourly = read("hourlyCost");
    const share = Math.min(100, read("automationRate")) / 100;
    const review = read("reviewMinutes");
    const aiCost = read("aiCostPerTask");
    const fixed = read("monthlyFixed");
    const upfront = read("upfront");

    const humanHours = tasks * minutes / 60;
    const humanCost = humanHours * hourly;
    const aiTasks = tasks * share;
    const humanTasks = tasks - aiTasks;
    const reviewHours = aiTasks * review / 60;
    const remainingHumanHours = humanTasks * minutes / 60 + reviewHours;
    const remainingHumanCost = remainingHumanHours * hourly;
    const aiUsage = aiTasks * aiCost;
    const aiTotal = remainingHumanCost + aiUsage + fixed;
    const monthlySaving = humanCost - aiTotal;
    const annualSaving = monthlySaving * 12;
    const hoursFreed = humanHours - remainingHumanHours;
    const costPerTask = tasks > 0 ? aiTotal / tasks : 0;
    let payback = null;
    if (monthlySaving > 0) payback = upfront === 0 ? 0 : upfront / monthlySaving;
    return { tasks, minutes, hourly, share, review, aiCost, fixed, upfront, humanHours, humanCost, aiTasks, humanTasks, reviewHours, remainingHumanHours, remainingHumanCost, aiUsage, aiTotal, monthlySaving, annualSaving, hoursFreed, costPerTask, payback };
  }

  function formatPayback(payback) {
    if (payback === null) return "Never at these numbers";
    if (payback === 0) return "Immediate";
    if (payback < 1) return "< 1 month";
    if (payback > 120) return "Over 10 years";
    return payback.toFixed(1) + " months";
  }

  function formatHours(hours) {
    const abs = Math.abs(hours);
    if (abs >= 100) return Math.round(hours).toLocaleString("en-US") + " h";
    return (Math.round(hours * 10) / 10).toLocaleString("en-US") + " h";
  }

  function verdictFor(r) {
    if (r.tasks <= 0 || r.humanCost <= 0) {
      return { text: "Add your numbers", cls: "warn", copy: "Enter monthly task volume, human time and loaded hourly cost to see whether the AI workflow pays for itself." };
    }
    if (r.monthlySaving <= 0) {
      return {
        text: "Not justified yet", cls: "negative",
        copy: "At these assumptions the AI-assisted workflow costs more than the process you have today. Reduce scope, review time or fixed cost before spending on a build."
      };
    }
    if (r.payback !== null && r.payback <= 12) {
      return {
        text: "Worth a bounded pilot", cls: "",
        copy: `At these assumptions, the AI-assisted workflow saves about ${usd0.format(r.monthlySaving)} a month and recovers the ${usd0.format(r.upfront)} setup cost in ${formatPayback(r.payback)}. That justifies a small, time-boxed pilot — not a company-wide rollout. Measure review time and rework during the pilot.`
      };
    }
    if (r.payback !== null && r.payback <= 24) {
      return {
        text: "Marginal — narrow the scope", cls: "warn",
        copy: `The saving is positive, but at ${usd0.format(r.upfront)} setup it takes ${formatPayback(r.payback)} to pay back. A smaller first build, a cheaper review process, or a higher-volume task would make this easier to defend.`
      };
    }
    return {
      text: "Hard to justify yet", cls: "warn",
      copy: `The model produces a positive monthly saving, but the setup cost takes ${formatPayback(r.payback)} to recover. Treat this as a reason to test a much smaller scope — or pick a different task.`
    };
  }

  let lastResult = null;
  let lastVerdict = null;

  function update() {
    const r = compute();
    const v = verdictFor(r);
    lastResult = r;
    lastVerdict = v;

    $("monthlySaving").textContent = usd0.format(r.monthlySaving);
    $("monthlySaving").parentElement.classList.toggle("negative", r.monthlySaving < 0);
    $("annualSaving").textContent = (r.annualSaving >= 0 ? "" : "−") + usd0.format(Math.abs(r.annualSaving)) + " per year";
    $("annualSaving").style.color = r.annualSaving < 0 ? "#ffb8aa" : "";

    const maxCost = Math.max(r.humanCost, r.aiTotal, 1);
    $("humanCostLabel").textContent = usd0.format(r.humanCost) + " / mo";
    $("aiCostLabel").textContent = usd0.format(r.aiTotal) + " / mo";
    $("humanBar").style.width = (r.humanCost / maxCost * 100).toFixed(1) + "%";
    $("aiBar").style.width = (r.aiTotal / maxCost * 100).toFixed(1) + "%";

    $("hoursFreed").textContent = formatHours(r.hoursFreed);
    $("payback").textContent = formatPayback(r.payback);
    $("costPerTask").textContent = usd2.format(r.costPerTask);
    $("aiTotal").textContent = usd0.format(r.aiTotal);

    const pill = $("verdictPill");
    pill.textContent = v.text;
    pill.classList.toggle("warn", v.cls === "warn");
    pill.classList.toggle("negative", v.cls === "negative");
    $("verdictCopy").textContent = v.copy;
    if (touched) {
      try { history.replaceState(null, "", scenarioUrl()); } catch (_) { /* file:// or restricted embed */ }
    }
  }

  function setValues(values) {
    for (const [key, value] of Object.entries(values)) {
      const el = $(key);
      if (el) el.value = String(value);
    }
    update();
    const first = $("tasksPerMonth");
    if (first) first.focus({ preventScroll: true });
  }

  function scenarioUrl() {
    const url = new URL(location.href);
    url.search = "";
    for (const [id, key] of Object.entries(QUERY_PARAMS)) url.searchParams.set(key, String(read(id)));
    return url.toString();
  }

  function applyUrlParams() {
    const params = new URLSearchParams(location.search);
    for (const [id, key] of Object.entries(QUERY_PARAMS)) {
      if (!params.has(key)) continue;
      const value = Number(params.get(key));
      if (!Number.isFinite(value) || value < 0) continue;
      $(id).value = String(id === "automationRate" ? Math.min(100, value) : value);
    }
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
  $("resetDefaults").addEventListener("click", () => { touched = true; setValues(DEFAULTS); });
  $("loadConservative").addEventListener("click", () => { touched = true; setValues(SKEPTICAL); });

  $("copyLink").addEventListener("click", () => copyText(scenarioUrl(), $("copyLink"), "Link copied ✓"));

  $("copySummary").addEventListener("click", async () => {
    const r = lastResult;
    const v = lastVerdict;
    if (!r) return;
    const lines = [
      "Agent ROI Lab — AI automation scenario",
      `Today: ${r.tasks} tasks/month × ${r.minutes} min × $${r.hourly}/hour = ${usd0.format(r.humanCost)}/month`,
      `AI scenario: ${Math.round(r.share * 100)}% handled; ${r.review} review min/task; ${usd2.format(r.aiCost)} AI cost/task; ${usd0.format(r.fixed)} fixed/month; ${usd0.format(r.upfront)} one-time setup`,
      `Estimated net saving: ${usd0.format(r.monthlySaving)}/month (${usd0.format(r.annualSaving)}/year)`,
      `Human hours freed: ${formatHours(r.hoursFreed)}/month`,
      `Payback: ${formatPayback(r.payback)}`,
      `AI-assisted cost per task: ${usd2.format(r.costPerTask)}`,
      `Verdict: ${v.text}`,
      "Arithmetic on assumptions only; not a forecast."
    ];
    const text = lines.join("\n");
    const button = $("copySummary");
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Copied ✓";
    } catch (_) {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
      document.body.removeChild(area);
      button.textContent = ok ? "Copied ✓" : "Copy failed";
    }
    setTimeout(() => { button.textContent = "Copy summary"; }, 1800);
  });

  applyUrlParams();
  update();
})();
