const navWrap = document.querySelector('.nav-wrap');
const menuBtn = document.querySelector('.menu-btn');
const menu = document.querySelector('.nav-links');
const glow = document.querySelector('.cursor-glow');
const tabBar = document.querySelector('.project-tabs');
const tabIndicator = document.querySelector('.tab-indicator');
const tabLinks = [...document.querySelectorAll('.project-tabs a')];
const tabSections = tabLinks
  .map(link => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const syncDetailNav = () => {
  navWrap?.classList.toggle('scrolled', window.scrollY > 18);

  const current = tabSections
    .filter(section => section.getBoundingClientRect().top < window.innerHeight * .34)
    .pop();

  if (current) {
    tabLinks.forEach(link => {
      const active = link.getAttribute('href') === `#${current.id}`;
      link.classList.toggle('active', active);
      if (active) updateTabIndicator(link);
    });
  }
};

const updateTabIndicator = activeLink => {
  if (!tabIndicator || !tabBar || !activeLink) return;
  const barRect = tabBar.getBoundingClientRect();
  const linkRect = activeLink.getBoundingClientRect();
  tabIndicator.style.width = `${linkRect.width + 36}px`;
  tabIndicator.style.left = `${linkRect.left - barRect.left + tabBar.scrollLeft - 18}px`;
};

window.addEventListener('scroll', syncDetailNav, { passive: true });
window.addEventListener('resize', () => {
  const active = tabLinks.find(link => link.classList.contains('active'));
  if (active) updateTabIndicator(active);
}, { passive: true });

menuBtn?.addEventListener('click', () => {
  menu?.classList.toggle('open');
});

window.addEventListener('pointermove', event => {
  if (!glow) return;
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
}, { passive: true });

tabLinks.forEach(link => {
  link.addEventListener('click', event => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    tabLinks.forEach(item => item.classList.remove('active'));
    link.classList.add('active');
    updateTabIndicator(link);
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

const formatStat = (value, element) => {
  const prefix = element.dataset.prefix || '';
  if (element.dataset.percent === 'true') {
    const num = value / 10;
    return `${prefix}${Number.isInteger(num) ? num : num.toFixed(1)}%`;
  }
  if (element.dataset.exact === 'true') {
    return `${prefix}${value.toLocaleString('en-US')}`;
  }
  if (value >= 1000000) {
    const short = value / 1000000;
    return `${prefix}${Number.isInteger(short) ? short : short.toFixed(1)}M`;
  }
  if (value >= 1000) {
    const short = value / 1000;
    return `${prefix}${Number.isInteger(short) ? short : short.toFixed(1)}K`;
  }
  return `${prefix}${value}`;
};

const animateCount = element => {
  if (element.dataset.done) return;
  element.dataset.done = 'true';
  const target = Number(element.dataset.count || 0);
  const duration = 1200;
  const start = performance.now();

  const tick = now => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = element.dataset.percent === 'true'
      ? Math.round(target * eased)
      : Math.round(target * eased);
    element.textContent = formatStat(current, element);
    if (progress < 1) requestAnimationFrame(tick);
    else element.textContent = formatStat(target, element);
  };

  requestAnimationFrame(tick);
};

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    entry.target.querySelectorAll('[data-count]').forEach(animateCount);
    revealObserver.unobserve(entry.target);
  });
}, { threshold: .18 });

const setupReveals = () => {
  document.querySelectorAll('.reveal:not([data-reveal-bound])').forEach((item, index) => {
    item.dataset.revealBound = 'true';
    item.style.transitionDelay = `${Math.min(index * 55, 260)}ms`;
    revealObserver.observe(item);
  });

  document.querySelectorAll('.gallery-section.reveal').forEach(section => {
    section.querySelectorAll('.visual-card, .design-card').forEach((card, index) => {
      card.style.transitionDelay = `${Math.min(index * 70, 350)}ms`;
    });
  });
};

