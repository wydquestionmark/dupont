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

const gallery = document.querySelector('.gallery');
const form = document.querySelector('form');
const mobileLayout = matchMedia('(max-width: 700px)');
const actions = document.querySelector('.actions');
const brands = document.querySelector('.brands');
function arrangeFooter() {
  if (mobileLayout.matches) {
    actions.before(form);
    brands.before(theme);
  } else {
    actions.after(form);
    brands.after(theme);
  }
}
mobileLayout.addEventListener('change', arrangeFooter);
arrangeFooter();
const search = form.querySelector('input');
const searchStatus = document.querySelector('#search-status');
const vehicleStatus = document.querySelector('#vehicle-status');
const previous = gallery.querySelector('.previous');
const next = gallery.querySelector('.next');
const cars = [...gallery.querySelectorAll('.car')];

for (const listing of window.alternateListings) {
  const car = cars[0].cloneNode(true);
  car.dataset.position = 'parked';
  car.dataset.search = listing.title;
  car.setAttribute('aria-label', `View ${listing.title} listing`);
  car.href = listing.href;
  car.querySelector('.vehicle').src = listing.src;
  gallery.insertBefore(car, previous);
  cars.push(car);
}

for (const car of cars) {
  const photo = car.querySelector('.vehicle');
  const filename = new URL(photo.src).pathname.split('/').at(-1);
  car.style.setProperty('--mat-color', window.listingMatColors[filename] ?? '');
}

for (let index = cars.length - 1; index > 0; index--) {
  const other = Math.floor(Math.random() * (index + 1));
  [cars[index], cars[other]] = [cars[other], cars[index]];
}

let matches = cars;
let active = cars[0];

function render(direction = 0) {
  const center = matches.indexOf(active);
  const positions = new Map();
  const offsets = [[0, 'center'], [-1, 'left'], [1, 'right'], [-2, 'before'], [2, 'after']];
  for (const [offset, position] of offsets) {
    const item = matches[(center + offset + matches.length) % matches.length];
    if (item && !positions.has(item)) positions.set(item, position);
  }
  if (matches.length === 2 && direction <= 0) positions.set(matches[1 - center], 'right');

  for (const car of cars) {
    const position = positions.get(car) ?? 'parked';
    const old = car.dataset.position;
    const crossesSides = (old === 'left' && position === 'right') ||
      (old === 'right' && position === 'left');
    car.classList.toggle('snap', !direction || old === 'parked' || crossesSides);
    car.dataset.position = position;
    car.inert = position !== 'center';
  }
  previous.hidden = next.hidden = matches.length < 2;
  vehicleStatus.textContent = active ? `${active.dataset.search}, ${center + 1} of ${matches.length}` : '';
}

function move(direction, automatic = false) {
  if (matches.length < 2) return;
  const focusWasOnCar = document.activeElement === active;
  const index = matches.indexOf(active);
  active = matches[(index + direction + matches.length) % matches.length];
  if (matches.length === 2) {
    const incomingSide = direction < 0 ? 'left' : 'right';
    if (active.dataset.position !== incomingSide) {
      active.classList.add('snap');
      active.dataset.position = incomingSide;
      void active.offsetWidth;
    }
  }
  vehicleStatus.setAttribute('aria-live', automatic ? 'off' : 'polite');
  render(direction);
  scheduleAdvance();
  if (focusWasOnCar) active.focus({ preventScroll: true });
}

function normalize(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

const inventory = 'https://www.dupontregistry.com/cars-for-sale/';
const makes = ['aston--martin', 'audi', 'bentley', 'bmw', 'bugatti', 'ferrari', 'ford',
  'lamborghini', 'land--rover', 'maserati', 'mclaren', 'mercedes-benz', 'porsche', 'rimac', 'rolls--royce'];
const verifiedSearches = new Map([
  ['porsche 911', 'porsche/911--gt3&911--turbo--s&911--carrera--s&911&911--gt2--rs&911--carrera--4&911--carrera&911--turbo&911--gt3--rs?condition=used']
]);
for (const car of cars) {
  const [, , make, model] = new URL(car.href).pathname.split('/');
  verifiedSearches.set(normalize(make + ' ' + model), make + '/' + model);
  verifiedSearches.set(normalize(model), make + '/' + model);
}

function inventorySearch(value) {
  const query = normalize(value);
  if (!query) return null;
  const route = verifiedSearches.get(query) ?? makes.find(make => normalize(make) === query);
  if (route) return inventory + route;
  const fallback = new URL('https://www.google.com/search');
  fallback.searchParams.set('q', 'site:www.dupontregistry.com ' + query + ' cars for sale');
  return fallback.href;
}

previous.addEventListener('click', () => move(-1));
next.addEventListener('click', () => move(1));
gallery.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  move(event.key === 'ArrowLeft' ? -1 : 1);
});

let swipeStart;
let lastSwipe = -Infinity;
gallery.addEventListener('touchstart', event => {
  swipeStart = event.touches.length === 1 ? event.touches[0] : null;
  scheduleAdvance();
}, { passive: true });
gallery.addEventListener('touchcancel', () => {
  swipeStart = null;
  scheduleAdvance();
});
gallery.addEventListener('touchend', event => {
  if (!swipeStart) return;
  const end = event.changedTouches[0];
  const x = end.clientX - swipeStart.clientX;
  const y = end.clientY - swipeStart.clientY;
  swipeStart = null;
  scheduleAdvance();
  if (Math.abs(x) < 38 || Math.abs(x) < Math.abs(y) * 1.35) return;
  lastSwipe = performance.now();
  move(x < 0 ? 1 : -1);
}, { passive: true });
gallery.addEventListener('click', event => {
  if (performance.now() - lastSwipe < 350) event.preventDefault();
}, true);

search.addEventListener('input', scheduleAdvance);
form.addEventListener('submit', event => {
  event.preventDefault();
  const destination = inventorySearch(search.value);
  if (destination) window.location.assign(destination);
  else search.focus();
});
let advanceTimer;
function canAutoAdvance() {
  return matches.length > 1 && !document.hidden && !reducedMotion.matches &&
    !normalize(search.value) && !swipeStart && !panel.open && !shopMenu.open &&
    !active?.contains(document.activeElement);
}

function scheduleAdvance() {
  clearTimeout(advanceTimer);
  if (!canAutoAdvance()) return;
  advanceTimer = setTimeout(() => {
    if (canAutoAdvance()) move(1, true);
  }, 5000);
}

document.addEventListener('visibilitychange', scheduleAdvance);
reducedMotion.addEventListener('change', scheduleAdvance);
for (const dialog of [panel, shopMenu]) dialog.addEventListener('close', scheduleAdvance);
gallery.addEventListener('focusin', scheduleAdvance);
gallery.addEventListener('focusout', () => queueMicrotask(scheduleAdvance));

render();
scheduleAdvance();
