-- MuzikPlatformu: 17 tablo, 28 yabanci anahtar
-- Bos MuzikPlatformu veritabaninda bir kez calistirilir.
USE MuzikPlatformu;
GO
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
SET XACT_ABORT ON;
GO

BEGIN TRANSACTION;

-- ========== KATALOG ==========
-- puan_toplami ve puanlama_sayisi trigger ile guncellenir; ortalama saklanmaz, hesaplanir
CREATE TABLE dbo.sanatci (
    sanatci_id INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_sanatci PRIMARY KEY,
    ad         NVARCHAR(100) NOT NULL,
    ulke       NVARCHAR(60)  NULL
);

CREATE TABLE dbo.tur (
    tur_id INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_tur PRIMARY KEY,
    ad     NVARCHAR(50) NOT NULL CONSTRAINT UQ_tur_ad UNIQUE
);

CREATE TABLE dbo.album (
    album_id     INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_album PRIMARY KEY,
    ad           NVARCHAR(150) NOT NULL,
    cikis_tarihi DATE NULL,
    puan_toplami    DECIMAL(10,1) NOT NULL CONSTRAINT DF_album_puan_toplami DEFAULT 0,
    puanlama_sayisi INT NOT NULL CONSTRAINT DF_album_puanlama_sayisi DEFAULT 0,
    ortalama AS (CASE WHEN puanlama_sayisi > 0 THEN CAST(puan_toplami / puanlama_sayisi AS DECIMAL(3,2)) END)
);

-- album_id NULL ise sarki single'dir
CREATE TABLE dbo.sarki (
    sarki_id INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_sarki PRIMARY KEY,
    album_id INT NULL CONSTRAINT FK_sarki_album REFERENCES dbo.album(album_id),
    tur_id   INT NOT NULL CONSTRAINT FK_sarki_tur REFERENCES dbo.tur(tur_id),
    ad       NVARCHAR(150) NOT NULL,
    sira_no  SMALLINT NULL,
    sure_sn  INT NOT NULL,
    CONSTRAINT CK_sarki_sira_pozitif CHECK (sira_no > 0),
    CONSTRAINT CK_sarki_sure_pozitif CHECK (sure_sn > 0),
    CONSTRAINT CK_sarki_single CHECK (
        (album_id IS NULL AND sira_no IS NULL) OR
        (album_id IS NOT NULL AND sira_no IS NOT NULL)),
    puan_toplami    DECIMAL(10,1) NOT NULL CONSTRAINT DF_sarki_puan_toplami DEFAULT 0,
    puanlama_sayisi INT NOT NULL CONSTRAINT DF_sarki_puanlama_sayisi DEFAULT 0,
    ortalama AS (CASE WHEN puanlama_sayisi > 0 THEN CAST(puan_toplami / puanlama_sayisi AS DECIMAL(3,2)) END)
);
CREATE UNIQUE INDEX UX_sarki_album_sira ON dbo.sarki(album_id, sira_no) WHERE album_id IS NOT NULL;

CREATE TABLE dbo.album_sanatci (
    album_id   INT NOT NULL CONSTRAINT FK_album_sanatci_album REFERENCES dbo.album(album_id),
    sanatci_id INT NOT NULL CONSTRAINT FK_album_sanatci_sanatci REFERENCES dbo.sanatci(sanatci_id),
    CONSTRAINT PK_album_sanatci PRIMARY KEY (album_id, sanatci_id)
);

CREATE TABLE dbo.sarki_sanatci (
    sarki_id   INT NOT NULL CONSTRAINT FK_sarki_sanatci_sarki REFERENCES dbo.sarki(sarki_id),
    sanatci_id INT NOT NULL CONSTRAINT FK_sarki_sanatci_sanatci REFERENCES dbo.sanatci(sanatci_id),
    rol        NVARCHAR(10) NOT NULL CONSTRAINT DF_sarki_sanatci_rol DEFAULT N'Ana',
    CONSTRAINT PK_sarki_sanatci PRIMARY KEY (sarki_id, sanatci_id),
    CONSTRAINT CK_sarki_sanatci_rol CHECK (rol IN (N'Ana', N'Konuk'))
);

