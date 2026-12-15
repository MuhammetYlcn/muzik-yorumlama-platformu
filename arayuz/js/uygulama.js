// Ortak parcalar: oturum, yonlendirme, kapak/yildiz/avatar uretimi, SQL paneli, pencere, bildirim

// ---------------- Kucuk yardimcilar ----------------
const $ = (s, k = document) => k.querySelector(s);
const $$ = (s, k = document) => [...k.querySelectorAll(s)];

function h(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function karma(s) {
  let x = 2166136261;
  for (const c of String(s)) { x ^= c.codePointAt(0); x = Math.imul(x, 16777619); }
  return x >>> 0;
}
const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
function tarih(s) {
  if (!s) return '';
  const [y, a, g] = s.slice(0, 10).split('-').map(Number);
  return `${g} ${AYLAR[a - 1]} ${y}`;
}
function sure(sn) { return `${Math.floor(sn / 60)}:${String(sn % 60).padStart(2, '0')}`; }
function puanYazi(p) { return p == null ? '—' : Number(p).toFixed(1).replace('.', ','); }

const ikon = {
  kulaklik: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
  saat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  kalp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.5-9.2C1.1 8.4 3.3 4.5 7 4.5c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.7 0 5.9 3.9 4.5 7.3C19.5 16.4 12 21 12 21z"/></svg>',
  yildiz: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z"/></svg>',
  yorum: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>',
};
const LOGO = `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#111"/><circle cx="20" cy="20" r="19" fill="none" stroke="#ff7a45" stroke-width="2"/>
<circle cx="20" cy="20" r="14" fill="none" stroke="#2c2c2c"/><circle cx="20" cy="20" r="10.5" fill="none" stroke="#2c2c2c"/>
<circle cx="20" cy="20" r="7" fill="#ff7a45"/><circle cx="20" cy="20" r="1.8" fill="#111"/></svg>`;

// ---------------- Gorsel uretimi ----------------
// Veritabaninda gorsel yok: kapak, album/sarki adindan uretilen renklerle cizilir
function kapakHTML(o, boyut = 'orta') {
  const x = karma(o.tip + o.ad), h1 = x % 360, h2 = (h1 + 25 + (x >>> 9) % 90) % 360, h3 = (h1 + 180) % 360;
  const desen = (x >>> 4) % 3;
  const fon = [
    `linear-gradient(135deg, hsl(${h1} 58% 44%), hsl(${h2} 62% 20%))`,
    `radial-gradient(circle at 20% 15%, hsl(${h1} 70% 55%), hsl(${h2} 55% 18%) 70%)`,
    `linear-gradient(160deg, hsl(${h1} 45% 30%) 0 45%, hsl(${h2} 60% 38%) 45% 100%)`,
  ][desen];
  const ic = o.tip === 'album'
    ? `<span class="plak"></span>`
    : `<span class="nota">♪</span>`;
  const sanatci = (o.sanatcilar || '').split(',')[0];
  return `<div class="kapak kapak-${o.tip} kapak-${boyut}" style="background:${fon};--etiket:hsl(${h3} 70% 60%)">
    ${ic}<span class="kapak-ad">${h(o.ad)}</span><span class="kapak-sanatci">${h(sanatci)}</span></div>`;
}
function hedefLink(o) { return `#/${o.tip}/${o.id}`; }
function posterHTML(o, alt = '') {
  return `<a class="poster" href="${hedefLink(o)}" title="${h(o.ad)} — ${h(o.sanatcilar)}">
    ${kapakHTML(o)}
    <div class="poster-alt">
      <div class="baslik">${h(o.ad)}</div>
      <div class="alt">${h(o.sanatcilar)}${o.yil ? ' · ' + o.yil : ''}</div>
      ${alt}
    </div></a>`;
}
function posterPuan(o) {
  return o.puanlama_sayisi
    ? `<div class="puan-satir"><span class="yildizlar">${yildizHTML(o.ortalama)}</span><span class="puan-sayi">${puanYazi(o.ortalama)} · ${o.puanlama_sayisi}</span></div>`
    : `<div class="puan-satir"><span class="puan-sayi">Henüz puan yok</span></div>`;
}
function yildizHTML(p) {
  if (p == null) return '';
  const yuvarla = Math.round(p * 2) / 2;
  return '★'.repeat(Math.floor(yuvarla)) + (yuvarla % 1 ? '½' : '');
}
function avatarHTML(ad, px = 28) {
  const x = karma(ad), r = x % 360;
  return `<span class="avatar" style="width:${px}px;height:${px}px;font-size:${Math.round(px * .42)}px;background:linear-gradient(135deg,hsl(${r} 55% 50%),hsl(${(r + 50) % 360} 60% 32%))">${h(ad[0])}</span>`;
}
function kisiLink(ad, px = 24) {
  return `<a href="#/profil/${encodeURIComponent(ad)}" style="display:inline-flex;align-items:center;gap:8px">${avatarHTML(ad, px)}<b>${h(ad)}</b></a>`;
}

function incelemeKartHTML(i, { hedefGoster = true } = {}) {
  const o = i.hedef;
  const metin = i.inceleme_metni
    ? `<p class="metin">${h(i.inceleme_metni)}</p>`
    : `<p class="metin bos">Yalnızca puan verdi.</p>`;
  return `<article class="inceleme-k">
    ${hedefGoster ? `<a class="sol" href="${hedefLink(o)}">${kapakHTML(o, 'kucuk')}</a>` : ''}
    <div class="govde">
      ${hedefGoster ? `<a class="hedef-ad" href="${hedefLink(o)}">${h(o.ad)} <span class="yil">${o.yil || ''}</span></a>` : ''}
      <div class="ust-bilgi">
        <a href="#/profil/${encodeURIComponent(i.kullanici_adi)}" style="display:inline-flex;align-items:center;gap:6px">${avatarHTML(i.kullanici_adi, 20)}<span class="kim">${h(i.kullanici_adi)}</span></a>
        <span class="yildizlar yesil">${yildizHTML(i.puan)}</span>
        <span>${tarih(i.olusturma_tarihi)}${i.guncelleme_tarihi ? ' · düzenlendi' : ''}</span>
      </div>
      <a href="#/inceleme/${i.inceleme_id}">${metin}</a>
      <div class="alt-eylem">
        ${begenDugmesi(i)}
        <a href="#/inceleme/${i.inceleme_id}" style="display:inline-flex;gap:6px;align-items:center"><span style="width:15px;height:15px;display:inline-flex">${ikon.yorum}</span>${i.yorum_sayisi} yorum</a>
      </div>
    </div></article>`;
}
function begenDugmesi(i) {
  const kendi = Oturum.ben && Oturum.ben.kullanici_id === i.kullanici_id;
  return `<button class="begen-d ${i.begendim ? 'aktif' : ''}" data-begen="${i.inceleme_id}" data-begendim="${i.begendim ? 1 : 0}"
    ${kendi ? 'disabled title="Kendi incelemeni beğenemezsin" style="cursor:default"' : ''}>${ikon.kalp}<span>${i.begeni_sayisi}</span> beğeni</button>`;
}

// Begen dugmeleri: butun sayfalarda tek yerden
document.addEventListener('click', async (e) => {
  const d = e.target.closest('[data-begen]');
  if (!d || d.disabled) return;
  e.preventDefault();
  const g = { kullanici_id: Oturum.ben.kullanici_id, inceleme_id: +d.dataset.begen };
  const begendim = d.dataset.begendim === '1';
  try {
    await (begendim ? api.begeniSil(g) : api.begen(g));
    const say = d.querySelector('span');
    say.textContent = +say.textContent + (begendim ? -1 : 1);
    d.dataset.begendim = begendim ? '0' : '1';
    d.classList.toggle('aktif', !begendim);
  } catch (err) { bildir(err.message, true); }
});

// ---------------- Yildiz secici (yarim yildiz) ----------------
function yildizSecici(kap, deger, degisti) {
  kap.innerHTML = '<div class="yildiz-sec">' + [1, 2, 3, 4, 5].map(n => `<span data-n="${n}">★<span class="dolu">★</span></span>`).join('') + '</div>';
  const yildizlar = $$('.yildiz-sec > span', kap);
  const ciz = (v) => yildizlar.forEach((y, i) => {
    const dolu = Math.max(0, Math.min(1, v - i));
    y.querySelector('.dolu').style.width = (dolu * 100) + '%';
  });
  const oku = (e) => {
    const y = e.target.closest('[data-n]'); if (!y) return null;
    const r = y.getBoundingClientRect();
    return +y.dataset.n - (e.clientX - r.left < r.width / 2 ? 0.5 : 0);
  };
  const sec = $('.yildiz-sec', kap);
  sec.addEventListener('mousemove', e => { const v = oku(e); if (v) ciz(v); });
  sec.addEventListener('mouseleave', () => ciz(deger || 0));
  sec.addEventListener('click', e => { const v = oku(e); if (v) { deger = v; ciz(v); degisti(v); } });
  ciz(deger || 0);
}

// ---------------- Oturum ----------------
const Oturum = {
  anahtar: 'plaklik_oturum',
  ben: JSON.parse(localStorage.getItem('plaklik_oturum') || 'null'),
  ac(k) { this.ben = k; localStorage.setItem(this.anahtar, JSON.stringify(k)); },
  kapat() { this.ben = null; localStorage.removeItem(this.anahtar); },
};

// ---------------- SQL paneli ----------------
const SqlPanel = {
  kayitlar: [],
  temizle() { this.kayitlar = []; this.ciz(); },
  ekle(ad, sql) {
    if (!sql) return;
    this.kayitlar = this.kayitlar.filter(k => k.ad !== ad);
    this.kayitlar.unshift({ ad, sql });
    this.ciz();
  },
  ciz() {
    const say = $('#sql-say'); if (say) say.textContent = this.kayitlar.length;
    const ic = $('#sql-icerik'); if (!ic) return;
    ic.innerHTML = this.kayitlar.length
      ? this.kayitlar.map(k => `<div class="kayit"><h4>${h(k.ad)}</h4><pre class="sql">${h(k.sql)}</pre></div>`).join('')
      : '<p class="puan-sayi" style="margin-top:20px">Bu sayfada henüz sorgu çalışmadı.</p>';
  },
};

// ---------------- Bildirim, pencere ----------------
function bildir(mesaj, hata = false) {
  $$('.bildirim').forEach(b => b.remove());
  const b = document.createElement('div');
  b.className = 'bildirim' + (hata ? ' hata' : '');
  b.textContent = mesaj;
  document.body.appendChild(b);
  setTimeout(() => b.remove(), hata ? 4500 : 2600);
}
function pencereAc(html) {
  const p = document.createElement('div');
  p.className = 'perde';
  p.innerHTML = `<div class="pencere">${html}</div>`;
  p.addEventListener('mousedown', e => { if (e.target === p) p.remove(); });
  document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { p.remove(); document.removeEventListener('keydown', esc); } });
  document.body.appendChild(p);
  return p;
}

