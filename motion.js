(() => {
  'use strict';
  const root = document.body;
  const main = document.querySelector('#main');
  const footer = document.querySelector('#footer');
  const dialog = document.querySelector('#panel');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let paused = false;
  try { paused = localStorage.getItem('fp-pause-motion') === 'true'; } catch {}
  let viewportObserver = null;
  let heroArt = null;
  let heroVisible = false;
  let frame = 0;
  let pointerFrame = 0;
  let pointerTarget = null;
  let pointerPosition = null;
  const count = document.querySelector('#cart-count');
  let previousCount = count.textContent;

  const trajectories = {
    hero: ['M-30 79 C180 75 220 18 420 36 S695 89 900 54 S1138 5 1470 42', 'M-20 89 C185 88 240 30 430 47 S700 102 910 64 S1145 15 1470 52'],
    categories: ['M-20 52 C180 51 238 10 442 28 S680 58 870 36 S1125 10 1460 19', 'M-20 58 C190 58 247 20 444 36 S680 63 870 45 S1130 20 1460 28'],
    about: ['M-40 108 C205 20 355 130 575 71 S900 11 1165 74 S1390 112 1480 39', 'M-40 122 C202 32 355 146 575 86 S900 25 1165 89 S1390 122 1480 54'],
    footer: ['M-20 33 C175 8 380 96 625 53 S1000 19 1220 65 S1400 59 1470 25', 'M-20 45 C180 20 380 110 625 65 S1000 31 1220 77 S1400 71 1470 38']
  };

  function createFlow(name, className) {
    const container = document.createElement('div');
    container.className = `electric-flow ${className}`;
    container.setAttribute('aria-hidden', 'true');
    const [base, echo] = trajectories[name];
    const height = name === 'about' ? 145 : name === 'categories' ? 72 : 110;
    container.innerHTML = `<svg viewBox="0 0 1440 ${height}" preserveAspectRatio="none" focusable="false"><path class="flow-echo" d="${echo}"/><path class="flow-base" d="${base}"/><path class="flow-sweep" d="${base}" pathLength="1200"/></svg>`;
    return container;
  }

  function addFlow(selector, name, className) {
    const section = document.querySelector(selector);
    if (section && !section.querySelector(`.${className}`)) section.append(createFlow(name, className));
  }

  function addMotionControl() {
    const bottom = footer.querySelector('.footer-bottom');
    if (!bottom || bottom.querySelector('.footer-motion')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'footer-motion';
    button.textContent = 'Pausar efeitos contínuos';
    button.setAttribute('aria-pressed', String(paused));
    button.addEventListener('click', () => {
      paused = !paused;
      try { localStorage.setItem('fp-pause-motion', String(paused)); } catch {}
      updateMotionPreference();
    });
    bottom.append(button);
  }

  function updateMotionPreference() {
    const inactive = paused || reduced.matches;
    root.classList.toggle('ambient-paused', inactive);
    const button = footer.querySelector('.footer-motion');
    if (button) {
      button.setAttribute('aria-pressed', String(inactive));
      button.disabled = reduced.matches;
      button.textContent = reduced.matches ? 'Movimento reduzido ativo' : 'Pausar efeitos contínuos';
    }
    if (inactive) clearPointer();
  }

  function stagger(elements, delay = 55) {
    elements.forEach((element, index) => {
      element.style.setProperty('--stagger', `${Math.min(index, 5)*delay}ms`);
    });
  }

  function renderFilters() {
    const toolbar = main.querySelector('.catalog-toolbar');
    if (!toolbar) return;
    const current = new URLSearchParams(location.hash.split('?')[1] || '');
    const labels = {
      categoria: value => categories.find(item => item.id === value)?.name || value,
      cor: value => value,
      q: value => `Busca: ${value}`,
      favoritos: () => 'Favoritos',
      ordem: value => value === 'nome' ? 'Nome A–Z' : 'Nome Z–A'
    };
    const group = document.createElement('div');
    group.className = 'active-filters';
    group.setAttribute('aria-label', 'Filtros ativos');
    for (const [key, format] of Object.entries(labels)) {
      if (!current.has(key)) continue;
      const remaining = new URLSearchParams(current);
      remaining.delete(key);
      const link = document.createElement('a');
      link.href = '#catalogo' + (remaining.size ? `?${remaining}` : '');
      const title = format(current.get(key));
      link.textContent = title;
      link.setAttribute('aria-label', `Remover filtro ${title}`);
      link.insertAdjacentHTML('beforeend', '<svg aria-hidden="true"><use href="#i-close"/></svg>');
      group.append(link);
    }
    if (group.children.length) toolbar.after(group);
  }

  function watchViewport() {
    if (viewportObserver) viewportObserver.disconnect();
    const entryElements = [...main.querySelectorAll('.section-head,.category-card,.product-card,.editorial,.about-inner')];
    const ambientElements = [...document.querySelectorAll('.hero-art,.hero,.categories,.marquee,.about-band,footer')];
    if (!('IntersectionObserver' in window)) {
      ambientElements.forEach(element => element.classList.add('motion-active'));
      heroVisible = !!heroArt;
      return;
    }
    viewportObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const element = entry.target;
        if (element.classList.contains('motion-ambient')) {
          element.classList.toggle('motion-active', entry.isIntersecting);
          if (element === heroArt) {
            heroVisible = entry.isIntersecting;
            if (!heroVisible) clearPointer();
          }
        } else if (entry.isIntersecting) {
          if (!reduced.matches) element.classList.add('motion-entered');
          viewportObserver.unobserve(element);
        }
      }
    }, { threshold: .04 });
    for (const element of ambientElements) {
      element.classList.add('motion-ambient');
      viewportObserver.observe(element);
    }
    entryElements.forEach(element => viewportObserver.observe(element));
  }

  function initRoute() {
    clearPointer();
    heroArt = main.querySelector('.hero-art');
    heroVisible = false;
    root.classList.toggle('home-route', !!heroArt);
    root.classList.add('motion-ready');
    addFlow('.hero', 'hero', 'hero-flow');
    addFlow('.categories', 'categories', 'section-flow');
    addFlow('.about-band', 'about', 'about-flow');
    addFlow('footer', 'footer', 'footer-flow');
    addMotionControl();
    renderFilters();
    stagger([...main.querySelectorAll('.category-card')]);
    stagger([...main.querySelectorAll('.product-card')], 48);
    stagger([...main.querySelectorAll('.editorial')], 95);
    watchViewport();
    updateMotionPreference();
    scheduleScroll();
  }

  function clearPointer() {
    if (pointerFrame) cancelAnimationFrame(pointerFrame);
    pointerFrame = 0;
    if (pointerTarget) {
      pointerTarget.style.removeProperty('--spot-x');
      pointerTarget.style.removeProperty('--spot-y');
      pointerTarget.style.removeProperty('--light-x');
      pointerTarget.style.removeProperty('--light-y');
      pointerTarget.style.removeProperty('--parallax-x');
      pointerTarget.style.removeProperty('--parallax-y');
    }
    pointerTarget = null;
    pointerPosition = null;
  }

  function updatePointer() {
    pointerFrame = 0;
    const element = pointerTarget;
    if (!element?.isConnected || !pointerPosition || reduced.matches || paused || document.hidden) return;
    const bounds = element.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (pointerPosition.x-bounds.left)/bounds.width));
    const y = Math.max(0, Math.min(1, (pointerPosition.y-bounds.top)/bounds.height));
    if (element === heroArt) {
      element.style.setProperty('--light-x', `${x*100}%`);
      element.style.setProperty('--light-y', `${y*100}%`);
      element.style.setProperty('--parallax-x', `${(x-.5)*5}px`);
      element.style.setProperty('--parallax-y', `${(y-.5)*4}px`);
    } else {
      element.style.setProperty('--spot-x', `${x*100}%`);
      element.style.setProperty('--spot-y', `${y*100}%`);
    }
  }

  function handlePointer(event) {
    if (!finePointer.matches || event.pointerType === 'touch' || reduced.matches || paused || document.hidden) return;
    const target = event.target.closest('.hero-art,.category-card,.product-card');
    if (target !== pointerTarget) {
      clearPointer();
      pointerTarget = target;
    }
    if (!target) return;
    pointerPosition = { x: event.clientX, y: event.clientY };
    if (!pointerFrame) pointerFrame = requestAnimationFrame(updatePointer);
  }

  function scheduleScroll() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const scroll = document.body.classList.contains('locked') ? panelScrollY : window.scrollY;
      root.classList.toggle('header-scrolled', scroll > 40);
      if (heroArt && heroVisible && !pointerTarget && !document.hidden && !paused && !reduced.matches) {
        const drift = Math.min(scroll * .012, 4);
        if (finePointer.matches) heroArt.style.setProperty('--parallax-y', `${drift}px`);
        heroArt.style.setProperty('--light-y', `${45 + Math.min(scroll*.028, 16)}%`);
      }
    });
  }

  function animatePanelResults() {
    const items = [...dialog.querySelectorAll('.search-result:not(.motion-result), .cart-item:not(.motion-result)')];
    if (!items.length) return;
    stagger(items, 30);
    items.forEach(item => item.classList.add('motion-result'));
  }

  const panelObserver = new MutationObserver(animatePanelResults);
  panelObserver.observe(dialog, { childList: true, subtree: true });
  const countObserver = new MutationObserver(() => {
    if (count.textContent === previousCount) return;
    previousCount = count.textContent;
    if (reduced.matches) return;
    const button = count.closest('.bag-button');
    button.classList.remove('count-feedback');
    requestAnimationFrame(() => button.classList.add('count-feedback'));
  });
  countObserver.observe(count, { childList: true, characterData: true, subtree: true });

  document.addEventListener('pointermove', handlePointer, { passive: true });
  document.addEventListener('pointerout', event => { if (!event.relatedTarget) clearPointer(); }, { passive: true });
  window.addEventListener('scroll', scheduleScroll, { passive: true });
  window.addEventListener('resize', scheduleScroll, { passive: true });
  document.addEventListener('visibilitychange', () => {
    root.classList.toggle('tab-hidden', document.hidden);
    if (document.hidden) clearPointer();
  });
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-action="quantity"]');
    if (!button || reduced.matches) return;
    const output = button.parentElement.querySelector('output');
    output.classList.remove('quantity-feedback');
    requestAnimationFrame(() => output.classList.add('quantity-feedback'));
  });
  reduced.addEventListener('change', updateMotionPreference);
  finePointer.addEventListener('change', clearPointer);
  document.addEventListener('fp:render', initRoute);
  document.addEventListener('fp:panel', animatePanelResults);
  initRoute();
})();
