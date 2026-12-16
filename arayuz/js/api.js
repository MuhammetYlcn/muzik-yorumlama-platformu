// =====================================================================
//  api.js — arayuzun backend ile konustugu TEK dosya.
//
//  AYAR.ornekVeri = true  : backend yok; veri.js'deki ornek veriyle calisir
//                           (degisiklikler tarayicida saklanir, "Ornek veriyi sifirla" ile geri alinir).
//  AYAR.ornekVeri = false : her istek AYAR.adres + yol adresine JSON olarak gider.
//                           Adresler, govdeler ve donus bicimleri: API.md
//
//  SQL nesnesi her adreste veritabaninda calismasi gereken sorgudur (? = parametre).
//  Arayuzdeki "SQL" paneli bu metinleri gosterir; backend de ayni sorgulari kullanmalidir.
// =====================================================================

const AYAR = {
  ornekVeri: false,   // true: sunucusuz, ornek veriyle calisir
  adres: '/api',      // arayuz backend'den (http://localhost:5000) sunuluyor
};

const SQL = {
  kullanicilar: `SELECT kullanici_id, kullanici_adi FROM dbo.kullanici ORDER BY kullanici_adi;`,

  giris: `SELECT kullanici_id, kullanici_adi
FROM dbo.kullanici
WHERE kullanici_adi = ? AND sifre_hash = ?;   -- 2. parametre: girilen sifrenin SHA-256'si (backend hesaplar)`,

  turler: `SELECT tur_id, ad FROM dbo.tur ORDER BY ad;`,

  katalog: `-- VIEW: v_katalog (06_view_procedure.sql)
SELECT tip, id, ad, yil, album_id, album_adi, turler, sanatcilar, ortalama, puanlama_sayisi
FROM dbo.v_katalog
WHERE tip = ?
  AND (? IS NULL OR ad LIKE N'%' + ? + N'%' OR sanatcilar LIKE N'%' + ? + N'%')
  AND (? IS NULL OR N', ' + turler + N',' LIKE N'%, ' + ? + N',%')
ORDER BY ortalama DESC, puanlama_sayisi DESC;   -- sirala: puan | populer | ad | yeni`,

  album: `SELECT v.*, a.cikis_tarihi
FROM dbo.v_katalog v JOIN dbo.album a ON a.album_id = v.id
WHERE v.tip = N'album' AND v.id = ?;

SELECT sa.sanatci_id, sa.ad, sa.ulke
FROM dbo.album_sanatci asa JOIN dbo.sanatci sa ON sa.sanatci_id = asa.sanatci_id
WHERE asa.album_id = ?
ORDER BY sa.ad;

SELECT s.sarki_id, s.sira_no, s.ad, s.sure_sn, s.ortalama, t.ad AS tur_adi
FROM dbo.sarki s JOIN dbo.tur t ON t.tur_id = s.tur_id
WHERE s.album_id = ? ORDER BY s.sira_no;

-- incelemeler: bkz. inceleme_kartlari (WHERE i.album_id = ?)

-- Puan dagilimi: 10 puanin hepsi, hic verilmeyenler 0
SELECT p.puan, COUNT(i.inceleme_id) AS sayi
FROM (VALUES (0.5),(1.0),(1.5),(2.0),(2.5),(3.0),(3.5),(4.0),(4.5),(5.0)) p(puan)
LEFT JOIN dbo.inceleme i ON i.puan = p.puan AND i.album_id = ?
GROUP BY p.puan
ORDER BY p.puan;`,

  sarki: `SELECT v.*, s.sure_sn, s.sira_no
FROM dbo.v_katalog v JOIN dbo.sarki s ON s.sarki_id = v.id
WHERE v.tip = N'sarki' AND v.id = ?;

SELECT sa.sanatci_id, sa.ad, sa.ulke, ss.rol
FROM dbo.sarki_sanatci ss JOIN dbo.sanatci sa ON sa.sanatci_id = ss.sanatci_id
WHERE ss.sarki_id = ?
ORDER BY ss.rol, sa.ad;

-- incelemeler: bkz. inceleme_kartlari (WHERE i.sarki_id = ?)

SELECT p.puan, COUNT(i.inceleme_id) AS sayi
FROM (VALUES (0.5),(1.0),(1.5),(2.0),(2.5),(3.0),(3.5),(4.0),(4.5),(5.0)) p(puan)
LEFT JOIN dbo.inceleme i ON i.puan = p.puan AND i.sarki_id = ?
GROUP BY p.puan
ORDER BY p.puan;`,

  ben: `-- Giris yapan kullanicinin bu album/sarki ile iliskisi (sarkida sarki_id ve sarki_favori)
SELECT inceleme_id, puan, inceleme_metni FROM dbo.inceleme WHERE kullanici_id = ? AND album_id = ?;

SELECT (SELECT COUNT(*) FROM dbo.dinleme_kaydi WHERE kullanici_id = ? AND album_id = ?) AS dinleme_sayisi,
       CASE WHEN EXISTS (SELECT 1 FROM dbo.dinlenecekler WHERE kullanici_id = ? AND album_id = ?) THEN 1 ELSE 0 END AS dinlenecek,
       CASE WHEN EXISTS (SELECT 1 FROM dbo.album_favori WHERE kullanici_id = ? AND album_id = ?) THEN 1 ELSE 0 END AS favori;`,

  inceleme_kartlari: `-- Inceleme karti (Kartlar.java): yorum sayisi cevaplar dahil (ozyinelemeli CTE)
WITH agac AS (
    SELECT a.yorum_id, a.inceleme_id
    FROM dbo.ana_yorum a
    UNION ALL
    SELECT c.yorum_id, agac.inceleme_id
    FROM dbo.cevap_yorum c JOIN agac ON c.ust_yorum_id = agac.yorum_id
)
SELECT i.inceleme_id, i.kullanici_id, k.kullanici_adi, i.album_id, i.sarki_id, i.puan, i.inceleme_metni,
       i.olusturma_tarihi, i.guncelleme_tarihi,
       (SELECT COUNT(*) FROM dbo.inceleme_begeni b WHERE b.inceleme_id = i.inceleme_id) AS begeni_sayisi,
       (SELECT COUNT(*) FROM agac WHERE agac.inceleme_id = i.inceleme_id)             AS yorum_sayisi,
       CASE WHEN EXISTS (SELECT 1 FROM dbo.inceleme_begeni b
                         WHERE b.inceleme_id = i.inceleme_id AND b.kullanici_id = ?) THEN 1 ELSE 0 END AS begendim,
       v.tip AS hedef_tip, v.id AS hedef_id, v.ad AS hedef_ad, ...      -- incelenen album/sarki
FROM dbo.inceleme i
JOIN dbo.kullanici k ON k.kullanici_id = i.kullanici_id
JOIN dbo.v_katalog v ON (v.tip = N'album' AND v.id = i.album_id)
                     OR (v.tip = N'sarki' AND v.id = i.sarki_id)
WHERE i.album_id = ?
ORDER BY begeni_sayisi DESC, i.olusturma_tarihi DESC;`,

  inceleme_kaydet: `-- STORED PROCEDURE + TRANSACTION (06_view_procedure.sql)
EXEC dbo.sp_inceleme_kaydet
     @kullanici_id = ?, @album_id = ?, @sarki_id = ?,
     @puan = ?, @inceleme_metni = ?;`,

  inceleme: `-- inceleme: bkz. inceleme_kartlari (WHERE i.inceleme_id = ?)

-- Yorum agaci: ana yorumlar ve cevaplarin cevaplari (ozyinelemeli CTE)
WITH agac AS (
    SELECT a.yorum_id, CAST(NULL AS INT) AS ust_yorum_id
    FROM dbo.ana_yorum a WHERE a.inceleme_id = ?
    UNION ALL
    SELECT c.yorum_id, c.ust_yorum_id
    FROM dbo.cevap_yorum c JOIN agac ON c.ust_yorum_id = agac.yorum_id
)
SELECT y.yorum_id, agac.ust_yorum_id, y.kullanici_id, k.kullanici_adi, y.metin, y.tarih
FROM agac
JOIN dbo.yorum y     ON y.yorum_id = agac.yorum_id
JOIN dbo.kullanici k ON k.kullanici_id = y.kullanici_id
ORDER BY y.tarih;

SELECT k.kullanici_adi FROM dbo.inceleme_begeni b
JOIN dbo.kullanici k ON k.kullanici_id = b.kullanici_id
WHERE b.inceleme_id = ? ORDER BY b.tarih;`,

  begen: `INSERT INTO dbo.inceleme_begeni (kullanici_id, inceleme_id) VALUES (?, ?);`,
  begeni_sil: `DELETE FROM dbo.inceleme_begeni WHERE kullanici_id = ? AND inceleme_id = ?;`,

  yorum_ekle: `-- TRANSACTION (Java/JDBC: setAutoCommit(false) ... commit / hata olursa rollback)
INSERT INTO dbo.yorum (kullanici_id, metin) OUTPUT INSERTED.yorum_id VALUES (?, ?);
-- incelemeye yaziliyorsa:
INSERT INTO dbo.ana_yorum (yorum_id, inceleme_id) VALUES (?, ?);
-- bir yoruma cevapsa (yukaridaki yerine):
INSERT INTO dbo.cevap_yorum (yorum_id, ust_yorum_id) VALUES (?, ?);
-- COMMIT`,

  dinleme_ekle: `INSERT INTO dbo.dinleme_kaydi (kullanici_id, album_id, sarki_id)
OUTPUT INSERTED.dinleme_id
VALUES (?, ?, ?);`,
  dinlenecek_ekle: `INSERT INTO dbo.dinlenecekler (kullanici_id, album_id, sarki_id) VALUES (?, ?, ?);`,
  dinlenecek_sil: `DELETE FROM dbo.dinlenecekler WHERE kullanici_id = ? AND album_id = ?;   -- sarki icin sarki_id`,

  favori_ekle: `-- Bos ilk sira (1-3) bulunur; uc sira da doluysa hic satir eklenmez
INSERT INTO dbo.album_favori (kullanici_id, album_id, sira)
OUTPUT INSERTED.sira
SELECT ?, ?, MIN(n.sira)
FROM (VALUES (1),(2),(3)) n(sira)
WHERE n.sira NOT IN (SELECT sira FROM dbo.album_favori WHERE kullanici_id = ?)
HAVING MIN(n.sira) IS NOT NULL;   -- sarki icin dbo.sarki_favori`,
  favori_sil: `DELETE FROM dbo.album_favori WHERE kullanici_id = ? AND album_id = ?;   -- sarki icin dbo.sarki_favori`,

  sanatci: `SELECT sanatci_id, ad, ulke FROM dbo.sanatci WHERE sanatci_id = ?;

SELECT v.* FROM dbo.v_katalog v
JOIN dbo.album_sanatci asa ON asa.album_id = v.id AND v.tip = N'album'
WHERE asa.sanatci_id = ? ORDER BY v.yil;

SELECT v.*, ss.rol FROM dbo.v_katalog v
JOIN dbo.sarki_sanatci ss ON ss.sarki_id = v.id AND v.tip = N'sarki'
WHERE ss.sanatci_id = ? ORDER BY v.ortalama DESC;`,

  profil: `SELECT kullanici_id, kullanici_adi, kayit_tarihi FROM dbo.kullanici WHERE kullanici_adi = ?;
-- asagidaki ? parametreleri: bulunan kullanici_id

SELECT (SELECT COUNT(*) FROM dbo.dinleme_kaydi WHERE kullanici_id = ?) AS dinleme,
       (SELECT COUNT(*) FROM dbo.inceleme      WHERE kullanici_id = ?) AS inceleme,
       (SELECT COUNT(*) FROM dbo.takip WHERE takip_edilen_id = ?)      AS takipci,
       (SELECT COUNT(*) FROM dbo.takip WHERE takip_eden_id   = ?)      AS takip;

-- Favori tur: saklanmaz, dinleme kayitlarindan hesaplanir
SELECT TOP (1) t.ad, COUNT(DISTINCT d.dinleme_id) AS dinleme
FROM dbo.dinleme_kaydi d
JOIN dbo.sarki s ON s.sarki_id = d.sarki_id OR s.album_id = d.album_id
JOIN dbo.tur   t ON t.tur_id   = s.tur_id
WHERE d.kullanici_id = ?
GROUP BY t.ad
ORDER BY dinleme DESC, t.ad;

SELECT f.sira, v.* FROM dbo.album_favori f
JOIN dbo.v_katalog v ON v.tip = N'album' AND v.id = f.album_id
WHERE f.kullanici_id = ? ORDER BY f.sira;      -- sarki_favori icin ayni

-- incelemeler: bkz. inceleme_kartlari (WHERE i.kullanici_id = ? ORDER BY i.olusturma_tarihi DESC)

-- Gunluk
SELECT d.dinleme_id, d.dinleme_tarihi, i.puan, v.*
FROM dbo.dinleme_kaydi d
JOIN dbo.v_katalog v ON (v.tip = N'album' AND v.id = d.album_id) OR (v.tip = N'sarki' AND v.id = d.sarki_id)
LEFT JOIN dbo.inceleme i ON i.kullanici_id = d.kullanici_id
     AND (i.album_id = d.album_id OR i.sarki_id = d.sarki_id)
WHERE d.kullanici_id = ? ORDER BY d.dinleme_tarihi DESC;

SELECT l.liste_id, l.ekleme_tarihi, v.*
FROM dbo.dinlenecekler l
JOIN dbo.v_katalog v ON (v.tip = N'album' AND v.id = l.album_id) OR (v.tip = N'sarki' AND v.id = l.sarki_id)
WHERE l.kullanici_id = ? ORDER BY l.ekleme_tarihi DESC;

SELECT k.kullanici_id, k.kullanici_adi FROM dbo.takip t
JOIN dbo.kullanici k ON k.kullanici_id = t.takip_eden_id
WHERE t.takip_edilen_id = ? ORDER BY t.tarih;      -- takip edilenler icin tersi`,

  takip_et: `INSERT INTO dbo.takip (takip_eden_id, takip_edilen_id) VALUES (?, ?);`,
  takip_birak: `DELETE FROM dbo.takip WHERE takip_eden_id = ? AND takip_edilen_id = ?;`,

  akis: `-- Takip edilenlerin son 12 incelemesi: inceleme_kartlari, su kosulla
WHERE i.kullanici_id IN (SELECT takip_edilen_id FROM dbo.takip WHERE takip_eden_id = ?)
ORDER BY ISNULL(i.guncelleme_tarihi, i.olusturma_tarihi) DESC
OFFSET 0 ROWS FETCH NEXT 12 ROWS ONLY;

-- En yuksek puanli albumler
SELECT TOP (6) * FROM dbo.v_katalog
WHERE tip = N'album' AND puanlama_sayisi > 0
ORDER BY ortalama DESC, puanlama_sayisi DESC;`,

  istatistik: `-- 5 ileri sorgu: 07_ileri_sorgular.sql`,
};

