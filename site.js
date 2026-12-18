const menu = document.querySelector('#menu');
const toggle = document.querySelector('.menu-toggle');
const language = document.querySelector('.language-picker');
document.addEventListener('click', event => {
  if (!language.contains(event.target)) language.open = false;
});
language.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    language.open = false;
    language.querySelector('summary').focus();
  }
});
const links = document.querySelectorAll('header .nav, header .right > :is(.socials, .menu-commercial)');
const desktop = matchMedia('(min-width: 1100px)');

function layoutMenu() {
  if (desktop.matches) {
    menu.close();
    language.before(...links);
  } else {
    menu.append(...links);
  }
}
layoutMenu();
desktop.addEventListener('change', layoutMenu);
toggle.addEventListener('click', () => {
  menu.showModal();
  toggle.setAttribute('aria-expanded', 'true');
});
menu.addEventListener('close', () => toggle.setAttribute('aria-expanded', 'false'));
menu.addEventListener('click', event => {
  if (event.target.closest('a, .menu-close') ||
      event.clientX < menu.getBoundingClientRect().left) {
    menu.close();
  }
});

const player = document.querySelector('#video-player');
const video = player.querySelector('iframe');
for (const link of document.querySelectorAll('.project a.play')) {
  const url = new URL(link.href);
  const id = url.hostname === 'youtu.be' ? url.pathname.slice(1)
    : url.hostname === 'www.youtube.com' && url.searchParams.get('v');
  if (!id) continue;
  link.setAttribute('aria-haspopup', 'dialog');
  link.setAttribute('aria-label', link.getAttribute('aria-label').replace(/ \([^)]*\)$/, ''));
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    player.querySelector('a').href = link.href;
    video.title = link.closest('.project').querySelector('h3').textContent;
    player.showModal();
    video.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1`;
  });
}
player.querySelector('button').addEventListener('click', () => player.close());
player.addEventListener('click', event => {
  if (event.target === player) player.close();
});
player.addEventListener('close', () => video.removeAttribute('src'));

const hero = document.querySelector('.approved-hero');
const photo = hero.querySelector('img');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

// Aproximação suave, seguida de um pequeno retorno até a seção.
const header = document.querySelector('header');
let menuFrame;
function stopMenuScroll() {
  cancelAnimationFrame(menuFrame);
}
for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'popstate']) {
  window.addEventListener(event, stopMenuScroll, { passive: true });
}
motion.addEventListener('change', stopMenuScroll);

function ease(t) {
  return (1 - Math.cos(Math.PI * t)) / 2;
}

document.addEventListener('click', event => {
  const link = event.target.closest('header .nav a, #menu .nav a, header .logo');
  if (!link?.hash || !motion.matches || event.defaultPrevented ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const target = document.querySelector(link.hash);
  if (!target) return;

  event.preventDefault();
  stopMenuScroll();
  if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  const start = window.scrollY;
  const limit = document.documentElement.scrollHeight - window.innerHeight;
  const destination = Math.max(0, Math.min(limit,
    start + target.getBoundingClientRect().top - header.offsetHeight));
  const distance = destination - start;
  const overshoot = Math.sign(distance) * Math.min(28, Math.abs(distance) * 0.06);
  const peak = Math.max(0, Math.min(limit, destination + overshoot));
  const duration = Math.min(3600, 1550 + Math.abs(distance) * 0.52);
  const settle = peak === destination ? 0 : 850;
  const started = performance.now();

  function move(now) {
    const elapsed = Math.max(0, now - started);
    const done = elapsed >= duration + settle;
    let top = destination;
    if (elapsed < duration) {
      top = start + (peak - start) * ease(elapsed / duration);
    } else if (!done) {
      top = peak + (destination - peak) * ease((elapsed - duration) / settle);
    }
    window.scrollTo({ top, behavior: 'instant' });
    if (!done) menuFrame = requestAnimationFrame(move);
  }
  menuFrame = requestAnimationFrame(move);
});

const nativeScroll = CSS.supports('(animation-timeline: scroll(root)) and (animation-range: 0px 100px)');
let bannerEnd;
let bannerShift;

// Safari sem scroll timelines: atualiza só a transformação, sem medir o layout.
function updatePhoto() {
  const progress = Math.min(1, Math.max(0, window.scrollY / bannerEnd));
  photo.style.transform = `translate3d(0, ${bannerShift * progress}px, 0) scale(${1.12 - 0.12 * progress})`;
}

function measureBanner() {
  const start = hero.offsetTop;
  document.documentElement.style.setProperty('--header-height', `${start}px`);
  const height = hero.offsetHeight;
  bannerEnd = start + height;
  // Até o cabeçalho sair da tela, use apenas a margem criada pelo zoom.
  bannerShift = Math.min(bannerEnd * 0.4, 0.055 * height * height / Math.max(1, start));
  if (nativeScroll) {
    photo.style.setProperty('--banner-end', `${bannerEnd}px`);
    photo.style.setProperty('--banner-shift', `${bannerShift}px`);
  } else if (motion.matches) {
    updatePhoto();
  }
}

const bannerObserver = new ResizeObserver(measureBanner);
bannerObserver.observe(header);
bannerObserver.observe(hero);
measureBanner();
if (!nativeScroll) {
  function syncMotion() {
    if (motion.matches) {
      window.addEventListener('scroll', updatePhoto, { passive: true });
      updatePhoto();
    } else {
      window.removeEventListener('scroll', updatePhoto);
      photo.style.removeProperty('transform');
    }
  }
  motion.addEventListener('change', syncMotion);
  syncMotion();
}
