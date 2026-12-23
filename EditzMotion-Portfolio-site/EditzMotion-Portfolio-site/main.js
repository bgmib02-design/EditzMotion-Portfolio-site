import { initFlexCarousel } from './flex-carousel.js';
import { initWorksWheel } from './works-wheel.js';
import './scroll-expand-media.js';

const designs = [
  ['trust', 'Trust', 'Film poster'],
  ['burger', 'Burger', 'Food campaign'],
  ['kenzo', 'Kenzo Fitness', 'Social design'],
  ['chocolate', 'Chocolate', 'Packaging'],
  ['cake', 'Birthday Cake', 'Food campaign'],
  ['identity', 'CS', 'Logo application'],
  ['pizza', 'Tomato Delight', 'Food campaign'],
];

const films = [
  ['seiko', 'Seiko Sumo', '3D product animation'],
  ['orange', 'Orange', 'Motion graphics'],
  ['night-drive', 'Night Drive', '3D automotive animation'],
  ['sneakers', 'Sneakers', 'VFX product spot'],
  ['travel', 'Travel', 'Animated explainer'],
];

const stills = [
  ['interior', 'Interior lighting', 'Maya'],
  ['watch', 'Two-tone watch', 'Maya'],
  ['lounge', 'Lounge detail', 'Maya'],
  ['jett', 'Jett', 'Gaming thumbnail'],
  ['creator', 'Struggling Creator', 'YouTube thumbnail'],
  ['cinematic', 'Cinematic edit', 'YouTube thumbnail'],
];

const dialog = document.querySelector('dialog');
const preview = document.querySelector('#preview');
const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');

function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}

menu.onclick = () => toggleMenu(!nav.classList.contains('open'));
nav.onclick = () => toggleMenu(false);
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') toggleMenu(false);
});

function show([slug, title, type], video = false) {
  const media = document.createElement(video ? 'video' : 'img');
  if (video) {
    media.controls = media.autoplay = media.playsInline = true;
    media.poster = 'media/' + slug + '.jpg';
    media.src = 'media/' + slug + '.mp4';
  } else {
    media.src = 'media/' + slug + '.webp';
    media.alt = title;
  }
  document.querySelector('#caption').textContent = title + ' · ' + type;
  preview.replaceChildren(media);
  dialog.showModal();
}

dialog.querySelector('button').onclick = () => dialog.close();
dialog.onclick = (event) => {
  if (event.target === dialog) dialog.close();
};
dialog.onclose = () => {
  if (dialog.open) return;
  const video = preview.querySelector('video');
  if (video) {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  preview.replaceChildren();
};

function renderList(selector, works, video = false) {
  const list = document.querySelector(selector);
  for (const work of works) {
    const [slug, title] = work;
    const button = document.createElement('button');
    if (list.classList.contains('gallery')) {
      const frame = document.createElement('picture');
      const image = new Image();
      image.loading = 'lazy';
      image.src = 'media/' + slug + '.webp';
      image.alt = '';
      frame.append(image);
      button.append(frame);
    }
    button.append(title);
    button.onclick = () => show(work, video);
    list.append(button);
  }
}

document.querySelector('.feature').onclick = () => show(films[0], true);
renderList('#films', films, true);
renderList('#stills', stills);

initWorksWheel(document.querySelector('#wheel'), {
  items: films.map(([slug, title]) => ({ title, image: 'media/' + slug + '.jpg' })),
  label: 'Play',
  onSelect: (index) => show(films[index], true),
});

const carousel = document.querySelector('#carousel');
try {
  initFlexCarousel(carousel, {
    items: designs.map(([slug, title, subtitle]) => ({
      title,
      subtitle,
      src: 'media/' + slug + '.webp',
      alt: title,
    })),
    preset: 'liquid',
    intro: 'rise',
    cardHeight: 0.62,
    captions: true,
    focusOnClick: false,
    onSelect: (index) => show(designs[index]),
  });
} catch (error) {
  console.warn('Using static gallery', error);
  carousel.hidden = true;
  document.querySelector('#design-list').className = 'gallery';
}
renderList('#design-list', designs);
