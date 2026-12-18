import('./roteiro.js');

const track = document.querySelector('#brand-track');
const controls = document.querySelector('.brand-navigation');
const [previous, next] = controls.querySelectorAll('button');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function updateControls() {
  previous.disabled = track.scrollLeft <= 1;
  next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
}

function scrollBrands(direction) {
  const [first, second] = track.children;
  track.scrollBy({
    left: direction * (second.offsetLeft - first.offsetLeft),
    behavior: reducedMotion.matches ? 'instant' : 'smooth',
  });
}

previous.addEventListener('click', () => scrollBrands(-1));
next.addEventListener('click', () => scrollBrands(1));
track.addEventListener('scroll', updateControls, { passive: true });
new ResizeObserver(updateControls).observe(track);
controls.hidden = false;
updateControls();
