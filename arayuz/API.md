# plaklık — Backend sözleşmesi

Arayüz (`arayuz/`) hazır ve şu an **örnek veriyle** çalışıyor: `index.html`'i açmanız yeterli. Backend'in işi, aşağıdaki adreslere SQL Server'dan aldığı veriyi **JSON** olarak döndürmek. Arayüz kodunda başka bir değişiklik gerekmez.

## Backend bağlanınca yapılacak tek değişiklik

`arayuz/js/api.js` dosyasının başında:

```js
const AYAR = {
  ornekVeri: false,   // true -> örnek veri, false -> backend
  adres: '/api',      // backend arayüzü kendisi sunuyorsa; ayrı porttaysa 'http://localhost:5000/api'
};
```

**Önerilen yol:** Backend `arayuz/` klasörünü statik dosya olarak sunsun (ör. `http://localhost:5000/` → `index.html`). Böylece arayüz ile API aynı adreste olur ve CORS ayarı gerekmez. Ayrı çalıştırılacaksa backend'de CORS açılmalıdır.

## Genel kurallar

- Veriye **yalnızca SQL ile** erişilir (yönerge: ORM / Entity Framework kabul edilmiyor). Her adresin SQL'i `api.js` içindeki `SQL` nesnesinde aynı adla yazılı. Arayüzdeki **SQL** düğmesi de bu metinleri gösteriyor; backend'de aynı sorguların kullanılması sunum için önemli.
- Parametreler her zaman `?` ile verilir, metin birleştirilerek SQL kurulmaz (SQL injection).
- Tarihler `"2026-06-04T10:00:00"` biçiminde, puanlar sayı olarak (`4.5`) döner. `NULL` → `null`.
- Hata olursa HTTP 400 veya 404 ve gövde olarak `{"hata": "Türkçe açıklama"}` döner. Arayüz `hata` alanını kullanıcıya gösterir. SQL Server hataları çevrilmeli:

| SQL Server hatası | Örnek durum | Mesaj |
|---|---|---|
| 2627 / 2601 (UNIQUE, PK) | aynı incelemeyi iki kez beğenme, 2. kez takip | "Zaten …" |
| 547 (CHECK / FK) `CK_inceleme_puan` | puan 3.3 | "Puan 0,5 ile 5 arasında yarım yıldız adımlı olmalı." |
| 547 `CK_takip_kendisi` | kendini takip | "Kendini takip edemezsin." |
| 547 `CK_album_favori_sira` | 4. favori | "En fazla 3 favori albüm seçebilirsin." |

- `kullanici_id` parametresi giriş yapmış kullanıcıdır (oturum arayüzde tutulur).

## Ortak veri biçimleri

**Katalog öğesi** = `dbo.v_katalog` görünümünün bir satırı (`06_view_procedure.sql`):

```json
{ "tip": "album", "id": 1, "ad": "The Dark Side of the Moon", "yil": 1973,
  "album_id": 1, "album_adi": "The Dark Side of the Moon",
  "turler": "Rock", "sanatcilar": "Pink Floyd", "ortalama": 4.17, "puanlama_sayisi": 3 }
```
`tip` `"album"` ya da `"sarki"`. Single şarkıda `album_id`, `album_adi`, `yil` → `null`.

**İnceleme kartı** (`SQL.inceleme_kartlari`):

```json
{ "inceleme_id": 1, "kullanici_id": 1, "kullanici_adi": "ayse", "album_id": 1, "sarki_id": null,
  "puan": 5.0, "inceleme_metni": "Baştan sona kusursuz.",
  "olusturma_tarihi": "2026-06-04T10:00:00", "guncelleme_tarihi": null,
  "begeni_sayisi": 5, "yorum_sayisi": 4, "begendim": false,
  "hedef": { …katalog öğesi (incelenen albüm/şarkı)… } }
```
`yorum_sayisi`, cevaplar dahil bütün yorumlardır. `begendim`, `kullanici_id`'nin bu incelemeyi beğenip beğenmediğidir.

**Kısa kullanıcı:** `{ "kullanici_id": 2, "kullanici_adi": "mehmet" }`

## Adresler

