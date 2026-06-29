const electron = require('electron');
const { app, BrowserWindow, screen, ipcMain } = electron;
const path = require('path');

let mainWindow;

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  // Window for 2 rows of 4 wheels
  const windowWidth = 750;
  const windowHeight = 520;
  const startX = Math.floor((width - windowWidth) / 2);
  const startY = Math.floor((height - windowHeight) / 2);

  mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    x: startX,
    y: startY,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    resizable: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  mainWindow.loadFile('index.html');

  // Handle dragging from renderer - store initial window position
  let isDragging = false;
  let dragStartWinPos = { x: 0, y: 0 };
  let dragStartMousePos = { x: 0, y: 0 };

  ipcMain.on('start-drag', (event, mousePos) => {
    isDragging = true;
    const [winX, winY] = mainWindow.getPosition();
    dragStartWinPos = { x: winX, y: winY };
    dragStartMousePos = { x: mousePos.x, y: mousePos.y };
  });

  ipcMain.on('drag-move', (event, mousePos) => {
    if (isDragging && mainWindow && !mainWindow.isDestroyed()) {
      // Calculate new position based on mouse delta from drag start
      const deltaX = mousePos.x - dragStartMousePos.x;
      const deltaY = mousePos.y - dragStartMousePos.y;
      const newX = dragStartWinPos.x + deltaX;
      const newY = dragStartWinPos.y + deltaY;

      // Allow dragging across all displays (no clamping)
      mainWindow.setPosition(Math.round(newX), Math.round(newY));
    }
  });

  ipcMain.on('end-drag', () => {
    isDragging = false;
  });

  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'Escape') {
      app.quit();
    }
  });

  ipcMain.on('quit-app', () => {
    app.quit();
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
