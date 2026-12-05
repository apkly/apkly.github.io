(() => {
  const $ = id => document.getElementById(id);
  let apps = [], cat = 'Все', query = '';

  const fmtSize = b => b > 0 ? (b / 1048576).toFixed(b > 10485760 ? 0 : 1) + ' МБ' : '';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const SHAPES = ['cookie', 'flower', 'soft', 'clover', 'burst'];
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12l-1.4-1.4L13 16.2V4h-2v12.2l-5.6-5.6L4 12l8 8z"/></svg>';
  const CHECK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg>';

  async function load() {
    try {
      const r = await fetch('apps.json?t=' + Date.now());
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      $('storeName').textContent = d.store?.name || 'Apkly';
      document.title = d.store?.name || 'Apkly';
      $('tagline').textContent = d.store?.tagline || '';
      const apk = d.store?.apk;
      document.querySelectorAll('.js-store-apk').forEach(a => {
        if (apk && !apk.includes('{{')) { a.href = apk; a.hidden = false; } else a.hidden = true;
      });
      apps = (d.apps || []).filter(a => !a.hidden);
      $('status').hidden = true;
      renderChips(); render();
    } catch (e) {
      const s = $('status');
      s.classList.add('err');
      s.querySelector('span').textContent = 'Не удалось загрузить каталог: ' + e.message;
    }
  }

  function renderChips() {
    const cats = ['Все', ...new Set(apps.map(a => a.category).filter(Boolean))];
    $('chips').innerHTML = cats.map(c =>
      `<button class="chip${c === cat ? ' on' : ''}" data-c="${esc(c)}">${c === cat ? CHECK : ''}${esc(c)}</button>`).join('');
  }

  function render() {
    const q = query.toLowerCase();
    const list = apps.filter(a => (cat === 'Все' || a.category === cat) &&
      (!q || (a.name + ' ' + (a.summary || '') + ' ' + a.package).toLowerCase().includes(q)));
    $('grid').innerHTML = list.map((a, i) => `
      <button class="card t${i % 3}" style="--i:${i}" data-id="${esc(a.id)}">
        <img class="shape ${SHAPES[i % 2 ? 1 : 0]}" src="${esc(a.icon)}" alt="" loading="lazy">
        <div class="tx"><h3>${esc(a.name)}</h3><p>${esc(a.summary)}</p><small>${esc(a.category || '')} · v${esc(a.version)}</small></div>
        <span class="go">${ARROW}</span>
      </button>`).join('');
    const s = $('status');
    s.classList.remove('err');
    s.hidden = list.length > 0;
    if (!list.length) { s.querySelector('span').textContent = 'Ничего не найдено'; s.classList.add('err'); }
  }

  let lastFocus = null;
  function open(id) {
    const a = apps.find(x => x.id === id); if (!a) return;
    lastFocus = document.activeElement;
    $('sheetBody').innerHTML = `
      <div class="d-head"><img class="shape cookie" src="${esc(a.icon)}" alt="">
        <div><h2>${esc(a.name)}</h2><span>v${esc(a.version)} · ${esc(a.category || '')}${a.size ? ' · ' + fmtSize(a.size) : ''}</span></div></div>
      <a class="btn filled big" href="${esc(a.apk)}" download>${ARROW}Скачать APK</a>
      <h4>Описание</h4><div class="txt">${esc(a.description || a.summary)}</div>
      ${a.changelog?.length ? `<h4>Что нового</h4><ul>${a.changelog.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
      <h4>Пакет</h4><span class="pkg">${esc(a.package)}</span>${a.updated ? ` <span class="txt">· обновлено ${esc(a.updated)}</span>` : ''}
      ${a.sha256 ? `<h4>SHA-256</h4><div class="hash">${esc(a.sha256)}</div>` : ''}`;
    $('sheet').hidden = false;
    document.body.style.overflow = 'hidden';
    $('close').focus();
  }
  const close = () => {
    $('sheet').hidden = true; document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };

  $('q').addEventListener('input', e => { query = e.target.value.trim(); render(); });
  $('chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { cat = b.dataset.c; renderChips(); render(); } });
  $('grid').addEventListener('click', e => { const c = e.target.closest('.card'); if (c) open(c.dataset.id); });
  $('close').addEventListener('click', close);
  $('sheet').addEventListener('click', e => { if (e.target === $('sheet')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('sheet').hidden) close(); });
  load();
})();
