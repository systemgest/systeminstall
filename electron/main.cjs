const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

const isDev = !app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    fullscreen: !isDev,
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  if (isDev) {
    win.loadURL('http://localhost:3000');
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  win.webContents.openDevTools();

  ipcMain.handle('get-printers', async () => {
    return await win.webContents.getPrintersAsync();
  });

  ipcMain.on('print-silent', (event, { printerName }) => {
    win.webContents.print({
      silent: true,
      deviceName: printerName,
      printBackground: true,
      color: false,
      margin: { marginType: 'none' },
      scaleFactor: 100
    });
  });

  ipcMain.on('print-receipt', (event, data) => {
    console.log('Recebido pedido de impressão:', data);
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});