# Telemetry selection

**Simulation (JDK 21).** Double-click simulate.cmd on Windows or run `java java/TelemetryDemo.java`. At 14 bytes, latest scores 6 and priority scores 7. Enable the critical anomaly and set 6 bytes to demonstrate overflow.

**A2/B2 comparison (Git, Node.js 22+, PowerShell).** Use a full clone. Run from the repository root:

~~~powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\compare.ps1 -CheckJava
~~~

The script extracts the [original comparison code](https://github.com/MuhammedZhumali/AI_Assignment_1/tree/2cb2606/tools) and submissions from Git history into a temporary folder. It runs six development cases and automatically includes ../eval-tests/final.json when available. Use -Suite for a different external path. Omit -CheckJava to run just A2 and B2.

[Experiment records](https://github.com/MuhammedZhumali/AI_Assignment_1/tree/2cb2606/experiments) · [A2](https://github.com/MuhammedZhumali/AI_Assignment_1/tree/exp-a2) · [B2](https://github.com/MuhammedZhumali/AI_Assignment_1/tree/exp-b2)
