const navWrap = document.querySelector('.nav-wrap');
const navLinks = [...document.querySelectorAll('.nav-links a')];
const sections = [...document.querySelectorAll('main section[id]')];
const menuBtn = document.querySelector('.menu-btn');
const menu = document.querySelector('.nav-links');
const glow = document.querySelector('.cursor-glow');

const syncNav = () => {
  navWrap.classList.toggle('scrolled', window.scrollY > 18);
  const current = sections
    .filter(section => section.getBoundingClientRect().top < window.innerHeight * .42)
    .pop();

  if (current) {
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current.id}`);
    });
  }
};

window.addEventListener('scroll', syncNav, { passive: true });
window.addEventListener('load', syncNav);

menuBtn.addEventListener('click', () => {
  menu.classList.toggle('open');
});

navLinks.forEach(link => {
  link.addEventListener('click', () => menu.classList.remove('open'));
});

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: .16 });

document.querySelectorAll('.reveal').forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index * 70, 320)}ms`;
  revealObserver.observe(item);
});

window.addEventListener('pointermove', event => {
  if (!glow) return;
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
}, { passive: true });

document.querySelectorAll('.project-card, .journey-card, .skill-card, .contact-grid a').forEach(card => {
  card.addEventListener('pointermove', event => {
    const bounds = card.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    card.style.setProperty('--x', `${x}px`);
    card.style.setProperty('--y', `${y}px`);
  });
});

const carousel = document.querySelector('.work-carousel');
const projectCards = carousel ? [...carousel.querySelectorAll('.project-card')] : [];
const indicators = [...document.querySelectorAll('.carousel-indicators button')];
const prevArrow = document.querySelector('.carousel-arrow.prev');
const nextArrow = document.querySelector('.carousel-arrow.next');
const filterButtons = [...document.querySelectorAll('.work-filters button')];
const prefetchRoute = href => {
  if (!href || document.querySelector(`link[rel="prefetch"][href="${href}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.as = 'document';
  link.href = href;
  document.head.appendChild(link);
};

if (carousel && projectCards.length) {
  let isDown = false;
  let startX = 0;
  let startScroll = 0;
  let moved = false;

  const setActiveIndicator = () => {
    const center = carousel.scrollLeft + carousel.clientWidth / 2;
    const activeIndex = projectCards.reduce((closest, card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const distance = Math.abs(center - cardCenter);
      return distance < closest.distance ? { index, distance } : closest;
    }, { index: 0, distance: Infinity }).index;

    indicators.forEach((indicator, index) => {
      indicator.classList.toggle('active', index === activeIndex);
    });
  };

  const scrollToCard = index => {
    const card = projectCards[index];
    if (!card) return;
    carousel.scrollTo({
      left: card.offsetLeft - (carousel.clientWidth - card.offsetWidth) / 2,
      behavior: 'smooth'
    });
  };

  carousel.addEventListener('pointerdown', event => {
    isDown = true;
    moved = false;
    startX = event.clientX;
    startScroll = carousel.scrollLeft;
    carousel.classList.add('dragging');
    carousel.setPointerCapture(event.pointerId);
  });

  carousel.addEventListener('pointermove', event => {
    if (!isDown) return;
    const delta = event.clientX - startX;
    if (Math.abs(delta) > 6) moved = true;
    carousel.scrollLeft = startScroll - delta * 1.15;
  });

  ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => {
    carousel.addEventListener(type, event => {
      if (!isDown) return;
      isDown = false;
      carousel.classList.remove('dragging');
      if (event.pointerId && carousel.hasPointerCapture(event.pointerId)) {
        carousel.releasePointerCapture(event.pointerId);
      }
      window.setTimeout(setActiveIndicator, 120);
    });
  });

  carousel.addEventListener('scroll', () => {
    window.requestAnimationFrame(setActiveIndicator);
  }, { passive: true });

  prevArrow?.addEventListener('click', () => {
    const active = indicators.findIndex(indicator => indicator.classList.contains('active'));
    scrollToCard(Math.max(active - 1, 0));
  });

  nextArrow?.addEventListener('click', () => {
    const active = indicators.findIndex(indicator => indicator.classList.contains('active'));
    scrollToCard(Math.min(active + 1, projectCards.length - 1));
  });

  indicators.forEach((indicator, index) => {
    indicator.addEventListener('click', () => scrollToCard(index));
  });

  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      filterButtons.forEach(item => item.classList.remove('active'));
      button.classList.add('active');
      const target = button.dataset.target;
      if (target === 'all') {
        scrollToCard(2);
        return;
      }
      const match = projectCards.findIndex(card => card.dataset.project?.includes(target));
      scrollToCard(match >= 0 ? match : 0);
    });
  });

  projectCards.forEach(card => {
    const href = card.getAttribute('href');

    card.addEventListener('pointerdown', event => {
      event.stopPropagation();
      if (href) moved = false;
    });

    if (!href) return;

    card.addEventListener('pointerenter', () => prefetchRoute(href));
    card.addEventListener('focus', () => prefetchRoute(href));

    card.addEventListener('click', event => {
      if (moved) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      prefetchRoute(href);
      const destination = new URL(href, window.location.href).href;

      if (href.includes('umah-dewata') || href.includes('growbalization')) {
        const thumb = card.querySelector('figure img');
        const media = card.querySelector('figure') || thumb;
        const rect = (thumb || media)?.getBoundingClientRect();
        if (rect) {
          sessionStorage.setItem(
            'caseTransition',
            JSON.stringify({
              src: thumb ? (thumb.currentSrc || thumb.src) : '',
              x: rect.left,
              y: rect.top,
              w: rect.width,
              h: rect.height,
              radius: card.classList.contains('project-card--square-media') ? 20 : 22,
            })
          );
        }
      }

      card.classList.add('is-opening');
      const transition = document.createElement('div');
      transition.className = 'page-transition';
      document.body.appendChild(transition);
      window.requestAnimationFrame(() => transition.classList.add('active'));
      window.setTimeout(() => {
        window.location.assign(destination);
      }, 520);
    });
  });

  scrollToCard(2);
  setActiveIndicator();
}
