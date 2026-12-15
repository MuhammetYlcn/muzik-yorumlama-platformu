-- Final raporu 8. soru: 5 ileri sorgu (en az 3 tablo JOIN + aggregate + GROUP BY / HAVING)
-- Arayuzdeki "Istatistikler" sayfasi bu sorgularin sonuclarini gosterir.
USE MuzikPlatformu;
GO

-- Sorgu 1: Turlere gore dinleme sayisi ve dinleyen kisi sayisi.
-- Album dinlemesi, albumdeki her turu bir kez sayar (Thriller hem Pop hem Rock).
-- En az 2 farkli kullanicinin dinledigi turler listelenir.
SELECT t.ad                           AS tur,
       COUNT(DISTINCT d.dinleme_id)   AS dinleme_sayisi,
       COUNT(DISTINCT d.kullanici_id) AS dinleyen_kisi
FROM dbo.dinleme_kaydi d
JOIN dbo.sarki s ON s.sarki_id = d.sarki_id OR s.album_id = d.album_id
JOIN dbo.tur   t ON t.tur_id   = s.tur_id
GROUP BY t.tur_id, t.ad
HAVING COUNT(DISTINCT d.kullanici_id) >= 2
ORDER BY dinleme_sayisi DESC;

-- Sorgu 2: Sanatcilarin albumlerine verilen ortalama puan.
-- En az 2 inceleme almis sanatcilar.
SELECT sa.ad                            AS sanatci,
       COUNT(i.inceleme_id)             AS inceleme_sayisi,
       CAST(AVG(i.puan) AS DECIMAL(3,2)) AS ortalama_puan,
       MAX(i.puan)                      AS en_yuksek_puan
FROM dbo.sanatci sa
JOIN dbo.album_sanatci asa ON asa.sanatci_id = sa.sanatci_id
JOIN dbo.album         a   ON a.album_id     = asa.album_id
JOIN dbo.inceleme      i   ON i.album_id     = a.album_id
GROUP BY sa.sanatci_id, sa.ad
HAVING COUNT(i.inceleme_id) >= 2
ORDER BY ortalama_puan DESC, inceleme_sayisi DESC;

-- Sorgu 3: Incelemeleri en cok begeni alan kullanicilar.
-- Toplam en az 2 begeni almis kullanicilar.
SELECT k.kullanici_adi,
       COUNT(DISTINCT i.inceleme_id) AS begenilen_inceleme,
       COUNT(*)                      AS toplam_begeni
FROM dbo.kullanici k
JOIN dbo.inceleme        i ON i.kullanici_id = k.kullanici_id
JOIN dbo.inceleme_begeni b ON b.inceleme_id  = i.inceleme_id
GROUP BY k.kullanici_id, k.kullanici_adi
HAVING COUNT(*) >= 2
ORDER BY toplam_begeni DESC, k.kullanici_adi;

-- Sorgu 4: Albumlerin sarki sayisi, toplam suresi ve kac farkli ture yayildigi.
-- Katalogdaki sarkilarinin toplami en az 10 dakika olan albumler.
SELECT a.ad                       AS album,
       COUNT(s.sarki_id)          AS sarki_sayisi,
       SUM(s.sure_sn) / 60        AS toplam_dakika,
       COUNT(DISTINCT t.tur_id)   AS tur_sayisi
FROM dbo.album a
JOIN dbo.sarki s ON s.album_id = a.album_id
JOIN dbo.tur   t ON t.tur_id   = s.tur_id
GROUP BY a.album_id, a.ad
HAVING SUM(s.sure_sn) >= 600
ORDER BY sarki_sayisi DESC, toplam_dakika DESC;

-- Sorgu 5: Her kullanicinin akisi: takip ettigi kisilerin yazdigi inceleme sayisi ve ortalama puani.
-- Akisinda en az 3 inceleme olan kullanicilar.
SELECT k.kullanici_adi,
       COUNT(DISTINCT t.takip_edilen_id) AS takip_ettigi,
       COUNT(i.inceleme_id)              AS akistaki_inceleme,
       CAST(AVG(i.puan) AS DECIMAL(3,2)) AS akis_ortalamasi
FROM dbo.kullanici k
JOIN dbo.takip    t ON t.takip_eden_id = k.kullanici_id
JOIN dbo.inceleme i ON i.kullanici_id  = t.takip_edilen_id
GROUP BY k.kullanici_id, k.kullanici_adi
HAVING COUNT(i.inceleme_id) >= 3
ORDER BY akistaki_inceleme DESC, k.kullanici_adi;
