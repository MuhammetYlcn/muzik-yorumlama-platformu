-- Normalizasyon oncesi (bozuk) tablolar, "nf" semasinda. Asil 17 tabloya (dbo) dokunmaz.
-- Veriler 02_ornek_veri.sql ile girilen kayitlardan uretilir. Bir kez calistirilir.
USE MuzikPlatformu;
GO
SET NOCOUNT ON;
SET XACT_ABORT ON;
GO
IF SCHEMA_ID(N'nf') IS NULL EXEC (N'CREATE SCHEMA nf');
GO
BEGIN TRANSACTION;

-- ===== Baslangic: 3 bozuk tablo (PK ve FK yok) =====
CREATE TABLE nf.katalog_bozuk (
    sarki_id INT, sarki_adi NVARCHAR(150), sira_no SMALLINT, sure_sn INT, tur_id INT, tur_adi NVARCHAR(50),
    album_id INT, album_adi NVARCHAR(150), cikis_tarihi DATE, sanatcilar NVARCHAR(MAX), album_sanatcilari NVARCHAR(MAX),
    sarki_puan_toplami DECIMAL(10,1), sarki_puanlama_sayisi INT, album_puan_toplami DECIMAL(10,1), album_puanlama_sayisi INT);
INSERT INTO nf.katalog_bozuk
SELECT s.sarki_id, s.ad, s.sira_no, s.sure_sn, t.tur_id, t.ad, a.album_id, a.ad, a.cikis_tarihi,
    (SELECT STRING_AGG(CAST(CONCAT(x.sanatci_id, N':', x.ad, N':', x.ulke, N':', ss.rol) AS NVARCHAR(MAX)), N'; ') WITHIN GROUP (ORDER BY ss.rol, x.sanatci_id)
     FROM dbo.sarki_sanatci ss JOIN dbo.sanatci x ON x.sanatci_id = ss.sanatci_id WHERE ss.sarki_id = s.sarki_id),
    (SELECT STRING_AGG(CAST(sa.sanatci_id AS NVARCHAR(MAX)), N'; ') WITHIN GROUP (ORDER BY sa.sanatci_id)
     FROM dbo.album_sanatci sa WHERE sa.album_id = s.album_id),
    s.puan_toplami, s.puanlama_sayisi, a.puan_toplami, a.puanlama_sayisi
FROM dbo.sarki s JOIN dbo.tur t ON t.tur_id = s.tur_id LEFT JOIN dbo.album a ON a.album_id = s.album_id;

CREATE TABLE nf.kullanici_bozuk (
    kullanici_id INT, kullanici_adi NVARCHAR(30), eposta NVARCHAR(100), sifre_hash VARCHAR(255), dogum_tarihi DATE,
    kayit_tarihi DATETIME2(0), takip_edilenler NVARCHAR(MAX), dinlemeler NVARCHAR(MAX), dinlenecekler NVARCHAR(MAX),
    album_favori NVARCHAR(MAX), sarki_favori NVARCHAR(MAX));
INSERT INTO nf.kullanici_bozuk
SELECT k.kullanici_id, k.kullanici_adi, k.eposta, k.sifre_hash, k.dogum_tarihi, k.kayit_tarihi,
    (SELECT STRING_AGG(CAST(CONCAT(t.takip_edilen_id, N':', CONVERT(CHAR(10), t.tarih, 23)) AS NVARCHAR(MAX)), N'; ') WITHIN GROUP (ORDER BY t.takip_edilen_id)
     FROM dbo.takip t WHERE t.takip_eden_id = k.kullanici_id),
    (SELECT STRING_AGG(CAST(CONCAT(d.dinleme_id, N':', IIF(d.album_id IS NULL, N'sarki', N'album'), N':', COALESCE(d.album_id, d.sarki_id), N':', CONVERT(CHAR(10), d.dinleme_tarihi, 23)) AS NVARCHAR(MAX)), N'; ') WITHIN GROUP (ORDER BY d.dinleme_id)
     FROM dbo.dinleme_kaydi d WHERE d.kullanici_id = k.kullanici_id),
    (SELECT STRING_AGG(CAST(CONCAT(l.liste_id, N':', IIF(l.album_id IS NULL, N'sarki', N'album'), N':', COALESCE(l.album_id, l.sarki_id), N':', CONVERT(CHAR(10), l.ekleme_tarihi, 23)) AS NVARCHAR(MAX)), N'; ') WITHIN GROUP (ORDER BY l.liste_id)
     FROM dbo.dinlenecekler l WHERE l.kullanici_id = k.kullanici_id),
    (SELECT STRING_AGG(CAST(CONCAT(f.sira, N':', f.album_id) AS NVARCHAR(MAX)), N'; ') WITHIN GROUP (ORDER BY f.sira)
     FROM dbo.album_favori f WHERE f.kullanici_id = k.kullanici_id),
    (SELECT STRING_AGG(CAST(CONCAT(f.sira, N':', f.sarki_id) AS NVARCHAR(MAX)), N'; ') WITHIN GROUP (ORDER BY f.sira)
     FROM dbo.sarki_favori f WHERE f.kullanici_id = k.kullanici_id)
FROM dbo.kullanici k;

