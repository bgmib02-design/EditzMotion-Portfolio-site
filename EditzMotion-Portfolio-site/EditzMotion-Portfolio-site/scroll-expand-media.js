// EditzMotion About: scroll-controlled expansion with crisp, blur-free reveals.
export function initScrollExpandMedia() {
  const section = document.getElementById('about');
  if (!section) return;

  const media = document.getElementById('sem-media-container');
  const light = document.getElementById('sem-media-img');
  const portrait = document.getElementById('sem-media-portrait');
  const titleAbout = document.getElementById('sem-title-first');
  const titleMe = document.getElementById('sem-title-rest');
  const content = document.getElementById('sem-media-content');
  const ambient = section.querySelector('.em-about-ambient');
  const revealItems = content ? [...content.querySelectorAll('[data-about-reveal]')] : [];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) {
    if (content) { content.style.opacity = '1'; content.style.pointerEvents = 'auto'; content.setAttribute('aria-hidden', 'false'); }
    if (light) light.style.opacity = '0';
    if (portrait) portrait.style.opacity = '1';
    return;
  }

  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  let framePending = false;

  function paint() {
    framePending = false;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const mobile = vw <= 767;
    const rect = section.getBoundingClientRect();
    const scrollTrack = Math.max(1, section.offsetHeight - vh);
    const raw = clamp(Math.max(0, -rect.top) / (scrollTrack * 0.90));
    const progress = smooth(raw);

    const startW = mobile ? Math.min(280, vw * 0.84) : 300;
    const startH = mobile ? 350 : 400;
    const endW = mobile
      ? vw * 0.94
      : Math.min(vw * 0.94, vh * 0.78 * (1024 / 546), 1320);
    const endH = mobile
      ? Math.min(vh * 0.92, 820)
      : endW / (1024 / 546);
    const width = startW + progress * (endW - startW);
    const height = startH + progress * (endH - startH);

    if (media) {
      media.style.width = `${width.toFixed(1)}px`;
      media.style.height = `${height.toFixed(1)}px`;
      media.style.borderRadius = `${(18 - progress * 4).toFixed(1)}px`;
      media.style.borderColor = `rgba(255,255,255,${(0.36 - progress * 0.16).toFixed(3)})`;
    }

    // Switch from the intro artwork to the clear portrait without any blur layer.
    const portraitProgress = smooth((raw - 0.14) / 0.48);
    if (light) {
      light.style.opacity = String(1 - portraitProgress);
      light.style.transform = `scale(${(1.015 + progress * 0.025).toFixed(3)}) translateZ(0)`;
    }
    if (portrait) {
      portrait.style.opacity = String(portraitProgress);
      portrait.style.transform = `scale(${(1.075 - portraitProgress * 0.075).toFixed(3)}) translateZ(0)`;
    }
    if (ambient) ambient.style.opacity = String(clamp(1 - raw * 1.5));

    // The title separates and exits cleanly; no blur is applied to the text.
    const titleOpacity = clamp(1 - raw * 1.8);
    const travel = raw * (mobile ? 112 : 145);
    if (titleAbout) {
      titleAbout.style.transform = `translateX(-${travel.toFixed(1)}vw)`;
      titleAbout.style.opacity = String(titleOpacity);
    }
    if (titleMe) {
      titleMe.style.transform = `translateX(${travel.toFixed(1)}vw)`;
      titleMe.style.opacity = String(titleOpacity);
    }

    // Reference-style headline and information panel appear after the image expands.
    const panelProgress = clamp((raw - 0.69) / 0.20);
    if (content) {
      content.style.opacity = String(panelProgress);
      content.style.transform = `translateY(${((1 - panelProgress) * 18).toFixed(1)}px)`;
      const interactive = raw >= 0.94;
      content.style.pointerEvents = interactive ? 'auto' : 'none';
      content.setAttribute('aria-hidden', interactive ? 'false' : 'true');
    }

    revealItems.forEach((item, index) => {
      const itemProgress = clamp((raw - (0.71 + index * 0.032)) / 0.15);
      item.style.opacity = String(itemProgress);
      item.style.transform = `translateY(${((1 - itemProgress) * 12).toFixed(1)}px)`;
    });
  }

  function requestPaint() {
    if (!framePending) {
      framePending = true;
      requestAnimationFrame(paint);
    }
  }

  window.addEventListener('scroll', requestPaint, { passive: true });
  window.addEventListener('resize', requestPaint, { passive: true });
  paint();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initScrollExpandMedia, { once: true });
} else {
  initScrollExpandMedia();
}
