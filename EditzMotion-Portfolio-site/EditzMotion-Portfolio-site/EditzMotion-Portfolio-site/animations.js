const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function splitHeading(el) {
  if (el.dataset.splitDone === 'true') return;
  const text = el.textContent.trim();
  el.dataset.splitDone = 'true';
  el.setAttribute('aria-label', text);
  const line = document.createElement('span');
  line.className = 'split-line';
  line.setAttribute('aria-hidden', 'true');
  text.split('').forEach((char, i) => {
    const span = document.createElement('span');
    span.className = 'split-char';
    span.textContent = char === ' ' ? '\u00A0' : char;
    span.style.setProperty('--d', `${i * 28}ms`);
    line.appendChild(span);
  });
  el.textContent = '';
  el.appendChild(line);
}

function setupReveal() {
  const targets = document.querySelectorAll('[data-reveal]');

  targets.forEach((el) => {
    if (el.dataset.split !== undefined && !el.querySelector('.split-char')) splitHeading(el);
  });

  document.querySelectorAll('[data-split]').forEach((el) => {
    if (!el.querySelector('.split-char')) splitHeading(el);
  });

  if (reduceMotion) {
    targets.forEach((el) => el.classList.add('is-in'));
    document.querySelectorAll('[data-split]').forEach((el) => el.classList.add('is-in'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -60px 0px' },
  );

  [...targets, ...document.querySelectorAll('[data-split]')].forEach((el) => observer.observe(el));
}

function setupCounters() {
  const items = document.querySelectorAll('[data-count]');
  if (!items.length) return;

  const run = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const decimals = (el.dataset.count.split('.')[1] || '').length;
    if (reduceMotion) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          run(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 },
  );
  items.forEach((el) => observer.observe(el));
}

function setupMagnetic() {
  if (reduceMotion || window.matchMedia('(hover: none)').matches) return;
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = 14;
    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) / (rect.width / 2);
      const y = (event.clientY - rect.top - rect.height / 2) / (rect.height / 2);
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}

function setupTilt() {
  if (reduceMotion || window.matchMedia('(hover: none)').matches) return;
  document.querySelectorAll('[data-tilt]').forEach((el) => {
    const max = parseFloat(el.dataset.tilt) || 7;
    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}

function setupHeader() {
  const header = document.getElementById('site-header');
  const nav = document.getElementById('site-nav');
  if (!header) return;

  let lens = null;
  if (nav) {
    lens = document.createElement('div');
    lens.id = 'lens';
    nav.prepend(lens);
  }

  const links = nav ? Array.from(nav.querySelectorAll('.nav-link')) : [];
  let active = links[0] || null;

  function moveLens(el, animate = true) {
    if (!lens || !el || !nav) return;
    const n = nav.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (!animate) lens.style.transition = 'none';
    lens.style.width = `${r.width}px`;
    lens.style.height = `${r.height}px`;
    lens.style.transform = `translate(${(r.left - n.left - 1).toFixed(1)}px, ${(r.top - n.top - 1).toFixed(1)}px)`;
    if (!animate) {
      void lens.offsetWidth;
      lens.style.transition = '';
    }
  }

  links.forEach((link) => {
    link.addEventListener('mouseenter', () => moveLens(link));
    link.addEventListener('focus', () => moveLens(link));
  });
  if (nav) nav.addEventListener('mouseleave', () => moveLens(active));

  const shine = header.querySelector('.glow-track');
  let shineFrame = 0;
  let shineX = 0;
  header.addEventListener('pointermove', (event) => {
    if (!shine || event.pointerType === 'touch') return;
    shineX = event.clientX;
    if (shineFrame) return;
    shineFrame = requestAnimationFrame(() => {
      const rect = header.getBoundingClientRect();
      shine.style.setProperty('--glide', `${shineX - rect.left - rect.width * 0.13}px`);
      shineFrame = 0;
    });
  });

  const map = [
    ['#home', 'nav-home'],
    ['#about', 'nav-about'],
    ['#projects', 'nav-projects'],
    ['#landing-pages', 'nav-motion'],
    ['#services', 'nav-services'],
    ['#contact', 'nav-contact'],
  ];

  function spy() {
    if (!links.length) return;
    const probe = window.scrollY + window.innerHeight * 0.35;
    let current = links[0];
    map.forEach(([selector, id]) => {
      const section = document.querySelector(selector);
      const link = document.getElementById(id);
      if (!section || !link) return;
      const top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= probe) current = link;
    });
    if (current !== active) {
      active = current;
      moveLens(active);
    }
  }

  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', () => moveLens(active, false));
  setTimeout(() => moveLens(active, false), 250);
  spy();
}

function boot() {
  setupHeader();
  setupReveal();
  setupCounters();
  setupMagnetic();
  setupTilt();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
