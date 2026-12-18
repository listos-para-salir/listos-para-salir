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
let frame;
function updatePhoto() {
  frame = null;
  const { top, bottom } = hero.getBoundingClientRect();
  if (bottom > 0) {
    const scroll = Math.max(0, window.scrollY);
    const progress = scroll / (scroll + bottom);
    // Use the extra crop above the photo until the hero reaches the viewport top.
    const headerHeight = top + scroll;
    const offset = 24 * Math.min(1, scroll / Math.max(1, headerHeight))
      + Math.max(0, -top) * 0.55;
    photo.style.setProperty('--parallax', `${offset}px`);
    photo.style.setProperty('--zoom', 1.12 - 0.12 * progress);
  }
}
function schedulePhoto() {
  if (motion.matches && !frame) frame = requestAnimationFrame(updatePhoto);
}
window.addEventListener('scroll', schedulePhoto, { passive: true });
window.addEventListener('resize', schedulePhoto);
motion.addEventListener('change', schedulePhoto);
schedulePhoto();
