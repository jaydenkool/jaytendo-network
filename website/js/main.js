(function () {
  const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  // Active nav link
  document.querySelectorAll('[data-nav]').forEach((link) => {
    const href = (link.getAttribute('href') || '').toLowerCase();
    if (href === path) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // Mobile nav toggle
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav-links]');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.textContent = isOpen ? 'Close' : 'Menu';
    });

    nav.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        if (window.innerWidth <= 760 && nav.classList.contains('open')) {
          nav.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
          toggle.textContent = 'Menu';
        }
      });
    });
  }

  // Demo form handler (prototype pages)
  document.querySelectorAll('[data-demo-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = form.getAttribute('data-demo-message') || 'This is a prototype page. Backend functionality will be connected in a later step.';
      const targetId = form.getAttribute('data-demo-target');
      const target = targetId ? document.getElementById(targetId) : null;
      if (target) {
        target.textContent = msg;
        target.style.display = 'block';
        target.classList.add('form-message');
      } else {
        window.alert(msg);
      }
      form.reset();
    });
  });

  // Footer year
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