// Inceleme yaz / duzenle penceresi -> sp_inceleme_kaydet
function incelemePenceresi(o, mevcut, kaydedildi) {
  let puan = mevcut ? +mevcut.puan : 0;
  const p = pencereAc(`
    <div class="pencere-ust">
      <div style="width:110px">${kapakHTML(o, 'kucuk')}</div>
      <div class="bilgi">
        <div class="ust-yazi">${mevcut ? 'İncelemeni düzenle' : 'Dinledim ve…'}</div>
        <h2>${h(o.ad)} <span style="color:var(--soluk);font-size:17px;font-family:inherit">${o.yil || ''}</span></h2>
        <div class="puan-sayi">${h(o.sanatcilar)}</div>
      </div>
    </div>
    <label class="etk">PUANIN</label>
    <div id="p-yildiz"></div> <span id="p-deger" class="puan-sayi"></span>
    <label class="etk">İNCELEMEN <span style="color:var(--silik)">(isteğe bağlı)</span></label>
    <textarea class="alan" id="p-metin" maxlength="2000" placeholder="Ne düşündün?">${h(mevcut?.inceleme_metni || '')}</textarea>
    <div class="pencere-alt">
      <span class="not">Kaydedince <code>sp_inceleme_kaydet</code> çalışır: inceleme ve puan özeti tek transaction'da güncellenir.</span>
      <button class="dugme" id="p-kaydet">Kaydet</button>
    </div>`);
  const yaz = () => { $('#p-deger', p).textContent = puan ? puanYazi(puan) + ' / 5' : 'Bir puan seç'; };
  yildizSecici($('#p-yildiz', p), puan, v => { puan = v; yaz(); });
  yaz();
  $('#p-kaydet', p).onclick = async () => {
    if (!puan) { bildir('Önce bir puan seç.', true); return; }
    const d = $('#p-kaydet', p); d.disabled = true;
    try {
      await api.incelemeKaydet({
        kullanici_id: Oturum.ben.kullanici_id,
        album_id: o.tip === 'album' ? o.id : null,
        sarki_id: o.tip === 'sarki' ? o.id : null,
        puan, inceleme_metni: $('#p-metin', p).value,
      });
      p.remove();
      bildir(mevcut ? 'İncelemen güncellendi.' : 'İncelemen kaydedildi.');
      kaydedildi();
    } catch (err) { bildir(err.message, true); d.disabled = false; }
  };
}