// ------------------------------------------------------------------
//  Gercek backend'e istek
// ------------------------------------------------------------------
async function istek(yontem, yol, govde) {
  const yanit = await fetch(AYAR.adres + yol, {
    method: yontem,
    headers: { 'Content-Type': 'application/json' },
    body: govde ? JSON.stringify(govde) : undefined,
  });
  const veri = await yanit.json().catch(() => ({}));
  if (!yanit.ok) throw new Error(veri.hata || `Sunucu hatası (${yanit.status})`);
  return veri;
}

function sorgu(nesne) {
  const p = Object.entries(nesne).filter(([, d]) => d !== null && d !== undefined && d !== '');
  return p.length ? '?' + new URLSearchParams(p).toString() : '';
}

// Her cagri: SQL panelinde gosterilir, sonra ya ornek veriden ya backend'den cevaplanir
function cagir(sqlAdi, yontem, yol, govde, ornekFn) {
  SqlPanel.ekle(sqlAdi, SQL[sqlAdi]);
  if (!AYAR.ornekVeri) return istek(yontem, yol, govde);
  return new Promise((coz, reddet) => {
    setTimeout(() => {
      try { const s = ornekFn(); OrnekDB.kaydet(); coz(JSON.parse(JSON.stringify(s ?? {}))); }
      catch (e) { reddet(e); }
    }, 60);
  });
}

