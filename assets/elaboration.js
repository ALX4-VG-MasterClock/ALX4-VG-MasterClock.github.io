/* Élaboration — les révélations au défilement, orchestrées.
   L’état caché n’est posé que si le mouvement est permis et
   l’observateur disponible : sinon, tout est visible d’emblée.
   Seuls les éléments marqués data-revele (en-têtes, cartes) sont
   concernés — jamais un texte courant. */
(function () {
  try {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!('IntersectionObserver' in window)) return;
    var els = document.querySelectorAll('[data-revele]');
    if (!els.length) return;
    document.documentElement.classList.add('js-revele');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el, i) {
      el.style.setProperty('--delai', (Math.min(i, 5) * 0.08) + 's');
      io.observe(el);
    });
  } catch (e) { /* sans script, tout reste visible */ }
})();
