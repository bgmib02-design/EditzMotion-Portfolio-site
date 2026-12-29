// EditzMotion About scroll expansion — scroll-scrubbed, responsive and accessible.
export function initScrollExpandMedia() {
  const section = document.getElementById('about');
  if (!section) return;

  const bgImg = document.getElementById('sem-bg-img');
  const mediaContainer = document.getElementById('sem-media-container');
  const mediaBlur = document.getElementById('sem-media-blur');
  const mediaPortrait = document.getElementById('sem-media-portrait');
  const mediaOverlay = document.getElementById('sem-media-overlay');
  const titleFirst = document.getElementById('sem-title-first');
  const titleRest = document.getElementById('sem-title-rest');
  const dateTag = document.getElementById('sem-date');
  const scrollPrompt = document.getElementById('sem-scroll-prompt');
  const mediaContent = document.getElementById('sem-media-content');
  const revealItems = mediaContent ? [...mediaContent.querySelectorAll('[data-sem-reveal]')] : [];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    if (mediaContent) { mediaContent.style.opacity = '1'; mediaContent.style.pointerEvents = 'auto'; mediaContent.setAttribute('aria-hidden', 'false'); }
    if (mediaPortrait) mediaPortrait.style.opacity = '1';
    if (mediaContainer) { mediaContainer.style.width = 'min(94vw, 1100px)'; mediaContainer.style.height = 'auto'; }
    return;
  }

  let rafScheduled = false;
  let viewportWidth = window.innerWidth;
  let viewportHeight = window.innerHeight;
  const clamp = (v, min=0, max=1) => Math.min(max, Math.max(min, v));
  const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };

  function applyFrame(rawProgress) {
    const progress = smooth(rawProgress);
    const isMobile = viewportWidth <= 767;
    const startW = isMobile ? Math.min(280, viewportWidth * .82) : 300;
    const startH = isMobile ? 350 : 400;
    const endW = isMobile
      ? viewportWidth * .94
      : Math.min(viewportWidth * .94, viewportHeight * .74 * (1024 / 546), 1320);
    const endH = isMobile
      ? viewportHeight * .90
      : endW / (1024 / 546);

    const currentW = startW + progress * (endW - startW);
    const currentH = startH + progress * (endH - startH);
    const textTravel = (rawProgress * (isMobile ? 130 : 150)).toFixed(1);

    if (mediaContainer) {
      mediaContainer.style.width = `${currentW.toFixed(1)}px`;
      mediaContainer.style.height = `${currentH.toFixed(1)}px`;
      mediaContainer.style.borderColor = `rgba(255,255,255,${(.32 - progress * .17).toFixed(3)})`;
      mediaContainer.style.borderRadius = `${(20 - progress * 3).toFixed(1)}px`;
    }
    if (bgImg) bgImg.style.opacity = String(clamp(1 - rawProgress * 1.45));
    if (mediaBlur) {
      const blurOpacity = clamp(1 - rawProgress * 2.1);
      mediaBlur.style.opacity = String(blurOpacity);
      mediaBlur.style.visibility = blurOpacity <= .015 ? 'hidden' : 'visible';
    }
    if (mediaPortrait) {
      const portraitProgress = smooth((rawProgress - .12) / .58);
      mediaPortrait.style.opacity = String(portraitProgress);
      mediaPortrait.style.transform = `scale(${(1.08 - portraitProgress * .08).toFixed(3)}) translateZ(0)`;
    }
    if (mediaOverlay) mediaOverlay.style.opacity = String(.92 - progress * .16);

    const titleOpacity = clamp(1 - rawProgress * 1.72);
    if (titleFirst) {
      titleFirst.style.transform = `translateX(-${textTravel}vw)`;
      titleFirst.style.opacity = String(titleOpacity);
      titleFirst.style.filter = `blur(${(rawProgress * 5).toFixed(1)}px)`;
    }
    if (titleRest) {
      titleRest.style.transform = `translateX(${textTravel}vw)`;
      titleRest.style.opacity = String(titleOpacity);
      titleRest.style.filter = `blur(${(rawProgress * 5).toFixed(1)}px)`;
    }
    const captionOpacity = clamp(1 - rawProgress * 3.0);
    if (dateTag) { dateTag.style.transform = `translateX(-${textTravel}vw)`; dateTag.style.opacity = String(captionOpacity); }
    if (scrollPrompt) { scrollPrompt.style.transform = `translateX(${textTravel}vw)`; scrollPrompt.style.opacity = String(captionOpacity); }

    const revealStart = .77;
    const revealSpan = .18;
    const containerOpacity = clamp((rawProgress - revealStart) / .12);
    if (mediaContent) {
      mediaContent.style.opacity = String(containerOpacity);
      mediaContent.style.transform = `translateY(${((1 - containerOpacity) * 16).toFixed(1)}px)`;
      const canInteract = rawProgress >= .96;
      mediaContent.style.pointerEvents = canInteract ? 'auto' : 'none';
      mediaContent.setAttribute('aria-hidden', canInteract ? 'false' : 'true');
    }
    revealItems.forEach((item, index) => {
      const itemStart = revealStart + index * .026;
      const itemProgress = clamp((rawProgress - itemStart) / revealSpan);
      item.style.opacity = String(itemProgress);
      item.style.transform = `translateY(${((1 - itemProgress) * 13).toFixed(1)}px)`;
      item.style.filter = `blur(${((1 - itemProgress) * 4).toFixed(1)}px)`;
    });
  }

  function renderFrame() {
    rafScheduled = false;
    viewportWidth = window.innerWidth;
    viewportHeight = window.innerHeight;
    const rect = section.getBoundingClientRect();
    const totalDist = section.offsetHeight - viewportHeight;
    if (totalDist <= 0) return;
    const scrolled = Math.max(0, -rect.top);
    const rawRatio = clamp(scrolled / (totalDist * .9));
    applyFrame(rawRatio);
  }
  function onScroll() {
    if (!rafScheduled) {
      rafScheduled = true;
      requestAnimationFrame(renderFrame);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  renderFrame();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initScrollExpandMedia, { once: true });
} else {
  initScrollExpandMedia();
}
