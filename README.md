# Book Collection Tracker

A modern, privacy-focused **Personal Library & Book Collection Manager** built with a clean Windows 11 desktop look. Runs as a standalone portable Windows `.exe` (no installation required), a Linux AppImage, or an offline-ready web app.

[![License: MIT](https://img.shields.io/badge/License-MIT-0173B2.svg)](LICENSE)
[![Release](https://img.shields.io/badge/Release-v2.0.0-FF7F00.svg)](https://github.com/Vojislav77/book-collection-tracker/releases/latest)
[![Electron](https://img.shields.io/badge/Desktop-Windows%2011%20Portable%20%2F%20Linux%20AppImage-005A8C.svg)](electron-builder.json)
[![React + TypeScript](https://img.shields.io/badge/React-TypeScript-00CDE2.svg)](package.json)

## Download

Get the latest prebuilt binary from [GitHub Releases](https://github.com/Vojislav77/book-collection-tracker/releases/latest):

- **Windows 11 / 10 (v2.0.0 Portable)**: Download **`Book-Collection-Tracker-Portable.exe`** and double-click to run — no installation required.
- **Linux (Previous Release)**: Download the `.AppImage` from Releases, mark it executable (`chmod +x`), and run.

## Screenshots

### Light Mode (Shelf Grid & Book Inspector)

![Book Collection Tracker Light Mode](docs/screenshot-light.png)

### Dark Mode (Sortable Table View)

![Book Collection Tracker Dark Mode](docs/screenshot-dark.png)

## Features

- **Windows 11 Desktop Experience** — Integrated Fluent titlebar with global quick search (`Ctrl+K`), left navigation rail, slide-in right book inspector, custom scrollbars, brand-matched modern icon, and instant **Light / Dark** mode toggle.
- **Dual Views (Shelf Grid & Table)** — Switch between a tactile 2:3 book cover shelf grid and a sortable data table with **inline cell editing** for title, author, publisher, and page count.
- **Book Inspector & Reading Metadata** — Edit full book records (title, author, category, publisher, cover type, language, page count, condition), plus **reading status** (`To Read`, `Reading`, `Completed`), **1–5 star ratings**, and **personal notes**.
- **Cover Image Management** — Click any cover frame to upload or replace a cover photo (automatically cropped and resized to `300x450` JPEG) with clean typographic covers when no photo is uploaded.
- **Smart Filtering & Navigation** — Filter instantly by format (`All books`, `Hardcovers`, `Paperbacks`, `Digital & other`), reading shelf, category, condition, and live search across titles, authors, and publishers.
- **Custom Options Manager & Undo** — Add, rename (propagating across all books), and safely delete custom categories, conditions, and cover types in a dedicated modal, backed by a 20-step **Undo history** (`Ctrl+Z`).
- **Offline ZIP Backup & Restore** — Export your entire library (`collection.csv` + `images/` folder) to a ZIP archive and restore it anytime using bundled `JSZip` (100% offline, with native Windows Save/Open dialogs in the desktop app and full compatibility with v1 exports).
- **100% Private & Local** — All data stays strictly on your device in `localStorage` (backwards-compatible with v1 `bookCollectionBooks` and `bookCollectionOptions`). No accounts, no tracking, no external servers.

## Running on Windows (Portable — No Installation Required)

1. Double-click **`Start Book Collection Tracker.bat`** in this folder (automatically launches `release/Book-Collection-Tracker-Portable.exe` if built, or starts Electron locally), or run:
   ```bash
   npm start
   ```

## Building the Standalone Portable `.exe` (Windows)

To package the app into a single standalone Windows executable (`release/Book-Collection-Tracker-Portable.exe`) with the embedded modern icon:

```bash
npm install
npm run build:portable
```

The resulting `release/Book-Collection-Tracker-Portable.exe` can be copied anywhere or uploaded to GitHub Releases — no installer needed.

## Linux AppImage

Previous releases also ship as a native Linux `.AppImage`. To run a downloaded AppImage:

```bash
chmod +x "Book Collection Tracker-*.AppImage"
./Book\ Collection\ Tracker-*.AppImage
```

To build a Linux AppImage from source on Linux:

```bash
npm install
npm run build:linux
```

## Running as a Web App

### Live Demo

[Click here to try Book Collection Tracker live](https://vojislav77.github.io/book-collection-tracker/)

### Local Web Build

You can also run or deploy the web frontend on its own:

```bash
npm install
npm run dev:vite       # Local dev server at http://localhost:5173
npm run build:renderer # Production static bundle in dist/
```

## Tech Stack

- **Desktop**: Electron 35 + `electron-builder` (Windows x64 Portable `.exe` & Linux AppImage)
- **Frontend**: React 18, TypeScript, Vite 6, Lucide Icons
- **Storage & Archives**: LocalStorage (backwards-compatible with v1 data), bundled `JSZip`

## License

This project is licensed under the [MIT License](LICENSE).

Copyright (c) 2026 Vojislav Korać
