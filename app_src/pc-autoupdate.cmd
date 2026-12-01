@echo off
rem White City: install the update watcher. After this, the game opens by itself on this PC whenever a new version goes live.
set "D=%APPDATA%\WhiteCity"
if not exist "%D%" mkdir "%D%"
powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-WebRequest https://amitagiv.github.io/white-city/pc-watch.ps1 -UseBasicParsing -OutFile $env:APPDATA\WhiteCity\pc-watch.ps1"
if not exist "%D%\pc-watch.ps1" (echo Download failed - check the internet connection. & pause & exit /b 1)
set "S=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\white-city-updates.vbs"
> "%S%" echo CreateObject("WScript.Shell").Run "powershell -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File ""%D%\pc-watch.ps1""", 0, False
start "" wscript "%S%"
echo.
echo Done! White City will open by itself every time a new version is published.
echo (To stop it: delete white-city-updates.vbs from the Startup folder: Win+R, shell:startup)
pause
