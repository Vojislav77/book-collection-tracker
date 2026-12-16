import { app, BrowserWindow, dialog, ipcMain, Menu, nativeTheme, screen, shell } from 'electron';
import path from 'path';
import fs from 'fs';
import { execSync } from 'child_process';

let mainWindow: BrowserWindow | null = null;
let pendingTheme: 'light' | 'dark' | null = null;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      if (!mainWindow.isVisible()) mainWindow.show();
      mainWindow.focus();
    }
  });
}

app.setAppUserModelId('com.vojislav77.bookcollectiontracker');

function integrateAppImage(): void {
  if (process.platform !== 'linux') return;
  try {
    const appDir = process.env.APPDIR;
    if (!appDir) return;

    const iconSrc = path.join(
      appDir,
      'usr/share/icons/hicolor/512x512/apps/book-collection-tracker.png'
    );
    if (!fs.existsSync(iconSrc)) return;

    const home = process.env.HOME || '';
    const iconDir = path.join(home, '.local/share/icons/hicolor/512x512/apps');
    const iconDst = path.join(iconDir, 'book-collection-tracker.png');

    if (!fs.existsSync(iconDst)) {
      fs.mkdirSync(iconDir, { recursive: true });
      fs.copyFileSync(iconSrc, iconDst);
    }

    const desktopDir = path.join(home, '.local/share/applications');
    const desktopDst = path.join(desktopDir, 'book-collection-tracker.desktop');

    if (!fs.existsSync(desktopDst)) {
      fs.mkdirSync(desktopDir, { recursive: true });
      fs.writeFileSync(
        desktopDst,
        `[Desktop Entry]
Name=Book Collection Tracker
Exec=${process.execPath} --no-sandbox %U
Icon=book-collection-tracker
Type=Application
StartupWMClass=Book Collection Tracker
Categories=Office;
Comment=A modern personal library and book collection manager
`
      );
    }

    try { execSync('update-icon-caches ~/.local/share/icons/ 2>/dev/null', { timeout: 3000 }); } catch {}
    try { execSync('gtk-update-icon-cache ~/.local/share/icons/hicolor/ 2>/dev/null', { timeout: 3000 }); } catch {}
    try { execSync('update-desktop-database ~/.local/share/applications/ 2>/dev/null', { timeout: 3000 }); } catch {}
  } catch {}
}

function getTitleBarOverlay(theme: 'light' | 'dark') {
  if (theme === 'dark') {
    return {
      color: '#141920',
      symbolColor: '#F1F5F9',
      height: 40
    };
  }
  return {
    color: '#EBEEF3',
    symbolColor: '#1F2937',
    height: 40
  };
}

function applyWindowTheme(theme: 'light' | 'dark'): void {
  try {
    nativeTheme.themeSource = theme;
  } catch {}
  if (!mainWindow || mainWindow.isDestroyed()) return;
  try {
    mainWindow.setBackgroundColor(theme === 'dark' ? '#141920' : '#EBEEF3');
    if (process.platform === 'win32' && typeof mainWindow.setTitleBarOverlay === 'function') {
      mainWindow.setTitleBarOverlay(getTitleBarOverlay(theme));
    }
  } catch {}
}

function resolveIconPath(): string | undefined {
  const filename = process.platform === 'win32' ? 'icon.ico' : 'icon.png';
  const candidates = [
    path.join(__dirname, '..', 'assets', filename),
    path.join(process.resourcesPath || '', 'assets', filename)
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

function createWindow(): void {
  const isWin = process.platform === 'win32';
  const { width: workW, height: workH } = screen.getPrimaryDisplay().workAreaSize;
  const targetWidth = Math.min(1400, Math.max(960, workW - 24));
  const targetHeight = Math.min(980, Math.max(680, workH - 24));

  mainWindow = new BrowserWindow({
    width: targetWidth,
    height: targetHeight,
    minWidth: 960,
    minHeight: 620,
    title: 'Book Collection Tracker',
    icon: resolveIconPath(),
    backgroundColor: '#EBEEF3',
    autoHideMenuBar: true,
    show: false,
    ...(isWin
      ? {
          titleBarStyle: 'hidden' as const,
          titleBarOverlay: getTitleBarOverlay('light')
        }
      : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    }
  });

  Menu.setApplicationMenu(null);

  let shown = false;
  const revealWindow = () => {
    if (shown || !mainWindow || mainWindow.isDestroyed()) return;
    shown = true;
    mainWindow.show();
    if (pendingTheme) {
      applyWindowTheme(pendingTheme);
      pendingTheme = null;
    }
  };

  mainWindow.once('ready-to-show', revealWindow);
  mainWindow.webContents.once('did-finish-load', () => {
    setTimeout(revealWindow, 120);
  });
  setTimeout(revealWindow, 1500);

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

ipcMain.handle('window:set-theme', (_event, theme: 'light' | 'dark') => {
  if (!mainWindow || mainWindow.isDestroyed() || !mainWindow.isVisible()) {
    pendingTheme = theme;
    return;
  }
  applyWindowTheme(theme);
});

ipcMain.handle('dialog:save-zip', async (_event, defaultName: string, base64Data: string) => {
  if (!mainWindow) return { canceled: true };
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Export Book Collection',
    defaultPath: defaultName || 'book_collection.zip',
    filters: [{ name: 'ZIP Archive', extensions: ['zip'] }]
  });
  if (result.canceled || !result.filePath) {
    return { canceled: true };
  }
  const buffer = Buffer.from(base64Data, 'base64');
  fs.writeFileSync(result.filePath, buffer);
  return { canceled: false, filePath: result.filePath };
});

ipcMain.handle('dialog:open-zip', async () => {
  if (!mainWindow) return { canceled: true };
  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Import Book Collection',
    properties: ['openFile'],
    filters: [{ name: 'ZIP Archive', extensions: ['zip'] }]
  });
  if (result.canceled || !result.filePaths[0]) {
    return { canceled: true };
  }
  const filePath = result.filePaths[0];
  const buffer = fs.readFileSync(filePath);
  return {
    canceled: false,
    filePath,
    fileName: path.basename(filePath),
    base64Data: buffer.toString('base64')
  };
});

if (gotLock) {
  app.whenReady().then(() => {
    integrateAppImage();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
