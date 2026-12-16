-- Ornek hesaplarin sifresi: 1234
-- Sifre acik metin olarak saklanmaz; SHA-256 ozeti (64 karakter, buyuk harfli onaltilik) saklanir.
-- Backend giriste kullanicinin yazdigi sifreyi ayni bicimde hash'leyip sifre_hash ile karsilastirir.
USE MuzikPlatformu;
GO

UPDATE dbo.kullanici
SET sifre_hash = CONVERT(VARCHAR(64), HASHBYTES('SHA2_256', '1234'), 2);

SELECT kullanici_adi, sifre_hash FROM dbo.kullanici ORDER BY kullanici_id;
