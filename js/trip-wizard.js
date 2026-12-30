const tripForm = document.getElementById('trip-wizard');

if (tripForm) {
  const steps = [...tripForm.querySelectorAll('.wizard-step')];
  const stepButtons = [...document.querySelectorAll('.wizard-nav-button')];
  const routeSelect = document.getElementById('route');
  const arrivalDate = document.getElementById('travel-date');
  const dateGuidance = document.getElementById('date-guidance');
  const departureDate = document.getElementById('departure-date');
  const departureGuidance = document.getElementById('departure-guidance');
  const dateRangeIndicator = document.getElementById('date-range-indicator');
  const dateRangeStart = document.getElementById('date-range-start');
  const dateRangeEnd = document.getElementById('date-range-end');
  const travellerInput = document.getElementById('travellers');
  const travellerSummary = document.getElementById('traveller-summary');
  const travellerCounter = document.querySelector('.traveller-counter');
  const guestPickerOpen = document.getElementById('guest-picker-open');
  const guestSheet = document.getElementById('guest-sheet');
  const guestSheetClose = document.getElementById('guest-sheet-close');
  const guestSheetDone = document.getElementById('guest-sheet-done');
  const routeMap = document.getElementById('route-map');
  const mapCamera = document.getElementById('map-camera');
  const mapMessage = document.getElementById('route-map-message');
  const mapPins = [...document.querySelectorAll('[data-map-pin]')];
  if ('IntersectionObserver' in window) {
    const mapObserver = new IntersectionObserver((entries, observer) => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      routeMap.classList.add('is-in-view');
      observer.disconnect();
    }, { threshold: 0.15 });
    mapObserver.observe(routeMap);
  } else {
    routeMap.classList.add('is-in-view');
  }
  const arrivalPoint = document.getElementById('arrival-point');
  const gatewayGuidance = document.getElementById('gateway-guidance');
  const eventOptions = document.getElementById('event-options');
  const eventGuidance = document.getElementById('event-guidance');
  const eventLength = document.getElementById('event-length');
  const activityGuidance = document.getElementById('activity-guidance');
  const activityOptions = [...document.querySelectorAll('#activity-options [data-locations]')];
  const photographer = document.getElementById('photographer');
  const albumOptions = document.getElementById('album-options');
  const albumRadios = [...albumOptions.querySelectorAll('input[name="album"]')];
  const previousButton = document.getElementById('previous-step');
  const nextButton = document.getElementById('next-step');
  const wizardStatus = document.getElementById('wizard-status');
  const preview = document.getElementById('request-preview');
  const availabilityButton = document.getElementById('check-availability');
  const availabilityStatus = document.getElementById('availability-status');
  const candidateFields = document.getElementById('candidate-fields');
  let currentStep = 0;
  const visitedSteps = steps.map((_, index) => index === 0);
  let routeMapTimer;
  let travellerCounterTimer;

  const today = new Date();
  arrivalDate.min = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  departureDate.min = arrivalDate.min;

  const routeFromLink = new URLSearchParams(window.location.search).get('route');
  if ([...routeSelect.options].some(option => option.value === routeFromLink)) {
    routeSelect.value = routeFromLink;
  }

  const routeGateways = {
    kolkata: {
      guidance: 'Likely gateways include Howrah or Sealdah rail stations, Esplanade buses, or Kolkata airport, depending on your arrival.',
      placeholder: 'Howrah, Sealdah, Esplanade or Kolkata airport'
    },
    darjeeling: {
      guidance: 'Common connections use New Jalpaiguri (NJP) rail station, Siliguri bus/road links or Bagdogra airport, followed by a hill road transfer.',
      placeholder: 'NJP, Siliguri bus point or Bagdogra airport'
    },
    dooars: {
      guidance: 'Depending on your forest base, a practical gateway may be New Mal Junction, New Jalpaiguri (NJP), Siliguri or Alipurduar, followed by a road transfer.',
      placeholder: 'New Mal Junction, NJP, Siliguri or Alipurduar'
    },
    sundarbans: {
      guidance: 'Depending on your stay, a practical gateway may be Canning rail station or Kolkata, followed by road/boat transfer to the operator’s agreed jetty.',
      placeholder: 'Canning, Kolkata or another agreed gateway'
    },
    coast: {
      guidance: 'Digha rail station or the Digha bus stand are common arrival points; the best connection depends on your origin.',
      placeholder: 'Digha station or Digha bus stand'
    },
    santiniketan: {
      guidance: 'Bolpur Shantiniketan rail station or an agreed Bolpur bus/road point are common arrival options.',
      placeholder: 'Bolpur Shantiniketan station or Bolpur bus point'
    },
    circuit: {
      guidance: 'We agree one Kolkata start/end gateway, then plan the onward rail, air, road and boat connections between regions.',
      placeholder: 'Preferred Kolkata station, bus terminal or airport'
    }
  };

  const routeMapPoints = {
    kolkata: [198, 218],
    darjeeling: [190, 45],
    dooars: [191, 112],
    sundarbans: [292, 256],
    coast: [74, 258],
    santiniketan: [95, 143],
    circuit: [198, 150]
  };
  const routeNames = {
    kolkata: 'Kolkata',
    darjeeling: 'Darjeeling',
    dooars: 'Dooars',
    sundarbans: 'Sundarbans',
    coast: 'Digha and the coast',
    santiniketan: 'Santiniketan',
    circuit: 'Kolkata → Darjeeling → Sundarbans → Kolkata'
  };

  function updateRouteMap() {
    const route = routeSelect.value;
    routeMap.dataset.route = route || 'overview';
    const activePins = route === 'circuit'
      ? ['kolkata', 'darjeeling', 'sundarbans']
      : route ? [route] : [];

    mapPins.forEach(pin => {
      pin.setAttribute('aria-pressed', String(activePins.includes(pin.dataset.mapPin)));
    });

    if (route) {
      const [x, y] = routeMapPoints[route];
      mapCamera.style.setProperty('--focus-x', `${x / 4}%`);
      mapCamera.style.setProperty('--focus-y', `${y / 3}%`);
      mapCamera.style.setProperty('--map-zoom', route === 'circuit' ? '1.08' : '1.28');
      mapMessage.textContent = route === 'circuit'
        ? `${routeNames[route]} · sample multi-stop route`
        : `${routeNames[route]} · indicative gateway connection`;
    } else {
      mapCamera.style.setProperty('--focus-x', '50%');
      mapCamera.style.setProperty('--focus-y', '50%');
      mapCamera.style.setProperty('--map-zoom', '1');
      mapMessage.textContent = 'Select a route or tap a map pin.';
    }

    routeMap.classList.add('is-updating');
    window.clearTimeout(routeMapTimer);
    routeMapTimer = window.setTimeout(() => routeMap.classList.remove('is-updating'), 520);
  }

  function selectMapRoute(route) {
    if (![...routeSelect.options].some(option => option.value === route)) return;
    routeSelect.value = route;
    routeSelect.dispatchEvent(new Event('change', { bubbles: true }));
  }

  mapPins.forEach(pin => {
    pin.addEventListener('click', () => selectMapRoute(pin.dataset.mapPin));
    pin.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      selectMapRoute(pin.dataset.mapPin);
    });
  });

  function updateArrivalGuidance() {
    const dateField = arrivalDate.closest('.date-field');
    const hasDate = Boolean(arrivalDate.value);
    dateField.classList.toggle('has-date', hasDate);
    departureDate.min = arrivalDate.value ? nextDateValue(arrivalDate.value) : arrivalDate.min;
    if (!hasDate) {
      dateGuidance.textContent = 'Choose your arrival date to check seasonal suggestions.';
      updateDateRange();
      return;
    }

    const [year, month, day] = arrivalDate.value.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    dateGuidance.textContent = `Planning for ${date.toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })}. Seasonal suggestions will update when you continue.`;
    updateDateRange();
  }

  function nextDateValue(value) {
    const [year, month, day] = value.split('-').map(Number);
    const nextDate = new Date(year, month - 1, day + 1);
    return [
      nextDate.getFullYear(),
      String(nextDate.getMonth() + 1).padStart(2, '0'),
      String(nextDate.getDate()).padStart(2, '0')
    ].join('-');
  }

  function formatShortDate(value) {
    if (!value) return '';
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day).toLocaleDateString(undefined, {
      day: 'numeric',
      month: 'short'
    });
  }

  function updateDateRange() {
    const arrival = arrivalDate.value;
    const departure = departureDate.value;
    const hasRange = Boolean(arrival && departure && departure > arrival);
    departureDate.setCustomValidity(departure && !hasRange
      ? 'Departure must be after the expected arrival date.'
      : '');
    dateRangeStart.textContent = arrival ? formatShortDate(arrival) : 'Choose a date';
    dateRangeEnd.textContent = hasRange ? formatShortDate(departure) : 'Choose a departure';
    dateRangeIndicator.classList.toggle('is-complete', hasRange);
    departureDate.closest('.date-field').classList.toggle('has-date', Boolean(departure));

    if (hasRange) {
      const [arrivalYear, arrivalMonth, arrivalDay] = arrival.split('-').map(Number);
      const [departureYear, departureMonth, departureDay] = departure.split('-').map(Number);
      const arrivalUtc = Date.UTC(arrivalYear, arrivalMonth - 1, arrivalDay);
      const departureUtc = Date.UTC(departureYear, departureMonth - 1, departureDay);
      const nights = (departureUtc - arrivalUtc) / 86400000;
      departureGuidance.textContent = `Selected stay: ${nights} ${nights === 1 ? 'night' : 'nights'}.`;
    } else if (departure) {
      departureGuidance.textContent = 'Choose a departure date after arrival.';
    } else {
      departureGuidance.textContent = 'Choose a departure date after arrival to confirm your trip dates.';
    }
  }

  function updateTravellerSummary() {
    travellerSummary.textContent = travellerInput.validity.valid
      ? `${travellerInput.value} ${Number(travellerInput.value) === 1 ? 'traveller' : 'travellers'}`
      : 'Choose 1–30 travellers';
  }

  function renderCandidateFields() {
    const previousCandidates = [...candidateFields.querySelectorAll('.candidate-card')].map(card => ({
      name: card.querySelector('[name="candidateName"]').value,
      age: card.querySelector('[name="candidateAge"]').value,
      idType: card.querySelector('[name="candidateIdType"]').value
    }));
    const count = Number(travellerInput.value);
    candidateFields.replaceChildren();

    if (!travellerInput.validity.valid || !Number.isInteger(count)) {
      const message = document.createElement('p');
      message.className = 'form-help';
      message.textContent = 'Enter a valid group size from 1 to 30 to list every traveller.';
      candidateFields.append(message);
      return;
    }

    for (let index = 0; index < count; index += 1) {
      const candidate = previousCandidates[index] || {};
      const card = document.createElement('section');
      card.className = 'candidate-card';
      card.setAttribute('aria-labelledby', `candidate-title-${index + 1}`);

      const heading = document.createElement('h3');
      heading.id = `candidate-title-${index + 1}`;
      heading.textContent = `Traveller ${index + 1}`;

      const fields = document.createElement('div');
      fields.className = 'candidate-fields-grid';

      const nameLabel = document.createElement('label');
      nameLabel.textContent = 'Full name';
      const nameInput = document.createElement('input');
      nameInput.type = 'text';
      nameInput.name = 'candidateName';
      nameInput.autocomplete = 'off';
      nameInput.required = true;
      nameInput.value = candidate.name || '';
      nameLabel.append(nameInput);

      const ageLabel = document.createElement('label');
      ageLabel.textContent = 'Age in years';
      const ageInput = document.createElement('input');
      ageInput.type = 'number';
      ageInput.name = 'candidateAge';
      ageInput.min = '0';
      ageInput.max = '120';
      ageInput.step = '1';
      ageInput.required = true;
      ageInput.value = candidate.age || '';
      ageLabel.append(ageInput);

      const idLabel = document.createElement('label');
      idLabel.textContent = 'ID type for secure verification';
      const idType = document.createElement('select');
      idType.name = 'candidateIdType';
      idType.required = true;
      [
        ['', 'Choose ID type'],
        ['Aadhaar', 'Aadhaar'],
        ['Voter ID', 'Voter ID'],
        ['Passport', 'Passport'],
        ['Other accepted ID', 'Other accepted ID']
      ].forEach(([value, label]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = label;
        idType.append(option);
      });
      idType.value = candidate.idType || '';
      idLabel.append(idType);

      const uploadNote = document.createElement('p');
      uploadNote.className = 'candidate-upload-note';
      uploadNote.textContent = 'ID numbers and files are not collected in this prototype.';

      fields.append(nameLabel, ageLabel, idLabel, uploadNote);
      card.append(heading, fields);
      candidateFields.append(card);
    }
  }

  function checkAvailability() {
    const invalidControl = [routeSelect, arrivalDate, departureDate]
      .find(control => !control.checkValidity());
    if (invalidControl) {
      availabilityStatus.textContent = 'Choose a route and valid arrival and departure dates before checking seats.';
      invalidControl.reportValidity();
      return;
    }

    availabilityStatus.textContent = 'Live seat inventory is not connected. Availability cannot be confirmed; no seats have been checked, reserved or held.';
  }

  document.querySelectorAll('[data-count-change]').forEach(button => {
    button.addEventListener('click', () => {
      const minimum = Number(travellerInput.min);
      const maximum = Number(travellerInput.max);
      const current = Number(travellerInput.value) || minimum;
      const change = Number(button.dataset.countChange);
      travellerInput.value = String(Math.min(maximum, Math.max(minimum, current + change)));
      travellerInput.dispatchEvent(new Event('input', { bubbles: true }));
      travellerInput.dispatchEvent(new Event('change', { bubbles: true }));
      travellerCounter.classList.add('is-changing');
      window.clearTimeout(travellerCounterTimer);
      travellerCounterTimer = window.setTimeout(() => travellerCounter.classList.remove('is-changing'), 400);
    });
  });

  travellerInput.addEventListener('input', () => {
    updateTravellerSummary();
    renderCandidateFields();
  });
  availabilityButton.addEventListener('click', checkAvailability);
  guestPickerOpen.addEventListener('click', () => {
    guestSheet.showModal();
    guestPickerOpen.setAttribute('aria-expanded', 'true');
  });
  [guestSheetClose, guestSheetDone].forEach(button => {
    button.addEventListener('click', () => guestSheet.close());
  });
  guestSheet.addEventListener('click', event => {
    if (event.target === guestSheet) guestSheet.close();
  });
  guestSheet.addEventListener('close', () => {
    guestPickerOpen.setAttribute('aria-expanded', 'false');
  });

  function updateGatewayGuidance() {
    const gateway = routeGateways[routeSelect.value];
    gatewayGuidance.textContent = gateway
      ? gateway.guidance
      : 'Choose a route to see likely arrival gateways.';
    arrivalPoint.placeholder = gateway
      ? gateway.placeholder
      : 'Choose a route to see likely gateways';
    updateRouteMap();
  }

  const seasonalExperiences = [
    {
      id: 'durga-puja',
      title: 'Durga Puja season in Kolkata',
      locations: ['kolkata', 'circuit'],
      months: [9, 10],
      nights: 1,
      detail: 'A public pandal and neighbourhood culture walk; a Bonedi Bari visit is only possible if that household explicitly welcomes visitors. Puja dates vary each year.'
    },
    {
      id: 'poush-mela',
      title: 'Poush Mela period in Santiniketan',
      locations: ['santiniketan'],
      months: [12],
      nights: 1,
      detail: 'A seasonal arts, music and crafts fair. Exact dates, venue arrangements and entry information must be checked against the current published schedule.'
    },
    {
      id: 'gangasagar-mela',
      title: 'Gangasagar Mela period',
      locations: ['kolkata', 'circuit'],
      months: [1],
      nights: 2,
      detail: 'A large pilgrimage gathering on Sagar Island near Makar Sankranti. Crowd, transport and ferry logistics need careful planning.'
    },
    {
      id: 'wedding-customs',
      title: 'Local wedding-season customs (winter dates vary)',
      locations: ['kolkata', 'darjeeling', 'dooars', 'sundarbans', 'coast', 'santiniketan', 'circuit'],
      months: [11, 12, 1, 2],
      nights: 1,
      detail: 'We can ask about a locally hosted cultural introduction. A private ceremony is only attended by personal invitation; no access or participation is assumed.'
    }
  ];

  const itineraryOutlines = {
    kolkata: [
      'Day 1: Arrive in Kolkata, settle in and enjoy an included local meal.',
      'Day 2: Explore city heritage and neighbourhood food; add a craft visit if selected.',
      'Day 3: Depart or continue to your next region.'
    ],
    darjeeling: [
      'Day 1: Travel up from the plains and rest after the hill road.',
      'Day 2: Explore Darjeeling town and choose a toy-train ride if tickets are available.',
      'Day 3: Visit tea country and meet local makers.',
      'Day 4: Keep an easy day or try a suitable guided hike or activity.',
      'Day 5: Begin the return journey or continue onward.'
    ],
    dooars: [
      'Day 1: Travel to the agreed Dooars base and settle in after the road transfer.',
      'Day 2: Explore a nearby river or tea-country area with a local guide, subject to access and conditions.',
      'Day 3: Choose a guided forest-edge walk or village visit if available; wildlife sightings are never guaranteed.',
      'Day 4: Return to the agreed rail, bus or airport gateway.'
    ],
    sundarbans: [
      'Day 1: Travel to your local operating base and check in.',
      'Day 2: Join a permitted, guided boat outing if routes and conditions allow.',
      'Day 3: Return by road or boat connection; wildlife sightings are not guaranteed.'
    ],
    coast: [
      'Day 1: Travel to the coast, settle in and enjoy local coastal food.',
      'Day 2: Take an easy beach day or add a tide-appropriate local outing.',
      'Day 3: Depart or continue to your next region.'
    ],
    santiniketan: [
      'Day 1: Arrive in Bolpur and explore the local arts and food scene.',
      'Day 2: Meet local makers or attend a scheduled seasonal event if confirmed.',
      'Day 3: Depart or continue onward.'
    ],
    circuit: [
      'Days 1–2: Settle into Kolkata; explore the city and its food and cultural neighbourhoods.',
      'Day 3: Allow a full transfer day from the plains to Darjeeling.',
      'Days 4–7: Explore the hills at an easy pace, with tea country and optional outdoor activities.',
      'Day 8: Travel back toward the plains and allow time for the next connection.',
      'Days 9–10: Stay with a local Sundarbans operator and take a permitted boat outing if available.',
      'Day 11: Return or continue onward; confirm transport connections before fixing dates.'
    ]
  };

  function currentMonth() {
    return new Date(`${arrivalDate.value}T00:00:00`).getMonth() + 1;
  }

  function selectedEvents() {
    return [...eventOptions.querySelectorAll('input[name="events"]:checked')];
  }

  function selectedEventNights() {
    return selectedEvents().reduce((total, event) => total + Number(event.dataset.extraNights), 0);
  }

  function updateTripLength() {
    const selectedRoute = routeSelect.selectedOptions[0];
    const baseNights = Number(selectedRoute.dataset.baseNights || 0);
    const eventNights = selectedEventNights();
    const addedNights = Number(tripForm.elements.extraNights.value || 0);

    if (!baseNights) {
      eventLength.textContent = '';
      return;
    }

    const totalNights = baseNights + eventNights + addedNights;
    const eventText = eventNights ? `${eventNights} event ${eventNights === 1 ? 'night' : 'nights'}` : 'no event nights';
    eventLength.textContent = `Estimated minimum: ${totalNights} nights (${selectedRoute.dataset.duration} base, ${eventText}, plus ${addedNights} extra ${addedNights === 1 ? 'night' : 'nights'}). Transfer and event schedules can change this estimate.`;
  }

  function renderSeasonalExperiences() {
    const route = routeSelect.value;
    const date = arrivalDate.value;
    eventOptions.replaceChildren();

    if (!route || !date) {
      eventGuidance.textContent = 'Choose your route and expected arrival date in step 1 to see seasonal matches.';
      updateTripLength();
      return;
    }

    const month = currentMonth();
    const matches = seasonalExperiences.filter(event =>
      event.locations.includes(route) && event.months.includes(month)
    );

    if (!matches.length) {
      eventGuidance.textContent = 'No recurring seasonal occasion is listed for this route and arrival month. We can still check local calendars for current events.';
      updateTripLength();
      return;
    }

    eventGuidance.textContent = 'These are seasonal possibilities, not confirmed event listings. Dates and access must be checked for your exact trip.';
    matches.forEach(event => {
      const label = document.createElement('label');
      label.className = 'event-option';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.name = 'events';
      checkbox.value = event.title;
      checkbox.dataset.eventId = event.id;
      checkbox.dataset.extraNights = String(event.nights);
      checkbox.addEventListener('change', updateTripLength);

      const copy = document.createElement('span');
      const title = document.createElement('strong');
      const detail = document.createElement('small');
      title.textContent = event.title;
      detail.textContent = `${event.detail} Selecting this adds at least ${event.nights} ${event.nights === 1 ? 'night' : 'nights'} to the trip.`;
      copy.append(title, detail);
      label.append(checkbox, copy);
      eventOptions.append(label);
    });

    updateTripLength();
  }

  function updateActivities() {
    const route = routeSelect.value;
    let availableCount = 0;

    activityOptions.forEach(option => {
      const locations = option.dataset.locations.split(',');
      const available = locations.includes(route);
      option.hidden = !available;
      option.querySelector('input').disabled = !available;
      if (!available) option.querySelector('input').checked = false;
      if (available) availableCount += 1;
    });

    activityGuidance.textContent = route
      ? availableCount
        ? 'Only activities connected to your chosen route are shown. Some need extra travel time or operator approval.'
        : 'Choose a route to see activities.'
      : 'Choose a route to see locally relevant activities.';
  }

  function showStep(index) {
    currentStep = index;
    visitedSteps[index] = true;
    steps.forEach((step, stepIndex) => {
      step.hidden = stepIndex !== currentStep;
    });
    stepButtons.forEach((button, stepIndex) => {
      if (stepIndex === currentStep) {
        button.classList.add('is-current');
        button.setAttribute('aria-current', 'step');
      } else {
        button.classList.remove('is-current');
        button.classList.toggle('is-visited', visitedSteps[stepIndex]);
        button.removeAttribute('aria-current');
      }
    });
    previousButton.disabled = currentStep === 0;
    nextButton.hidden = currentStep === steps.length - 1;
    wizardStatus.textContent = `Step ${currentStep + 1} of ${steps.length} · ${stepButtons[currentStep].querySelector('strong').textContent}`;
    preview.hidden = true;
    steps[currentStep].querySelector('legend').focus({ preventScroll: true });
  }

  function validateCurrentStep() {
    const invalidControl = [...steps[currentStep].querySelectorAll('input, select, textarea')]
      .find(control => !control.disabled && !control.checkValidity());
    if (invalidControl) {
      invalidControl.reportValidity();
      return false;
    }
    return true;
  }

  function makePreview() {
    const formData = new FormData(tripForm);
    const routeOption = routeSelect.selectedOptions[0];
    const date = new Date(`${formData.get('date')}T00:00:00`).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const departureValue = formData.get('departureDate');
    const departure = departureValue
      ? new Date(`${departureValue}T00:00:00`).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
      : 'Not provided';
    const eventNames = formData.getAll('events');
    const eventNights = selectedEventNights();
    const extraNights = Number(formData.get('extraNights') || 0);
    const estimatedNights = Number(routeOption.dataset.baseNights) + eventNights + extraNights;
    const culture = formData.getAll('culture');
    const activities = formData.getAll('activities');
    const candidateNames = formData.getAll('candidateName').map(String);
    const candidateAges = formData.getAll('candidateAge').map(String);
    const candidateIdTypes = formData.getAll('candidateIdType').map(String);
    const details = [
      `Route: ${routeOption.textContent}`,
      `Expected arrival: ${date}`,
      `Expected departure: ${departure}`,
      'Seat availability: Not checked — live operator inventory is not connected.',
      'Phone OTP: Not verified — no SMS service is connected.',
      'Payment hold: No seat hold or 24-hour payment timer starts in this demo.',
      `Arriving by: ${formData.get('arrivalMode')}`,
      `Starting from: ${formData.get('origin') || 'Not provided'}`,
      `Preferred arrival gateway: ${formData.get('arrivalPoint') || 'To be agreed for this route'}`,
      'Pickup/drop plan: pickup at the nearest practical agreed rail, bus or airport gateway; transfers through the tour; return to that same point.',
      `Travellers: ${formData.get('travellers')} · ${formData.get('group')}`,
      `Stay: ${formData.get('stay')} · ${formData.get('pace')} pace`,
      `Included meals: Local food and non-alcoholic regional drinks`,
      `Dietary preference: ${formData.get('diet')}`,
      `Food notes: ${formData.get('foodNotes') || 'None'}`,
      `Culture & crafts: ${culture.length ? culture.join(', ') : 'None selected'}`,
      `Seasonal occasions: ${eventNames.length ? eventNames.join(', ') : 'None selected'}`,
      `Activities: ${activities.length ? activities.join(', ') : 'None selected'}`,
      `Photographer: ${formData.has('photographer') ? 'Requested' : 'Not requested'}`,
      `Printed album: ${formData.has('photographer') ? formData.get('album') : 'Not requested'}`,
      `Extra sightseeing: ${formData.has('sightseeing') ? 'Requested' : 'Not requested'}`,
      `Extra nights chosen: ${extraNights}`,
      `Estimated minimum total: ${estimatedNights} nights`,
      `Senior-friendly / lower-walking plan: ${formData.has('accessible') ? 'Requested' : 'Not requested'}`,
      `Contact: ${formData.get('name')} · ${formData.get('email')}`,
      `Phone: ${formData.get('phone') || 'Not provided'}`,
      `Notes: ${formData.get('notes') || 'None'}`
    ];

    preview.replaceChildren();
    const heading = document.createElement('h3');
    heading.textContent = `Trip preview for ${formData.get('name')}`;
    preview.append(heading);

    details.forEach(detail => {
      const line = document.createElement('p');
      line.textContent = detail;
      preview.append(line);
    });

    const travellerHeading = document.createElement('h4');
    travellerHeading.textContent = 'Traveller details';
    preview.append(travellerHeading);
    const travellerList = document.createElement('ol');
    candidateNames.forEach((name, index) => {
      const item = document.createElement('li');
      item.textContent = `${name} · age ${candidateAges[index]} · ID type: ${candidateIdTypes[index]} (not uploaded or verified in this demo)`;
      travellerList.append(item);
    });
    preview.append(travellerList);

    const itineraryHeading = document.createElement('h4');
    itineraryHeading.textContent = 'Sample itinerary outline';
    preview.append(itineraryHeading);
    const itinerary = document.createElement('ol');
    itineraryOutlines[routeSelect.value].forEach(day => {
      const item = document.createElement('li');
      item.textContent = day;
      itinerary.append(item);
    });
    if (eventNames.length) {
      const eventItem = document.createElement('li');
      eventItem.textContent = `Allow at least ${eventNights} extra ${eventNights === 1 ? 'night' : 'nights'} around the selected seasonal occasion(s); confirm exact dates and access.`;
      itinerary.append(eventItem);
    }
    if (extraNights) {
      const extensionItem = document.createElement('li');
      extensionItem.textContent = `Add ${extraNights} flexible ${extraNights === 1 ? 'night' : 'nights'} for rest or extra sightseeing.`;
      itinerary.append(extensionItem);
    }
    preview.append(itinerary);

    const note = document.createElement('p');
    note.className = 'preview-reminder';
    note.textContent = 'Demo only: nothing was sent, saved or booked. Actual dates, event access, properties and activities need confirmation.';
    preview.append(note);
    preview.hidden = false;
    preview.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  routeSelect.addEventListener('change', () => {
    updateGatewayGuidance();
    updateActivities();
    renderSeasonalExperiences();
  });
  arrivalDate.addEventListener('change', () => {
    const departureNeedsUpdate = departureDate.value && (!arrivalDate.value || departureDate.value <= arrivalDate.value);
    if (departureNeedsUpdate) {
      departureDate.value = '';
      departureDate.setCustomValidity('');
    }
    updateArrivalGuidance();
    if (departureNeedsUpdate) departureGuidance.textContent = 'Arrival changed. Choose a later departure date to highlight your stay.';
    renderSeasonalExperiences();
  });
  departureDate.addEventListener('change', updateDateRange);
  tripForm.elements.extraNights.addEventListener('change', updateTripLength);
  photographer.addEventListener('change', () => {
    albumOptions.hidden = !photographer.checked;
    albumRadios.forEach(radio => { radio.required = photographer.checked; });
    if (!photographer.checked) albumRadios.forEach(radio => { radio.checked = false; });
  });
  previousButton.addEventListener('click', () => showStep(Math.max(0, currentStep - 1)));
  stepButtons.forEach(button => {
    button.addEventListener('click', () => showStep(Number(button.dataset.step)));
  });
  nextButton.addEventListener('click', () => {
    if (validateCurrentStep()) {
      if (currentStep === 0) {
        renderSeasonalExperiences();
        updateActivities();
        updateGatewayGuidance();
        updateArrivalGuidance();
      }
      showStep(Math.min(steps.length - 1, currentStep + 1));
    }
  });
  tripForm.addEventListener('input', () => {
    preview.hidden = true;
  });
  tripForm.addEventListener('submit', event => {
    event.preventDefault();
    if (currentStep !== steps.length - 1) return;
    const invalidControl = [...tripForm.querySelectorAll('input, select, textarea')]
      .find(control => !control.disabled && !control.checkValidity());
    if (invalidControl) {
      const invalidStep = steps.findIndex(step => step.contains(invalidControl));
      showStep(invalidStep);
      invalidControl.reportValidity();
      return;
    }
    makePreview();
  });

  updateGatewayGuidance();
  updateActivities();
  updateTravellerSummary();
  renderCandidateFields();
  updateArrivalGuidance();
  renderSeasonalExperiences();
  showStep(0);
}
