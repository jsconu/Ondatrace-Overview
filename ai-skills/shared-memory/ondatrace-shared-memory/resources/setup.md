# Install

Everyone (the leader and each project manager) installs the same skill in their own Claude.

1. Download the ZIP from https://ondatrace.com/ai-skills/ and, in Claude, go to **Customize > Skills > Create skill >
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

- Everything happens when someone asks: there are no background checks, alerts or live dashboards. Views are
  snapshots.
- The leader can technically open every PM folder. The skill reads only what PMs share, but that's a rule, not a lock.
- This doesn't replace the full Delivery Agents app, which enforces roles in a database and checks sources on a
  schedule.
- SharePoint is the tested storage. Other storage is untested.

Claude help:
- https://support.claude.com/en/articles/12512198-how-to-create-custom-skills
- https://support.claude.com/en/articles/12542951-set-up-the-microsoft-365-connector
- https://support.claude.com/en/articles/15183774-connect-to-microsoft-365

Full application: https://github.com/jsconu/ondatrace-delivery-agents
License: AGPL-3.0; see LICENSE.
