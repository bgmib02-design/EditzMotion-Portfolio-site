// Scroll-driven About intro: title split, artwork expansion, blur release and staged bio reveal.
// Keeps the original first screen intact while allowing the expanded card to fit mobile content.
(function initScrollExpandMedia() {
  const section = document.getElementById('about');
  if (!section) return;

  const stage = section.querySelector('.sticky');
  const bgImg = document.getElementById('sem-bg-img');
  const mediaContainer = document.getElementById('sem-media-container');
  const mediaImg = document.getElementById('sem-media-img');
  const mediaBlur = document.getElementById('sem-media-blur');
  const mediaOverlay = document.getElementById('sem-media-overlay');
  const titleFirst = document.getElementById('sem-title-first');
  const titleRest = document.getElementById('sem-title-rest');
  const dateTag = document.getElementById('sem-date');
  const scrollPrompt = document.getElementById('sem-scroll-prompt');
  const mediaContent = document.getElementById('sem-media-content');

  if (!stage || !mediaContainer || !mediaContent) return;

  const ASPECT_RATIO = 1024 / 546;
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const isSmallScreen = () => window.innerWidth < 1240;
  let rafScheduled = false;
  let lastWidth = window.innerWidth;
  let lastHeight = window.innerHeight;

  section.classList.add('sem-js-ready');

  function getExpandedSize() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    if (isSmallScreen()) {
      // A portrait card on phones: large enough for every paragraph and both CTAs.
      const targetWidth = Math.max(260, width - Math.max(24, width * 0.06));
      const maxAllowedHeight = Math.max(360, height - 96);
      const targetHeight = Math.min(maxAllowedHeight, Math.max(430, height * 0.84));
      return {
        width: Math.min(targetWidth, width - 20),
        height: targetHeight,
      };
    }

    // Preserve the original wide cinematic frame on tablets/desktops.
    const maxWidthByViewport = width * 0.94;
    const maxWidthByHeight = (height * 0.86) * ASPECT_RATIO;
    const endWidth = Math.min(maxWidthByViewport, maxWidthByHeight);
    return { width: endWidth, height: endWidth / ASPECT_RATIO };
  }

  function revealChild(el, amount) {
    const eased = amount <= 0 ? 0 : amount >= 1 ? 1 : 1 - Math.pow(1 - amount, 3);
    el.style.opacity = eased.toFixed(3);
    el.style.transform = `translate3d(0, ${(1 - eased) * 13}px, 0)`;
  }

  const revealItems = Array.from(mediaContent.querySelectorAll('[data-sem-reveal]'));

  function applyFrame(progress) {
    const mobile = isSmallScreen();
    const startWidth = mobile ? Math.min(280, window.innerWidth - 32) : 300;
    const startHeight = mobile ? 360 : 400;
    const end = getExpandedSize();

    const currentWidth = startWidth + progress * (end.width - startWidth);
    const currentHeight = startHeight + progress * (end.height - startHeight);
    const outwardTravel = progress * (mobile ? 160 : 150);

    if (mediaContainer) {
      mediaContainer.style.width = `${currentWidth.toFixed(1)}px`;
      mediaContainer.style.height = `${currentHeight.toFixed(1)}px`;
      mediaContainer.style.borderColor = `rgba(255,255,255,${(0.12 + (1 - progress) * 0.28).toFixed(3)})`;
      mediaContainer.style.boxShadow = `0 ${18 + progress * 12}px ${44 + progress * 24}px rgba(0,0,0,${0.55 + progress * 0.2})`;
    }

    if (mediaImg) {
      const imageScale = 1.08 - progress * 0.06;
      mediaImg.style.transform = `scale(${imageScale.toFixed(3)}) translateZ(0)`;
    }

    if (mediaBlur) {
      const blurOpacity = clamp(1 - progress * 2.35);
      mediaBlur.style.opacity = blurOpacity.toFixed(3);
      mediaBlur.style.visibility = blurOpacity > 0.015 ? 'visible' : 'hidden';
    }

    if (bgImg) {
      bgImg.style.opacity = clamp(1 - progress * 1.3).toFixed(3);
      bgImg.style.transform = `scale(${(1 + progress * 0.055).toFixed(3)}) translateZ(0)`;
    }

    if (mediaOverlay) {
      mediaOverlay.style.opacity = (0.94 - progress * 0.06).toFixed(3);
    }

    const titleOpacity = clamp(1 - progress * 1.62);
    if (titleFirst) {
      titleFirst.style.transform = `translate3d(-${outwardTravel.toFixed(1)}vw, 0, 0)`;
      titleFirst.style.opacity = titleOpacity.toFixed(3);
      titleFirst.style.filter = `blur(${(progress * 5).toFixed(2)}px)`;
    }
    if (titleRest) {
      titleRest.style.transform = `translate3d(${outwardTravel.toFixed(1)}vw, 0, 0)`;
      titleRest.style.opacity = titleOpacity.toFixed(3);
      titleRest.style.filter = `blur(${(progress * 5).toFixed(2)}px)`;
    }

    const subtitleOpacity = clamp(1 - progress * 2.8);
    if (dateTag) {
      dateTag.style.setProperty('--sem-slide-x', `-${outwardTravel.toFixed(1)}vw`);
      dateTag.style.opacity = subtitleOpacity.toFixed(3);
    }
    if (scrollPrompt) {
      scrollPrompt.style.setProperty('--sem-slide-x', `${outwardTravel.toFixed(1)}vw`);
      scrollPrompt.style.opacity = subtitleOpacity.toFixed(3);
    }

    // Reveal the content late in the expansion, then stagger each line into view.
    const contentProgress = clamp((progress - 0.73) / 0.25);
    mediaContent.style.opacity = contentProgress.toFixed(3);
    mediaContent.style.transform = `translate3d(0, ${((1 - contentProgress) * 16).toFixed(1)}px, 0)`;
    mediaContent.style.pointerEvents = progress >= 0.985 ? 'auto' : 'none';

    revealItems.forEach((item, index) => {
      const stagger = index * 0.045;
      revealChild(item, clamp((contentProgress - stagger) / 0.58));
    });
  }

  function renderFrame() {
    rafScheduled = false;
    const sectionRect = section.getBoundingClientRect();
    const stickyHeight = stage.getBoundingClientRect().height || window.innerHeight;
    const totalDistance = Math.max(section.offsetHeight - stickyHeight, 1);
    const scrolledInside = clamp(-sectionRect.top, 0, totalDistance);
    const rawProgress = clamp((scrolledInside / totalDistance) / 0.9);

    applyFrame(rawProgress);
  }

  function scheduleFrame() {
    if (rafScheduled) return;
    rafScheduled = true;
    requestAnimationFrame(renderFrame);
  }

  window.addEventListener('scroll', scheduleFrame, { passive: true });
  window.addEventListener('resize', () => {
    if (window.innerWidth !== lastWidth || window.innerHeight !== lastHeight) {
      lastWidth = window.innerWidth;
      lastHeight = window.innerHeight;
    }
    scheduleFrame();
  }, { passive: true });

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', scheduleFrame, { passive: true });
  }

  // Set the starting scene immediately; scroll then drives every animation frame.
  renderFrame();
})();
