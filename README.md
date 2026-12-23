# Agent ROI Lab

[![Live site](https://img.shields.io/badge/live-Agent%20ROI%20Lab-0d6b5a)](https://f90336005-cmd.github.io/agent-roi/) [![License: MIT](https://img.shields.io/badge/license-MIT-d8f36b)](LICENSE)

Free, no-signup AI automation ROI calculator, readiness scorecard and plain-English field guides.

**Live site:** <https://f90336005-cmd.github.io/agent-roi/>

![Agent ROI Lab preview](og-image.png)

## What is here

- `index.html` / `styles.css` / `app.js`: static calculator; all arithmetic runs in the browser.
- `tools/ai-automation-readiness-scorecard.html` / `scorecard.css` / `scorecard.js`: eight-factor readiness self-assessment for choosing a first automation task.
- `guides/ai-automation-roi.html`: long-form guide with formula, worked example and hidden costs.
- `guides/ai-automation-cost.html`: seven-line AI automation budget, worked monthly table, three-year view and vendor questions.
- `guides/ai-automation-examples.html`: three worked ROI examples (invoice checks, support reply drafts, weekly reports) with assumptions, monthly math, payback and failure modes.
- `about.html`, `privacy.html`, `terms.html`: disclosure and policies.
- `robots.txt`, `sitemap.xml`: search crawler basics.
- `og-image.png`: 1200×630 social preview card; source renderer is `../make-og-image.py`.
- Shareable state: after a user edits a field, both tools update the address bar locally with numeric parameters (ROI: `tasks,minutes,hourly,automation,review,aiCost,fixed,upfront`; scorecard: `s=eight digits 0-4`). "Copy link" copies the scenario. Hash/query values only enter network logs if the user opens/reloads that URL.
- `llms.txt`: concise machine-readable summary of the tools, guides and limits for AI assistants and agents.
- `LICENSE`: MIT for the site code and original content, subject to third-party trademarks and linked resources.

## Development

No build step or dependencies. Serve this directory with any static file server, or open `index.html` in a browser.

The calculator is intentionally simple:

```text
human_cost = tasks_per_month * minutes_per_task / 60 * loaded_hourly_cost
ai_total = remaining_human_tasks_cost + ai_review_cost + ai_usage_cost + monthly_fixed_cost
monthly_saving = human_cost - ai_total
payback_months = one_time_setup / monthly_saving
```

## Privacy and honesty

No analytics, ads or affiliate links are installed at launch. Calculator inputs are never submitted. The default is an illustration, not a forecast; the "skeptical example" shows a project that is hard to justify.
