# Müzik Yorumlama ve Değerlendirme Platformu — plaklık

BLM3001 Veritabanı Yönetim Sistemleri (2026–2027 Güz) dönem projesi.

Kullanıcıların albüm ve şarkıları yarım yıldız adımlı puanlayıp inceleme yazabildiği, birbirini takip edip incelemelere sınırsız derinlikte yorum yapabildiği bir müzik platformunun veri tabanı ve arayüzü. Letterboxd'dan esinlenilmiştir.

- **Veri tabanı:** Microsoft SQL Server 2022, `MuzikPlatformu`. BCNF'e uygun 17 tablo, 28 yabancı anahtar.
- **Arayüz:** `arayuz/`, saf HTML/CSS/JavaScript.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `01_tablolar.sql` | 17 tablonun CREATE komutları, kısıtlar (PK, FK, UNIQUE, CHECK, DEFAULT), hesaplanan sütunlar |
| `02_ornek_veri.sql` | Bütün tablolara örnek veri (INSERT) |
| `03_normalizasyon_oncesi.sql` | Normalizasyon örnekleri için `nf` şemasındaki normalleştirilmemiş tablolar |
| `04_anomali_gosterimi.sql` | Normalleştirilmemiş yapıdaki ekleme, silme ve güncelleme anomalileri (ROLLBACK ile) |
| `05_ekran_goruntuleri.sql` | Rapor ekran görüntüleri için SELECT'ler |
| `06_view_procedure.sql` | `v_katalog` view'u ve `sp_inceleme_kaydet` stored procedure'ü (transaction) |
| `07_ileri_sorgular.sql` | En az üç tablo JOIN, aggregate, GROUP BY ve HAVING içeren 5 sorgu |
| `normalizasyon_adimlari.md` | 1NF → BCNF normalizasyon adımları |
| `er_diyagrami.svg` / `.png` | Nihai ER diyagramı |
| `normalize_edilmemis_diyagram.*`, `normalizasyon_diyagramlari/` | Normalizasyon aşamalarının diyagramları |
| `diyagram_kaynak/` | Diyagramları üreten betikler (Graphviz, `@viz-js/viz`) |
| `arayuz/` | Kullanıcı arayüzü |
| `arayuz/API.md` | Arayüzün backend'den beklediği adresler, JSON biçimleri ve SQL'ler |

## Kurulum

1. SQL Server'da veri tabanını oluşturun: `CREATE DATABASE MuzikPlatformu COLLATE Turkish_CI_AS;`
2. Script'leri sırayla çalıştırın (SSMS ya da `sqlcmd -S localhost -E -d MuzikPlatformu -i <dosya>`):
   `01_tablolar.sql` → `02_ornek_veri.sql` → `06_view_procedure.sql`.
   Normalizasyon örnekleri için `03_normalizasyon_oncesi.sql` dosyasını da çalıştırın.
3. `07_ileri_sorgular.sql` dosyasını SSMS'te çalıştırarak 5 ileri sorgunun sonuçlarını görün.

## Arayüz

`arayuz/index.html` dosyasını tarayıcıda açın ve örnek hesaplardan biriyle giriş yapın.

| Ekran | İçerik |
|---|---|
| Giriş | Kullanıcı adı ve şifre, örnek hesaplar |
| Ana sayfa | En yüksek puanlı albümler, takip edilenlerin son incelemeleri, dinlenecekler |
| Keşfet | Albüm ve şarkılar; tür filtresi, arama, sıralama (`v_katalog`) |
| Albüm / şarkı | Parçalar, puan dağılımı, incelemeler; dinledim, dinlenecekler, favori, puan ve inceleme (`sp_inceleme_kaydet`) |
| İnceleme | İnceleme, beğeniler, iç içe yorumlar ve cevaplar |
| Sanatçı | Albümleri ve şarkıları |
| Profil | 3 favori albüm ve 3 favori şarkı, favori tür, günlük, dinlenecekler, takip |
| İstatistikler | 5 ileri sorgunun sonuçları ve SQL'leri |

Her sayfanın sağ altındaki **SQL** düğmesi o sayfada çalışan sorguları gösterir.

Arayüz iki kipte çalışır (`arayuz/js/api.js` → `AYAR.ornekVeri`):
- `true`: `02_ornek_veri.sql` ile aynı örnek veriyle, sunucusuz çalışır.
- `false`: istekleri backend'e JSON olarak gönderir. Adresler `arayuz/API.md` dosyasındadır.
