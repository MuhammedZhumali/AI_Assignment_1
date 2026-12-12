# Priority selection of satellite telemetry

The two first responses tied on development cases (6/6 each) and on the isolated held-out selector checks (6/6 each). In the original end-to-end run both scored 0/6 because the shared validator rejected the held-out numeric schema before invoking either selector.

After integration the validator supports number, float and integer-only int fields. Both implementations pass 4/6 with the original expectations. Two cases specified NOMINAL as a drop reason; AC8 requires BUDGET for an untransmitted valid record. With three reason labels aligned in a separate expectation set, both complete pipelines pass 6/6. The original suite and first-response branches are retained.

The integrated version uses B because it detects critical overflow using remaining capacity. The experiment provides no measured correctness advantage for either context. Observed session durations were 49 and 47 seconds; the internally recorded implementation intervals were 29 and 32 seconds. Per-variant total development time was not recorded.

See the [comparison and post-integration results](../experiments/results.md), [acceptance criteria](requirements.md) and [live demo](defence.md). The private Word reports include both development and held-out test descriptions.
