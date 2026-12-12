# Context and correctness in AI-assisted telemetry selection

Working report. Fill the bracketed fields from the actual runs before submission.

## Project description

A short downlink may have capacity for fewer measurements than a spacecraft has recorded. The prototype models one downlink contact with variable-size numeric telemetry records from registered satellites. The inputs are synthetic.

The initial policy transmits the most recent records. The experimental feature gives critical anomalies priority and maximises the aggregate anomaly score in the remaining capacity. The research question concerns the correctness of AI-generated implementations of this feature under two context conditions.

## Requirements and acceptance criteria

The eight criteria in docs/requirements.md were supplied by the author after an earlier prototype draft. They define the revised task before the comparative sessions. The expected outputs of the development cases are recorded in docs/test-cases.md. Include the frozen evaluation cases and their expectations in the submission after both sessions.

## Project context and prototype

The input component checks the registry, validates the parameter schema and scores admissible measurements. The latest-first baseline and report share the five-byte header rule. At B=14 the baseline selects thermal (score 6); the reference optimum uses voltage and current (8+6 bytes, score 7).

## Experimental setup

The independent variable is the supplied project context. A receives the task, formulas and interface. B receives the same task plus selected prototype files and development cases. The working hypothesis is that examples and surrounding code may improve first-response correctness. Both sessions must use the same model, interface, starting version and evaluation suite. Record model, settings, base revision, actual attachments, dates and timing procedure here: [fill from logs].

Each first response is retained before corrections. The same external evaluator checks the selected identifiers and their order, budget accounting, scores, rejection reasons and critical overflow flags. Report first-pass correctness before examining the effects of repairs.

## Results and discussion

[Insert the actual comparative table and chart. TPR = 100 × passed / total. ND counts distinct diagnosed defects. TDT is the sum of implementation, verification and correction time in minutes.]

[Explain which cases distinguished the solutions, the underlying defect causes, differences in time, and which supplied context elements plausibly mattered. Record ties and uncertainty. A single response per condition does not separate the context effect from variability between generations.]

## Conclusion

[Summarise the measured outcome, justify the selected implementation, report its post-integration test results, and state which conclusions depend on the synthetic single-contact, variable-size record setting.]
