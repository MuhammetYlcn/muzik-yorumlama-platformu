-- Her blok anomaliyi gosterir, sonunda ROLLBACK ile degisikligi geri alir.
-- Bloklari SSMS'te tek tek secip F5 ile calistirin ve sonucun goruntusunu alin.
USE MuzikPlatformu;
GO
-- Ornek 1 (1NF, silme): 3 numarali kullanici silinir, listelerde hayalet numara kalir
BEGIN TRANSACTION;
DELETE FROM nf.kullanici_bozuk WHERE kullanici_id = 3;
SELECT kullanici_id, kullanici_adi, takip_edilenler FROM nf.kullanici_bozuk WHERE N'; ' + takip_edilenler LIKE N'%; 3:%';
ROLLBACK;
GO
-- Ornek 2 (1NF, guncelleme): ulke tek sarkida duzeltilir, digerlerinde eski kalir
BEGIN TRANSACTION;
UPDATE nf.katalog_bozuk SET sanatcilar = REPLACE(sanatcilar, N'3:Daft Punk:Fransa', N'3:Daft Punk:FRANSA (yeni)') WHERE sarki_id = 6;
SELECT sarki_id, sarki_adi, sanatcilar FROM nf.katalog_bozuk WHERE sanatcilar LIKE N'%Daft Punk%';
ROLLBACK;
GO
-- Ornek 3 (2NF, ekleme): sarkisi olmayan sanatci eklenemez (HATA BEKLENIR: sarki_id NULL olamaz)
BEGIN TRANSACTION;
BEGIN TRY
    INSERT INTO nf.sarki_sanatci_1nf (sarki_id, sanatci_id, rol, sanatci_adi, ulke) VALUES (NULL, 15, N'Ana', N'Sezen Aksu', N'Türkiye');
END TRY
BEGIN CATCH
    SELECT ERROR_NUMBER() AS hata_no, ERROR_MESSAGE() AS hata_mesaji;
END CATCH;
ROLLBACK;
GO
-- Ornek 4 (3NF, silme): caz sarkilari silinince Caz turu ve album bilgisi de kaybolur
BEGIN TRANSACTION;
SELECT DISTINCT tur_id, tur_adi FROM nf.sarki_2nf;
DELETE FROM nf.sarki_2nf WHERE sarki_id IN (11, 12);
SELECT DISTINCT tur_id, tur_adi FROM nf.sarki_2nf;
ROLLBACK;
GO
-- Ornek 5 (3NF, guncelleme): cevap, ust yorumundan farkli bir incelemede gorunur
BEGIN TRANSACTION;
UPDATE nf.yorum_2nf SET inceleme_id = 9 WHERE yorum_id = 2;
SELECT c.yorum_id, c.inceleme_id AS cevabin_incelemesi, u.yorum_id AS ust_yorum_id, u.inceleme_id AS ust_yorumun_incelemesi
FROM nf.yorum_2nf c JOIN nf.yorum_2nf u ON u.yorum_id = c.ust_yorum_id WHERE c.inceleme_id <> u.inceleme_id;
ROLLBACK;
GO
-- Ornek 6 (BCNF, guncelleme): ad tek begenide degisir, ayni kullanici iki farkli adla gorunur
BEGIN TRANSACTION;
UPDATE nf.begeni_3nf SET kullanici_adi = N'mehmet_yeni' WHERE kullanici_id = 2 AND inceleme_id = 1;
SELECT kullanici_id, inceleme_id, kullanici_adi FROM nf.begeni_3nf WHERE kullanici_id = 2;
ROLLBACK;
GO