// ------------------------------------------------------------------
//  API: arayuzun kullandigi butun islemler
// ------------------------------------------------------------------
const api = {
  kullanicilar: () => cagir('kullanicilar', 'GET', '/kullanicilar', null, () => Ornek.kullanicilar()),
  giris: (kullanici_adi, sifre) => cagir('giris', 'POST', '/giris', { kullanici_adi, sifre }, () => Ornek.giris(kullanici_adi)),
  turler: () => cagir('turler', 'GET', '/turler', null, () => Ornek.db.tur),

  katalog: (p) => cagir('katalog', 'GET', '/katalog' + sorgu(p), null, () => Ornek.katalog(p)),
  album: (id, ben) => cagir('album', 'GET', `/album/${id}` + sorgu({ kullanici_id: ben }), null, () => Ornek.hedefSayfasi('album', id, ben)),
  sarki: (id, ben) => cagir('sarki', 'GET', `/sarki/${id}` + sorgu({ kullanici_id: ben }), null, () => Ornek.hedefSayfasi('sarki', id, ben)),
  sanatci: (id) => cagir('sanatci', 'GET', `/sanatci/${id}`, null, () => Ornek.sanatci(id)),

  incelemeKaydet: (g) => cagir('inceleme_kaydet', 'POST', '/inceleme', g, () => Ornek.incelemeKaydet(g)),
  inceleme: (id, ben) => cagir('inceleme', 'GET', `/inceleme/${id}` + sorgu({ kullanici_id: ben }), null, () => Ornek.inceleme(id, ben)),
  begen: (g) => cagir('begen', 'POST', '/begeni', g, () => Ornek.begen(g)),
  begeniSil: (g) => cagir('begeni_sil', 'DELETE', '/begeni' + sorgu(g), null, () => Ornek.begeniSil(g)),
  yorumEkle: (g) => cagir('yorum_ekle', 'POST', '/yorum', g, () => Ornek.yorumEkle(g)),

  dinlemeEkle: (g) => cagir('dinleme_ekle', 'POST', '/dinleme', g, () => Ornek.dinlemeEkle(g)),
  dinlenecekEkle: (g) => cagir('dinlenecek_ekle', 'POST', '/dinlenecekler', g, () => Ornek.dinlenecekEkle(g)),
  dinlenecekSil: (g) => cagir('dinlenecek_sil', 'DELETE', '/dinlenecekler' + sorgu(g), null, () => Ornek.dinlenecekSil(g)),
  favoriEkle: (g) => cagir('favori_ekle', 'POST', '/favori', g, () => Ornek.favoriEkle(g)),
  favoriSil: (g) => cagir('favori_sil', 'DELETE', '/favori' + sorgu(g), null, () => Ornek.favoriSil(g)),

  profil: (ad, ben) => cagir('profil', 'GET', `/profil/${encodeURIComponent(ad)}` + sorgu({ kullanici_id: ben }), null, () => Ornek.profil(ad, ben)),
  takipEt: (g) => cagir('takip_et', 'POST', '/takip', g, () => Ornek.takipEt(g)),
  takipBirak: (g) => cagir('takip_birak', 'DELETE', '/takip' + sorgu(g), null, () => Ornek.takipBirak(g)),

  akis: (ben) => cagir('akis', 'GET', '/akis' + sorgu({ kullanici_id: ben }), null, () => Ornek.akis(ben)),
  istatistik: () => cagir('istatistik', 'GET', '/istatistik', null, () => Ornek.istatistik()),
};

