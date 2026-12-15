document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Loader ---------- */
  const loader = document.getElementById('loader');
  let playHero = null; // set below once the hero is initialised
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('is-hidden');
      if (playHero) setTimeout(playHero, 250);
    }, 350);
  });

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header on scroll ---------- */
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const hamburger = document.getElementById('hamburger');
  const mobileNav = document.getElementById('mobileNav');
  const toggleMenu = (open) => {
    const isOpen = open !== undefined ? open : !hamburger.classList.contains('open');
    hamburger.classList.toggle('open', isOpen);
    mobileNav.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  };
  hamburger.addEventListener('click', () => toggleMenu());
  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal, .section-divider, .steps-line, .section--conexao');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -60px 0px' });
  revealEls.forEach((el, i) => {
    if (!el.style.transitionDelay) el.style.transitionDelay = `${(i % 4) * 70}ms`;
    revealObserver.observe(el);
  });

  /* ---------- Frase: word by word reveal ---------- */
  const fraseEl = document.getElementById('fraseText');
  if (fraseEl) {
    const words = fraseEl.dataset.words.split('|');
    fraseEl.innerHTML = words.map(w => `<span class="word">${w}</span>`).join(' ');
    const wordEls = fraseEl.querySelectorAll('.word');
    const fraseObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          wordEls.forEach((w, i) => {
            setTimeout(() => w.classList.add('in-view'), i * 110);
          });
          fraseObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    fraseObserver.observe(fraseEl);
  }


  /* =========================================================
     HERO — entrance + scroll-driven scenes
     Desktop: the hero stays pinned while scroll moves through
     three scenes (intro -> clarity -> invitation) and the photo
     frame breathes. Tablet/phone: no pinning, only the entrance.
     ========================================================= */
  const hero = document.getElementById('inicio');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (hero && !reduceMotion) {
    const title = hero.querySelector('.hero-title');
    const text = title.textContent.trim();
    title.setAttribute('aria-label', text);
    title.textContent = '';
    text.split(/\s+/).forEach((word, i, all) => {
      const w = document.createElement('span');
      w.className = 'w';
      w.setAttribute('aria-hidden', 'true');
      const wi = document.createElement('span');
      wi.className = 'wi';
      wi.style.setProperty('--i', i);
      wi.textContent = word;
      w.appendChild(wi);
      title.appendChild(w);
      if (i < all.length - 1) title.appendChild(document.createTextNode(' '));
    });
    hero.classList.add('hero-js');
    playHero = () => hero.classList.add('is-playing');
    setTimeout(playHero, 4000); // safety net if the load event is delayed

    const copy = hero.querySelector('.hero-copy');
    const sceneA = hero.querySelector('[data-scene="a"]');
    const sceneB = hero.querySelector('[data-scene="b"]');
    const hint = hero.querySelector('.scroll-hint');
    const sticky = hero.querySelector('.hero-sticky');
    // desktop pins on wide screens; phones/tablets pin in portrait (stacked layout)
    const deskMQ = window.matchMedia('(min-width: 1025px) and (min-height: 620px)');
    const phoneMQ = window.matchMedia('(max-width: 1024px) and (min-height: 560px) and (orientation: portrait)');
    let pinned = false;
    let ticking = false;

    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
    const ease = (t) => t * t * (3 - 2 * t);
    const ramp = (p, a, b) => ease(clamp((p - a) / (b - a)));

    // vis: 0..1 visibility; side: +1 entering from below, -1 leaving upwards
    const showScene = (el, vis, side, blur) => {
      el.style.opacity = vis.toFixed(3);
      el.style.visibility = vis < 0.02 ? 'hidden' : 'visible';
      el.style.pointerEvents = vis > 0.6 ? 'auto' : 'none';
      el.style.transform = 'translate3d(0,' + (side * (1 - vis) * 38).toFixed(1) + 'px,0)';
      el.style.filter = blur && vis < 0.99 ? 'blur(' + ((1 - vis) * blur).toFixed(1) + 'px)' : 'none';
    };
    const clearScene = (el) => {
      ['opacity', 'visibility', 'pointerEvents', 'transform', 'filter'].forEach((k) => { el.style[k] = ''; });
    };

    const update = () => {
      ticking = false;
      if (!pinned) { hero.style.removeProperty('--p'); return; }
      const rect = hero.getBoundingClientRect();
      const span = rect.height - sticky.offsetHeight;
      const p = clamp(-rect.top / Math.max(1, span));
      const blur = deskMQ.matches ? 9 : 0; // blur is only worth its cost on desktop
      hero.style.setProperty('--p', p.toFixed(4));

      if (!pinned) return;
      showScene(copy, 1 - ramp(p, 0.18, 0.4), -1, blur);
      const aIn = ramp(p, 0.34, 0.5);
      const aOut = 1 - ramp(p, 0.64, 0.78);
      showScene(sceneA, Math.min(aIn, aOut), p < 0.58 ? 1 : -1, blur);
      showScene(sceneB, ramp(p, 0.74, 0.9), 1, blur);
      hint.style.opacity = (1 - ramp(p, 0, 0.08)).toFixed(3);
      sceneB.querySelector('a').tabIndex = ramp(p, 0.74, 0.9) > 0.6 ? 0 : -1;
    };
    const requestUpdate = () => {
      if (pinned && !ticking) { ticking = true; requestAnimationFrame(update); }
    };
    const applyMode = () => {
      pinned = deskMQ.matches || phoneMQ.matches;
      hero.classList.toggle('hero--pinned', pinned);
      if (!pinned) { [copy, sceneA, sceneB].forEach(clearScene); hint.style.opacity = ''; hero.style.removeProperty('--p'); }
      else { ticking = true; requestAnimationFrame(update); }
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    deskMQ.addEventListener('change', applyMode);
    phoneMQ.addEventListener('change', applyMode);
    applyMode();
  }

  /* ---------- Parallax inside framed photos that opt in (data-parallax) ---------- */
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  const desktopMQ = window.matchMedia('(min-width: 1025px)');
  if (parallaxEls.length && !reduceMotion) {
    let pTicking = false;
    const updateParallax = () => {
      pTicking = false;
      if (!desktopMQ.matches) return;
      const vh = window.innerHeight;
      parallaxEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        const centre = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
        el.style.setProperty('--py', Math.max(-1, Math.min(1, centre)).toFixed(3));
      });
    };
    const reqParallax = () => { if (desktopMQ.matches && !pTicking) { pTicking = true; requestAnimationFrame(updateParallax); } };
    window.addEventListener('scroll', reqParallax, { passive: true });
    window.addEventListener('resize', reqParallax);
    updateParallax();
  }

});
