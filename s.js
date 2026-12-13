(() => {
const D = document, H = D.documentElement, B = D.body, $ = (s, r = D) => r.querySelector(s), $$ = (s, r = D) => [...r.querySelectorAll(s)];
const show = () => H.classList.remove('pre');
if (!window.gsap || !window.ScrollTrigger) { show(); return; }
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
B.classList.remove('no-js'); B.classList.add(RM ? 'rm' : 'js');
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const main = $('#main'), foot = $('#foot'), top = $('.top');

/* P3: le lettere che rotolano */
$$('.roll').forEach(a => {
  a.setAttribute('aria-label', a.dataset.l);
  a.innerHTML = '<span class="rin" aria-hidden="true">' + [...a.dataset.l].map((c, k) => `<span class="c" data-c="${c}" style="--k:${k}">${c}</span>`).join('') + '</span>';
});

/* P2: il cerchio parte dal punto in cui entra il puntatore */
$$('.fill').forEach(b => {
  const i = $('i', b), put = e => { const r = b.getBoundingClientRect(); i.style.left = e.clientX - r.left + 'px'; i.style.top = e.clientY - r.top + 'px'; };
  b.addEventListener('mouseenter', put); b.addEventListener('mouseleave', put);
});

/* F1: il footer sta fermo sotto la pagina (solo quando è fisso) */
const fixed = () => getComputedStyle(foot).position === 'fixed';
const fit = () => { main.style.marginBottom = fixed() ? foot.offsetHeight + 'px' : '0'; };
fit();

/* menu sul telefono */
(() => {
  const b = $('.mb'), m = $('#mn'); if (!b || !m) return;
  const set = on => {
    m.classList.toggle('on', on); b.setAttribute('aria-expanded', on); b.textContent = on ? 'Chiudi' : 'Menu';
    m.inert = !on; if (on) top.classList.remove('hid');
    if (window.lenis) on ? lenis.stop() : lenis.start();
    H.style.overflow = on ? 'hidden' : '';
  };
  set(false);
  b.addEventListener('click', () => set(!m.classList.contains('on')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('on')) set(false); });
  matchMedia('(min-width:821px)').addEventListener('change', e => { if (e.matches) set(false); });
})();

/* orari: il giorno di oggi (ora di Bologna) */
(() => {
  const l = $$('.hrs li'); if (!l.length) return;
  const d = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'Europe/Rome' }).format(new Date());
  const k = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(d);
  if (l[k]) l[k].classList.add('on');
})();

/* G7 fisarmonica */
const ac = $$('#acc > button'), acOn = p => ac.forEach(q => { q.classList.toggle('on', q === p); q.setAttribute('aria-expanded', q === p); });
ac.forEach(p => { p.addEventListener('mouseenter', () => acOn(p)); p.addEventListener('click', () => acOn(p)); p.addEventListener('focus', () => acOn(p)); });
if (ac.length) acOn(ac[0]);

/* G6 pila */
(() => {
  const el = $('#pile'); if (!el) return;
  let ord = $$('.pl', el), busy = false; const n = ord.length, rot = [0, 4, -5, 7, -3];
  const lay = (d = 0.6) => ord.forEach((c, k) => { c.style.zIndex = n - k; c.tabIndex = k ? -1 : 0; gsap.to(c, { x: k * 18, y: k * -11, rotate: rot[k], scale: 1 - k * 0.03, duration: RM ? 0 : d, ease: 'power3.out' }); });
  lay(0);
  const next = () => {
    if (busy) return; busy = true; const c = ord[0];
    gsap.to(c, { x: -340, rotate: -16, duration: RM ? 0 : 0.38, ease: 'power2.in', onComplete: () => { ord.push(ord.shift()); lay(); busy = false; } });
  };
  el.addEventListener('click', e => { if (e.target.closest('.pl') === ord[0]) next(); });
})();

