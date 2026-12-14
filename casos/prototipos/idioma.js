// Idioma de los prototipos. Comparte la preferencia con el resto del sitio.
(function () {
  function setIdioma(nuevo, guardar) {
    const idioma = nuevo === 'es' ? 'es' : 'en';
    document.documentElement.lang = idioma;
    document.querySelectorAll('[data-set-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === idioma)));
    // Si se abrió desde el portfolio, «Volver» lleva a esa página (ver assets/js/volver.js).
    document.querySelectorAll('[data-href-en]').forEach((a) => { a.href = window.lmVolver ? window.lmVolver.url : a.dataset[idioma === 'es' ? 'hrefEs' : 'hrefEn']; });
    const t = document.querySelector('meta[name="title-' + idioma + '"]');
    if (t) document.title = t.content;
    window.dispatchEvent(new Event('idioma'));
    if (guardar) {
      try {
        localStorage.setItem('lm-lang', idioma);
        localStorage.setItem('language', idioma);
      } catch (e) {}
    }
  }
  if (window.lmVolver && window.lmVolver.inicio) {
    document.querySelectorAll('[data-href-en]').forEach((a) => {
      const barra = a.classList.contains('back');
      a.querySelector('[data-lang="es"]').textContent = barra ? 'Volver al portfolio' : 'Portfolio';
      a.querySelector('[data-lang="en"]').textContent = barra ? 'Back to the portfolio' : 'Portfolio';
    });
  }
  document.querySelectorAll('[data-set-lang]').forEach((b) => b.addEventListener('click', () => setIdioma(b.dataset.setLang, true)));
  let previo = null;
  try { previo = localStorage.getItem('lm-lang') || localStorage.getItem('language'); } catch (e) {}
  const parametros = new URLSearchParams(location.search);
  if (parametros.has('embed')) document.documentElement.classList.add('embed');
  const pedido = parametros.get('lang');
  setIdioma(pedido === 'en' || pedido === 'es' ? pedido : previo || ((navigator.language || 'en').toLowerCase().startsWith('es') ? 'es' : 'en'), false);
})();
