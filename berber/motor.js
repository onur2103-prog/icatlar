// Berber Defterim: ekrandan bağımsız kurallar ve hesaplar. Test: node test/test.js
(function (kok) {
'use strict';
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const iki = n => String(n).padStart(2, '0');
const kucuk = s => String(s || '').toLocaleLowerCase('tr-TR');
// Arama ve eşleştirme için harf işaretlerini kaldırır.
const duz = s => kucuk(s).replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
const yuvar = n => Math.round(n * 100) / 100;
const topla = a => yuvar(a.reduce((x, y) => x + y, 0));

const gunStr = d => d.getFullYear() + '-' + iki(d.getMonth() + 1) + '-' + iki(d.getDate());
const gunTarih = s => { const [y, a, g] = s.split('-').map(Number); return new Date(y, a - 1, g, 12); };
const gunEkle = (s, n) => { const d = gunTarih(s); d.setDate(d.getDate() + n); return gunStr(d); };
const gunFark = (a, b) => Math.round((gunTarih(b) - gunTarih(a)) / 86400000);
const haftaBasi = s => gunEkle(s, -((gunTarih(s).getDay() + 6) % 7));
const dk = s => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
const saat = n => iki(Math.floor(n / 60)) + ':' + iki(n % 60);
const simdiDk = d => d.getHours() * 60 + d.getMinutes();

function bos() {
  return {
    surum: 1, kuruldu: false,
    s: { dukkan: '', acilis: '09:00', kapanis: '20:00', molaB: '', molaS: '', kapali: [0], hatirlat: 15, sabah: true, sabahSaat: '08:30', sesli: true, google: '',
      mHatirlat: 'Merhaba {ad}, {tarih} saat {saat} randevunuzu hatırlatmak isteriz. {dukkan}',
      mOzle: 'Merhaba {ad}, bir süredir görüşemedik. Uygun olduğunuz bir gün bekleriz. {dukkan}',
      mBorc: 'Merhaba {ad}, defterimizde {tutar} açık hesabınız görünüyor. Müsait olduğunuzda uğramanız yeterli. {dukkan}',
      mYorum: 'Merhaba {ad}, bizi tercih ettiğiniz için teşekkürler. Düşüncenizi buraya yazarsanız seviniriz: {link} {dukkan}' },
    hizmet: [{ id: 'h1', ad: 'Saç', fiyat: 0, dk: 30 }, { id: 'h2', ad: 'Sakal', fiyat: 0, dk: 20 }, { id: 'h3', ad: 'Saç + sakal', fiyat: 0, dk: 45 }, { id: 'h4', ad: 'Çocuk', fiyat: 0, dk: 30 }],
    calisan: [{ id: 'usta', ad: 'Usta', sabit: 0, yuzde: 0 }],
    m: [], r: [], k: []
  };
}
// Yedekten gelen veriyi denetler; tanımadığı dosyayı kabul etmez.
function duzelt(v) {
  if (!v || typeof v !== 'object' || !['m', 'r', 'k', 'hizmet', 'calisan'].every(a => Array.isArray(v[a]))) return null;
  const b = bos(), tut = n => Number.isFinite(+n) && +n > 0 ? yuvar(+n) : 0, gun = /^\d{4}-\d\d-\d\d$/, st = /^\d\d:\d\d$/;
  const id = x => x && typeof x.id === 'string' && /^\w+$/.test(x.id);
  const s = Object.assign(b.s, v.s && typeof v.s === 'object' ? v.s : {});
  if (!st.test(s.acilis) || !st.test(s.kapanis) || dk(s.kapanis) <= dk(s.acilis)) { s.acilis = '09:00'; s.kapanis = '20:00'; }
  if (!st.test(s.molaB) || !st.test(s.molaS)) s.molaB = s.molaS = '';
  if (!st.test(s.sabahSaat)) s.sabahSaat = '08:30';
  if (!Array.isArray(s.kapali)) s.kapali = [];
  s.hatirlat = Math.max(0, +s.hatirlat || 0);
  const cal = v.calisan.filter(id).map(c => ({ ...c, ad: String(c.ad || 'Usta'), sabit: tut(c.sabit), yuzde: Math.min(100, tut(c.yuzde)) }));
  return {
    surum: 1, kuruldu: true, s,
    hizmet: v.hizmet.filter(id).map(h => ({ ...h, ad: String(h.ad || ''), fiyat: tut(h.fiyat), dk: Math.min(600, Math.max(5, Math.round(+h.dk) || 30)) })),
    calisan: cal.length ? cal : b.calisan,
    m: v.m.filter(id).map(m => ({ ...m, ad: String(m.ad || '?'), tel: String(m.tel || ''), not: String(m.not || ''), sohbet: Array.isArray(m.sohbet) ? m.sohbet.filter(x => x && gun.test(x.g)).map(x => ({ g: x.g, y: String(x.y || '') })) : [] })),
    r: v.r.filter(r => id(r) && gun.test(r.g) && st.test(r.s)).map(r => ({ ...r, ad: String(r.ad || '?'), hizmet: String(r.hizmet || ''), not: String(r.not || ''), fiyat: tut(r.fiyat), dk: Math.min(600, Math.max(5, Math.round(+r.dk) || 30)), d: ['bekliyor', 'geldi', 'gelmedi'].includes(r.d) ? r.d : 'bekliyor' })),
    k: v.k.filter(k => id(k) && gun.test(k.g) && ['gelir', 'gider', 'borc', 'tahsil'].includes(k.t)).map(k => ({ ...k, tutar: tut(k.tutar), s: st.test(k.s) ? k.s : '12:00', ac: String(k.ac || ''), yol: k.yol === 'kart' ? 'kart' : 'nakit' }))
  };
}

const gunun = (V, g) => V.r.filter(r => r.g === g).sort((a, b) => dk(a.s) - dk(b.s));
const doluMu = r => r.d !== 'gelmedi';
function cakisan(V, y) {
  const b = dk(y.s), s = b + y.dk;
  return V.r.find(r => r.id !== y.id && r.g === y.g && r.c === y.c && doluMu(r) && dk(r.s) < s && dk(r.s) + r.dk > b) || null;
}
// Bir çalışanın o günkü boş aralıkları (dakika çiftleri).
function bosAralik(V, g, c, simdi) {
  if (V.s.kapali.includes(gunTarih(g).getDay())) return [];
  let bas = dk(V.s.acilis); const son = dk(V.s.kapanis);
  if (simdi) {
    const bugun = gunStr(simdi);
    if (g < bugun) return [];
    if (g === bugun) bas = Math.max(bas, Math.ceil(simdiDk(simdi) / 5) * 5);
  }
  const dolu = V.r.filter(r => r.g === g && r.c === c && doluMu(r)).map(r => [dk(r.s), dk(r.s) + r.dk]);
  if (V.s.molaB && V.s.molaS && dk(V.s.molaS) > dk(V.s.molaB)) dolu.push([dk(V.s.molaB), dk(V.s.molaS)]);
  dolu.sort((a, b) => a[0] - b[0]);
  const l = [];
  for (const [b, s] of dolu) { if (b > bas) l.push([bas, Math.min(b, son)]); bas = Math.max(bas, s); if (bas >= son) break; }
  if (bas < son) l.push([bas, son]);
  return l.filter(a => a[1] - a[0] >= 10);
}
function bosSaatler(V, g, sure, c, simdi) {
  const l = [];
  for (const [b, s] of bosAralik(V, g, c, simdi)) for (let t = Math.ceil(b / 30) * 30; t + sure <= s; t += 30) l.push(saat(t));
  return l;
}

const borc = (V, id) => yuvar(V.k.reduce((t, k) => k.m !== id ? t : k.t === 'borc' ? t + k.tutar : k.t === 'tahsil' ? t - k.tutar : t, 0));
function borclular(V) {
  const t = {};
  for (const k of V.k) if (k.m && (k.t === 'borc' || k.t === 'tahsil')) t[k.m] = yuvar((t[k.m] || 0) + (k.t === 'borc' ? k.tutar : -k.tutar));
  return V.m.filter(m => t[m.id] > 0).map(m => ({ m, tutar: t[m.id] })).sort((a, b) => b.tutar - a.tutar);
}
function ozet(V, a, b) {
  const l = V.k.filter(k => k.g >= a && k.g <= b), giren = l.filter(k => k.t === 'gelir' || k.t === 'tahsil'), cikan = l.filter(k => k.t === 'gider');
  const T = x => topla(x.map(k => k.tutar)), g = T(giren), c = T(cikan);
  return { giren: g, cikan: c, kalan: yuvar(g - c), nakit: T(giren.filter(k => k.yol !== 'kart')), kart: T(giren.filter(k => k.yol === 'kart')), veresiye: T(l.filter(k => k.t === 'borc')), is: V.r.filter(r => r.d === 'geldi' && r.g >= a && r.g <= b).length };
}
function calisanHafta(V, c, g) {
  const a = haftaBasi(g), b = gunEkle(a, 6);
  const is = V.r.filter(r => r.c === c.id && r.d === 'geldi' && r.g >= a && r.g <= b), ciro = topla(is.map(r => r.fiyat));
  const hak = yuvar((c.sabit || 0) + ciro * (c.yuzde || 0) / 100);
  const odenen = topla(V.k.filter(k => k.t === 'gider' && k.c === c.id && k.g >= a && k.g <= b).map(k => k.tutar));
  return { a, b, adet: is.length, ciro, hak, odenen, kalan: yuvar(hak - odenen) };
}
function ziyaret(V, id) {
  const g = [...new Set(V.r.filter(r => r.m === id && r.d === 'geldi').map(r => r.g))].sort();
  const ara = g.slice(1).map((x, i) => gunFark(g[i], x)).sort((a, b) => a - b);
  const o = ara.length >> 1, ritim = ara.length < 2 ? null : ara.length % 2 ? ara[o] : Math.round((ara[o - 1] + ara[o]) / 2);
  return { gunler: g, son: g[g.length - 1] || null, ritim };
}
// Kendi sıklığını 3 günden fazla geçirenler; sıklığı bilinmeyende 30 gün esas alınır.
function gelmeyenler(V, bugun) {
  const l = [];
  for (const m of V.m) {
    if (m.sessiz || (m.sus && m.sus > bugun)) continue;
    const z = ziyaret(V, m.id);
    if (!z.son || V.r.some(r => r.m === m.id && r.d === 'bekliyor' && r.g >= bugun)) continue;
    const gun = gunFark(z.son, bugun), gec = gun - (z.ritim || 30) - 3;
    if (gec > 0) l.push({ m, gun, ritim: z.ritim, gec });
  }
  return l.sort((a, b) => b.gec - a.gec);
}
function telefon(t) {
  let n = String(t || '').replace(/\D/g, '');
  if (n.startsWith('00')) n = n.slice(2);
  else if (/^\s*\+/.test(t)) return n;
  if (n.length === 11 && n[0] === '0') return '90' + n.slice(1);
  if (n.length === 10 && n[0] === '5') return '90' + n;
  return n;
}
const para = n => (n < 0 ? '−' : '') + Math.abs(yuvar(n)).toLocaleString('tr-TR', { minimumFractionDigits: Number.isInteger(yuvar(n)) ? 0 : 2, maximumFractionDigits: 2 }) + ' ₺';
// "1.240", "1240,50", "1.240,50" biçimlerini anlar; geçersizse null.
function tutarOku(s) {
  s = String(s).replace(/[₺\s]|tl$/gi, '');
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) s = s.replace(/\./g, '');
  s = s.replace(',', '.');
  return /^\d+(\.\d{1,2})?$/.test(s) && +s < 1e8 ? +s : null;
}
const doldur = (s, o) => s.replace(/\{(\w+)\}/g, (_, a) => o[a] ?? '').replace(/ {2,}/g, ' ').trim();
function gunAdi(g, bugun) {
  const f = gunFark(bugun, g), d = gunTarih(g);
  if (f === 0) return 'bugün'; if (f === 1) return 'yarın'; if (f === -1) return 'dün';
  return d.getDate() + ' ' + AYLAR[d.getMonth()] + ' ' + GUNLER[d.getDay()];
}
function bildirimler(V, simdi) {
  const l = [], an = simdi.getTime(), bugun = gunStr(simdi), zaman = (g, d) => { const x = gunTarih(g); x.setHours(Math.floor(d / 60), d % 60, 0, 0); return x.getTime(); };
  if (V.s.hatirlat > 0) for (const r of V.r) if (r.d === 'bekliyor' && r.g >= bugun) {
    const z = zaman(r.g, dk(r.s)) - V.s.hatirlat * 60000;
    if (z > an) l.push({ z, b: r.s + ' · ' + r.ad, y: [r.hizmet, r.not].filter(Boolean).join(' · ') || 'Randevusu yaklaşıyor' });
  }
  if (V.s.sabah) for (let i = 0; i < 14; i++) {
    const g = gunEkle(bugun, i), z = zaman(g, dk(V.s.sabahSaat)), r = gunun(V, g).filter(x => x.d === 'bekliyor');
    if (z > an && r.length) l.push({ z, b: 'Bugün ' + r.length + ' randevun var', y: 'İlki ' + r[0].s + ' · ' + r[0].ad });
  }
  return l.sort((a, b) => a.z - b.z).slice(0, 200);
}

/* ---------- Komut anlama ---------- */
const SAYI = { sifir: 0, bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, kirk: 40, elli: 50, altmis: 60, yetmis: 70, seksen: 80, doksan: 90, yuz: 100, bin: 1000 };
const EKLI = { bire: 1, birde: 1, biri: 1, ikiye: 2, ikide: 2, ikiyi: 2, uce: 3, ucte: 3, ucu: 3, dorde: 4, dortte: 4, dordu: 4, bese: 5, beste: 5, besi: 5, altiya: 6, altida: 6, altiyi: 6, yediye: 7, yedide: 7, yediyi: 7, sekize: 8, sekizde: 8, sekizi: 8, dokuza: 9, dokuzda: 9, dokuzu: 9, ona: 10, onda: 10, onu: 10 };
// Yazıyla söylenen sayıları rakama çevirir: "üçe" → "3'e", "yüz elli" → "150".
function sayilar(metin) {
  const c = []; let t = null, ara = 0, son = 0;
  const bitir = ek => { if (t !== null) { c.push(String(t + ara) + (ek || '')); t = null; ara = 0; son = 0; } };
  const ekle = n => {
    if (t === null) { t = 0; ara = 0; son = 1e9; }
    if (n === 1000) { t += (ara || 1) * 1000; ara = 0; son = 1000; }
    else if (n === 100) { ara = (ara || 1) * 100; son = 100; }
    else { if (n >= son || (son < 10)) { bitir(); t = 0; ara = 0; } ara += n; son = n >= 10 ? 10 : 1; }
  };
  for (const w of metin.split(/\s+/)) {
    const d = duz(w);
    // "bir" tek başına çoğunlukla sayı değildir ("bir randevu").
    if (d in SAYI && !(d === 'bir' && t === null)) ekle(SAYI[d]);
    else if (d in EKLI && !((d === 'onu' || d === 'biri' || d === 'ona' || d === 'onda') && t === null && !/saat/.test(duz(c[c.length - 1] || '')) && d !== 'ona' && d !== 'onda')) { ekle(EKLI[d]); bitir(/[iu]$/.test(d) && !/ye$|ya$/.test(d) ? "'i" : "'e"); }
    else { bitir(); if (w) c.push(w); }
  }
  bitir();
  return c.join(' ');
}
function komut(ham, V, simdi) {
  const bugun = gunStr(simdi);
  let m = ' ' + sayilar(String(ham).replace(/[’`´]/g, "'").replace(/[?!"“”]/g, ' ').replace(/\s+/g, ' ').trim()) + ' ';
  const d = () => duz(m), al = re => { const x = d().match(re); if (x) m = m.slice(0, x.index) + ' ' + m.slice(x.index + x[0].length); return x; };
  const T = d();

  // Kayıtlı müşteri: en uzun ad eşleşmesi kazanır; ek almış hâli de sayılır.
  const kelimeler = s => duz(s).replace(/'[a-z]*/g, ' ').split(/[^a-z0-9]+/).filter(Boolean);
  const uyar = (soz, ad) => soz === ad || (soz.startsWith(ad) && ad.length > 2 && /^(y?[iu]|n[iu]|n?[iu]n|y?[ae]|n[ae]|d[ae]n?|t[ae]n?|l[ae]|yl[ae]|n?[iu]nk[iu])$/.test(soz.slice(ad.length)));
  function musteri(metin) {
    const w = kelimeler(metin); let iyi = [], p = 0;
    for (const x of V.m) {
      const a = kelimeler(x.ad); if (!a.length || !w.some(k => uyar(k, a[0]))) continue;
      const puan = a.filter(y => w.some(k => uyar(k, y))).length;
      if (puan > p) { p = puan; iyi = [x]; } else if (puan === p) iyi.push(x);
    }
    return iyi;
  }

  // Not: "Ahmet için not: ..."
  const notu = m.match(/^\s*(.+?)\s+(?:için|icin)\s+not\s*[:,-]?\s*(.+)$/i);
  if (notu) {
    const k = musteri(notu[1]);
    return k.length ? { tur: 'not', m: k[0], adaylar: k, metin: String(ham).replace(/^.*?\snot\s*[:,-]?\s*/i, '').trim() } : { tur: 'yok', mesaj: 'Bu isimde müşteri bulamadım.' };
  }

  // Gün
  let g = null;
  const ay = al(new RegExp("\\s(\\d{1,2})\\s+(" + AYLAR.map(duz).join('|') + ")(?:'?[a-z]{1,3})?(?=\\s)"));
  if (ay) {
    const x = new Date(simdi.getFullYear(), AYLAR.map(duz).indexOf(ay[2]), +ay[1], 12);
    if (x.getDate() === +ay[1]) { g = gunStr(x); if (g < bugun) { x.setFullYear(x.getFullYear() + 1); g = gunStr(x); } }
  } else if (al(/\s(obur gun|ertesi gun|yarindan sonra)(?=\s)/)) g = gunEkle(bugun, 2);
  else if (al(/\syarin(ki|a)?(?=\s)/)) g = gunEkle(bugun, 1);
  else if (al(/\sdun(ku)?(?=\s)/)) g = gunEkle(bugun, -1);
  else if (al(/\sbugun(ku|e)?(?=\s)/)) g = bugun;
  let haftaGunu = false;
  if (!g) {
    const x = al(/\s(haftaya\s+)?(pazartesi|pazar|sali|carsamba|persembe|cumartesi|cuma)(?:'?(?:y[ae]|s[iu]|g[iu]|[ae]))?(?:\s+gun[iu]?(?:ne)?)?(?=\s)/);
    if (x) {
      let f = (GUNLER.map(duz).indexOf(x[2]) - simdi.getDay() + 7) % 7;
      if (x[1]) f = gunFark(bugun, gunEkle(haftaBasi(bugun), 7 + (GUNLER.map(duz).indexOf(x[2]) + 6) % 7));
      g = gunEkle(bugun, f); haftaGunu = f === 0;
    }
  }

  // Tutar (saatten önce ayıklanır)
  let tutar = null;
  const tu = al(/\s(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:,\d{1,2})?)\s*(?:lira|tl|₺)(?:'?[a-z]{0,4})(?=\s)/);
  if (tu) tutar = tutarOku(tu[1]);

  // Sorular
  const donem = /bu hafta|haftalik/.test(T) ? ['bu hafta', haftaBasi(bugun), bugun] : /bu ay|aylik/.test(T) ? ['bu ay', bugun.slice(0, 8) + '01', bugun] : [gunAdi(g || bugun, bugun), g || bugun, g || bugun];
  if (tutar === null) {
    if (/kazan(dim|dik|c)|ne kadar.*(girdi|kasa)|kasa(da|).*(ne kadar|kac)|ciro/.test(T)) return { tur: 'kazanc', ad: donem[0], a: donem[1], b: donem[2] };
    if (/gelmeyen|ugramayan|kim gelmedi|kimler gelmedi/.test(T)) return { tur: 'gelmeyen' };
    if (/borc|alacag|veresiye/.test(T) && /ne kadar|kac|kim|kalan|kaldi|var mi|liste/.test(T)) {
      const k = musteri(m); return k.length ? { tur: 'borcSor', m: k[0], adaylar: k } : { tur: 'borcListe' };
    }
    if (/siradaki|sirada kim|sonraki (musteri|randevu)/.test(T)) return { tur: 'sirada' };
    if (/\sbos(\s|ta|luk)/.test(T) && !/\s(yaz|ekle|koy)/.test(T)) return { tur: 'bosSor', g: g || bugun };
    if (/(kac|kim|kimler|hangi|ne).*(randevu|var|gelecek|geliyor)|randevular/.test(T) && !/\s(yaz|ekle|koy)/.test(T)) return { tur: 'gunSor', g: g || bugun };
  }
  const adBul = () => {
    const k = musteri(m); if (k.length) return { m: k[0], ad: k[0].ad, adaylar: k };
    const at = /^(saat\w*|yaz\w*|ekle\w*|koy|kaydet|randevu\w*|icin|bir|bi|lutfen|gelecek|geliyor|gelsin|tiras\w*|trasa?|kesim\w*|sac\w*|sakal\w*|cocuk\w*|bey\w*|hanim\w*|ve|ile|sabah\w*|aksam\w*|ogle\w*|sonra|ogleden|ikindi\w*|gece|veresiye\w*|borc\w*|deftere|hesab\w*|lira\w*|tl|odedi|verdi|getirdi|iptal|et|sil|ucret\w*|olarak|de|da|haftaya|gunu?|kapatti|abi\w*|usta\w*|sonunda|numarali|musteri\w*)$/;
    const w = m.trim().split(/\s+/).map(x => x.replace(/'.*$/, '').replace(/[.,:;]/g, '')).filter(x => x && /^[a-zçğıöşüâîû]+$/i.test(x) && !at.test(duz(x)));
    return { m: null, ad: w.slice(0, 3).map(x => x[0].toLocaleUpperCase('tr-TR') + x.slice(1)).join(' '), adaylar: [] };
  };

  // Para kayıtları
  if (tutar !== null) {
    const a = adBul();
    if (/veresiye|borc|deftere yaz|hesaba yaz|sonra verecek/.test(T) && !/(odedi|kapatti|getirdi)/.test(T)) return { tur: 'borc', tutar, ...a };
    if (/\s(odedi|verdi|kapatti|getirdi|yatirdi|gonderdi)\s/.test(T) && a.m) return { tur: borc(V, a.m.id) > 0 ? 'tahsil' : 'gelir', tutar, ...a, ac: a.ad };
    const ac = s => { s = s.replace(/\s+(yaz|ekle|kaydet|ödedim|odedim|harcadım|harcadim|verdim|aldım|aldim|girdi|geldi|kasaya|gider|gelir|çıktı|cikti)(?=\s|$)/gi, ' ').replace(/\s+/g, ' ').trim(); return s ? s[0].toLocaleUpperCase('tr-TR') + s.slice(1) : ''; };
    if (!/\d{1,2}[:.]\d\d|\d'(e|a|te|de|da|ta|ye|ya)\s|\ssaat\s/.test(d())) {
      if (/gider|fatura|kira|harcadim|odedim|\saldim|\sverdim|malzeme|jilet|kolonya|sampuan|cikti|masraf|avans/.test(T)) return { tur: 'gider', tutar, ac: ac(m) || 'Gider' };
      if (/kasaya|girdi|geldi|bahsis|sattim|satis|gelir|kazandim/.test(T)) return { tur: 'gelir', tutar, ac: ac(m) || 'Gelir' };
    }
  }

  if (/\siptal|\ssil\s/.test(T)) {
    const a = adBul(), l = V.r.filter(r => r.d === 'bekliyor' && r.g >= bugun && (!g || r.g === g) && (a.m ? r.m === a.m.id : a.ad && duz(r.ad).includes(duz(a.ad)))).sort((x, y) => (x.g + x.s).localeCompare(y.g + y.s));
    return l.length ? { tur: 'iptal', r: l[0] } : { tur: 'yok', mesaj: 'Bekleyen randevusunu bulamadım.' };
  }

  // Saat
  let s = null;
  const dilim = /\s(sabah)/.test(T) ? 'sabah' : /\s(aksam|gece|ikindi|ogleden sonra|oglen)/.test(T) ? 'sonra' : '';
  let x, sa = null, da = 0;
  if ((x = al(/\s(?:saat\s+)?(\d{1,2})[:.](\d\d)(?:'?[a-z]{1,3})?(?=\s)/))) { sa = +x[1]; da = +x[2]; }
  else if ((x = al(/\s(?:saat\s+)?(\d{1,2})'?[a-z]{0,2}\s+(ceyrek|\d{1,2})\s+(gece|gecee|kala|var)(?=\s)/))) { const f = x[2] === 'ceyrek' ? 15 : +x[2]; const top = +x[1] * 60 + (x[3][0] === 'g' ? f : -f); sa = Math.floor(top / 60); da = top % 60; }
  else if ((x = al(/\s(?:saat\s+)?(\d{1,2})\s+bucuk'?[a-z]{0,3}(?=\s)/))) { sa = +x[1]; da = 30; }
  else if ((x = al(/\s(?:saat\s+)?(\d{1,2})'(?:[a-z]{1,3})(?=\s)/)) || (x = al(/\ssaat\s+(\d{1,2})(?=\s)/)) || (x = al(/\s(?:sabah|aksam|ogleden sonra|oglen|ikindi)\s+(\d{1,2})(?=\s)/)) || (x = al(/\s(\d{1,2})(?=\s)/))) sa = +x[1];
  if (sa !== null && sa < 24 && da < 60) {
    const ac = Math.max(7, Math.floor(dk(V.s.acilis) / 60)); // "3" tek başına gece 3 demek değildir
    if (sa < 12 && (dilim === 'sonra' || (!dilim && sa < ac && sa > 0))) sa += 12;
    s = iki(sa) + ':' + iki(da);
  }
  if (haftaGunu && s && dk(s) <= simdiDk(simdi)) g = gunEkle(g, 7);
  const a = adBul();
  if (s || (g && a.ad) || /randevu|\syaz\s/.test(T)) {
    if (!a.ad && !s) return { tur: 'anlamadi' };
    const h = V.hizmet.slice().sort((p, q) => q.ad.length - p.ad.length).find(h => { const w = duz(h.ad).split(/[^a-z]+/).filter(z => z.length > 2 && !['cocuk'].includes(z) || z === 'cocuk'); return w.length && w.every(z => T.includes(z)); });
    if (!g) g = s && dk(s) <= simdiDk(simdi) ? gunEkle(bugun, 1) : bugun;
    return { tur: 'randevu', g, s, hizmet: h || null, tutar, ...a };
  }
  return { tur: 'anlamadi' };
}

// Takvim dosyası (iPhone sürümü): seçilen randevular, istenirse önceden uyarıyla.
const damga = (g, d) => { const x = gunTarih(g); x.setHours(Math.floor(d / 60), d % 60, 0, 0); return gunStr(x).replace(/-/g, '') + 'T' + iki(x.getHours()) + iki(x.getMinutes()) + '00'; };
const randevuArasi = r => [damga(r.g, dk(r.s)), damga(r.g, dk(r.s) + r.dk)];
function ics(l, uyari, simdi) {
  const k = s => String(s || '').replace(/\\/g, '\\\\').replace(/[;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
  const kat = s => { let c = '', n = 0; for (const h of s) { const b = new TextEncoder().encode(h).length; if (n + b > 73) { c += '\r\n '; n = 1; } c += h; n += b; } return c; };
  const z = simdi.toISOString().replace(/[-:]|\.\d+/g, ''), o = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Berber Defterim//TR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const r of l) {
    const [a, b] = randevuArasi(r), ad = r.ad + (r.hizmet ? ' · ' + r.hizmet : '');
    o.push('BEGIN:VEVENT', 'UID:' + r.id + '@berber-defterim', 'DTSTAMP:' + z, 'DTSTART:' + a, 'DTEND:' + b, 'SUMMARY:' + k(ad));
    if (r.not) o.push('DESCRIPTION:' + k(r.not));
    if (uyari > 0) o.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + k(ad), 'TRIGGER:-PT' + uyari + 'M', 'END:VALARM');
    o.push('END:VEVENT');
  }
  return o.concat('END:VCALENDAR', '').map(kat).join('\r\n');
}

const M = { GUNLER, AYLAR, duz, yuvar, topla, gunStr, gunTarih, gunEkle, gunFark, haftaBasi, dk, saat, simdiDk, bos, duzelt, gunun, cakisan, bosAralik, bosSaatler, borc, borclular, ozet, calisanHafta, ziyaret, gelmeyenler, telefon, para, tutarOku, doldur, gunAdi, bildirimler, ics, randevuArasi, sayilar, komut };
if (typeof module !== 'undefined') module.exports = M; else kok.M = M;
})(this);
