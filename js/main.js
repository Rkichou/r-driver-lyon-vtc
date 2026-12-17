const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

function setMenu(open) {
  navLinks.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
}
menuButton.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navLinks.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});

const form = document.querySelector('#bookingForm');
const { date, time, pickup, dropoff, passengers, bags, notes } = form.elements;
const selection = form.querySelector('.selection');
const serviceName = selection.querySelector('span');
document.querySelectorAll('.service-card .text-link').forEach(link => {
  link.addEventListener('click', () => {
    serviceName.textContent = link.closest('article').querySelector('h3').textContent;
    selection.hidden = false;
  });
});
selection.querySelector('button').addEventListener('click', () => {
  selection.hidden = true;
  serviceName.textContent = '';
  pickup.focus();
});

document.querySelectorAll('[data-place]').forEach(link => {
  link.addEventListener('click', () => {
    dropoff.value = link.dataset.place;
    dropoff.setCustomValidity('');
    closeDestination();
  });
});

const paris = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
function nowInParis() {
  const part = Object.fromEntries(paris.formatToParts(new Date()).map(p => [p.type, p.value]));
  return [part.year, part.month, part.day].join('-') + ' ' + part.hour + ':' + part.minute;
}
date.min = nowInParis().slice(0, 10);
date.value = date.min;
form.addEventListener('input', () => {
  for (const field of [pickup, dropoff, time]) field.setCustomValidity('');
});
form.addEventListener('submit', event => {
  event.preventDefault();
  closeDestination();
  const now = nowInParis();
  date.min = now.slice(0, 10);
  for (const field of [pickup, dropoff]) {
    field.setCustomValidity(field.value.trim() ? '' : 'Précisez le lieu.');
  }
  time.setCustomValidity(date.value + ' ' + time.value <= now
    ? 'Choisissez un horaire à venir (heure de Paris).' : '');
  if (!form.reportValidity()) return;

  const message = [
    'Bonjour R-Driver Lyon, je souhaite réserver un trajet.',
    !selection.hidden && 'Prestation : ' + serviceName.textContent,
    'Départ : ' + pickup.value.trim(),
    'Destination : ' + dropoff.value.trim(),
    'Le ' + date.value.split('-').reverse().join('/') + ' à ' + time.value + ' (heure de Paris)',
    'Voyageurs : ' + passengers.value,
    bags.value && 'Bagages : ' + bags.value,
    notes.value.trim() && 'Précisions : ' + notes.value.trim(),
    'Pouvez-vous me confirmer votre disponibilité ?'
  ].filter(Boolean).join('\n');
  const phone = document.querySelector('a[href^="tel:"]').getAttribute('href').replace(/\D/g, '');
  window.location.assign('https://wa.me/' + phone + '?text=' + encodeURIComponent(message));
});

const places = [
  'Gare de Lyon Part-Dieu', 'Gare de Lyon Perrache',
  'Aéroport Lyon-Saint-Exupéry (LYS)', 'Place Bellecour, Lyon', 'Eurexpo Lyon, Chassieu'
];
function normalize(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/-/g, ' ');
}

