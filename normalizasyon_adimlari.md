# Normalizasyon: 3 bozuk tablodan 17 tabloya

Başlangıç: `normalize_edilmemis_diyagram.png` · Sonuç: `er_diyagrami.png` · Kalın sütunlar birincil anahtardır.

| Aşama | Yapılan |
|---|---|
| 1NF | Listeler satırlara ayrılır (Örnek 1, 2) |
| 2NF | Birleşik anahtarın bir parçasına bağlı sütunlar ayrılır (Örnek 3) |
| 3NF | Geçişli bağımlılıklar ayrılır (Örnek 4, 5) |
| BCNF | Sol tarafı süper anahtar olmayan bağımlılıklar ayrılır (Örnek 6) |

## Örnek 1 — 1NF: kullanici_bozuk
**Önce** (`dinlemeler`, `dinlenecekler`, `album_favori` ve `sarki_favori` de listedir; favoriler "sıra:numara" biçimindedir)

| kullanici_id | kullanici_adi | takip_edilenler |
|---|---|---|
| 1 | ayse | 2:2026-06-05; 3:2026-06-06 |
| 2 | mehmet | 1:2026-06-07; 3:2026-06-08 |
| 8 | ece | 1:2026-08-21; 3:2026-08-20 |

- **FB:** kullanici_id → kullanici_adi, eposta, sifre_hash, dogum_tarihi, kayit_tarihi (kullanici_adi ve eposta da aday anahtardır); (takip_eden_id, takip_edilen_id) → tarih; (kullanici_id, album_id) ↔ (kullanici_id, sira); (kullanici_id, sarki_id) ↔ (kullanici_id, sira)
- **İhlal:** 1NF, hücrede birden fazla değer var.
- **Anomali (silme):** 3 numaralı kullanıcı (zeynep) silinince numarası ayse, mehmet ve ece satırlarındaki listelerde kalır; bütün metinlerde aranmalıdır. Liste elemanına FK kurulamaz.
- **Ayrıştırma:** Her liste, ait olduğu kaydın anahtarıyla ayrı tabloya çıkar; her eleman bir satır olur.
- **Sonra:**
  - `kullanici`(**kullanici_id**, kullanici_adi, eposta, sifre_hash, dogum_tarihi, kayit_tarihi)
  - `takip`(**takip_eden_id** FK, **takip_edilen_id** FK, tarih)
  - `dinleme_kaydi`(**dinleme_id**, kullanici_id FK, album_id FK, sarki_id FK, dinleme_tarihi)
  - `dinlenecekler`(**liste_id**, kullanici_id FK, album_id FK, sarki_id FK, ekleme_tarihi)
  - `album_favori`(**kullanici_id** FK, **album_id** FK, sira), UNIQUE (kullanici_id, sira)
  - `sarki_favori`(**kullanici_id** FK, **sarki_id** FK, sira), UNIQUE (kullanici_id, sira)

| takip_eden_id | takip_edilen_id | tarih |
|---|---|---|
| 1 | 2 | 2026-06-05 |
| 1 | 3 | 2026-06-06 |
| 2 | 1 | 2026-06-07 |
| 2 | 3 | 2026-06-08 |
| 8 | 1 | 2026-08-21 |
| 8 | 3 | 2026-08-20 |

album_id FK'si `album` tablosu oluşunca (Örnek 4), sarki_id FK'si şarkı tablosu oluşunca (Örnek 2) kurulur.

## Örnek 2 — 1NF: katalog_bozuk
**Önce**

| sarki_id | sarki_adi | album_id | sanatcilar | album_sanatcilari |
|---|---|---|---|---|
| 6 | Get Lucky | 3 | 3:Daft Punk:Fransa:Ana; 10:Pharrell Williams:ABD:Konuk | 3 |
| 7 | Lose Yourself to Dance | 3 | 3:Daft Punk:Fransa:Ana; 10:Pharrell Williams:ABD:Konuk | 3 |

- **FB:** sarki_id → sarki_adi, sira_no, sure_sn, tur_id, album_id, sarki_puan_toplami, sarki_puanlama_sayisi; sanatci_id → sanatci_adi, ulke; (sarki_id, sanatci_id) → rol
- **İhlal:** 1NF.
- **Anomali (güncelleme):** Daft Punk'ın ülkesi yalnızca 6 numaralı şarkıda düzeltilirse 7 numaralı şarkıda eski değer kalır; her metnin içi ayrı ayrı düzenlenmelidir.
- **Ayrıştırma:** `sanatcilar` listesi şarkıya ait olduğu için sarki_id ile, `album_sanatcilari` listesi albüme ait olduğu için album_id ile ayrı tabloya çıkar. Şarkının kendi bilgileri `sarki_1nf`te kalır.
- **Sonra:**
  - `sarki_1nf`(**sarki_id**, sarki_adi, sira_no, sure_sn, tur_id, tur_adi, album_id, album_adi, cikis_tarihi, sarki_puan_toplami, sarki_puanlama_sayisi, album_puan_toplami, album_puanlama_sayisi)
  - `sarki_sanatci_1nf`(**sarki_id** FK, **sanatci_id**, rol, sanatci_adi, ulke)
  - `album_sanatci`(**album_id**, **sanatci_id**), ikisi de Örnek 3 ve 4 sonunda FK olur

