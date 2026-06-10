(() => {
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

  const initReelsCarousel = carousel => {
    const reelsTrack = carousel.querySelector('.ai-reels-track');
    const reelsPrev = carousel.querySelector('.ai-reels-arrow--prev');
    const reelsNext = carousel.querySelector('.ai-reels-arrow--next');
    const reelsCards = reelsTrack ? [...reelsTrack.querySelectorAll('.ai-reel-card')] : [];
    const sectionRoot = carousel.parentElement;
    const reelsDotsWrap = sectionRoot?.querySelector('.ai-reels-dots');
    const reelsProgressFill = sectionRoot?.querySelector('.ai-reels-progress__fill');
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
    reelsTrack?.addEventListener('wheel', event => {
      if (!reelsTrack || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      reelsTrack.scrollLeft += event.deltaY;
    }, { passive: false });

    initDragScroll(reelsTrack, {
      onSnapEnd: () => {
        syncReelsIndex();
        scrollToReel(reelsIndex);
      }
    });

    buildReelsDots();
    updateReelsUi();
  };

  const boot = () => {
    document.querySelectorAll('.ai-reels-carousel').forEach(initReelsCarousel);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
