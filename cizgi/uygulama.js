"use strict";
const $ = s => document.querySelector(s), A = window.Android;
const kac = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const oku = (k, v) => { try { return JSON.parse(localStorage[k]) ?? v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage[k] = JSON.stringify(v); } catch { } };
const SV = {
  play: '<svg viewBox="0 0 24 24"><path fill="#3b1b00" d="M6 3.700c0-1.300 1.400-2.100 2.500-1.400l12 8.300c1 .7 1 2.100 0 2.800l-12 8.300C7.400 22.400 6 21.600 6 20.300z"/></svg>',
  kalp: '<svg viewBox="0 0 24 24"><path fill="none" stroke="#fff" stroke-width="2.600" stroke-linejoin="round" d="M12 20.500S3.500 15.200 3.500 9.300C3.500 6.500 5.600 4.500 8 4.500c1.700 0 3.200 1 4 2.500.8-1.500 2.300-2.500 4-2.500 2.400 0 4.500 2 4.500 4.800 0 5.900-8.500 11.200-8.500 11.200z"/></svg>',
  geri: '<svg viewBox="0 0 24 24"><path fill="none" stroke="#fff" stroke-width="3.400" stroke-linecap="round" stroke-linejoin="round" d="M15 5l-7 7 7 7"/></svg>',
  ileri: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M4 5.200c0-1 1.100-1.600 2-1l9.500 6.800c.7.500.7 1.500 0 2L6 19.800c-.9.600-2 0-2-1z"/><rect x="17" y="4" width="3.600" height="16" rx="1.800" fill="currentColor"/></svg>',
  once: '<svg viewBox="0 0 24 24"><g transform="matrix(-1 0 0 1 24 0)"><path fill="currentColor" d="M4 5.200c0-1 1.100-1.600 2-1l9.500 6.800c.7.500.7 1.500 0 2L6 19.800c-.9.600-2 0-2-1z"/><rect x="17" y="4" width="3.600" height="16" rx="1.800" fill="currentColor"/></g></svg>',
  ara: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.800 15.800 4.700 4.700"/></svg>',
  tv: '<svg viewBox="20 18 68 72"><use href="#tv"/></svg>'
};
const uyg = window.uyg = {};
let mesajZ;
function mesaj(t) { const m = $("#mesaj"); m.textContent = t; m.classList.add("acik"); clearTimeout(mesajZ); mesajZ = setTimeout(() => m.classList.remove("acik"), 2400); }

// ---------- İnternet ----------
const bekleyen = {}; let istekNo = 0;
uyg.cevap = (no, metin, hata) => { const b = bekleyen[no]; if (!b) return; delete bekleyen[no]; hata ? b[1](new Error(hata)) : b[0](metin); };
const istek = (adres, govde) => new Promise((t, r) => { const no = ++istekNo; bekleyen[no] = [t, r]; A.istek(adres, govde || "", no); });
async function yt(uc, govde) {
  govde.context = {client: {clientName: "WEB", clientVersion: "2.20260101.00.00", hl: "tr", gl: "TR"}};
  return JSON.parse(await istek("https://www.youtube.com/youtubei/v1/" + uc + "?prettyPrint=false", JSON.stringify(govde)));
}
function bul(o, k, out = []) {
  if (Array.isArray(o)) o.forEach(x => bul(x, k, out));
  else if (o && typeof o === "object") for (const a in o) { if (a === k) out.push(o[a]); bul(o[a], k, out); }
  return out;
}

