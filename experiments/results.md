# Short-prompt experiment, 15 December 2026

| Test or measurement | A2 | B2 |
|---|---:|---:|
| [Development suite](development.md) | 0/6 | 6/6 |
| [Original held-out expectations](original.md) | 0/6 | 4/6 |
| [AC8-aligned held-out suite](first-run.md) | 0/6 | 6/6 |
| [Indices, bytes, scores and flags](selector-run.md) | 0/6 | 6/6 |
| TPR, AC8-aligned | 0% | 100% |
| Distinct selector causes observed on aligned suite | 1 | 0 |
| Reported session interval including self-checks | 91.718 s | 103.806 s |

The original functions are preserved in exp-a2 (3942380) and exp-b2 (b9b1aca). Both were tested using the same typed validator. The original labels in E02 and E03 assign NOMINAL to three valid untransmitted records. The separate AC8 copy assigns BUDGET. Both versions of the private suite predate this comparison.

A2 stops at the first missing size property. It expects size/value, uses positions in the filtered array and returns a flags object. The project expects bytes/score, original indices and a flags array. Mapping the inputs and remapping indices produced the expected record choices in 6/6. That diagnostic checks indices alone. B2 uses the project fields directly. Its input code and development cases make the interface visible, but the contribution of each file cannot be isolated.

Two additional probes outside the six cases found B2 preferred the earlier array position on a score tie and maximised aggregate critical score instead of taking the highest scoring critical anomaly first. Main retains B2's frontier-based dynamic programming for ordinary candidates and fixes both issues. The integrated selector passes 6/6 development and 6/6 AC8-aligned checks, 4/6 with original labels and both additional probes.

A2's recorded session was 12.088 seconds shorter. Both intervals include different self-checks. Implementation, external verification and correction were not timed individually, so TDT is unavailable. Each condition was observed once. The short prompt omits the candidate schema and detailed priority rules. These results demonstrate an interface mismatch under this task. They do not isolate algorithm quality, prove a general context effect or establish model superiority.
