const skillFilterButtons = [...document.querySelectorAll('[data-skill-filter]')];
const skillCards = [...document.querySelectorAll('.skill-card')];
const skillsEmpty = document.getElementById('skills-empty');

const applySkillFilter = filter => {
  let visible = 0;

  skillCards.forEach(card => {
    const categories = (card.dataset.category || '').split(/\s+/);
    const show = filter === 'all' || categories.includes(filter);
    card.classList.toggle('is-hidden', !show);
    if (show) visible += 1;
  });

  if (skillsEmpty) skillsEmpty.hidden = visible > 0;

  skillFilterButtons.forEach(btn => {
    const active = btn.dataset.skillFilter === filter;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
  });
};

skillFilterButtons.forEach(btn => {
  btn.addEventListener('click', () => applySkillFilter(btn.dataset.skillFilter));
});

applySkillFilter('all');
