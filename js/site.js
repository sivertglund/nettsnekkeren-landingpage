/* Nettsnekkeren — meny, inntoning, ingresser som lyser opp ord for ord og prosesslinjen */
(function () {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nav = document.querySelector(".nav");

  /* myk scrolling med musehjul og styreflate: siden glir mot målet i stedet for å hoppe.
     Lerretet kaller window.nsTick først i hver ramme, så figurene og teksten alltid er i takt. */
  if (matchMedia("(pointer: fine)").matches && !reduce) {
    let target = window.scrollY, cur = target, active = false, last = 0, loop = false;
    const maxY = () => document.documentElement.scrollHeight - window.innerHeight;
    const tick = (now) => {
      if (!active || now === last) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      cur += (target - cur) * (1 - Math.exp(-dt * 6.2));
      if (Math.abs(target - cur) < 0.35) { cur = target; active = false; }
      window.scrollTo({ top: cur, behavior: "instant" });
    };
    const run = (now) => { tick(now); if (active) requestAnimationFrame(run); else loop = false; };
    window.nsTick = tick;
    window.addEventListener("wheel", (e) => {
      if (e.ctrlKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!active) { target = cur = window.scrollY; last = 0; }
      const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1);
      target = Math.max(0, Math.min(maxY(), target + d));
      active = true;
      if (!loop) { loop = true; requestAnimationFrame(run); }
    }, { passive: false });
    // tastatur, rullefelt og lenker scroller som vanlig; vi fortsetter derfra
    window.addEventListener("scroll", () => { if (!active) target = cur = window.scrollY; }, { passive: true });
  }

  /* overskrift der ordene reiser seg ved lasting */
  document.querySelectorAll("[data-words]").forEach((el) => {
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.innerHTML = text.split(/\s+/).map((w, i) => `<span class="wd" aria-hidden="true"><span style="animation-delay:${0.15 + i * 0.07}s">${w}</span></span>`).join(" ");
  });

  /* overskrifter: ordene glir opp bak en maske, ett og ett, når de kommer til syne */
  document.querySelectorAll(".h2[data-reveal]").forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute("aria-label", el.textContent.trim());
    el.innerHTML = words.map((w, i) => `<span class="rw" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(" ");
    el.classList.add("h2--words");
  });

  /* ingresser som lyser opp ord for ord mens de scrolles inn */
  const scrubs = Array.from(document.querySelectorAll("[data-scrub]")).map((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");
    return { el, words: Array.from(el.querySelectorAll(".w")), lit: -1 };
  });

  /* prosesslinjen fylles steg for steg mens du scroller */
  const stepLists = Array.from(document.querySelectorAll(".steps"));
  let ticking = false;
  const heroInner = document.querySelector(".hero > .wrap");
  // menyen viser hvilken del av siden du er i
  const navLinks = Array.from(document.querySelectorAll('.nav__links a[href^="#"]')).map((a) => ({ a, sec: document.querySelector(a.getAttribute("href")) })).filter((x) => x.sec);
  let navOn = null;
  function update() {
    ticking = false;
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 8);
    const vh = window.innerHeight;
    let on = null;
    for (const l of navLinks) { const r = l.sec.getBoundingClientRect(); if (r.top < vh * 0.5 && r.bottom > vh * 0.5) on = l.a; }
    if (on !== navOn) {
      if (navOn) navOn.removeAttribute("aria-current");
      if (on) on.setAttribute("aria-current", "location");
      navOn = on;
    }
    if (heroInner && !reduce) {                             // heroens tekst tones ut og henger litt igjen mens du scroller forbi
      const y = window.scrollY, t = Math.min(1, Math.max(0, (y - vh * 0.06) / (vh * 0.42)));
      if (y < vh * 1.2) { heroInner.style.opacity = (1 - t * t * (3 - 2 * t)).toFixed(3); heroInner.style.transform = `translate3d(0, ${(y * 0.18).toFixed(1)}px, 0)`; }
    }
    for (const sc of scrubs) {
      const r = sc.el.getBoundingClientRect();
      // dempingen finnes bare mens ingressen er i nærheten; ellers står teksten i full kontrast
      // ordene tennes fra avsnittet kommer inn nederst til hele avsnittet står godt synlig på skjermen
      const start = vh * 1.02, end = Math.min(vh * 0.9 - r.height, vh * 0.7);
      const p = reduce || r.top > vh * 1.6 ? 1 : Math.min(1, Math.max(0, (start - r.top) / (start - end)));
      const lit = Math.round(p * sc.words.length);
      if (lit === sc.lit) continue;
      sc.lit = lit;
      sc.words.forEach((w, i) => w.classList.toggle("on", i < lit));
    }
    for (const list of stepLists) {
      const r = list.getBoundingClientRect(), items = list.children;
      const p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (vh * 0.55)));
      for (let i = 0; i < items.length; i++) {
        const f = reduce ? 1 : Math.min(1, Math.max(0, p * items.length - i));
        items[i].style.setProperty("--f", f.toFixed(3));
        items[i].classList.toggle("on", f > 0.05);
      }
    }
  }
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener("resize", update);
  update();

  /* hylla: sidene står side om side på skrå. Siden du peker på, dras fram foran hylla og vender seg mot deg der den står.
     Alle de andre står stille bak, så pekeren alltid er over siden du ser på. Klikk åpner nettsiden
     (mobil: første trykk drar siden fram, neste åpner den). Sonene som fanger pekeren flyttes bare når en side åpnes eller lukkes. */
  const shelf = document.querySelector(".shelf");
  if (shelf) {
    const items = Array.from(shelf.querySelectorAll(".shelf__item")), row = shelf.querySelector(".shelf__row");
    const label = shelf.querySelector(".shelf__label"), narrow = window.matchMedia("(max-width: 900px)");
    const n = items.length;
    const winOf = (it) => it.querySelector(".shelf__win");
    let cur = -1, timer = 0, leaveT = 0, spacer = null, w = 0, P = 1900, RY = [], rest = null, LIFT = 180;
    const zones = items.map((it, k) => {                         // én usynlig sone per side
      const z = document.createElement("div"); z.className = "shelf__zone"; z.setAttribute("aria-hidden", "true");
      z.addEventListener("mouseenter", () => { clearTimeout(leaveT); clearTimeout(timer); if (k !== cur) timer = setTimeout(() => open(k), cur < 0 ? 110 : 160); });
      z.addEventListener("click", () => { if (k === cur) winOf(items[k]).closest("a").click(); else { clearTimeout(timer); open(k); } });
      shelf.appendChild(z); return z;
    });
    function place() {                                           // hvileplassene: sentrum og vinkel for hver side
      w = winOf(items[0]).offsetWidth; P = parseFloat(getComputedStyle(shelf).perspective) || 1900;
      const wide = !narrow.matches, step = wide ? Math.min(w * 0.29, (shelf.clientWidth - w * 0.72) / (n - 1)) : w * 0.34;
      RY = items.map((it, i) => {
        const x = wide ? (i - (n - 1) / 2) * step : w * 0.4 + i * step + 16, ry = wide ? 50 - Math.atan(x / P) * 51.6 : 48;
        it.style.setProperty("--x", `${x.toFixed(1)}px`); it.style.setProperty("--ry", `${ry.toFixed(1)}deg`);
        return ry * Math.PI / 180;
      });
      LIFT = Math.round((w / 2) * Math.sin(Math.max(...RY)) + 36);   // langt nok fram til å ligge foran naboene
      shelf.style.setProperty("--lift", `${LIFT}px`);
      if (!wide) {
        if (!spacer) { spacer = document.createElement("div"); spacer.className = "shelf__spacer"; shelf.appendChild(spacer); }
        spacer.style.width = `${w * 0.4 + (n - 1) * step + w * 0.75 + 32}px`;
      }
    }
    function measure() {                                         // kantene i ro, slik de faktisk ses (med perspektiv)
      shelf.classList.add("is-measuring");
      const s = shelf.getBoundingClientRect(), rects = items.map((it) => winOf(it).getBoundingClientRect());
      shelf.classList.remove("is-measuring");
      const x0 = s.left - shelf.scrollLeft;
      rest = { E: rects.map((r) => r.left - x0), V: rects[n - 1].width, top: Math.min(...rects.map((r) => r.top)) - s.top, bottom: Math.max(...rects.map((r) => r.bottom)) - s.top };
    }
    const put = (z, l, r, t, b) => { const wd = r - l; z.style.display = wd > 4 ? "" : "none"; Object.assign(z.style, { left: `${l}px`, width: `${Math.max(0, wd)}px`, top: `${t}px`, height: `${b - t}px` }); };
    function setZones(i, a, F) {                                 // hver sone dekker det du faktisk ser av siden
      items.forEach((it, k) => {
        let l = rest.E[k], r = k < n - 1 ? rest.E[k + 1] : rest.E[k] + rest.V;
        if (i < 0) return put(zones[k], l, r, rest.top - 8, rest.bottom + 8);
        if (k === i) return put(zones[k], a, a + F, rest.top - 36, rest.bottom + 30);
        if (k < i) r = Math.min(r, a); else l = Math.max(l, a + F);
        put(zones[k], l, r, rest.top - 8, rest.bottom + 8);
      });
    }
    // fra ønsket venstrekant (det du ser) til sentrum i hylla, med perspektivet regnet inn
    const centerFacing = (S) => { const o = shelf.scrollLeft + shelf.clientWidth / 2; return o + (S - o) * (P - LIFT) / P - row.offsetLeft + w / 2; };
    function open(i) {
      if (i === cur) return;
      if (i >= 0 && items[i].style.pointerEvents === "none") return;   // siden er i ferd med å bli stjernestøv
      cur = i;
      label.classList.remove("on");
      items.forEach((it, k) => { it.classList.toggle("is-open", k === i); if (k !== i) it.style.removeProperty("--ax"); });
      shelf.classList.toggle("has-open", i >= 0);
      if (i < 0) { setZones(-1); return; }
      const F = w * P / (P - LIFT), sl = shelf.scrollLeft, cw = shelf.clientWidth;
      const a = Math.max(sl + 10, Math.min(rest.E[i], sl + cw - F - 10));   // der den står, men aldri utenfor kanten
      items[i].style.setProperty("--ax", `${centerFacing(a).toFixed(1)}px`);
      setZones(i, a, F);
      const it = items[i];
      label.querySelector("b").textContent = it.dataset.name;
      label.querySelector("small").textContent = `${it.dataset.what} · ${it.dataset.domain} ↗`;
      label.querySelector("em").textContent = it.dataset.extra || "";
      const oy = shelf.clientHeight * 0.3, bottom = oy + (rest.bottom - 18 - oy) * P / (P - LIFT);   // underkanten slik den ses, trukket fram
      label.style.left = `${Math.max(sl + 8, Math.min(a, sl + cw - label.offsetWidth - 8))}px`;
      label.style.top = `${bottom + 12}px`;
      clearTimeout(open.t); open.t = setTimeout(() => { if (cur === i) label.classList.add("on"); }, 300);
    }
    const close = () => open(-1);
    shelf.addEventListener("mouseleave", () => { clearTimeout(timer); clearTimeout(leaveT); leaveT = setTimeout(close, 240); });
    shelf.addEventListener("mouseenter", () => clearTimeout(leaveT));
    items.forEach((it, i) => it.querySelector("a").addEventListener("focus", () => open(i)));
    shelf.addEventListener("focusout", (e) => { if (!shelf.contains(e.relatedTarget)) close(); });
    document.addEventListener("click", (e) => { if (!shelf.contains(e.target)) close(); });
    window.addEventListener("scroll", () => {                   // legges tilbake før hylla smuldrer opp
      if (cur < 0) return;
      const r = shelf.getBoundingClientRect();
      if (r.top + r.height / 2 < window.innerHeight * 0.56 || r.top > window.innerHeight) close();
    }, { passive: true });
    let sl = 0, st = 0;
    shelf.addEventListener("scroll", () => {                     // sveipet: lukk, og mål hvileplassene på nytt når hylla står stille
      if (cur >= 0 && Math.abs(shelf.scrollLeft - sl) > 4) close();
      sl = shelf.scrollLeft; clearTimeout(st); st = setTimeout(() => { if (cur < 0) { measure(); setZones(-1); } }, 140);
    }, { passive: true });
    const setup = () => { cur = -1; shelf.classList.remove("has-open"); items.forEach((it) => it.classList.remove("is-open")); label.classList.remove("on"); place(); measure(); setZones(-1); if (window.nsRelayout) window.nsRelayout(); };
    setup();
    if (document.fonts) document.fonts.ready.then(setup);
    let rt = 0; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(setup, 160); });
  }

  /* anmeldelser på andre språk: originalen først, oversettelsen ved trykk, som hos Google */
  document.querySelectorAll(".gr__trbtn").forEach((b) => b.addEventListener("click", () => {
    const fig = b.closest(".gr"), on = b.getAttribute("aria-expanded") !== "true";
    fig.querySelector(".gr__text").hidden = on; fig.querySelector(".gr__tr").hidden = !on;
    b.setAttribute("aria-expanded", String(on));
    b.textContent = on ? "Se originalteksten (engelsk)" : "Se oversettelsen (norsk)";
  }));

  /* inntoning når innholdet kommer til syne */
  const items = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window) || reduce) { items.forEach((el) => el.classList.add("in")); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }, { rootMargin: "0px 0px -8% 0px" });
  items.forEach((el) => io.observe(el));
})();
