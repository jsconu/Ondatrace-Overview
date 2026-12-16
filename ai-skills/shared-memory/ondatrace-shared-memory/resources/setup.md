# Install

Everyone (the leader and each project manager) installs the same skill in their own Claude.

1. Download the ZIP from https://ondatrace.com/#ondatrace and, in Claude, go to **Customize > Skills > Create skill >
   Upload a skill**. Turn the skill on. Your organization must allow custom skills and code execution and file creation.
2. Connect your organization's approved Microsoft 365 connector. Saving to SharePoint needs write tools turned on by
   your admin; without them, Claude gives you the text to paste in yourself. Don't widen anyone's access just to make
   the skill work.
3. Start a new chat:
   - **Leader:** "Set up Ondatrace shared memory for my PMO." Claude walks you through the roster, the SharePoint site,
     the folders (Claude can create them, or you can), the permissions, a practice run and your portfolio view.
   - **Project manager:** "Start my Ondatrace project folder: <the link your leader sent>." Claude checks your access,
     builds your context graph with you and sets up your dashboard.

Don't use real company information until your organization's AI and data policies allow this. Your AI provider and
storage provider process the data; the skill sends nothing to Ondatrace.

## Good to know

- Reviews can run on a schedule through Claude's scheduled tasks (below). They read and draft; nothing is saved or
  shared until you approve it. There are no alerts or live dashboards, and views are snapshots.
- The leader can technically open every PM folder. The skill reads only what PMs share, but that's a rule, not a lock.
- SharePoint is the tested storage. Other storage is untested.

## Set up your scheduled runs

Scheduled tasks need a paid Claude plan, and on Team and Enterprise plans an owner can turn them off. Each run uses
your own Claude plan, connectors and this skill. Set each one up once, after your first session:

- **Project manager:** a weekday morning task: "Use the Ondatrace shared memory skill to run my morning review for
  my project folder: <your folder link>."
- **Leader:** a weekly task before your leadership meeting: "Use the Ondatrace shared memory skill to run my weekly
  collection for the workspace: <workspace link>."

Open the run when it finishes, review the numbered changes and approve the ones you want saved or shared.

Claude help: https://support.claude.com/en/articles/13854387-schedule-recurring-tasks-in-claude-cowork

## Compared with the Delivery Agents app

Included, and working the same way:
- Capturing updates from notes, emails and transcripts, with where each came from (agents/capture.md)
- Finding and organising your sources (agents/discover.md)
- Project status with the same rules: off track, at risk, can't tell, on track (agents/status.md)
- Risk checks: dependency chains, float, ownerless or blocked work, scope creep, reopened work, repeated slips
  (agents/risk.md)
- Insights: what to act on now, one per concern, remembered across sessions (agents/insights.md)
- Proposed changes with the downstream check, contradictions, decisions, outcomes and follow-through
  (agents/decisions.md)
- Look again, snooze, date checks, forecasts and drafted messages or meetings (agents/follow-ups.md)
- Weekly status, leader summary and retrospective (agents/reports.md)
- The people side on every next step, coaching on request, and outside changes on request (agents/guidance.md)
- PM dashboards and leader portfolio views (views.md)
- Learning from corrections: working rules each person approves, kept in their own file (agents/learning.md)

Reworked for a shared folder:
- Roles are folder permissions the leader sets. The skill follows the rules; the storage enforces them.
- "Today" is a list Claude gives at the start of each session and each scheduled run, not a page that updates by
  itself.
- Scheduled checks run through Claude's scheduled tasks instead of a server, and wait for approval before saving.
- Dashboards are snapshots made when asked.

Not included:
- Alerts
- Sending messages or writing back to other tools (Claude drafts; you send)
- One-click connectors and automatic imports (Claude reads what its connectors and your folder allow)
- Live dashboards, scores and badges, and support cases

Claude help:
- https://support.claude.com/en/articles/12512198-how-to-create-custom-skills
- https://support.claude.com/en/articles/12542951-set-up-the-microsoft-365-connector
- https://support.claude.com/en/articles/15183774-connect-to-microsoft-365

Full application: https://github.com/jsconu/ondatrace-delivery-agents
License: AGPL-3.0; see LICENSE.

Private six-category delivery leadership coaching and project-relevant industry watch are available on request in resources/agents/guidance.md. Industry research requires the assistant's web search; neither uses a server-side model or runs as part of a scheduled run.
