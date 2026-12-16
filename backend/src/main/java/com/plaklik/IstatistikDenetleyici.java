package com.plaklik;

import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Istatistikler sayfasi: 07_ileri_sorgular.sql'deki 5 ileri sorgu (en az 3 tablo JOIN + aggregate + GROUP BY / HAVING). */
@RestController
@RequestMapping("/api")
public class IstatistikDenetleyici {

    private final Vt vt;

    public IstatistikDenetleyici(Vt vt) {
        this.vt = vt;
    }

    // Sorgu 1: Turlere gore dinleme sayisi ve dinleyen kisi sayisi (en az 2 farkli dinleyen)
    static final String SORGU1 = """
            SELECT t.ad                           AS tur,
                   COUNT(DISTINCT d.dinleme_id)   AS dinleme_sayisi,
                   COUNT(DISTINCT d.kullanici_id) AS dinleyen_kisi
            FROM dbo.dinleme_kaydi d
            JOIN dbo.sarki s ON s.sarki_id = d.sarki_id OR s.album_id = d.album_id
            JOIN dbo.tur   t ON t.tur_id   = s.tur_id
            GROUP BY t.tur_id, t.ad
            HAVING COUNT(DISTINCT d.kullanici_id) >= 2
            ORDER BY dinleme_sayisi DESC;""";

    // Sorgu 2: Sanatcilarin albumlerine verilen ortalama puan (en az 2 inceleme)
    static final String SORGU2 = """
            SELECT sa.ad                            AS sanatci,
                   COUNT(i.inceleme_id)             AS inceleme_sayisi,
                   CAST(AVG(i.puan) AS DECIMAL(3,2)) AS ortalama_puan,
                   MAX(i.puan)                      AS en_yuksek_puan
            FROM dbo.sanatci sa
            JOIN dbo.album_sanatci asa ON asa.sanatci_id = sa.sanatci_id
            JOIN dbo.album         a   ON a.album_id     = asa.album_id
            JOIN dbo.inceleme      i   ON i.album_id     = a.album_id
            GROUP BY sa.sanatci_id, sa.ad
            HAVING COUNT(i.inceleme_id) >= 2
            ORDER BY ortalama_puan DESC, inceleme_sayisi DESC;""";

    // Sorgu 3: Incelemeleri en cok begeni alan kullanicilar (toplam en az 2 begeni)
    static final String SORGU3 = """
            SELECT k.kullanici_adi,
                   COUNT(DISTINCT i.inceleme_id) AS begenilen_inceleme,
                   COUNT(*)                      AS toplam_begeni
            FROM dbo.kullanici k
            JOIN dbo.inceleme        i ON i.kullanici_id = k.kullanici_id
            JOIN dbo.inceleme_begeni b ON b.inceleme_id  = i.inceleme_id
            GROUP BY k.kullanici_id, k.kullanici_adi
            HAVING COUNT(*) >= 2
            ORDER BY toplam_begeni DESC, k.kullanici_adi;""";

    // Sorgu 4: Albumlerin sarki sayisi, toplam suresi ve tur sayisi (en az 10 dakika)
    static final String SORGU4 = """
            SELECT a.ad                       AS album,
                   COUNT(s.sarki_id)          AS sarki_sayisi,
                   SUM(s.sure_sn) / 60        AS toplam_dakika,
                   COUNT(DISTINCT t.tur_id)   AS tur_sayisi
            FROM dbo.album a
            JOIN dbo.sarki s ON s.album_id = a.album_id
            JOIN dbo.tur   t ON t.tur_id   = s.tur_id
            GROUP BY a.album_id, a.ad
            HAVING SUM(s.sure_sn) >= 600
            ORDER BY sarki_sayisi DESC, toplam_dakika DESC;""";

    // Sorgu 5: Kullanicilarin akisi: takip ettikleri kisilerin inceleme sayisi ve ortalamasi (en az 3 inceleme)
    static final String SORGU5 = """
            SELECT k.kullanici_adi,
                   COUNT(DISTINCT t.takip_edilen_id) AS takip_ettigi,
                   COUNT(i.inceleme_id)              AS akistaki_inceleme,
                   CAST(AVG(i.puan) AS DECIMAL(3,2)) AS akis_ortalamasi
            FROM dbo.kullanici k
            JOIN dbo.takip    t ON t.takip_eden_id = k.kullanici_id
            JOIN dbo.inceleme i ON i.kullanici_id  = t.takip_edilen_id
            GROUP BY k.kullanici_id, k.kullanici_adi
            HAVING COUNT(i.inceleme_id) >= 3
            ORDER BY akistaki_inceleme DESC, k.kullanici_adi;""";

    @GetMapping("/istatistik")
    public Map<String, Object> istatistik() throws SQLException {
        Map<String, Object> s = new LinkedHashMap<>();
        s.put("sorgu1", vt.liste(SORGU1));
        s.put("sorgu2", vt.liste(SORGU2));
        s.put("sorgu3", vt.liste(SORGU3));
        s.put("sorgu4", vt.liste(SORGU4));
        s.put("sorgu5", vt.liste(SORGU5));
        return s;
    }
}
