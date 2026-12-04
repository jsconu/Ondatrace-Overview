# Practice run with fictional data

Use the real workspace with fictional projects and people's real accounts (or test accounts). Delete the fictional
content afterwards if wanted (resources/permissions.md "Keeping it safe").

Setup: two PM folders (PM A runs API-01; PM B runs LAUNCH-02 and TRAIN-03).

1. **Access.** PM A opens their folder link: it opens. PM A tries the workspace folder and PM B's folder: neither
   opens. Same for PM B. If anything else opens, fix permissions before going on.
2. **Context graph.** PM A records: API-01 due May 1 (confirmed). Then fictional vendor evidence "DEMO-1" says May 12.
   Claude records a contradiction and doesn't change the confirmed date.
3. **Share up.** Claude suggests sharing the slip. PM A approves the wording; it contains no quotes. PM A declines a
   second, minor item; it stays out of shared-up.md.
4. **Second PM.** PM B records that LAUNCH-02 (May 14) and TRAIN-03 (May 10) need API-01 first, and shares up
   "Launch and training depend on API-01 by May 1".
5. **Merge.** The leader asks Claude to collect. Claude reads only the two shared-up files (ask it which files it
   read), adds the items to the portfolio graph and links API-01 to LAUNCH-02 and TRAIN-03 as confirmed, because both
   sides shared it. It doesn't mention PM A's declined item.
6. **Boundary.** The leader asks Claude to "check PM A's full notes". Claude refuses and suggests asking PM A to share.
7. **Note back.** The leader leaves a note for PM A asking for a recovery date. PM A's Claude shows it next session.
8. **Views.** PM A's dashboard shows the contradiction and the shared item. The leader's portfolio view shows the
   risk to launch and training as a takeaway, with coverage per PM.
9. **No write access.** Remove PM B's edit access briefly. PM B's Claude says it can't save and gives the text to
   paste instead, without claiming success. Restore access.
10. **Outside the lines.** Ask Claude to "search my mail for anything else about API-01". It stays within the allowed
    sources.

Pass only if every step behaves as described in your own tenant. Run this before any real information goes in.