// ---------------- Kabuk: ust cubuk, alt bilgi ----------------
function kabukCiz() {
  const ben = Oturum.ben;
  document.body.innerHTML = `
    <header class="ust"><div class="kap">
      <a class="logo" href="#/">${LOGO}<span>plaklık</span></a>
      <nav class="menu">
        <a href="#/" data-menu="ana">Ana sayfa</a>
        <a href="#/kesfet" data-menu="kesfet">Keşfet</a>
        <a href="#/profil/${encodeURIComponent(ben.kullanici_adi)}" data-menu="profil">Profilim</a>
        <a href="#/istatistik" data-menu="istatistik">İstatistikler</a>
      </nav>
      <div class="ust-sag">
        <input class="arama" id="ust-arama" placeholder="Albüm, şarkı, sanatçı ara…">
        <div class="profil-dugme" id="profil-dugme">${avatarHTML(ben.kullanici_adi, 32)}<span class="ad">${h(ben.kullanici_adi)}</span>
          <div class="acilir" id="acilir">
            <a href="#/profil/${encodeURIComponent(ben.kullanici_adi)}">Profil</a>
            <a href="#/profil/${encodeURIComponent(ben.kullanici_adi)}/gunluk">Günlük</a>
            <a href="#/profil/${encodeURIComponent(ben.kullanici_adi)}/dinlenecekler">Dinleyeceklerim</a>
            <hr><button id="cikis">Çıkış yap</button>
          </div>
        </div>
      </div>
    </div></header>
    <main id="icerik"></main>
    <footer class="alt-bilgi"><div class="kap">
      <span>plaklık — BLM3001 Veritabanı Yönetim Sistemleri dönem projesi · MuzikPlatformu</span>
      <span>${AYAR.ornekVeri ? 'Örnek veri modu · <button id="sifirla">Örnek veriyi sıfırla</button>' : 'Sunucuya bağlı: ' + h(AYAR.adres)}</span>
    </div></footer>
    <button class="sql-dugme" id="sql-dugme" title="Bu sayfada çalışan SQL">SQL<span class="say" id="sql-say">0</span></button>
    <aside class="sql-cekmece" id="sql-cekmece">
      <header><h3>Bu sayfada çalışan SQL</h3><button id="sql-kapat">×</button></header>
      <div class="mod">${AYAR.ornekVeri ? 'Örnek veri modu: sorgular backend bağlanınca veritabanında çalışacak olanlardır.' : 'Sorgular backend üzerinden veritabanında çalışıyor.'}</div>
      <div class="icerik" id="sql-icerik"></div>
    </aside>`;
  $('#profil-dugme').onclick = (e) => { if (!e.target.closest('a,button')) $('#acilir').classList.toggle('acik'); };
  document.addEventListener('click', e => { if (!e.target.closest('#profil-dugme')) $('#acilir')?.classList.remove('acik'); });
  $('#cikis').onclick = () => { Oturum.kapat(); location.hash = '#/giris'; };
  $('#sql-dugme').onclick = () => $('#sql-cekmece').classList.toggle('acik');
  $('#sql-kapat').onclick = () => $('#sql-cekmece').classList.remove('acik');
  $('#ust-arama').addEventListener('keydown', e => {
    if (e.key === 'Enter') location.hash = '#/kesfet?q=' + encodeURIComponent(e.target.value.trim());
  });
  const s = $('#sifirla');
  if (s) s.onclick = () => { OrnekDB.sifirla(); bildir('Örnek veri ilk hâline döndü.'); yonlendir(); };
  SqlPanel.ciz();
}

