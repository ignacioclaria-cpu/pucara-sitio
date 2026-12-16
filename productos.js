/*  Productos: galería, calculadora de preventa y solicitud  */
(() => {
  const S = window.SITE || {};
  const P = S.producto || {};
  const $ = (sel, raiz = document) => raiz.querySelector(sel);
  const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
  const pesos = (n) => "$ " + Math.round(n).toLocaleString("es-AR");
  // Prefijo de rutas para páginas en subcarpetas (ej. /preventa/ usa data-base="../")
  const B = document.documentElement.dataset.base || "";

  // Medición: Píxel de Meta y Google Analytics, si están cargados
  const medir = (fb, ga, p = {}) => {
    try { window.fbq && window.fbq("track", fb, p); } catch (e) {}
    try { window.gtag && window.gtag("event", ga, p); } catch (e) {}
  };
  // Origen de la visita (parámetros UTM de los anuncios), se guarda para toda la sesión
  const origem = (() => {
    const chaves = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];
    const q = new URLSearchParams(location.search), o = {};
    try { Object.assign(o, JSON.parse(sessionStorage.getItem("pucara-utm") || "{}")); } catch (e) {}
    chaves.forEach((k) => { if (q.get(k)) o[k] = q.get(k).slice(0, 120); });
    try { sessionStorage.setItem("pucara-utm", JSON.stringify(o)); } catch (e) {}
    return o;
  })();

  /*  ── Galería ─────────────────────────────────────────────────────────────  */
  const gal = $("[data-galeria]");
  if (gal) {
    const itens = $$(".galeria-item", gal);
    const minis = $$(".galeria-minis button", gal);
    const fundo = $(".galeria-fundo", gal);
    const contador = $(".galeria-contador b", gal);
    const palco = $(".galeria-palco", gal);
    let atual = 0, auto = null, tocou = false;

    if (P.video) {
      const v = $(".galeria-item--video", gal);
      v.innerHTML = `<video src="${B + P.video}" ${P.videoPoster ? `poster="${B + P.videoPoster}"` : ""} controls playsinline muted preload="metadata"></video>`;
    }

    const ir = (i) => {
      atual = (i + itens.length) % itens.length;
      palco.classList.remove("lupa");
      itens.forEach((it, k) => it.classList.toggle("ativo", k === atual));
      minis.forEach((m, k) => { m.classList.toggle("ativo", k === atual); m.setAttribute("aria-selected", k === atual); });
      const it = itens[atual];
      palco.classList.toggle("e-video", it.dataset.tipo === "video");
      palco.classList.toggle("e-escuro", it.hasAttribute("data-escuro"));
      palco.classList.toggle("e-info", it.dataset.tipo === "info");
      if (it.dataset.src) fundo.style.backgroundImage = `url("${it.dataset.src}")`;
      contador.textContent = String(atual + 1).padStart(2, "0");
      $$("video", gal).forEach((v) => { if (!it.contains(v)) v.pause(); else v.play().catch(() => {}); });
    };
    const parar = () => { tocou = true; clearInterval(auto); };
    addEventListener("pucara:parar-galeria", parar);
    minis.forEach((m, k) => m.addEventListener("click", () => { parar(); ir(k); }));
    $(".galeria-seta--ant", gal).addEventListener("click", () => { parar(); ir(atual - 1); });
    $(".galeria-seta--prox", gal).addEventListener("click", () => { parar(); ir(atual + 1); });
    gal.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { parar(); ir(atual - 1); }
      if (e.key === "ArrowRight") { parar(); ir(atual + 1); }
    });

    // Deslizar con el dedo
    let x0 = null;
    palco.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") x0 = e.clientX; });
    palco.addEventListener("pointerup", (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) { parar(); ir(atual + (dx < 0 ? 1 : -1)); }
    });

    // Lupa: la foto sigue al puntero
    palco.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || !matchMedia("(hover: hover)").matches || e.target.closest(".galeria-seta") || palco.classList.contains("e-info")) return;
      const img = $(".galeria-item.ativo img", gal);
      if (!img) return;
      const r = palco.getBoundingClientRect();
      img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
      palco.classList.add("lupa");
    });
    palco.addEventListener("pointerleave", () => palco.classList.remove("lupa"));

    // Avanza solo mientras se ve y nadie la tocó (sin incluir el video)
    new IntersectionObserver(([e]) => {
      clearInterval(auto);
      if (e.isIntersecting && !tocou && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        auto = setInterval(() => { let k = (atual + 1) % itens.length; if (itens[k].dataset.tipo === "video") k = 0; ir(k); }, 4200);
      }
    }, { threshold: 0.5 }).observe(palco);
    ir(0);
  }

  /*  ── Puntos del corte ───────────────────────────────────────────────────  */
  const fig = $(".galeria-item.interior");
  if (fig) {
    const leyenda = $(".info-leyenda", fig);
    const marcar = (el) => {
      $$(".ponto", fig).forEach((p) => p.classList.toggle("ativo", p === el));
      const [t, d] = el.dataset.texto.split(" · ");
      leyenda.innerHTML = `<b>${el.dataset.ponto} · ${t}</b> ${d}`;
    };
    $$(".ponto", fig).forEach((el) => {
      el.addEventListener("mouseenter", () => marcar(el));
      el.addEventListener("click", (e) => { e.stopPropagation(); tocouPonto(); marcar(el); });
      el.addEventListener("focus", () => marcar(el));
    });
    marcar($(".ponto", fig));
  }
  function tocouPonto() { window.dispatchEvent(new Event("pucara:parar-galeria")); }

  /*  ── Calculadora ─────────────────────────────────────────────────────────  */
  const calc = $("[data-calc]");
  if (!calc || !P.precoMinorista) return;
  const base = P.precoMinorista;
  const esc = [...(P.escalones || [])].sort((a, b) => a.min - b.min);
  const minMayor = esc.length ? esc[0].min : Infinity;
  const SENA = P.sena ?? 0.2;

  const escalaDe = (n) => { let d = { min: 1, desconto: 0 }; esc.forEach((e) => { if (n >= e.min) d = e; }); return d; };
  const conta = (n) => {
    const e = escalaDe(n), unit = base * (1 - e.desconto), total = unit * n;
    return { n, e, unit, total, ahorro: base * n - total, sena: total * SENA, tipo: n >= minMayor ? "Mayorista" : "Minorista" };
  };

  // Escalones visibles
  const lista = $("[data-escalones]", calc);
  const faixas = [{ min: 1, desconto: 0, nome: "Minorista", rango: `1 a ${minMayor - 1}` }]
    .concat(esc.map((e, i) => ({ ...e, nome: `Mayorista ${i + 1}`, rango: `${e.min} o más` })));
  lista.innerHTML = faixas.map((f) => `
    <li><button type="button" data-min="${f.min}">
      <span class="esc-nome">${f.nome}</span>
      <span class="esc-rango">${f.rango} u.</span>
      <b>${pesos(base * (1 - f.desconto))}</b>
      <em>${f.desconto ? "−" + Math.round(f.desconto * 100) + "%" : "Precio de lista"}</em>
    </button></li>`).join("");

  const inp = $("#calc-n", calc), faixa = $(".calc-faixa", calc);
  const out = {
    tipo: $("[data-calc-tipo]", calc), unit: $("[data-calc-unit]", calc), total: $("[data-calc-total]", calc),
    ahorro: $("[data-calc-ahorro]", calc), sena: $("[data-calc-sena]", calc), dica: $("[data-calc-dica]", calc),
  };
  let n = 1;

  const preventa = $("#preventa");
  const pf = preventa && $(".form--preventa", preventa);

  const pintar = (novo, origem) => {
    n = Math.max(1, Math.min(5000, Math.round(+novo || 1)));
    const c = conta(n);
    if (origem !== "inp") inp.value = n;
    if (origem !== "faixa") faixa.value = Math.min(n, +faixa.max);
    faixa.style.setProperty("--p", ((Math.min(n, +faixa.max) - 1) / (+faixa.max - 1)) * 100 + "%");
    out.tipo.textContent = c.tipo;
    out.tipo.classList.toggle("mayor", c.tipo === "Mayorista");
    out.unit.textContent = pesos(c.unit);
    out.total.textContent = pesos(c.total);
    out.ahorro.textContent = pesos(c.ahorro);
    out.ahorro.parentElement.classList.toggle("tem", c.ahorro > 0);
    out.sena.textContent = pesos(c.sena);
    $$("button", lista).forEach((b) => b.parentElement.classList.toggle("ativo", +b.dataset.min === c.e.min));
    const prox = esc.find((e) => e.min > n);
    out.dica.textContent = prox
      ? `Con ${prox.min - n} ${prox.min - n === 1 ? "unidad" : "unidades"} más pagás ${pesos(base * (1 - prox.desconto))} por unidad (−${Math.round(prox.desconto * 100)}%).`
      : `Estás en el mejor precio: ahorrás el ${Math.round(c.e.desconto * 100)}% sobre el precio minorista.`;
    if (pf) sincronizarForm(c, origem);
  };

  inp.addEventListener("input", () => inp.value && pintar(inp.value, "inp"));
  inp.addEventListener("blur", () => pintar(inp.value));
  faixa.addEventListener("input", () => pintar(faixa.value, "faixa"));
  $(".calc-menos", calc).addEventListener("click", () => pintar(n - 1));
  $(".calc-mais", calc).addEventListener("click", () => pintar(n + 1));
  lista.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pintar(b.dataset.min); });

  /*  ── Solicitud de preventa ───────────────────────────────────────────────  */
  function sincronizarForm(c, origem) {
    const q = pf.elements.unidades;
    if (origem !== "form") q.value = c.n;
    pf.elements.tipo.value = c.tipo;
    $("[data-preventa-total]", preventa).textContent = pesos(c.total);
    $("[data-preventa-sena]", preventa).textContent = `(${pesos(c.sena)})`;
    const v = {
      n: `${c.n} ${c.n === 1 ? "unidad" : "unidades"}`, tipo: c.tipo, unit: pesos(c.unit),
      desc: c.e.desconto ? `−${Math.round(c.e.desconto * 100)}%` : "Precio de lista",
      ahorro: pesos(c.ahorro), total: pesos(c.total), sena: pesos(c.sena),
    };
    $$("[data-ped]", preventa).forEach((d) => (d.textContent = v[d.dataset.ped]));
    $(".pedido-ahorro", preventa).hidden = !(c.ahorro > 0);
  }

  const fechar = () => { preventa.classList.remove("aberta"); setTimeout(() => preventa.close(), 250); };
  $$("[data-abrir-preventa]").forEach((b) => b.addEventListener("click", () => {
    pintar(b.dataset.qtd || n);
    const c0 = conta(n);
    medir("InitiateCheckout", "begin_checkout", { value: c0.total, currency: "ARS", num_items: c0.n });
    if (typeof preventa.showModal === "function") preventa.showModal(); else preventa.setAttribute("open", "");
    document.documentElement.classList.add("modal-aberto");
    requestAnimationFrame(() => preventa.classList.add("aberta"));
    setTimeout(() => pf.elements.nombre.focus({ preventScroll: true }), 300);
  }));
  $("[data-fechar-preventa]", preventa).addEventListener("click", fechar);
  preventa.addEventListener("click", (e) => { if (e.target === preventa) fechar(); });
  preventa.addEventListener("cancel", (e) => { e.preventDefault(); fechar(); });
  preventa.addEventListener("close", () => document.documentElement.classList.remove("modal-aberto"));

  if (pf) {
    pf.elements.unidades.addEventListener("input", (e) => e.target.value && pintar(e.target.value, "form"));
    $$("input[name=tipo]", pf).forEach((r) => r.addEventListener("change", () => {
      if (r.value === "Mayorista" && n < minMayor) pintar(minMayor);
      if (r.value === "Minorista" && n >= minMayor) pintar(minMayor - 1);
    }));

    const status = $(".form-status", pf), botao = $("button[type=submit]", pf);
    const avisar = (t, tipo) => { status.textContent = t; status.className = `form-status campo--inteiro ${tipo || ""}`; };

    pf.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (pf.elements._honey.value) return;
      let ok = true;
      $$("[required]", pf).forEach((c) => {
        const v = c.value.trim();
        const bom = c.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
          : c.type === "tel" ? v.replace(/\D/g, "").length >= 8
          : c.type === "number" ? +v >= 1 : v.length > 1;
        c.closest(".campo").classList.toggle("erro", !bom);
        if (!bom) ok = false;
      });
      if (!ok) return avisar("Revisá los campos marcados.", "falha");

      const c = conta(n);
      const d = Object.fromEntries(new FormData(pf));
      delete d._honey;
      const dados = {
        ...d,
        producto: P.nome,
        precio_unitario: pesos(c.unit),
        descuento: Math.round(c.e.desconto * 100) + "%",
        total: pesos(c.total),
        ahorro: pesos(c.ahorro),
        sena_20: pesos(c.sena),
        pagina: location.pathname,
        ...origem,
      };
      const assunto = `${P.assunto || "Nueva preventa"} · ${c.n} u. · ${c.tipo}`;
      const url = S.contato && S.contato.web3formsChave ? "https://api.web3forms.com/submit"
        : `https://formsubmit.co/ajax/${encodeURIComponent(S.contato.email)}`;
      const corpo = S.contato && S.contato.web3formsChave
        ? { access_key: S.contato.web3formsChave, subject: assunto, from_name: S.nome, ...dados }
        : { _subject: assunto, _template: "table", _captcha: "false", ...dados };

      botao.disabled = true;
      avisar("Enviando…");
      try {
        const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(corpo) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || j.success === false || j.success === "false") throw new Error(j.message || r.status);
        medir("Lead", "generate_lead", { value: c.total, currency: "ARS", num_items: c.n });
        window.dispatchEvent(new CustomEvent("pucara:preventa-enviada", { detail: { n: c.n } }));
        const querSena = d.pago && d.pago.startsWith("Seña");
        if (querSena && P.mercadoPagoLink) {
          avisar(`¡Listo! Registramos tu preventa. Te llevamos a Mercado Pago para abonar la seña de ${pesos(c.sena)}.`, "ok");
          setTimeout(() => { location.href = P.mercadoPagoLink; }, 1600);
        } else if (querSena) {
          avisar(`¡Listo! Registramos tu preventa. Te vamos a enviar el link de Mercado Pago para la seña de ${pesos(c.sena)} por WhatsApp o correo.`, "ok");
        } else {
          avisar("¡Listo! Registramos tu preventa y te vamos a contactar a la brevedad.", "ok");
        }
        pf.reset();
        pintar(n);
      } catch (e) {
        console.warn("Fallo en el envío de la preventa:", e);
        avisar("No pudimos enviarla ahora. Escribinos por WhatsApp y la cargamos con vos.", "falha");
      } finally {
        botao.disabled = false;
      }
    });
  }

  pintar(1);
})();
