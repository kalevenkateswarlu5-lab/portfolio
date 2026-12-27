// Portfolio interactions: scroll reveals, animated role text, counters and project filters.
(() => {
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scroll progress + compact navigation.
  const progress = $('#scrollProgress');
  const nav = $('#topNav');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
    nav.classList.toggle('scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Reveal elements as they enter the viewport.
  const revealItems = $$('.reveal');
  revealItems.forEach(el => {
    if (el.dataset.delay) el.style.setProperty('--delay', `${el.dataset.delay}ms`);
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(el => revealObserver.observe(el));
  } else {
    revealItems.forEach(el => el.classList.add('visible'));
  }

  // Rotating role line.
  const typed = $('#typedRole');
  const roles = ['web experiences', 'Python projects', 'creative interfaces', 'better solutions'];
  if (typed && !reduceMotion) {
    let roleIndex = 0, charIndex = roles[0].length, deleting = true;
    const typeLoop = () => {
      const current = roles[roleIndex];
      if (deleting) {
        charIndex--;
        typed.textContent = current.slice(0, Math.max(0, charIndex));
        if (charIndex <= 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; }
      } else {
        const next = roles[roleIndex];
        charIndex++;
        typed.textContent = next.slice(0, charIndex);
        if (charIndex >= next.length) { deleting = true; setTimeout(typeLoop, 1350); return; }
      }
      setTimeout(typeLoop, deleting ? 42 : 78);
    };
    setTimeout(typeLoop, 1300);
  }

  // Count-up statistics when visible.
  const counters = $$('[data-count]');
  const countUp = el => {
    const target = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const start = performance.now();
    const duration = 1300;
    const tick = now => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = (target * eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reduceMotion) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          countUp(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .7 });
    counters.forEach(el => counterObserver.observe(el));
  } else {
    counters.forEach(el => el.textContent = Number(el.dataset.count).toFixed(Number(el.dataset.decimals || 0)));
  }

  // Project category tabs.
  const filterButtons = $$('.filter-btn');
  const projectCols = $$('.project-col');
  filterButtons.forEach(button => {
    button.addEventListener('click', () => {
      filterButtons.forEach(item => item.classList.toggle('active', item === button));
      const filter = button.dataset.filter;
      projectCols.forEach(col => {
        const show = filter === 'all' || col.dataset.category === filter;
        col.classList.toggle('is-hidden', !show);
      });
    });
  });

  // Subtle pointer glow on devices with a fine pointer.
  const glow = $('#cursorGlow');
  if (glow && window.matchMedia('(pointer:fine)').matches && !reduceMotion) {
    window.addEventListener('pointermove', event => {
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
    }, { passive: true });
  }

  // Close mobile menu after selecting a section.
  $$('.navbar-nav .nav-link, .navbar-nav .nav-cta').forEach(link => {
    link.addEventListener('click', () => {
      const menu = $('#navMenu');
      if (menu && menu.classList.contains('show') && window.bootstrap) {
        bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
  });
})();