
// === PROGRESS BARS ===
const fills = document.querySelectorAll('.progress-fill');

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const fill = entry.target;
      fill.style.width = fill.dataset.width + '%';
    }
  });
}, { threshold: 0.3 });

fills.forEach(fill => observer.observe(fill));

// === DARK MODE ===
const themeBtn = document.getElementById('theme-toggle');

if (themeBtn) {
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark');
    themeBtn.textContent = '☀️';
  }

  themeBtn.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    themeBtn.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });
}

// === CITATIONS (chargées depuis locales/<lang>.json via i18n.js) ===
let citations = [];
let lastIndex = -1;

function fetchQuote() {
  const quoteText = document.getElementById('quoteText');
  const quoteAuthor = document.getElementById('quoteAuthor');

  if (!quoteText || citations.length === 0) return;

  let randomIndex;
  do {
    randomIndex = Math.floor(Math.random() * citations.length);
  } while (randomIndex === lastIndex && citations.length > 1);
  lastIndex = randomIndex;

  const citation = citations[randomIndex];

  quoteText.style.opacity = '0';
  setTimeout(() => {
    quoteText.textContent = citation.text;
    quoteAuthor.textContent = '— ' + citation.author;
    quoteText.style.opacity = '1';
  }, 400);
}

const refreshBtn = document.getElementById('quoteRefresh');
if (refreshBtn) {
  refreshBtn.addEventListener('click', fetchQuote);
}

// === ANIMATIONS AU SCROLL ===
const revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');

const scrollObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.15 });

revealElements.forEach(el => scrollObserver.observe(el));

// === CAROUSEL ===
const track = document.querySelector('.carousel-track');
const slides = document.querySelectorAll('.carousel-slide');
const dotsContainer = document.getElementById('dots');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');

if (track && slides.length > 0) {
  let current = 0;

  slides.forEach((_, i) => {
    const dot = document.createElement('div');
    dot.classList.add('dot');
    if (i === 0) dot.classList.add('active');
    dot.addEventListener('click', () => goTo(i));
    dotsContainer.appendChild(dot);
  });

  function goTo(index) {
    current = index;
    track.style.transform = `translateX(-${current * 100}%)`;
    document.querySelectorAll('.dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  prevBtn.addEventListener('click', () => {
    goTo(current === 0 ? slides.length - 1 : current - 1);
  });

  nextBtn.addEventListener('click', () => {
    goTo(current === slides.length - 1 ? 0 : current + 1);
  });
}

// === MENU BURGER ===
const burgerBtn = document.getElementById('burgerBtn');
const mobileMenu = document.getElementById('mobileMenu');

if (burgerBtn) {
  burgerBtn.addEventListener('click', () => {
    burgerBtn.classList.toggle('open');
    mobileMenu.classList.toggle('open');
  });

  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      burgerBtn.classList.remove('open');
      mobileMenu.classList.remove('open');
    });
  });
}

// === MORPHING TEXTE (mots chargés depuis locales/<lang>.json via i18n.js) ===
const morphText = document.getElementById('morphText');
let morphTimer = null;

function startMorphing(words) {
  if (!morphText || !words || words.length === 0) return;
  if (morphTimer) clearTimeout(morphTimer);

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function type() {
    const currentWord = words[wordIndex];

    if (isDeleting) {
      charIndex--;
    } else {
      charIndex++;
    }

    const partial = currentWord.substring(0, charIndex);

    if (currentWord === words[0]) {
      morphText.innerHTML = partial.replace('-', '<em>-</em>');
    } else {
      morphText.textContent = partial;
    }

    let delay = isDeleting ? 60 : 100;

    if (!isDeleting && charIndex === currentWord.length) {
      delay = wordIndex === words.length - 1 ? 99999 : 1500;
      isDeleting = true;
    }

    if (isDeleting && charIndex === 0) {
      isDeleting = false;
      wordIndex++;
      delay = 300;
    }

    morphTimer = setTimeout(type, delay);
  }

  morphTimer = setTimeout(type, 1000);
}

// === BRANCHEMENT SUR LES TRADUCTIONS ===
// Se relance à chaque chargement de langue (initial + changement FR/EN)
window.addEventListener('i18n:ready', (event) => {
  const dict = event.detail.dict;
  citations = (dict.home && dict.home.quotes) || [];
  lastIndex = -1;
  fetchQuote();
  startMorphing((dict.home && dict.home.morph) || []);
});

// === COMPTEURS ANIMÉS ===
const counters = document.querySelectorAll('.counter-number');

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const counter = entry.target;
      const target = parseInt(counter.dataset.target);
      const duration = 2000;
      const step = target / (duration / 16);
      let current = 0;

      const timer = setInterval(() => {
        current += step;
        if (current >= target) {
          counter.textContent = target + '+';
          clearInterval(timer);
        } else {
          counter.textContent = Math.floor(current);
        }
      }, 16);

      counterObserver.unobserve(counter);
    }
  });
}, { threshold: 0.5 });

counters.forEach(counter => counterObserver.observe(counter));

// === CURSEUR PERSONNALISÉ ===
const cursorDot = document.getElementById('cursorDot');
const cursorOutline = document.getElementById('cursorOutline');

if (cursorDot && cursorOutline) {
  window.addEventListener('mousemove', (e) => {
    cursorDot.style.left = e.clientX + 'px';
    cursorDot.style.top = e.clientY + 'px';

    // Légère latence sur le cercle pour effet traînée
    setTimeout(() => {
      cursorOutline.style.left = e.clientX + 'px';
      cursorOutline.style.top = e.clientY + 'px';
    }, 80);
  });

  // Agrandir sur les éléments cliquables
  const clickables = document.querySelectorAll('a, button');
  clickables.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursorOutline.classList.add('cursor-grow');
    });
    el.addEventListener('mouseleave', () => {
      cursorOutline.classList.remove('cursor-grow');
    });
  });

  // Cacher le curseur quand il quitte la fenêtre
  document.addEventListener('mouseleave', () => {
    cursorDot.style.opacity = '0';
    cursorOutline.style.opacity = '0';
  });

  document.addEventListener('mouseenter', () => {
    cursorDot.style.opacity = '1';
    cursorOutline.style.opacity = '0.6';
  });
}
// === SCROLL TO TOP ===
const scrollTopBtn = document.getElementById('scrollTop');

if (scrollTopBtn) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

