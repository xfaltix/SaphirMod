// App-Update-Button + Popup: sichtbar nur, wenn auf GitHub eine neue Version verfügbar ist
(() => {
  const btn = document.getElementById('updbtn');
  const pop = document.getElementById('updpop');
  const later = document.getElementById('upd-later');
  const now = document.getElementById('upd-now');
  const barwrap = document.getElementById('upd-barwrap');
  const bar = document.getElementById('upd-bar');
  const txt = document.getElementById('upd-txt');
  if (!btn || !pop || !window.api || !api.appUpdateCheck) return;

  const pause = () => { pop.classList.add('hide'); btn.classList.remove('on'); };
  const open = () => { pop.classList.remove('hide'); btn.classList.add('on'); };
  btn.addEventListener('click', e => { e.stopPropagation(); pop.classList.contains('hide') ? open() : pause(); });
  pop.addEventListener('click', e => e.stopPropagation());
  document.addEventListener('click', pause);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') pause(); });

  if (api.onAppUpdateProgress) api.onAppUpdateProgress(p => {
    barwrap.classList.remove('hide');
    const pct = Math.round((p && p.pct) || 0);
    bar.style.width = pct + '%';
    txt.textContent = `Wird geladen… ${pct}%`;
  });

  later.addEventListener('click', () => {
    try { localStorage.setItem('updDismissed', btn.dataset.ver || ''); } catch {}
    pause();
  });

  now.addEventListener('click', async () => {
    now.disabled = true; later.disabled = true;
    barwrap.classList.remove('hide');
    txt.textContent = 'Lade Update herunter…';
    try {
      const r = await api.appUpdateInstall();
      if (r && r.restarted) txt.textContent = 'Update wird installiert, SaphirMod startet neu…';
      else if (r && r.opened === 'release') { txt.textContent = 'Release-Seite wurde geöffnet – bitte dort die neue Version installieren.'; now.disabled = false; later.disabled = false; }
      else txt.textContent = 'Fertig – bitte SaphirMod neu starten.';
    } catch (e) {
      txt.textContent = 'Update fehlgeschlagen: ' + (e.message || e);
      now.disabled = false; later.disabled = false;
    }
  });

  (async () => {
    try {
      const r = await api.appUpdateCheck();
      if (!r || !r.available) return;
      btn.dataset.ver = r.version;
      document.getElementById('upd-ver').textContent = 'v' + r.version;
      document.getElementById('upd-cur').textContent = 'Aktuell: v' + r.current;
      const notes = document.getElementById('upd-notes');
      const clean = String(r.notes || '').replace(/[#>*`]/g, '').trim();
      if (clean) { notes.textContent = clean.slice(0, 220); notes.classList.remove('hide'); }
      btn.classList.remove('hide');
      let dismissed = '';
      try { dismissed = localStorage.getItem('updDismissed') || ''; } catch {}
      if (dismissed !== r.version) open();
    } catch {}
  })();
})();