/* G2 carosello curvo */
(() => {
  const st = $('#cv'); if (!st) return;
  const it = $$('.cvi', st), n = it.length, STEP = 24, PX = innerWidth < 760 ? 229 : 309, nm = it.map(c => c.dataset.n);
  let pos = 0, tgt = 0, down = false, lx = 0, v = 0, cur = -1, vis = false, moved = 0;
  function lay() {
    it.forEach((c, i) => {
      let d = i - pos; d = ((d + n / 2) % n + n) % n - n / 2;
      c.style.transform = `rotateY(${d * STEP}deg) translateZ(-760px)`;
      c.style.visibility = Math.abs(d) > 3.2 ? 'hidden' : 'visible';
      c.style.opacity = 1 - Math.min(1, Math.abs(d) / 3.4) * 0.72;
    });
    const k = ((Math.round(pos) % n) + n) % n;
    if (k !== cur) { cur = k; $('#cvt').textContent = nm[k]; }
  }
  st.addEventListener('pointerdown', e => { down = true; moved = 0; lx = e.clientX; v = 0; st.setPointerCapture(e.pointerId); st.style.cursor = 'grabbing'; });
  st.addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - lx; lx = e.clientX; moved += Math.abs(d); pos -= d / PX; v = -d / PX; });
  const up = () => { if (!down) return; down = false; st.style.cursor = ''; tgt = Math.round(pos + v * 9); };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  st.addEventListener('keydown', e => { if (e.key === 'ArrowRight') tgt = Math.round(tgt) + 1; else if (e.key === 'ArrowLeft') tgt = Math.round(tgt) - 1; });
  it.forEach((c, i) => c.addEventListener('click', () => { if (moved > 6) return; let d = i - Math.round(tgt); d = ((d + n / 2) % n + n) % n - n / 2; tgt = Math.round(tgt) + d; }));
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(st);
  lay();
  gsap.ticker.add(() => { if (!vis) return; if (!down) pos += (tgt - pos) * (RM ? 1 : 0.085); lay(); });
})();

/* C1 scheda inclinata */
(() => {
  const t = $('.tilt'); if (!t || RM) return; const s = t.parentNode;
  s.addEventListener('mousemove', e => {
    const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(t, { rotateY: gsap.utils.clamp(-12, 12, x * 18), rotateX: gsap.utils.clamp(-12, 12, -y * 18), duration: 0.5, ease: 'power3.out' });
    t.style.setProperty('--gx', (x + 0.5) * 100 + '%'); t.style.setProperty('--gy', (y + 0.5) * 100 + '%');
  });
  s.addEventListener('mouseleave', () => gsap.to(t, { rotateX: 0, rotateY: 0, duration: 1, ease: 'elastic.out(1,.5)' }));
})();

/* C2 bordo illuminato: schede della visita e griglia della vetrina */
$$('.spot,.vg').forEach(g => {
  const cs = [...g.children];
  g.addEventListener('mousemove', e => cs.forEach(c => { const r = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - r.left + 'px'); c.style.setProperty('--y', e.clientY - r.top + 'px'); }));
  g.addEventListener('mouseleave', () => cs.forEach(c => { c.style.setProperty('--x', '-300px'); c.style.setProperty('--y', '-300px'); }));
});

/* scheda del pezzo */
(() => {
  const dg = $('#dg'); if (!dg) return;
  const im = $('img', dg), h = $('h3', dg), dl = $('dl', dg);
  $$('.vc').forEach(b => b.addEventListener('click', () => {
    im.src = $('img', b).src; im.alt = b.dataset.n; h.textContent = b.dataset.n; dl.textContent = '';
    JSON.parse(b.dataset.r).forEach(([k, v]) => { const r = D.createElement('div'), dt = D.createElement('dt'), dd = D.createElement('dd'); dt.textContent = k; dd.textContent = v; r.append(dt, dd); dl.append(r); });
    dl.hidden = !dl.children.length;
    dg.showModal(); if (window.lenis) lenis.stop();
  }));
  dg.addEventListener('close', () => { if (window.lenis) lenis.start(); });
  dg.addEventListener('click', e => { if (e.target === dg) dg.close(); });
  $('.dgx', dg).addEventListener('click', () => dg.close());
})();

/* striscia di foto: si trascina anche col mouse */
$$('.bn').forEach(s => {
  let d = false, x = 0, l = 0;
  s.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; d = true; x = e.clientX; l = s.scrollLeft; s.setPointerCapture(e.pointerId); s.style.cursor = 'grabbing'; });
  s.addEventListener('pointermove', e => { if (d) s.scrollLeft = l - (e.clientX - x); });
  const up = () => { d = false; s.style.cursor = ''; };
  s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
});

