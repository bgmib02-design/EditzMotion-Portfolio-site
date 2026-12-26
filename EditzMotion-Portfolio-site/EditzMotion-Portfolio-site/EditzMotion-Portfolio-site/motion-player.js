const MOTION_ITEMS = [
  { title: 'Live + CGI + VFX', subtitle: 'Short Film Trailer', video: 'media/motion/live-cgi-vfx.mp4', poster: 'media/motion/live-cgi-vfx.jpg', drive: '1mLj9lv5Tg-EdS6gk3_uCh0SEYhluVt6G' },
  { title: 'VFX Jett', subtitle: 'Character VFX Shot', video: 'media/motion/vfx-jett.mp4', poster: 'media/motion/vfx-jett.jpg', drive: '1tPMZ5bFa78kOPgLIzn-8faUdrE10CbkM' },
  { title: 'Fighter Jett', subtitle: 'Aerial VFX Shot', video: 'media/motion/fighter-jett.mp4', poster: 'media/motion/fighter-jett.jpg', drive: '1HCVFEWZ8Ku8PpEm4ELRE-pFaqwG_ur0P' },
  { title: 'Green Screen VFX', subtitle: 'Key & Composite', video: null, poster: 'media/green-screen-vfx.jpg', drive: '1AKBvEWZxjPk6DOA2f1u28IAwn3wv9tPu' },
  { title: 'Arcade: Night to Day', subtitle: 'Time-of-Day Conversion', video: 'media/motion/arcade-night-day.mp4', poster: 'media/motion/arcade-night-day.jpg', drive: '1nXDyw0GGjx1R-aEl_pW532EJfZw_isD7' },
  { title: 'Day to Night', subtitle: 'Time-of-Day Conversion', video: 'media/motion/day-to-night.mp4', poster: 'media/motion/day-to-night.jpg', drive: '1aaxo8LlmIGo9kMlPJLCmLo_hfm87XZ1O' },
  { title: 'Atmosphere', subtitle: 'VFX Atmosphere Pass', video: 'media/motion/atmosphere.mp4', poster: 'media/motion/atmosphere.jpg', drive: '1AnUHxuypAeH1_qudp_QLmWGHtsqRH3oU' },
  { title: 'Waiting for a Boat', subtitle: 'Short Film', video: 'media/motion/waiting-for-a-boat.mp4', poster: 'media/motion/waiting-for-a-boat.jpg', drive: '17VA2lj5CK3te2j7ChHi0sYeqMKr8zV4z' },
];

