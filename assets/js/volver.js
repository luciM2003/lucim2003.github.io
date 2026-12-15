// Botón «Volver» de las demos. Al abrir una demo, el portfolio guarda en sessionStorage ('lm-volver')
// la página y el lugar desde donde se abrió; con esto el botón de la demo vuelve ahí mismo.
// Si se entró a la demo directo, cada demo deja su enlace de siempre (al caso).
(function () {
  var v = null;
  try { v = JSON.parse(sessionStorage.getItem('lm-volver') || 'null'); } catch (e) { /* sin almacenamiento */ }
  // Solo rutas del mismo sitio: empieza con una barra (la portada en inglés es "/") y nunca con "//" o "/\".
  var ok = v && typeof v.u === 'string' && /^\/(?![\/\\])/.test(v.u) && !/\/(demos|casos)\//.test(v.u);
  window.lmVolver = ok ? {
    url: v.u + '#volver',
    inicio: !/\/(work|proyectos)\/[^/?#]+\//.test(v.u),
    es: /\/es\//.test(v.u)
  } : null;

  // Demos sin barra propia (Portal de Calidad): botón flotante.
  var s = document.currentScript;
  if (!s || !s.hasAttribute('data-flotante')) return;
  var r = window.lmVolver;
  var es = r ? r.es : /^es/.test(document.documentElement.lang || '');
  var a = document.createElement('a');
  a.className = 'lm-volver';
  a.href = r ? r.url : s.getAttribute(es ? 'data-caso-es' : 'data-caso-en');
  a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"/></svg><span></span>';
  a.lastChild.textContent = r && r.inicio ? (es ? 'Volver al portfolio' : 'Back to the portfolio') : (es ? 'Volver al caso' : 'Back to the case');
  var st = document.createElement('style');
  st.textContent = '.lm-volver{position:fixed;right:16px;bottom:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:40;display:inline-flex;align-items:center;gap:8px;padding:10px 16px 10px 12px;border-radius:999px;background:#141416;color:#fff;font:600 14px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-decoration:none;box-shadow:0 0 0 1px rgba(255,255,255,.14),0 12px 28px -10px rgba(0,0,0,.5)}'
    + '.lm-volver:hover{background:#2c2c31}.lm-volver:focus-visible{outline:3px solid #1a5fff;outline-offset:2px}.lm-volver svg{width:18px;height:18px;flex:none}@media print{.lm-volver{display:none}}';
  document.head.appendChild(st);
  var poner = function () { document.body.appendChild(a); };
  if (document.body) poner(); else document.addEventListener('DOMContentLoaded', poner);
})();