## Örnek 3 — 2NF: sarki_sanatci_1nf
**Önce** (anahtar: sarki_id + sanatci_id)

| sarki_id | sanatci_id | rol | sanatci_adi | ulke |
|---|---|---|---|---|
| 6 | 3 | Ana | Daft Punk | Fransa |
| 6 | 10 | Konuk | Pharrell Williams | ABD |
| 7 | 3 | Ana | Daft Punk | Fransa |
| 7 | 10 | Konuk | Pharrell Williams | ABD |

- **FB:** (sarki_id, sanatci_id) → rol; sanatci_id → sanatci_adi, ulke
- **İhlal:** 2NF, sanatci_adi ve ulke anahtarın yalnızca sanatci_id parçasına bağlıdır.
- **Anomali (ekleme):** Henüz şarkısı olmayan sanatçı (örneğin Sezen Aksu) eklenemez, çünkü sarki_id anahtarın parçasıdır.
- **Ayrıştırma:** Sanatçıya bağlı sütunlar `sanatci` tablosuna alınır, ikisine birden bağlı olan rol kalır.
- **Sonra:**
  - `sanatci`(**sanatci_id**, ad, ulke)
  - `sarki_sanatci`(**sarki_id** FK, **sanatci_id** FK, rol)

## Örnek 4 — 3NF: sarki_2nf
2NF adımında değişmeyen `sarki_1nf`, bu aşamada `sarki_2nf` adıyla gösterilir.
**Önce**

| sarki_id | sarki_adi | tur_id | tur_adi | album_id | album_adi | cikis_tarihi | album_puan_toplami | album_puanlama_sayisi |
|---|---|---|---|---|---|---|---|---|
| 11 | Anything Goes | 5 | Caz | 5 | Cheek to Cheek | 2014-09-19 | 3.5 | 1 |
| 12 | Cheek to Cheek | 5 | Caz | 5 | Cheek to Cheek | 2014-09-19 | 3.5 | 1 |
| 20 | Geççek | 2 | Pop | NULL | NULL | NULL | NULL | NULL |

- **FB:** sarki_id → sarki_adi, sira_no, sure_sn, tur_id, album_id, sarki_puan_toplami, sarki_puanlama_sayisi; tur_id → tur_adi; tur_adi → tur_id; album_id → album_adi, cikis_tarihi, album_puan_toplami, album_puanlama_sayisi
- **Not:** Single'larda album_id ve sira_no boş olduğu için (album_id, sira_no) aday anahtar değildir; tek anahtar sarki_id olduğundan tablo 2NF'dir.
- **İhlal:** 3NF, sarki_id → album_id → album_adi (cikis_tarihi ve albüm puanları da aynı yoldan) ve sarki_id → tur_id → tur_adi geçişlidir.
- **Anomali (güncelleme):** 5 numaralı albüme puan verilince albüm puanı hem 11 hem 12 numaralı satırda güncellenmelidir.
- **Anomali (silme):** 11 ve 12 numaralı şarkılar silinince Caz türü ve Cheek to Cheek albümünün bilgisi de kaybolur.
- **Ayrıştırma:** Tür ve albüm ayrılır, şarkıda yalnızca FK kalır.
- **Sonra:**
  - `tur`(**tur_id**, ad)
  - `album`(**album_id**, ad, cikis_tarihi, puan_toplami, puanlama_sayisi)
  - `sarki`(**sarki_id**, album_id FK, tur_id FK, ad, sira_no, sure_sn, puan_toplami, puanlama_sayisi)
- Aynı ihlal `inceleme_2nf`te de vardır (inceleme_id → album_id → album_adi). album_adi çıkarılır ve `inceleme`(**inceleme_id**, kullanici_id FK, album_id FK, sarki_id FK, puan, inceleme_metni, olusturma_tarihi, guncelleme_tarihi) kalır.

## Örnek 5 — 3NF: yorumlar
`inceleme_bozuk.yorumlar` listesi 1NF'de `yorum_1nf` olur, 2NF'de değişmez (`yorum_2nf`).

