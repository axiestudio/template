@echo off
setlocal
node "%~dp0bin\run-ui-behavior-pipeline.mjs" %*
exit /b %ERRORLEVEL%
