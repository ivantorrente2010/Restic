const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const connection = require('./database/connection'); // debe exportar un pool o conexión válida

function createWindow () {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.loadFile('index.html');
  // win.webContents.openDevTools(); // útil para depurar
}

// (Opcional) comprobar que la DB conecta al inicio
if (typeof connection.getConnection === 'function') {
  connection.getConnection((err, conn) => {
    if (err) {
      console.error('❌ Error de conexión a la DB:', err);
    } else {
      console.log('✅ Conectado a la DB');
      conn.release && conn.release();
    }
  });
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

// --- Helpers DB ---
function cargarComandasDesdeDB(callback) {
  const sql = 'SELECT id, mesa, platos, fecha FROM comandas ORDER BY fecha DESC';
  connection.query(sql, (err, rows) => callback(err, rows));
}

// **Añadir comanda**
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
    } else {
      console.log('Comanda insertada:', results);
      event.reply('add-comanda-result', { ok: true, id: results.insertId });
      // Enviar lista actualizada al renderer
      cargarComandasDesdeDB((e2, rows) => {
        if (!e2) event.sender.send('lista-comandas', rows);
      });
    }
  });
});

// **Cargar comandas**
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
