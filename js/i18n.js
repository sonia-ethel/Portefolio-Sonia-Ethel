// === I18N ===
// Pour ajouter une langue plus tard (ex. le chinois) : créer locales/xx.json
// avec les mêmes clés, puis l'ajouter à SUPPORTED_LANGS et au sélecteur HTML.
const SUPPORTED_LANGS = ['fr', 'en'];
const DEFAULT_LANG = 'fr';

function detectLang() {
  const stored = localStorage.getItem('lang');
  if (stored && SUPPORTED_LANGS.includes(stored)) return stored;
  return DEFAULT_LANG;
}

function getTranslation(dict, key) {
  return key.split('.').reduce((obj, part) => (obj && obj[part] !== undefined ? obj[part] : undefined), dict);
}

function applyTranslations(dict) {
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const value = getTranslation(dict, el.getAttribute('data-i18n'));
    if (value !== undefined) el.textContent = value;
  });

  document.querySelectorAll('[data-i18n-html]').forEach((el) => {
    const value = getTranslation(dict, el.getAttribute('data-i18n-html'));
    if (value !== undefined) el.innerHTML = value;
  });

  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    el.getAttribute('data-i18n-attr').split(',').forEach((mapping) => {
      const [attr, key] = mapping.split(':').map((part) => part.trim());
      const value = getTranslation(dict, key);
      if (value !== undefined) el.setAttribute(attr, value);
    });
  });
}

function updateLangButtons(lang) {
  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}

// Sur un premier chargement, beaucoup de fichiers sont demandés en même temps
// (polices, scripts, JSON...) ; on réessaie en cas d'échec passager plutôt
// que de laisser la page sans traductions.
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

async function loadTranslations(lang) {
  const response = await fetchWithRetry(`locales/${lang}.json`);
  return response.json();
}

async function setLanguage(lang) {
  if (!SUPPORTED_LANGS.includes(lang)) lang = DEFAULT_LANG;

  let dict;
  try {
    dict = await loadTranslations(lang);
  } catch (error) {
    console.error('i18n: translation load failed', error);
    return;
  }

  document.documentElement.setAttribute('lang', lang);
  applyTranslations(dict);
  updateLangButtons(lang);
  localStorage.setItem('lang', lang);

  window.dispatchEvent(new CustomEvent('i18n:ready', { detail: { lang, dict } }));
}

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
});

setLanguage(detectLang());
