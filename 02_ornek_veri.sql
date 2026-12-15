-- Ornek veri. Bos tablolarda bir kez calistirilir.
-- Kullanicilar uydurmadir. Sarki sureleri ve sira numaralari yaklasik olabilir.
USE MuzikPlatformu;
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO
IF EXISTS (SELECT 1 FROM dbo.sanatci) OR EXISTS (SELECT 1 FROM dbo.kullanici) OR EXISTS (SELECT 1 FROM dbo.tur)
    THROW 50001, N'Tablolarda zaten veri var, ornek veri eklenmedi.', 1;

BEGIN TRANSACTION;

-- IDENTITY_INSERT: numaralari elle verebilmek icin (ayni anda tek tabloda acik olabilir)
SET IDENTITY_INSERT dbo.sanatci ON;
INSERT INTO dbo.sanatci (sanatci_id, ad, ulke) VALUES
(1, N'Pink Floyd', N'İngiltere'), (2, N'Michael Jackson', N'ABD'), (3, N'Daft Punk', N'Fransa'),
(4, N'Kendrick Lamar', N'ABD'), (5, N'Tony Bennett', N'ABD'), (6, N'Lady Gaga', N'ABD'),
(7, N'Şebnem Ferah', N'Türkiye'), (8, N'maNga', N'Türkiye'), (9, N'Metallica', N'ABD'),
(10, N'Pharrell Williams', N'ABD'), (11, N'Rihanna', N'Barbados'), (12, N'Göksel', N'Türkiye'),
(13, N'The Beatles', N'İngiltere'), (14, N'Tarkan', N'Türkiye');
SET IDENTITY_INSERT dbo.sanatci OFF;

SET IDENTITY_INSERT dbo.tur ON;
INSERT INTO dbo.tur (tur_id, ad) VALUES
(1, N'Rock'), (2, N'Pop'), (3, N'Elektronik'), (4, N'Hip-Hop'), (5, N'Caz'), (6, N'Metal');
SET IDENTITY_INSERT dbo.tur OFF;

SET IDENTITY_INSERT dbo.album ON;
INSERT INTO dbo.album (album_id, ad, cikis_tarihi) VALUES
(1, N'The Dark Side of the Moon', '19730301'), (2, N'Thriller', '19821129'),
(3, N'Random Access Memories', '20130517'), (4, N'DAMN.', '20170414'),
(5, N'Cheek to Cheek', '20140919'), (6, N'Can Kırıkları', NULL),
(7, N'maNga', NULL), (8, N'Master of Puppets', '19860303');
SET IDENTITY_INSERT dbo.album OFF;

SET IDENTITY_INSERT dbo.sarki ON;
INSERT INTO dbo.sarki (sarki_id, album_id, tur_id, ad, sira_no, sure_sn) VALUES
(1, 1, 1, N'Time', 4, 413), (2, 1, 1, N'Money', 6, 382),
(3, 2, 2, N'Billie Jean', 6, 294), (4, 2, 1, N'Beat It', 5, 258), (5, 2, 2, N'Thriller', 4, 357),
(6, 3, 3, N'Get Lucky', 8, 369), (7, 3, 3, N'Lose Yourself to Dance', 6, 353),
(8, 4, 4, N'HUMBLE.', 8, 177), (9, 4, 4, N'LOYALTY.', 6, 227), (10, 4, 4, N'DNA.', 2, 185),
(11, 5, 5, N'Anything Goes', 1, 124), (12, 5, 5, N'Cheek to Cheek', 2, 170),
(13, 6, 1, N'Can Kırıkları', 1, 250), (14, 6, 1, N'Çakıl Taşları', 2, 245),
(15, 7, 1, N'Bir Kadın Çizeceksin', 2, 220), (16, 7, 1, N'Dursun Zaman', 5, 260),
(17, 8, 6, N'Master of Puppets', 2, 515), (18, 8, 6, N'Battery', 1, 312),
(19, NULL, 1, N'Hey Jude', NULL, 431), (20, NULL, 2, N'Geççek', NULL, 200);
SET IDENTITY_INSERT dbo.sarki OFF;

INSERT INTO dbo.album_sanatci (album_id, sanatci_id) VALUES
(1, 1), (2, 2), (3, 3), (4, 4), (5, 5), (5, 6), (6, 7), (7, 8), (8, 9);

