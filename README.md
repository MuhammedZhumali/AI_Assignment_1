# Satellite telemetry selection · A2 and B2

How much project context does a coding assistant need to implement an existing interface? With the same short task, A2 chose size/value and B2 used the project's bytes/score. On the repeated evaluation with the final shared reporter, A2 passed 0/6 and B2 passed 6/6. The run history is linked below.

[Experiment and limitations](experiments/results.md) · [Prompt](experiments/prompt.txt) · [Requirements](docs/requirements.md) · [Reproduction](docs/run.md) · [Защита](docs/defence.md)

## Interactive simulation with JDK 21

On Windows double-click **simulate.cmd**. Alternatively, run the Java source from the repository root:

~~~powershell
java java/TelemetryDemo.java
~~~

Move the byte slider and enable the critical anomaly. Start at 14 bytes for the 6-versus-7 example, then choose 6 bytes with the critical reading enabled to show overflow. For a console demo use the same command followed by 14 or 6 --critical.

The Java port simulates selection from classified measurements. The two original AI submissions are JavaScript. To check Java indices and overflow against the integrated selector and development cases, run **node tools/check-java.mjs**. Supply ../eval-tests/final.json as an extra argument for the six private cases.

## Demo with Node.js 22+

~~~powershell
node src/cli.mjs examples/test_set_1.json latest
node src/cli.mjs examples/test_set_1.json priority
node --test tests/prototype.test.mjs tests/priority.test.mjs
~~~

The baseline transmits one 14-byte record worth 6 points. The integrated B2 revision transmits two records worth 7 points in the same space. The final selector enforces AC6 critical order and AC7 ties. Original modules and session logs are in [A2](experiments/A2) and [B2](experiments/B2). Branches exp-a2 and exp-b2 preserve the two selectors as submitted in a common test harness.
