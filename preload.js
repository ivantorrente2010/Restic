const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  addComanda: (data) => ipcRenderer.send('add-comanda', data),
  cargarComandas: () => ipcRenderer.send('cargar-comandas'),
  onAddComandaResult: (callback) =>
    ipcRenderer.on('add-comanda-result', (_event, payload) => callback(payload)),
  onListaComandas: (callback) =>
    ipcRenderer.on('lista-comandas', (_event, comandas) => callback(comandas)),
});
