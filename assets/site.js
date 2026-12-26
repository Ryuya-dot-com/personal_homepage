const root = document.documentElement;
try {
  if (localStorage.getItem('site-lang') === 'en') root.lang = 'en';
} catch { /* Storage is optional. */ }

document.addEventListener('DOMContentLoaded', () => {
  const language = document.querySelector('#lang-toggle');
  const menu = document.querySelector('#menu-toggle');
  const nav = document.querySelector('#primary-nav');
  const header = document.querySelector('.site-header');

  function setLanguage() {
    nav.setAttribute('aria-label', root.lang === 'ja' ? 'メインメニュー' : 'Main menu');
    if (!document.body.classList.contains('page-index')) {
      const heading = document.querySelector('h1 [data-i18n="' + root.lang + '"]');
      document.title = heading.textContent + ' | Ryuya Komuro / 小室竜也';
    }
  }
  setLanguage();
  language.hidden = false;
  language.addEventListener('click', () => {
    root.lang = root.lang === 'ja' ? 'en' : 'ja';
    setLanguage();
    try { localStorage.setItem('site-lang', root.lang); } catch { /* Keep this page usable. */ }
  });

  // Follow the CSS breakpoint so the tab order matches the visible controls.
  menu.hidden = false;
  let compact;
  function arrangeHeader() {
    const collapsed = menu.offsetWidth > 0;
    if (compact !== collapsed) {
      compact = collapsed;
      if (compact) {
        menu.before(language);
      } else {
        nav.after(language);
        menu.setAttribute('aria-expanded', 'false');
      }
    }
    root.style.setProperty('--header-height', (compact ? 0 : header.offsetHeight) + 'px');
  }
  arrangeHeader();
  new ResizeObserver(() => requestAnimationFrame(arrangeHeader)).observe(header);
  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      menu.setAttribute('aria-expanded', 'false');
      menu.focus();
    }
  });

  const categories = document.querySelector('.project-toc');
  if (categories) {
    function revealCategory() {
      const heading = document.querySelector('#projects :is(h2, summary):target');
      if (!heading) return;
      const group = heading.closest('details');
      if (group) group.open = true;
      heading.scrollIntoView();
    }
    // Selecting the same link after closing the section doesn't fire hashchange.
    categories.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.target.closest('a')?.hash === location.hash) revealCategory();
    });
    window.addEventListener('hashchange', revealCategory);
    // WebKit restores the scroll position after DOMContentLoaded.
    window.addEventListener('load', () => requestAnimationFrame(revealCategory));
  }

  const panel = document.querySelector('.filter-panel');
  if (!panel) return;
  panel.hidden = false;
  const buttons = panel.querySelectorAll('[data-filter]');
  const years = document.querySelectorAll('[data-publication-year]');
  const result = document.querySelector('#result-count');
  const all = panel.querySelector('[data-filter="all"]');
  const total = document.querySelectorAll('.pub-card').length;

  function updateCount() {
    const matches = document.querySelectorAll('.pub-card:not([hidden])').length;
    result.textContent = root.lang === 'ja'
      ? (matches === total ? '全' + total + '件' : '全' + total + '件中' + matches + '件')
      : (matches === total ? total + ' papers' : matches + ' of ' + total + ' papers');
  }

  function filterPapers(selected) {
    const key = selected.dataset.filter;
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
    years.forEach(year => {
      let count = 0;
      year.querySelectorAll('.pub-card').forEach(paper => {
        paper.hidden = selected !== all && !paper.dataset.keywords.split(/\s+/).includes(key);
        if (!paper.hidden) count++;
      });
      year.hidden = !count;
      if (selected !== all && count) year.open = true;
      year.querySelector('.year-count [data-i18n="ja"]').textContent = count + '件';
      year.querySelector('.year-count [data-i18n="en"]').textContent = count === 1 ? '1 paper' : count + ' papers';
    });
    updateCount();
  }
  buttons.forEach(button => button.addEventListener('click', () => filterPapers(button)));
  updateCount();
  language.addEventListener('click', updateCount);

  function revealPaper(hash) {
    const paper = document.getElementById(hash.slice(1));
    if (!paper?.classList.contains('pub-card')) return;
    if (paper.hidden) filterPapers(all);
    paper.closest('details').open = true;
    paper.focus({preventScroll: true});
    paper.scrollIntoView();
  }
  document.querySelectorAll('.featured-card').forEach(link => {
    link.addEventListener('click', event => {
      if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) revealPaper(link.hash);
    });
  });
  window.addEventListener('hashchange', () => revealPaper(location.hash));
  // On reload, WebKit restores the scroll position after DOMContentLoaded.
  window.addEventListener('load', () => requestAnimationFrame(() => revealPaper(location.hash)));
});