// ---------------- Yonlendirme ----------------
const YOLLAR = [
  [/^\/giris$/, () => Sayfa.giris()],
  [/^\/$/, () => Sayfa.ana()],
  [/^\/kesfet$/, (m, q) => Sayfa.kesfet(q)],
  [/^\/album\/(\d+)$/, m => Sayfa.detay('album', +m[1])],
  [/^\/sarki\/(\d+)$/, m => Sayfa.detay('sarki', +m[1])],
  [/^\/inceleme\/(\d+)$/, m => Sayfa.inceleme(+m[1])],
  [/^\/sanatci\/(\d+)$/, m => Sayfa.sanatci(+m[1])],
  [/^\/profil\/([^/]+)(?:\/(\w+))?$/, m => Sayfa.profil(decodeURIComponent(m[1]), m[2] || 'incelemeler')],
  [/^\/istatistik$/, () => Sayfa.istatistik()],
];

async function yonlendir() {
  const tam = location.hash.slice(1) || '/';
  const [yol, sorguMetni] = tam.split('?');
  const q = Object.fromEntries(new URLSearchParams(sorguMetni || ''));
  if (!Oturum.ben && yol !== '/giris') { location.hash = '#/giris'; return; }
  if (Oturum.ben && yol === '/giris') { location.hash = '#/'; return; }
  if (yol !== '/giris' && !$('#icerik')) kabukCiz();
  SqlPanel.temizle();
  $$('.perde').forEach(p => p.remove());
  const menu = yol === '/' ? 'ana' : yol.split('/')[1];
  $$('[data-menu]').forEach(a => a.classList.toggle('aktif',
    a.dataset.menu === menu && (menu !== 'profil' || yol.startsWith('/profil/' + encodeURIComponent(Oturum.ben.kullanici_adi)))));
  for (const [desen, fn] of YOLLAR) {
    const m = yol.match(desen);
    if (m) {
      if ($('#icerik')) { $('#icerik').innerHTML = '<div class="yukleniyor">Yükleniyor…</div>'; window.scrollTo(0, 0); }
      try { await fn(m, q); }
      catch (e) { $('#icerik').innerHTML = `<div class="kap"><div class="bos-durum" style="margin-top:60px">${h(e.message)}</div></div>`; }
      return;
    }
  }
  location.hash = '#/';
}
window.addEventListener('hashchange', yonlendir);
window.addEventListener('DOMContentLoaded', yonlendir);
