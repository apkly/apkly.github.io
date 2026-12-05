(() => {
  const $ = id => document.getElementById(id);
  let apps = [], cat = 'Все', query = '';

  const fmtSize = b => b > 0 ? (b / 1048576).toFixed(b > 10485760 ? 0 : 1) + ' МБ' : '';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  async function load() {
    try {
      const r = await fetch('apps.json?t=' + Date.now());
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const d = await r.json();
      $('storeName').textContent = d.store?.name || 'Apkly';
      document.title = d.store?.name || 'Apkly';
      $('tagline').textContent = d.store?.tagline || '';
      const apk = d.store?.apk;
      if (apk && !apk.includes('{{')) $('storeApk').href = apk; else $('storeApk').style.display = 'none';
      apps = (d.apps || []).filter(a => !a.hidden);
      $('status').hidden = true;
      renderChips(); render();
    } catch (e) {
      $('status').textContent = 'Не удалось загрузить каталог: ' + e.message;
    }
  }

  function renderChips() {
    const cats = ['Все', ...new Set(apps.map(a => a.category).filter(Boolean))];
    $('chips').innerHTML = cats.map(c => `<button class="chip${c === cat ? ' on' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
  }

  function render() {
    const q = query.toLowerCase();
    const list = apps.filter(a => (cat === 'Все' || a.category === cat) &&
      (!q || (a.name + ' ' + (a.summary || '') + ' ' + a.package).toLowerCase().includes(q)));
    $('grid').innerHTML = list.map(a => `
      <button class="card glass" data-id="${esc(a.id)}">
        <img src="${esc(a.icon)}" alt="" loading="lazy">
        <div><h3>${esc(a.name)}</h3><p>${esc(a.summary)}</p><small>${esc(a.category || '')} · v${esc(a.version)}</small></div>
      </button>`).join('');
    $('status').hidden = list.length > 0;
    if (!list.length) $('status').textContent = 'Ничего не найдено';
  }

  function open(id) {
    const a = apps.find(x => x.id === id); if (!a) return;
    $('sheetBody').innerHTML = `
      <div class="d-head"><img src="${esc(a.icon)}" alt="">
        <div><h2>${esc(a.name)}</h2><span>v${esc(a.version)} · ${esc(a.category || '')}${a.size ? ' · ' + fmtSize(a.size) : ''}</span></div></div>
      <a class="btn accent" href="${esc(a.apk)}" download>Скачать APK</a>
      <h4>Описание</h4><div>${esc(a.description || a.summary)}</div>
      ${a.changelog?.length ? `<h4>Что нового</h4><ul>${a.changelog.map(c => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
      <h4>Пакет</h4><div class="hash">${esc(a.package)}${a.updated ? ' · обновлено ' + esc(a.updated) : ''}</div>
      ${a.sha256 ? `<h4>SHA-256</h4><div class="hash">${esc(a.sha256)}</div>` : ''}`;
    $('sheet').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  const close = () => { $('sheet').hidden = true; document.body.style.overflow = ''; };

  $('q').addEventListener('input', e => { query = e.target.value.trim(); render(); });
  $('chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { cat = b.dataset.c; renderChips(); render(); } });
  $('grid').addEventListener('click', e => { const c = e.target.closest('.card'); if (c) open(c.dataset.id); });
  $('close').addEventListener('click', close);
  $('sheet').addEventListener('click', e => { if (e.target === $('sheet')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  load();
})();
