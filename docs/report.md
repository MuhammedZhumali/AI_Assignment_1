# Context and correctness in AI-assisted telemetry selection

Working report. Fill the bracketed fields from the actual runs before submission.

## Project description

A short downlink may have capacity for fewer measurements than a spacecraft has recorded. This prototype models one contact, one OFF command, and fixed-size measurement records. A timestamp identifies each measurement. The prototype returns record identifiers for transmission. It uses synthetic timestamps and does not estimate spacecraft health or demonstrate performance on flight telemetry.

The initial policy transmits the most recent records. The experimental feature selects measurements near an OFF command, which could help a ground operator inspect conditions near a command transition. The research question concerns the correctness of AI-generated implementations of this feature under two context conditions.

## Requirements and acceptance criteria

[Insert the author's independently formulated criteria, frozen before the experiment, and their mapping to checks. Document the actual chronology of AI assistance.] The expected outputs of the development cases are recorded in docs/test-cases.md. Include the frozen evaluation cases and their expectations in the submission after both sessions.

## Project context and prototype

The input component parses JSON and validates measurement identifiers. The capacity component computes floor(bytes / recordBytes). The baseline selector orders identifiers chronologically and keeps the latest records that fit. The command-line interface connects these components. In the supplied example the contact holds 17 bytes, each record occupies 8 bytes, and the baseline returns timestamps 11 and 16. One byte remains unused.

## Experimental setup

The independent variable is the supplied project context. A receives the task, formulas and interface. B receives the same task plus selected prototype files and development cases. The working hypothesis is that examples and surrounding code may improve first-response correctness. Both sessions must use the same model, interface, starting version and evaluation suite. Record model, settings, base revision, actual attachments, dates and timing procedure here: [fill from logs].

Each first response is retained before corrections. The same external evaluator checks the selected identifiers and their order, or the expected exception. Report first-pass correctness before examining the effects of repairs.

## Results and discussion

[Insert the actual comparative table and chart. TPR = 100 × passed / total. ND counts distinct diagnosed defects. TDT is the sum of implementation, verification and correction time in minutes.]

[Explain which cases distinguished the solutions, the underlying defect causes, differences in time, and which supplied context elements plausibly mattered. Record ties and uncertainty. A single response per condition does not separate the context effect from variability between generations.]

## Conclusion

[Summarise the measured outcome, justify the selected implementation, report its post-integration test results, and state which conclusions depend on the synthetic single-command, fixed-record setting.]
