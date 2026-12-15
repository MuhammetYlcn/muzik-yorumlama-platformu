// Ornek veri: 02_ornek_veri.sql ile birebir ayni tablolar, sutun adlari ve degerler.
// Backend baglanmadan once arayuz bu veriyle calisir (api.js -> AYAR.ornekVeri = true).
// Backend baglaninca bu dosya kullanilmaz.

function tablo(sutunlar, satirlar) {
  return satirlar.map(s => Object.fromEntries(sutunlar.map((c, i) => [c, s[i]])));
}

const ORNEK_VERI = {
  sanatci: tablo(['sanatci_id', 'ad', 'ulke'], [
    [1, 'Pink Floyd', 'İngiltere'], [2, 'Michael Jackson', 'ABD'], [3, 'Daft Punk', 'Fransa'],
    [4, 'Kendrick Lamar', 'ABD'], [5, 'Tony Bennett', 'ABD'], [6, 'Lady Gaga', 'ABD'],
    [7, 'Şebnem Ferah', 'Türkiye'], [8, 'maNga', 'Türkiye'], [9, 'Metallica', 'ABD'],
    [10, 'Pharrell Williams', 'ABD'], [11, 'Rihanna', 'Barbados'], [12, 'Göksel', 'Türkiye'],
    [13, 'The Beatles', 'İngiltere'], [14, 'Tarkan', 'Türkiye'],
  ]),

  tur: tablo(['tur_id', 'ad'], [
    [1, 'Rock'], [2, 'Pop'], [3, 'Elektronik'], [4, 'Hip-Hop'], [5, 'Caz'], [6, 'Metal'],
  ]),

  album: tablo(['album_id', 'ad', 'cikis_tarihi', 'puan_toplami', 'puanlama_sayisi'], [
    [1, 'The Dark Side of the Moon', '1973-03-01', 0, 0], [2, 'Thriller', '1982-11-29', 0, 0],
    [3, 'Random Access Memories', '2013-05-17', 0, 0], [4, 'DAMN.', '2017-04-14', 0, 0],
    [5, 'Cheek to Cheek', '2014-09-19', 0, 0], [6, 'Can Kırıkları', null, 0, 0],
    [7, 'maNga', null, 0, 0], [8, 'Master of Puppets', '1986-03-03', 0, 0],
  ]),

  sarki: tablo(['sarki_id', 'album_id', 'tur_id', 'ad', 'sira_no', 'sure_sn', 'puan_toplami', 'puanlama_sayisi'], [
    [1, 1, 1, 'Time', 4, 413, 0, 0], [2, 1, 1, 'Money', 6, 382, 0, 0],
    [3, 2, 2, 'Billie Jean', 6, 294, 0, 0], [4, 2, 1, 'Beat It', 5, 258, 0, 0], [5, 2, 2, 'Thriller', 4, 357, 0, 0],
    [6, 3, 3, 'Get Lucky', 8, 369, 0, 0], [7, 3, 3, 'Lose Yourself to Dance', 6, 353, 0, 0],
    [8, 4, 4, 'HUMBLE.', 8, 177, 0, 0], [9, 4, 4, 'LOYALTY.', 6, 227, 0, 0], [10, 4, 4, 'DNA.', 2, 185, 0, 0],
    [11, 5, 5, 'Anything Goes', 1, 124, 0, 0], [12, 5, 5, 'Cheek to Cheek', 2, 170, 0, 0],
    [13, 6, 1, 'Can Kırıkları', 1, 250, 0, 0], [14, 6, 1, 'Çakıl Taşları', 2, 245, 0, 0],
    [15, 7, 1, 'Bir Kadın Çizeceksin', 2, 220, 0, 0], [16, 7, 1, 'Dursun Zaman', 5, 260, 0, 0],
    [17, 8, 6, 'Master of Puppets', 2, 515, 0, 0], [18, 8, 6, 'Battery', 1, 312, 0, 0],
    [19, null, 1, 'Hey Jude', null, 431, 0, 0], [20, null, 2, 'Geççek', null, 200, 0, 0],
  ]),

  album_sanatci: tablo(['album_id', 'sanatci_id'], [
    [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [5, 6], [6, 7], [7, 8], [8, 9],
  ]),

  sarki_sanatci: tablo(['sarki_id', 'sanatci_id', 'rol'], [
    [1, 1, 'Ana'], [2, 1, 'Ana'], [3, 2, 'Ana'], [4, 2, 'Ana'], [5, 2, 'Ana'],
    [6, 3, 'Ana'], [6, 10, 'Konuk'], [7, 3, 'Ana'], [7, 10, 'Konuk'],
    [8, 4, 'Ana'], [9, 4, 'Ana'], [9, 11, 'Konuk'], [10, 4, 'Ana'],
    [11, 5, 'Ana'], [11, 6, 'Ana'], [12, 5, 'Ana'], [12, 6, 'Ana'],
    [13, 7, 'Ana'], [14, 7, 'Ana'], [15, 8, 'Ana'], [16, 8, 'Ana'], [16, 12, 'Konuk'],
    [17, 9, 'Ana'], [18, 9, 'Ana'], [19, 13, 'Ana'], [20, 14, 'Ana'],
  ]),

  kullanici: tablo(['kullanici_id', 'kullanici_adi', 'eposta', 'sifre_hash', 'dogum_tarihi', 'kayit_tarihi'], [
    [1, 'ayse', 'ayse@example.com', 'ornek_hash_1', '2003-04-12', '2026-05-02T10:15:00'],
    [2, 'mehmet', 'mehmet@example.com', 'ornek_hash_2', '2001-11-30', '2026-05-05T18:40:00'],
    [3, 'zeynep', 'zeynep@example.com', 'ornek_hash_3', '2004-07-21', '2026-05-11T09:05:00'],
    [4, 'ali', 'ali@example.com', 'ornek_hash_4', null, '2026-05-20T21:30:00'],
    [5, 'elif', 'elif@example.com', 'ornek_hash_5', '2002-09-03', '2026-06-01T12:00:00'],
    [6, 'can', 'can@example.com', 'ornek_hash_6', '2000-01-15', '2026-06-03T16:20:00'],
    [7, 'deniz', 'deniz@example.com', 'ornek_hash_7', null, '2026-06-10T08:45:00'],
    [8, 'ece', 'ece@example.com', 'ornek_hash_8', '2005-02-28', '2026-06-18T19:10:00'],
  ]),

  album_favori: tablo(['kullanici_id', 'album_id', 'sira'], [
    [1, 1, 1], [1, 3, 2], [1, 2, 3], [2, 1, 1], [3, 6, 1], [3, 1, 2],
    [4, 4, 1], [5, 2, 1], [6, 2, 1], [6, 3, 2], [8, 6, 1],
  ]),

  sarki_favori: tablo(['kullanici_id', 'sarki_id', 'sira'], [
    [1, 2, 1], [1, 1, 2], [2, 19, 1], [2, 17, 2], [3, 13, 1], [3, 14, 2],
    [4, 8, 1], [4, 10, 2], [5, 6, 1], [5, 3, 2], [5, 5, 3], [6, 6, 1], [8, 14, 1],
  ]),

  dinleme_kaydi: tablo(['dinleme_id', 'kullanici_id', 'album_id', 'sarki_id', 'dinleme_tarihi'], [
    [1, 1, 1, null, '2026-06-03T20:00:00'], [2, 1, 1, null, '2026-07-12T22:10:00'], [3, 1, 3, null, '2026-08-01T18:30:00'],
    [4, 1, null, 2, '2026-08-20T09:15:00'], [5, 1, null, 2, '2026-09-02T09:20:00'],
    [6, 2, 1, null, '2026-06-15T21:00:00'], [7, 2, null, 19, '2026-07-01T11:45:00'], [8, 2, null, 19, '2026-09-18T23:05:00'], [9, 2, null, 17, '2026-10-04T17:00:00'],
    [10, 3, 1, null, '2026-06-20T14:00:00'], [11, 3, 6, null, '2026-07-07T19:30:00'], [12, 3, null, 13, '2026-08-15T10:00:00'], [13, 3, 6, null, '2026-10-21T20:00:00'],
    [14, 4, 4, null, '2026-06-25T22:30:00'], [15, 4, null, 8, '2026-07-19T13:00:00'], [16, 4, null, 8, '2026-08-09T13:30:00'], [17, 4, null, 10, '2026-10-30T15:15:00'],
    [18, 5, 2, null, '2026-07-04T18:00:00'], [19, 5, null, 6, '2026-08-11T21:40:00'], [20, 5, null, 3, '2026-09-25T08:50:00'], [21, 5, null, 3, '2026-11-02T08:55:00'],
    [22, 6, 2, null, '2026-07-16T20:20:00'], [23, 6, null, 6, '2026-08-28T12:10:00'], [24, 6, 3, null, '2026-11-05T19:00:00'],
    [25, 7, 5, null, '2026-08-05T22:00:00'], [26, 7, null, 12, '2026-09-10T23:00:00'],
    [27, 8, 6, null, '2026-08-18T17:30:00'], [28, 8, null, 20, '2026-09-01T16:00:00'], [29, 8, null, 14, '2026-10-12T18:25:00'], [30, 8, null, 14, '2026-11-10T18:30:00'],
  ]),

  dinlenecekler: tablo(['liste_id', 'kullanici_id', 'album_id', 'sarki_id', 'ekleme_tarihi'], [
    [1, 1, 4, null, '2026-10-01T10:00:00'], [2, 1, null, 17, '2026-10-02T11:00:00'],
    [3, 2, 3, null, '2026-10-05T12:00:00'], [4, 3, 8, null, '2026-10-08T13:00:00'],
    [5, 4, null, 1, '2026-10-15T14:00:00'], [6, 5, 5, null, '2026-10-20T15:00:00'],
    [7, 6, null, 16, '2026-10-25T16:00:00'], [8, 8, 2, null, '2026-11-01T17:00:00'],
  ]),

  inceleme: tablo(['inceleme_id', 'kullanici_id', 'album_id', 'sarki_id', 'puan', 'inceleme_metni', 'olusturma_tarihi', 'guncelleme_tarihi'], [
    [1, 1, 1, null, 5.0, 'Baştan sona kusursuz.', '2026-06-04T10:00:00', null],
    [2, 2, 1, null, 4.5, 'Her dinleyişte yeni bir şey buluyorum.', '2026-06-16T11:00:00', null],
    [3, 3, 1, null, 3.0, 'Güzel ama bana biraz ağır geldi.', '2026-06-21T12:00:00', null],
    [4, 1, 3, null, 4.0, 'Prodüksiyon çok temiz.', '2026-08-02T13:00:00', null],
    [5, 4, 4, null, 4.5, 'Sözleri üzerine düşünmek gerekiyor.', '2026-06-26T14:00:00', '2026-07-20T09:30:00'],
    [6, 5, 2, null, 5.0, 'Pop müziğin zirvesi.', '2026-07-05T15:00:00', null],
    [7, 6, 2, null, 4.0, null, '2026-07-17T16:00:00', null],
    [8, 7, 5, null, 3.5, 'Sakin akşamlar için ideal.', '2026-08-06T17:00:00', null],
    [9, 8, 6, null, 4.5, 'Harika albüm.', '2026-08-19T18:00:00', null],
    [10, 3, 6, null, 5.0, 'Yıllardır eskimiyor.', '2026-07-08T19:00:00', '2026-10-22T20:15:00'],
    [11, 4, null, 8, 5.0, 'Giriş ritmi bağımlılık yapıyor.', '2026-07-20T20:00:00', null],
    [12, 2, null, 19, 4.5, 'Sonu hiç bitmesin.', '2026-07-02T21:00:00', null],
    [13, 6, null, 6, 4.0, null, '2026-08-29T22:00:00', null],
    [14, 1, null, 2, 3.5, 'Bas gitar çok iyi.', '2026-08-21T10:30:00', null],
    [15, 8, null, 20, 2.5, 'Beklediğim kadar iyi değil.', '2026-09-02T11:30:00', null],
    [16, 5, null, 6, 4.5, 'Dans etmeden dinlenmiyor.', '2026-08-12T12:30:00', null],
  ]),

  takip: tablo(['takip_eden_id', 'takip_edilen_id', 'tarih'], [
    [1, 2, '2026-06-05T10:00:00'], [1, 3, '2026-06-06T10:00:00'], [2, 1, '2026-06-07T10:00:00'], [2, 3, '2026-06-08T10:00:00'],
    [3, 1, '2026-06-22T10:00:00'], [3, 8, '2026-08-20T10:00:00'], [4, 2, '2026-06-27T10:00:00'], [5, 6, '2026-07-18T10:00:00'],
    [6, 5, '2026-07-18T11:00:00'], [6, 1, '2026-07-19T10:00:00'], [7, 1, '2026-08-07T10:00:00'], [7, 5, '2026-08-08T10:00:00'],
    [8, 3, '2026-08-20T12:00:00'], [8, 1, '2026-08-21T10:00:00'],
  ]),

  inceleme_begeni: tablo(['kullanici_id', 'inceleme_id', 'tarih'], [
    [2, 1, '2026-06-17T10:00:00'], [3, 1, '2026-06-22T10:05:00'], [6, 1, '2026-07-19T10:05:00'], [7, 1, '2026-08-07T10:05:00'], [8, 1, '2026-08-21T10:05:00'],
    [1, 2, '2026-06-18T10:00:00'], [4, 2, '2026-06-27T10:05:00'], [2, 4, '2026-08-03T10:00:00'], [2, 5, '2026-07-21T10:00:00'],
    [6, 6, '2026-07-18T12:00:00'], [7, 6, '2026-08-08T10:05:00'], [3, 9, '2026-08-20T10:05:00'], [8, 10, '2026-08-20T12:05:00'], [1, 10, '2026-07-09T10:00:00'],
    [1, 12, '2026-07-03T10:00:00'], [6, 16, '2026-08-29T10:00:00'],
  ]),

  yorum: tablo(['yorum_id', 'kullanici_id', 'metin', 'tarih'], [
    [1, 3, 'Harika albüm.', '2026-06-22T11:00:00'],
    [2, 2, 'Katılıyorum.', '2026-06-22T12:00:00'],
    [3, 4, 'Ben katılmıyorum.', '2026-06-23T09:00:00'],
    [4, 3, 'Neden?', '2026-06-23T10:00:00'],
    [5, 1, 'Bence 3 az olmuş.', '2026-06-24T10:00:00'],
    [6, 3, 'Zevk meselesi.', '2026-06-24T11:00:00'],
    [7, 6, 'Kesinlikle.', '2026-07-18T13:00:00'],
    [8, 8, 'Ben de çok seviyorum.', '2026-08-20T13:00:00'],
    [9, 3, 'En sevdiğin şarkı hangisi?', '2026-08-20T14:00:00'],
    [10, 8, 'Çakıl Taşları.', '2026-08-20T15:00:00'],
  ]),

  ana_yorum: tablo(['yorum_id', 'inceleme_id'], [[1, 1], [5, 3], [7, 6], [8, 10]]),
  cevap_yorum: tablo(['yorum_id', 'ust_yorum_id'], [[2, 1], [3, 2], [4, 3], [6, 5], [9, 8], [10, 9]]),
};

// 02_ornek_veri.sql'in sonundaki UPDATE'lerin karsiligi: puan ozetleri incelemelerden hesaplanir
for (const i of ORNEK_VERI.inceleme) {
  const hedef = i.album_id
    ? ORNEK_VERI.album.find(a => a.album_id === i.album_id)
    : ORNEK_VERI.sarki.find(s => s.sarki_id === i.sarki_id);
  hedef.puan_toplami += i.puan;
  hedef.puanlama_sayisi += 1;
}
