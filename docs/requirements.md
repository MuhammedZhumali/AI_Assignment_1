# Telemetry downlink selection

| ID | Verifiable acceptance criterion |
|---|---|
| AC1 | Each record contains satellite_id, timestamp, parameter and value. Reject a satellite absent from satellites.json as UNKNOWN_SATELLITE. |
| AC2 | schema.json specifies numeric type, size_bytes, weight, critical, nominal and both ranges. Reject unknown parameters as UNKNOWN_PARAMETER; reject nonnumeric values, booleans and NaN as INVALID_TYPE; continue the batch. Validate the schema before records: phys_min ≤ op_min < nominal < op_max ≤ phys_max. Equality with either operating limit is an INVALID_SCHEMA configuration error. |
| AC3 | Physical bounds are inclusive. For voltage on [0,40], reject −500 as OUT_OF_RANGE and accept 40. |
| AC4 | Operating bounds are inclusive. Inside them classify NOMINAL, score 0. Otherwise classify ANOMALY with score weight × abs(value − nominal) / abs(limit − nominal), choosing the exceeded operating limit. With weight 2, nominal 28 and limits [24,32], values 32,34,20 score 0,3,4 (tolerance 0.001). |
| AC5 | Record size is 5 header bytes plus size_bytes. Never exceed budget B. With B=0 or empty input select nothing without error. |
| AC6 | Select critical anomalies first. If their combined size exceeds B, consider them in descending score order, take those that fit and set BUDGET_EXCEEDED_BY_CRITICAL. |
| AC7 | Maximise total ordinary score in the remaining bytes. Break ties by earlier timestamp and then parameter. In examples/test_set_1.json, B=14 and the optimum is 7. Score 6 costs 14 bytes alone; scores 4 and 3 cost 8+6 bytes. |
| AC8 | Report selected, dropped (valid but unselected), rejected, bytes used and budget. Every non-selected input has one reason from UNKNOWN_SATELLITE, UNKNOWN_PARAMETER, INVALID_TYPE, OUT_OF_RANGE, BUDGET. Counts partition the input. |

Protocol details for ambiguous cases (coordinator decisions): see experiments/prompt.txt for equal scores, identical keys, zero-score records and oversized critical records. The baseline uses latest-first selection. Only the experimental module solves AC6–AC7. The earlier OFF-based prototype preceded receipt of these author-supplied criteria; the revised protocol starts at the corresponding Git revision.
