# Reproduce the comparison from main

Use Node.js 22+ in the repository root. The development set is tracked. The evaluation files are supplied privately in the submission archive. Place eval-tests beside the repository.

~~~powershell
node tools/compare.mjs tests/dev/cases.json experiments/A2/select.mjs experiments/B2/select.mjs
node tools/compare.mjs ../eval-tests/final.json experiments/A2/select.mjs experiments/B2/select.mjs
node tools/compare.mjs ../eval-tests/final.json src/select.mjs
node --test tests/prototype.test.mjs tests/priority.test.mjs
~~~

Exit code 1 indicates at least one failed case. A2's size error is expected during comparison. The final two commands check the corrected B2 integration. For details see [results](../experiments/results.md).

## Java simulation (JDK 21)

~~~powershell
.\simulate.cmd
.\simulate.cmd 14
.\simulate.cmd 6 --critical
node tools/check-java.mjs ../eval-tests/final.json
~~~

On other platforms use java java/TelemetryDemo.java for the interactive view. The checker sends classified inputs to Java and compares selected indices and overflow with the integrated JavaScript selector and expected answers.