// ---------- Diziler ve video listeleri ----------
const dizi = Object.fromEntries(DIZILER.map(d => [d.k, d]));
const kanaldan = Object.fromEntries(DIZILER.filter(d => d.c).map(d => [d.c, d]));
// UULP = kanalın en çok izlenen uzun videoları, UULF = en yeni uzun videoları (Shorts hariç)
const listeNo = (d, tur) => d.p || (tur === "pop" ? "UULP" : "UULF") + d.c.slice(2);
const ELE = /fragman|sinemalar|tiyatro|jenerik|teaser|trailer|#shorts/i;
const temiz = s => s.replace(/@[\p{L}\d_.\-]+/gu, "").replace(/#[\p{L}\d_]+/gu, "").replace(/(\s*[|•\-–]\s*)+$/g, "").replace(/(\s*\|\s*){2,}/g, " | ").replace(/\s{2,}/g, " ").trim();
const kapali = new Set(oku("kapali", []));
const uygun = v => v.id && !kapali.has(v.id) && !ELE.test(v.b);

function akisOku(xml, d) {
  const x = new DOMParser().parseFromString(xml, "text/xml");
  return [...x.getElementsByTagName("entry")].map(e => {
    const al = n => e.getElementsByTagName(n)[0];
    return {id: al("yt:videoId")?.textContent, b: temiz(al("title")?.textContent || ""), z: Date.parse(al("published")?.textContent) || 0, n: +(al("media:statistics")?.getAttribute("views") || 0), d: d.k};
  }).filter(uygun);
}
function sayi(t) { // "44 Mn görüntüleme" -> 44000000
  const m = /([\d.,]+)\s*(B|Mn|Mr)?\s*görüntüleme/.exec(t || ""); if (!m) return 0;
  return m[2] ? Math.round(parseFloat(m[1].replace(",", ".")) * {B: 1e3, Mn: 1e6, Mr: 1e9}[m[2]]) : +m[1].replace(/\D/g, "");
}
function kutuOku(d, k) {
  return bul(d, "lockupViewModel").filter(l => /VIDEO/.test(l.contentType || "VIDEO") && /^[\w-]{11}$/.test(l.contentId)).map(l => {
    const m = l.metadata?.lockupMetadataViewModel;
    const alt = bul(m?.metadata, "content").filter(x => typeof x === "string").concat(bul(m?.metadata, "accessibilityLabel"));
    return {id: l.contentId, b: temiz(m?.title?.content || ""), s: bul(l.contentImage, "thumbnailBadgeViewModel").map(x => x.text).find(x => /^\d+(:\d\d)+$/.test(x)) || "", n: sayi(alt.find(x => /görüntüleme/.test(x))), d: k};
  }).filter(uygun);
}
let devamNo = d => { const c = bul(d, "continuationItemRenderer")[0] || bul(d, "continuationItemViewModel")[0]; return c ? bul(c, "token")[0] : null; };

const depo = oku("depo2", {}); // {"dizi:tur": {t, l}}
const SAAT = 36e5;
for (const k in TOHUM) if (dizi[k] && !depo[k + ":pop"]) depo[k + ":pop"] = {t: 0, l: TOHUM[k].map(([id, b, n]) => ({id, b, n, z: 0, d: k}))};
let depoZ;
function depoKaydet() { clearTimeout(depoZ); depoZ = setTimeout(() => yaz("depo2", depo), 800); }
/** Ana sayfa için hafif liste (15 video). Önce saklananı kullanır. */
async function akis(d, tur) {
  if (d.p) tur = "pop";
  const a = d.k + ":" + tur, e = depo[a];
  if (e && Date.now() - e.t < (tur === "pop" ? 24 : 2) * SAAT) return e.l;
  try {
    const l = akisOku(await istek("https://www.youtube.com/feeds/videos.xml?playlist_id=" + listeNo(d, tur)), d);
    if (l.length) { depo[a] = {t: Date.now(), l}; depoKaydet(); return l; }
  } catch (h) {
    if (!e) try { // akış yoksa tam listeden dene
      const l = kutuOku(await yt("browse", {browseId: "VL" + listeNo(d, tur)}), d.k).slice(0, 15);
      if (l.length) { depo[a] = {t: Date.now(), l}; depoKaydet(); return l; }
    } catch { }
  }
  return e ? e.l : [];
}

// ---------- Sahibinin başka uygulamada kapattığı videolar ----------
const acikMi = oku("acikMi", {});
async function oynarMi(id) {
  if (kapali.has(id)) return false;
  if (acikMi[id]) return true;
  try { await istek("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id)); acikMi[id] = 1; }
  catch (e) { if (/hatası 40[14]/.test(e.message)) { kapaliEkle(id); return false; } return true; }
  const k = Object.keys(acikMi); if (k.length > 1500) delete acikMi[k[0]];
  yaz("acikMi", acikMi); return true;
}
function kapaliEkle(id) { kapali.add(id); yaz("kapali", [...kapali].slice(-1500)); document.querySelectorAll('.vid[data-id="' + id + '"]').forEach(x => x.remove()); }
/** Bazı videoları kapalı olan dizilerde listeyi göstermeden önce tek tek bak. */
async function denetle(l) { const s = await Promise.all(l.map(v => dizi[v.d]?.denet ? oynarMi(v.id) : true)); return l.filter((_, i) => s[i]); }

// ---------- Kişisel ----------
let sevilen = oku("sevilen", {dizi: [], vid: []}), izlenen = oku("izlenen", []); // izlenen: [{...v, t, u}]
const sevDizi = k => sevilen.dizi.includes(k), sevVid = id => sevilen.vid.some(v => v.id === id);
function kalpDizi(k) { sevDizi(k) ? sevilen.dizi = sevilen.dizi.filter(x => x !== k) : sevilen.dizi.unshift(k); yaz("sevilen", sevilen); mesaj(sevDizi(k) ? "Sevdiklerine eklendi" : "Sevdiklerinden çıkarıldı"); }
function kalpVid(v) { sevVid(v.id) ? sevilen.vid = sevilen.vid.filter(x => x.id !== v.id) : sevilen.vid.unshift({id: v.id, b: v.b, d: v.d, n: v.n, s: v.s}); yaz("sevilen", sevilen); mesaj(sevVid(v.id) ? "Sevdiklerine eklendi" : "Sevdiklerinden çıkarıldı"); }

// ---------- Çizim ----------
const okuSayi = n => n >= 1e9 ? (n / 1e9).toFixed(1).replace(".", ",").replace(",0", "") + " milyar" : n >= 1e6 ? (n / 1e6 >= 10 ? Math.round(n / 1e6) : (n / 1e6).toFixed(1).replace(".", ",").replace(",0", "")) + " milyon" : n >= 1e3 ? Math.round(n / 1e3) + " bin" : String(n);
const resim = id => "https://i.ytimg.com/vi/" + id + "/mqdefault.jpg";
let gruplar = {}, grupNo = 0;
function yuz(d) {
  const r = d.r || "#ff9f43";
  return '<div class="yuz" style="--r:' + r + '">' + (d.i ? '<img loading="lazy" src="' + kac(d.i) + '" alt="" data-h="' + kac(d.ad[0]) + '">' : kac(d.ad[0])) + "</div>";
}
const karHtml = d => '<button class="kar" data-dizi="' + d.k + '">' + yuz(d) + "<span>" + kac(d.ad) + "</span></button>";
function vidHtml(v, g, i, sira) {
  const iz = izlenen.find(x => x.id === v.id), yuzde = iz && iz.u ? Math.min(100, iz.t / iz.u * 100) : 0;
  const yeni = v.z && Date.now() - v.z < 3 * 864e5;
  return '<button class="vid' + (sira ? " sirali" + (sira > 9 ? " iki" : "") : "") + '" data-id="' + v.id + '" data-g="' + g + '" data-i="' + i + '">' + (sira ? '<span class="no">' + sira + "</span>" : "") +
    '<div class="res"><img loading="lazy" src="' + resim(v.id) + '" alt="">' + (yeni && !sira ? '<span class="yeni">YENİ</span>' : "") + (v.s ? '<span class="sure">' + v.s + "</span>" : "") +
    (yuzde > 2 ? '<div class="ilerle"><i style="width:' + yuzde + '%"></i></div>' : "") + "</div><b>" + kac(v.b) + "</b><small>" + kac(dizi[v.d]?.ad || "") + (v.n > 999 ? " · " + okuSayi(v.n) + " izlenme" : "") + "</small></button>";
}
function vidler(l, sirali) { const g = ++grupNo; gruplar[g] = l; return l.map((v, i) => vidHtml(v, g, i, sirali ? i + 1 : 0)).join(""); }
const bosVid = n => Array(n).fill('<div class="vid"><div class="res iskelet"></div></div>').join("");
document.addEventListener("error", e => {
  const t = e.target; if (t.tagName !== "IMG") return;
  if (t.dataset.h) t.parentNode.textContent = t.dataset.h; else t.style.visibility = "hidden";
}, true);
// YouTube silinmiş videolarda 120x90 gri resim döner
document.addEventListener("load", e => { const t = e.target; if (t.tagName === "IMG" && t.naturalWidth === 120 && t.closest(".vid")) t.closest(".vid").remove(); }, true);

document.addEventListener("click", e => {
  if (e.target.closest("#tekrar")) return evKur();
  const k = e.target.closest("[data-dizi]"); if (k) return diziAc(k.dataset.dizi);
  const v = e.target.closest(".vid[data-g],.kapak[data-g]"); if (v) {
    const l = gruplar[v.dataset.g], i = +v.dataset.i;
    if (!v.closest("#devamYer")) return oynat(l, i);
    return oynat([l[i], ...(depo[l[i].d + ":pop"]?.l || []).filter(x => x.id !== l[i].id && !kapali.has(x.id))], 0); // sırada aynı dizi olsun
  }
  const t = e.target.closest("[data-tur]"); if (t) { listeTur = t.dataset.tur; sayfa("liste"); }
});

// ---------- Sayfalar ----------
let simdi = "ev", onceki = "ev", diziSimdi = null, diziSekme = "pop";
function sayfa(s) {
  if (s !== "dizi") onceki = s;
  simdi = s;
  document.querySelectorAll(".sayfa").forEach(x => x.classList.toggle("acik", x.id === "s-" + s));
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("sec", b.dataset.s === (s === "dizi" ? onceki : s)));
  if (s === "ev") devamCiz(); if (s === "liste") listeCiz(); if (s === "ara") araCiz(); if (s === "kalp") kalpCiz();
}
$("nav").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.s === simdi) $("#s-" + simdi).scrollTo({top: 0, behavior: "smooth"}); sayfa(b.dataset.s); };

