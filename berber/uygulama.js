'use strict';
const $ = s => document.querySelector(s), A = window.Android, iP = !!A.iphone;
const e = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const P = M.para, bugun = () => M.gunStr(new Date()), yeniId = () => 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const GK = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const buyuk = s => s ? s[0].toLocaleUpperCase('tr-TR') + s.slice(1) : '';
const kisa = g => { const d = M.gunTarih(g); return d.getDate() + ' ' + M.AYLAR[d.getMonth()]; };
const IK = { takvim: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', kisi: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>', mik: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>', kasa: '<path d="M3 7h18v12H3zM3 11h18"/><circle cx="16" cy="15" r="1"/>', defter: '<path d="M5 3h14v18H5zM9 3v18M12 8h4M12 12h4"/>', ayar: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', kapat: '<path d="M6 6l12 12M18 6L6 18"/>', sol: '<path d="M15 5l-7 7 7 7"/>', sag: '<path d="M9 5l7 7-7 7"/>' };
const ik = a => `<svg viewBox="0 0 24 24" aria-hidden="true">${IK[a]}</svg>`;

let V, bozuk = false;
const U = { tab: 'randevu', gun: bugun(), son: bugun(), cal: '', ara: '', don: 'gun', kg: bugun() };
let Y = null, F = {}, onayIs = null, tostZ;
(function () {
  const s = A.veriOku();
  if (!s) { V = M.bos(); return; }
  try { V = M.duzelt(JSON.parse(s)); } catch (x) { V = null; }
  if (!V) { bozuk = true; V = M.bos(); }
})();
function kaydet(msj) {
  if (bozuk) return false;
  if (!A.veriYaz(JSON.stringify(V))) { tost('Kaydedilemedi. Telefonda yer kalmamış olabilir.'); return false; }
  A.bildirimKur(JSON.stringify(M.bildirimler(V, new Date())));
  if (msj) tost(msj); return true;
}
function tost(s) { const t = $('#t'); t.textContent = s; t.hidden = false; clearTimeout(tostZ); tostZ = setTimeout(() => t.hidden = true, 2600); }
const mus = id => V.m.find(m => m.id === id), ran = id => V.r.find(r => r.id === id), cal = id => V.calisan.find(c => c.id === id);
const chip = (ad, a, on, x = '') => `<button class="c${on ? ' on' : ''}" data-a="${a}" ${x}>${ad}</button>`;
const dugme = (ad, a, s = '', x = '') => `<button class="d ${s}" data-a="${a}" ${x}>${ad}</button>`;
const alan = (ad, f, x = '') => `<label>${ad}<input data-f="${f}" value="${e(F[f])}" ${x}></label>`;
const metin = (ad, f, x = '') => `<label>${ad}<textarea data-f="${f}" ${x}>${e(F[f])}</textarea></label>`;
const tik = (ad, f) => `<label class="yan">${ad}<input type="checkbox" data-f="${f}" ${F[f] ? 'checked' : ''}></label>`;

