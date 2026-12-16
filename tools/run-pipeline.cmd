@echo off
setlocal
node "%~dp0bin\run-pipeline.mjs" %*
exit /b %ERRORLEVEL%
