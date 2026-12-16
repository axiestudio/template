@echo off
setlocal
node "%~dp0bin\corbi-browser.mjs" %*
exit /b %ERRORLEVEL%