// =====================================================================
//  ORNEK VERI MODU: backend'in yapacagi isi tarayicida taklit eder.
//  Backend baglaninca bu bolum kullanilmaz.
// =====================================================================
const OrnekDB = {
  anahtar: 'plaklik_ornek_db_v1',
  yukle() {
    const k = localStorage.getItem(this.anahtar);
    return k ? JSON.parse(k) : JSON.parse(JSON.stringify(ORNEK_VERI));
  },
  kaydet() { if (AYAR.ornekVeri) localStorage.setItem(this.anahtar, JSON.stringify(Ornek.db)); },
  sifirla() { localStorage.removeItem(this.anahtar); Ornek.db = this.yukle(); },
};

const Ornek = {
  db: OrnekDB.yukle(),

  simdi() { return new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 19); },
  yeniId(tablo, sutun) { return Math.max(0, ...this.db[tablo].map(r => r[sutun])) + 1; },
  hata(m) { throw new Error(m); },
  kullanici(id) { return this.db.kullanici.find(k => k.kullanici_id === +id); },
  ortalama(x) { return x.puanlama_sayisi ? +(x.puan_toplami / x.puanlama_sayisi).toFixed(2) : null; },

  // v_katalog'un karsiligi
  katalogSatiri(tip, id) {
    const d = this.db;
    if (tip === 'album') {
      const a = d.album.find(x => x.album_id === +id); if (!a) return null;
      const turler = [...new Set(d.sarki.filter(s => s.album_id === a.album_id)
        .map(s => d.tur.find(t => t.tur_id === s.tur_id).ad))].sort((x, y) => x.localeCompare(y, 'tr'));
      const sanatcilar = d.album_sanatci.filter(x => x.album_id === a.album_id)
        .map(x => d.sanatci.find(s => s.sanatci_id === x.sanatci_id).ad).sort((x, y) => x.localeCompare(y, 'tr'));
      return { tip, id: a.album_id, ad: a.ad, yil: a.cikis_tarihi ? +a.cikis_tarihi.slice(0, 4) : null,
        album_id: a.album_id, album_adi: a.ad, turler: turler.join(', '), sanatcilar: sanatcilar.join(', '),
        ortalama: this.ortalama(a), puanlama_sayisi: a.puanlama_sayisi };
    }
    const s = d.sarki.find(x => x.sarki_id === +id); if (!s) return null;
    const a = d.album.find(x => x.album_id === s.album_id);
    const sanatcilar = d.sarki_sanatci.filter(x => x.sarki_id === s.sarki_id)
      .map(x => ({ rol: x.rol, ad: d.sanatci.find(y => y.sanatci_id === x.sanatci_id).ad }))
      .sort((x, y) => x.rol.localeCompare(y.rol) || x.ad.localeCompare(y.ad, 'tr')).map(x => x.ad);
    return { tip, id: s.sarki_id, ad: s.ad, yil: a && a.cikis_tarihi ? +a.cikis_tarihi.slice(0, 4) : null,
      album_id: s.album_id, album_adi: a ? a.ad : null, turler: d.tur.find(t => t.tur_id === s.tur_id).ad,
      sanatcilar: sanatcilar.join(', '), ortalama: this.ortalama(s), puanlama_sayisi: s.puanlama_sayisi };
  },
  tumKatalog(tip) {
    return (tip === 'album' ? this.db.album.map(a => a.album_id) : this.db.sarki.map(s => s.sarki_id))
      .map(id => this.katalogSatiri(tip, id));
  },

  kullanicilar() { return this.db.kullanici.map(({ kullanici_id, kullanici_adi }) => ({ kullanici_id, kullanici_adi })); },
  giris(ad) {
    const k = this.db.kullanici.find(x => x.kullanici_adi === (ad || '').trim().toLowerCase());
    if (!k) this.hata('Bu kullanıcı adıyla kayıtlı hesap yok.');
    return { kullanici_id: k.kullanici_id, kullanici_adi: k.kullanici_adi };
  },

  katalog({ tip = 'album', q, tur, sirala = 'puan' }) {
    const ara = (q || '').toLocaleLowerCase('tr');
    let l = this.tumKatalog(tip).filter(x =>
      (!ara || x.ad.toLocaleLowerCase('tr').includes(ara) || x.sanatcilar.toLocaleLowerCase('tr').includes(ara)) &&
      (!tur || x.turler.split(', ').includes(tur)));
    const s = {
      puan: (a, b) => (b.ortalama ?? -1) - (a.ortalama ?? -1) || b.puanlama_sayisi - a.puanlama_sayisi,
      populer: (a, b) => b.puanlama_sayisi - a.puanlama_sayisi || (b.ortalama ?? -1) - (a.ortalama ?? -1),
      ad: (a, b) => a.ad.localeCompare(b.ad, 'tr'),
      yeni: (a, b) => (b.yil ?? 0) - (a.yil ?? 0),
    };
    return l.sort(s[sirala] || s.puan);
  },

  incelemeKarti(i, ben) {
    const k = this.kullanici(i.kullanici_id);
    return { ...i, kullanici_adi: k.kullanici_adi,
      begeni_sayisi: this.db.inceleme_begeni.filter(b => b.inceleme_id === i.inceleme_id).length,
      yorum_sayisi: this.yorumAgaci(i.inceleme_id).length,
      begendim: this.db.inceleme_begeni.some(b => b.inceleme_id === i.inceleme_id && b.kullanici_id === +ben),
      hedef: this.katalogSatiri(i.album_id ? 'album' : 'sarki', i.album_id || i.sarki_id) };
  },
  hedefAlani(tip) { return tip === 'album' ? 'album_id' : 'sarki_id'; },

  hedefSayfasi(tip, id, ben) {
    const d = this.db, alan = this.hedefAlani(tip);
    const satir = this.katalogSatiri(tip, id);
    if (!satir) this.hata('Kayıt bulunamadı.');
    const incelemeler = d.inceleme.filter(i => i[alan] === +id).map(i => this.incelemeKarti(i, ben))
      .sort((a, b) => b.begeni_sayisi - a.begeni_sayisi || b.olusturma_tarihi.localeCompare(a.olusturma_tarihi));
    const dagilim = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]
      .map(p => ({ puan: p, sayi: incelemeler.filter(i => i.puan === p).length }));
    const kendi = d.inceleme.find(i => i[alan] === +id && i.kullanici_id === +ben);
    const sonuc = { [tip]: satir, incelemeler, dagilim,
      ben: { inceleme: kendi ? { inceleme_id: kendi.inceleme_id, puan: kendi.puan, inceleme_metni: kendi.inceleme_metni } : null,
        dinleme_sayisi: d.dinleme_kaydi.filter(x => x[alan] === +id && x.kullanici_id === +ben).length,
        dinlenecek: d.dinlenecekler.some(x => x[alan] === +id && x.kullanici_id === +ben),
        favori: d[tip + '_favori'].some(x => x[alan] === +id && x.kullanici_id === +ben) } };
    if (tip === 'album') {
      const a = d.album.find(x => x.album_id === +id);
      sonuc.album.cikis_tarihi = a.cikis_tarihi;
      sonuc.sanatcilar = d.album_sanatci.filter(x => x.album_id === +id).map(x => d.sanatci.find(s => s.sanatci_id === x.sanatci_id));
      sonuc.sarkilar = d.sarki.filter(s => s.album_id === +id).sort((a, b) => a.sira_no - b.sira_no)
        .map(s => ({ sarki_id: s.sarki_id, sira_no: s.sira_no, ad: s.ad, sure_sn: s.sure_sn, ortalama: this.ortalama(s),
          tur_adi: d.tur.find(t => t.tur_id === s.tur_id).ad }));
    } else {
      const s = d.sarki.find(x => x.sarki_id === +id);
      Object.assign(sonuc.sarki, { sure_sn: s.sure_sn, sira_no: s.sira_no });
      sonuc.sanatcilar = d.sarki_sanatci.filter(x => x.sarki_id === +id)
        .map(x => ({ ...d.sanatci.find(y => y.sanatci_id === x.sanatci_id), rol: x.rol }))
        .sort((a, b) => a.rol.localeCompare(b.rol));
    }
    return sonuc;
  },

  // sp_inceleme_kaydet'in karsiligi (CK_inceleme_puan + puan ozeti ayni islemde)
  incelemeKaydet({ kullanici_id, album_id, sarki_id, puan, inceleme_metni }) {
    puan = +puan;
    if (![0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].includes(puan)) this.hata('Puan 0,5 ile 5 arasında yarım yıldız adımlı olmalı.');
    const tip = album_id ? 'album' : 'sarki', alan = this.hedefAlani(tip), id = +(album_id || sarki_id);
    const hedef = this.db[tip].find(x => x[alan] === id);
    const metin = (inceleme_metni || '').trim() || null;
    let i = this.db.inceleme.find(x => x[alan] === id && x.kullanici_id === +kullanici_id);
    if (i) {
      hedef.puan_toplami += puan - i.puan;
      Object.assign(i, { puan, inceleme_metni: metin, guncelleme_tarihi: this.simdi() });
    } else {
      i = { inceleme_id: this.yeniId('inceleme', 'inceleme_id'), kullanici_id: +kullanici_id,
        album_id: album_id ? id : null, sarki_id: sarki_id ? id : null, puan, inceleme_metni: metin,
        olusturma_tarihi: this.simdi(), guncelleme_tarihi: null };
      this.db.inceleme.push(i);
      hedef.puan_toplami += puan; hedef.puanlama_sayisi += 1;
    }
    hedef.puan_toplami = Math.round(hedef.puan_toplami * 10) / 10;
    return { inceleme_id: i.inceleme_id };
  },

  yorumAgaci(inceleme_id) {
    const d = this.db, sonuc = [];
    let kat = d.ana_yorum.filter(a => a.inceleme_id === +inceleme_id).map(a => ({ yorum_id: a.yorum_id, ust_yorum_id: null }));
    while (kat.length) {
      sonuc.push(...kat);
      const idler = kat.map(k => k.yorum_id);
      kat = d.cevap_yorum.filter(c => idler.includes(c.ust_yorum_id)).map(c => ({ yorum_id: c.yorum_id, ust_yorum_id: c.ust_yorum_id }));
    }
    return sonuc;
  },
  inceleme(id, ben) {
    const i = this.db.inceleme.find(x => x.inceleme_id === +id);
    if (!i) this.hata('İnceleme bulunamadı.');
    const yorumlar = this.yorumAgaci(id).map(a => {
      const y = this.db.yorum.find(x => x.yorum_id === a.yorum_id);
      return { ...y, ust_yorum_id: a.ust_yorum_id, kullanici_adi: this.kullanici(y.kullanici_id).kullanici_adi };
    }).sort((a, b) => a.tarih.localeCompare(b.tarih));
    const begenenler = this.db.inceleme_begeni.filter(b => b.inceleme_id === +id)
      .sort((a, b) => a.tarih.localeCompare(b.tarih)).map(b => this.kullanici(b.kullanici_id).kullanici_adi);
    return { inceleme: this.incelemeKarti(i, ben), yorumlar, begenenler };
  },
  begen({ kullanici_id, inceleme_id }) {
    if (this.db.inceleme_begeni.some(b => b.kullanici_id === +kullanici_id && b.inceleme_id === +inceleme_id)) this.hata('Bu incelemeyi zaten beğendin.');
    this.db.inceleme_begeni.push({ kullanici_id: +kullanici_id, inceleme_id: +inceleme_id, tarih: this.simdi() });
  },
  begeniSil({ kullanici_id, inceleme_id }) {
    this.db.inceleme_begeni = this.db.inceleme_begeni.filter(b => !(b.kullanici_id === +kullanici_id && b.inceleme_id === +inceleme_id));
  },
  yorumEkle({ kullanici_id, metin, inceleme_id, ust_yorum_id }) {
    if (!(metin || '').trim()) this.hata('Yorum boş olamaz.');
    const yorum_id = this.yeniId('yorum', 'yorum_id');
    this.db.yorum.push({ yorum_id, kullanici_id: +kullanici_id, metin: metin.trim(), tarih: this.simdi() });
    if (ust_yorum_id) this.db.cevap_yorum.push({ yorum_id, ust_yorum_id: +ust_yorum_id });
    else this.db.ana_yorum.push({ yorum_id, inceleme_id: +inceleme_id });
    return { yorum_id };
  },

  dinlemeEkle({ kullanici_id, album_id, sarki_id }) {
    const dinleme_id = this.yeniId('dinleme_kaydi', 'dinleme_id');
    this.db.dinleme_kaydi.push({ dinleme_id, kullanici_id: +kullanici_id, album_id: album_id ? +album_id : null,
      sarki_id: sarki_id ? +sarki_id : null, dinleme_tarihi: this.simdi() });
    return { dinleme_id };
  },
  dinlenecekEkle({ kullanici_id, album_id, sarki_id }) {
    const alan = album_id ? 'album_id' : 'sarki_id', id = +(album_id || sarki_id);
    if (this.db.dinlenecekler.some(x => x.kullanici_id === +kullanici_id && x[alan] === id)) this.hata('Zaten dinleyeceklerin listesinde.');
    this.db.dinlenecekler.push({ liste_id: this.yeniId('dinlenecekler', 'liste_id'), kullanici_id: +kullanici_id,
      album_id: album_id ? id : null, sarki_id: sarki_id ? id : null, ekleme_tarihi: this.simdi() });
  },
  dinlenecekSil({ kullanici_id, album_id, sarki_id }) {
    const alan = album_id ? 'album_id' : 'sarki_id', id = +(album_id || sarki_id);
    this.db.dinlenecekler = this.db.dinlenecekler.filter(x => !(x.kullanici_id === +kullanici_id && x[alan] === id));
  },
  favoriEkle({ kullanici_id, album_id, sarki_id }) {
    const tip = album_id ? 'album' : 'sarki', alan = this.hedefAlani(tip), id = +(album_id || sarki_id);
    const liste = this.db[tip + '_favori'].filter(f => f.kullanici_id === +kullanici_id);
    if (liste.some(f => f[alan] === id)) this.hata('Zaten favorilerinde.');
    const sira = [1, 2, 3].find(n => !liste.some(f => f.sira === n));
    if (!sira) this.hata(`En fazla 3 favori ${tip === 'album' ? 'albüm' : 'şarkı'} seçebilirsin. Önce profilinden birini çıkar.`);
    this.db[tip + '_favori'].push({ kullanici_id: +kullanici_id, [alan]: id, sira });
    return { sira };
  },
  favoriSil({ kullanici_id, album_id, sarki_id }) {
    const tip = album_id ? 'album' : 'sarki', alan = this.hedefAlani(tip), id = +(album_id || sarki_id);
    this.db[tip + '_favori'] = this.db[tip + '_favori'].filter(f => !(f.kullanici_id === +kullanici_id && f[alan] === id));
  },

  sanatci(id) {
    const d = this.db, s = d.sanatci.find(x => x.sanatci_id === +id);
    if (!s) this.hata('Sanatçı bulunamadı.');
    const albumler = d.album_sanatci.filter(x => x.sanatci_id === +id).map(x => this.katalogSatiri('album', x.album_id))
      .sort((a, b) => (a.yil ?? 9999) - (b.yil ?? 9999));
    const sarkilar = d.sarki_sanatci.filter(x => x.sanatci_id === +id)
      .map(x => ({ ...this.katalogSatiri('sarki', x.sarki_id), rol: x.rol }))
      .sort((a, b) => (b.ortalama ?? -1) - (a.ortalama ?? -1));
    return { sanatci: s, albumler, sarkilar };
  },

  favoriTur(kid) {
    const d = this.db, sayac = {};
    d.dinleme_kaydi.filter(x => x.kullanici_id === +kid).forEach(x => {
      const turler = new Set(d.sarki.filter(s => s.sarki_id === x.sarki_id || (x.album_id && s.album_id === x.album_id)).map(s => s.tur_id));
      turler.forEach(t => { sayac[t] = (sayac[t] || 0) + 1; });
    });
    const en = Object.entries(sayac).sort((a, b) => b[1] - a[1])[0];
    return en ? { ad: d.tur.find(t => t.tur_id === +en[0]).ad, dinleme: en[1] } : null;
  },
  profil(ad, ben) {
    const d = this.db, k = d.kullanici.find(x => x.kullanici_adi === ad);
    if (!k) this.hata('Kullanıcı bulunamadı.');
    const id = k.kullanici_id, kisa = x => ({ kullanici_id: x, kullanici_adi: this.kullanici(x).kullanici_adi });
    const hedefSatiri = x => x.album_id ? this.katalogSatiri('album', x.album_id) : this.katalogSatiri('sarki', x.sarki_id);
    const puanim = x => (d.inceleme.find(i => i.kullanici_id === id && (x.album_id ? i.album_id === x.album_id : i.sarki_id === x.sarki_id)) || {}).puan ?? null;
    return {
      kullanici: { kullanici_id: id, kullanici_adi: k.kullanici_adi, kayit_tarihi: k.kayit_tarihi },
      sayilar: { dinleme: d.dinleme_kaydi.filter(x => x.kullanici_id === id).length,
        inceleme: d.inceleme.filter(x => x.kullanici_id === id).length,
        takipci: d.takip.filter(x => x.takip_edilen_id === id).length,
        takip: d.takip.filter(x => x.takip_eden_id === id).length },
      favori_tur: this.favoriTur(id),
      favori_albumler: d.album_favori.filter(f => f.kullanici_id === id).sort((a, b) => a.sira - b.sira)
        .map(f => ({ sira: f.sira, ...this.katalogSatiri('album', f.album_id) })),
      favori_sarkilar: d.sarki_favori.filter(f => f.kullanici_id === id).sort((a, b) => a.sira - b.sira)
        .map(f => ({ sira: f.sira, ...this.katalogSatiri('sarki', f.sarki_id) })),
      incelemeler: d.inceleme.filter(i => i.kullanici_id === id).map(i => this.incelemeKarti(i, ben))
        .sort((a, b) => b.olusturma_tarihi.localeCompare(a.olusturma_tarihi)),
      gunluk: d.dinleme_kaydi.filter(x => x.kullanici_id === id).sort((a, b) => b.dinleme_tarihi.localeCompare(a.dinleme_tarihi))
        .map(x => ({ dinleme_id: x.dinleme_id, dinleme_tarihi: x.dinleme_tarihi, puan: puanim(x), ...hedefSatiri(x) })),
      dinlenecekler: d.dinlenecekler.filter(x => x.kullanici_id === id).sort((a, b) => b.ekleme_tarihi.localeCompare(a.ekleme_tarihi))
        .map(x => ({ liste_id: x.liste_id, ekleme_tarihi: x.ekleme_tarihi, ...hedefSatiri(x) })),
      takipciler: d.takip.filter(x => x.takip_edilen_id === id).map(x => kisa(x.takip_eden_id)),
      takip_edilenler: d.takip.filter(x => x.takip_eden_id === id).map(x => kisa(x.takip_edilen_id)),
      takip_ediyorum: d.takip.some(x => x.takip_eden_id === +ben && x.takip_edilen_id === id),
    };
  },
  takipEt({ takip_eden_id, takip_edilen_id }) {
    if (+takip_eden_id === +takip_edilen_id) this.hata('Kendini takip edemezsin.');
    if (this.db.takip.some(x => x.takip_eden_id === +takip_eden_id && x.takip_edilen_id === +takip_edilen_id)) this.hata('Zaten takip ediyorsun.');
    this.db.takip.push({ takip_eden_id: +takip_eden_id, takip_edilen_id: +takip_edilen_id, tarih: this.simdi() });
  },
  takipBirak({ takip_eden_id, takip_edilen_id }) {
    this.db.takip = this.db.takip.filter(x => !(x.takip_eden_id === +takip_eden_id && x.takip_edilen_id === +takip_edilen_id));
  },

  akis(ben) {
    const takip = this.db.takip.filter(t => t.takip_eden_id === +ben).map(t => t.takip_edilen_id);
    const zaman = i => i.guncelleme_tarihi || i.olusturma_tarihi;
    const incelemeler = this.db.inceleme.filter(i => takip.includes(i.kullanici_id))
      .sort((a, b) => zaman(b).localeCompare(zaman(a))).slice(0, 12).map(i => this.incelemeKarti(i, ben));
    const populer = this.tumKatalog('album').filter(a => a.puanlama_sayisi > 0)
      .sort((a, b) => b.ortalama - a.ortalama || b.puanlama_sayisi - a.puanlama_sayisi).slice(0, 6);
    return { incelemeler, populer };
  },

  // 07_ileri_sorgular.sql'deki 5 sorgunun karsiligi
  istatistik() {
    const d = this.db, tur = id => d.tur.find(t => t.tur_id === id).ad, ad = id => this.kullanici(id).kullanici_adi;
    const grupla = (liste, anahtar) => liste.reduce((m, x) => ((m[anahtar(x)] ||= []).push(x), m), {});
    const ort = l => +(l.reduce((s, x) => s + x, 0) / l.length).toFixed(2);

    const t1 = {};
    d.dinleme_kaydi.forEach(x => {
      new Set(d.sarki.filter(s => s.sarki_id === x.sarki_id || (x.album_id && s.album_id === x.album_id)).map(s => s.tur_id))
        .forEach(t => { (t1[t] ||= []).push(x); });
    });
    const sorgu1 = Object.entries(t1).map(([t, l]) => ({ tur: tur(+t), dinleme_sayisi: l.length,
      dinleyen_kisi: new Set(l.map(x => x.kullanici_id)).size }))
      .filter(r => r.dinleyen_kisi >= 2).sort((a, b) => b.dinleme_sayisi - a.dinleme_sayisi);

    const sorgu2 = d.sanatci.map(s => {
      const p = d.inceleme.filter(i => i.album_id && d.album_sanatci.some(x => x.sanatci_id === s.sanatci_id && x.album_id === i.album_id)).map(i => i.puan);
      return { sanatci: s.ad, inceleme_sayisi: p.length, ortalama_puan: p.length ? ort(p) : null, en_yuksek_puan: p.length ? Math.max(...p) : null };
    }).filter(r => r.inceleme_sayisi >= 2).sort((a, b) => b.ortalama_puan - a.ortalama_puan || b.inceleme_sayisi - a.inceleme_sayisi);

    const sorgu3 = Object.entries(grupla(d.inceleme_begeni.map(b => ({ b, i: d.inceleme.find(i => i.inceleme_id === b.inceleme_id) })), x => x.i.kullanici_id))
      .map(([k, l]) => ({ kullanici_adi: ad(+k), begenilen_inceleme: new Set(l.map(x => x.i.inceleme_id)).size, toplam_begeni: l.length }))
      .filter(r => r.toplam_begeni >= 2).sort((a, b) => b.toplam_begeni - a.toplam_begeni || a.kullanici_adi.localeCompare(b.kullanici_adi, 'tr'));

    const sorgu4 = d.album.map(a => {
      const s = d.sarki.filter(x => x.album_id === a.album_id), sn = s.reduce((t, x) => t + x.sure_sn, 0);
      return { album: a.ad, sarki_sayisi: s.length, toplam_dakika: Math.floor(sn / 60), tur_sayisi: new Set(s.map(x => x.tur_id)).size, _sn: sn };
    }).filter(r => r._sn >= 600).sort((a, b) => b.sarki_sayisi - a.sarki_sayisi || b.toplam_dakika - a.toplam_dakika)
      .map(({ _sn, ...r }) => r);

    const sorgu5 = d.kullanici.map(k => {
      const takip = d.takip.filter(t => t.takip_eden_id === k.kullanici_id).map(t => t.takip_edilen_id);
      const inc = d.inceleme.filter(i => takip.includes(i.kullanici_id));
      return { kullanici_adi: k.kullanici_adi, takip_ettigi: new Set(inc.map(i => i.kullanici_id)).size,
        akistaki_inceleme: inc.length, akis_ortalamasi: inc.length ? ort(inc.map(i => i.puan)) : null };
    }).filter(r => r.akistaki_inceleme >= 3).sort((a, b) => b.akistaki_inceleme - a.akistaki_inceleme || a.kullanici_adi.localeCompare(b.kullanici_adi, 'tr'));

    return { sorgu1, sorgu2, sorgu3, sorgu4, sorgu5 };
  },
};
