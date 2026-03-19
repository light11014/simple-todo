import { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } from 'electron'
import { join } from 'path'
import Store from 'electron-store'

const store = new Store()

let mainWindow
let tray

// 단일 인스턴스 강제
const gotLock = app.requestSingleInstanceLock()
if (!gotLock) app.quit()

function createWindow() {
  const bounds = store.get('windowBounds', { x: 20, y: 60, width: 220, height: 260 })

  mainWindow = new BrowserWindow({
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
    minWidth: 220,
    minHeight: 260,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: true,
    hasShadow: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  })

  mainWindow.setAlwaysOnTop(true, 'screen-saver')

  const saveBounds = () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      store.set('windowBounds', mainWindow.getBounds())
    }
  }
  mainWindow.on('moved', saveBounds)
  mainWindow.on('resized', saveBounds)

  if (process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

function createTray() {
  const icon = nativeImage.createEmpty()
  tray = new Tray(icon)

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '보이기/숨기기',
      click: () => mainWindow?.isVisible() ? mainWindow.hide() : mainWindow.show(),
    },
    { type: 'separator' },
    { label: '종료', click: () => app.quit() },
  ])

  tray.setToolTip('TodoSync')
  tray.setContextMenu(contextMenu)
  tray.on('click', () => mainWindow?.isVisible() ? mainWindow.hide() : mainWindow.show())
}

app.whenReady().then(() => {
  createWindow()
  createTray()
})

app.on('second-instance', () => {
  if (mainWindow) { mainWindow.show(); mainWindow.focus() }
})

ipcMain.on('close-window', () => mainWindow?.hide())
ipcMain.on('minimize-window', () => mainWindow?.minimize())

app.on('window-all-closed', () => {
  // 트레이 앱이므로 유지
})

app.on('before-quit', () => {
  tray?.destroy()
})
