const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
  convertFile: (filePath) => ipcRenderer.invoke('convert-file', filePath),
});