if (RM) { show(); addEventListener('resize', fit); return; }

/* scorrimento morbido */
const lenis = new Lenis({ lerp: 0.09, autoRaf: false });
window.lenis = lenis;
lenis.on('scroll', ScrollTrigger.update);
lenis.on('scroll', l => { if (Math.abs(l.velocity) > 0.4) top.classList.toggle('hid', l.direction > 0 && l.scroll > 300); });
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { duration: 1.4 }); }));

/* apertura: il logo al centro, una luce che segue il puntatore, poi il logo va al suo posto */
(() => {
  const bg = $('.enb'), lg = $('.enl'); if (!bg || !H.classList.contains('ix')) return;
  const sv = $('svg', lg), sm = $('small', lg); let gone = false;
  lenis.stop(); scrollTo(0, 0);
  bg.addEventListener('pointermove', e => {
    if (gone) return;
    bg.style.setProperty('--mx', e.clientX + 'px'); bg.style.setProperty('--my', e.clientY + 'px');
    gsap.to(lg, { x: (e.clientX / innerWidth - 0.5) * 26, duration: 0.9, ease: 'power3.out', overwrite: 'auto' });
  });
  gsap.fromTo(sv, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.5, ease: 'power3.inOut', delay: 0.15 });
  gsap.fromTo(sm, { opacity: 0 }, { opacity: 1, duration: 0.8, delay: 1.1 });
  const go = () => {
    if (gone) return; gone = true;
    gsap.killTweensOf(lg); gsap.killTweensOf(sv); gsap.set(sv, { clipPath: 'none' });
    const a = sv.getBoundingClientRect(), b = $('.logo svg').getBoundingClientRect(), k = b.width / a.width;
    gsap.to(sm, { opacity: 0, duration: 0.3 });
    gsap.to(sv, { x: b.left - a.left, y: b.top - a.top, scale: k, transformOrigin: '0 0', duration: 1.15, ease: 'power3.inOut' });
    gsap.to(bg, { clipPath: 'inset(0 0 100% 0)', duration: 1.15, ease: 'power3.inOut', onComplete: () => { H.classList.remove('ix'); lenis.start(); } });
  };
  gsap.set(bg, { clipPath: 'inset(0 0 0% 0)' });
  const t = setTimeout(go, 2700);
  bg.addEventListener('click', () => { clearTimeout(t); go(); });
})();

const words = el => { el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' '); return $$('.w', el); };

