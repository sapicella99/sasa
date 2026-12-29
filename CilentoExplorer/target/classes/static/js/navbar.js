document.addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.site-nav');
  if (!menu || !nav) return;
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
  });
  const page = location.pathname.split('/').pop() || 'index.html';
  const active = page === 'index.html' ? 'home' : page === 'luoghi.html' || page === 'dettaglio-luogo.html' ? 'luoghi' : page === 'attivita.html' ? 'attivita' : page === 'prenotazione.html' ? 'prenotazione' : '';
  const current = nav.querySelector(`[data-nav="${active}"]`);
  if (current) current.setAttribute('aria-current', 'page');
});
