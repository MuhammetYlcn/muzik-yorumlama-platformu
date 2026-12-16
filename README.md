# Müzik Yorumlama ve Değerlendirme Platformu — plaklık

BLM3001 Veritabanı Yönetim Sistemleri (2026–2027 Güz) dönem projesi.

Kullanıcıların albüm ve şarkıları yarım yıldız adımlı puanlayıp inceleme yazabildiği, birbirini takip edip incelemelere sınırsız derinlikte yorum yapabildiği bir müzik platformunun veri tabanı ve arayüzü. Letterboxd'dan esinlenilmiştir.

- **Veri tabanı:** Microsoft SQL Server 2022, `MuzikPlatformu`. BCNF'e uygun 17 tablo, 28 yabancı anahtar.
- **Backend:** `backend/`, Java 21 + Spring Boot (yalnızca web katmanı). Veri tabanına **saf JDBC** ile erişilir: ORM, Hibernate/JPA, JdbcTemplate gibi araçlar kullanılmaz, bütün SQL'ler elle yazılır ve `?` parametreleriyle çalıştırılır.
- **Arayüz:** `arayuz/`, saf HTML/CSS/JavaScript. Backend tarafından sunulur.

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
| `08_sifreler.sql` | Örnek hesapların şifresini `1234` yapar (SHA-256 ile saklanır) |
| `backend/` | Java + Spring Boot backend'i (saf JDBC) |
| `normalizasyon_adimlari.md` | 1NF → BCNF normalizasyon adımları |
| `er_diyagrami.svg` / `.png` | Nihai ER diyagramı |
| `normalize_edilmemis_diyagram.*`, `normalizasyon_diyagramlari/` | Normalizasyon aşamalarının diyagramları |
| `diyagram_kaynak/` | Diyagramları üreten betikler (Graphviz, `@viz-js/viz`) |
| `arayuz/` | Kullanıcı arayüzü |
| `arayuz/API.md` | Arayüzün backend'den beklediği adresler, JSON biçimleri ve SQL'ler |

## Kurulum

1. SQL Server'da veri tabanını oluşturun: `CREATE DATABASE MuzikPlatformu COLLATE Turkish_CI_AS;`
2. Script'leri sırayla çalıştırın (SSMS ya da `sqlcmd -S localhost -E -d MuzikPlatformu -i <dosya>`):
   `01_tablolar.sql` → `02_ornek_veri.sql` → `06_view_procedure.sql` → `08_sifreler.sql`.
   Normalizasyon örnekleri için `03_normalizasyon_oncesi.sql` dosyasını da çalıştırın.
3. `07_ileri_sorgular.sql` dosyasını SSMS'te çalıştırarak 5 ileri sorgunun sonuçlarını görün.
4. SQL Server'da **TCP/IP** açık olmalıdır (JDBC yalnızca TCP ile bağlanır): SQL Server Configuration Manager → SQL Server Network Configuration → Protocols for MSSQLSERVER → TCP/IP → Enable, ardından SQL Server servisini yeniden başlatın. Port 1433.

## Çalıştırma

Gerekenler: JDK 21 ya da üstü (Maven kurmak gerekmez, `mvnw.cmd` kendisi indirir), internet (ilk çalıştırmada bağımlılıklar iner).

```bat
set JAVA_HOME=C:\...\jdk-21          :: JDK 21'in kurulu oldugu klasor
cd backend
mvnw.cmd spring-boot:run
```

Ardından tarayıcıda **http://localhost:5000** adresini açın ve örnek hesaplardan biriyle giriş yapın (şifre: `1234`).

Bağlantı Windows Authentication ile kurulur (`backend/src/main/resources/application.properties` → `vt.url`); gereken `mssql-jdbc_auth` DLL'i derlemede `target/native` klasörüne kendiliğinden kopyalanır.

### Backend dosyaları (`backend/src/main/java/com/plaklik/`)

| Dosya | İçerik |
|---|---|
| `Vt.java` | Saf JDBC: `DriverManager` ile bağlantı, `PreparedStatement` ile parametreli sorgu, sonucu JSON'a uygun hale getirme |
| `Kartlar.java` | İnceleme kartlarının ortak sorgusu (özyinelemeli CTE ile yorum sayısı, `v_katalog` JOIN'i) |
| `KatalogDenetleyici.java` | Giriş (SHA-256), katalog (**VIEW** `v_katalog`), albüm, şarkı, sanatçı |
| `IncelemeDenetleyici.java` | İnceleme kaydetme (**STORED PROCEDURE** `sp_inceleme_kaydet`), yorumlar (**TRANSACTION**: `setAutoCommit(false)` / `commit` / `rollback`), beğeni |
| `ListeDenetleyici.java` | Dinleme günlüğü, dinlenecekler, favoriler |
| `SosyalDenetleyici.java` | Profil, takip, ana sayfa akışı |
| `IstatistikDenetleyici.java` | `07_ileri_sorgular.sql`'deki 5 ileri sorgu |
| `HataYakalayici.java` | SQL Server kısıt hatalarını (2627, 2601, 547) Türkçe mesajlara çevirir |

## Arayüz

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
- `false` (varsayılan): istekleri backend'e JSON olarak gönderir. Adresler `arayuz/API.md` dosyasındadır.
- `true`: `02_ornek_veri.sql` ile aynı örnek veriyle, sunucusuz çalışır (`arayuz/index.html` doğrudan açılabilir).
