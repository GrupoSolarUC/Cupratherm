const dashboardUrl = window.CUPRATHERM_DASHBOARD_URL;
if (dashboardUrl) {
  try {
    const url = new URL(dashboardUrl, document.baseURI);
    const sameOrigin = url.origin === window.location.origin;
    if ((location.protocol === "file:" && dashboardUrl === "visor/index.html") || url.protocol === "https:" || (sameOrigin && url.protocol === "http:")) {
      const frame = document.querySelector("#dashboard-frame");
      const link = document.querySelector("#dashboard-link");
      frame.src = url.href;
      frame.hidden = false;
      link.href = url.href;
      link.hidden = false;
      document.querySelector("#dashboard-status").hidden = true;
    }
  } catch (error) {
    console.error("La URL configurada para el dashboard no es válida.", error);
  }
}


(function () {
  const carousel = document.querySelector('[data-carousel]');
  if (!carousel) return;
  const slides = Array.from(carousel.querySelectorAll('[data-slide]'));
  if (!slides.length) return;
  const prev = carousel.querySelector('.carousel-nav.prev');
  const next = carousel.querySelector('.carousel-nav.next');
  const thumbnails = carousel.querySelector('.carousel-thumbnails');
  const buttons = Array.from(thumbnails.querySelectorAll('button'));
  const status = carousel.querySelector('.carousel-status');
  let active = Math.floor(slides.length / 2);
  function show(index) {
    active = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => { slide.hidden = i !== active; });
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === active)));
    status.textContent = `${active + 1} / ${slides.length} · ${slides[active].querySelector('h3').textContent}`;
  }
  prev.addEventListener('click', () => show(active - 1));
  next.addEventListener('click', () => show(active + 1));
  buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(active + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  show(active);
  carousel.classList.add('is-ready');
  [prev, next, thumbnails, status].forEach(element => { element.hidden = false; });
})();

