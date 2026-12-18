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
const links = document.querySelectorAll('header .nav, header .socials');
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
bannerObserver.observe(document.querySelector('header'));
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
