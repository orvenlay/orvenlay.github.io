{
  const root = document.documentElement;
  const bRu = document.getElementById('l-ru');
  const bEn = document.getElementById('l-en');
  const setLang = (l) => {
    root.lang = l;
    for (const el of document.querySelectorAll('[data-ru]')) el.textContent = el.dataset[l];
    for (const el of document.querySelectorAll('[data-ph-ru]')) el.placeholder = el.dataset[l === 'ru' ? 'phRu' : 'phEn'];
    if (bRu) bRu.setAttribute('aria-pressed', String(l === 'ru'));
    if (bEn) bEn.setAttribute('aria-pressed', String(l === 'en'));
    try { localStorage.setItem('orv-lang', l); } catch (e) {}
    document.dispatchEvent(new CustomEvent('orv-lang', { detail: l }));
  };
  if (bRu) bRu.addEventListener('click', () => setLang('ru'));
  if (bEn) bEn.addEventListener('click', () => setLang('en'));
  let start = 'ru';
  try { start = localStorage.getItem('orv-lang') || ((navigator.language || '').toLowerCase().startsWith('ru') ? 'ru' : 'en'); } catch (e) {}
  if (start !== 'ru') setLang(start);

  // copy buttons: <button class="copy" data-copy="text">
  for (const b of document.querySelectorAll('.copy[data-copy]')) {
    b.addEventListener('click', async () => {
      const ru = root.lang !== 'en';
      try {
        await navigator.clipboard.writeText(b.dataset.copy);
        b.textContent = ru ? 'Скопировано' : 'Copied';
        b.classList.add('done');
      } catch (e) {
        b.textContent = ru ? 'Выделите и скопируйте' : 'Select and copy';
      }
      setTimeout(() => { b.textContent = ru ? 'Скопировать' : 'Copy'; b.classList.remove('done'); }, 2200);
    });
  }

  // echo rings in hero
  const echo = document.getElementById('echo');
  if (echo) echo.innerHTML = [300, 345, 385].map((r, i) => `<circle cx="400" cy="400" r="${r}" stroke-opacity="${(0.14 - i * 0.04).toFixed(2)}" stroke-width="${2 - i * 0.5}"/>`).join('');
}
