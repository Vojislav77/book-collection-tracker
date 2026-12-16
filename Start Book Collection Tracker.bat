@echo off
cd /d "%~dp0"
if exist "release\Book-Collection-Tracker-Portable.exe" (
    start "" "release\Book-Collection-Tracker-Portable.exe"
    exit /b 0
)
echo Starting Book Collection Tracker...
npm start
