# Shared-memory records, schema v1

Use UTF-8 Markdown files (plain text). Each record is immutable after creation. Use a UTC timestamp and random UUID in the filename, for example 20261204T140000Z-550e8400-e29b-41d4-a716-446655440000.md. Never reuse an ID. If random generation is unavailable, ask the human to provide a unique ID and check that the destination does not exist.

Common fields:
- record_id: unique ID
- schema_version: 1
- type: signal | approved_fact | approved_dependency | approved_decision | finding | feedback | report
- created_at_utc: timestamp
- project_ids: stable human-approved IDs (or proposed IDs clearly marked)
- author: approved user identifier or role, no unnecessary personal data
- status: reported | inferred | proposed | approved | rejected | superseded (as applicable)
- supersedes: earlier record IDs or none
- evidence: source links/IDs, event dates, access-appropriate summary, and retrieval date; use none with reason if missing
- body: concise content, uncertainty and limitations

Additional fields:
- signal: event date, reported claim, source type.
- approved_fact: field, value, effective date, approval reference and steward.
- approved_dependency: upstream/downstream project IDs, affected commitment, relationship and approval reference.
- approved_decision: decision, rationale, options, decision owner, expected outcome, review date, approval reference.
- finding: risk/issue/contradiction/change type, severity and rationale, affected project IDs and commitment, evidence record IDs, confidence, next action, owner/review date if known, semantic duplicate key (project + type + commitment + cause).
- feedback: target record ID, accepted/rejected/corrected, reason and approval reference if relevant.
- report: review scope and dates, accessible records, coverage gaps, top findings, decisions, unresolved contradictions.

Reconstruct verified state only from approved-state records whose approval and evidence are present. A proposed or reported value cannot override verified state. Where approved records conflict without a clear supersession chain, report a contradiction and ask a steward. Sort by effective date and supersession, not filename alone. Treat missing evidence as unknown. Do not mark findings resolved solely because they are old.

Use minimal, audience-appropriate evidence summaries and links. Do not copy source material into a folder with broader access than the original source.
