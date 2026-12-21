// === PAGE PROJET (project.html?slug=...) ===
// Combine data/projects.json (chiffres, images, liens) et les traductions
// (locales/<lang>.json, via i18n.js) pour afficher le détail d'un projet.

const PROJECT_SLUG = new URLSearchParams(window.location.search).get('slug');

let projectsData = null;
let lastDict = null;
let lastLang = null;

// Même logique de réessai que loadTranslations dans i18n.js : cette page
// charge plusieurs fichiers en parallèle (polices, scripts, JSON, figures),
// donc un échec passager au premier chargement ne doit pas laisser la page vide.
async function fetchWithRetry(url, retries = 2, delayMs = 300) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
      return response;
    } catch (error) {
      if (attempt >= retries) throw error;
      await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
    }
  }
}

async function loadProjectsData() {
  const response = await fetchWithRetry('data/projects.json');
  return response.json();
}

function showLoadError() {
  const content = document.getElementById('projectContent');
  const notFound = document.getElementById('projectNotFound');
  if (content) content.hidden = true;
  if (notFound) notFound.hidden = false;
  hideProjectNav();
}

// Permet de passer au projet précédent/suivant sans repasser par le portfolio.
function hideProjectNav() {
  const prevBtn = document.getElementById('projectPrevBtn');
  const nextBtn = document.getElementById('projectNextBtn');
  if (prevBtn) prevBtn.hidden = true;
  if (nextBtn) nextBtn.hidden = true;
}

function updateProjectNav(dict, data, currentIndex) {
  const prevBtn = document.getElementById('projectPrevBtn');
  const nextBtn = document.getElementById('projectNextBtn');
  if (!prevBtn || !nextBtn) return;

  const prevProj = currentIndex > 0 ? data.projects[currentIndex - 1] : null;
  const nextProj = currentIndex < data.projects.length - 1 ? data.projects[currentIndex + 1] : null;

  if (prevProj) {
    prevBtn.href = `project.html?slug=${prevProj.slug}`;
    prevBtn.title = getTranslation(dict, `portfolio.projects.${prevProj.slug}.title`) || '';
    prevBtn.hidden = false;
  } else {
    prevBtn.hidden = true;
  }

  if (nextProj) {
    nextBtn.href = `project.html?slug=${nextProj.slug}`;
    nextBtn.title = getTranslation(dict, `portfolio.projects.${nextProj.slug}.title`) || '';
    nextBtn.hidden = false;
  } else {
    nextBtn.hidden = true;
  }
}

function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
}

// === LIGHTBOX (ouverture en grand des figures, utile sur mobile) ===
function openLightbox(src, alt) {
  const overlay = document.getElementById('lightboxOverlay');
  const img = document.getElementById('lightboxImg');
  if (!overlay || !img) return;
  img.src = src;
  img.alt = alt;
  overlay.hidden = false;
}

function closeLightbox() {
  const overlay = document.getElementById('lightboxOverlay');
  const img = document.getElementById('lightboxImg');
  if (!overlay) return;
  overlay.hidden = true;
  if (img) img.src = '';
}

document.getElementById('lightboxOverlay')?.addEventListener('click', closeLightbox);
document.getElementById('lightboxClose')?.addEventListener('click', (event) => {
  event.stopPropagation();
  closeLightbox();
});
document.getElementById('lightboxImg')?.addEventListener('click', (event) => event.stopPropagation());
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const overlay = document.getElementById('lightboxOverlay');
  if (overlay && !overlay.hidden) closeLightbox();
});

