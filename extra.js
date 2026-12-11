/* Números que cuentan al entrar en pantalla */
{
  const fmt = new Intl.NumberFormat("es-AR");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const contar = (el) => {
    const fim = +el.dataset.conta, pre = el.dataset.pre || "", suf = el.dataset.suf || "";
    if (quieto) return;
    const t0 = performance.now(), dur = 1800;
    const passo = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = pre + fmt.format(Math.round(fim * e)) + suf;
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { contar(e.target); obs.unobserve(e.target); }
  }), { threshold: 0.6 });
  document.querySelectorAll("[data-conta]").forEach((el) => {
    if (!quieto) el.textContent = (el.dataset.pre || "") + "0" + (el.dataset.suf || "");
    obs.observe(el);
  });
}
