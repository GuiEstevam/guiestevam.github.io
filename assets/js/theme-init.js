/* Anti-flash do tema. Não é importado pelo Vite: o Back cola este código inline
   no <head> de cada página, antes do primeiro CSS. Mantém dark-mode por padrão
   e troca para light-mode se houver escolha salva ou preferência do sistema. */
(function () {
  try {
    var t = localStorage.getItem('tema');
    if (t !== 'light' && t !== 'dark') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    document.documentElement.classList.toggle('light-mode', t === 'light');
    document.documentElement.classList.toggle('dark-mode', t !== 'light');
  } catch (e) {}
})();