/* ---- Ana ekran ---- */
function ciz() {
  if (bozuk) { $('#h').innerHTML = '<div><h1>Kayıtlar açılamadı</h1></div>'; $('#n').innerHTML = ''; $('#g').innerHTML = `<div class="kart"><p>Kayıt dosyası okunamadı. Üzerine yazmadım, dosya telefonda duruyor. Elindeki son yedeği yükleyebilirsin.</p>${dugme('Yedekten yükle', 'yedekSec', 'ana tam')}</div>`; return; }
  const b = { randevu: buyuk(M.gunAdi(U.gun, bugun())), musteri: 'Müşteriler', kasa: 'Kasa', veresiye: 'Veresiye' }[U.tab];
  $('#h').innerHTML = `<div><div class="ust">${e(V.s.dukkan || 'Berber Defterim')}</div><h1>${b}</h1></div><button class="ik" data-a="ayar" aria-label="Ayarlar">${ik('ayar')}</button>`;
  const n = (t, i, ad) => `<button data-a="tab" data-v="${t}" class="${U.tab === t ? 'on' : ''}">${ik(i)}${ad}</button>`;
  $('#n').innerHTML = n('randevu', 'takvim', 'Randevu') + n('musteri', 'kisi', 'Müşteri') + `<button class="mik" data-a="mik" aria-label="Sesli komut">${ik('mik')}</button>` + n('kasa', 'kasa', 'Kasa') + n('veresiye', 'defter', 'Veresiye');
  $('#g').innerHTML = { randevu: eRandevu, musteri: eMusteri, kasa: eKasa, veresiye: eVeresiye }[U.tab]();
}
const durum = { geldi: '<span class="et arti">Geldi</span>', gelmedi: '<span class="et eksi">Gelmedi</span>' };
function eRandevu() {
  const b = M.haftaBasi(U.gun), B = bugun(); let h = `<div class="satir ara"><button class="ik" data-a="hafta" data-v="-7" aria-label="Önceki hafta">${ik('sol')}</button>${U.gun !== B ? chip('Bugüne dön', 'gun', false, `data-v="${B}"`) : `<small>${kisa(b)} – ${kisa(M.gunEkle(b, 6))}</small>`}<button class="ik" data-a="hafta" data-v="7" aria-label="Sonraki hafta">${ik('sag')}</button></div><div class="hafta">`;
  for (let i = 0; i < 7; i++) {
    const g = M.gunEkle(b, i), d = M.gunTarih(g);
    h += `<button data-a="gun" data-v="${g}" class="${g === U.gun ? 'on ' : ''}${g === B ? 'bu ' : ''}${V.r.some(r => r.g === g && r.d === 'bekliyor') ? 'var ' : ''}${V.s.kapali.includes(d.getDay()) ? 'kap' : ''}">${GK[d.getDay()]}<b>${d.getDate()}</b><i></i></button>`;
  }
  h += '</div>';
  if (U.gun === B) { const l = M.gelmeyenler(V, B); if (l.length) h += `<button class="uyari" data-a="gelmeyen">${l.length} müşterin epeydir uğramadı. Listeye bak</button>`; if (iP && A.yedekGerek(V)) h += '<button class="uyari" data-a="yedek">Bir haftadır yedek almadın. Şimdi al</button>'; }
  const cok = V.calisan.length > 1; if (cok && U.cal && !cal(U.cal)) U.cal = '';
  if (cok) h += '<div class="kaydir">' + chip('Hepsi', 'cal', !U.cal, 'data-v=""') + V.calisan.map(c => chip(e(c.ad), 'cal', U.cal === c.id, `data-v="${c.id}"`)).join('') + '</div>';
  const c = cok ? U.cal : V.calisan[0].id, l = M.gunun(V, U.gun).filter(r => !cok || !U.cal || r.c === U.cal);
  const x = l.map(r => ({ t: M.dk(r.s), h: `<button class="r ${r.d}" data-a="rac" data-v="${r.id}"><b>${r.s}</b><span class="orta"><strong>${e(r.ad)}</strong><small>${e([r.hizmet, cok && !U.cal && cal(r.c)?.ad, r.not].filter(Boolean).join(' · '))}</small></span><span>${durum[r.d] || (r.fiyat ? `<span class="tut">${P(r.fiyat)}</span>` : '')}</span></button>` }));
  if (c && U.gun >= B) for (const [s, f] of M.bosAralik(V, U.gun, c, new Date())) x.push({ t: s, h: `<button class="bosluk" data-a="ryeni" data-s="${M.saat(s)}"><span>${M.saat(s)}</span><span>Boş, ${M.saat(f)} saatine kadar</span></button>` });
  x.sort((p, q) => p.t - q.t);
  h += x.map(y => y.h).join('') || `<div class="bosken">${V.s.kapali.includes(M.gunTarih(U.gun).getDay()) ? 'Dükkân bu gün kapalı.' : 'Bu gün için randevu yok.'}</div>`;
  return h + `<div class="izgara">${dugme('Randevu ekle', 'ryeni', 'ana')}${dugme('Boş saatleri paylaş', 'bosPaylas')}</div>` + (iP && U.gun >= B && l.some(r => r.d === 'bekliyor') ? dugme('Bu günü takvime ekle', 'takGun', 'tam') : '');
}
function eMusteri() {
  return `<input type="search" id="ara" placeholder="Ad ya da numara ara" value="${e(U.ara)}" aria-label="Müşteri ara"><div class="izgara">${dugme('Müşteri ekle', 'myeni', 'ana')}${iP ? '' : dugme('Rehberden seç', 'rehber')}</div><div class="kaydir" style="margin-top:12px">${chip('Epeydir uğramayanlar', 'gelmeyen', false)}</div><div id="ml">${mListe()}</div>`;
}
function mListe() {
  const q = M.duz(U.ara.trim()), n = U.ara.replace(/\D/g, '');
  const son = {}; for (const r of V.r) if (r.d === 'geldi' && r.m && (!son[r.m] || r.g > son[r.m])) son[r.m] = r.g;
  const l = V.m.filter(m => !q || M.duz(m.ad).includes(q) || (n.length > 2 && m.tel.replace(/\D/g, '').includes(n))).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  if (!l.length) return `<div class="bosken">${V.m.length ? 'Bu aramaya uyan müşteri yok.' : 'Randevu yazdıkça müşteriler buraya eklenir.'}</div>`;
  return l.slice(0, 200).map(m => { const b = M.borc(V, m.id); return `<button class="r" style="grid-template-columns:1fr auto" data-a="mac" data-v="${m.id}"><span class="orta"><strong>${e(m.ad)}</strong><small>${son[m.id] ? 'Son geliş ' + M.gunAdi(son[m.id], bugun()) : 'Henüz gelmedi'}</small></span>${b > 0 ? `<span class="tut eksi">${P(b)}</span>` : ''}</button>`; }).join('') + (l.length > 200 ? '<div class="bosken">İlk 200 kişi gösteriliyor. Diğerleri için ara.</div>' : '');
}
function aralik() {
  const g = U.kg;
  if (U.don === 'gun') return [g, g, buyuk(M.gunAdi(g, bugun()))];
  if (U.don === 'hafta') { const a = M.haftaBasi(g), b = M.gunEkle(a, 6); return [a, b, kisa(a) + ' – ' + kisa(b)]; }
  const d = M.gunTarih(g), a = g.slice(0, 8) + '01'; return [a, M.gunStr(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12)), M.AYLAR[d.getMonth()] + ' ' + d.getFullYear()];
}
const TUR = { gelir: 'Gelir', gider: 'Gider', borc: 'Veresiye yazıldı', tahsil: 'Veresiye ödendi' };
const kSatir = (k, g) => `<button class="r" style="grid-template-columns:1fr auto" data-a="kac" data-v="${k.id}"><span class="orta"><strong>${e(k.ac || TUR[k.t])}</strong><small>${[g ? kisa(k.g) : '', k.s, TUR[k.t], k.t === 'borc' ? '' : k.yol].filter(Boolean).join(' · ')}</small></span><span class="tut ${k.t === 'gider' ? 'eksi' : k.t === 'borc' ? '' : 'arti'}">${k.t === 'gider' ? '−' : k.t === 'borc' ? '' : '+'}${P(k.tutar)}</span></button>`;
const sirala = l => l.sort((a, b) => (b.g + b.s).localeCompare(a.g + a.s));
function eKasa() {
  const [a, b, ad] = aralik(), o = M.ozet(V, a, b), l = sirala(V.k.filter(k => k.g >= a && k.g <= b)), s = (x, y, z = '') => `<div><small>${x}</small><span class="tut ${z}">${y}</span></div>`;
  let h = '<div class="satir">' + [['gun', 'Gün'], ['hafta', 'Hafta'], ['ay', 'Ay']].map(x => chip(x[1], 'don', U.don === x[0], `data-v="${x[0]}"`)).join('') + `</div><div class="satir ara"><button class="ik" data-a="kgit" data-v="-1" aria-label="Önceki">${ik('sol')}</button><b>${ad}</b><button class="ik" data-a="kgit" data-v="1" aria-label="Sonraki">${ik('sag')}</button></div>`;
  h += `<div class="kart"><small>Cebe kalan</small><div class="buyuk">${P(o.kalan)}</div><div class="ikili">${s('Giren', P(o.giren), 'arti')}${s('Çıkan', P(o.cikan), 'eksi')}${s('Nakit giren', P(o.nakit))}${s('Kart giren', P(o.kart))}${s('Yapılan iş', o.is)}${s('Veresiye yazılan', P(o.veresiye))}</div></div><div class="izgara" style="margin:0 0 12px">${dugme('Gelir ekle', 'kyeni', 'ana', 'data-v="gelir"')}${dugme('Gider ekle', 'kyeni', '', 'data-v="gider"')}</div>`;
  const cl = V.calisan.filter(c => c.sabit || c.yuzde);
  if (cl.length) h += '<div class="baslik">Çalışanların haftalık hesabı</div>' + cl.map(c => { const w = M.calisanHafta(V, c, U.kg); return `<div class="kart"><div class="satir ara"><b>${e(c.ad)}</b><span class="tut">${P(w.kalan)}</span></div><small>${kisa(w.a)} – ${kisa(w.b)} · ${w.adet} iş, ${P(w.ciro)} ciro<br>Hakkı ${P(w.hak)}, ödenen ${P(w.odenen)}</small>${w.kalan > 0 ? dugme('Ödeme yap', 'cOde', 'tam', `data-v="${c.id}" data-t="${w.kalan}" data-g="${w.b < bugun() ? w.b : bugun()}"`) : ''}</div>`; }).join('');
  return h + '<div class="baslik">Hareketler</div>' + (l.map(k => kSatir(k, U.don !== 'gun')).join('') || '<div class="bosken">Bu dönemde kayıt yok.</div>');
}
function eVeresiye() {
  const l = M.borclular(V);
  return `<div class="kart"><small>Toplam alacağın</small><div class="buyuk">${P(M.topla(l.map(x => x.tutar)))}</div><small>${l.length} kişi</small></div>${dugme('Borç yaz', 'byeni', 'ana', 'style="width:100%;margin-bottom:12px"')}` + (l.map(x => `<button class="r" style="grid-template-columns:1fr auto" data-a="bac" data-v="${x.m.id}"><span class="orta"><strong>${e(x.m.ad)}</strong><small>${e(x.m.tel || 'Numara yok')}</small></span><span class="tut eksi">${P(x.tutar)}</span></button>`).join('') || '<div class="bosken">Borcu olan müşteri yok.</div>');
}

