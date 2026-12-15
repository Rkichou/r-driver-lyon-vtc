const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

if (menuButton && navLinks) {
  menuButton.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.textContent = isOpen ? '×' : '☰';
  });

  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.textContent = '☰';
    });
  });
}

// Préremplit la date avec aujourd'hui (date locale du navigateur).
const dateInput = document.getElementById('date');
if (dateInput) {
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  dateInput.min = localDate;
  dateInput.value = localDate;
}

// Gestion de la demande de réservation R-Driver Lyon (démo front-end).
const bookingForm = document.getElementById('bookingForm');
const formMessage = document.getElementById('formMessage');

if (bookingForm && formMessage) {
  bookingForm.addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const summary = [
      'Nouvelle demande de trajet — R-Driver Lyon :',
      `Départ : ${data.get('pickup')}`,
      `Destination : ${data.get('dropoff')}`,
      `Date : ${data.get('date')} à ${data.get('time')}`,
      `Passagers : ${data.get('passengers')}`,
      `Gamme : ${data.get('vehicle')}`,
      `E-mail : ${data.get('email')}`
    ].join('\n');

    formMessage.textContent =
      `Merci ! Votre demande (${data.get('pickup')} → ${data.get('dropoff')}) est enregistrée pour R-Driver Lyon. Connectez ce formulaire à un service d'envoi (ex. Formspree, EmailJS ou backend) pour recevoir les alertes par e-mail.`;
    formMessage.style.color = '#0f1722';
    formMessage.style.fontWeight = '600';

    console.log(summary);
  });
}
// get list positions

// Autocomplétion gratuite via Photon API (OpenStreetMap) centrée sur Lyon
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
  { title: 'Stations des Alpes (Val d’Isère, Courchevel, Méribel)', sub: 'Transfert montagne · Berline ou Van' },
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

// Connect to php

const formMessage = document.getElementById('formMessage');

if (bookingForm && formMessage) {
  bookingForm.addEventListener('submit', async event => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    formMessage.textContent = 'Enregistrement de votre trajet en cours...';
    formMessage.style.color = '#465366';

    try {
      const response = await fetch('save_trajet.php', {
        method: 'POST',
        body: new FormData(form)
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        formMessage.textContent = result.message || 'Impossible d’enregistrer la demande.';
        formMessage.style.color = '#b91c1c';
        return;
      }

      formMessage.textContent = `${result.message} (Référence #${result.id})`;
      formMessage.style.color = '#0f1722';
      formMessage.style.fontWeight = '600';
      form.reset();

      if (dateInput && localDate) {
        dateInput.min = localDate;
        dateInput.value = localDate;
      }
    } catch (err) {
      formMessage.textContent = 'Erreur réseau : vérifiez que votre serveur PHP/Apache tourne.';
      formMessage.style.color = '#b91c1c';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}