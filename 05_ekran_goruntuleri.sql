-- Satirlari tek tek secip F5 ile calistirin, her sonucun goruntusunu alin.
USE MuzikPlatformu;

-- Asil tablolar (17)
SELECT * FROM dbo.sanatci;
SELECT * FROM dbo.tur;
SELECT * FROM dbo.album;
SELECT * FROM dbo.sarki;
SELECT * FROM dbo.album_sanatci;
SELECT * FROM dbo.sarki_sanatci;
SELECT * FROM dbo.kullanici;
SELECT * FROM dbo.dinlenecekler;
SELECT * FROM dbo.album_favori;
SELECT * FROM dbo.sarki_favori;
SELECT * FROM dbo.dinleme_kaydi;
SELECT * FROM dbo.inceleme;
SELECT * FROM dbo.takip;
SELECT * FROM dbo.inceleme_begeni;
SELECT * FROM dbo.yorum;
SELECT * FROM dbo.ana_yorum;
SELECT * FROM dbo.cevap_yorum;

-- Normalizasyon oncesi tablolar (7)
SELECT * FROM nf.katalog_bozuk;
SELECT * FROM nf.kullanici_bozuk;
SELECT * FROM nf.inceleme_bozuk;
SELECT * FROM nf.sarki_sanatci_1nf;
SELECT * FROM nf.sarki_2nf;
SELECT * FROM nf.yorum_2nf;
SELECT * FROM nf.begeni_3nf;