-- ========== KULLANICI ==========
CREATE TABLE dbo.kullanici (
    kullanici_id  INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_kullanici PRIMARY KEY,
    kullanici_adi NVARCHAR(30)  NOT NULL CONSTRAINT UQ_kullanici_adi UNIQUE,
    eposta        NVARCHAR(100) NOT NULL CONSTRAINT UQ_kullanici_eposta UNIQUE,
    sifre_hash    VARCHAR(255)  NOT NULL,
    dogum_tarihi  DATE NULL,
    kayit_tarihi  DATETIME2(0) NOT NULL CONSTRAINT DF_kullanici_kayit DEFAULT SYSDATETIME()
);

CREATE TABLE dbo.dinlenecekler (
    liste_id      INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_dinlenecekler PRIMARY KEY,
    kullanici_id  INT NOT NULL CONSTRAINT FK_dinlenecekler_kullanici REFERENCES dbo.kullanici(kullanici_id),
    album_id      INT NULL CONSTRAINT FK_dinlenecekler_album REFERENCES dbo.album(album_id),
    sarki_id      INT NULL CONSTRAINT FK_dinlenecekler_sarki REFERENCES dbo.sarki(sarki_id),
    ekleme_tarihi DATETIME2(0) NOT NULL CONSTRAINT DF_dinlenecekler_tarih DEFAULT SYSDATETIME(),
    CONSTRAINT CK_dinlenecekler_hedef CHECK (
        (album_id IS NOT NULL AND sarki_id IS NULL) OR
        (album_id IS NULL AND sarki_id IS NOT NULL))
);
CREATE UNIQUE INDEX UX_dinlenecekler_album ON dbo.dinlenecekler(kullanici_id, album_id) WHERE album_id IS NOT NULL;
CREATE UNIQUE INDEX UX_dinlenecekler_sarki ON dbo.dinlenecekler(kullanici_id, sarki_id) WHERE sarki_id IS NOT NULL;

-- Kullanici basina en fazla 3 favori: sira 1-3 arasinda ve kullanici icinde tekil
CREATE TABLE dbo.album_favori (
    kullanici_id INT NOT NULL CONSTRAINT FK_album_favori_kullanici REFERENCES dbo.kullanici(kullanici_id),
    album_id     INT NOT NULL CONSTRAINT FK_album_favori_album REFERENCES dbo.album(album_id),
    sira         TINYINT NOT NULL,
    CONSTRAINT PK_album_favori PRIMARY KEY (kullanici_id, album_id),
    CONSTRAINT UQ_album_favori_sira UNIQUE (kullanici_id, sira),
    CONSTRAINT CK_album_favori_sira CHECK (sira BETWEEN 1 AND 3)
);

CREATE TABLE dbo.sarki_favori (
    kullanici_id INT NOT NULL CONSTRAINT FK_sarki_favori_kullanici REFERENCES dbo.kullanici(kullanici_id),
    sarki_id     INT NOT NULL CONSTRAINT FK_sarki_favori_sarki REFERENCES dbo.sarki(sarki_id),
    sira         TINYINT NOT NULL,
    CONSTRAINT PK_sarki_favori PRIMARY KEY (kullanici_id, sarki_id),
    CONSTRAINT UQ_sarki_favori_sira UNIQUE (kullanici_id, sira),
    CONSTRAINT CK_sarki_favori_sira CHECK (sira BETWEEN 1 AND 3)
);

-- ========== ETKINLIK ==========
CREATE TABLE dbo.dinleme_kaydi (
    dinleme_id     INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_dinleme_kaydi PRIMARY KEY,
    kullanici_id   INT NOT NULL CONSTRAINT FK_dinleme_kullanici REFERENCES dbo.kullanici(kullanici_id),
    album_id       INT NULL CONSTRAINT FK_dinleme_album REFERENCES dbo.album(album_id),
    sarki_id       INT NULL CONSTRAINT FK_dinleme_sarki REFERENCES dbo.sarki(sarki_id),
    dinleme_tarihi DATETIME2(0) NOT NULL CONSTRAINT DF_dinleme_tarih DEFAULT SYSDATETIME(),
    CONSTRAINT CK_dinleme_hedef CHECK (
        (album_id IS NOT NULL AND sarki_id IS NULL) OR
        (album_id IS NULL AND sarki_id IS NOT NULL)),
    -- DATETIME2(0) yukari yuvarlayabildigi icin 1 saniye pay birakilir
    CONSTRAINT CK_dinleme_gelecek CHECK (dinleme_tarihi <= DATEADD(SECOND, 1, SYSDATETIME()))
);

