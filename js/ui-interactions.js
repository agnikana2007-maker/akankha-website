const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let reducedMotion = motionPreference.matches;

const heroGallery = document.getElementById('hero-gallery');
if (heroGallery) {
  const slides = [...heroGallery.querySelectorAll('.hero-slide')];
  const previousButton = heroGallery.querySelector('[data-hero-previous]');
  const nextButton = heroGallery.querySelector('[data-hero-next]');
  const toggleButton = heroGallery.querySelector('[data-hero-toggle]');
  const count = document.getElementById('hero-gallery-count');
  const status = document.getElementById('hero-gallery-status');
  let currentSlide = 0;
  let paused = false;
  let timer;

  function stopSlideshow() {
    window.clearInterval(timer);
    timer = undefined;
  }

  function updateSlideshowControl() {
    toggleButton.disabled = reducedMotion;
    toggleButton.setAttribute('aria-label', reducedMotion
      ? 'Automatic slideshow disabled by reduced-motion preference'
      : paused ? 'Play photo slideshow' : 'Pause photo slideshow');
    toggleButton.setAttribute('aria-pressed', String(paused));
    toggleButton.textContent = paused ? '▶' : 'Ⅱ';
  }

  function showSlide(index, announce) {
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === currentSlide;
      slide.classList.toggle('is-active', isActive);
      slide.setAttribute('aria-label', `${slideIndex + 1} of ${slides.length}`);
      slide.setAttribute('aria-hidden', String(!isActive));
    });
    count.textContent = `${String(currentSlide + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    const title = slides[currentSlide].querySelector('figcaption strong').textContent;
    status.textContent = `Photo ${currentSlide + 1} of ${slides.length}: ${title}, Dooars`;
    status.setAttribute('aria-live', announce ? 'polite' : 'off');
  }

  function scheduleSlideshow() {
    stopSlideshow();
    if (reducedMotion || paused || document.hidden || heroGallery.contains(document.activeElement)) return;
    timer = window.setInterval(() => showSlide(currentSlide + 1, false), 7000);
  }

  previousButton.addEventListener('click', () => {
    showSlide(currentSlide - 1, true);
    scheduleSlideshow();
  });
  nextButton.addEventListener('click', () => {
    showSlide(currentSlide + 1, true);
    scheduleSlideshow();
  });
  toggleButton.addEventListener('click', () => {
    paused = !paused;
    updateSlideshowControl();
    scheduleSlideshow();
  });
  heroGallery.addEventListener('focusin', stopSlideshow);
  heroGallery.addEventListener('focusout', event => {
    if (!heroGallery.contains(event.relatedTarget)) scheduleSlideshow();
  });
  document.addEventListener('visibilitychange', scheduleSlideshow);
  motionPreference.addEventListener('change', event => {
    reducedMotion = event.matches;
    updateSlideshowControl();
    scheduleSlideshow();
  });

  showSlide(0, false);
  updateSlideshowControl();
  scheduleSlideshow();
}

const destinationDialog = document.getElementById('destination-dialog');

if (destinationDialog) {
  const dialogImage = document.getElementById('destination-dialog-image');
  const dialogMedia = document.getElementById('destination-dialog-media');
  const dialogLabel = document.getElementById('destination-dialog-label');
  const dialogTitle = document.getElementById('destination-dialog-title');
  const dialogDescription = document.getElementById('destination-dialog-description');
  const dialogPlan = document.getElementById('destination-dialog-plan');
  const dialogGallery = document.getElementById('destination-dialog-gallery');
  const closeDialogButton = destinationDialog.querySelector('.destination-dialog-close');

  document.querySelectorAll('[data-destination-expand]').forEach(button => {
    button.addEventListener('click', () => {
      const card = button.closest('.place-card');
      const route = card.dataset.route;
      const image = card.dataset.previewImage;
      const bounds = button.getBoundingClientRect();
      const top = Math.min(window.innerHeight, Math.max(0, bounds.top));
      const left = Math.min(window.innerWidth, Math.max(0, bounds.left));
      const bottom = Math.max(0, window.innerHeight - bounds.bottom);
      const right = Math.max(0, window.innerWidth - bounds.right);

      destinationDialog.style.setProperty('--origin-top', `${top}px`);
      destinationDialog.style.setProperty('--origin-right', `${right}px`);
      destinationDialog.style.setProperty('--origin-bottom', `${bottom}px`);
      destinationDialog.style.setProperty('--origin-left', `${left}px`);
      dialogTitle.textContent = card.querySelector('h3').textContent;
      dialogDescription.textContent = card.querySelector(':scope > p:not(.gateway-note)').textContent;
      dialogLabel.textContent = card.querySelector('.place-type').textContent;
      dialogMedia.dataset.route = route;
      dialogImage.hidden = !image;
      if (image) {
        dialogImage.src = image;
        dialogImage.alt = card.dataset.previewAlt || '';
      } else {
        dialogImage.removeAttribute('src');
        dialogImage.alt = '';
      }
      dialogPlan.href = `demo.html?route=${encodeURIComponent(route)}#trip-builder`;

      const galleryLink = card.querySelector('.place-gallery-link');
      dialogGallery.hidden = !galleryLink;
      if (galleryLink) dialogGallery.href = galleryLink.href;

      destinationDialog.showModal();
    });
  });

  closeDialogButton.addEventListener('click', () => destinationDialog.close());
  destinationDialog.addEventListener('click', event => {
    if (event.target === destinationDialog) destinationDialog.close();
  });
  destinationDialog.addEventListener('close', () => {
    dialogImage.removeAttribute('src');
    dialogImage.hidden = true;
  });
}

document.querySelectorAll('[data-carousel-scroll]').forEach(button => {
  button.addEventListener('click', () => {
    const carousel = document.getElementById(button.getAttribute('aria-controls'));
    const card = carousel && carousel.querySelector('.region-card');
    if (!card) return;

    const gap = Number.parseFloat(getComputedStyle(carousel).columnGap) || 0;
    const direction = Number(button.dataset.carouselScroll);
    carousel.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    });
  });
});

const revealItems = document.querySelectorAll(
  '.approach-grid article, .photo-story, .region-card, .place-card, .darjeeling-photo-grid figure, .kolkata-photo-grid figure, .digha-photo-grid figure, .sundarbans-photo-grid figure, .dooars-photo-grid figure, .planning-note, .closing-cta'
);

if (revealItems.length && !reducedMotion && 'IntersectionObserver' in window) {
  document.body.classList.add('motion-ready');
  revealItems.forEach((item, index) => {
    item.classList.add('reveal-item');
    item.style.setProperty('--reveal-delay', `${(index % 4) * 65}ms`);
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  revealItems.forEach(item => revealObserver.observe(item));
}

if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('[data-magnetic]').forEach(button => {
    button.addEventListener('pointermove', event => {
      const bounds = button.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      button.style.setProperty('--mag-x', `${Math.round(x * 8)}px`);
      button.style.setProperty('--mag-y', `${Math.round(y * 8)}px`);
    });
    button.addEventListener('pointerleave', () => {
      button.style.removeProperty('--mag-x');
      button.style.removeProperty('--mag-y');
    });
  });

  document.querySelectorAll('.addon, .event-option, .choice, .stay-choice').forEach(card => {
    card.addEventListener('pointermove', event => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.setProperty('--tilt-x', `${(-y * 2.5).toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${(x * 2.5).toFixed(2)}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    });
  });
}