| Yöntem ve adres | Gövde / parametre | Döner | SQL (`api.js`) |
|---|---|---|---|
| `GET /api/kullanicilar` | — | `[kısa kullanıcı]` (girişteki örnek hesaplar) | `kullanicilar` |
| `POST /api/giris` | `{kullanici_adi, sifre}` | kısa kullanıcı ya da 401 `{hata}` | `giris` |
| `GET /api/turler` | — | `[{tur_id, ad}]` | `turler` |
| `GET /api/katalog` | `?tip=album\|sarki&q=&tur=Rock&sirala=puan\|populer\|yeni\|ad` | `[katalog öğesi]` | `katalog` (**VIEW**) |
| `GET /api/album/:id` | `?kullanici_id=` | aşağıda | `album`, `ben`, `inceleme_kartlari` |
| `GET /api/sarki/:id` | `?kullanici_id=` | aşağıda | `sarki`, `ben`, `inceleme_kartlari` |
| `POST /api/inceleme` | `{kullanici_id, album_id, sarki_id, puan, inceleme_metni}` (album_id ya da sarki_id dolu) | `{inceleme_id}` | `inceleme_kaydet` (**STORED PROCEDURE + TRANSACTION**) |
| `GET /api/inceleme/:id` | `?kullanici_id=` | `{inceleme: kart, yorumlar: [...], begenenler: ["mehmet", …]}` | `inceleme` |
| `POST /api/begeni` | `{kullanici_id, inceleme_id}` | `{}` | `begen` |
| `DELETE /api/begeni` | `?kullanici_id=&inceleme_id=` | `{}` | `begeni_sil` |
| `POST /api/yorum` | `{kullanici_id, metin, inceleme_id}` ya da `{kullanici_id, metin, ust_yorum_id}` | `{yorum_id}` | `yorum_ekle` (transaction) |
| `POST /api/dinleme` | `{kullanici_id, album_id \| sarki_id}` | `{dinleme_id}` | `dinleme_ekle` |
| `POST /api/dinlenecekler` | `{kullanici_id, album_id \| sarki_id}` | `{}` | `dinlenecek_ekle` |
| `DELETE /api/dinlenecekler` | `?kullanici_id=&album_id= \| sarki_id=` | `{}` | `dinlenecek_sil` |
| `POST /api/favori` | `{kullanici_id, album_id \| sarki_id}` | `{sira}` (1-3) | `favori_ekle` |
| `DELETE /api/favori` | `?kullanici_id=&album_id= \| sarki_id=` | `{}` | `favori_sil` |
| `GET /api/sanatci/:id` | — | `{sanatci: {sanatci_id, ad, ulke}, albumler: [katalog öğesi], sarkilar: [katalog öğesi + rol]}` | `sanatci` |
| `GET /api/profil/:kullanici_adi` | `?kullanici_id=` | aşağıda | `profil` |
| `POST /api/takip` | `{takip_eden_id, takip_edilen_id}` | `{}` | `takip_et` |
| `DELETE /api/takip` | `?takip_eden_id=&takip_edilen_id=` | `{}` | `takip_birak` |
| `GET /api/akis` | `?kullanici_id=` | `{incelemeler: [kart] (takip edilenlerin son 12'si), populer: [katalog öğesi] (en yüksek puanlı 6 albüm)}` | `akis` |
| `GET /api/istatistik` | — | `{sorgu1: [...], …, sorgu5: [...]}`: `07_ileri_sorgular.sql`'deki 5 sorgunun satırları, sütun adlarıyla | `07_ileri_sorgular.sql` |

### `GET /api/album/:id`

```json
{ "album": { …katalog öğesi…, "cikis_tarihi": "1973-03-01" },
  "sanatcilar": [ { "sanatci_id": 1, "ad": "Pink Floyd", "ulke": "İngiltere" } ],
  "sarkilar": [ { "sarki_id": 1, "sira_no": 4, "ad": "Time", "sure_sn": 413, "ortalama": null, "tur_adi": "Rock" } ],
  "incelemeler": [ inceleme kartı, … ],          // en çok beğenilen önce
  "dagilim": [ { "puan": 0.5, "sayi": 0 }, …, { "puan": 5.0, "sayi": 1 } ],   // 10 satır, eksik puanlar 0
  "ben": { "inceleme": { "inceleme_id": 1, "puan": 5.0, "inceleme_metni": "…" } | null,
           "dinleme_sayisi": 2, "dinlenecek": false, "favori": true } }
```

