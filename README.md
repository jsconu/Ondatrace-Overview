# Ondatrace Website

This repository maintains the public website at [ondatrace.com](https://ondatrace.com), including the interactive demo, AI Skills and Agents section, product documentation and policy pages.

For the open-source application, product thesis, architecture, evaluation materials, and AI-assisted development methodology, visit **[Ondatrace Delivery Agents](https://github.com/jsconu/ondatrace-delivery-agents)**.

- [Interactive demo](https://ondatrace.com/try/)
- [AI Skills](https://ondatrace.com/#ai-skills)
- [AI development methodology](https://github.com/jsconu/ondatrace-delivery-agents/blob/main/docs/AI_COLLABORATION.md)

## Maintaining the site

### Header, footer and stylesheet version

Pages share one header (`_includes/topbar.html`) and one footer (`_includes/footer.html`); GitHub
Pages renders them with Jekyll. A page passes the nav item to mark as `current`, and `home`,
`trust` or `minimal` where it differs. After changing `style.css`, bump `css_version` in
`_config.yml` once instead of editing every page. The demo, agent, templates and try pages, and the
trust page's header and footer, keep their own markup.

### AI skill downloads

The AI Skills page shows the total downloads of skill ZIP and Markdown assets across published
GitHub releases. The workflow checks both totals every 15 minutes and rebuilds Pages when counts change.
Open AI Skills pages refresh from the same published snapshot.
It also adds the use counts of the Agensi listings named in `AGENSI_LISTINGS` in the refresh
script. Each listing page embeds the same counter the Agensi creator dashboard shows as "Uses".
Listings still in review (not yet public) count as zero until they go live. Add new listings'
slugs there. If GitHub or a public Agensi page cannot supply an exact count, the last complete
snapshot stays visible.
Download totals are release-asset downloads and marketplace uses, not unique users or active installations. The former templates URL redirects to the homepage.

### Policies and search metadata

Historical template purchase terms remain at `terms/`, `refunds/`, and `license/` and are marked noindex. Current repository licenses and hosted app terms are linked there. `trust/` and `privacy/` describe current offerings. Preserve historical purchase terms when updating current messaging. Keep `llms.txt`, homepage metadata and sitemap aligned with the current offerings.
