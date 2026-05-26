const loadMoreBtn = document.getElementById('load-more');
const backTop = document.querySelector('.top-btn');

loadMoreBtn?.addEventListener('click', () => {
  loadMoreBtn.textContent = 'All designs loaded';
  loadMoreBtn.disabled = true;
  loadMoreBtn.style.opacity = '.55';
});

backTop?.addEventListener('click', event => {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