const baslik = (yazi, tus) => "<h2>" + yazi + (tus || "") + "</h2>";
function evKur() {
  const one = DIZILER.filter(d => d.one);
  $("#s-ev").innerHTML = '<div class="ust">' + SV.tv + "<h1>" + "Çizgi".split("").map((h, i) => '<i style="color:' + ["#ffd93d", "#ff9f43", "#ff8aa0", "#3ddc97", "#38bdf8"][i] + '">' + h + "</i>").join("") + " Dünyası</h1></div>" +
    '<div id="kapakYer"><div class="kapak iskelet"></div></div><div id="devamYer"></div>' +
    baslik("Kimi izlemek istersin?", '<button data-tur="hepsi">Hepsi</button>') + '<div class="serit">' + one.map(karHtml).join("") + "</div>" +
    baslik("En çok izlenenler") + '<div class="serit" id="popYer">' + bosVid(4) + "</div>" +
    baslik("Yeni bölümler") + '<div class="serit" id="yeniYer">' + bosVid(4) + "</div>" +
    TURLER.map(t => baslik(t.ad, '<button data-tur="' + t.k + '">Tümü</button>') + '<div class="serit" data-yer="' + t.k + '">' + bosVid(3) + "</div>").join("") +
    '<div class="imzaAlt"><span class="imza">Yunus</span><small>imzasıyla · Çizgi Dünyası ' + kac(A.surum()) + "</small></div>";
  evDoldur();
}
/** Her diziden en fazla kaç video: tek kanal listeyi kaplamasın. */
function dagit(l, enFazla, adet) { const say = {}, out = [], gor = new Set(); for (const v of l) { if (gor.has(v.id) || kapali.has(v.id)) continue; gor.add(v.id); say[v.d] = (say[v.d] || 0) + 1; if (say[v.d] <= enFazla) out.push(v); if (out.length >= adet) break; } return out; }
const karistir = l => { l = [...l]; for (let i = l.length; i > 1;) { const j = Math.random() * i-- | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
function satirCiz(s, l, sirali) { const y = $(s), a = l.map(v => v.id).join(); if (y.dataset.a === a) return; y.dataset.a = a; const x = y.scrollLeft; y.innerHTML = vidler(l, sirali); y.scrollLeft = x; }
let evIs = false;
async function evDoldur() {
  if (evIs) return; evIs = true;
  const pop = {}, yeni = {}, sirala = (o, f) => Object.values(o).flat().sort(f);
  let kapakVar = !!$("#kapakYer .oynat"), z = null, turCizildi = !!$("[data-yer] .vid[data-id]");
  for (const d of DIZILER) { pop[d.k] = depo[d.k + ":pop"]?.l || []; yeni[d.k] = depo[d.k + ":yeni"]?.l || []; }
  const ciz = async son => {
    const p = await denetle(dagit(sirala(pop, (a, b) => b.n - a.n), 1, 16));
    const y = await denetle(dagit(sirala(yeni, (a, b) => b.z - a.z), 2, 24));
    if (p.length) {
      satirCiz("#popYer", p, true);
      if (!kapakVar) { kapakVar = true; const a = p.filter(v => !/^(oggy|grizzy)$/.test(v.d)); kapakCiz(a[Math.random() * Math.min(10, a.length) | 0] || p[0]); }
    }
    if (y.length) satirCiz("#yeniYer", y);
    for (const t of TURLER) {
      const l = TURDE[t.k].flatMap(d => (pop[d.k] || []).slice(0, 6));
      const yer = $('[data-yer="' + t.k + '"]');
      if (!turCizildi && l.length) yer.innerHTML = vidler(await denetle(dagit(karistir(l), 2, 14)));
    }
    turCizildi = true;
    if (son && !p.length && !y.length) $("#s-ev").innerHTML = bosHtml("Çizgi filmler gelmedi.<br>İnternet bağlantısına bakıp tekrar dene.", "Tekrar dene");
  };
  await ciz(false);
  const erken = () => { if (!z) z = setTimeout(() => { z = null; ciz(false); }, 700); };
  await Promise.all(DIZILER.flatMap(d => [
    akis(d, "pop").then(l => { pop[d.k] = l; erken(); }),
    d.p ? null : akis(d, "yeni").then(l => { yeni[d.k] = l; erken(); })
  ]));
  clearTimeout(z); await ciz(true); evIs = false; evZaman = Date.now();
}
let evZaman = 0;
function kapakCiz(v) {
  const g = ++grupNo; gruplar[g] = [v, ...(depo[v.d + ":pop"]?.l || []).filter(x => x.id !== v.id)];
  $("#kapakYer").innerHTML = '<button class="kapak" data-id="' + v.id + '" data-g="' + g + '" data-i="0"><img src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt=""><div class="alt"><div class="oynat">' + SV.play + '</div><div style="min-width:0"><small>' + kac(dizi[v.d].ad) + " · " + okuSayi(v.n) + " izlenme</small><b>" + kac(v.b) + "</b></div></div></button>";
}
function devamCiz() {
  const y = $("#devamYer"); if (!y) return;
  const l = izlenen.filter(v => v.u && v.t > 15 && v.t < v.u - 20 && !kapali.has(v.id)).slice(0, 12);
  y.innerHTML = l.length ? baslik("Kaldığın yerden") + '<div class="serit">' + vidler(l) + "</div>" : "";
}
const bosHtml = (t, tus) => '<div class="bos">' + SV.tv + t + (tus ? '<br><button id="tekrar">' + tus + "</button>" : "") + "</div>";

let listeTur = "hepsi";
const TURDE = Object.fromEntries(TURLER.map(t => [t.k, DIZILER.filter(d => d.t.includes(t.k))]));
function listeCiz() {
  const l = listeTur === "hepsi" ? DIZILER : TURDE[listeTur];
  $("#s-liste").innerHTML = '<div class="ust"><h1>Çizgi Filmler</h1></div><div class="cipler">' + [{k: "hepsi", ad: "Hepsi"}, ...TURLER].map(t => '<button class="cip' + (t.k === listeTur ? " sec" : "") + '" data-tur="' + t.k + '">' + kac(t.ad) + "</button>").join("") + '</div><div class="cizgiler">' + l.map(karHtml).join("") + "</div>";
  $("#s-liste .cip.sec")?.scrollIntoView({inline: "center", block: "nearest"});
}
function kalpCiz() {
  const d = sevilen.dizi.map(k => dizi[k]).filter(Boolean), v = sevilen.vid.filter(x => !kapali.has(x.id));
  $("#s-kalp").innerHTML = '<div class="ust"><h1>Sevdiklerim</h1></div>' + (d.length ? baslik("Çizgi filmlerim") + '<div class="cizgiler">' + d.map(karHtml).join("") + "</div>" : "") +
    (v.length ? baslik("Bölümlerim") + '<div class="izgara">' + vidler(v) + "</div>" : "") + (d.length || v.length ? "" : bosHtml("Burası henüz boş.<br>Bir çizgi filmi açıp kalbe dokununca burada görünür."));
}

// ---------- Dizi sayfası ----------
async function diziAc(k) {
  diziSimdi = dizi[k]; diziSekme = "pop"; const d = diziSimdi;
  sayfa("dizi");
  $("#s-dizi").innerHTML = '<div class="diziUst" style="--r:' + d.r + '"><button class="yuvarlak sol" id="dGeri" aria-label="Geri">' + SV.geri + '</button><button class="yuvarlak sag kalp' + (sevDizi(k) ? " dolu" : "") + '" id="dKalp" aria-label="Sevdiklerime ekle">' + SV.kalp + "</button>" + yuz(d) + "<h1>" + kac(d.ad) + "</h1></div>" +
    (d.p ? "" : '<div class="cipler" style="justify-content:center"><button class="cip sec" data-sk="pop">En çok izlenenler</button><button class="cip" data-sk="yeni">Yeni bölümler</button></div>') + '<div class="izgara" id="dListe"></div><div id="dSon"></div>';
  $("#s-dizi").scrollTop = 0;
  $("#dGeri").onclick = () => uyg.geri();
  $("#dKalp").onclick = () => { kalpDizi(k); $("#dKalp").classList.toggle("dolu", sevDizi(k)); };
  document.querySelectorAll("#s-dizi [data-sk]").forEach(b => b.onclick = () => { diziSekme = b.dataset.sk; document.querySelectorAll("#s-dizi [data-sk]").forEach(x => x.classList.toggle("sec", x === b)); diziYukle(); });
  diziYukle();
}
let diziIs = 0, diziL = [], diziDevam = null, diziBekle = false;
async function diziYukle() {
  const d = diziSimdi, tur = diziSekme, is = ++diziIs, yer = $("#dListe");
  diziL = []; diziDevam = null; diziBekle = true; $("#dSon").innerHTML = "";
  yer.innerHTML = bosVid(8);
  let l = [];
  try {
    const c = await yt("browse", {browseId: "VL" + listeNo(d, tur)});
    l = kutuOku(c, d.k); if (is === diziIs) diziDevam = devamNo(c);
  } catch { l = await akis(d, tur); }
  // denet: kapalı videolar elenene kadar ilk 24'ü bekle, gerisini sonra ekle
  const ilk = await denetle(l.slice(0, 24)); if (is !== diziIs) return;
  diziL = ilk; const g = ++grupNo; gruplar[g] = diziL;
  yer.innerHTML = ilk.map((v, i) => vidHtml(v, g, i)).join(""); yer.dataset.g = g;
  const kalan = await denetle(l.slice(24)); if (is !== diziIs) return;
  diziEkle(kalan); diziBekle = false;
  if (!diziL.length) $("#dSon").innerHTML = '<div class="bos">' + SV.tv + "Bölümler şu an gelmedi.<br>Biraz sonra tekrar dene.</div>";
}
function diziEkle(l) { const gor = new Set(diziL.map(v => v.id)); l = l.filter(v => !gor.has(v.id)); const n = diziL.length, g = $("#dListe").dataset.g; diziL.push(...l); $("#dListe").insertAdjacentHTML("beforeend", l.map((v, i) => vidHtml(v, g, n + i)).join("")); }
$("#s-dizi").addEventListener("scroll", async e => {
  const s = e.target; if (diziBekle || !diziDevam || s.scrollHeight - s.scrollTop - s.clientHeight > 900) return;
  diziBekle = true; const is = diziIs, t = diziDevam; diziDevam = null;
  try { const c = await yt("browse", {continuation: t}); const l = await denetle(kutuOku(c, diziSimdi.k)); if (is === diziIs) { diziEkle(l); diziDevam = devamNo(c); } } catch { }
  if (is === diziIs) diziBekle = false;
}, {passive: true});

// ---------- Arama (yalnızca uygulamadaki resmi kanallar) ----------
const sade = s => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/\p{M}/gu, "");
let araIs = 0;
function araCiz() {
  if ($("#araYaz")) return;
  $("#s-ara").innerHTML = '<div class="ust"><h1>Ne arıyorsun?</h1></div><form class="araKutu"><input id="araYaz" type="search" enterkeyhint="search" autocomplete="off" placeholder="Pepee, Tom ve Jerry, araba…" aria-label="Çizgi film ara"><button aria-label="Ara">' + SV.ara + '</button></form><div id="araSonuc"></div>';
  const y = $("#araYaz"); let z;
  $(".araKutu").onsubmit = e => { e.preventDefault(); y.blur(); clearTimeout(z); araYap(y.value, true); };
  y.oninput = () => { clearTimeout(z); araYap(y.value, false); z = setTimeout(() => araYap(y.value, true), 900); };
  araYap("", false);
}
async function araYap(q, tam) {
  q = q.trim(); const is = ++araIs, yer = $("#araSonuc"), s = sade(q);
  if (!s) { yer.innerHTML = baslik("Bunlara da bak") + '<div class="cizgiler">' + karistir(DIZILER.filter(d => d.one)).slice(0, 9).map(karHtml).join("") + "</div>"; return; }
  const kelime = s.split(/\s+/), uyar = t => { t = sade(t); return kelime.every(w => t.includes(w)); };
  const dz = DIZILER.filter(d => uyar(d.ad + " " + (d.ek || "")));
  const gor = new Set(), yerel = Object.values(depo).flatMap(x => x.l).filter(v => dizi[v.d] && uygun(v) && uyar(v.b) && !gor.has(v.id) && gor.add(v.id)).sort((a, b) => b.n - a.n);
  const ciz = (l, bek) => yer.innerHTML = (dz.length ? baslik("Çizgi filmler") + '<div class="cizgiler">' + dz.map(karHtml).join("") + "</div>" : "") + (l.length || bek ? baslik("Bölümler") + '<div class="izgara">' + vidler(l.slice(0, 60)) + (bek ? bosVid(l.length ? 2 : 6) : "") + "</div>" : dz.length ? "" : '<div class="bos">' + SV.tv + "Bunu bulamadık.<br>Başka bir isim dene.</div>");
  ciz(yerel, tam); if (!tam) return;
  let uzak = [];
  try {
    const c = await Promise.all([q + " çizgi film", q + " türkçe çizgi film tam bölüm"].map(x => yt("search", {query: x, params: "EgIQAQ=="}).catch(() => null)));
    if (is !== araIs) return;
    uzak = c.filter(Boolean).flatMap(x => bul(x, "videoRenderer")).map(v => ({id: v.videoId, b: temiz((v.title?.runs || []).map(r => r.text).join("")), s: v.lengthText?.simpleText || "", n: sayi(v.viewCountText?.simpleText), d: kanaldan[v.ownerText?.runs?.[0]?.navigationEndpoint?.browseEndpoint?.browseId]?.k})).filter(v => v.d && v.s && uygun(v) && !gor.has(v.id) && gor.add(v.id));
  } catch { }
  const l = await denetle([...yerel, ...uzak].slice(0, 60)); if (is === araIs) ciz(l, false);
}

// ---------- Oynatıcı ----------
let sira = [], no = 0, oyn = null, cer = null, hazirZ = null, atla = 0;
const komut = (func, args = []) => cer?.contentWindow?.postMessage(JSON.stringify({event: "command", func, args, id: 1, channel: "widget"}), "*");
function oynat(l, i) { sira = l; no = i; atla = 0; $("#oynatici").classList.add("acik"); videoAc(); }
async function videoAc() {
  konumYaz(); const v = oyn = sira[no]; if (!v) return kapat();
  oAltCiz(v);
  const iz = izlenen.find(x => x.id === v.id), bas = iz && iz.u && iz.t < iz.u - 20 ? Math.floor(iz.t) : 0;
  oyn = {...v, t: bas, u: iz?.u || 0, bas}; // önce baştan açılır, oynamaya başlayınca kalınan yere sarılır
  const su = oyn;
  if (!(await oynarMi(v.id))) { if (oyn === su) oynamadi(); return; }
  if (oyn !== su) return;
  A.ekranAcik(true);
  if (cer) return komut("loadVideoById", [{videoId: v.id}]); // tam ekran bozulmasın
  $("#ekran").innerHTML = '<iframe src="https://www.youtube.com/embed/' + v.id + "?autoplay=1&playsinline=1&rel=0&fs=1&hl=tr&enablejsapi=1&iv_load_policy=3&origin=" + encodeURIComponent(location.origin) + '" allow="autoplay; encrypted-media; fullscreen" sandbox="allow-scripts allow-same-origin allow-presentation" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  cer = $("#ekran iframe");
  let n = 0; clearInterval(hazirZ);
  hazirZ = setInterval(() => { // oynatıcı cevap verene kadar "dinliyorum" de
    if (!cer || ++n > 40) return clearInterval(hazirZ);
    cer.contentWindow?.postMessage(JSON.stringify({event: "listening", id: 1, channel: "widget"}), "*");
  }, 400);
}
let sonDurum = -1;
window.addEventListener("message", e => {
  if (!cer || e.source !== cer.contentWindow || !/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
  let m; try { m = JSON.parse(e.data); } catch { return; }
  if (m.event === "initialDelivery" || m.event === "onReady") { clearInterval(hazirZ); hazirZ = null; komut("addEventListener", ["onError"]); komut("addEventListener", ["onStateChange"]); if (sonDurum < 1) komut("playVideo"); }
  if (m.event === "onError") return hata(m.info);
  const b = m.event === "infoDelivery" || m.event === "initialDelivery" ? m.info : m.event === "onStateChange" ? {playerState: m.info} : null;
  if (!b || !oyn) return;
  const vid = b.videoData?.video_id; if (vid && vid !== oyn.id) return;
  if (b.duration > 0) oyn.u = b.duration;
  if (b.currentTime > 0 && sonDurum === 1 && !oyn.bas) { if (Math.abs(b.currentTime - (oyn.son || 0)) > 8) { oyn.t = b.currentTime; oyn.son = b.currentTime; konumYaz(); } else oyn.t = b.currentTime; }
  if (typeof b.playerState === "number" && b.playerState !== sonDurum) {
    const o = sonDurum; sonDurum = b.playerState;
    if (sonDurum === 1) { atla = 0; oyn.oynadi = true; if (oyn.bas) { komut("seekTo", [oyn.bas, true]); oyn.bas = 0; } A.ekranAcik(true); }
    if (sonDurum === 2) { konumYaz(); A.ekranAcik(false); }
    if (sonDurum === 0 && o !== 0 && oyn.oynadi) { oyn.t = oyn.u; konumYaz(); if (no < sira.length - 1) ilerle(1); }
  }
});
function hata(kod) {
  if (!oyn) return;
  if (kod === 5 && !oyn.tekrar) { oyn.tekrar = true; return komut("loadVideoById", [{videoId: oyn.id}]); }
  if (kod === 101 || kod === 150 || kod === 100) kapaliEkle(oyn.id);
  oynamadi();
}
function oynamadi() { // sıradakine geç; üst üste 6 tane olursa dur
  const v = oyn; oyn = null;
  if (++atla > 6 || no >= sira.length - 1) { mesaj("Bu bölüm şu an açılmıyor"); if (v) { cer = null; $("#ekran").innerHTML = ""; } return; }
  no++; videoAc();
}
function ilerle(y) { const n = no + y; if (n < 0 || n >= sira.length) return; no = n; videoAc(); $("#oAlt").scrollTo({top: 0}); }
function konumYaz() {
  if (!oyn || !oyn.oynadi || !oyn.u) return;
  izlenen = [{id: oyn.id, b: oyn.b, d: oyn.d, n: oyn.n, s: oyn.s, t: oyn.t, u: oyn.u}, ...izlenen.filter(x => x.id !== oyn.id)].slice(0, 80);
  yaz("izlenen", izlenen);
}
function oAltCiz(v) {
  const g = Object.keys(gruplar).find(k => gruplar[k] === sira) || (gruplar[++grupNo] = sira, grupNo);
  const l = sira.slice(no + 1, no + 25);
  $("#oAlt").innerHTML = '<div class="oBas"><small>' + kac(dizi[v.d]?.ad) + "</small><b>" + kac(v.b) + '</b></div><div class="oTus"><button class="yuvarlak" id="oKapat" aria-label="Geri">' + SV.geri + '</button><button class="yuvarlak" id="oOnce" aria-label="Önceki"' + (no ? "" : ' style="opacity:.35" disabled') + ">" + SV.once + '</button><button class="yuvarlak buyuk" id="oIleri"' + (l.length ? "" : ' style="opacity:.35" disabled') + ">Sıradaki" + SV.ileri + '</button><button class="yuvarlak kalp' + (sevVid(v.id) ? " dolu" : "") + '" id="oKalp" aria-label="Sevdiklerime ekle">' + SV.kalp + "</button></div>" +
    (l.length ? baslik("Sıradaki bölümler") + '<div class="izgara">' + l.map((x, i) => vidHtml(x, g, no + 1 + i)).join("") + "</div>" : "") +
    (dizi[v.d] ? baslik("Daha fazlası") + '<div class="serit"><button class="kar" id="oDizi">' + yuz(dizi[v.d]) + "<span>" + kac(dizi[v.d].ad) + "</span></button></div>" : "");
  $("#oKapat").onclick = kapat; $("#oOnce").onclick = () => ilerle(-1); $("#oIleri").onclick = () => ilerle(1);
  $("#oKalp").onclick = () => { kalpVid(v); $("#oKalp").classList.toggle("dolu", sevVid(v.id)); };
  if ($("#oDizi")) $("#oDizi").onclick = () => { kapat(); diziAc(v.d); };
}
function kapat() { konumYaz(); clearInterval(hazirZ); oyn = null; cer = null; sonDurum = -1; $("#ekran").innerHTML = ""; $("#oynatici").classList.remove("acik"); A.ekranAcik(false); if (simdi === "ev") devamCiz(); if (simdi === "kalp") kalpCiz(); }
uyg.duraklat = () => { if (cer) komut("pauseVideo"); konumYaz(); };
uyg.geri = () => { if ($("#oynatici").classList.contains("acik")) { kapat(); return true; } if (simdi === "dizi") { sayfa(onceki); return true; } if (simdi !== "ev") { sayfa("ev"); return true; } return false; };
document.addEventListener("visibilitychange", () => { if (!document.hidden && evZaman && Date.now() - evZaman > 3 * SAAT && simdi === "ev" && !oyn) evDoldur(); });

// iPhone: YouTube listeleri tarayıcıdan çekilemediği için (CORS) bölümler sitedeki hazır listeden gelir (veri.py).
// Android'deki işlevlerin yerine geçer; uygulama kodunun içinde, evKur()'dan hemen önce çalışır.
depoKaydet = () => { }; // liste zaten çevrimdışı saklanıyor, localStorage dolmasın
const satirAc = (l, k) => l.map(([id, b, s, n, z]) => ({id, b, s, n, z, d: k})).filter(uygun);
const veriGetir = async ad => { const r = await fetch("veri/" + ad + ".json"); if (!r.ok) throw new Error("Sunucu hatası " + r.status); return r.json(); };
let ozetIs = null;
const ozet = () => ozetIs ||= veriGetir("ozet").catch(e => { ozetIs = null; throw e; });
const dolu = {}; // tamamı yüklenen diziler
async function diziVeri(k) {
  if (dolu[k]) return dolu[k];
  const v = await veriGetir(k); dolu[k] = {pop: satirAc(v.pop, k), yeni: satirAc(v.yeni || [], k)};
  return dolu[k];
}
akis = async (d, tur) => {
  if (d.p) tur = "pop";
  const a = d.k + ":" + tur;
  try { const o = await ozet(), l = satirAc(o[d.k]?.[tur] || [], d.k); if (l.length) { depo[a] = {t: Date.now(), l}; return l; } } catch { }
  return depo[a]?.l || [];
};
let hepsiIs = null, hepsiVar = false;
const hepsiYukle = () => hepsiIs ||= Promise.allSettled(DIZILER.map(d => diziVeri(d.k).then(v => { for (const t of ["pop", "yeni"]) if (v[t].length) depo[d.k + ":" + t] = {t: Date.now(), l: v[t]}; }))).then(s => { hepsiVar = s.some(x => x.status === "fulfilled"); if (s.some(x => x.status === "rejected")) hepsiIs = null; });
yt = async (uc, g) => {
  if (uc === "search") { // arama: bütün listeler bir kez inince aynı aramayı yinele
    if (!hepsiVar) { await hepsiYukle(); if (hepsiVar && $("#araYaz")) araYap($("#araYaz").value, false); }
    return {};
  }
  if (g.continuation) return g.continuation;
  return {l: (await diziVeri(diziSimdi.k))[diziSekme], n: 0};
};
const DILIM = 48;
kutuOku = c => c.l.slice(c.n, c.n + DILIM).filter(uygun);
devamNo = c => c.n + DILIM < c.l.length ? {l: c.l, n: c.n + DILIM} : null;
oynarMi = async id => !kapali.has(id);
denetle = async l => l.filter(v => !kapali.has(v.id));

// Ana ekrana eklenmemişse kurulum anlatımı
const kurulu = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
if (iphone && !kurulu && !sessionStorage.kurGec) $("#kurulum").hidden = false;
$("#kurGec").onclick = () => { $("#kurulum").hidden = true; try { sessionStorage.kurGec = 1; } catch { } };
document.addEventListener("gesturestart", e => e.preventDefault()); // çocuk parmağıyla sayfa büyümesin
window.addEventListener("pagehide", () => uyg.duraklat());
document.addEventListener("visibilitychange", () => { if (document.hidden) konumYaz(); });
navigator.serviceWorker?.register("sw.js").catch(() => { });

evKur(); devamCiz();
setTimeout(() => { $("#acilis").style.opacity = 0; setTimeout(() => $("#acilis").remove(), 400); }, 1300);
