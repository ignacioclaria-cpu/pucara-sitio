/*  Landing de preventa: meta, barra fija y medición de WhatsApp  */
(() => {
  const S = window.SITE || {};
  const $ = (s) => document.querySelector(s);

  // Meta de unidades: solo se muestra con el número real cargado en config.js
  const M = S.meta || {}, caixa = $("[data-meta]");
  if (caixa && typeof M.reservadas === "number" && M.objetivo) {
    const fmt = (n) => n.toLocaleString("es-AR");
    caixa.hidden = false;
    $("[data-meta-n]").textContent = fmt(M.reservadas);
    $("[data-meta-obj]").textContent = fmt(M.objetivo);
    const pct = Math.min(100, (M.reservadas / M.objetivo) * 100);
    const barra = $(".l-meta-barra");
    barra.setAttribute("aria-valuemax", M.objetivo); barra.setAttribute("aria-valuenow", M.reservadas);
    requestAnimationFrame(() => setTimeout(() => ($("[data-meta-barra]").style.width = Math.max(pct, 1.5) + "%"), 300));
  }

  // Barra fija: aparece al pasar el inicio y se oculta sobre la calculadora y el cierre
  const barra = $("[data-barra]");
  if (barra) {
    const tapan = new Set();
    let passouHero = false;
    const atualizar = () => {
      const on = passouHero && tapan.size === 0 && !document.documentElement.classList.contains("modal-aberto");
      barra.classList.toggle("visivel", on);
      barra.setAttribute("aria-hidden", !on);
      barra.querySelector("button").tabIndex = on ? 0 : -1;
      document.documentElement.classList.toggle("barra-on", on);
    };
    new IntersectionObserver(([e]) => { passouHero = !e.isIntersecting; atualizar(); })
      .observe($(".l-hero .l-acoes"));
    document.querySelectorAll(".calc, .l-final").forEach((el) => new IntersectionObserver(([e]) => {
      e.isIntersecting ? tapan.add(el) : tapan.delete(el); atualizar();
    }).observe(el));
    new MutationObserver(atualizar).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }

  // WhatsApp como contacto
  const w = $(".whats");
  w && w.addEventListener("click", () => {
    try { window.fbq && window.fbq("track", "Contact"); } catch (e) {}
    try { window.gtag && window.gtag("event", "contact", { method: "whatsapp" }); } catch (e) {}
  });
})();
