/* ==========================================================================
   Mezcal El Oaxacaliforniano — script.js
   Vanilla JS, sin librerías. Todo es mejora progresiva: si algo falla,
   el contenido sigue visible (los estados ocultos cuelgan de html.ready).
   ========================================================================== */

/* Único lugar del número de WhatsApp (formato internacional, sin signos). */
const WHATSAPP_NUMERO = "526641692917";

(function () {
  "use strict";

  const root = document.documentElement;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const RM = root.classList.contains("rm");
  const FINE = matchMedia("(pointer: fine)").matches;
  let vw = innerWidth, vh = innerHeight;

  /* Marca el sitio como listo: a partir de aquí se aplican los estados iniciales animados */
  root.classList.add("ready");

  /* ------------------------------------------------------------------
     WhatsApp
     ------------------------------------------------------------------ */
  const waUrl = (msg) => "https://wa.me/" + WHATSAPP_NUMERO + "?text=" + encodeURIComponent(msg);
  const HAS_WA = /^\d{10,15}$/.test(String(WHATSAPP_NUMERO || "").trim());
  if (!HAS_WA) {
    root.classList.add("no-wa");
    const nw = $("#noWa"); if (nw) nw.hidden = false;
    const fb = $("#formBtn"); if (fb) fb.style.display = "none";
  } else {
    $$("[data-wa]").forEach((a) => { a.href = waUrl(a.getAttribute("data-wa")); });
  }

  /* ------------------------------------------------------------------
     Cargador (≤ 2.5 s; el CSS lo oculta solo aunque este código falle)
     ------------------------------------------------------------------ */
  const loader = $("#loader");
  if (loader) {
    const pct = $("#loaderPct");
    const t0 = performance.now();
    const tick = (now) => {
      const p = clamp((now - t0) / 1600, 0, 1);
      if (pct) pct.textContent = Math.round(p * 100);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    setTimeout(() => { loader.remove(); }, 2500);
  }

  /* ------------------------------------------------------------------
     Navegación: cristal, ocultar al bajar, menú móvil
     ------------------------------------------------------------------ */
  const nav = $("#nav"), burger = $("#burger"), menu = $("#menu");
  let lastY = scrollY;
  function navUpdate() {
    const y = scrollY;
    nav.classList.toggle("is-solid", y > 40);
    const open = menu && menu.classList.contains("is-open");
    nav.classList.toggle("is-hide", y > lastY + 4 && y > 240 && !open);
    if (Math.abs(y - lastY) > 4) lastY = y;
  }
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (burger && menu) {
    burger.addEventListener("click", () => setMenu(!menu.classList.contains("is-open")));
    $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  }

  /* ------------------------------------------------------------------
     Revelados: IntersectionObserver + respaldo por geometría
     ------------------------------------------------------------------ */
  const revealEls = $$("[data-reveal]");
  let pending = revealEls.slice();
  function reveal(el) {
    if (el.classList.contains("is-in")) return;
    el.classList.add("is-in");
    if (el.querySelector("[data-count]")) countUp(el);
  }
  function revealByGeometry() {
    if (!pending.length) return;
    pending = pending.filter((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) { reveal(el); return false; }
      return !el.classList.contains("is-in");
    });
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach(reveal);
  }
  if (RM) revealEls.forEach(reveal);

  /* Count-up (hero chips) */
  const counted = new WeakSet();
  function countUp(scope) {
    $$("[data-count]", scope).forEach((n) => {
      if (counted.has(n)) return; counted.add(n);
      const end = parseFloat(n.getAttribute("data-count"));
      if (RM) { n.textContent = end; return; }
      const t0 = performance.now(), dur = 1800;
      n.textContent = "0";
      (function step(now) {
        const p = clamp((now - t0) / dur, 0, 1);
        n.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }
  const chips = $(".hero__chips");
  if (chips) {
    setTimeout(() => countUp(chips), RM ? 0 : 2400);
    setTimeout(() => $$("[data-count]", chips).forEach((n) => { n.textContent = n.getAttribute("data-count"); }), 5200);
  }

  /* ------------------------------------------------------------------
     Manifiesto: palabra por palabra
     ------------------------------------------------------------------ */
  const manifText = $("#manifText");
  let words = [];
  if (manifText) {
    const txt = manifText.textContent.trim().split(/\s+/);
    manifText.textContent = "";
    words = txt.map((w, i) => {
      const s = document.createElement("span");
      s.className = "manif__w"; s.textContent = w;
      manifText.appendChild(s);
      if (i < txt.length - 1) manifText.appendChild(document.createTextNode(" "));
      return s;
    });
  }

  /* ------------------------------------------------------------------
     Elementos de secciones fijadas (pin)
     ------------------------------------------------------------------ */
  const manif = $("#nombre"), tour = $("#etiqueta"), exp = $("#expresiones"), campo = $("#campo");
  const tourImg = $("#tourImg"), tourImgB = $("#tourImgB"), tourNum = $("#tourNum");
  const tourSteps = $$(".tour__step"), tourRail = $$("#tourRail i");
  // El paso 4 (firma del maestro) se ve en la contraetiqueta (tourImgB); los demás, en la etiqueta frontal.
  const TOUR = [[0, 0, 1], [-18.5, -19, 2.3], [-71, -24.8, 2.2], [-132.4, -4, 2.4], [-30.6, -48, 1.55], [-18.2, -35, 1.35]];
  const TOUR_BACK = 4;
  let tourStep = -1;
  function setTour(i) {
    if (i === tourStep) return; tourStep = i;
    const [tx, ty, s] = TOUR[i];
    const tr = "translate(" + tx + "%," + ty + "%) scale(" + s + ")";
    if (i === TOUR_BACK) { if (tourImgB) tourImgB.style.transform = tr; }
    else if (tourImg) tourImg.style.transform = tr;
    if (tourImgB) tourImgB.classList.toggle("is-on", i === TOUR_BACK);
    tourSteps.forEach((el, k) => el.classList.toggle("is-active", k === i));
    tourRail.forEach((el, k) => el.classList.toggle("is-active", k === i));
    if (tourNum) tourNum.textContent = "0" + (i + 1);
  }
  const expTrack = $("#expTrack"), expBar = $("#expBar"), expBg = $("#expBg"), expDots = $("#expDots");
  const campoCopy = $("#campoCopy");
  const footBig = $("#footBig");
  const progress = $("#progress");

  let expRange = 0;
  const pinMode = () => !RM;
  function expMeasure() {
    if (!exp || !expTrack) return;
    if (pinMode() && vw >= 900) {
      expRange = Math.max(0, expTrack.scrollWidth - vw);
      exp.style.setProperty("--exp-h", (vh + expRange) + "px");
    } else {
      expRange = 0;
      exp.style.removeProperty("--exp-h");
      expTrack.style.transform = "";
    }
  }
  // Puntos indicadores en móvil
  const cards = $$(".card", expTrack || document);
  if (expDots) {
    cards.forEach(() => expDots.appendChild(document.createElement("i")));
  }
  function expDotsUpdate() {
    if (!expTrack || !expDots || vw >= 900 && pinMode()) return;
    const c = expTrack.scrollLeft + expTrack.clientWidth / 2;
    let best = 0, bd = 1e9;
    cards.forEach((card, i) => { const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - c); if (d < bd) { bd = d; best = i; } });
    $$("i", expDots).forEach((d, i) => d.classList.toggle("is-on", i === best));
  }
  if (expTrack) expTrack.addEventListener("scroll", expDotsUpdate, { passive: true });

  const pins = [
    { el: manif, p: 0, fn(p) {
        const n = words.length; if (!n) return;
        const lit = Math.floor(clamp(p * 1.35, 0, 1) * n + 0.0001);
        if (this.last !== lit) { words.forEach((w, i) => w.classList.toggle("is-lit", i < lit)); this.last = lit; }
      } },
    { el: tour, p: 0, fn(p) { setTour(Math.min(5, Math.floor(p * 6))); } },
    { el: exp, p: 0, fn(p) {
        if (vw >= 900 && expTrack) {
          expTrack.style.transform = "translate3d(" + (-p * expRange).toFixed(1) + "px,0,0)";
          if (expBar) expBar.style.transform = "scaleX(" + p.toFixed(4) + ")";
          if (expBg) expBg.style.transform = "translate3d(" + (-p * 18).toFixed(2) + "vw,-50%,0)";
        }
      } },
    { el: campo, p: 0, fn(p) {
        campo.style.setProperty("--p", p.toFixed(4));
        if (campoCopy) campoCopy.classList.toggle("is-on", p > 0.6);
      } }
  ];

  function pinTarget(el) {
    const r = el.getBoundingClientRect();
    const total = r.height - vh;
    return { r, t: total > 0 ? clamp(-r.top / total, 0, 1) : 0 };
  }

  if (RM) {
    words.forEach((w) => w.classList.add("is-lit"));
    if (campo) campo.style.setProperty("--p", "1");
  }

  /* ------------------------------------------------------------------
     Marquee: skew y aceleración por velocidad de scroll
     ------------------------------------------------------------------ */
  const marqRows = $$(".marq__row");
  const marqAnims = [];
  function collectMarq() {
    marqRows.forEach((row) => {
      const tr = $(".marq__track", row);
      try { const a = tr && tr.getAnimations && tr.getAnimations()[0]; if (a) marqAnims.push(a); } catch (e) {}
    });
  }
  setTimeout(collectMarq, 300);

  /* ------------------------------------------------------------------
     Hero: brasas (canvas)
     ------------------------------------------------------------------ */
  const hero = $("#inicio");
  const canvas = $("#embers");
  let heroVisible = true;
  const mouse = { x: -9999, y: -9999, nx: 0, ny: 0, tx: 0, ty: 0 };
  let embers = [], ctx = null, cw = 0, ch = 0, dpr = 1, sprite = null;
  function makeSprite(color) {
    const s = document.createElement("canvas"); s.width = s.height = 64;
    const c = s.getContext("2d");
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, color); g.addColorStop(.25, color.replace("1)", ".55)")); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    return s;
  }
  const sprites = [];
  function emberInit() {
    if (!canvas || RM) return;
    ctx = canvas.getContext("2d");
    sprites.push(makeSprite("rgba(242,210,122,1)"), makeSprite("rgba(224,137,46,1)"), makeSprite("rgba(212,163,58,1)"));
    emberResize();
    addEventListener("resize", emberResize);
  }
  function emberResize() {
    if (!canvas) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    cw = r.width; ch = r.height;
    canvas.width = cw * dpr; canvas.height = ch * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = vw < 700 ? 45 : 130;
    embers = [];
    for (let i = 0; i < n; i++) embers.push(newEmber(true));
  }
  function newEmber(init) {
    return {
      x: Math.random() * cw, y: init ? Math.random() * ch : ch + 20,
      vy: .25 + Math.random() * .7, ph: Math.random() * 6.28, amp: 8 + Math.random() * 22,
      sp: .004 + Math.random() * .01, size: 5 + Math.random() * 16, a: .25 + Math.random() * .6,
      s: Math.random() < .55 ? 0 : (Math.random() < .5 ? 1 : 2), ox: 0
    };
  }
  function emberFrame(t) {
    if (!ctx || !heroVisible || document.hidden) return;
    ctx.clearRect(0, 0, cw, ch);
    ctx.globalCompositeOperation = "lighter";
    for (const e of embers) {
      e.y -= e.vy; e.ph += e.sp;
      const dx = e.x - mouse.x, dy = e.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 14000) { const f = (1 - d2 / 14000) * 3; e.ox += (dx / (Math.sqrt(d2) + 1)) * f; }
      e.ox *= 0.94;
      if (e.y < -30) Object.assign(e, newEmber(false));
      const x = e.x + Math.sin(e.ph) * e.amp + e.ox;
      const fade = clamp(e.y / (ch * .25), 0, 1) * clamp((ch - e.y) / 60, 0, 1);
      ctx.globalAlpha = e.a * fade * (.7 + .3 * Math.sin(e.ph * 3));
      ctx.drawImage(sprites[e.s], x - e.size / 2, e.y - e.size / 2, e.size, e.size);
    }
    ctx.globalAlpha = 1;
  }
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver((en) => { heroVisible = en[0].isIntersecting; }, { threshold: 0 }).observe(hero);
  }
  emberInit();

  /* Medallón: inclinación 3D con puntero y parallax de etiquetas */
  const stage = $("#medalStage");
  const tags = $$(".hero__tag");
  const tilt = { rx: 0, ry: 0 };
  if (hero) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
      mouse.tx = (e.clientX / vw - .5) * 2; mouse.ty = (e.clientY / vh - .5) * 2;
    });
    hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; mouse.tx = mouse.ty = 0; });
  }
  function heroTilt() {
    if (!stage || RM || !FINE || vw < 1000) return;
    mouse.nx = lerp(mouse.nx, mouse.tx, .06); mouse.ny = lerp(mouse.ny, mouse.ty, .06);
    stage.style.transform = "perspective(1200px) rotateY(" + (mouse.nx * 8).toFixed(2) + "deg) rotateX(" + (-mouse.ny * 8).toFixed(2) + "deg)";
    tags.forEach((t) => {
      const d = parseFloat(t.getAttribute("data-depth")) || 1;
      t.style.setProperty("--tx", (mouse.nx * 18 * d).toFixed(1) + "px");
      t.style.setProperty("--ty", (mouse.ny * 14 * d).toFixed(1) + "px");
    });
  }

  /* ------------------------------------------------------------------
     Brillo del cursor
     ------------------------------------------------------------------ */
  const glow = $("#glow");
  const cur = { x: 0, y: 0, tx: 0, ty: 0 };
  if (glow && FINE && !RM) {
    addEventListener("pointermove", (e) => { cur.tx = e.clientX; cur.ty = e.clientY; glow.classList.add("is-on"); }, { passive: true });
    document.addEventListener("pointerleave", () => glow.classList.remove("is-on"));
  }

  /* ------------------------------------------------------------------
     Botones magnéticos
     ------------------------------------------------------------------ */
  if (FINE && !RM) {
    $$("[data-magnetic]").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * .22, y = (e.clientY - (r.top + r.height / 2)) * .3;
        b.style.transform = "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ------------------------------------------------------------------
     Tarjetas de expresión: inclinación 3D + brillo especular
     ------------------------------------------------------------------ */
  if (FINE && !RM) {
    $$(".card__inner").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.classList.add("is-tilt");
        c.style.setProperty("--ry", ((px - .5) * 14).toFixed(2) + "deg");
        c.style.setProperty("--rx", ((.5 - py) * 14).toFixed(2) + "deg");
        c.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        c.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      });
      c.addEventListener("pointerleave", () => {
        c.classList.remove("is-tilt"); c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ------------------------------------------------------------------
     Brindar: acordeón de escenas con autoavance
     ------------------------------------------------------------------ */
  const brRow = $("#brRow");
  if (brRow) {
    const panels = $$(".panel", brRow);
    let cur_i = 0, timer = null, stopped = false, brVisible = false;
    const setActive = (i) => {
      cur_i = i;
      panels.forEach((p, k) => {
        const on = k === i;
        p.classList.toggle("is-active", on);
        $(".panel__tab", p).setAttribute("aria-expanded", on ? "true" : "false");
      });
      // reinicia la barra de progreso
      brRow.classList.remove("is-auto"); void brRow.offsetWidth;
      if (!stopped && brVisible) brRow.classList.add("is-auto");
    };
    const schedule = () => {
      clearInterval(timer);
      if (stopped || RM) return;
      timer = setInterval(() => { if (brVisible && !document.hidden) setActive((cur_i + 1) % panels.length); }, 5000);
    };
    panels.forEach((p, i) => {
      $(".panel__tab", p).addEventListener("click", () => { stopped = true; clearInterval(timer); setActive(i); brRow.classList.remove("is-auto"); });
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((en) => {
        const v = en[0].isIntersecting;
        if (v && !brVisible) { brVisible = true; setActive(cur_i); schedule(); }
        else if (!v) { brVisible = false; brRow.classList.remove("is-auto"); }
      }, { threshold: 0.35 }).observe(brRow);
    }
  }

  /* ------------------------------------------------------------------
     Videos: reproducir en vista, proporción real, sonido
     ------------------------------------------------------------------ */
  const vids = $$(".vid");
  vids.forEach((fig) => {
    const v = $("video", fig), snd = $(".vid__snd", fig), fb = $(".vid__fallback", fig);
    if (!v) return;
    const setAR = () => { if (v.videoWidth && v.videoHeight) fig.style.setProperty("--ar", v.videoWidth + " / " + v.videoHeight); if (fb) fb.style.display = "none"; };
    v.addEventListener("loadedmetadata", setAR);
    if (v.readyState >= 1) setAR();
    v.addEventListener("error", () => {  /* con <source> el error se dispara en el hijo: captura */ v.style.display = "none"; if (snd) snd.style.display = "none"; }, true);
    if (snd) snd.addEventListener("click", () => {
      const on = snd.getAttribute("aria-pressed") !== "true";
      // solo un video con sonido a la vez
      vids.forEach((o) => { const ov = $("video", o), os = $(".vid__snd", o); if (ov && o !== fig) { ov.muted = true; os && os.setAttribute("aria-pressed", "false"); } });
      v.muted = !on; snd.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) v.play().catch(() => {});
    });
  });
  if ("IntersectionObserver" in window && vids.length && !RM) {
    const vio = new IntersectionObserver((en) => {
      en.forEach((e) => {
        const v = $("video", e.target); if (!v) return;
        if (e.isIntersecting) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } else v.pause();
      });
    }, { threshold: 0.45 });
    vids.forEach((f) => vio.observe(f));
  }

  /* ------------------------------------------------------------------
     Ficha: miniatura que sigue el cursor
     ------------------------------------------------------------------ */
  const peek = $("#peek"), ficList = $("#ficList");
  const pk = { x: 0, y: 0, tx: 0, ty: 0 };
  if (peek && ficList && FINE && !RM) {
    $$(".fic__row", ficList).forEach((row, i) => {
      row.style.setProperty("--d", (i * 90) + "ms");
      row.addEventListener("pointerenter", () => { peek.src = row.getAttribute("data-img"); peek.classList.add("is-on"); });
      row.addEventListener("pointerleave", () => peek.classList.remove("is-on"));
    });
    ficList.addEventListener("pointermove", (e) => { pk.tx = e.clientX + 28; pk.ty = e.clientY - 120; });
  } else if (ficList) {
    $$(".fic__row", ficList).forEach((row, i) => row.style.setProperty("--d", (i * 90) + "ms"));
  }

  /* FAQ: respaldo para navegadores sin <details name> */
  $$(".faq details").forEach((d) => {
    d.addEventListener("toggle", () => {
      if (!d.open) return;
      $$(".faq details").forEach((o) => { if (o !== d) o.open = false; });
    });
  });

  /* ------------------------------------------------------------------
     Formulario → WhatsApp
     ------------------------------------------------------------------ */
  const form = $("#form");
  if (form) {
    const nombre = $("#f-nombre"), edad = $("#f-edad");
    const eN = $("#e-nombre"), eE = $("#e-edad");
    const setErr = (input, box, msg) => {
      box.textContent = msg || "";
      if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid");
    };
    nombre.addEventListener("input", () => { if (nombre.value.trim()) setErr(nombre, eN, ""); });
    edad.addEventListener("change", () => { if (edad.checked) setErr(edad, eE, ""); });
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      let ok = true;
      if (!nombre.value.trim()) { setErr(nombre, eN, "Dinos tu nombre para poder atenderte."); ok = false; } else setErr(nombre, eN, "");
      if (!edad.checked) { setErr(edad, eE, "Necesitamos que confirmes que eres mayor de 18 años."); ok = false; } else setErr(edad, eE, "");
      if (!ok) { (nombre.value.trim() ? edad : nombre).focus(); return; }
      if (!HAS_WA) return;
      const f = new FormData(form);
      const ciudad = String(f.get("ciudad") || "").trim(), mensaje = String(f.get("mensaje") || "").trim();
      const texto = "Hola, soy " + nombre.value.trim() + ". Me interesa " + f.get("expresion") + " (" + f.get("botellas") + ") para " + String(f.get("ocasion")).toLowerCase() + "." +
        (ciudad ? " Escribo desde " + ciudad + "." : "") + (mensaje ? " " + mensaje : "");
      window.open(waUrl(texto), "_blank", "noopener");
    });
  }

  const yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------
     Botón flotante de WhatsApp: aparece tras el hero
     ------------------------------------------------------------------ */
  const waFloat = $("#waFloat");

  /* ------------------------------------------------------------------
     Bucle principal (rAF) con scroll suavizado → variables CSS
     ------------------------------------------------------------------ */
  let sy = scrollY, vel = 0, lastSy = scrollY, skew = 0;
  function loop(t) {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    const y = scrollY;
    sy += (y - sy) * 0.08;               // scroll suavizado (lerp 0.08)
    vel = lerp(vel, sy - lastSy, .15); lastSy = sy;

    // Progreso de página
    const maxS = document.documentElement.scrollHeight - vh;
    if (progress) progress.style.transform = "scaleX(" + (maxS > 0 ? clamp(y / maxS, 0, 1) : 0).toFixed(4) + ")";

    // Marquee: skew + aceleración
    skew = lerp(skew, clamp(vel * -.35, -6, 6), .12);
    marqRows.forEach((r, i) => r.style.setProperty("--sk", (skew * (i ? -1 : 1)).toFixed(2) + "deg"));
    if (marqAnims.length && !RM) {
      const rate = 1 + clamp(Math.abs(vel) * .35, 0, 5);
      marqAnims.forEach((a) => { try { a.playbackRate = rate; } catch (e) {} });
    }

    // Secciones fijadas (solo si están cerca de la ventana)
    if (!RM) {
      for (const pn of pins) {
        if (!pn.el) continue;
        const { r, t: target } = pinTarget(pn.el);
        if (r.bottom < -vh * .5 || r.top > vh * 1.5) continue;
        pn.p = Math.abs(target - pn.p) < .0004 ? target : lerp(pn.p, target, .1);
        pn.fn(pn.p);
      }
    }

    // Parallax de videos (escritorio)
    if (vw >= 900 && !RM) {
      vids.forEach((f) => {
        const r = f.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const k = parseFloat(f.getAttribute("data-parallax")) || 0;
        f.style.setProperty("--py", (((r.top + r.height / 2 - vh / 2) / vh) * -40 * k).toFixed(1) + "px");
      });
    }

    // Relleno dorado del footer
    if (footBig) {
      const r = footBig.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) footBig.style.setProperty("--fp", clamp((vh - r.top) / (vh * .7), 0, 1).toFixed(3));
    }

    // Hero
    heroTilt();
    emberFrame(t);

    // Brillo del cursor y miniatura de la ficha
    if (glow && FINE && !RM) {
      cur.x = lerp(cur.x, cur.tx, .12); cur.y = lerp(cur.y, cur.ty, .12);
      glow.style.transform = "translate3d(" + cur.x.toFixed(1) + "px," + cur.y.toFixed(1) + "px,0)";
    }
    if (peek && FINE && !RM) {
      pk.x = lerp(pk.x, pk.tx, .14); pk.y = lerp(pk.y, pk.ty, .14);
      peek.style.transform = "translate3d(" + pk.x.toFixed(1) + "px," + pk.y.toFixed(1) + "px,0) rotate(-3deg)";
    }
  }
  requestAnimationFrame(loop);

  /* ------------------------------------------------------------------
     Eventos de scroll / resize (nav, flotante, respaldo de revelado)
     ------------------------------------------------------------------ */
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      navUpdate();
      revealByGeometry();
      if (waFloat) waFloat.classList.toggle("is-show", scrollY > vh * .7);
    });
  }
  function onResize() {
    vw = innerWidth; vh = innerHeight;
    expMeasure();
    onScroll();
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onResize);
  addEventListener("orientationchange", onResize);
  addEventListener("load", () => { expMeasure(); revealByGeometry(); });

  expMeasure();
  setTour(0);
  expDotsUpdate();
  navUpdate();
  revealByGeometry();
  // Respaldos finales: nada se queda oculto
  setTimeout(() => { expMeasure(); revealByGeometry(); }, 2000);
  setTimeout(() => { expMeasure(); revealByGeometry(); }, 4500);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { expMeasure(); revealByGeometry(); });
})();