INSERT INTO dbo.sarki_sanatci (sarki_id, sanatci_id, rol) VALUES
(1, 1, N'Ana'), (2, 1, N'Ana'), (3, 2, N'Ana'), (4, 2, N'Ana'), (5, 2, N'Ana'),
(6, 3, N'Ana'), (6, 10, N'Konuk'), (7, 3, N'Ana'), (7, 10, N'Konuk'),
(8, 4, N'Ana'), (9, 4, N'Ana'), (9, 11, N'Konuk'), (10, 4, N'Ana'),
(11, 5, N'Ana'), (11, 6, N'Ana'), (12, 5, N'Ana'), (12, 6, N'Ana'),
(13, 7, N'Ana'), (14, 7, N'Ana'), (15, 8, N'Ana'), (16, 8, N'Ana'), (16, 12, N'Konuk'),
(17, 9, N'Ana'), (18, 9, N'Ana'), (19, 13, N'Ana'), (20, 14, N'Ana');

SET IDENTITY_INSERT dbo.kullanici ON;
INSERT INTO dbo.kullanici (kullanici_id, kullanici_adi, eposta, sifre_hash, dogum_tarihi, kayit_tarihi) VALUES
(1, N'ayse',   N'ayse@example.com',   'ornek_hash_1', '20030412', '2026-05-02T10:15:00'),
(2, N'mehmet', N'mehmet@example.com', 'ornek_hash_2', '20011130', '2026-05-05T18:40:00'),
(3, N'zeynep', N'zeynep@example.com', 'ornek_hash_3', '20040721', '2026-05-11T09:05:00'),
(4, N'ali',    N'ali@example.com',    'ornek_hash_4', NULL,       '2026-05-20T21:30:00'),
(5, N'elif',   N'elif@example.com',   'ornek_hash_5', '20020903', '2026-06-01T12:00:00'),
(6, N'can',    N'can@example.com',    'ornek_hash_6', '20000115', '2026-06-03T16:20:00'),
(7, N'deniz',  N'deniz@example.com',  'ornek_hash_7', NULL,       '2026-06-10T08:45:00'),
(8, N'ece',    N'ece@example.com',    'ornek_hash_8', '20050228', '2026-06-18T19:10:00');
SET IDENTITY_INSERT dbo.kullanici OFF;

-- 7 numarali kullanicinin hic favorisi yok
INSERT INTO dbo.album_favori (kullanici_id, album_id, sira) VALUES
(1, 1, 1), (1, 3, 2), (1, 2, 3), (2, 1, 1), (3, 6, 1), (3, 1, 2),
(4, 4, 1), (5, 2, 1), (6, 2, 1), (6, 3, 2), (8, 6, 1);

INSERT INTO dbo.sarki_favori (kullanici_id, sarki_id, sira) VALUES
(1, 2, 1), (1, 1, 2), (2, 19, 1), (2, 17, 2), (3, 13, 1), (3, 14, 2),
(4, 8, 1), (4, 10, 2), (5, 6, 1), (5, 3, 2), (5, 5, 3), (6, 6, 1), (8, 14, 1);

SET IDENTITY_INSERT dbo.dinleme_kaydi ON;
INSERT INTO dbo.dinleme_kaydi (dinleme_id, kullanici_id, album_id, sarki_id, dinleme_tarihi) VALUES
(1, 1, 1, NULL, '2026-06-03T20:00:00'), (2, 1, 1, NULL, '2026-07-12T22:10:00'), (3, 1, 3, NULL, '2026-08-01T18:30:00'),
(4, 1, NULL, 2, '2026-08-20T09:15:00'), (5, 1, NULL, 2, '2026-09-02T09:20:00'),
(6, 2, 1, NULL, '2026-06-15T21:00:00'), (7, 2, NULL, 19, '2026-07-01T11:45:00'), (8, 2, NULL, 19, '2026-09-18T23:05:00'), (9, 2, NULL, 17, '2026-10-04T17:00:00'),
(10, 3, 1, NULL, '2026-06-20T14:00:00'), (11, 3, 6, NULL, '2026-07-07T19:30:00'), (12, 3, NULL, 13, '2026-08-15T10:00:00'), (13, 3, 6, NULL, '2026-10-21T20:00:00'),
(14, 4, 4, NULL, '2026-06-25T22:30:00'), (15, 4, NULL, 8, '2026-07-19T13:00:00'), (16, 4, NULL, 8, '2026-08-09T13:30:00'), (17, 4, NULL, 10, '2026-10-30T15:15:00'),
(18, 5, 2, NULL, '2026-07-04T18:00:00'), (19, 5, NULL, 6, '2026-08-11T21:40:00'), (20, 5, NULL, 3, '2026-09-25T08:50:00'), (21, 5, NULL, 3, '2026-11-02T08:55:00'),
(22, 6, 2, NULL, '2026-07-16T20:20:00'), (23, 6, NULL, 6, '2026-08-28T12:10:00'), (24, 6, 3, NULL, '2026-11-05T19:00:00'),
(25, 7, 5, NULL, '2026-08-05T22:00:00'), (26, 7, NULL, 12, '2026-09-10T23:00:00'),
(27, 8, 6, NULL, '2026-08-18T17:30:00'), (28, 8, NULL, 20, '2026-09-01T16:00:00'), (29, 8, NULL, 14, '2026-10-12T18:25:00'), (30, 8, NULL, 14, '2026-11-10T18:30:00');
SET IDENTITY_INSERT dbo.dinleme_kaydi OFF;

