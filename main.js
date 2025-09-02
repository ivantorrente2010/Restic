const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const connection = require('./database/connection');

let mainWin = null;
let listaWin = null;

function createWindow () {
  mainWin = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  mainWin.loadFile('index.html');
  // mainWin.webContents.openDevTools(); // debug opcional
}

function createListaWindow () {
  if (listaWin && !listaWin.isDestroyed()) {
    listaWin.focus();
    return;
  }
  listaWin = new BrowserWindow({
    width: 700,
    height: 500,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  listaWin.loadFile('lista.html');
  // listaWin.webContents.openDevTools(); // debug opcional

  listaWin.on('closed', () => { listaWin = null; });
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// --- DB helpers ---
function cargarComandasDesdeDB(callback) {
  const sql = 'SELECT id, mesa, platos, fecha FROM comandas ORDER BY fecha DESC';
  connection.query(sql, (err, rows) => callback(err, rows));
}

// **IPC: abrir ventana de lista**
ipcMain.on('abrir-lista-comandas', () => {
  console.log('IPC abrir-lista-comandas'); // debug
  createListaWindow();
});

// **IPC: añadir comanda**
ipcMain.on('add-comanda', (event, data) => {
  const mesa = String(data?.mesa ?? '').trim();
  const platos = String(data?.platos ?? '').trim();
  if (!mesa || !platos) {
    event.reply('add-comanda-result', { ok: false, error: 'Datos incompletos' });
    return;
  }
  const sql = 'INSERT INTO comandas (mesa, platos, fecha) VALUES (?, ?, NOW())';
  connection.query(sql, [mesa, platos], (err, results) => {
    if (err) {
      console.error('Error al insertar comanda:', err);
      event.reply('add-comanda-result', { ok: false, error: err.message });
      return;
    }
    event.reply('add-comanda-result', { ok: true, id: results.insertId });

    // Si la ventana de lista está abierta, refrescamos su lista
    if (listaWin && !listaWin.isDestroyed()) {
      cargarComandasDesdeDB((e2, rows) => {
        if (!e2) listaWin.webContents.send('lista-comandas', rows);
      });
    }
  });
});

// **IPC: cargar comandas (lo puede pedir cualquier ventana)**
ipcMain.on('cargar-comandas', (event) => {
  cargarComandasDesdeDB((err, rows) => {
    if (err) {
      console.error('Error al cargar comandas:', err);
      event.sender.send('lista-comandas', []);
    } else {
      event.sender.send('lista-comandas', rows);
    }
  });
});
