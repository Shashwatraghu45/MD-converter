const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const { marked } = require('marked');

const isDev = process.env.NODE_ENV === 'development';

function createWindow() {
  const win = new BrowserWindow({
    width: 700,
    height: 550,
    resizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    title: 'MD to PDF Converter',
    autoHideMenuBar: true,
  });

  if (isDev) {
    win.loadURL('http://localhost:5173');
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// Open a file picker dialog and return the selected file path
ipcMain.handle('open-file-dialog', async () => {
  const result = await dialog.showOpenDialog({
    filters: [{ name: 'Markdown Files', extensions: ['md', 'markdown'] }],
    properties: ['openFile'],
  });
  if (result.canceled || result.filePaths.length === 0) return null;
  return result.filePaths[0];
});

// Convert the given markdown file path to a PDF
ipcMain.handle('convert-file', async (event, filePath) => {
  try {
    const markdown = fs.readFileSync(filePath, 'utf-8');
    const htmlBody = marked(markdown);

    // Build a self-contained HTML page with basic print-friendly styling
    const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 14px; line-height: 1.6; color: #222; padding: 40px 60px; }
  h1,h2,h3,h4,h5,h6 { margin-top: 1.2em; margin-bottom: 0.4em; }
  p { margin: 0.6em 0; }
  pre { background: #f4f4f4; padding: 12px; border-radius: 4px; overflow-x: auto; }
  code { font-family: 'Courier New', Courier, monospace; font-size: 0.9em; background: #f4f4f4; padding: 1px 4px; border-radius: 3px; }
  pre code { background: none; padding: 0; }
  blockquote { border-left: 4px solid #ccc; margin: 0; padding-left: 16px; color: #555; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border: 1px solid #ccc; padding: 6px 12px; }
  th { background: #f0f0f0; }
  img { max-width: 100%; }
  a { color: #0070f3; }
</style>
</head>
<body>${htmlBody}</body>
</html>`;

    const defaultPath = filePath.replace(/\.(md|markdown)$/i, '.pdf');

    const saveResult = await dialog.showSaveDialog({
      defaultPath,
      filters: [{ name: 'PDF Document', extensions: ['pdf'] }],
    });

    if (saveResult.canceled) return { success: false, message: 'Save cancelled.' };

    // Use a hidden BrowserWindow to render and print to PDF
    const pdfWin = new BrowserWindow({
      show: false,
      webPreferences: { nodeIntegration: false, contextIsolation: true },
    });

    await pdfWin.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(html)}`);

    const pdfBuffer = await pdfWin.webContents.printToPDF({
      printBackground: true,
      pageSize: 'A4',
      margins: { top: 0, bottom: 0, left: 0, right: 0 },
    });

    pdfWin.destroy();

    fs.writeFileSync(saveResult.filePath, pdfBuffer);
    return { success: true, outputPath: saveResult.filePath };
  } catch (error) {
    return { success: false, message: error.message };
  }
});
