const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

function integrateAppImage() {
    try {
        const appDir = process.env.APPDIR;
        if (!appDir) return;

        const iconSrc = path.join(appDir, 'usr/share/icons/hicolor/512x512/apps/book-collection-tracker.png');
        if (!fs.existsSync(iconSrc)) return;

        const iconDir = path.join(process.env.HOME, '.local/share/icons/hicolor/512x512/apps');
        const iconDst = path.join(iconDir, 'book-collection-tracker.png');

        if (!fs.existsSync(iconDst)) {
            fs.mkdirSync(iconDir, { recursive: true });
            fs.copyFileSync(iconSrc, iconDst);
        }

        const desktopDir = path.join(process.env.HOME, '.local/share/applications');
        const desktopDst = path.join(desktopDir, 'book-collection-tracker.desktop');

        if (!fs.existsSync(desktopDst)) {
            fs.mkdirSync(desktopDir, { recursive: true });
            fs.writeFileSync(desktopDst, `[Desktop Entry]
Name=Book Collection Tracker
Exec=${process.execPath} --no-sandbox %U
Icon=book-collection-tracker
Type=Application
StartupWMClass=Book Collection Tracker
Categories=Office;
Comment=A lightweight application for organizing and managing your personal book library
`);
        }

        try { execSync('update-icon-caches ~/.local/share/icons/ 2>/dev/null', { timeout: 3000 }); } catch (e) {}
        try { execSync('gtk-update-icon-cache ~/.local/share/icons/hicolor/ 2>/dev/null', { timeout: 3000 }); } catch (e) {}
        try { execSync('update-desktop-database ~/.local/share/applications/ 2>/dev/null', { timeout: 3000 }); } catch (e) {}
    } catch (e) {}
}

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 1270,
        minWidth: 800,
        minHeight: 600,
        title: 'Book Collection Tracker',
        icon: path.join(__dirname, 'favicon.png'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true
        },
        autoHideMenuBar: true,
        show: false
    });

    mainWindow.loadFile('index.html');

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

app.whenReady().then(() => {
    integrateAppImage();
    createWindow();
});
