// Enviar nueva comanda
document.getElementById('comanda-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const mesa = document.getElementById('mesa').value.trim();
  const platos = document.getElementById('platos').value.trim();
  if (!mesa || !platos) return;

  window.electronAPI.addComanda({ mesa, platos });
  e.target.reset();
});

// Abrir la ventana de lista
document.getElementById('ver-comandas').addEventListener('click', () => {
  console.log('Click en Ver comandas'); // debug
  window.electronAPI.abrirListaComandas();
});
