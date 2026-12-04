const panel = document.querySelector('dialog[aria-labelledby="panel-title"]');
const shopMenu = document.querySelector('#shop-menu');
const openPanel = () => panel.showModal();
document.querySelector('.menu').addEventListener('click', () => shopMenu.showModal());
for (const dialog of [panel, shopMenu]) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX >= bounds.right ||
        event.clientY < bounds.top || event.clientY >= bounds.bottom) dialog.close();
  });
}

document.querySelectorAll('[data-link]:not([href])').forEach(link => {
  const destination = window.galleryLinks[link.dataset.link];
  if (destination) {
    link.href = destination;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return;
  }
  link.href = '#panel-title';
  link.addEventListener('click', event => {
    event.preventDefault();
    openPanel();
  });
});

const theme = document.querySelector('.theme');
function setDarkMode(on) {
  document.documentElement.classList.toggle('dark', on);
  theme.setAttribute('aria-pressed', String(on));
}
try { setDarkMode(localStorage.getItem('dupont-theme') === 'dark'); } catch {}
theme.addEventListener('click', () => {
  const on = theme.getAttribute('aria-pressed') !== 'true';
  setDarkMode(on);
  try { localStorage.setItem('dupont-theme', on ? 'dark' : 'light'); } catch {}
});

const form = document.querySelector('form');
const search = form.querySelector('input');
const status = document.querySelector('#search-status');
const cars = [...document.querySelectorAll('.car')];
function normalize(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();
}
function searchGallery() {
  const query = normalize(search.value);
  let matches = 0;
  for (const car of cars) {
    const match = normalize(car.dataset.search).includes(query);
    car.classList.toggle('dimmed', !match);
    car.inert = !match;
    if (match) matches++;
  }
  status.hidden = !query;
  status.textContent = matches === 0 ? 'No vehicles match your search.' : `${matches} matching ${matches === 1 ? 'vehicle' : 'vehicles'}`;
}
search.addEventListener('input', searchGallery);
form.addEventListener('submit', event => {
  event.preventDefault();
  searchGallery();
  cars.find(car => !car.inert)?.focus();
});

const backdrop = document.querySelector('.backdrop');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
function syncBackdrop() {
  if (reducedMotion.matches) {
    backdrop.pause();
    backdrop.removeAttribute('src');
    backdrop.load();
    return;
  }
  if (!backdrop.hasAttribute('src')) backdrop.src = backdrop.dataset.src;
  backdrop.play().catch(() => {});
}
reducedMotion.addEventListener('change', syncBackdrop);
syncBackdrop();

const canRotate = car => !document.hidden && !reducedMotion.matches &&
  !normalize(search.value) && !car.matches(':hover, :focus-within') && !panel.open && !shopMenu.open;

cars.forEach((car, slot) => {
  const photo = car.querySelector('.vehicle');
  const mat = photo.parentElement;
  function matchMat(src) {
    const filename = new URL(src).pathname.split('/').at(-1);
    mat.style.setProperty('--mat-color', window.listingMatColors[filename] ?? '');
  }
  matchMat(photo.src);
  const listings = [
    { title: car.dataset.search, href: car.href, src: photo.src },
    window.alternateListings[slot]
  ];
  let current = 0;
  async function rotate() {
    if (canRotate(car)) {
      const next = listings[1 - current];
      const preload = new Image();
      preload.src = next.src;
      try {
        await preload.decode();
        if (canRotate(car)) {
          await photo.animate({ opacity: [1, 0] }, { duration: 450, fill: 'forwards' }).finished;
          if (canRotate(car)) {
            photo.src = next.src;
            matchMat(next.src);
            car.href = next.href;
            car.dataset.search = next.title;
            car.setAttribute('aria-label', `View ${next.title} listing`);
            current = 1 - current;
          }
          photo.getAnimations().forEach(animation => animation.cancel());
          if (!reducedMotion.matches) photo.animate({ opacity: [0, 1] }, { duration: 450 });
        }
      } catch {
        // Keep the current listing if the next photo is unavailable.
      }
    }
    setTimeout(rotate, 18000);
  }
  setTimeout(rotate, 8000 + slot * 1600);
});
