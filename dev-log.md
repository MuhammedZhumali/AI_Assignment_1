# Development log

Codex sessions on 15 December 2026. The two approaches used here were code generation and review through tests. Exact model settings were not recorded in the session files.

| Task | Criteria | Context | Recorded time | Findings and verification |
|---|---|---|---|---|
| Prototype | AC1–AC5, AC8 | Requirements, registry, schema | Unmeasured | Classifier, byte checks, latest-first baseline and report |
| Generate A2 | AC5–AC8 | Short task | 91.718 s including internal checks | Interface mismatch; 0/6 on aligned suite |
| Generate B2 | AC5–AC8 | Short task, source, registry, schema, development cases | 103.806 s including internal checks | 6/6 on aligned suite; additional AC6 and AC7 probes failed |
| Review and integrate B2 | AC6–AC8 | Both outputs and evaluation logs | External check and correction intervals unavailable | Fixed priority and ties; 7/7 component and regression tests, 6/6 aligned cases |

See [timing A2](experiments/A2/timing.md), [timing B2](experiments/B2/timing.md) and [results](experiments/results.md).
| Revise AC8 | AC8 | Shared report and D03 | Unmeasured | Dropped nominal records use NOMINAL, anomalies use BUDGET. Original final.json rerun A2 0/6, B2 6/6. Integrated code passes 8/8 unit and regression checks. |
| Post-experiment Java simulation | AC5–AC7 | Integrated selection logic and classified records | Outside experiment | Checked 12 index sets and overflow flags; exercised slider and critical checkbox in a headless Swing test |
