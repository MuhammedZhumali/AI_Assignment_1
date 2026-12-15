# Satellite telemetry selection · A2 and B2

How much project context does a coding assistant need to implement an existing interface? With the same short task, A2 chose size/value and B2 used the project's bytes/score. The unchanged selectors passed 0/6 and 6/6 respectively on the AC8-aligned evaluation set. With the original reason labels the results were 0/6 and 4/6.

[Experiment and limitations](experiments/results.md) · [Prompt](experiments/prompt.txt) · [Requirements](docs/requirements.md) · [Reproduction](docs/run.md) · [Защита](docs/defence.md)

## Demo with Node.js 22+

~~~powershell
node src/cli.mjs examples/test_set_1.json latest
node src/cli.mjs examples/test_set_1.json priority
node --test tests/prototype.test.mjs tests/priority.test.mjs
~~~

The baseline transmits one 14-byte record worth 6 points. The integrated B2 revision transmits two records worth 7 points in the same space. The final selector enforces AC6 critical order and AC7 ties. Original modules and session logs are in [A2](experiments/A2) and [B2](experiments/B2). Branches exp-a2 and exp-b2 preserve the two selectors as submitted in a common test harness.
