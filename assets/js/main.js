

(function() {
  "use strict";

  /**
   * Header toggle
   */
  const headerToggleBtn = document.querySelector('.header-toggle');

  function headerToggle() {
    document.querySelector('#header').classList.toggle('header-show');
    headerToggleBtn.classList.toggle('bi-list');
    headerToggleBtn.classList.toggle('bi-x');
  }
  headerToggleBtn.addEventListener('click', headerToggle);

  /**
   * Hide mobile nav on same-page/hash links
   */
  document.querySelectorAll('#navmenu a').forEach(navmenu => {
    navmenu.addEventListener('click', () => {
      if (document.querySelector('.header-show')) {
        headerToggle();
      }
    });

  });

  /**
   * Toggle mobile nav dropdowns
   */
  document.querySelectorAll('.navmenu .toggle-dropdown').forEach(navmenu => {
    navmenu.addEventListener('click', function(e) {
      e.preventDefault();
      this.parentNode.classList.toggle('active');
      this.parentNode.nextElementSibling.classList.toggle('dropdown-active');
      e.stopImmediatePropagation();
    });
  });

  /**
   * Preloader
   */
  const preloader = document.querySelector('#preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      preloader.remove();
    });
  }

  /**
   * Scroll top button
   */
  let scrollTop = document.querySelector('.scroll-top');

  function toggleScrollTop() {
    if (scrollTop) {
      window.scrollY > 100 ? scrollTop.classList.add('active') : scrollTop.classList.remove('active');
    }
  }
  scrollTop.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  window.addEventListener('load', toggleScrollTop);
  document.addEventListener('scroll', toggleScrollTop);

  /**
   * Animation on scroll function and init
   */
  function aosInit() {
    AOS.init({
      duration: 600,
      easing: 'ease-in-out',
      once: true,
      mirror: false
    });
  }
  window.addEventListener('load', aosInit);

  /**
   * Init typed.js
   */
  const selectTyped = document.querySelector('.typed');
  if (selectTyped) {
    let typed_strings = selectTyped.getAttribute('data-typed-items');
    typed_strings = typed_strings.split(',');
    new Typed('.typed', {
      strings: typed_strings,
      loop: true,
      typeSpeed: 100,
      backSpeed: 50,
      backDelay: 2000
    });
  }

  /**
   * Load public GitHub profile and repository statistics.
   */
  async function loadGitHubStats() {
    const statElements = document.querySelectorAll('[data-github-stat]');
    if (!statElements.length) return;

    const username = 'miguelestradam3';
    const cacheKey = `github-stats-v2-${username}`;
    const cacheDuration = 60 * 60 * 1000;

    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
      if (cached && Date.now() - cached.timestamp < cacheDuration) {
        updateGitHubStats(cached.stats);
        return;
      }
    } catch (error) {
      // Continue with a fresh request if local storage is unavailable.
    }

    try {
      const headers = { Accept: 'application/vnd.github+json' };
      const profileResponse = await fetch(`https://api.github.com/users/${username}`, { headers });
      if (!profileResponse.ok) throw new Error(`GitHub profile request failed (${profileResponse.status})`);
      const profile = await profileResponse.json();

      let repositories = [];
      let page = 1;
      while (true) {
        const repositoriesResponse = await fetch(
          `https://api.github.com/users/${username}/repos?per_page=100&page=${page}&type=owner`,
          { headers }
        );
        if (!repositoriesResponse.ok) throw new Error(`GitHub repositories request failed (${repositoriesResponse.status})`);
        const pageOfRepositories = await repositoriesResponse.json();
        repositories = repositories.concat(pageOfRepositories);
        if (pageOfRepositories.length < 100) break;
        page += 1;
      }

      const stats = {
        repos: profile.public_repos,
        followers: profile.followers,
        stars: repositories.reduce((total, repository) => {
          return total + (repository.fork ? 0 : repository.stargazers_count);
        }, 0),
        languages: 0,
        language: '—'
      };

      const languageCounts = repositories.reduce((counts, repository) => {
        if (!repository.fork && repository.language) {
          counts[repository.language] = (counts[repository.language] || 0) + 1;
        }
        return counts;
      }, {});
      const languages = Object.entries(languageCounts).sort((a, b) => b[1] - a[1]);
      stats.languages = languages.length;
      if (languages.length) stats.language = languages[0][0];

      updateGitHubStats(stats);
      try {
        localStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), stats }));
      } catch (error) {
        // The live values are already displayed; caching is optional.
      }
    } catch (error) {
      statElements.forEach(element => {
        element.textContent = '—';
        element.setAttribute('aria-label', 'GitHub statistic unavailable');
      });
      console.error('Unable to load GitHub statistics:', error);
    }
  }

  function updateGitHubStats(stats) {
    document.querySelectorAll('[data-github-stat]').forEach(element => {
      const value = stats[element.dataset.githubStat];
      if (Number.isFinite(value)) element.textContent = value.toLocaleString();
      else if (typeof value === 'string') element.textContent = value;
    });
  }

  loadGitHubStats();

  /**
   * Animate the skills items on reveal
   */
  let skillsAnimation = document.querySelectorAll('.skills-animation');
  skillsAnimation.forEach((item) => {
    new Waypoint({
      element: item,
      offset: '80%',
      handler: function(direction) {
        let progress = item.querySelectorAll('.progress .progress-bar');
        progress.forEach(el => {
          el.style.width = el.getAttribute('aria-valuenow') + '%';
        });
      }
    });
  });

  /**
   * Initiate glightbox
   */
  if (typeof GLightbox === 'function') {
    GLightbox({
      selector: '.glightbox'
    });
  }

  /**
   * Init isotope layout and filters
   */
  document.querySelectorAll('.isotope-layout').forEach(function(isotopeItem) {
    let layout = isotopeItem.getAttribute('data-layout') ?? 'masonry';
    let filter = isotopeItem.getAttribute('data-default-filter') ?? '*';
    let sort = isotopeItem.getAttribute('data-sort') ?? 'original-order';

    let initIsotope;
    imagesLoaded(isotopeItem.querySelector('.isotope-container'), function() {
      initIsotope = new Isotope(isotopeItem.querySelector('.isotope-container'), {
        itemSelector: '.isotope-item',
        layoutMode: layout,
        filter: filter,
        sortBy: sort
      });
    });

    isotopeItem.querySelectorAll('.isotope-filters li').forEach(function(filters) {
      filters.addEventListener('click', function() {
        isotopeItem.querySelector('.isotope-filters .filter-active').classList.remove('filter-active');
        this.classList.add('filter-active');
        initIsotope.arrange({
          filter: this.getAttribute('data-filter')
        });
        if (typeof aosInit === 'function') {
          aosInit();
        }
      }, false);
    });

  });

  /**
   * Init swiper sliders
   */
  function initSwiper() {
    document.querySelectorAll(".init-swiper").forEach(function(swiperElement) {
      let config = JSON.parse(
        swiperElement.querySelector(".swiper-config").innerHTML.trim()
      );

      if (swiperElement.classList.contains("swiper-tab")) {
        initSwiperWithCustomPagination(swiperElement, config);
      } else {
        new Swiper(swiperElement, config);
      }
    });
  }

  window.addEventListener("load", initSwiper);

  /**
   * Correct scrolling position upon page load for URLs containing hash links.
   */
  window.addEventListener('load', function(e) {
    if (window.location.hash) {
      if (document.querySelector(window.location.hash)) {
        setTimeout(() => {
          let section = document.querySelector(window.location.hash);
          let scrollMarginTop = getComputedStyle(section).scrollMarginTop;
          window.scrollTo({
            top: section.offsetTop - parseInt(scrollMarginTop),
            behavior: 'smooth'
          });
        }, 100);
      }
    }
  });

  /**
   * Navmenu Scrollspy
   */
  const navmenulinks = [...document.querySelectorAll('#navmenu a[href^="#"]')];
  let scrollspyFrame = null;

  function navmenuScrollspy() {
    scrollspyFrame = null;
    const sections = navmenulinks.map(link => ({
      link,
      section: document.getElementById(decodeURIComponent(link.hash.slice(1)))
    })).filter(item => item.section);

    if (!sections.length) return;

    // Use a viewport position so scrollspy remains correct with responsive layouts
    // and sections whose heights change after images or animations load.
    const activationLine = Math.min(200, window.innerHeight * 0.35);
    let current = sections[0];

    for (const item of sections) {
      if (item.section.getBoundingClientRect().top <= activationLine) {
        current = item;
      } else {
        break;
      }
    }

    navmenulinks.forEach(link => {
      link.classList.toggle('active', link === current.link);
    });
  }

  function scheduleNavmenuScrollspy() {
    if (scrollspyFrame !== null) return;
    scrollspyFrame = window.requestAnimationFrame(navmenuScrollspy);
  }

  window.addEventListener('load', scheduleNavmenuScrollspy);
  window.addEventListener('scroll', scheduleNavmenuScrollspy, { passive: true });
  window.addEventListener('resize', scheduleNavmenuScrollspy);
  window.addEventListener('hashchange', scheduleNavmenuScrollspy);

})();