function autocomplete(input) {
  const list = document.getElementById(input.id + 'Suggestions');
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-controls', list.id);
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  let timer, controller, active = -1;

  function close() {
    clearTimeout(timer);
    controller?.abort();
    active = -1;
    list.replaceChildren();
    list.classList.remove('open');
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  function show(items) {
    list.replaceChildren();
    active = -1;
    input.removeAttribute('aria-activedescendant');
    items.forEach((value, i) => {
      const option = document.createElement('li');
      option.id = list.id + i;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.textContent = value;
      option.addEventListener('mousedown', e => e.preventDefault());
      option.addEventListener('click', () => {
        input.value = value;
        input.setCustomValidity('');
        close();
      });
      list.append(option);
    });
    list.classList.toggle('open', items.length > 0);
    input.setAttribute('aria-expanded', String(items.length > 0));
  }

  async function search(query, local, signal) {
    try {
      const url = new URL('https://photon.komoot.io/api/');
      url.search = new URLSearchParams({ q: query, lat: '45.764', lon: '4.836', lang: 'fr', limit: '5' });
      const response = await fetch(url, { signal, referrerPolicy: 'no-referrer', credentials: 'omit' });
      if (!response.ok) return;
      const { features } = await response.json();
      if (signal.aborted || active >= 0 || document.activeElement !== input || input.value.trim() !== query) return;
      const remote = features.map(({ properties: p }) => [
        p.name, [p.housenumber, p.street].filter(Boolean).join(' '),
        [p.postcode, p.city || p.locality].filter(Boolean).join(' '), p.country !== 'France' && p.country
      ].filter(Boolean).join(', ')).filter(Boolean);
      show([...new Set([...local, ...remote])].slice(0, 7));
    } catch {
      // Les suggestions locales et la saisie libre restent disponibles.
    }
  }

  function refresh() {
    close();
    const query = input.value.trim();
    const local = places.filter(place => normalize(place).includes(normalize(query)));
    show(local);
    if (query.length >= 2) {
      controller = new AbortController();
      timer = setTimeout(() => search(query, local, controller.signal), 300);
    }
  }
  input.addEventListener('input', refresh);
  input.addEventListener('focus', () => { if (!input.value.trim()) refresh(); });
  input.addEventListener('blur', close);
  input.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if (e.key === 'Escape') return close();
    if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      list.children[active].click();
      return;
    }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    if (!list.children.length) refresh();
    const count = list.children.length;
    if (!count) return;
    e.preventDefault();
    active = e.key === 'ArrowDown' ? (active + 1) % count : (active <= 0 ? count - 1 : active - 1);
    Array.from(list.children).forEach((el, i) => el.setAttribute('aria-selected', String(i === active)));
    const option = list.children[active];
    input.setAttribute('aria-activedescendant', option.id);
    option.scrollIntoView({ block: 'nearest' });
  });
  return close;
}
autocomplete(pickup);
const closeDestination = autocomplete(dropoff);

form.querySelector('[type="submit"]').disabled = false;

const params = new URLSearchParams(location.search);
for (const link of document.querySelectorAll('[data-id]')) {
  if (params.get('lieu') === link.dataset.id) dropoff.value = link.dataset.place;
  if (params.get('depart') === link.dataset.id) pickup.value = link.dataset.place;
}

// Les éléments restent visibles sans JavaScript et en mode mouvement réduit.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const header = document.querySelector('header');
const home = document.querySelector('.hero');
const booking = document.querySelector('#reservation');
const backTop = document.querySelector('.back-top');
const footer = document.querySelector('footer');
const navSections = [...navLinks.querySelectorAll('a')].map(link => ({
  link, section: document.querySelector(link.hash)
}));

function updateNavigation() {
  header.classList.toggle('compact', scrollY > 60);
  const marker = Math.min(180, innerHeight * 0.3);
  for (const { link, section } of navSections) {
    const rect = section.getBoundingClientRect();
    if (rect.top <= marker && rect.bottom > marker) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  backTop.classList.toggle('shown', scrollY > home.offsetHeight && footer.getBoundingClientRect().top > innerHeight);
}
let pending = false;
function scheduleNavigation() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    updateNavigation();
  });
}
window.addEventListener('scroll', scheduleNavigation, { passive:true });
window.addEventListener('resize', scheduleNavigation);
window.addEventListener('pageshow', updateNavigation);
updateNavigation();

if (!reducedMotion.matches && !location.hash) {
  home.classList.add('intro');
  setTimeout(() => home.classList.remove('intro'), 500);
}
booking.addEventListener('animationend', event => {
  if (event.animationName === 'highlight') booking.classList.remove('flash');
});
document.querySelectorAll('[data-place], .service-card .text-link').forEach(link => {
  link.addEventListener('click', () => {
    if (!reducedMotion.matches) booking.classList.add('flash');
  });
});

if (!reducedMotion.matches && 'IntersectionObserver' in window) {
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const element = entry.target;
      reveals.unobserve(element);
      if (element.matches(':focus-within') || entry.boundingClientRect.top < 0) continue;
      element.classList.add('entered');
      const finish = () => element.classList.remove('entered');
      element.addEventListener('focusin', finish, { once:true });
      setTimeout(() => {
        element.removeEventListener('focusin', finish);
        finish();
      }, element.matches('.cta-panel') ? 2850 : 1300);
    }
  }, { threshold:0.06 });
  document.querySelectorAll(
    '.benefit, .section-head, .service-card, .driver-photo, .driver-copy, .places a, .cta-panel, .footer-grid > *'
  ).forEach(element => reveals.observe(element));
}
