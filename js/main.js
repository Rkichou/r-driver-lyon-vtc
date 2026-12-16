const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

function setMenu(open) {
  navLinks.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  menuButton.textContent = open ? '×' : '☰';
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
    document.getElementById('dropoffSuggestions').classList.remove('open');
    selection.hidden = true;
    serviceName.textContent = '';
  });
});

const paris = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});
const nowInParis = () => paris.format(new Date());
date.min = nowInParis().slice(0, 10);
date.value = date.min;
form.addEventListener('input', () => {
  for (const field of [pickup, dropoff, time]) field.setCustomValidity('');
});
form.addEventListener('submit', event => {
  event.preventDefault();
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
    'Pouvez-vous me confirmer votre disponibilité et le tarif ?'
  ].filter(Boolean).join('\n');
  const phone = document.querySelector('a[href^="tel:"]').getAttribute('href').replace(/\D/g, '');
  window.location.assign('https://wa.me/' + phone + '?text=' + encodeURIComponent(message));
});
form.querySelector('[type="submit"]').disabled = false;

const PRESET_PICKUPS = [
  { title: 'Gare de Lyon Part-Dieu', sub: '69003 Lyon · Accès dépose-minute' },
  { title: 'Gare de Lyon Perrache', sub: '69002 Lyon · Presqu’île' },
  { title: 'Aéroport Lyon-Saint-Exupéry (LYS)', sub: '69125 Colombier-Saugnieu · Terminaux 1 & 2' },
  { title: 'Lyon Presqu’île — Place Bellecour', sub: '69002 Lyon' },
  { title: 'Eurexpo Lyon', sub: '69680 Chassieu · Parc des Expositions' }
];

const PRESET_DROPOFFS = [
  { title: 'Aéroport Lyon-Saint-Exupéry (LYS)', sub: 'Transfert direct · Suivi de vol inclus' },
  { title: 'Aéroport de Genève-Cointrin (GVA)', sub: 'Transfert longue distance · Suisse' },
  { title: 'Gare de Lyon Part-Dieu', sub: '69003 Lyon' },
  { title: 'Stations des Alpes (Val d’Isère, Courchevel, Méribel)', sub: 'Transfert montagne' },
  { title: 'Annecy & Lac d’Annecy', sub: '74000 Annecy · Trajet régional' },
  { title: 'Mise à disposition — Demi-journée (4h)', sub: 'Chauffeur dédié à Lyon et sa région' },
  { title: 'Mise à disposition — Journée complète (8h)', sub: 'Congrès, événements & déplacements VIP' }
];

function formatPhotonFeature(feature) {
  const p = feature.properties || {};
  const streetLine = [p.housenumber, p.street].filter(Boolean).join(' ');
  const title = p.name || streetLine || p.city || 'Adresse';
  const subParts = [
    p.name && streetLine ? streetLine : null,
    [p.postcode, p.city].filter(Boolean).join(' '),
    p.country && p.country !== 'France' ? p.country : null
  ].filter(Boolean);

  return {
    title,
    sub: subParts.join(' · ') || 'France',
    fullValue: [title, [p.postcode, p.city].filter(Boolean).join(' ')].filter(Boolean).join(', ')
  };
}

function attachAddressAutocomplete(inputId, listId, presets) {
  const input = document.getElementById(inputId);
  const list = document.getElementById(listId);
  if (!input || !list) return;

  let debounceTimer = null;
  let controller = null;

  function renderItems(items, headerLabel) {
    list.innerHTML = '';
    if (!items.length) {
      list.classList.remove('open');
      return;
    }

    if (headerLabel) {
      const header = document.createElement('li');
      header.className = 'suggestion-tag';
      header.textContent = headerLabel;
      list.appendChild(header);
    }

    items.forEach(item => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      const strong = document.createElement('strong');
      strong.textContent = item.title;
      const small = document.createElement('small');
      small.textContent = item.sub;
      li.append(strong, small);

      li.addEventListener('mousedown', e => {
        e.preventDefault();
        input.value = item.fullValue || item.title;
        list.classList.remove('open');
      });

      list.appendChild(li);
    });

    list.classList.add('open');
  }

  // Affiche les lieux populaires à Lyon dès que l'utilisateur clique dans le champ vide
  input.addEventListener('focus', () => {
    if (input.value.trim().length < 2) {
      renderItems(presets, 'Suggestions fréquentes — R-Driver Lyon');
    }
  });

  // Recherche en direct à mesure que l'utilisateur tape
  input.addEventListener('input', () => {
    const query = input.value.trim();
    clearTimeout(debounceTimer);

    if (query.length < 2) {
      renderItems(presets, 'Suggestions fréquentes — R-Driver Lyon');
      return;
    }

    debounceTimer = setTimeout(async () => {
      if (controller) controller.abort();
      controller = new AbortController();

      try {
        // Centré sur Lyon (lat: 45.7640, lon: 4.8357) pour prioriser les adresses locales
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&lat=45.7640&lon=4.8357&lang=fr&limit=6`;
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) return;

        const data = await response.json();
        const apiResults = (data.features || []).map(formatPhotonFeature);

        // Filtre aussi les formules prédéfinies (ex. "Mise à disposition") si elles correspondent à la saisie
        const matchingPresets = presets.filter(p =>
          p.title.toLowerCase().includes(query.toLowerCase())
        );

        renderItems(
          [...matchingPresets, ...apiResults].slice(0, 7),
          apiResults.length ? 'Adresses & lieux suggérés' : null
        );
      } catch (err) {
        if (err.name !== 'AbortError') {
          list.classList.remove('open');
        }
      }
    }, 250);
  });

  input.addEventListener('blur', () => {
    setTimeout(() => list.classList.remove('open'), 150);
  });
}

attachAddressAutocomplete('pickup', 'pickupSuggestions', PRESET_PICKUPS);
attachAddressAutocomplete('dropoff', 'dropoffSuggestions', PRESET_DROPOFFS);
