# Setup and onboarding (experimental v0.1)

1. Download the ZIP and upload it in Claude under Customize > Skills > Create skill > Upload a skill. Enable the skill. Your organization must allow custom skills and code execution/file creation.
2. Connect the organization-approved Microsoft 365 connector, if available. SharePoint writes require admin-enabled write tools and your own edit permission. Do not expand permissions just to make this skill work.
3. Create or designate a dedicated, access-controlled team folder. Ask the workspace owner to create the structure below; use Claude only if its available tools actually support the operation and the owner approves the preview.
4. Ask Claude: "Initialize Ondatrace shared memory in [exact folder link]. Use synthetic data only until I approve live use. Check read and create-only write capability first." If an exact folder cannot be enumerated or verified, stop. If folder creation is not supported, ask the owner to create folders manually.
5. Run the synthetic test in resources/synthetic-test.md with two consenting test users and fresh chats. Verify both users read the same records; verify an unauthorized account cannot read restricted records. Verify duplicate handling and the manual-upload fallback. Remove fictional test files manually after the test, if desired.
6. Share the identical skill with approved colleagues. Give them the same workspace link and ask them to run a review whenever needed. Enterprise admins can provision skills if permitted. Assign a steward and use SharePoint permissions to restrict the approved-state folder to reviewers. Keep source systems as systems of record.
7. Use version history, retention, access review and backups under your organization's policy. Do not share the folder with external users or use broad access links.

## Suggested structure

- workspace.md: workspace ID, purpose, allowed project scope, allowed source categories, folder paths, human steward role, record schema version (1).
- signals/: append-only evidence summaries and source references.
- approved-state/: human-approved project facts, milestones, relationships and decisions (restricted write access).
- findings/: append-only proposed risks, issues, contradictions and changes.
- feedback/: corrections and accept/reject decisions.
- reports/: dated portfolio reviews.

One file per record, no shared mutable index required. If a connector cannot reliably enumerate recent records, have the user supply the relevant files or use a manually maintained index; identify coverage limits. Start with a few related projects. This is not equivalent to the full application's deterministic validation, database transactions, access enforcement, dashboards or background worker.

Do not use real company information until the organization's AI and data policies allow this workflow. The AI provider and storage provider still process data. The skill does not send anything to Ondatrace. Other providers and folder types are untested.

Claude references:
- https://support.claude.com/en/articles/12512198-how-to-create-custom-skills
- https://support.claude.com/en/articles/12542951-set-up-the-microsoft-365-connector
- https://support.claude.com/en/articles/15183774-connect-to-microsoft-365

Full application: https://github.com/jsconu/ondatrace-delivery-agents
License: AGPL-3.0; see LICENSE.
