const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  addComanda: (data) => ipcRenderer.send('add-comanda', data),
  cargarComandas: () => ipcRenderer.send('cargar-comandas'),
  abrirListaComandas: () => ipcRenderer.send('abrir-lista-comandas'),
  onAddComandaResult: (cb) =>
    ipcRenderer.on('add-comanda-result', (_e, payload) => cb(payload)),
  onListaComandas: (cb) =>
    ipcRenderer.on('lista-comandas', (_e, comandas) => cb(comandas)),
});
