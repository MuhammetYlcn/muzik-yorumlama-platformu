package com.plaklik;

import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Inceleme karti: album, sarki, inceleme, profil ve ana sayfa ekranlarinin ortak sorgusu.
 * Yorum sayisi cevaplar dahil sayilir (ozyinelemeli CTE); incelenen album/sarki v_katalog'dan gelir.
 */
public final class Kartlar {

    private Kartlar() {
    }

    static final String SQL = """
            WITH agac AS (
                SELECT a.yorum_id, a.inceleme_id
                FROM dbo.ana_yorum a
                UNION ALL
                SELECT c.yorum_id, agac.inceleme_id
                FROM dbo.cevap_yorum c JOIN agac ON c.ust_yorum_id = agac.yorum_id
            )
            SELECT i.inceleme_id, i.kullanici_id, k.kullanici_adi, i.album_id, i.sarki_id, i.puan, i.inceleme_metni,
                   i.olusturma_tarihi, i.guncelleme_tarihi,
                   (SELECT COUNT(*) FROM dbo.inceleme_begeni b WHERE b.inceleme_id = i.inceleme_id) AS begeni_sayisi,
                   (SELECT COUNT(*) FROM agac WHERE agac.inceleme_id = i.inceleme_id)             AS yorum_sayisi,
                   CASE WHEN EXISTS (SELECT 1 FROM dbo.inceleme_begeni b
                                     WHERE b.inceleme_id = i.inceleme_id AND b.kullanici_id = ?) THEN 1 ELSE 0 END AS begendim,
                   v.tip AS hedef_tip, v.id AS hedef_id, v.ad AS hedef_ad, v.yil AS hedef_yil,
                   v.album_id AS hedef_album_id, v.album_adi AS hedef_album_adi, v.turler AS hedef_turler,
                   v.sanatcilar AS hedef_sanatcilar, v.ortalama AS hedef_ortalama, v.puanlama_sayisi AS hedef_puanlama_sayisi
            FROM dbo.inceleme i
            JOIN dbo.kullanici k ON k.kullanici_id = i.kullanici_id
            JOIN dbo.v_katalog v ON (v.tip = N'album' AND v.id = i.album_id)
                                 OR (v.tip = N'sarki' AND v.id = i.sarki_id)
            """;

    // Sabit WHERE / ORDER BY parcalari (kullanici metni SQL'e hic girmez)
    static final String ALBUM = "WHERE i.album_id = ? ORDER BY begeni_sayisi DESC, i.olusturma_tarihi DESC";
    static final String SARKI = "WHERE i.sarki_id = ? ORDER BY begeni_sayisi DESC, i.olusturma_tarihi DESC";
    static final String TEK = "WHERE i.inceleme_id = ?";
    static final String KULLANICI = "WHERE i.kullanici_id = ? ORDER BY i.olusturma_tarihi DESC";
    static final String AKIS = """
            WHERE i.kullanici_id IN (SELECT takip_edilen_id FROM dbo.takip WHERE takip_eden_id = ?)
            ORDER BY ISNULL(i.guncelleme_tarihi, i.olusturma_tarihi) DESC
            OFFSET 0 ROWS FETCH NEXT 12 ROWS ONLY""";

    /** ben: giris yapan kullanici (begendim icin), kosul: yukaridaki sabitlerden biri. */
    static List<Map<String, Object>> getir(Vt vt, Integer ben, String kosul, Object deger) throws SQLException {
        List<Map<String, Object>> satirlar = vt.liste(SQL + kosul, ben, deger);
        for (int n = 0; n < satirlar.size(); n++) {
            satirlar.set(n, duzenle(satirlar.get(n)));
        }
        return satirlar;
    }

    /** hedef_* sutunlarini ic ice "hedef" nesnesine toplar, begendim'i true/false yapar. */
    private static Map<String, Object> duzenle(Map<String, Object> s) {
        Map<String, Object> kart = new LinkedHashMap<>();
        Map<String, Object> hedef = new LinkedHashMap<>();
        for (Map.Entry<String, Object> e : s.entrySet()) {
            if (e.getKey().startsWith("hedef_")) hedef.put(e.getKey().substring(6), e.getValue());
            else kart.put(e.getKey(), e.getValue());
        }
        kart.put("begendim", Vt.mantiksal(kart.get("begendim")));
        kart.put("hedef", hedef);
        return kart;
    }
}