document.querySelectorAll('.analytics-card, .visual-card, .design-card, .dashboard').forEach(card => {
  card.addEventListener('pointermove', event => {
    const bounds = card.getBoundingClientRect();
    card.style.setProperty('--x', `${event.clientX - bounds.left}px`);
    card.style.setProperty('--y', `${event.clientY - bounds.top}px`);
  });
});

const runHeroFlight = () => {
  const raw = sessionStorage.getItem('caseTransition');
  if (!raw) return;
  sessionStorage.removeItem('caseTransition');

  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return;
  }

  const heroMedia = document.querySelector('.hero-media');
  const pageFade = document.querySelector('.page-fade');
  if (!heroMedia || !data.src) return;

  if (reducedMotion) {
    heroMedia.classList.remove('is-entering');
    pageFade?.classList.add('is-done');
    return;
  }

  heroMedia.classList.add('is-entering');
  const flight = document.createElement('img');
  flight.className = 'hero-flight';
  flight.src = data.src;
  flight.alt = '';
  Object.assign(flight.style, {
    top: `${data.y}px`,
    left: `${data.x}px`,
    width: `${data.w}px`,
    height: `${data.h}px`,
    borderRadius: `${data.radius || 22}px`,
  });
  document.body.appendChild(flight);

  const targetRect = heroMedia.getBoundingClientRect();
  const duration = 720;
  const ease = 'cubic-bezier(.22, 1, .36, 1)';

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      flight.style.transition = `top ${duration}ms ${ease}, left ${duration}ms ${ease}, width ${duration}ms ${ease}, height ${duration}ms ${ease}, border-radius ${duration}ms ${ease}, opacity 200ms ease ${duration - 120}ms`;
      flight.style.top = `${targetRect.top}px`;
      flight.style.left = `${targetRect.left}px`;
      flight.style.width = `${targetRect.width}px`;
      flight.style.height = `${targetRect.height}px`;
      flight.style.borderRadius = '32px';
    });
  });

  window.setTimeout(() => {
    flight.remove();
    heroMedia.classList.remove('is-entering');
    pageFade?.classList.add('is-done');
  }, duration + 80);
};

let detailReady = false;
const init = () => {
  if (detailReady) return;
  if (!document.querySelector('.hero-media')) return;
  detailReady = true;
  setupReveals();
  runHeroFlight();
  const active = tabLinks.find(link => link.classList.contains('active')) || tabLinks[0];
  updateTabIndicator(active);
  syncDetailNav();
};

const setupDesignCarousel = () => {
  const carousel = document.querySelector('.design-carousel');
  if (!carousel) return;

  const prev = document.querySelector('.design-carousel-arrow.prev');
  const next = document.querySelector('.design-carousel-arrow.next');
  const fill = document.querySelector('.design-carousel-progress-fill');
  const cards = [...carousel.querySelectorAll('.event-design-card')];
  if (!cards.length) return;

  const updateProgress = () => {
    const maxScroll = carousel.scrollWidth - carousel.clientWidth;
    const ratio = maxScroll > 0 ? carousel.scrollLeft / maxScroll : 0;
    const segment = 1 / Math.max(cards.length - 1, 1);
    const index = Math.round(ratio * (cards.length - 1));
    if (fill) {
      fill.style.width = `${segment * 100}%`;
      fill.style.marginLeft = `${segment * index * 100}%`;
    }
  };

  const scrollByCard = direction => {
    const card = cards[0];
    if (!card) return;
    const gap = 18;
    carousel.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: 'smooth' });
  };

  prev?.addEventListener('click', () => scrollByCard(-1));
  next?.addEventListener('click', () => scrollByCard(1));
  carousel.addEventListener('scroll', () => requestAnimationFrame(updateProgress), { passive: true });
  updateProgress();
};

const initAll = () => {
  init();
  setupDesignCarousel();
};

document.addEventListener('case-content-ready', initAll);
window.addEventListener('DOMContentLoaded', initAll);
window.addEventListener('load', initAll);