/* ---- Alttan açılan sayfalar ---- */
function ac(ad, f) { Y = ad; if (f) F = f; sayfa(); $('#p1 .ic').scrollTop = 0; }
function kapa() { Y = null; F = {}; $('#p1').hidden = true; $('#p1').innerHTML = ''; A.sus(); ciz(); }
function sayfa() {
  const eski = $('#p1 .ic')?.scrollTop || 0, [b, h] = S[Y]();
  $('#p1').innerHTML = `<div class="yaprak" role="dialog" aria-label="${e(b)}"><div class="bas"><h2>${e(b)}</h2><button class="ik" data-a="kapa" aria-label="Kapat">${ik('kapat')}</button></div><div class="ic">${h}</div></div>`;
  $('#p1').hidden = false; $('#p1 .ic').scrollTop = eski;
}
function sor(s, evet, is, tehlike) { onayIs = is; $('#p2').innerHTML = `<div class="yaprak" role="alertdialog"><div style="white-space:pre-line">${e(s)}</div><div class="izgara">${dugme('Vazgeç', 'hayir')}${dugme(evet, 'evet', tehlike ? 'sil' : 'ana')}</div></div>`; $('#p2').hidden = false; }
const oneri = () => {
  const q = M.duz((F.ad || '').trim()); if (!q || F.m) return '';
  const l = V.m.filter(m => M.duz(m.ad).includes(q)).slice(0, 4);
  return l.length ? '<div class="oner">' + l.map(m => `<button data-a="msec" data-v="${m.id}">${e(m.ad)} <small>${e(m.tel)}</small></button>`).join('') + '</div>' : `<small>Yeni müşteri olarak eklenecek.</small>`;
};
const yolSec = () => `<div class="satir" style="margin-top:14px">${chip('Nakit', 'yol', F.yol !== 'kart', 'data-v="nakit"')}${chip('Kart', 'yol', F.yol === 'kart', 'data-v="kart"')}</div>`;
const calSec = () => V.calisan.length > 1 ? '<div class="baslik">Kim yapacak?</div><div class="satir sar">' + V.calisan.map(c => chip(e(c.ad), 'fcal', F.c === c.id, `data-v="${c.id}"`)).join('') + '</div>' : '';
const bosListe = () => { const bs = M.bosSaatler({ ...V, r: V.r.filter(r => r.id !== F.id) }, F.g || bugun(), +F.dk || 30, F.c, new Date()); return bs.length ? '<div class="kaydir">' + bs.map(x => chip(x, 'ssec', F.s === x, `data-v="${x}"`)).join('') + '</div>' : '<small>Bu gün için boş saat görünmüyor.</small>'; };
const S = {
  rform() {
    return [F.id ? 'Randevuyu düzenle' : 'Yeni randevu', alan('Müşteri', 'ad', 'autocomplete="off" placeholder="Ad soyad"') + `<div id="on">${oneri()}</div>` + alan('Telefon (isteğe bağlı)', 'tel', 'type="tel"') +
      '<div class="baslik">Hizmet</div><div class="satir sar">' + V.hizmet.map(h => chip(e(h.ad) + (h.fiyat ? ' · ' + P(h.fiyat) : ''), 'hsec', F.hizmet === h.ad, `data-v="${h.id}"`)).join('') + '</div>' + calSec() +
      `<div class="izgara">${alan('Gün', 'g', 'type="date"')}${alan('Saat', 's', 'type="time"')}</div>` + `<div class="baslik">Boş saatler</div><div id="bs">${bosListe()}</div>` +
      `<div class="izgara">${alan('Süre (dakika)', 'dk', 'type="number" inputmode="numeric"')}${alan('Ücret (₺)', 'fiyat', 'inputmode="decimal"')}</div>` + metin('Not', 'not') + dugme('Kaydet', 'rkaydet', 'ana tam')];
  },
  rdetay() {
    const r = ran(F.id), m = mus(r.m), son = m && m.sohbet[m.sohbet.length - 1], b = m ? M.borc(V, m.id) : 0;
    let h = `<div class="kart"><b>${buyuk(M.gunAdi(r.g, bugun()))}, ${r.s}</b><br>${e([r.hizmet, r.dk + ' dk', r.fiyat ? P(r.fiyat) : '', V.calisan.length > 1 ? cal(r.c)?.ad : ''].filter(Boolean).join(' · '))}${r.not ? '<br>' + e(r.not) : ''}</div>`;
    if (b > 0) h += `<div class="uyari">Veresiye borcu: ${P(b)}</div>`;
    if (m && m.not) h += `<div class="kart"><small>Müşteri notu</small><br>${e(m.not)}</div>`;
    if (son) h += `<div class="kart"><small>Geçen konuştuklarınız, ${kisa(son.g)}</small><br>${e(son.y)}</div>`;
    if (r.d === 'bekliyor') h += `<div class="izgara">${dugme('Geldi, ödeme al', 'geldi', 'ana')}${dugme('Gelmedi', 'gelmedi')}${dugme('WhatsApp ile hatırlat', 'rwa')}${dugme('Düzenle', 'rduzen')}${iP ? dugme('Takvime ekle', 'takvim') : ''}</div>`;
    else h += `<div class="kart">${durum[r.d]}${r.d === 'geldi' ? '<br><small>' + (V.k.filter(k => k.r === r.id).map(k => TUR[k.t] + ' ' + P(k.tutar)).join(', ') || 'Ücret girilmedi') + '</small>' : ''}${dugme('Bekliyor durumuna geri al', 'rgeri', 'tam')}</div>`;
    return [r.ad, h + `<div class="izgara">${m ? dugme('Müşteri kartı', 'mac', '', `data-v="${m.id}"`) : ''}${r.d === 'geldi' && V.s.google ? dugme('Yorum iste', 'yorum', '', `data-v="${r.m}"`) : ''}${dugme('Randevuyu sil', 'rsil', 'sil')}</div>`];
  },
  odeme() {
    const u = M.tutarOku(F.ucret), a = M.tutarOku(F.alinan), k = u !== null && a !== null ? M.yuvar(u - a) : 0;
    return [ran(F.id).ad + ' geldi', `<div class="izgara">${alan('Ücret (₺)', 'ucret', 'inputmode="decimal"')}${alan('Alınan (₺)', 'alinan', 'inputmode="decimal"')}</div><div id="kal">${kalanYaz(k)}</div>` + yolSec() + dugme('Tamamını veresiye yaz', 'hepBorc', 'tam') + metin('Ne konuştunuz? (isteğe bağlı)', 'sohbet', 'placeholder="Bir dahaki gelişinde sana gösteririm"') + dugme('Kaydet', 'okaydet', 'ana tam')];
  },
  mform() { return [F.id ? 'Müşteriyi düzenle' : 'Yeni müşteri', alan('Ad soyad', 'ad') + alan('Telefon', 'tel', 'type="tel"') + metin('Not', 'not', 'placeholder="Örneğin: yanlar 2 numara"') + dugme('Kaydet', 'mkaydet', 'ana tam')]; },
  mkart() {
    const m = mus(F.id), z = M.ziyaret(V, m.id), b = M.borc(V, m.id), l = V.r.filter(r => r.m === m.id).sort((x, y) => (y.g + y.s).localeCompare(x.g + x.s));
    return [m.ad, `<div class="kart">${e(m.tel || 'Numara yok')}<div class="ikili"><div><small>Geliş</small><b>${z.gunler.length} gün</b></div><div><small>Sıklığı</small><b>${z.ritim ? z.ritim + ' günde bir' : 'Henüz belli değil'}</b></div><div><small>Son geliş</small><b>${z.son ? kisa(z.son) : 'Yok'}</b></div><div><small>Borcu</small><b class="${b > 0 ? 'eksi' : ''}">${P(Math.max(0, b))}</b></div></div>${m.not ? `<p style="margin-bottom:0">${e(m.not)}</p>` : ''}</div>
      <div class="izgara">${dugme('Randevu yaz', 'mran', 'ana')}${dugme('Veresiye', 'bac', '', `data-v="${m.id}"`)}${m.tel ? dugme('Ara', 'tel') + dugme('WhatsApp', 'mwa') : ''}${dugme('Düzenle', 'mduzen')}${V.s.google ? dugme('Yorum iste', 'yorum', '', `data-v="${m.id}"`) : ''}</div>
      <label class="yan">Uğramayınca bana hatırlat<input type="checkbox" data-a="msessiz" ${m.sessiz ? '' : 'checked'}></label>
      <div class="baslik">Konuştuklarınız</div>` + metin('Yeni not', 'sohbet') + dugme('Notu ekle', 'sekle', 'tam') + m.sohbet.map((x, i) => `<div class="kart satir ara" style="margin:10px 0 0"><span><small>${kisa(x.g)}</small><br>${e(x.y)}</span><button class="ik" data-a="ssil" data-v="${i}" aria-label="Notu sil">${ik('kapat')}</button></div>`).reverse().join('') +
      '<div class="baslik">Randevular</div>' + (l.slice(0, 30).map(r => `<button class="r ${r.d}" data-a="rac" data-v="${r.id}" style="grid-template-columns:1fr auto"><span class="orta"><strong>${kisa(r.g)}, ${r.s}</strong><small>${e(r.hizmet)}</small></span>${durum[r.d] || 'Bekliyor'}</button>`).join('') || '<small>Randevusu yok.</small>') + dugme('Müşteriyi sil', 'msil', 'sil tam')];
  },
  kform() { return [F.id ? TUR[F.t] : F.t === 'gelir' ? 'Gelir ekle' : 'Gider ekle', alan('Tutar (₺)', 'tutar', 'inputmode="decimal"') + alan('Açıklama', 'ac', `placeholder="${F.t === 'gelir' ? 'Örneğin: şampuan satışı' : 'Örneğin: elektrik faturası'}"`) + alan('Gün', 'g', 'type="date"') + (F.t === 'borc' ? '' : yolSec()) + dugme('Kaydet', 'kkaydet', 'ana tam') + (F.id ? dugme('Kaydı sil', 'ksil', 'sil tam') : '')]; },
  bform() { return [F.t === 'tahsil' ? 'Ödeme al' : 'Borç yaz', (F.t === 'tahsil' ? `<div class="kart">${e(F.ad)}<br><small>Borcu ${P(M.borc(V, F.m))}</small></div>` : alan('Müşteri', 'ad', 'autocomplete="off"') + `<div id="on">${oneri()}</div>`) + alan('Tutar (₺)', 'tutar', 'inputmode="decimal"') + (F.t === 'tahsil' ? yolSec() : alan('Açıklama', 'ac')) + dugme('Kaydet', 'bkaydet', 'ana tam')]; },
  bkart() {
    const m = mus(F.id), b = M.borc(V, m.id), l = sirala(V.k.filter(k => k.m === m.id && (k.t === 'borc' || k.t === 'tahsil')));
    return [m.ad, `<div class="kart"><small>Açık hesap</small><div class="buyuk">${P(Math.max(0, b))}</div></div><div class="izgara">${b > 0 ? dugme('Ödeme al', 'btahsil', 'ana') : ''}${dugme('Borç yaz', 'bekle')}${b > 0 ? dugme('WhatsApp ile hatırlat', 'bwa') : ''}</div><div class="baslik">Hesap hareketleri</div>` + (l.map(k => kSatir(k, 1)).join('') || '<small>Kayıt yok.</small>')];
  },
  takvim() {
    const l = F.l.map(ran).filter(Boolean), r = l[0], u = V.s.hatirlat;
    return ['Takvime ekle', `<div class="kart"><b>${l.length > 1 ? l.length + ' randevu' : e(r.ad)}</b><br><small>${buyuk(M.gunAdi(r.g, bugun()))}${l.length > 1 ? '' : ', ' + r.s}</small></div><p>Uygulama kapalıyken iPhone haber veremez. Randevuyu takvimine eklersen${u > 0 ? ' takvim ' + u + ' dakika önce' : ', takvim'} seni uyarır.</p>${dugme('iPhone Takvimi', 'tkIphone', 'ana tam')}${l.length > 1 ? '' : dugme('Google Takvim', 'tkGoogle', 'tam')}<p><small>${l.length > 1 ? '' : 'Google Takvim kendi uyarı süresini kullanır. '}Randevuyu sonradan değiştirirsen takvimdeki kaydı da elle değiştir.</small></p>`];
  },
  gelmeyen() {
    const l = M.gelmeyenler(V, bugun());
    return ['Epeydir uğramayanlar', '<p><small>Herkes kendi geliş sıklığına göre hesaplanır. Sıklığı henüz bilinmeyende 30 gün esas alınır.</small></p>' + (l.map(x => `<div class="kart"><b>${e(x.m.ad)}</b><br><small>${x.gun} gündür gelmedi${x.ritim ? ', normalde ' + x.ritim + ' günde bir gelir' : ''}</small><div class="izgara">${dugme('WhatsApp', 'gwa', 'ana', `data-v="${x.m.id}"`)}${dugme('14 gün sorma', 'gsus', '', `data-v="${x.m.id}"`)}</div></div>`).join('') || '<div class="bosken">Geciken müşterin yok.</div>')];
  },
  ses() {
    return ['Sesli komut', (F.cevap ? `<div class="kart cevap">${e(F.cevap)}</div>` : '') + (iP ? '<p>Yazı alanına dokun, klavyedeki mikrofona bas ve konuş. Bitince Uygula’ya dokun.</p>' : '') + `<label>Söylediğin<input data-f="soz" value="${e(F.soz)}" placeholder="Yarın 3'e Ahmet'i yaz" enterkeyhint="go"></label><div class="izgara">${dugme(iP ? 'Klavyeyi aç' : 'Tekrar konuş', 'dinle')}${dugme('Uygula', 'uygula', 'ana')}</div><div class="baslik">Şöyle diyebilirsin</div><div class="kart"><small>“Yarın 3’e Ahmet’i yaz”<br>“Ahmet’e 150 lira veresiye yaz”<br>“Elektrik faturası 1240 lira”<br>“Bu hafta ne kadar kazandım?”<br>“Kim ne kadar borçlu?”<br>“Yarın boş saat var mı?”<br>“Ahmet için not: oğlu sınava giriyor”</small></div>`];
  },
  ayar() {
    return ['Ayarlar', alan('Dükkânın adı', 'dukkan') + `<div class="izgara">${alan('Açılış', 'acilis', 'type="time"')}${alan('Kapanış', 'kapanis', 'type="time"')}${alan('Mola başı', 'molaB', 'type="time"')}${alan('Mola sonu', 'molaS', 'type="time"')}</div>
      <div class="baslik">Kapalı günler</div><div class="satir sar">${[1, 2, 3, 4, 5, 6, 0].map(i => chip(GK[i], 'kapali', F.kapali.includes(i), `data-v="${i}"`)).join('')}</div>
      <div class="baslik">Hizmetler</div>${V.hizmet.map(h => `<button class="r" style="grid-template-columns:1fr auto" data-a="hac" data-v="${h.id}"><span class="orta"><strong>${e(h.ad)}</strong><small>${h.dk} dakika</small></span><span class="tut">${h.fiyat ? P(h.fiyat) : 'Fiyat gir'}</span></button>`).join('')}${dugme('Hizmet ekle', 'hyeni', 'tam')}
      <div class="baslik">Çalışanlar</div>${V.calisan.map(c => `<button class="r" style="grid-template-columns:1fr auto" data-a="cac" data-v="${c.id}"><span class="orta"><strong>${e(c.ad)}</strong><small>${c.sabit || c.yuzde ? `Haftalık ${P(c.sabit)}, işlerinden %${String(c.yuzde).replace('.', ',')}` : 'Ücret hesabı yok'}</small></span></button>`).join('')}${dugme('Çalışan ekle', 'cyeni', 'tam')}
      <div class="baslik">${iP ? 'Takvim' : 'Bildirim'} ve ses</div>${iP || A.bildirimAcik() ? '' : dugme('Bildirimlere izin ver', 'izin', 'tam')}${alan(iP ? 'Takvim kaç dakika önce uyarsın? (0: uyarmasın)' : 'Randevudan kaç dakika önce haber vereyim? (0: verme)', 'hatirlat', 'type="number" inputmode="numeric"')}${iP ? '' : tik('Sabah günün randevularını bildir', 'sabah') + alan('Sabah bildirimi saati', 'sabahSaat', 'type="time"')}${tik('Sesli komutta cevabı sesli söyle', 'sesli')}
      <div class="baslik">WhatsApp mesajları</div><small>Süslü parantez içindekiler kendiliğinden dolar.</small>${metin('Randevu hatırlatma', 'mHatirlat')}${metin('Epeydir gelmeyene', 'mOzle')}${metin('Borç hatırlatma', 'mBorc')}${alan('Google yorum bağlantın (isteğe bağlı)', 'google', 'type="url" placeholder="https://g.page/r/…"')}${metin('Yorum isteği', 'mYorum')}
      ${dugme('Ayarları kaydet', 'akaydet', 'ana tam')}
      <div class="baslik">Yedek</div><div class="kart"><small>${iP ? 'Kayıtların bu telefonda durur, bize gelmez. <b>Uygulamayı ana ekrandan silersen kayıtlar da silinir.</b> Haftada bir yedek al ve Dosyalar’a (iCloud Drive) kaydet.' : 'Kayıtların bu telefonda durur, bize gelmez. Telefonunun Google yedeği açıksa ona da girebilir. Yine de arada bir yedek al ve Drive’a kaydet; telefon kaybolsa da geri yüklersin.'}</small><div class="izgara">${dugme('Yedek al', 'yedek')}${dugme('Yedekten yükle', 'yedekSec')}${dugme('Excel için kasa', 'csvk')}${dugme('Excel için müşteri', 'csvm')}</div></div>
      ${dugme('Tüm kayıtları sil', 'hepsil', 'sil tam')}<div class="bosken"><div class="imza">Yunus</div>Berber Defterim 1.0<br>Ücretsiz, reklamsız</div>`];
  },
  hform() { return [F.id ? 'Hizmeti düzenle' : 'Yeni hizmet', alan('Ad', 'ad') + `<div class="izgara">${alan('Fiyat (₺)', 'fiyat', 'inputmode="decimal"')}${alan('Süre (dakika)', 'dk', 'type="number" inputmode="numeric"')}</div>` + dugme('Kaydet', 'hkaydet', 'ana tam') + (F.id ? dugme('Hizmeti sil', 'hsil', 'sil tam') : '')]; },
  cform() { return [F.id ? 'Çalışanı düzenle' : 'Yeni çalışan', alan('Ad', 'ad') + `<div class="izgara">${alan('Haftalık sabit (₺)', 'sabit', 'inputmode="decimal"')}${alan('İşlerinden yüzde', 'yuzde', 'inputmode="decimal"')}</div><small>Ücret hesabı tutmayacaksan ikisini de 0 bırak.</small>` + dugme('Kaydet', 'ckaydet', 'ana tam') + (F.id && V.calisan.length > 1 ? dugme('Çalışanı sil', 'csil', 'sil tam') : '')]; },
  kur() { return ['Berber Defterim’e hoş geldin', '<p>Randevu, kasa ve veresiye defterin. Ücretsiz; hesap açman gerekmez, kayıtların bu telefonda kalır.</p>' + alan('Dükkânın adı', 'dukkan') + `<div class="izgara">${alan('Açılış', 'acilis', 'type="time"')}${alan('Kapanış', 'kapanis', 'type="time"')}</div><div class="baslik">Fiyatların (₺)</div><div class="izgara">${V.hizmet.map(h => alan(e(h.ad), 'f_' + h.id, 'inputmode="decimal"')).join('')}</div>` + dugme('Başla', 'kurbit', 'ana tam') + dugme('Yedeğim var, yükle', 'yedekSec', 'tam') + '<div class="bosken"><div class="imza">Yunus</div></div>']; }
};
const kalanYaz = k => k > 0 ? `<div class="uyari" style="margin:12px 0 0">${P(k)} veresiyeye yazılacak</div>` : k < 0 ? `<small>Ücretten ${P(-k)} fazlası bahşiş olarak kasaya girer.</small>` : '';