SET IDENTITY_INSERT dbo.dinlenecekler ON;
INSERT INTO dbo.dinlenecekler (liste_id, kullanici_id, album_id, sarki_id, ekleme_tarihi) VALUES
(1, 1, 4, NULL, '2026-10-01T10:00:00'), (2, 1, NULL, 17, '2026-10-02T11:00:00'),
(3, 2, 3, NULL, '2026-10-05T12:00:00'), (4, 3, 8, NULL, '2026-10-08T13:00:00'),
(5, 4, NULL, 1, '2026-10-15T14:00:00'), (6, 5, 5, NULL, '2026-10-20T15:00:00'),
(7, 6, NULL, 16, '2026-10-25T16:00:00'), (8, 8, 2, NULL, '2026-11-01T17:00:00');
SET IDENTITY_INSERT dbo.dinlenecekler OFF;

SET IDENTITY_INSERT dbo.inceleme ON;
INSERT INTO dbo.inceleme (inceleme_id, kullanici_id, album_id, sarki_id, puan, inceleme_metni, olusturma_tarihi, guncelleme_tarihi) VALUES
(1, 1, 1, NULL, 5.0, N'Baştan sona kusursuz.', '2026-06-04T10:00:00', NULL),
(2, 2, 1, NULL, 4.5, N'Her dinleyişte yeni bir şey buluyorum.', '2026-06-16T11:00:00', NULL),
(3, 3, 1, NULL, 3.0, N'Güzel ama bana biraz ağır geldi.', '2026-06-21T12:00:00', NULL),
(4, 1, 3, NULL, 4.0, N'Prodüksiyon çok temiz.', '2026-08-02T13:00:00', NULL),
(5, 4, 4, NULL, 4.5, N'Sözleri üzerine düşünmek gerekiyor.', '2026-06-26T14:00:00', '2026-07-20T09:30:00'),
(6, 5, 2, NULL, 5.0, N'Pop müziğin zirvesi.', '2026-07-05T15:00:00', NULL),
(7, 6, 2, NULL, 4.0, NULL, '2026-07-17T16:00:00', NULL),
(8, 7, 5, NULL, 3.5, N'Sakin akşamlar için ideal.', '2026-08-06T17:00:00', NULL),
(9, 8, 6, NULL, 4.5, N'Harika albüm.', '2026-08-19T18:00:00', NULL),
(10, 3, 6, NULL, 5.0, N'Yıllardır eskimiyor.', '2026-07-08T19:00:00', '2026-10-22T20:15:00'),
(11, 4, NULL, 8, 5.0, N'Giriş ritmi bağımlılık yapıyor.', '2026-07-20T20:00:00', NULL),
(12, 2, NULL, 19, 4.5, N'Sonu hiç bitmesin.', '2026-07-02T21:00:00', NULL),
(13, 6, NULL, 6, 4.0, NULL, '2026-08-29T22:00:00', NULL),
(14, 1, NULL, 2, 3.5, N'Bas gitar çok iyi.', '2026-08-21T10:30:00', NULL),
(15, 8, NULL, 20, 2.5, N'Beklediğim kadar iyi değil.', '2026-09-02T11:30:00', NULL),
(16, 5, NULL, 6, 4.5, N'Dans etmeden dinlenmiyor.', '2026-08-12T12:30:00', NULL);
SET IDENTITY_INSERT dbo.inceleme OFF;

