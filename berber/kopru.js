// iPhone köprüsü: Android'deki MainActivity'nin yaptığı işleri tarayıcı olanaklarıyla yapar.
'use strict';
(() => {
  const AD = 'berber-defterim', $1 = s => document.querySelector(s);
  let vt = null, sira = Promise.resolve(), ilk = '';
  const bekle = r => new Promise((o, h) => { r.onsuccess = () => o(r.result); r.onerror = r.onblocked = () => h(r.error || Error('kapalı')); });
  async function baglan() {
    if (vt) return vt;
    const r = indexedDB.open(AD, 1); r.onupgradeneeded = () => r.result.createObjectStore('d');
    vt = await bekle(r); vt.onclose = () => vt = null; return vt;
  }
  async function dene(is) { try { return await is(await baglan()); } catch (x) { vt = null; return is(await baglan()); } } // iOS arka planda bağlantıyı koparabiliyor
  const oku = () => dene(d => bekle(d.transaction('d').objectStore('d').get('defter')));
  const yaz = s => dene(d => new Promise((o, h) => { const t = d.transaction('d', 'readwrite'); t.objectStore('d').put(s, 'defter'); t.oncomplete = o; t.onerror = t.onabort = () => h(t.error); }));
  const git = u => { const a = document.createElement('a'); a.href = u; a.rel = 'noopener'; if (/^https/.test(u)) a.target = '_blank'; a.click(); };

  window.Android = {
    iphone: true,
    veriOku: () => ilk,
    veriYaz: s => { sira = sira.then(() => yaz(s)).catch(() => tost('KAYDEDİLEMEDİ. Hemen yedek al.')); return true; },
    seslendir: s => { if (!window.speechSynthesis) return false; speechSynthesis.cancel(); const k = new SpeechSynthesisUtterance(s); k.lang = 'tr-TR'; speechSynthesis.speak(k); return true; },
    sus: () => window.speechSynthesis && speechSynthesis.cancel(),
    paylas: s => { if (navigator.share) navigator.share({ text: s }).catch(x => { if (x.name !== 'AbortError') tost('Paylaşma ekranı açılamadı'); }); else navigator.clipboard.writeText(s).then(() => tost('Yazı kopyalandı'), () => tost('Paylaşılamadı')); },
    whatsapp: (tel, s) => { if (!/^\d{7,15}$/.test(tel)) return tost('Telefon numarası eksik ya da yanlış'); git('https://wa.me/' + tel + (s ? '?text=' + encodeURIComponent(s) : '')); },
    ara: tel => git('tel:' + tel.replace(/[^\d+]/g, '')),
    rehber() {}, bildirimKur() {}, bildirimIzni() {}, bildirimAcik: () => true,
    dinle: () => { const i = $1('[data-f=soz]'); if (i) { i.focus(); i.select(); } },
    async yedekle(s, ad, tur) {
      const f = new File([s], ad, { type: tur }), oldu = () => { if (tur === 'application/json') { localStorage.bdYedek = Date.now(); if (!Y) ciz(); } };
      if (navigator.canShare && navigator.canShare({ files: [f] })) {
        try { await navigator.share({ files: [f] }); return oldu(); } catch (x) { if (x.name === 'AbortError') return; }
      }
      const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); oldu();
    },
    yedekSec: () => $1('#dosya').click(),
    yedekGerek: V => { // İlk kayıttan ya da son yedekten bir hafta sonra hatırlatır.
      if (!V.r.length && !V.k.length && !V.m.length) return false;
      if (!+localStorage.bdYedek) localStorage.bdYedek = Date.now();
      return Date.now() - localStorage.bdYedek > 7 * 864e5;
    },
    googleTakvim: (ad, ara, not) => git('https://calendar.google.com/calendar/render?action=TEMPLATE&' + new URLSearchParams({ text: ad, dates: ara, ctz: 'Europe/Istanbul', details: not || '' }))
  };

  $1('#dosya').addEventListener('change', async x => {
    const f = x.target.files[0]; x.target.value = ''; if (!f) return;
    if (f.size > 3e7) return tost('Dosya çok büyük');
    try { yedekGeldi(await f.text()); } catch (h) { tost('Dosya okunamadı'); }
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { window.uyan && uyan(); navigator.serviceWorker?.getRegistration().then(r => r && r.update()).catch(() => {}); } });
  // Klavye açılınca alttan açılan sayfa klavyenin üstünde kalsın.
  const g = window.visualViewport, yer = () => { const k = document.documentElement.style; k.setProperty('--vy', g.height + 'px'); k.setProperty('--vu', g.offsetTop + 'px'); };
  if (g) { yer(); g.addEventListener('scroll', yer); g.addEventListener('resize', () => { yer(); const a = document.activeElement; if (a && a.dataset.f) a.scrollIntoView({ block: 'center' }); }); }
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  // Safari sekmesiyle ana ekran uygulamasının kayıtları ayrıdır; sekmede defter açılmaz, kurulum anlatılır.
  if (navigator.standalone === false && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) { $1('#kurulum').hidden = false; return; }
  (async () => {
    try { ilk = await oku() || ''; } catch (x) { ilk = 'HATA'; }
    navigator.storage?.persist?.().catch(() => {});
    const s = document.createElement('script'); s.src = 'uygulama.js'; document.body.append(s);
  })();
})();
