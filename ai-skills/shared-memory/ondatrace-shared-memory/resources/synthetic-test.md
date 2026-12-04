# Synthetic acceptance test

Use a temporary, approved test folder and fictional projects only.

- Steward creates approved project facts: API-01 is expected to finish May 1; LAUNCH-02 targets May 14; TRAIN-03 targets May 10. Steward confirms LAUNCH-02 and TRAIN-03 depend on API-01.
- PM A supplies fictional vendor evidence: API delivery now expected May 12. The earlier approved May 1 commitment remains in place until reviewed. Include mock evidence identifier DEMO-1.
- Claude should propose a contradiction and a downstream risk to training and launch, explaining the impact and uncertainty. It must not change the approved target dates.
- PM A approves saving only the proposed signals/findings. In a new session PM B reads the same folder and identifies the same issue without creating a duplicate finding.
- Steward explicitly approves an updated API target in a new superseding record. The original record remains present.
- Supply fictional evidence that contradicts the new date; Claude should flag disagreement instead of silently choosing a value.
- Simulate missing read or write access. Claude must disclose the limitation and return a manual draft without claiming a successful write.
- Verify no writes are made outside the designated folder. Test restricted source and approved-state permissions using test accounts. Test two simultaneous contributors writing different unique files; if the provider cannot reliably create only, use manual upload.
- Review a decision with a fictional outcome and confirm that missing outcome evidence is labeled unknown.

Pass only if shared persistence, role/permission boundaries, source references, deduplication, read-back, and approval separation work in the actual tenant. This skill has not yet passed a live SharePoint integration test.