**Önce**

| yorum_id | kullanici_id | metin | inceleme_id | ust_yorum_id |
|---|---|---|---|---|
| 1 | 3 | Harika albüm. | 1 | NULL |
| 2 | 2 | Katılıyorum. | 1 | 1 |
| 3 | 4 | Ben katılmıyorum. | 1 | 2 |

- **FB:** yorum_id → kullanici_id, metin, tarih, inceleme_id, ust_yorum_id; cevaplarda (ust_yorum_id dolu iken) ust_yorum_id → inceleme_id
- **İhlal:** 3NF, yorum_id → ust_yorum_id → inceleme_id geçişlidir.
- **Anomali (güncelleme):** 2 numaralı cevabın inceleme_id değeri 9 yapılırsa, 1. incelemedeki yoruma cevap verdiği hâlde 9. incelemede görünür.
- **Ayrıştırma:** Yazının kendisi ile nereye bağlı olduğu ayrılır. Cevabın incelemesi üst yorum zincirinden bulunur.
- **Sonra:**
  - `yorum`(**yorum_id**, kullanici_id FK, metin, tarih)
  - `ana_yorum`(**yorum_id** FK, inceleme_id FK)
  - `cevap_yorum`(**yorum_id** FK, ust_yorum_id FK)

## Örnek 6 — BCNF: begenenler
`inceleme_bozuk.begenenler` listesi 1NF'de `begeni_1nf` olur, 2NF ve 3NF'de değişmez (`begeni_3nf`).

**Önce**

| kullanici_id | inceleme_id | kullanici_adi | tarih |
|---|---|---|---|
| 2 | 1 | mehmet | 2026-06-17 |
| 2 | 4 | mehmet | 2026-08-03 |
| 3 | 1 | zeynep | 2026-06-22 |

- **FB:** (kullanici_id, inceleme_id) → tarih; kullanici_id → kullanici_adi; kullanici_adi → kullanici_id
- **Aday anahtarlar:** (kullanici_id, inceleme_id) ve (kullanici_adi, inceleme_id). kullanici_adi `kullanici` tablosunda benzersiz olduğu için ikincisi de anahtardır (`UQ_begeni_3nf`).
- **Neden 2NF ihlali değil?** 2NF, aday anahtarın parçasına bağlı *asal olmayan* nitelikleri yasaklar. kullanici_adi ikinci aday anahtarın parçası olduğundan asaldır; asal olmayan tek nitelik tarih, anahtarın tamamına bağlıdır. Örnek 3'te ise sanatçı adı benzersiz olmadığı için sanatci_adi asal değildir ve ihlal 2NF'dir.
- **Neden 3NF ihlali değil?** 3NF, sağ tarafı asal olan bağımlılığa izin verir.
- **İhlal:** BCNF, kullanici_id → kullanici_adi bağımlılığında kullanici_id süper anahtar değildir.
- **Anomali (güncelleme):** mehmet adını değiştirirse bütün beğenileri güncellenmelidir; yalnızca biri güncellenirse 2 numaralı kullanıcı iki farklı adla görünür.
- **Ayrıştırma:** kullanici_adi yalnızca `kullanici` tablosunda tutulur. Ortak sütun kullanici_id, `kullanici`nın anahtarı olduğu için ayrıştırma kayıpsızdır.
- **Sonra:**
  - `kullanici`(**kullanici_id**, kullanici_adi, ...)
  - `inceleme_begeni`(**kullanici_id** FK, **inceleme_id** FK, tarih)

## Nereden nereye
| Bozuk tablo | Oluşan tablolar |
|---|---|
| katalog_bozuk | sanatci, tur, album, sarki, album_sanatci, sarki_sanatci (6) |
| kullanici_bozuk | kullanici, takip, dinleme_kaydi, dinlenecekler (4) |
| inceleme_bozuk | inceleme, inceleme_begeni, yorum, ana_yorum, cevap_yorum (5) |

Toplam 17 tablo, 28 ilişki. BCNF sonucu ile son hal (`er_diyagrami.png`) aynıdır.

## Puan sütunları
`album` ve `sarki` tablolarındaki `ortalama`, diskte saklanmayan hesaplanan sütundur (puan_toplami / puanlama_sayisi). Normalizasyonu saklanan sütunlar üzerinden değerlendiriyoruz; `ortalama` ayrıca yazılamadığından toplam ve sayıyla çelişemez. `puan_toplami` ve `puanlama_sayisi` yalnızca tablonun anahtarına bağlıdır, tablolar BCNF'dir. Bu iki sütun `inceleme` tablosundan türetilir; okuma hızı için tutulur ve trigger ile güncellenecektir.
