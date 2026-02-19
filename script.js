/**
 * Netflix-style Movie Landing Page
 * Fetches movie data from TMDB API (https://www.themoviedb.org/documentation/api)
 *
 * PASTE YOUR API KEY BELOW:
 * 1. Get a free API key at https://www.themoviedb.org/settings/api
 * 2. Replace 'YOUR_TMDB_API_KEY' with your actual key
 */
const API_KEY = '4137516601ac9db2e011f92093cc6c56';

// TMDB API configuration
const API_BASE = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';
const BACKDROP_SIZE = 'original';
const POSTER_SIZE = 'w500';

// DOM elements
const navbar = document.getElementById('navbar');
const heroBackdrop = document.querySelector('.hero-backdrop');
const heroTitle = document.querySelector('.hero-title');
const heroDescription = document.querySelector('.hero-description');

const sliderIds = {
  trending: 'trending-slider',
  topRated: 'top-rated-slider',
  popular: 'popular-slider',
  upcoming: 'upcoming-slider',
};

/**
 * Fetch data from TMDB API
 * @param {string} endpoint - e.g. '/trending/movie/week'
 * @returns {Promise<object>} - API response
 */
async function fetchFromTMDB(endpoint) {
  const url = `${API_BASE}${endpoint}${endpoint.includes('?') ? '&' : '?'}api_key=${API_KEY}`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`API error: ${response.status}. Check your API key.`);
  }
  return response.json();
}

/**
 * Get backdrop image URL for hero
 */
function getBackdropUrl(path) {
  if (!path) return null;
  return `${IMAGE_BASE}/${BACKDROP_SIZE}${path}`;
}

/**
 * Get poster image URL for movie cards
 */
function getPosterUrl(path) {
  if (!path) return null;
  return `${IMAGE_BASE}/${POSTER_SIZE}${path}`;
}

/**
 * Truncate text to a max length
 */
function truncate(text, maxLength) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
}

/**
 * Update the hero banner with a movie
 */
function setHeroMovie(movie) {
  const backdropUrl = getBackdropUrl(movie.backdrop_path);
  if (backdropUrl) {
    heroBackdrop.style.backgroundImage = `url(${backdropUrl})`;
  }
  heroTitle.textContent = movie.title || movie.name || 'Movie';
  heroDescription.textContent = truncate(movie.overview || '', 180);
}

/**
 * Create a single movie card element
 */
function createMovieCard(movie) {
  const card = document.createElement('div');
  card.className = 'movie-card';
  card.setAttribute('data-id', movie.id);

  const posterUrl = getPosterUrl(movie.poster_path);
  const img = document.createElement('img');
  img.className = 'movie-card-poster';
  img.alt = movie.title || movie.name || 'Movie poster';
  img.loading = 'lazy';

  if (posterUrl) {
    img.src = posterUrl;
  } else {
    img.classList.add('placeholder');
    img.alt = 'No poster';
    img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"%3E%3C/svg%3E';
  }

  // Optional: show title on hover (could be extended with a tooltip)
  card.appendChild(img);
  return card;
}

/**
 * Fill a slider with movie cards
 */
function fillSlider(sliderElement, movies) {
  sliderElement.innerHTML = '';
  if (!movies || movies.length === 0) {
    sliderElement.innerHTML = '<p style="color: var(--text-muted); padding: 1rem;">No movies to show.</p>';
    return;
  }
  movies.forEach((movie) => {
    sliderElement.appendChild(createMovieCard(movie));
  });
}

/**
 * Show loading placeholders in a slider
 */
function showSliderLoading(sliderElement, count = 6) {
  sliderElement.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    const img = document.createElement('div');
    img.className = 'movie-card-poster placeholder';
    card.appendChild(img);
    sliderElement.appendChild(card);
  }
  sliderElement.parentElement.classList.add('slider-loading');
}

/**
 * Load hero from trending movies (first result)
 */
async function loadHero() {
  try {
    const data = await fetchFromTMDB('/trending/movie/week?language=en-US');
    const movies = data.results || [];
    const first = movies[0];
    if (first) {
      setHeroMovie(first);
    } else {
      heroTitle.textContent = 'Welcome to Netflix';
      heroDescription.textContent = 'Discover movies and TV shows. Add your TMDB API key in script.js to load content.';
    }
  } catch (err) {
    console.error('Hero load failed:', err);
    heroTitle.textContent = 'Welcome';
    heroDescription.textContent = 'Add your TMDB API key in script.js (API_KEY at the top) to load movies.';
  }
}

/**
 * Load one category and fill its slider
 */
async function loadRow(category, endpoint, sliderId) {
  const slider = document.getElementById(sliderId);
  if (!slider) return;

  showSliderLoading(slider);

  try {
    const data = await fetchFromTMDB(endpoint);
    const movies = (data.results || []).slice(0, 12);
    slider.parentElement.classList.remove('slider-loading');
    fillSlider(slider, movies);
  } catch (err) {
    console.error(`${category} load failed:`, err);
    slider.parentElement.classList.remove('slider-loading');
    fillSlider(slider, []);
    slider.innerHTML = '<p style="color: var(--text-muted); padding: 1rem;">Failed to load. Check your API key.</p>';
  }
}

/**
 * Load all movie rows
 */
async function loadAllRows() {
  await Promise.all([
    loadRow('Trending', '/trending/movie/week?language=en-US&page=1', sliderIds.trending),
    loadRow('Top Rated', '/movie/top_rated?language=en-US&page=1', sliderIds.topRated),
    loadRow('Popular', '/movie/popular?language=en-US&page=1', sliderIds.popular),
    loadRow('Upcoming', '/movie/upcoming?language=en-US&page=1', sliderIds.upcoming),
  ]);
}

/**
 * Navbar: add dark background when user scrolls
 */
function initNavbarScroll() {
  function onScroll() {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run once on load
}

/**
 * Mobile hamburger menu toggle
 */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!hamburger || !mobileMenu) return;

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });
}

/**
 * Scroll arrows for movie rows: scroll left/right on click
 */
function initScrollArrows() {
  document.querySelectorAll('.row-wrapper').forEach((wrapper) => {
    const container = wrapper.querySelector('.row-container');
    const leftBtn = wrapper.querySelector('.scroll-left');
    const rightBtn = wrapper.querySelector('.scroll-right');
    if (!container || !leftBtn || !rightBtn) return;

    const scrollAmount = 320;
    leftBtn.addEventListener('click', () => {
      container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
    });
    rightBtn.addEventListener('click', () => {
      container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    });
  });
}

/**
 * Section fade-in on scroll (Intersection Observer)
 */
function initFadeInSections() {
  const sections = document.querySelectorAll('.fade-in-section');
  if (!sections.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  sections.forEach((section) => observer.observe(section));
}

/**
 * Start the app
 */
async function init() {
  initNavbarScroll();
  initMobileMenu();
  initScrollArrows();
  initFadeInSections();
  await loadHero();
  await loadAllRows();
}

init();
