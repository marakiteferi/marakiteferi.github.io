/* Maraki Teferi Kassa · v2 interactions */
(() => {
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);

  $('#year').textContent = new Date().getFullYear();

  /* ---- Clock (Adama, EAT) ---- */
  const clock = $('#clock');
  const tickClock = () => {
    try {
      clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Addis_Ababa' }).format(new Date());
    } catch (e) {}
  };
  tickClock(); setInterval(tickClock, 15000);

  /* ---- Theme ---- */
  $('#theme-toggle').addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  /* ---- Mobile menu ---- */
  const menu = $('#menu'), menuBtn = $('#menu-toggle');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.textContent = open ? 'Close' : 'Menu';
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  menuBtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---- Smooth scroll ---- */
  let lenis = null;
  if (!reduced && window.Lenis && hasGsap) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const target = id === '#top' ? 0 : $(id);
    if (target === null) return;
    e.preventDefault();
    setMenu(false);
    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else if (target === 0) scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    else target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }));

  /* ---- Nav: hide on scroll down, show on up ---- */
  const nav = $('.nav');
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('solid', y > 40);
    nav.classList.toggle('hide', y > 300 && y > lastY && !menu.classList.contains('open'));
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });

  const sections = $$('main section[id]');
  const links = $$('#menu a');
  const spy = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) links.forEach(l => l.classList.toggle('active', l.hash === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  /* ---- Custom cursor ---- */
  if (fine && !reduced) {
    const cur = $('.cursor'), label = $('.cursor-label');
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; cur.style.opacity = 1; }, { passive: true });
    document.addEventListener('pointerleave', () => { cur.style.opacity = 0; });
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); };
    loop();
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('pointerenter', () => { label.textContent = el.dataset.cursor; cur.classList.add('on'); });
      el.addEventListener('pointerleave', () => cur.classList.remove('on'));
    });
    /* magnetic */
    $$('.pill, .mail').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * .22, dy = (e.clientY - r.top - r.height / 2) * .35;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transition = 'transform .5s cubic-bezier(.2,.8,.2,1)'; el.style.transform = ''; setTimeout(() => el.style.transition = '', 500); });
    });
  }

  /* ---- Hero field: a dot grid that bends away from the cursor ---- */
  const c = $('#field'), ctx = c.getContext('2d');
  let W, H, dpr, dots = [], mx = -9999, my = -9999, running = true, fieldRaf;
  const col = v => getComputedStyle(root).getPropertyValue(v).trim();
  function sizeField() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = c.clientWidth; H = c.clientHeight;
    c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const gap = W < 700 ? 26 : 34;
    dots = [];
    for (let y = gap / 2; y < H; y += gap) for (let x = gap / 2; x < W; x += gap) dots.push({ x, y, ox: x, oy: y });
  }
  function drawField() {
    const ink = col('--ink'), hot = col('--hot');
    ctx.clearRect(0, 0, W, H);
    const R = 140;
    for (const d of dots) {
      const dx = d.ox - mx, dy = d.oy - my, dist = Math.hypot(dx, dy);
      let tx = d.ox, ty = d.oy, near = 0;
      if (dist < R) { near = 1 - dist / R; const f = near * 22; tx += dx / (dist || 1) * f; ty += dy / (dist || 1) * f; }
      d.x += (tx - d.x) * .15; d.y += (ty - d.y) * .15;
      ctx.fillStyle = near > .35 ? hot : ink;
      ctx.globalAlpha = near > .35 ? .9 : .13 + near * .4;
      const s = 1.2 + near * 1.8;
      ctx.fillRect(d.x - s / 2, d.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
    if (running && !reduced) fieldRaf = requestAnimationFrame(drawField);
  }
  sizeField(); drawField();
  addEventListener('resize', () => { sizeField(); if (reduced) drawField(); });
  c.parentElement.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; if (reduced) drawField(); });
  c.parentElement.addEventListener('pointerleave', () => { mx = my = -9999; });
  new IntersectionObserver(([en]) => {
    running = en.isIntersecting; cancelAnimationFrame(fieldRaf);
    if (running && !reduced) fieldRaf = requestAnimationFrame(drawField);
  }).observe(c);
  $('#theme-toggle').addEventListener('click', () => { if (reduced) requestAnimationFrame(drawField); });

  /* ---- Split statement into words ---- */
  $$('[data-split]').forEach(el => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');
  });

  /* ---- No GSAP or reduced motion: show everything and stop ---- */
  const loader = $('.loader');
  if (!hasGsap || reduced) {
    if (loader) loader.remove();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  const ease = 'power4.out';

  /* ---- Preloader → hero intro ---- */
  const count = $('#count');
  const n = { v: 0 };
  gsap.set('.hero-name .word', { yPercent: 110 });
  gsap.set(['.hero-meta p', '.hero-foot > *', '.nav'], { autoAlpha: 0, y: 16 });
  const intro = gsap.timeline({ delay: .15 });
  intro
    .to(n, { v: 100, duration: 1.5, ease: 'power2.inOut', onUpdate: () => { count.textContent = String(Math.round(n.v)).padStart(3, '0'); } })
    .to('.loader-bar i', { scaleX: 1, duration: 1.5, ease: 'power2.inOut' }, 0)
    .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, '+=.1')
    .to('.hero-name .word', { yPercent: 0, duration: 1.3, ease, stagger: .09 }, '-=.55')
    .to(['.nav', '.hero-meta p', '.hero-foot > *'], { autoAlpha: 1, y: 0, duration: .9, ease, stagger: .06 }, '-=.9')
    .add(() => { loader.remove(); ScrollTrigger.refresh(); });

  /* ---- Hero scroll-out ---- */
  gsap.to('.hero-name', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('#field', { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center top', end: 'bottom top', scrub: true } });

  /* ---- Ticker reacts to scroll velocity ---- */
  const track = $('.ticker-track');
  let tx = 0, vel = 0;
  ScrollTrigger.create({ onUpdate: s => { vel = s.getVelocity(); } });
  gsap.ticker.add(() => {
    const half = track.scrollWidth / 2;
    tx -= .6 + Math.min(Math.abs(vel) / 220, 14);
    vel *= .92;
    if (-tx >= half) tx += half;
    gsap.set(track, { x: tx, skewX: gsap.utils.clamp(-8, 8, -vel / 300) });
  });

  /* ---- Statement: words light up as you scroll ---- */
  gsap.fromTo('.statement-text .w', { opacity: .14 }, {
    opacity: 1, stagger: .1, ease: 'none',
    scrollTrigger: { trigger: '.statement-text', start: 'top 80%', end: 'bottom 45%', scrub: true }
  });

  /* ---- Section heads: rule draws, title rises ---- */
  $$('.sec-head').forEach(h => {
    gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 85%' } })
      .from(h.querySelector('.sec-title .mask > span'), { yPercent: 105, duration: 1.2, ease })
      .from([h.querySelector('.sec-num'), h.querySelector('.sec-note')], { autoAlpha: 0, y: 10, duration: .8, ease, stagger: .08 }, '-=.9');
  });
  $$('.sec-head').forEach(h => {
    const rule = document.createElement('i');
    rule.className = 'rule';
    Object.assign(rule.style, { position: 'absolute', left: 0, right: 0, top: 0, height: '1px', background: 'var(--hot)', transformOrigin: 'left', transform: 'scaleX(0)' });
    h.appendChild(rule);
    gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 85%' } })
      .to(rule, { scaleX: 1, duration: 1.1, ease: 'expo.inOut' })
      .to(rule, { autoAlpha: 0, duration: .6 });
  });

  /* ---- Generic reveals ---- */
  const rise = (targets, trigger, opts = {}) => gsap.from(targets, {
    y: 40, autoAlpha: 0, duration: 1.1, ease, stagger: .08, ...opts,
    scrollTrigger: { trigger: trigger || targets, start: 'top 85%' }
  });
  rise('.paper-left > *', '.paper');
  rise('.paper-steps li', '.paper-steps', { stagger: .1 });
  rise('.interests ul li', '.interests', { y: 24, stagger: .05 });
  rise(['.about-text > *', '.edu'], '.about-grid');
  rise('.skills dl > div', '.skills', { y: 20, stagger: .06 });
  rise('.svc li', '.svc', { y: 30, stagger: .07 });
  rise('.client > *', '.client');
  rise('.contact-row > *', '.contact-row');

  /* Research figure: count + bars */
  const num = $('[data-count]');
  const target = parseFloat(num.dataset.count);
  const nv = { v: 40 };
  const figTl = gsap.timeline({ scrollTrigger: { trigger: '.paper-fig', start: 'top 75%' } });
  figTl.to(nv, { v: target, duration: 1.8, ease: 'power3.out', onUpdate: () => { num.textContent = nv.v.toFixed(1); } })
       .from('.r-t i', { scaleX: 0, duration: 1.4, ease: 'expo.out', stagger: .12 }, .1)
       .from('.chance', { scaleY: 0, transformOrigin: 'top', duration: .8, ease }, .6);

  /* Contact: big lines */
  gsap.from('.contact-big .mask > span', { yPercent: 105, duration: 1.3, ease, stagger: .12, scrollTrigger: { trigger: '.contact-big', start: 'top 85%' } });
  gsap.from('.mail', { y: 40, autoAlpha: 0, duration: 1, ease, scrollTrigger: { trigger: '.mail', start: 'top 90%' } });
  gsap.fromTo('.foot-name', { xPercent: 8 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  /* ---- Work: horizontal scroll on desktop ---- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    root.classList.add('h-on');
    const htrack = $('.htrack');
    const dist = () => htrack.scrollWidth - innerWidth;
    const tween = gsap.to(htrack, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.hwrap', start: 'top 12%', end: () => '+=' + dist(),
        pin: '.work', pinSpacing: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1
      }
    });
    gsap.to('.hprogress i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.hwrap', start: 'top 12%', end: () => '+=' + dist(), scrub: true } });
    $$('.panel').forEach(p => {
      gsap.from(p.querySelectorAll('h3, .p-sub, .p-body, .p-stack, .links'), {
        y: 30, autoAlpha: 0, stagger: .05, duration: .9, ease,
        scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left 85%' }
      });
      const art = p.querySelector('.panel-art');
      if (art) gsap.fromTo(art, { clipPath: 'inset(0 100% 0 0)' }, {
        clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: 'expo.inOut',
        scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left 90%' }
      });
    });
    return () => root.classList.remove('h-on');
  });
  mm.add('(max-width: 899px)', () => {
    $$('.panel').forEach(p => gsap.from(p.children, { y: 36, autoAlpha: 0, duration: 1, ease, stagger: .06, scrollTrigger: { trigger: p, start: 'top 85%' } }));
  });

  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
