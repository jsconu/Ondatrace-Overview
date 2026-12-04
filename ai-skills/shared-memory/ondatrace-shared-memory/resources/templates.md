# File templates

Create each file from its template during setup. Plain Markdown, UTF-8. Dates as YYYY-MM-DD.

## roster.md (workspace folder, leader only)

```
# Roster

leader: <name>, <work email>
backup_owner: <name, work email, or none>
updated: <date>

| PM | Work email | Folder | Projects | Status | Since | Access checked |
| --- | --- | --- | --- | --- | --- | --- |
| Priya Shah | priya@example.com | pm-priya-shah | ATLAS, ORION | active | 2026-12-04 | 2026-12-04 |
```

Status: invited, active, left. Keep people who left, with the date, for the record.

## settings.md (workspace folder, leader only)

```
# Workspace settings

excluded_topics: HR and performance; pay; health; legal matters; personal life; confidential agreements; <more>
share_up_rhythm: <e.g. before Monday's leadership meeting>
last_merge: <date>

## Views
- name: Portfolio view
  sections: leadership-decisions, at-a-glance, cross-project-risks, decisions-to-review, coverage
  projects: all
```

## portfolio-graph.md (workspace folder, leader only)

```
# Portfolio graph

updated: <date>

## Projects
| ID | Name | PM | State | Next key date | Main reason |
| --- | --- | --- | --- | --- | --- |

## Cross-project links
- L-1: <ATLAS> -> <ORION>: <what depends on what> (confirmed | inferred) — from: <item IDs>

## Items
### P-1 <short title>
- type: risk | issue | decision-needed | decision | contradiction | help-needed
- projects: <IDs>
- severity: high | medium | low — <reason>
- takeaway: <one or two sentences, no quotes>
- ask of leader: <if any>
- origin: <pm folder> <shared-up item ID>, <date shared>
- status: open | watching | closed (<date, reason>)
```

## context-graph.md (PM folder)

```
# Context graph: <PM name>

updated: <date>
allowed_sources:
- <Teams channel / SharePoint folder / Jira project / meeting series, with link>

## Projects
### ATLAS — <name>
- aliases: <other names>
- commitments: <milestone>: <date> (confirmed by <who>, <source link>)
- depends on: <project or team, what, by when>
- feeds: <who waits on this>

## Items
### A-1 <short title>
- type: signal | risk | issue | decision | contradiction
- project: ATLAS
- status: reported | inferred | confirmed | closed (<date>)
- severity: high | medium | low — <reason>
- detail: <what happened, may include short quotes from sources only the PM can read>
- evidence: <source links, dates>
- next step: <who does what by when>
- shared up: no | <shared-up item ID>

## Dashboard
sections: needs-you-now, dates, dependencies, decisions, recent, coverage
recent_days: 14
```

## shared-up.md (PM folder)

```
# Shared with the leader: <PM name>

Only items listed here are read by the leader's Claude. Each one was approved by <PM name>.

### S-1 <short title>
- shared: <date>
- project: ATLAS
- type: risk | issue | decision-needed | help-needed | update
- severity: high | medium | low — <reason>
- takeaway: <one or two sentences, no quotes, no names of people quoted>
- ask of leader: <if any>
- from: <context graph item ID>
- status: open | withdrawn (<date>) | resolved (<date>)
```

## notes-from-leader.md (PM folder)

```
# Notes from the leader

### N-1 <date>
- about: <S-ID or project>
- note: <decision, question or request>
```
