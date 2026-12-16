import { contextBridge, ipcRenderer } from 'electron';

export interface DesktopAPI {
  isDesktop: boolean;
  platform: NodeJS.Platform;
  setTheme: (theme: 'light' | 'dark') => Promise<void>;
  saveZipFile: (
    defaultName: string,
    base64Data: string
  ) => Promise<{ canceled: boolean; filePath?: string }>;
  openZipFile: () => Promise<{
    canceled: boolean;
    filePath?: string;
    fileName?: string;
    base64Data?: string;
  }>;
}

const desktopAPI: DesktopAPI = {
  isDesktop: true,
  platform: process.platform,
  setTheme: (theme) => ipcRenderer.invoke('window:set-theme', theme),
  saveZipFile: (defaultName, base64Data) =>
    ipcRenderer.invoke('dialog:save-zip', defaultName, base64Data),
  openZipFile: () => ipcRenderer.invoke('dialog:open-zip')
};

contextBridge.exposeInMainWorld('desktopAPI', desktopAPI);
