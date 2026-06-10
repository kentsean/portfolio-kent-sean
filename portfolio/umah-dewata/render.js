const umahDewata = window.umahDewata;

const metaIcons = {
  calendar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M8 3v4M16 3v4M3 10h18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  location: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s7-5.2 7-11a7 7 0 10-14 0c0 5.8 7 11 7 11z" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="2.5" stroke="currentColor" stroke-width="1.8"/></svg>`,
  status: `<span class="status-dot" aria-hidden="true"></span>`,
};

const badgeLabels = { reels: 'Reels', story: 'Story', post: 'Post' };

const igIcon = `<svg class="ig-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" stroke="white" stroke-width="1.8"/><circle cx="12" cy="12" r="4" stroke="white" stroke-width="1.8"/><circle cx="17.5" cy="6.5" r="1.2" fill="white"/></svg>`;

function renderHero(slot) {
  const { hero } = umahDewata;
  slot.innerHTML = `
    <a class="back-link" href="../../index.html#portfolio"><span>←</span> Back to Portfolio</a>
    <div class="hero-grid">
      <div class="hero-copy">
        <p class="eyebrow">${hero.label}</p>
        <h1>${hero.title} <span>${hero.subtitle}</span></h1>
        <p class="hero-desc">${hero.description}</p>
        <span class="category-pill">${hero.pill}</span>
        <div class="project-meta">
          ${hero.meta
            .map(
              item => `
            <article class="meta-${item.type}">
              <span class="meta-icon">${metaIcons[item.type] || ''}</span>
              <span>${item.text}</span>
            </article>`
            )
            .join('')}
        </div>
      </div>
      <figure class="hero-media hero-media--square">
        <img src="${hero.image}" alt="${hero.imageAlt}">
        ${hero.caption || hero.captionSmall ? `<figcaption>${hero.caption} <small>${hero.captionSmall}</small></figcaption>` : ''}
      </figure>
    </div>`;
}

function renderOverview(slot) {
  const { overview } = umahDewata;
  slot.innerHTML = `
    <div class="section-copy">
      <p class="eyebrow">${overview.eyebrow}</p>
      <h2>${overview.heading} <span>${overview.headingAccent}</span> ${overview.headingEnd}</h2>
      <p>${overview.body}</p>
      <ul class="check-list">
        ${overview.bullets.map(item => `<li>${item}</li>`).join('')}
      </ul>
    </div>
    <article class="goal-card analytics-card">
      <p class="card-label">${overview.goal.label}</p>
      <p>${overview.goal.text}</p>
    </article>`;
}

function renderContentGallery(slot) {
  slot.innerHTML = umahDewata.contentGallery
    .map(
      item => `
    <article class="visual-card">
      <span class="content-badge">${badgeLabels[item.badge] || item.badge}</span>
      <img src="${item.src}" alt="${item.alt}" loading="lazy">
      <div>${item.title} <span>${item.subtitle}</span></div>
    </article>`
    )
    .join('');
}

function renderDesignGallery(slot) {
  slot.innerHTML = umahDewata.designGallery
    .map(
      item => `
    <article class="design-card">
      <img src="${item.src}" alt="${item.alt}" loading="lazy">
      <span>${item.label}</span>
    </article>`
    )
    .join('');
}

function renderDashboard(slot) {
  const { analytics } = umahDewata;
  slot.innerHTML = `
    <div class="ig-block">
      <b aria-hidden="true">${igIcon}</b>
      <span>Instagram Overview</span>
      <small>${analytics.dateRange}</small>
    </div>
    ${analytics.stats
      .map(
        stat => `
      <div class="stat">
        <strong data-count="${stat.count}"${stat.isPercent ? ' data-percent="true"' : ''}${stat.exact ? ' data-exact="true"' : ''}>0</strong>
        <span>${stat.label}</span>
        ${stat.delta ? `<small>${stat.delta}</small>` : ''}
      </div>`
      )
      .join('')}`;
}

function renderBrand(slot) {
  const { brand } = umahDewata;
  slot.innerHTML = `
    <div class="section-copy">
      <p class="eyebrow">${brand.eyebrow}</p>
      <h2>${brand.heading} <span>${brand.headingAccent}</span> ${brand.headingEnd}</h2>
    </div>
    <p>${brand.body}</p>`;
}

function renderCta(slot) {
  const { cta } = umahDewata;
  slot.innerHTML = `
    <div>
      <p class="eyebrow">${cta.eyebrow}</p>
      <h2>${cta.heading} <span>${cta.headingAccent}</span> ${cta.headingEnd}</h2>
    </div>
    <div class="cta-scribble" aria-hidden="true">
      <svg viewBox="0 0 120 72" fill="none"><path d="M8 58 C34 8 58 4 112 18" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M98 10 L112 20 L102 28" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </div>
    <a class="cta-btn" href="${cta.buttonHref}">${cta.buttonText} <span>→</span></a>`;
}

function initContent() {
  if (!umahDewata) {
    console.error('Umah Dewata: content.js must load before render.js');
    return;
  }
  const slots = {
    hero: document.querySelector('[data-slot="hero"]'),
    overview: document.querySelector('[data-slot="overview"]'),
    contentGallery: document.querySelector('[data-slot="content-gallery"]'),
    designGallery: document.querySelector('[data-slot="design-gallery"]'),
    dashboard: document.querySelector('[data-slot="dashboard"]'),
    brand: document.querySelector('[data-slot="brand"]'),
    cta: document.querySelector('[data-slot="cta"]'),
  };

  if (slots.hero) renderHero(slots.hero);
  if (slots.overview) renderOverview(slots.overview);
  if (slots.contentGallery) renderContentGallery(slots.contentGallery);
  if (slots.designGallery) renderDesignGallery(slots.designGallery);
  if (slots.dashboard) renderDashboard(slots.dashboard);
  if (slots.brand) renderBrand(slots.brand);
  if (slots.cta) renderCta(slots.cta);

  document.querySelector('.case-hero')?.classList.add('visible');
  requestAnimationFrame(() => {
    document.dispatchEvent(new CustomEvent('case-content-ready'));
  });
}

initContent();
