const POSTERS = [
  { src: 'media/trust.webp', alt: 'Trust film poster', title: 'Trust', subtitle: 'Short Film Key Art', description: 'Monochrome key art for the short film Trust - portrait grade, film grain and a clean titular type lockup.' },
  { src: 'media/pizza.webp', alt: 'Tomato Delight Pizza creative', title: 'Tomato Delight', subtitle: 'Food Social Creative', description: 'Social creative for a pizza kitchen - cut-out product, offset colour blocks and hand-set display type.' },
  { src: 'media/burger.webp', alt: 'Double cheese burger campaign', title: 'Double Cheese', subtitle: 'Food Campaign Key Visual', description: 'Campaign key visual built around a studio-shot burger comped into a skyline plate with a warm grade.' },
  { src: 'media/kenzo.webp', alt: 'Kenzo Fitness campaign', title: 'Kenzo Fitness', subtitle: 'Fitness Brand Campaign', description: 'Fitness campaign creative - hard light, contrast grade and a bold numeric type system for the offer.' },
  { src: 'media/chocolate.webp', alt: 'Chocolate product ad', title: 'Chocolate', subtitle: 'Product Ad', description: 'Product ad with melted chocolate macro, splash comp and a rich grade built for retail and reels.' },
  { src: 'media/cake.webp', alt: 'Birthday cake creative', title: 'Birthday Cake', subtitle: 'Celebration Creative', description: 'Celebration creative - pastel palette, soft shadows and playful display type for a bakery menu push.' },
  { src: 'media/identity.webp', alt: 'Brand identity poster', title: 'CS Identity', subtitle: 'Brand Identity Poster', description: 'Identity poster for a creative studio - strict grid, monogram mark and an editorial type hierarchy.' },
];

const AUTOPLAY_MS = 4800;
const COPIES = 3;

function initGallery(stage, items) {
  const track = stage.querySelector('.gc-track');
  const metaTitle = stage.querySelector('[data-gc-title]');
  const metaSub = stage.querySelector('[data-gc-sub]');
  const counter = document.querySelector('[data-gc-counter]');
  const progress = stage.querySelector('.gc-progress i');
  const total = items.length;

  const cards = [];
  for (let copy = 0; copy < COPIES; copy += 1) {
    items.forEach((item, i) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'gc-card';
      card.setAttribute('aria-label', `${item.title} - ${item.subtitle}`);
      card.innerHTML = `<img src="${item.src}" alt="${item.alt}" loading="${copy === 1 ? 'eager' : 'lazy'}" draggable="false">`;
      const domIndex = copy * total + i;
      card.addEventListener('click', () => {
        if (domIndex === state.index) {
          if (window.openProjectModal) window.openProjectModal(item);
          return;
        }
        goTo(domIndex, true);
        setTimeout(normalize, 780);
      });
      track.appendChild(card);
      cards.push(card);
    });
  }

  // start on the first poster of the middle copy so both neighbours are filled
  const state = { index: total, playing: true, timer: null, start: 0 };

  function layout(smooth = true) {
    const active = cards[state.index];
    if (!active) return;
    // offsetLeft is layout based, so the card scale animation cannot skew the maths
    const offset = active.offsetLeft + active.offsetWidth / 2 - stage.clientWidth / 2;
    if (!smooth) track.style.transition = 'none';
    track.style.transform = `translateX(${-offset}px)`;
    if (!smooth) {
      void track.offsetWidth;
      track.style.transition = '';
    }
  }

  function paint() {
    cards.forEach((card, i) => card.classList.toggle('is-active', i === state.index));
    const logical = ((state.index % total) + total) % total;
    const item = items[logical];
    if (metaTitle) metaTitle.textContent = item.title;
    if (metaSub) metaSub.textContent = item.subtitle;
    if (counter) counter.textContent = `${String(logical + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    layout();
  }

  function normalize() {
    if (state.index >= total && state.index < total * 2) return;
    const logical = ((state.index % total) + total) % total;
    state.index = total + logical;
    paint();
    layout(false);
  }

  function goTo(target, fromUser = false) {
    const bound = total * COPIES;
    state.index = ((target % bound) + bound) % bound;
    paint();
    if (fromUser || state.playing) restartTimer();
  }

  function tick() {
    clearTimeout(state.timer);
    state.start = performance.now();
    state.timer = setTimeout(() => {
      goTo(state.index + 1);
      setTimeout(normalize, 780);
    }, AUTOPLAY_MS);
  }

  function restartTimer() {
    if (state.playing) tick();
  }

  const playBtn = document.querySelector('[data-gallery-play]');
  function setPlayButton() {
    if (!playBtn) return;
    playBtn.textContent = state.playing ? '\u275a\u275a' : '\u25b6';
    playBtn.setAttribute('aria-pressed', String(!state.playing));
    playBtn.setAttribute('aria-label', state.playing ? 'Pause automatic advance' : 'Play automatic advance');
  }

  document.querySelectorAll('[data-gallery-prev]').forEach((btn) => btn.addEventListener('click', () => { goTo(state.index - 1, true); setTimeout(normalize, 780); }));
  document.querySelectorAll('[data-gallery-next]').forEach((btn) => btn.addEventListener('click', () => { goTo(state.index + 1, true); setTimeout(normalize, 780); }));

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      state.playing = !state.playing;
      if (state.playing) tick();
      else clearTimeout(state.timer);
      setPlayButton();
    });
  }

  stage.addEventListener('mouseenter', () => clearTimeout(state.timer));
  stage.addEventListener('mouseleave', () => restartTimer());
  stage.addEventListener('focusin', () => clearTimeout(state.timer));

  stage.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); goTo(state.index - 1, true); setTimeout(normalize, 780); }
    if (event.key === 'ArrowRight') { event.preventDefault(); goTo(state.index + 1, true); setTimeout(normalize, 780); }
  });

  let swipeStartX = null;
  let swipeDelta = 0;
  stage.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    swipeStartX = event.clientX;
    swipeDelta = 0;
  });
  stage.addEventListener('pointermove', (event) => {
    if (swipeStartX !== null) swipeDelta = event.clientX - swipeStartX;
  });
  const endSwipe = () => {
    if (swipeStartX === null) return;
    if (Math.abs(swipeDelta) > 42) {
      goTo(state.index + (swipeDelta < 0 ? 1 : -1), true);
      setTimeout(normalize, 780);
    }
    swipeStartX = null;
    swipeDelta = 0;
  };
  stage.addEventListener('pointerup', endSwipe);
  stage.addEventListener('pointercancel', endSwipe);

  function animateProgress() {
    if (progress) {
      if (!state.playing) progress.style.width = '0%';
      else progress.style.width = `${Math.min(100, ((performance.now() - state.start) / AUTOPLAY_MS) * 100)}%`;
    }
    requestAnimationFrame(animateProgress);
  }

  window.addEventListener('resize', () => layout(false));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => layout(false));

  paint();
  setPlayButton();
  tick();
  requestAnimationFrame(animateProgress);
}

function boot() {
  const stage = document.getElementById('gallery-carousel');
  if (stage) initGallery(stage, POSTERS);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