/* ---- Yardımcı işler ---- */
const rf = o => ({ ad: '', tel: '', m: '', hizmet: '', c: V.calisan[0].id, g: U.gun < bugun() ? bugun() : U.gun, s: '', dk: 30, fiyat: '', not: '', ...o });
const sayi = n => n ? String(n).replace('.', ',') : '';
function musteriAl(ad, tel) { // Aynı adlı ve çelişmeyen numaralı kayıt varsa onu kullanır.
  ad = ad.trim().replace(/\s+/g, ' ');
  let m = V.m.find(x => M.duz(x.ad) === M.duz(ad) && (!tel || !x.tel || M.telefon(x.tel) === M.telefon(tel)));
  if (!m) { m = { id: yeniId(), ad, tel: tel || '', not: '', sohbet: [] }; V.m.push(m); } else if (tel && !m.tel) m.tel = tel;
  return m;
}
const saatSimdi = () => M.saat(M.simdiDk(new Date()));
const kEkle = o => V.k.push({ id: yeniId(), g: bugun(), s: saatSimdi(), yol: 'nakit', ac: '', ...o });
function wa(m, s, o) {
  const t = M.doldur(s, { ad: m.ad, dukkan: V.s.dukkan, ...o });
  if (m.tel) A.whatsapp(M.telefon(m.tel), t); else { tost('Numarası yok, kişiyi kendin seç'); A.paylas(t); }
}
function ayarForm() { return { ...V.s, kapali: V.s.kapali.slice() }; }
function ayarAl() {
  if (!F.acilis || !F.kapanis || M.dk(F.kapanis) <= M.dk(F.acilis)) { tost('Kapanış saati açılıştan sonra olmalı'); return false; }
  if (!!F.molaB !== !!F.molaS || (F.molaB && M.dk(F.molaS) <= M.dk(F.molaB))) { tost('Molanın başını ve sonunu doğru gir'); return false; }
  if (F.google && !/^https:\/\/\S+$/.test(F.google.trim())) { tost('Yorum bağlantısı https:// ile başlamalı'); return false; }
  const h = parseInt(F.hatirlat, 10); V.s = { ...F, google: (F.google || '').trim(), dukkan: F.dukkan.trim(), hatirlat: h > 0 ? Math.min(h, 1440) : 0, sabahSaat: F.sabahSaat || '08:30' }; return true;
}
function rKaydet() {
  const f = F, u = f.fiyat === '' ? 0 : M.tutarOku(f.fiyat), d = parseInt(f.dk, 10);
  if (!f.ad.trim()) return tost('Müşterinin adını yaz');
  if (!f.g || !f.s) return tost('Gün ve saat seç');
  if (u === null) return tost('Ücreti sayı olarak yaz');
  if (!(d >= 5 && d <= 600)) return tost('Süre 5 ile 600 dakika arasında olmalı');
  const y = { id: f.id || yeniId(), g: f.g, s: f.s, dk: d, c: f.c, hizmet: f.hizmet, fiyat: u, not: f.not.trim(), d: 'bekliyor' };
  const yaz = () => {
    const m = f.m && mus(f.m) || musteriAl(f.ad, f.tel.trim()); if (f.tel.trim()) m.tel = f.tel.trim();
    y.m = m.id; y.ad = m.ad; const i = V.r.findIndex(r => r.id === y.id); if (i < 0) V.r.push(y); else V.r[i] = y;
    if (kaydet('Randevu yazıldı: ' + M.gunAdi(y.g, bugun()) + ' ' + y.s)) { U.tab = 'randevu'; U.gun = y.g; kapa(); }
  };
  const c = M.cakisan(V, y), gec = y.g < bugun() || (y.g === bugun() && M.dk(y.s) < M.simdiDk(new Date()));
  if (c) sor(`${c.s} saatinde ${c.ad} var, bu randevuyla çakışıyor.`, 'Yine de yaz', yaz);
  else if (gec && !f.id) sor('Bu saat geçmişte kalıyor.', 'Yine de yaz', yaz); else yaz();
}
function csv(l) { return '\ufeff' + l.map(r => r.map(x => { x = String(x ?? ''); if (/^[=+\-@]/.test(x) && !/^[+\-]?[\d\s,]+$/.test(x)) x = "'" + x; return '"' + x.replace(/"/g, '""') + '"'; }).join(';')).join('\r\n'); }
function cevapla(s) { F.cevap = s; sayfa(); if (V.s.sesli) A.seslendir(s.replace(/₺/g, 'lira')); }
function uygula(s) {
  F = { soz: s, cevap: '' }; if (!s.trim()) return cevapla('Bir şey duyamadım. Tekrar dene.');
  const k = M.komut(s, V, new Date()), B = bugun(), gad = g => buyuk(M.gunAdi(g, B));
  const cok = k.adaylar && k.adaylar.length > 1;
  if (cok && ['borcSor', 'not', 'tahsil', 'gelir'].includes(k.tur)) return cevapla('Birden çok kişi var: ' + k.adaylar.slice(0, 5).map(m => m.ad).join(', ') + '. Soyadıyla söyle.');
  const kisi = cok ? { ad: s && k.ad.split(' ')[0], m: '' } : { ad: k.ad, m: k.m ? k.m.id : '' };
  switch (k.tur) {
    case 'randevu': { const h = k.hizmet; return ac('rform', rf({ ...kisi, tel: !cok && k.m ? k.m.tel : '', g: k.g, s: k.s || '', hizmet: h ? h.ad : '', dk: h ? h.dk : 30, fiyat: sayi(k.tutar ?? (h && h.fiyat)) })); }
    case 'borc': return ac('bform', { t: 'borc', ...kisi, tutar: sayi(k.tutar), ac: '' });
    case 'tahsil': return ac('bform', { t: 'tahsil', ...kisi, tutar: sayi(k.tutar), yol: 'nakit' });
    case 'gelir': case 'gider': return ac('kform', { t: k.tur, tutar: sayi(k.tutar), ac: k.ac || '', g: B, yol: 'nakit' });
    case 'not': return sor(`${k.m.ad} kartına yazılsın mı?\n“${k.metin}”`, 'Yaz', () => { k.m.sohbet.push({ g: B, y: k.metin }); kaydet(); cevapla('Not alındı.'); });
    case 'iptal': return sor(`${k.r.ad}, ${M.gunAdi(k.r.g, B)} ${k.r.s} randevusu silinsin mi?`, 'Sil', () => { V.r = V.r.filter(r => r !== k.r); kaydet(); cevapla('Randevu silindi.'); }, 1);
    case 'kazanc': { const o = M.ozet(V, k.a, k.b); return cevapla(`${buyuk(k.ad)} kasaya ${P(o.giren)} girdi, ${P(o.cikan)} çıktı. Cebe kalan ${P(o.kalan)}.`); }
    case 'borcSor': { const b = M.borc(V, k.m.id); return cevapla(b > 0 ? `${k.m.ad}: ${P(b)} borcu var.` : `${k.m.ad}: borcu yok.`); }
    case 'borcListe': { const l = M.borclular(V); return cevapla(l.length ? `Toplam ${P(M.topla(l.map(x => x.tutar)))} alacağın var.\n` + l.slice(0, 5).map(x => x.m.ad + ' ' + P(x.tutar)).join('\n') : 'Kimsenin borcu yok.'); }
    case 'sirada': { const n = M.simdiDk(new Date()), r = V.r.filter(r => r.d === 'bekliyor' && (r.g > B || (r.g === B && M.dk(r.s) + r.dk > n))).sort((x, y) => (x.g + x.s).localeCompare(y.g + y.s))[0]; return cevapla(r ? `Sırada ${r.ad} var. ${gad(r.g)} ${r.s}${r.hizmet ? ', ' + r.hizmet : ''}.` : 'Bekleyen randevu yok.'); }
    case 'bosSor': { const l = M.bosAralik(V, k.g, V.calisan[0].id, new Date()); return cevapla(l.length ? `${gad(k.g)} boş saatler${V.calisan.length > 1 ? ' (' + V.calisan[0].ad + ')' : ''}: ` + l.map(x => M.saat(x[0]) + '–' + M.saat(x[1])).join(', ') : `${gad(k.g)} boş saat yok.`); }
    case 'gunSor': { const l = M.gunun(V, k.g).filter(r => r.d === 'bekliyor'); return cevapla(l.length ? `${gad(k.g)} ${l.length} randevu var.\n` + l.map(r => r.s + ' ' + r.ad).join('\n') : `${gad(k.g)} bekleyen randevu yok.`); }
    case 'gelmeyen': return ac('gelmeyen', {});
    case 'yok': return cevapla(k.mesaj);
    default: return cevapla('Bunu anlayamadım. Aşağıdaki örnekler gibi söylemeyi dene.');
  }
}

/* ---- Düğmeler ---- */
const D = {
  tab: d => { U.tab = d.v; if (d.v === 'randevu') U.gun = bugun(); if (d.v === 'kasa') U.kg = bugun(); ciz(); $('#g').scrollTop = 0; },
  gun: d => { U.gun = d.v; ciz(); }, hafta: d => { U.gun = M.gunEkle(U.gun, +d.v); ciz(); }, cal: d => { U.cal = d.v; ciz(); },
  don: d => { U.don = d.v; ciz(); },
  kgit: d => { if (U.don === 'ay') { const x = M.gunTarih(U.kg); U.kg = M.gunStr(new Date(x.getFullYear(), x.getMonth() + +d.v, 1, 12)); } else U.kg = M.gunEkle(U.kg, d.v * (U.don === 'hafta' ? 7 : 1)); ciz(); },
  kapa, hayir: () => { $('#p2').hidden = true; onayIs = null; }, evet: () => { const i = onayIs; D.hayir(); i && i(); },
  ryeni: d => ac('rform', rf({ s: d.s || '', c: U.cal || V.calisan[0].id })), rac: d => ac('rdetay', { id: d.v }), rkaydet: rKaydet,
  rduzen: () => { const r = ran(F.id); ac('rform', { ...r, tel: mus(r.m)?.tel || '', m: mus(r.m) ? r.m : '', fiyat: sayi(r.fiyat) }); },
  rsil: () => { const r = ran(F.id), p = V.k.some(k => k.r === r.id); sor('Randevu silinsin mi?' + (p ? '\nBu randevunun kasa ve veresiye kayıtları da silinir.' : ''), 'Sil', () => { V.r = V.r.filter(x => x !== r); V.k = V.k.filter(k => k.r !== r.id); kaydet('Randevu silindi'); kapa(); }, 1); },
  gelmedi: () => { ran(F.id).d = 'gelmedi'; kaydet(); sayfa(); ciz(); },
  rgeri: () => { const r = ran(F.id), is = () => { V.k = V.k.filter(k => k.r !== r.id); r.d = 'bekliyor'; kaydet(); sayfa(); ciz(); }; V.k.some(k => k.r === r.id) ? sor('Bu randevunun kasa ve veresiye kayıtları silinecek.', 'Geri al', is, 1) : is(); },
  geldi: () => { const r = ran(F.id); ac('odeme', { id: r.id, ucret: sayi(r.fiyat), alinan: sayi(r.fiyat), yol: 'nakit', sohbet: '' }); },
  hepBorc: () => { F.alinan = '0'; F.elle = 1; sayfa(); },
  okaydet: () => {
    const u = F.ucret === '' ? 0 : M.tutarOku(F.ucret), a = F.alinan === '' ? 0 : M.tutarOku(F.alinan), r = ran(F.id); if (u === null || a === null) return tost('Tutarı sayı olarak yaz');
    const m = mus(r.m) || musteriAl(r.ad, ''); r.m = m.id; r.fiyat = u; r.d = 'geldi'; const ac = r.ad + (r.hizmet ? ', ' + r.hizmet : ''), o = { g: r.g > bugun() ? bugun() : r.g, r: r.id, m: m.id, ac };
    if (a > 0) kEkle({ ...o, t: 'gelir', tutar: a, yol: F.yol }); if (u > a) kEkle({ ...o, t: 'borc', tutar: M.yuvar(u - a) });
    if (F.sohbet.trim()) m.sohbet.push({ g: bugun(), y: F.sohbet.trim() }); if (kaydet('Kaydedildi')) kapa();
  },
  rwa: () => { const r = ran(F.id); wa(mus(r.m) || r, V.s.mHatirlat, { tarih: M.gunAdi(r.g, bugun()), saat: r.s }); },
  takvim: () => ac('takvim', { l: [F.id] }), takGun: () => ac('takvim', { l: M.gunun(V, U.gun).filter(r => r.d === 'bekliyor' && (V.calisan.length < 2 || !U.cal || r.c === U.cal)).map(r => r.id) }),
  tkIphone: () => { const l = F.l.map(ran).filter(Boolean); A.yedekle(M.ics(l, V.s.hatirlat, new Date()), 'randevu-' + l[0].g + '.ics', 'text/calendar'); },
  tkGoogle: () => { const r = ran(F.l[0]); A.googleTakvim(r.ad + (r.hizmet ? ' · ' + r.hizmet : ''), M.randevuArasi(r).join('/'), r.not); },
  yol: d => { F.yol = d.v; sayfa(); }, fcal: d => { F.c = d.v; sayfa(); }, ssec: d => { F.s = d.v; sayfa(); },
  hsec: d => { const h = V.hizmet.find(x => x.id === d.v); F.hizmet = h.ad; F.dk = h.dk; F.fiyat = sayi(h.fiyat); sayfa(); },
  msec: d => { const m = mus(d.v); F.m = m.id; F.ad = m.ad; if (Y === 'rform') F.tel = m.tel; sayfa(); },
  bosPaylas: () => {
    const c = U.cal || V.calisan[0].id, sure = Math.min(...V.hizmet.map(h => h.dk), 30), g0 = U.gun < bugun() ? bugun() : U.gun; let t = '';
    for (let i = 0; i < 3; i++) { const g = M.gunEkle(g0, i), l = M.bosSaatler(V, g, sure, c, new Date()); if (l.length) t += '\n' + buyuk(M.gunAdi(g, bugun())) + ': ' + l.join(', '); }
    t ? A.paylas((V.s.dukkan ? V.s.dukkan + ' ' : '') + 'boş saatler' + t + '\nUygun olanı yazmanız yeterli.') : tost('Önümüzdeki üç günde boş saat yok');
  },
  myeni: () => ac('mform', { ad: '', tel: '', not: '' }), rehber: () => A.rehber(), mac: d => ac('mkart', { id: d.v, sohbet: '' }), mduzen: () => ac('mform', { ...mus(F.id) }),
  mkaydet: () => {
    if (!F.ad.trim()) return tost('Müşterinin adını yaz'); let m = F.id && mus(F.id);
    if (m) { m.ad = F.ad.trim(); m.tel = F.tel.trim(); m.not = F.not.trim(); V.r.forEach(r => { if (r.m === m.id) r.ad = m.ad; }); }
    else { const a = V.m.length; m = musteriAl(F.ad, F.tel.trim()); if (V.m.length === a) tost('Bu müşteri zaten vardı'); if (F.not.trim()) m.not = F.not.trim(); }
    if (kaydet()) { ac('mkart', { id: m.id, sohbet: '' }); ciz(); }
  },
  msil: () => { const m = mus(F.id), b = M.borc(V, m.id); sor(`${m.ad} silinsin mi?${b > 0 ? '\n' + P(b) + ' veresiye borcu da defterden çıkar.' : ''}\nKonuşma notları ve bekleyen randevuları silinir, kasaya giren para değişmez.`, 'Sil', () => { V.m = V.m.filter(x => x !== m); V.r = V.r.filter(r => !(r.m === m.id && r.d === 'bekliyor')); V.k = V.k.filter(k => !(k.m === m.id && k.t === 'borc')); kaydet('Müşteri silindi'); kapa(); }, 1); },
  mran: () => { const m = mus(F.id), s = V.r.filter(r => r.m === m.id && r.hizmet).sort((a, b) => b.g.localeCompare(a.g))[0], h = s && V.hizmet.find(x => x.ad === s.hizmet); ac('rform', rf({ m: m.id, ad: m.ad, tel: m.tel, g: bugun(), hizmet: h ? h.ad : '', dk: h ? h.dk : 30, fiyat: sayi(h && h.fiyat) })); },
  tel: () => A.ara(mus(F.id).tel), mwa: () => { const m = mus(F.id); A.whatsapp(M.telefon(m.tel), ''); },
  msessiz: () => { const m = mus(F.id); m.sessiz = !m.sessiz; kaydet(); },
  sekle: () => { if (!F.sohbet.trim()) return tost('Önce notu yaz'); mus(F.id).sohbet.push({ g: bugun(), y: F.sohbet.trim() }); F.sohbet = ''; kaydet('Not eklendi'); sayfa(); },
  ssil: d => sor('Bu not silinsin mi?', 'Sil', () => { mus(F.id).sohbet.splice(+d.v, 1); kaydet(); sayfa(); }, 1),
  yorum: d => { const m = mus(d.v); m && wa(m, V.s.mYorum, { link: V.s.google }); },
  gelmeyen: () => ac('gelmeyen', {}), gwa: d => { const m = mus(d.v); m.sus = M.gunEkle(bugun(), 14); kaydet(); wa(m, V.s.mOzle, {}); sayfa(); }, gsus: d => { mus(d.v).sus = M.gunEkle(bugun(), 14); kaydet('14 gün hatırlatmayacağım'); sayfa(); },
  kyeni: d => ac('kform', { t: d.v, tutar: '', ac: '', g: U.don === 'gun' ? U.kg : bugun(), yol: 'nakit' }),
  kac: d => { const k = V.k.find(x => x.id === d.v); ac('kform', { ...k, tutar: sayi(k.tutar) }); },
  kkaydet: () => {
    const t = M.tutarOku(F.tutar); if (!t) return tost('Tutarı sayı olarak yaz'); if (!F.g) return tost('Gün seç');
    const o = { t: F.t, tutar: t, ac: F.ac.trim(), g: F.g, yol: F.yol }; if (F.c) o.c = F.c;
    if (F.id) Object.assign(V.k.find(k => k.id === F.id), o); else kEkle(o); if (kaydet('Kaydedildi')) kapa();
  },
  ksil: () => sor('Bu kayıt silinsin mi?', 'Sil', () => { V.k = V.k.filter(k => k.id !== F.id); kaydet('Kayıt silindi'); kapa(); }, 1),
  cOde: d => { const c = cal(d.v); ac('kform', { t: 'gider', c: c.id, tutar: sayi(+d.t), ac: c.ad + ' haftalık ödeme', g: d.g, yol: 'nakit' }); },
  byeni: () => ac('bform', { t: 'borc', ad: '', m: '', tutar: '', ac: '' }), bac: d => ac('bkart', { id: d.v }), bekle: () => { const m = mus(F.id); ac('bform', { t: 'borc', ad: m.ad, m: m.id, tutar: '', ac: '' }); },
  btahsil: () => { const m = mus(F.id); ac('bform', { t: 'tahsil', ad: m.ad, m: m.id, tutar: sayi(M.borc(V, m.id)), yol: 'nakit' }); },
  bkaydet: () => {
    const t = M.tutarOku(F.tutar); if (!F.ad.trim()) return tost('Müşterinin adını yaz'); if (!t) return tost('Tutarı sayı olarak yaz');
    if (F.t === 'tahsil' && t > M.borc(V, F.m)) return tost('Borcundan fazla: en çok ' + P(M.borc(V, F.m)));
    const m = F.m && mus(F.m) || musteriAl(F.ad, ''); kEkle({ t: F.t, m: m.id, tutar: t, yol: F.yol || 'nakit', ac: m.ad + (F.ac && F.ac.trim() ? ', ' + F.ac.trim() : '') });
    if (kaydet(F.t === 'tahsil' ? 'Ödeme alındı' : 'Veresiyeye yazıldı')) { ciz(); ac('bkart', { id: m.id }); }
  },
  bwa: () => { const m = mus(F.id); wa(m, V.s.mBorc, { tutar: P(M.borc(V, m.id)) }); },
  mik: () => { ac('ses', { soz: '', cevap: '' }); A.dinle(); }, dinle: () => { A.sus(); A.dinle(); }, uygula: () => uygula(F.soz),
  ayar: () => ac('ayar', ayarForm()), kapali: d => { const i = F.kapali.indexOf(+d.v); i < 0 ? F.kapali.push(+d.v) : F.kapali.splice(i, 1); sayfa(); },
  akaydet: () => { if (ayarAl() && kaydet('Ayarlar kaydedildi')) kapa(); }, izin: () => A.bildirimIzni(),
  hac: d => altAyar('hform', V.hizmet.find(h => h.id === d.v), h => ({ ...h, fiyat: sayi(h.fiyat) })), hyeni: () => altAyar('hform', { ad: '', fiyat: '', dk: 30 }),
  cac: d => altAyar('cform', cal(d.v), c => ({ ...c, sabit: sayi(c.sabit), yuzde: sayi(c.yuzde) })), cyeni: () => altAyar('cform', { ad: '', sabit: '', yuzde: '' }),
  hkaydet: () => { const p = F.fiyat === '' ? 0 : M.tutarOku(F.fiyat), d = parseInt(F.dk, 10); if (!F.ad.trim()) return tost('Hizmetin adını yaz'); if (p === null) return tost('Fiyatı sayı olarak yaz'); if (!(d >= 5 && d <= 600)) return tost('Süre 5 ile 600 dakika arasında olmalı'); listeYaz(V.hizmet, { id: F.id || yeniId(), ad: F.ad.trim(), fiyat: p, dk: d }); },
  hsil: () => { V.hizmet.length < 2 ? tost('En az bir hizmet kalmalı') : sor('Hizmet silinsin mi? Eski randevular değişmez.', 'Sil', () => { V.hizmet = V.hizmet.filter(h => h.id !== F.id); kaydet(); ac('ayar', ayarForm()); }, 1); },
  ckaydet: () => { const s = F.sabit === '' ? 0 : M.tutarOku(F.sabit), y = F.yuzde === '' ? 0 : M.tutarOku(F.yuzde); if (!F.ad.trim()) return tost('Çalışanın adını yaz'); if (s === null || y === null || y > 100) return tost('Ücreti ve yüzdeyi kontrol et'); listeYaz(V.calisan, { id: F.id || yeniId(), ad: F.ad.trim(), sabit: s, yuzde: y }); },
  csil: () => sor('Çalışan silinsin mi? Bekleyen randevuları ilk çalışana geçer.', 'Sil', () => { V.calisan = V.calisan.filter(c => c.id !== F.id); V.r.forEach(r => { if (r.c === F.id && r.d === 'bekliyor') r.c = V.calisan[0].id; }); kaydet(); ac('ayar', ayarForm()); }, 1),
  yedek: () => A.yedekle(JSON.stringify(V), 'berber-defterim-' + bugun() + '.json', 'application/json'), yedekSec: () => A.yedekSec(),
  csvk: () => A.yedekle(csv([['Gün', 'Saat', 'Tür', 'Açıklama', 'Tutar', 'Ödeme']].concat(sirala(V.k.slice()).map(k => [k.g, k.s, TUR[k.t], k.ac, String(k.tutar).replace('.', ','), k.t === 'borc' ? '' : k.yol]))), 'kasa-' + bugun() + '.csv', 'text/csv'),
  csvm: () => A.yedekle(csv([['Ad', 'Telefon', 'Son geliş', 'Borç', 'Not']].concat(V.m.map(m => [m.ad, m.tel, M.ziyaret(V, m.id).son || '', String(Math.max(0, M.borc(V, m.id))).replace('.', ','), m.not]))), 'musteriler-' + bugun() + '.csv', 'text/csv'),
  hepsil: () => sor('Müşteriler, randevular, kasa ve veresiye tamamen silinir. Yedeğin yoksa geri gelmez.', 'Hepsini sil', () => { V = M.bos(); kaydet('Tüm kayıtlar silindi'); kapa(); kurulum(); }, 1),
  kurbit: () => {
    if (!F.acilis || !F.kapanis || M.dk(F.kapanis) <= M.dk(F.acilis)) return tost('Kapanış saati açılıştan sonra olmalı');
    const p = V.hizmet.map(h => F['f_' + h.id] ? M.tutarOku(F['f_' + h.id]) : 0); if (p.includes(null)) return tost('Fiyatları sayı olarak yaz');
    V.hizmet.forEach((h, i) => h.fiyat = p[i]); Object.assign(V.s, { dukkan: F.dukkan.trim(), acilis: F.acilis, kapanis: F.kapanis }); V.kuruldu = true; if (kaydet()) { kapa(); A.bildirimIzni(); }
  }
};
// Alt forma geçmeden önce ayarlarda yazılanlar kaybolmasın.
function altAyar(ad, o, f) { if (ayarAl()) { kaydet(); ac(ad, f ? f(o) : o); } }
function listeYaz(l, o) { const i = l.findIndex(x => x.id === o.id); if (i < 0) l.push(o); else l[i] = o; if (kaydet('Kaydedildi')) ac('ayar', ayarForm()); }
function kurulum() { ac('kur', { dukkan: '', acilis: '09:00', kapanis: '20:00' }); }

document.addEventListener('click', x => {
  const b = x.target.closest('[data-a]'); if (b) return D[b.dataset.a](b.dataset);
  if (x.target.id === 'p1' && ['rdetay', 'mkart', 'bkart', 'gelmeyen', 'ses'].includes(Y)) kapa();
});
document.addEventListener('input', x => {
  const t = x.target, f = t.dataset.f; if (t.id === 'ara') { U.ara = t.value; $('#ml').innerHTML = mListe(); return; }
  if (!f) return; F[f] = t.type === 'checkbox' ? t.checked : t.value;
  if (f === 'ad' && $('#on')) { F.m = ''; $('#on').innerHTML = oneri(); }
  if (Y === 'odeme' && (f === 'ucret' || f === 'alinan')) {
    if (f === 'alinan') F.elle = 1; else if (!F.elle) { F.alinan = F.ucret; $('[data-f=alinan]').value = F.ucret; }
    const u = M.tutarOku(F.ucret), a = M.tutarOku(F.alinan); $('#kal').innerHTML = u !== null && a !== null ? kalanYaz(M.yuvar(u - a)) : '';
  }
});
document.addEventListener('change', x => { if (Y === 'rform' && ['g', 'dk'].includes(x.target.dataset.f)) $('#bs').innerHTML = bosListe(); });
document.addEventListener('keydown', x => { if (x.key === 'Enter' && x.target.dataset.f === 'soz') uygula(F.soz); });

/* ---- Telefonun çağırdıkları ---- */
window.geri = () => { if (!$('#p2').hidden) { D.hayir(); return true; } if (Y === 'kur') return false; if (Y === 'hform' || Y === 'cform') { ac('ayar', ayarForm()); return true; } if (Y) { kapa(); return true; } if (U.tab !== 'randevu') { D.tab({ v: 'randevu' }); return true; } return false; };
window.uyan = () => { if (U.son !== bugun()) { if (U.gun === U.son) U.gun = bugun(); if (U.kg === U.son) U.kg = bugun(); U.son = bugun(); } if (!Y) ciz(); };
window.sesGeldi = s => { if (Y === 'ses') uygula(s); };
window.kisiGeldi = (ad, tel) => { ac('mform', { ad, tel, not: '' }); };
window.izinGeldi = () => { if (Y === 'ayar') sayfa(); };
window.yedekGeldi = s => {
  let v = null; try { v = M.duzelt(JSON.parse(s)); } catch (x) {}
  if (!v) return tost('Bu dosya Berber Defterim yedeği değil');
  const o = v.m.length + ' müşteri, ' + v.r.length + ' randevu, ' + v.k.length + ' kasa kaydı var.';
  sor('Yedekte ' + o + (V.m.length || V.r.length || V.k.length ? '\nTelefondaki şimdiki kayıtların yerine geçecek.' : ''), 'Yükle', () => { V = v; bozuk = false; if (kaydet('Yedek yüklendi')) kapa(); }, 1);
};
ciz(); if (!bozuk) { if (!V.kuruldu) kurulum(); else A.bildirimKur(JSON.stringify(M.bildirimler(V, new Date()))); }
