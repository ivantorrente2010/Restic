window.onload = () => {
  window.electronAPI.cargarComandas();
};

window.electronAPI.onListaComandas((comandas) => {
  const list = document.getElementById('comandas-list');
  list.innerHTML = '';
  if (!comandas || comandas.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No hay comandas';
    list.appendChild(li);
    return;
  }
  comandas.forEach((cmd) => {
    const li = document.createElement('li');
    li.textContent = `#${cmd.id} | Mesa: ${cmd.mesa} | Platos: ${cmd.platos} | Fecha: ${new Date(cmd.fecha).toLocaleString()}`;
    list.appendChild(li);
  });
});
