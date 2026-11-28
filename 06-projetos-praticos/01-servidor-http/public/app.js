// Script do navegador: busca a hora no endpoint JSON do servidor.
fetch('/api/time')
  .then((res) => res.json())
  .then(({ iso }) => {
    document.getElementById('time').textContent = new Date(iso).toLocaleString('pt-BR');
  })
  .catch(() => {
    document.getElementById('time').textContent = 'indisponível';
  });
