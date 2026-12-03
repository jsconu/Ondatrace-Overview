# Ondatrace — Program Intelligence Across Projects

**A product and architecture case study for open-source enterprise delivery intelligence.**

[Explore the open-source implementation](https://github.com/jsconu/ondatrace-delivery-agents) · [Try the fictional demo](https://ondatrace.com/try/) · [Design decisions](https://ondatrace.com/agent/#decisions) · [How I build with AI](AI_COLLABORATION.md)

**Status:** Ondatrace Delivery Agents are open source and the hosted app is open for sign-up at app.ondatrace.com. The demo illustrates intended workflows using fictional initiatives; it does not establish customer adoption, production reliability, or measured time savings.

Ondatrace starts with the messy systems where work already happens, organizes what they collectively say, and surfaces the few things across projects that deserve management attention.

It is designed for situations where the important conclusion does not live in one Jira issue, one status report, or even one project. A delivery change in one initiative may expose a launch elsewhere, consume a shared resource, contradict a stakeholder commitment, or create a decision that needs leadership attention.

## Case study at a glance

| Question | Design response |
| --- | --- |
| What problem is being addressed? | A change in one project can threaten commitments elsewhere without appearing in either project's status report. |
| What does the demo show? | A blocked Platform API deliverable affects Customer Launch and downstream Training & Enablement, while sources disagree on the launch date. |
| What should a leader receive? | The consequence, supporting evidence, conflicting signals, and a decision to resolve. |
| Where is the control boundary? | Models interpret and recommend; deterministic rules, organization boundaries, and explicit review govern consequential actions. |
| What do I own? | Product definition, domain model, prioritization, acceptance criteria, architecture review, and evaluation design. |
| What remains to validate? | Whether findings are accurate and useful with real project data, whether connectors work reliably in customer environments, and whether the workflow saves PMs and leaders time. |

## Source-first by design

Ondatrace should not require a team to build a pristine project model before it can help.

The intended first-use experience is:

**connect sources → discover work → resolve ambiguity → confirm structure → keep reconciling it**

If Jira calls something one name, email calls it another, and a meeting implies a dependency nobody
documented, Ondatrace should preserve those signals and propose the structure it thinks exists. Humans
confirm or correct the model instead of reconstructing the evidence by hand.

Those corrections should become durable organizational knowledge. If a reviewer confirms that
“Customer Portal,” “Portal Phase 2,” and “CX Portal” refer to the same initiative, Ondatrace remembers
those names when future signals arrive instead of repeatedly asking the same identity question.

## What Ondatrace is trying to do

Ondatrace connects project signals from tools such as Jira, email, chat, calendars, meetings, and documents, then maintains an evidence-backed view of execution over time.

The product is built to answer questions such as:

- What changed that actually matters?
- What other projects are affected?
- Which sources disagree?
- What decision or intervention is needed?
- What evidence supports that conclusion?
- What action is safe to take automatically?
- Did the eventual decision actually improve the situation?

## The management loop

```text
Execution signals
      |
      v
Evidence + source quality
      |
      v
Findings / proposed changes
      |
      v
Verified project state
      |
      v
Cross-project impact + contradictions
      |
      v
Management attention
      |
      v
Decision / bounded action
      |
      v
Outcome check
```

The important design choice is that **an LLM is not the authorization layer**. Models can interpret, explain, draft, and recommend. Deterministic rules, organization boundaries, policy, and explicit review decide what is allowed to happen.

## Current implementation

The implementation includes:

- organization-scoped authentication and access
- source connectors and normalized project signals
- deterministic status/risk logic with evidence provenance
- longitudinal state and material-change detection
- explicit project-to-project relationships
- cross-project impact propagation
- conflicting-signal detection
- a management Attention Queue
- proposed-change review inside the relevant attention item
- first-class decision history and outcome tracking
- human review boundaries around consequential changes
- recurring background work with failure isolation and LLM cost controls
- OAuth credential refresh/reconnect handling
- groundwork for treating humans, AI agents, and services as work actors

The open-source implementation is available in [Ondatrace Delivery Agents](https://github.com/jsconu/ondatrace-delivery-agents). This repository documents the product thesis, architecture choices, safety boundaries, and representative demo. The original development repository remains private.

## Representative demo

The focused demo uses three related initiatives:

**Platform API → Customer Launch → Training & Enablement**

A blocked API deliverable appears local at first. Ondatrace traces the dependency into the customer launch, then into the downstream training commitment. At the same time, two sources disagree about the intended launch date.

The Today experience surfaces:

1. the cross-project consequence,
2. the conflicting launch-date evidence,
3. the management decision that needs attention, and
4. a prior decision whose outcome still needs to be checked.

Try the [interactive demo](https://ondatrace.com/try/).

## Product thesis

Ondatrace is not intended to replace Jira, Smartsheet, Monday, or other systems of record.

Its thesis is that the missing layer is **management intelligence across those systems**: preserving evidence, connecting consequences, identifying disagreement, focusing scarce human attention, and closing the loop after decisions.

See the [product thesis](https://ondatrace.com/agent/#thesis) and [design decisions](https://ondatrace.com/agent/#decisions).

## How AI coding agents are used

AI coding agents generate a significant amount of implementation. That is explicit.

I own the product definition, domain model, prioritization, acceptance criteria, operating policies, architecture review, evaluation design, failure analysis, and the decision about whether generated implementation actually matches the intended behavior.

See [AI_COLLABORATION.md](AI_COLLABORATION.md).

## Status

Ondatrace Delivery Agents are open source ([jsconu/ondatrace-delivery-agents](https://github.com/jsconu/ondatrace-delivery-agents)), and the hosted app is open for sign-up. Implemented prototype capabilities and the fictional demo should be distinguished from results validated in customer environments.

## Maintaining the site

### AI skill downloads

The AI Skills page shows the total downloads of skill ZIP and Markdown assets across published
GitHub releases. The workflow checks both totals every 15 minutes and rebuilds Pages when counts change.
Open AI Skills pages refresh from the same published snapshot.
It also adds the use counts of the Agensi listings named in `AGENSI_LISTINGS` in the refresh
script. Each listing page embeds the same counter the Agensi creator dashboard shows as "Uses".
Listings still in review (not yet public) count as zero until they go live. Add new listings'
slugs there. If GitHub or a public Agensi page cannot supply an exact count, the last complete
snapshot stays visible.
The former templates URL redirects to the skills page.

### Store policies

The terms, refund policy, license and privacy notice (`terms/`, `refunds/`, `license/`,
`privacy/`) are copies of the sources in the pmo-agents repo (`templates/policies/`). Change the
source first, then update the page.
