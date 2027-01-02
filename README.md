# Ondatrace Website

This repository maintains the public website at [ondatrace.com](https://ondatrace.com), including the interactive demo, AI Skills and Agents section, product documentation and policy pages.

For the open-source application, product thesis, architecture, evaluation materials, and AI-assisted development methodology, visit **[Ondatrace Delivery Agents](https://github.com/jsconu/ondatrace-delivery-agents)**.

- Interactive demos: [PMO Skills](https://ondatrace.com/try-skills/), [Delivery Agents](https://ondatrace.com/try/) and [Org Agents](https://ondatrace.com/try-org/)
- [AI Skills](https://ondatrace.com/#ai-skills)
- [AI development methodology](https://github.com/jsconu/ondatrace-delivery-agents/blob/main/docs/AI_COLLABORATION.md)

## Maintaining the site

### Header, footer and stylesheet version

Pages share one header (`_includes/topbar.html`) and one footer (`_includes/footer.html`); GitHub
Pages renders them with Jekyll. A page passes the nav item to mark as `current`, and `home`,
`trust` or `minimal` where it differs. After changing `style.css`, bump `css_version` in
`_config.yml` once instead of editing every page. Some demos and redirect pages keep their own markup.

### AI skill downloads

[PMO Skills](https://github.com/jsconu/pmo-skills), [Delivery Agents](https://github.com/jsconu/ondatrace-delivery-agents), [Org Agents](https://github.com/jsconu/ondatrace-work-agents), [Process Improvement](https://github.com/jsconu/process-improvement-skills), [Customer Experience](https://github.com/jsconu/customer-experience-skills), [AI Enablement](https://github.com/jsconu/ai-enablement-skills), [Corporate Skills](https://github.com/jsconu/corporate-skills), and [All Skills](https://github.com/jsconu/ondatrace_skills) count ZIP and Markdown files downloaded from published GitHub releases. All Skills is counted separately, not as five collection downloads. One person can download several files. Agensi uses are displayed separately when available. These counters cannot measure unique users or confirm installations.

Every 15 minutes the scheduled workflow checks GitHub. When all files in a release of at least 10 eligible files gain downloads together between checks, we subtract the smallest increase from each file. For example, if 27 files gain one download each and the last gains three, two downloads count. The same rule applies to a new release's first snapshot. Partial sets, downloads spread over multiple checks and small releases stay in the total. An automated check can slip through, and a person downloading every file at once can be filtered out.

On December 16, 2026 we applied this estimate once to historical totals, excluding 214 of 339 PMO Skills downloads across eight full sets. Past totals lack timing by file, so these earlier exclusions are estimates. Both Delivery Agents files were retained.

The script saves each release ID and asset ID with its last raw count and cumulative sweep deductions in `scripts/release_counts.json`. Preserve this file across runs. To deduct confirmed individual test downloads outside those sweeps, add the numeric GitHub release asset ID and total extra test count to `EXTRA_TESTS` in `scripts/update_skill_downloads.py`. No visitor information is collected by the counter.

The homepage reads [the snapshot](ai-skills/counts.json). The three GitHub READMEs share [the PMO Skills badge](ai-skills/pmo-downloads.svg) and [the Delivery Agents badge](ai-skills/agents-downloads.svg). GitHub may cache images between refreshes.

Run the offline checks with `python3 -m unittest discover -s scripts -p test_skill_downloads.py`.

### Policies and search metadata

`terms/` describes current services, `license/` links the software licenses, and `trust/` and `privacy/` describe deployment and data handling. Keep `llms.txt`, homepage metadata and sitemap aligned with the current offerings.