### `GET /api/sarki/:id`

Albümdeki gibi; `album` yerine `sarki` anahtarı (katalog öğesi + `sure_sn`, `sira_no`), `sanatcilar` satırlarında `rol` (`"Ana"`/`"Konuk"`), `sarkilar` yok.

### `GET /api/inceleme/:id` → `yorumlar`

Ağaç düz liste olarak döner; arayüz `ust_yorum_id` ile iç içe çizer (ana yorumda `null`). SQL'i özyinelemeli CTE'dir.

```json
{ "yorum_id": 2, "ust_yorum_id": 1, "kullanici_id": 2, "kullanici_adi": "mehmet", "metin": "Katılıyorum.", "tarih": "2026-06-22T12:00:00" }
```

### `GET /api/profil/:kullanici_adi`

```json
{ "kullanici": { "kullanici_id": 1, "kullanici_adi": "ayse", "kayit_tarihi": "2026-05-02T10:15:00" },
  "sayilar": { "dinleme": 5, "inceleme": 3, "takipci": 5, "takip": 2 },
  "favori_tur": { "ad": "Rock", "dinleme": 4 } | null,
  "favori_albumler": [ { "sira": 1, …katalog öğesi… } ],
  "favori_sarkilar": [ { "sira": 1, …katalog öğesi… } ],
  "incelemeler": [ inceleme kartı ],                                   // yeni önce
  "gunluk": [ { "dinleme_id": 5, "dinleme_tarihi": "…", "puan": 3.5 | null, …katalog öğesi… } ],   // yeni önce
  "dinlenecekler": [ { "liste_id": 1, "ekleme_tarihi": "…", …katalog öğesi… } ],
  "takipciler": [kısa kullanıcı], "takip_edilenler": [kısa kullanıcı],
  "takip_ediyorum": false }      // kullanici_id bu profili takip ediyor mu
```

## Veritabanında hazır olması gerekenler

1. `01_tablolar.sql`, `02_ornek_veri.sql`
2. `06_view_procedure.sql`: `dbo.v_katalog`, `dbo.sp_inceleme_kaydet`
3. `07_ileri_sorgular.sql`: istatistik sayfasının 5 sorgusu (backend aynı sorguları çalıştırır)

## Örnek: bir adres Flask ile nasıl yazılır

Flask öğrenmeden yön göstermesi için tek örnek. Diğer adresler aynı kalıpla yazılır.

```python
# pip install flask pyodbc
from flask import Flask, jsonify, request
import pyodbc

app = Flask(__name__, static_folder='../arayuz', static_url_path='')
BAGLANTI = ('DRIVER={ODBC Driver 18 for SQL Server};SERVER=localhost;DATABASE=MuzikPlatformu;'
            'Trusted_Connection=yes;TrustServerCertificate=yes')

def satirlar(cursor):
    sutunlar = [c[0] for c in cursor.description]
    return [dict(zip(sutunlar, r)) for r in cursor.fetchall()]

@app.get('/')
def ana():
    return app.send_static_file('index.html')

@app.post('/api/inceleme')
def inceleme_kaydet():
    g = request.get_json()
    try:
        with pyodbc.connect(BAGLANTI) as b:
            c = b.cursor()
            c.execute('EXEC dbo.sp_inceleme_kaydet @kullanici_id=?, @album_id=?, @sarki_id=?, @puan=?, @inceleme_metni=?',
                      g['kullanici_id'], g.get('album_id'), g.get('sarki_id'), g['puan'], g.get('inceleme_metni'))
            sonuc = satirlar(c)[0]
            b.commit()
            return jsonify(sonuc)
    except pyodbc.Error as e:
        return jsonify(hata=str(e)), 400      # gerçek uygulamada yukarıdaki tabloya göre Türkçeleştirin

if __name__ == '__main__':
    app.run(port=5000, debug=True)
```

Not: pyodbc `DECIMAL` değerlerini Python `Decimal`, tarihleri `datetime` olarak döndürür. Bunları JSON'a koymadan önce `float(...)` ve `.isoformat()` ile çevirin; arayüz puanları sayı, tarihleri `"2026-06-04T10:00:00"` biçiminde bekliyor.
