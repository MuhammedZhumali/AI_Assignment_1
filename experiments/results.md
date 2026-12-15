# Short-prompt experiment, 15 December 2026

| Test or measurement | A2 | B2 |
|---|---:|---:|
| [Development suite](development.md) | 0/6 | 6/6 |
| [Initial run, final.json](original.md) | 0/6 | 4/6 |
| [Repeat run, same final.json](ac8-rerun.md) | 0/6 | 6/6 |
| [Indices, bytes, scores and flags](selector-run.md) | 0/6 | 6/6 |
| TPR on repeat evaluation | 0% | 100% |
| Distinct selector causes observed on repeat evaluation | 1 | 0 |
| Reported session interval including self-checks | 91.718 s | 103.806 s |

The original functions are preserved in exp-a2 (3942380) and exp-b2 (b9b1aca). Both were tested using the same typed validator. The first run used the earlier shared reporter. The repeat used the final reporter on the same final.json (SHA-256 06A7183D19E1EE456B50FB648F191F06E42CF4B12ECD617716830433D4A9B240). Both selector submissions are preserved.

A2 stops at the first missing size property. It expects size/value, uses positions in the filtered array and returns a flags object. The project expects bytes/score, original indices and a flags array. Mapping the inputs and remapping indices produced the expected record choices in 6/6. That diagnostic checks indices alone. B2 uses the project fields directly. Its input code and development cases make the interface visible, but the contribution of each file cannot be isolated.

Two additional probes outside the six cases found B2 preferred the earlier array position on a score tie and maximised aggregate critical score instead of taking the highest scoring critical anomaly first. Main retains B2's frontier-based dynamic programming for ordinary candidates and fixes both issues. The integrated selector passes 6/6 development and 6/6 original evaluation checks on repeat evaluation and both additional probes.

A2's recorded session was 12.088 seconds shorter. Both intervals include different self-checks. Implementation, external verification and correction were not timed individually, so TDT is unavailable. Each condition was observed once. The short prompt omits the candidate schema and detailed priority rules. These results demonstrate an interface mismatch under this task. They do not isolate algorithm quality, prove a general context effect or establish model superiority.

## Java simulation

The standalone Swing demo was added after the experiment. It compares latest and priority selection on classified records. On all 12 cases the Java priority algorithm reproduced the expected indices and overflow flags using inputs classified by the common JavaScript pipeline. The Java port is outside the measured generation intervals.