function init() {
  /* S5: per primo, perché blocca la pagina */
  (() => {
    const w = $('.hz'), t = $('.hzt'); if (!w) return; const d = () => Math.max(0, t.scrollWidth - w.clientWidth);
    gsap.to(t, { x: () => -d(), ease: 'none', scrollTrigger: { trigger: w, pin: true, scrub: 0.6, start: 'center center', end: () => '+=' + d(), invalidateOnRefresh: true } });
  })();

  /* S6 */
  const g = $('.grow'), mob = innerWidth < 760;
  if (g) gsap.timeline({ scrollTrigger: { trigger: g, start: 'top top', end: 'bottom bottom', scrub: true } })
    .fromTo($('img', g), { clipPath: mob ? 'inset(30% 12% 18% 12%)' : 'inset(28% 27% 12% 27%)', scale: 1.22 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, ease: 'none', duration: 1 }, 0)
    .fromTo($('.gv', g), { opacity: 0 }, { opacity: 1, ease: 'none', duration: 1 }, 0)
    .fromTo([$('.g0', g), $('.g1', g)], { opacity: 1 }, { opacity: 0, duration: 0.18, ease: 'none' }, 0.02)
    .fromTo($('.g2', g), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3 }, 0.7);

  /* S7 */
  $$('[data-bg]').forEach(b => ScrollTrigger.create({
    trigger: b, start: 'top 55%', end: 'bottom 55%',
    onToggle: s => { if (s.isActive) gsap.to(main, { backgroundColor: b.dataset.bg, color: b.dataset.fg, '--gl': b.dataset.bg === '#0a0a0a' ? 0 : 1, duration: 0.8, ease: 'power2.out', overwrite: 'auto' }); }
  }));

  /* T8 */
  (() => {
    const rw = $('.rw'); if (!rw) return; const it = $$('span', rw); let k = 0;
    gsap.set(it, { yPercent: 115 }); gsap.set(it[0], { yPercent: 0 }); rw.style.width = it[0].offsetWidth + 4 + 'px';
    setInterval(() => {
      if (D.hidden) return; const p = it[k]; k = (k + 1) % it.length;
      gsap.to(p, { yPercent: -115, duration: 0.8, ease: 'power3.inOut' });
      gsap.fromTo(it[k], { yPercent: 115 }, { yPercent: 0, duration: 0.8, ease: 'power3.inOut' });
      gsap.to(rw, { width: it[k].offsetWidth + 4, duration: 0.8, ease: 'power3.inOut' });
    }, 2400);
  })();

  /* T5 */
  $$('.ink span').forEach(ink => gsap.fromTo(ink, { backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', ease: 'none', scrollTrigger: { trigger: ink, start: 'top 82%', end: 'bottom 45%', scrub: true } }));

  /* T6 */
  if ($('.nums')) ScrollTrigger.create({ trigger: '.nums', start: 'top 82%', once: true, onEnter: () => $$('.nums b').forEach((b, i) => {
    const to = +b.dataset.v, o = { v: to > 1000 ? to - 120 : 0 };
    gsap.to(o, { v: to, duration: 2, delay: i * 0.12, ease: 'power3.out', onUpdate: () => b.textContent = Math.round(o.v) });
  }) });

  /* T3 */
  $$('[data-t3]').forEach(el => {
    const ws = words(el); gsap.set(ws, { opacity: 0 });
    ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => gsap.fromTo(ws, { filter: 'blur(14px)', opacity: 0, y: 14 }, { filter: 'blur(0px)', opacity: 1, y: 0, duration: 1.1, ease: 'power2.out', stagger: 0.08, clearProps: 'filter' }) });
  });
  show();

  /* T2 */
  $$('[data-t2]').forEach(p => gsap.to(words(p), { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 48%', scrub: true } }));

  /* S2 */
  const cs = $$('.stk');
  cs.forEach((c, i) => { if (i < cs.length - 1) gsap.to(c, { scale: 0.9 + i * 0.02, ease: 'none', scrollTrigger: { trigger: cs[i + 1], start: 'top bottom', end: 'top 120px', scrub: true } }); });

  /* foto che si aprono entrando */
  $$('[data-rv]').forEach(f => {
    const im = $('img', f);
    gsap.fromTo(im, { scale: 1.16 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top 100%', end: 'bottom 30%', scrub: true } });
  });

  /* foto della via: scorrono a velocità diverse */
  if (innerWidth > 760) $$('[data-pl]').forEach(f => gsap.fromTo(f, { y: -f.dataset.pl }, { y: +f.dataset.pl, ease: 'none', scrollTrigger: { trigger: f.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* pezzi che galleggiano */
  $$('[data-fl]').forEach(f => gsap.fromTo(f, { y: 36 }, { y: -36, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } }));

  /* blocchi che entrano */
  $$('[data-in]').forEach(el => {
    const k = el.dataset.in === 'k' ? [...el.children] : el;
    gsap.set(k, { opacity: 0, y: 26 });
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => gsap.to(k, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.06, clearProps: 'transform' }) });
  });

  /* F1 */
  if (fixed()) gsap.fromTo('#foot .fw', { yPercent: -60 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: main, start: 'bottom bottom', end: () => '+=' + foot.offsetHeight, scrub: true, invalidateOnRefresh: true } });

  fit(); ScrollTrigger.refresh();
  if (location.hash && $(location.hash)) lenis.scrollTo($(location.hash), { immediate: true });
}
Promise.all([D.fonts ? D.fonts.ready : 0, new Promise(r => D.readyState === 'complete' ? r() : addEventListener('load', r))]).then(init);
let rw = innerWidth; addEventListener('resize', () => { fit(); if (innerWidth !== rw) { rw = innerWidth; ScrollTrigger.refresh(); } });
})();
