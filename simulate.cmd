@echo off
setlocal
cd /d "%~dp0"
set "DEMO_JAVA=java"
if exist "%ProgramFiles%\Java\latest\jdk-21\bin\java.exe" set "DEMO_JAVA=%ProgramFiles%\Java\latest\jdk-21\bin\java.exe"
if exist "%JAVA_HOME%\bin\java.exe" set "DEMO_JAVA=%JAVA_HOME%\bin\java.exe"
"%DEMO_JAVA%" -Dfile.encoding=UTF-8 java\TelemetryDemo.java %*
if errorlevel 1 pause