function renderProject(dict, lang, data) {
  const content = document.getElementById('projectContent');
  const notFound = document.getElementById('projectNotFound');

  const i18nProj = getTranslation(dict, `portfolio.projects.${PROJECT_SLUG}`);
  const projectIndex = data.projects.findIndex((p) => p.slug === PROJECT_SLUG);
  const dataProj = projectIndex === -1 ? undefined : data.projects[projectIndex];

  if (!PROJECT_SLUG || !i18nProj || !dataProj || !i18nProj.detail) {
    content.hidden = true;
    notFound.hidden = false;
    hideProjectNav();
    return;
  }

  notFound.hidden = true;
  content.hidden = false;
  content.style.setProperty('--project-color', dataProj.color);
  updateProjectNav(dict, data, projectIndex);

  document.title = `${i18nProj.title} | Portfolio Sonia-Ethel`;

  document.getElementById('projectBadge').textContent = `${dataProj.icon} ${i18nProj.badge}`;
  document.getElementById('projectTitle').textContent = i18nProj.title;
  document.getElementById('projectDescription').textContent = i18nProj.description;
  document.getElementById('projectProblem').textContent = i18nProj.detail.problem;

  const stepsEl = document.getElementById('projectSteps');
  clear(stepsEl);
  (i18nProj.detail.steps || []).forEach((step) => {
    const li = document.createElement('li');
    li.textContent = step;
    stepsEl.appendChild(li);
  });

  const statsSection = document.getElementById('projectStatsSection');
  const statsEl = document.getElementById('projectStats');
  clear(statsEl);
  if (dataProj.stats && dataProj.stats.length > 0) {
    statsSection.hidden = false;
    dataProj.stats.forEach((stat) => {
      const tile = document.createElement('div');
      tile.className = 'stat-tile';
      const value = document.createElement('span');
      value.className = 'stat-value';
      value.textContent = lang === 'en' ? stat.valueEn : stat.valueFr;
      const label = document.createElement('span');
      label.className = 'stat-label';
      label.textContent = getTranslation(dict, stat.labelKey) || '';
      tile.appendChild(value);
      tile.appendChild(label);
      statsEl.appendChild(tile);
    });
  } else {
    statsSection.hidden = true;
  }

  const figuresSection = document.getElementById('projectFiguresSection');
  const figuresEl = document.getElementById('projectFigures');
  clear(figuresEl);
  if (dataProj.figures && dataProj.figures.length > 0) {
    figuresSection.hidden = false;
    dataProj.figures.forEach((fig) => {
      const figure = document.createElement('figure');
      figure.className = 'project-figure';
      const img = document.createElement('img');
      const src = lang === 'en' ? fig.srcEn : fig.srcFr;
      img.src = src;
      img.loading = 'lazy';
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      const caption = document.createElement('figcaption');
      caption.textContent = getTranslation(dict, fig.captionKey) || '';
      img.alt = caption.textContent;
      img.addEventListener('click', () => openLightbox(src, img.alt));
      img.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        openLightbox(src, img.alt);
      });
      figure.appendChild(img);
      figure.appendChild(caption);
      figuresEl.appendChild(figure);
    });
  } else {
    figuresSection.hidden = true;
  }

  const limitsEl = document.getElementById('projectLimits');
  clear(limitsEl);
  (i18nProj.detail.limits || []).forEach((limit) => {
    const li = document.createElement('li');
    li.textContent = limit;
    limitsEl.appendChild(li);
  });

  const edgeSection = document.getElementById('projectEdgeSection');
  const edgeEl = document.getElementById('projectEdge');
  if (i18nProj.edge) {
    edgeSection.hidden = false;
    edgeEl.textContent = i18nProj.edge;
  } else {
    edgeSection.hidden = true;
  }

  const techEl = document.getElementById('projectTech');
  clear(techEl);
  (dataProj.tech || []).forEach((tech) => {
    const tag = document.createElement('span');
    tag.className = 'tech-tag';
    tag.textContent = tech;
    techEl.appendChild(tag);
  });

  const githubEl = document.getElementById('projectGithub');
  clear(githubEl);
  if (dataProj.github) {
    const link = document.createElement('a');
    link.href = dataProj.github;
    link.target = '_blank';
    link.className = 'btn';
    link.textContent = getTranslation(dict, 'project.githubCta') || '';
    githubEl.appendChild(link);
  } else {
    const note = document.createElement('p');
    note.className = 'project-no-github';
    note.textContent = getTranslation(dict, 'project.noGithub') || '';
    githubEl.appendChild(note);
  }
}

function tryRender() {
  if (lastDict && lastLang && projectsData) {
    renderProject(lastDict, lastLang, projectsData);
  }
}

document.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  const btn = document.getElementById(event.key === 'ArrowLeft' ? 'projectPrevBtn' : 'projectNextBtn');
  if (btn && !btn.hidden) window.location.href = btn.href;
});

window.addEventListener('i18n:ready', (event) => {
  lastDict = event.detail.dict;
  lastLang = event.detail.lang;
  tryRender();
});

loadProjectsData()
  .then((data) => {
    projectsData = data;
    tryRender();
  })
  .catch((error) => {
    console.error('project.js: failed to load data/projects.json', error);
    showLoadError();
  });
