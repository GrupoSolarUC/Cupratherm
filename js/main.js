const dashboardUrl = window.CUPRATHERM_DASHBOARD_URL;
if (dashboardUrl) {
  try {
    const url = new URL(dashboardUrl, document.baseURI);
    const sameOrigin = url.origin === window.location.origin;
    if (url.protocol === "https:" || (sameOrigin && url.protocol === "http:")) {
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
  const prevBtn = carousel.querySelector('.carousel-nav.prev');
  const nextBtn = carousel.querySelector('.carousel-nav.next');
  const dots = Array.from(carousel.querySelectorAll('.carousel-dots button'));
  let active = Math.floor(slides.length / 2);

  const mod = (n, m) => ((n % m) + m) % m;

  function update() {
    slides.forEach((slide, index) => {
      slide.classList.remove('is-active', 'is-prev-1', 'is-prev-2', 'is-next-1', 'is-next-2', 'is-hidden');
      const diff = mod(index - active, slides.length);
      if (diff === 0) slide.classList.add('is-active');
      else if (diff === 1) slide.classList.add('is-next-1');
      else if (diff === 2) slide.classList.add('is-next-2');
      else if (diff === slides.length - 1) slide.classList.add('is-prev-1');
      else if (diff === slides.length - 2) slide.classList.add('is-prev-2');
      else slide.classList.add('is-hidden');
      slide.setAttribute('aria-hidden', diff === 0 ? 'false' : 'true');
    });

    dots.forEach((dot, index) => {
      dot.classList.toggle('is-active', index === active);
      dot.setAttribute('aria-selected', index === active ? 'true' : 'false');
    });
  }

  prevBtn?.addEventListener('click', () => {
    active = mod(active - 1, slides.length);
    update();
  });

  nextBtn?.addEventListener('click', () => {
    active = mod(active + 1, slides.length);
    update();
  });

  slides.forEach((slide, index) => {
    slide.addEventListener('click', () => {
      active = index;
      update();
    });
  });

  dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
      active = index;
      update();
    });
  });

  update();
})();