INSERT INTO dbo.takip (takip_eden_id, takip_edilen_id, tarih) VALUES
(1, 2, '2026-06-05T10:00:00'), (1, 3, '2026-06-06T10:00:00'), (2, 1, '2026-06-07T10:00:00'), (2, 3, '2026-06-08T10:00:00'),
(3, 1, '2026-06-22T10:00:00'), (3, 8, '2026-08-20T10:00:00'), (4, 2, '2026-06-27T10:00:00'), (5, 6, '2026-07-18T10:00:00'),
(6, 5, '2026-07-18T11:00:00'), (6, 1, '2026-07-19T10:00:00'), (7, 1, '2026-08-07T10:00:00'), (7, 5, '2026-08-08T10:00:00'),
(8, 3, '2026-08-20T12:00:00'), (8, 1, '2026-08-21T10:00:00');

INSERT INTO dbo.inceleme_begeni (kullanici_id, inceleme_id, tarih) VALUES
(2, 1, '2026-06-17T10:00:00'), (3, 1, '2026-06-22T10:05:00'), (6, 1, '2026-07-19T10:05:00'), (7, 1, '2026-08-07T10:05:00'), (8, 1, '2026-08-21T10:05:00'),
(1, 2, '2026-06-18T10:00:00'), (4, 2, '2026-06-27T10:05:00'), (2, 4, '2026-08-03T10:00:00'), (2, 5, '2026-07-21T10:00:00'),
(6, 6, '2026-07-18T12:00:00'), (7, 6, '2026-08-08T10:05:00'), (3, 9, '2026-08-20T10:05:00'), (8, 10, '2026-08-20T12:05:00'), (1, 10, '2026-07-09T10:00:00'),
(1, 12, '2026-07-03T10:00:00'), (6, 16, '2026-08-29T10:00:00');

SET IDENTITY_INSERT dbo.yorum ON;
INSERT INTO dbo.yorum (yorum_id, kullanici_id, metin, tarih) VALUES
(1, 3, N'Harika albüm.', '2026-06-22T11:00:00'),
(2, 2, N'Katılıyorum.', '2026-06-22T12:00:00'),
(3, 4, N'Ben katılmıyorum.', '2026-06-23T09:00:00'),
(4, 3, N'Neden?', '2026-06-23T10:00:00'),
(5, 1, N'Bence 3 az olmuş.', '2026-06-24T10:00:00'),
(6, 3, N'Zevk meselesi.', '2026-06-24T11:00:00'),
(7, 6, N'Kesinlikle.', '2026-07-18T13:00:00'),
(8, 8, N'Ben de çok seviyorum.', '2026-08-20T13:00:00'),
(9, 3, N'En sevdiğin şarkı hangisi?', '2026-08-20T14:00:00'),
(10, 8, N'Çakıl Taşları.', '2026-08-20T15:00:00');
SET IDENTITY_INSERT dbo.yorum OFF;

INSERT INTO dbo.ana_yorum (yorum_id, inceleme_id) VALUES (1, 1), (5, 3), (7, 6), (8, 10);
INSERT INTO dbo.cevap_yorum (yorum_id, ust_yorum_id) VALUES (2, 1), (3, 2), (4, 3), (6, 5), (9, 8), (10, 9);

-- Trigger'lar kurulana kadar puan toplam ve sayilari incelemelerden tek seferde hesaplanir
UPDATE x SET puan_toplami = i.toplam, puanlama_sayisi = i.sayi
FROM dbo.album x JOIN (SELECT album_id, SUM(puan) AS toplam, COUNT(*) AS sayi
    FROM dbo.inceleme WHERE album_id IS NOT NULL GROUP BY album_id) i ON i.album_id = x.album_id;

UPDATE x SET puan_toplami = i.toplam, puanlama_sayisi = i.sayi
FROM dbo.sarki x JOIN (SELECT sarki_id, SUM(puan) AS toplam, COUNT(*) AS sayi
    FROM dbo.inceleme WHERE sarki_id IS NOT NULL GROUP BY sarki_id) i ON i.sarki_id = x.sarki_id;

COMMIT TRANSACTION;
GO