-- Yorumun incelemesi zincirden bulunur, bozuk tabloda her yorumda tekrar yazilir
CREATE TABLE nf.yorum_2nf (
    yorum_id INT NOT NULL PRIMARY KEY, kullanici_id INT NOT NULL REFERENCES dbo.kullanici(kullanici_id), metin NVARCHAR(1000) NOT NULL,
    tarih DATETIME2(0) NOT NULL, inceleme_id INT NOT NULL REFERENCES dbo.inceleme(inceleme_id), ust_yorum_id INT NULL REFERENCES nf.yorum_2nf(yorum_id));
WITH zincir AS (
    SELECT a.yorum_id, a.inceleme_id, CAST(NULL AS INT) AS ust_yorum_id FROM dbo.ana_yorum a
    UNION ALL
    SELECT c.yorum_id, z.inceleme_id, c.ust_yorum_id FROM dbo.cevap_yorum c JOIN zincir z ON z.yorum_id = c.ust_yorum_id)
INSERT INTO nf.yorum_2nf
SELECT y.yorum_id, y.kullanici_id, y.metin, y.tarih, z.inceleme_id, z.ust_yorum_id
FROM dbo.yorum y JOIN zincir z ON z.yorum_id = y.yorum_id;

CREATE TABLE nf.inceleme_bozuk (
    inceleme_id INT, kullanici_id INT, album_id INT, album_adi NVARCHAR(150), sarki_id INT, puan DECIMAL(2,1), inceleme_metni NVARCHAR(2000),
    olusturma_tarihi DATETIME2(0), guncelleme_tarihi DATETIME2(0), begenenler NVARCHAR(MAX), yorumlar NVARCHAR(MAX));
INSERT INTO nf.inceleme_bozuk
SELECT i.inceleme_id, i.kullanici_id, i.album_id, a.ad, i.sarki_id, i.puan, i.inceleme_metni, i.olusturma_tarihi, i.guncelleme_tarihi,
    (SELECT STRING_AGG(CAST(CONCAT(b.kullanici_id, N':', k.kullanici_adi, N':', CONVERT(CHAR(10), b.tarih, 23)) AS NVARCHAR(MAX)), N'; ') WITHIN GROUP (ORDER BY b.kullanici_id)
     FROM dbo.inceleme_begeni b JOIN dbo.kullanici k ON k.kullanici_id = b.kullanici_id WHERE b.inceleme_id = i.inceleme_id),
    (SELECT STRING_AGG(CAST(CONCAT(y.yorum_id, N':', y.kullanici_id, N':', y.metin, N':', CONVERT(CHAR(10), y.tarih, 23), N':', y.ust_yorum_id, N':', y.inceleme_id) AS NVARCHAR(MAX)), N'; ') WITHIN GROUP (ORDER BY y.yorum_id)
     FROM nf.yorum_2nf y WHERE y.inceleme_id = i.inceleme_id)
FROM dbo.inceleme i LEFT JOIN dbo.album a ON a.album_id = i.album_id;

-- ===== Ornek 3 (2NF ihlali) =====
CREATE TABLE nf.sarki_sanatci_1nf (
    sarki_id INT NOT NULL, sanatci_id INT NOT NULL, rol NVARCHAR(10) NOT NULL, sanatci_adi NVARCHAR(100) NOT NULL, ulke NVARCHAR(60) NULL,
    PRIMARY KEY (sarki_id, sanatci_id));
INSERT INTO nf.sarki_sanatci_1nf
SELECT ss.sarki_id, ss.sanatci_id, ss.rol, x.ad, x.ulke FROM dbo.sarki_sanatci ss JOIN dbo.sanatci x ON x.sanatci_id = ss.sanatci_id;

-- ===== Ornek 4 (3NF ihlali) =====
CREATE TABLE nf.sarki_2nf (
    sarki_id INT NOT NULL PRIMARY KEY, sarki_adi NVARCHAR(150) NOT NULL, sira_no SMALLINT NULL, sure_sn INT NOT NULL,
    tur_id INT NOT NULL, tur_adi NVARCHAR(50) NOT NULL, album_id INT NULL, album_adi NVARCHAR(150) NULL, cikis_tarihi DATE NULL,
    sarki_puan_toplami DECIMAL(10,1) NOT NULL, sarki_puanlama_sayisi INT NOT NULL, album_puan_toplami DECIMAL(10,1) NULL, album_puanlama_sayisi INT NULL);
INSERT INTO nf.sarki_2nf
SELECT sarki_id, sarki_adi, sira_no, sure_sn, tur_id, tur_adi, album_id, album_adi, cikis_tarihi,
    sarki_puan_toplami, sarki_puanlama_sayisi, album_puan_toplami, album_puanlama_sayisi FROM nf.katalog_bozuk;

-- ===== Ornek 6 (BCNF ihlali) =====
CREATE TABLE nf.begeni_3nf (
    kullanici_id INT NOT NULL REFERENCES dbo.kullanici(kullanici_id), inceleme_id INT NOT NULL REFERENCES dbo.inceleme(inceleme_id),
    kullanici_adi NVARCHAR(30) NOT NULL, tarih DATETIME2(0) NOT NULL, PRIMARY KEY (kullanici_id, inceleme_id),
    CONSTRAINT UQ_begeni_3nf UNIQUE (kullanici_adi, inceleme_id)); -- ikinci aday anahtar
INSERT INTO nf.begeni_3nf
SELECT b.kullanici_id, b.inceleme_id, k.kullanici_adi, b.tarih FROM dbo.inceleme_begeni b JOIN dbo.kullanici k ON k.kullanici_id = b.kullanici_id;

COMMIT TRANSACTION;
GO
