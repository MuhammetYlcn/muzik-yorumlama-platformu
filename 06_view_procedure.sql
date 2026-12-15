-- Final raporu 11. soru: bir VIEW ve bir STORED PROCEDURE (procedure ayni zamanda 10. sorunun TRANSACTION ornegi)
-- Arayuz: "Kesfet" sayfasi v_katalog'u, "Inceleme yaz" penceresi sp_inceleme_kaydet'i kullanir.
USE MuzikPlatformu;
GO
-- Filtrelenmis UNIQUE indekslere yazabilmek icin procedure bu ayarlarla olusturulmali
SET ANSI_NULLS ON;
SET QUOTED_IDENTIFIER ON;
GO

-- ============ VIEW: v_katalog ============
-- Album ve sarkilari tek listede toplar: tip, ad, yil, turler, sanatcilar, ortalama puan.
-- Sarkida sanatcilar once Ana sonra Konuk sirasiyla yazilir.
CREATE OR ALTER VIEW dbo.v_katalog
AS
SELECT N'album'                     AS tip,
       a.album_id                   AS id,
       a.ad,
       YEAR(a.cikis_tarihi)         AS yil,
       a.album_id,
       a.ad                         AS album_adi,
       (SELECT STRING_AGG(x.ad, N', ') WITHIN GROUP (ORDER BY x.ad)
          FROM (SELECT DISTINCT t.ad
                  FROM dbo.sarki s JOIN dbo.tur t ON t.tur_id = s.tur_id
                 WHERE s.album_id = a.album_id) x)                        AS turler,
       (SELECT STRING_AGG(sa.ad, N', ') WITHIN GROUP (ORDER BY sa.ad)
          FROM dbo.album_sanatci asa JOIN dbo.sanatci sa ON sa.sanatci_id = asa.sanatci_id
         WHERE asa.album_id = a.album_id)                                 AS sanatcilar,
       a.ortalama,
       a.puanlama_sayisi
FROM dbo.album a
UNION ALL
SELECT N'sarki',
       s.sarki_id,
       s.ad,
       YEAR(a.cikis_tarihi),
       s.album_id,
       a.ad,
       t.ad,
       (SELECT STRING_AGG(sa.ad, N', ') WITHIN GROUP (ORDER BY ss.rol, sa.ad)
          FROM dbo.sarki_sanatci ss JOIN dbo.sanatci sa ON sa.sanatci_id = ss.sanatci_id
         WHERE ss.sarki_id = s.sarki_id),
       s.ortalama,
       s.puanlama_sayisi
FROM dbo.sarki s
JOIN dbo.tur t        ON t.tur_id   = s.tur_id
LEFT JOIN dbo.album a ON a.album_id = s.album_id;   -- single'larda album yok
GO

-- ============ STORED PROCEDURE + TRANSACTION: sp_inceleme_kaydet ============
-- Kullanicinin bir album ya da sarki icin incelemesini kaydeder.
--   * Daha once incelemisse puan ve metni gunceller (kisi basi tek inceleme kurali),
--   * yoksa yeni inceleme ekler,
--   * ayni transaction icinde album/sarki tablosundaki puan_toplami ve puanlama_sayisi'ni gunceller.
-- Iki adimdan biri basarisiz olursa (ornegin CK_inceleme_puan ihlali) hepsi geri alinir:
-- inceleme ile puan ozeti hicbir zaman birbirinden kopuk kalmaz.
CREATE OR ALTER PROCEDURE dbo.sp_inceleme_kaydet
    @kullanici_id   INT,
    @album_id       INT = NULL,
    @sarki_id       INT = NULL,
    @puan           DECIMAL(2,1),
    @inceleme_metni NVARCHAR(2000) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @inceleme_id INT, @eski_puan DECIMAL(2,1);

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Var olan inceleme; UPDLOCK ayni anda iki kaydin acilmasini engeller
        SELECT @inceleme_id = inceleme_id, @eski_puan = puan
        FROM dbo.inceleme WITH (UPDLOCK, HOLDLOCK)
        WHERE kullanici_id = @kullanici_id
          AND ((@album_id IS NOT NULL AND album_id = @album_id)
            OR (@sarki_id IS NOT NULL AND sarki_id = @sarki_id));

        IF @inceleme_id IS NULL
        BEGIN
            INSERT INTO dbo.inceleme (kullanici_id, album_id, sarki_id, puan, inceleme_metni)
            VALUES (@kullanici_id, @album_id, @sarki_id, @puan, NULLIF(@inceleme_metni, N''));
            SET @inceleme_id = SCOPE_IDENTITY();
        END
        ELSE
        BEGIN
            UPDATE dbo.inceleme
            SET puan = @puan,
                inceleme_metni = NULLIF(@inceleme_metni, N''),
                guncelleme_tarihi = SYSDATETIME()
            WHERE inceleme_id = @inceleme_id;
        END

        -- Puan ozeti: yeni incelemede sayi 1 artar, duzenlemede yalnizca puan farki eklenir
        IF @album_id IS NOT NULL
            UPDATE dbo.album
            SET puan_toplami    = puan_toplami + @puan - ISNULL(@eski_puan, 0),
                puanlama_sayisi = puanlama_sayisi + CASE WHEN @eski_puan IS NULL THEN 1 ELSE 0 END
            WHERE album_id = @album_id;
        ELSE
            UPDATE dbo.sarki
            SET puan_toplami    = puan_toplami + @puan - ISNULL(@eski_puan, 0),
                puanlama_sayisi = puanlama_sayisi + CASE WHEN @eski_puan IS NULL THEN 1 ELSE 0 END
            WHERE sarki_id = @sarki_id;

        COMMIT TRANSACTION;
        SELECT @inceleme_id AS inceleme_id;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO
