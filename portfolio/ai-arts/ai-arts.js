const navWrap = document.querySelector('.nav-wrap');
const menuBtn = document.querySelector('.menu-btn');
const menu = document.querySelector('.nav-links');
const glow = document.querySelector('.cursor-glow');
const filterButtons = [...document.querySelectorAll('.ai-arts-filters button')];
const gallerySections = [...document.querySelectorAll('.ai-gallery-section')];
const loadBtn = document.querySelector('.ai-arts-load button');
const page = document.querySelector('.ai-arts-page');

window.addEventListener('scroll', () => {
  navWrap?.classList.toggle('scrolled', window.scrollY > 18);
}, { passive: true });

menuBtn?.addEventListener('click', () => menu?.classList.toggle('open'));

window.addEventListener('pointermove', event => {
  if (!glow) return;
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
}, { passive: true });

const applyFilter = filter => {
  gallerySections.forEach(section => {
    const category = section.dataset.category;
    const show = filter === 'all' || category === filter;
    section.classList.toggle('is-hidden', !show);
  });
};

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    applyFilter(button.dataset.filter);
  });
});

loadBtn?.addEventListener('click', () => {
  page?.classList.add('show-extras');
  loadBtn.textContent = 'All works loaded';
  loadBtn.disabled = true;
});

const snapTrackToItem = (track, selector) => {
  const items = [...track.querySelectorAll(selector)];
  if (!items.length) return;
  const center = track.scrollLeft + track.clientWidth / 2;
  let closest = items[0];
  let minDist = Infinity;
  items.forEach(item => {
    const itemCenter = item.offsetLeft + item.offsetWidth / 2;
    const dist = Math.abs(itemCenter - center);
    if (dist < minDist) {
      minDist = dist;
      closest = item;
    }
  });
  const offset = closest.offsetLeft - (track.clientWidth - closest.offsetWidth) / 2;
  track.scrollTo({ left: Math.max(0, offset), behavior: 'smooth' });
};

const isInteractiveTarget = target => Boolean(
  target.closest('a, button, input, textarea, select, video, [role="button"]')
);

const initDragScroll = (track, { onSnapEnd } = {}) => {
  if (!track) return;

  let dragging = false;
  let moved = false;
  let startX = 0;
  let startScroll = 0;

  const endDrag = event => {
    if (!dragging) return;
    dragging = false;
    track.classList.remove('is-dragging');

    if (event?.pointerId != null) {
      try {
        track.releasePointerCapture(event.pointerId);
      } catch {
        /* pointer already released */
      }
    }

    if (moved && onSnapEnd) onSnapEnd();
  };

  track.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    if (isInteractiveTarget(event.target)) return;
    dragging = true;
    moved = false;
    startX = event.clientX;
    startScroll = track.scrollLeft;
  });

  track.addEventListener('pointermove', event => {
    if (!dragging) return;
    const delta = event.clientX - startX;
    if (Math.abs(delta) <= 4) return;
    if (!moved) {
      moved = true;
      track.classList.add('is-dragging');
      try {
        track.setPointerCapture(event.pointerId);
      } catch {
        /* capture unavailable */
      }
    }
    event.preventDefault();
    track.scrollLeft = startScroll - delta;
  }, { passive: false });

  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);

  track.querySelectorAll('img').forEach(img => {
    img.setAttribute('draggable', 'false');
  });
};

document.querySelectorAll('.ai-carousel-set').forEach(track => {
  initDragScroll(track, {
    onSnapEnd: () => snapTrackToItem(track, '.ai-carousel-slide')
  });
});

document.querySelectorAll('.ai-gallery-track').forEach(track => {
  initDragScroll(track);
});

const aiVideoPlayers = [...document.querySelectorAll('.ai-video-player')];
aiVideoPlayers.forEach(video => {
  video.addEventListener('play', () => {
    aiVideoPlayers.forEach(other => {
      if (other !== video && !other.paused) other.pause();
    });
  });
});

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

setTimeout(() => {
  document.querySelector('.page-fade')?.classList.add('is-done');
}, 850);
