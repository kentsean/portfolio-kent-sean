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

const reelsTrack = document.querySelector('.ai-reels-track');
const reelsPrev = document.querySelector('.ai-reels-arrow--prev');
const reelsNext = document.querySelector('.ai-reels-arrow--next');
const reelsCards = reelsTrack ? [...reelsTrack.querySelectorAll('.ai-reel-card')] : [];
const reelsDotsWrap = document.querySelector('.ai-reels-dots');
const reelsProgressFill = document.querySelector('.ai-reels-progress__fill');
let reelsIndex = 0;

const buildReelsDots = () => {
  if (!reelsDotsWrap) return;
  reelsDotsWrap.innerHTML = '';
  if (reelsCards.length < 2) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'is-active';
    dot.setAttribute('aria-label', 'Reel 1');
    dot.setAttribute('aria-selected', 'true');
    reelsDotsWrap.appendChild(dot);
    return;
  }
  reelsCards.forEach((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Reel ${index + 1}`);
    if (index === reelsIndex) {
      dot.classList.add('is-active');
      dot.setAttribute('aria-selected', 'true');
    }
    dot.addEventListener('click', () => scrollToReel(index));
    reelsDotsWrap.appendChild(dot);
  });
};

const updateReelsUi = () => {
  const count = reelsCards.length || 1;
  const progress = count > 1 ? (reelsIndex + 1) / count : 1;
  if (reelsProgressFill) {
    reelsProgressFill.style.transform = `scaleX(${progress})`;
  }
  reelsDotsWrap?.querySelectorAll('button').forEach((dot, index) => {
    const active = index === reelsIndex;
    dot.classList.toggle('is-active', active);
    dot.setAttribute('aria-selected', active ? 'true' : 'false');
  });
  if (reelsPrev) reelsPrev.disabled = reelsIndex <= 0;
  if (reelsNext) reelsNext.disabled = reelsIndex >= count - 1;
};

const scrollToReel = index => {
  if (!reelsTrack || !reelsCards[index]) return;
  reelsIndex = index;
  const card = reelsCards[index];
  const offset = card.offsetLeft - (reelsTrack.clientWidth - card.offsetWidth) / 2;
  reelsTrack.scrollTo({ left: Math.max(0, offset), behavior: 'smooth' });
  updateReelsUi();
};

const syncReelsIndex = () => {
  if (!reelsTrack || !reelsCards.length) return;
  const center = reelsTrack.scrollLeft + reelsTrack.clientWidth / 2;
  let closest = 0;
  let minDist = Infinity;
  reelsCards.forEach((card, index) => {
    const cardCenter = card.offsetLeft + card.offsetWidth / 2;
    const dist = Math.abs(cardCenter - center);
    if (dist < minDist) {
      minDist = dist;
      closest = index;
    }
  });
  if (closest !== reelsIndex) {
    reelsIndex = closest;
    updateReelsUi();
  }
};

reelsPrev?.addEventListener('click', () => scrollToReel(Math.max(0, reelsIndex - 1)));
reelsNext?.addEventListener('click', () => scrollToReel(Math.min(reelsCards.length - 1, reelsIndex + 1)));
reelsTrack?.addEventListener('scroll', () => window.requestAnimationFrame(syncReelsIndex), { passive: true });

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
    dragging = true;
    moved = false;
    startX = event.clientX;
    startScroll = track.scrollLeft;
    track.classList.add('is-dragging');
    track.setPointerCapture(event.pointerId);
  });

  track.addEventListener('pointermove', event => {
    if (!dragging) return;
    const delta = event.clientX - startX;
    if (Math.abs(delta) > 4) moved = true;
    if (!moved) return;
    event.preventDefault();
    track.scrollLeft = startScroll - delta;
  }, { passive: false });

  track.addEventListener('pointerup', endDrag);
  track.addEventListener('pointercancel', endDrag);

  track.querySelectorAll('img').forEach(img => {
    img.setAttribute('draggable', 'false');
  });
};

initDragScroll(reelsTrack, {
  onSnapEnd: () => {
    syncReelsIndex();
    scrollToReel(reelsIndex);
  }
});

document.querySelectorAll('.ai-carousel-set').forEach(track => {
  initDragScroll(track, {
    onSnapEnd: () => snapTrackToItem(track, '.ai-carousel-slide')
  });
});

document.querySelectorAll('.ai-gallery-track').forEach(track => {
  initDragScroll(track);
});

buildReelsDots();
updateReelsUi();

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
