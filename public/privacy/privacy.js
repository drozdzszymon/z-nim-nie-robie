(function () {
  const titles = { pl: 'Polityka prywatności', en: 'Privacy policy', pt: 'Política de privacidade' };
  const metas = {
    pl: 'Obowiązuje od 17 kwietnia 2026 · ostatnia zmiana 2 grudnia 2026',
    en: 'Effective April 17, 2026 · last updated December 2, 2026',
    pt: 'Vigente desde 17 de abril de 2026 · atualizado em 2 de dezembro de 2026'
  };
  const contacts = { pl: 'Kontakt', en: 'Contact', pt: 'Contato' };
  const homes = { pl: 'Timer Z NIM NIE ROBIĘ', en: 'Z NIM NIE ROBIĘ timer', pt: 'Cronômetro Z NIM NIE ROBIĘ' };

  function setLang(lang) {
    const resolved = Object.hasOwn(titles, lang) ? lang : 'en';
    document.body.classList.toggle('en', resolved === 'en');
    document.body.classList.toggle('pt', resolved === 'pt');
    const btnPl = document.getElementById('btn-pl');
    const btnEn = document.getElementById('btn-en');
    const btnPt = document.getElementById('btn-pt');
    if (btnPl) {
      btnPl.classList.toggle('active', resolved === 'pl');
      btnPl.setAttribute('aria-pressed', String(resolved === 'pl'));
    }
    if (btnEn) {
      btnEn.classList.toggle('active', resolved === 'en');
      btnEn.setAttribute('aria-pressed', String(resolved === 'en'));
    }
    if (btnPt) {
      btnPt.classList.toggle('active', resolved === 'pt');
      btnPt.setAttribute('aria-pressed', String(resolved === 'pt'));
    }
    document.documentElement.lang = resolved === 'pt' ? 'pt-BR' : resolved;
    const titleEl = document.getElementById('title');
    const metaEl = document.getElementById('meta');
    const contactEl = document.getElementById('footer-contact');
    const homeEl = document.getElementById('footer-home');
    if (titleEl) titleEl.textContent = titles[resolved];
    if (metaEl) metaEl.textContent = metas[resolved];
    if (contactEl) contactEl.textContent = contacts[resolved];
    if (homeEl) homeEl.textContent = homes[resolved];
    document.title = titles[resolved] + ' · Z NIM NIE ROBIĘ';
    try { localStorage.setItem('privacy-lang', resolved); } catch {}
  }

  const btnMap = { 'btn-pl': 'pl', 'btn-en': 'en', 'btn-pt': 'pt' };
  Object.keys(btnMap).forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('click', () => {
        setLang(btnMap[id]);
      });
    }
  });

  try {
    const saved = localStorage.getItem('privacy-lang');
    const appLang = (localStorage.getItem('BJJ_LANGUAGE') || '').toLowerCase();
    if (saved === 'en' || saved === 'pt' || saved === 'pl') setLang(saved);
    else if (appLang === 'en' || appLang === 'pt' || appLang === 'pl') setLang(appLang);
    else {
      const navLang = (navigator.language || '').toLowerCase();
      if (navLang.indexOf('pt') === 0) setLang('pt');
      else if (navLang.indexOf('pl') !== 0) setLang('en');
    }
  } catch {}
})();