function initMotionPlayer() {
  const shell = document.getElementById('motion-shell');
  const wheel = document.getElementById('motion-wheel');
  if (!shell || !wheel) return;

  const video = shell.querySelector('video');
  const posterImg = shell.querySelector('.motion-poster');
  const overlay = shell.querySelector('.motion-overlay');
  const titleEl = document.querySelector('[data-motion-title]');
  const subEl = document.querySelector('[data-motion-sub]');
  const counter = document.querySelector('[data-motion-counter]');
  const bar = shell.querySelector('.motion-bar');
  const barFill = shell.querySelector('.motion-bar i');
  const driveLink = document.querySelector('[data-motion-drive]');
  const playToggle = document.querySelector('[data-motion-toggle]');
  const muteToggle = document.querySelector('[data-motion-mute]');

  const total = MOTION_ITEMS.length;
  const AUTO_MS = 6000;
  let index = 0;
  let autoOn = true;
  let autoTimer = null;

  const autoBtn = document.querySelector('[data-motion-auto]');

  function paintAuto() {
    if (!autoBtn) return;
    autoBtn.textContent = autoOn ? '\u27f3' : '\u25b6';
    autoBtn.setAttribute('aria-label', autoOn ? 'Pause automatic slide' : 'Play automatic slide');
    autoBtn.setAttribute('aria-pressed', String(!autoOn));
  }

  function scheduleAuto() {
    clearTimeout(autoTimer);
    if (!autoOn) return;
    autoTimer = setTimeout(() => {
      select(index + 1, true, true);
    }, AUTO_MS);
  }

  const ICON_SOUND = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  const ICON_MUTED = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/></svg>';

  function paintMute() {
    if (!muteToggle) return;
    muteToggle.innerHTML = video.muted ? ICON_MUTED : ICON_SOUND;
    muteToggle.setAttribute('aria-label', video.muted ? 'Unmute' : 'Mute');
    muteToggle.setAttribute('aria-pressed', String(video.muted));
  }

  const cards = MOTION_ITEMS.map((item, i) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'motion-wheel-card';
    card.setAttribute('aria-label', `Play ${item.title}`);
    card.innerHTML = `<img src="${item.poster}" alt="${item.title}" loading="lazy" draggable="false"><span>${item.title}</span>`;
    card.addEventListener('click', () => {
      if (i === index) togglePlay();
      else select(i, true);
    });
    wheel.appendChild(card);
    return card;
  });

  function circularOffset(i) {
    let d = i - index;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  }

  function paintWheel() {
    const step = window.innerWidth < 768 ? 108 : 162;
    cards.forEach((card, i) => {
      const d = circularOffset(i);
      const abs = Math.abs(d);
      const visible = abs <= 2;
      card.style.transform = `translateX(${d * step}px) translateZ(${-abs * 110}px) rotateY(${d * -19}deg) scale(${(1 - abs * 0.06).toFixed(3)})`;
      card.style.opacity = visible ? String(Math.max(0, 1 - abs * 0.12)) : '0';
      card.style.zIndex = String(100 - abs);
      card.style.pointerEvents = visible ? 'auto' : 'none';
      card.style.filter = abs === 0 ? 'none' : `brightness(${Math.max(0.6, 1 - abs * 0.12)})`;
      card.classList.toggle('is-active', d === 0);
    });
  }

  function paintMeta() {
    const item = MOTION_ITEMS[index];
    if (titleEl) titleEl.textContent = item.title;
    if (subEl) subEl.textContent = item.subtitle;
    if (counter) counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    if (driveLink) driveLink.href = `https://drive.google.com/file/d/${item.drive}/view`;
    paintWheel();
  }

  function select(i, autoplay, forceMute) {
    index = (i + total) % total;
    if (forceMute) {
      video.muted = true;
      paintMute();
    }
    scheduleAuto();
    const item = MOTION_ITEMS[index];
    paintMeta();

    if (!item.video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.style.display = 'none';
      posterImg.style.display = 'block';
      posterImg.src = item.poster;
      overlay.hidden = false;
      overlay.querySelector('.motion-bigplay').textContent = '\u2197';
      if (bar) bar.style.display = 'none';
      if (playToggle) playToggle.disabled = true;
      if (muteToggle) muteToggle.disabled = true;
      return;
    }

    video.style.display = 'block';
    posterImg.style.display = 'none';
    if (bar) bar.style.display = 'block';
    if (playToggle) playToggle.disabled = false;
    if (muteToggle) muteToggle.disabled = false;
    video.poster = item.poster;
    video.src = item.video;
    video.load();
    overlay.querySelector('.motion-bigplay').textContent = '\u25b6';
    if (autoplay) {
      const attempt = video.play();
      if (attempt && attempt.catch) attempt.catch(() => { overlay.hidden = false; });
    }
  }

  function togglePlay() {
    const item = MOTION_ITEMS[index];
    if (!item.video) {
      window.open(`https://drive.google.com/file/d/${item.drive}/view`, '_blank', 'noopener');
      return;
    }
    if (video.paused) {
      const attempt = video.play();
      if (attempt && attempt.catch) attempt.catch(() => {});
    } else {
      video.pause();
    }
  }

  overlay.addEventListener('click', togglePlay);
  if (playToggle) playToggle.addEventListener('click', togglePlay);
  if (autoBtn) {
    autoBtn.addEventListener('click', () => {
      autoOn = !autoOn;
      paintAuto();
      scheduleAuto();
    });
  }
  if (wheel) {
    wheel.addEventListener('mouseenter', () => clearTimeout(autoTimer));
    wheel.addEventListener('mouseleave', () => scheduleAuto());
  }

  const prevBtn = document.querySelector('[data-motion-prev]');
  const nextBtn = document.querySelector('[data-motion-next]');
  if (prevBtn) prevBtn.addEventListener('click', () => select(index - 1, true));
  if (nextBtn) nextBtn.addEventListener('click', () => select(index + 1, true));

  if (muteToggle) {
    muteToggle.addEventListener('click', () => {
      video.muted = !video.muted;
      paintMute();
    });
  }

  video.addEventListener('play', () => {
    overlay.hidden = true;
    if (playToggle) playToggle.textContent = '\u275a\u275a';
  });
  video.addEventListener('pause', () => {
    if (playToggle) playToggle.textContent = '\u25b6';
    if (video.currentTime === 0 || video.ended) overlay.hidden = false;
  });
  video.addEventListener('ended', () => select(index + 1, true));
  video.addEventListener('timeupdate', () => {
    if (!barFill || !video.duration) return;
    barFill.style.width = `${(video.currentTime / video.duration) * 100}%`;
  });

  if (bar) {
    bar.addEventListener('click', (event) => {
      if (!video.duration) return;
      const rect = bar.getBoundingClientRect();
      video.currentTime = ((event.clientX - rect.left) / rect.width) * video.duration;
    });
  }

  wheel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); select(index + 1, true); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); select(index - 1, true); }
    if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); togglePlay(); }
  });

  shell.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') { event.preventDefault(); select(index + 1, true); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); select(index - 1, true); }
    if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); togglePlay(); }
  });

  window.addEventListener('resize', paintWheel);
  paintMute();
  paintAuto();
  select(0, false);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMotionPlayer);
else initMotionPlayer();
