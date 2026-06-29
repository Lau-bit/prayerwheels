const electron = require('electron');
const { app, BrowserWindow, screen, ipcMain } = electron;
const path = require('path');

let mainWindow;

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  const windowSize = 350;
  const startX = Math.floor(Math.random() * (width - windowSize));
  const startY = Math.floor(Math.random() * (height - windowSize));

  mainWindow = new BrowserWindow({
    width: windowSize,
    height: windowSize,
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

  mainWindow.setIgnoreMouseEvents(true, { forward: true });
  mainWindow.loadFile('index.html');

  // Floating movement variables
  let velocityX = (Math.random() - 0.5) * 3;
  let velocityY = (Math.random() - 0.5) * 3;
  let floatPhase = Math.random() * Math.PI * 2;

  function moveWindow() {
    if (mainWindow.isDestroyed()) return;

    const [x, y] = mainWindow.getPosition();
    const bounds = screen.getPrimaryDisplay().workAreaSize;

    floatPhase += 0.015;
    const floatX = Math.sin(floatPhase) * 0.4;
    const floatY = Math.cos(floatPhase * 0.6) * 0.4;

    let newX = x + velocityX + floatX;
    let newY = y + velocityY + floatY;

    if (newX <= 0 || newX >= bounds.width - windowSize) {
      velocityX *= -0.9;
      newX = Math.max(0, Math.min(newX, bounds.width - windowSize));
    }
    if (newY <= 0 || newY >= bounds.height - windowSize) {
      velocityY *= -0.9;
      newY = Math.max(0, Math.min(newY, bounds.height - windowSize));
    }

    velocityX *= 0.999;
    velocityY *= 0.999;

    if (Math.random() < 0.004) {
      velocityX += (Math.random() - 0.5) * 2;
      velocityY += (Math.random() - 0.5) * 2;
    }

    mainWindow.setBounds({
      x: Math.round(newX),
      y: Math.round(newY),
      width: windowSize,
      height: windowSize
    });
  }

  setInterval(moveWindow, 16);

  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'Escape') {
      app.quit();
    }
  });

  ipcMain.on('set-ignore-mouse', (event, ignore) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setIgnoreMouseEvents(ignore, { forward: true });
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