CREATE TABLE dbo.inceleme (
    inceleme_id       INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_inceleme PRIMARY KEY,
    kullanici_id      INT NOT NULL CONSTRAINT FK_inceleme_kullanici REFERENCES dbo.kullanici(kullanici_id),
    album_id          INT NULL CONSTRAINT FK_inceleme_album REFERENCES dbo.album(album_id),
    sarki_id          INT NULL CONSTRAINT FK_inceleme_sarki REFERENCES dbo.sarki(sarki_id),
    puan              DECIMAL(2,1) NOT NULL,
    inceleme_metni    NVARCHAR(2000) NULL,
    olusturma_tarihi  DATETIME2(0) NOT NULL CONSTRAINT DF_inceleme_tarih DEFAULT SYSDATETIME(),
    guncelleme_tarihi DATETIME2(0) NULL,
    CONSTRAINT CK_inceleme_puan CHECK (puan IN (0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0)),
    CONSTRAINT CK_inceleme_hedef CHECK (
        (album_id IS NOT NULL AND sarki_id IS NULL) OR
        (album_id IS NULL AND sarki_id IS NOT NULL))
);
CREATE UNIQUE INDEX UX_inceleme_album ON dbo.inceleme(kullanici_id, album_id) WHERE album_id IS NOT NULL;
CREATE UNIQUE INDEX UX_inceleme_sarki ON dbo.inceleme(kullanici_id, sarki_id) WHERE sarki_id IS NOT NULL;

-- ========== SOSYAL ==========
CREATE TABLE dbo.takip (
    takip_eden_id   INT NOT NULL CONSTRAINT FK_takip_eden REFERENCES dbo.kullanici(kullanici_id),
    takip_edilen_id INT NOT NULL CONSTRAINT FK_takip_edilen REFERENCES dbo.kullanici(kullanici_id),
    tarih           DATETIME2(0) NOT NULL CONSTRAINT DF_takip_tarih DEFAULT SYSDATETIME(),
    CONSTRAINT PK_takip PRIMARY KEY (takip_eden_id, takip_edilen_id),
    CONSTRAINT CK_takip_kendisi CHECK (takip_eden_id != takip_edilen_id)
);

CREATE TABLE dbo.inceleme_begeni (
    kullanici_id INT NOT NULL CONSTRAINT FK_begeni_kullanici REFERENCES dbo.kullanici(kullanici_id),
    inceleme_id  INT NOT NULL CONSTRAINT FK_begeni_inceleme REFERENCES dbo.inceleme(inceleme_id),
    tarih        DATETIME2(0) NOT NULL CONSTRAINT DF_begeni_tarih DEFAULT SYSDATETIME(),
    CONSTRAINT PK_inceleme_begeni PRIMARY KEY (kullanici_id, inceleme_id)
);

-- yorum: metnin kendisi; ana_yorum / cevap_yorum: nereye bagli oldugu
CREATE TABLE dbo.yorum (
    yorum_id     INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_yorum PRIMARY KEY,
    kullanici_id INT NOT NULL CONSTRAINT FK_yorum_kullanici REFERENCES dbo.kullanici(kullanici_id),
    metin        NVARCHAR(1000) NOT NULL,
    tarih        DATETIME2(0) NOT NULL CONSTRAINT DF_yorum_tarih DEFAULT SYSDATETIME()
);

CREATE TABLE dbo.ana_yorum (
    yorum_id    INT NOT NULL CONSTRAINT PK_ana_yorum PRIMARY KEY
                CONSTRAINT FK_ana_yorum_yorum REFERENCES dbo.yorum(yorum_id),
    inceleme_id INT NOT NULL CONSTRAINT FK_ana_yorum_inceleme REFERENCES dbo.inceleme(inceleme_id)
);

CREATE TABLE dbo.cevap_yorum (
    yorum_id     INT NOT NULL CONSTRAINT PK_cevap_yorum PRIMARY KEY
                 CONSTRAINT FK_cevap_yorum_yorum REFERENCES dbo.yorum(yorum_id),
    ust_yorum_id INT NOT NULL CONSTRAINT FK_cevap_yorum_ust REFERENCES dbo.yorum(yorum_id),
    CONSTRAINT CK_cevap_kendisi CHECK (ust_yorum_id != yorum_id)
);

COMMIT TRANSACTION;
GO
