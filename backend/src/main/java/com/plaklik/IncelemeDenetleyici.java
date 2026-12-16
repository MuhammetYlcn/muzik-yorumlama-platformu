package com.plaklik;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Inceleme yazma (STORED PROCEDURE), inceleme sayfasi, begeni ve yorumlar (TRANSACTION). */
@RestController
@RequestMapping("/api")
public class IncelemeDenetleyici {

    private final Vt vt;

    public IncelemeDenetleyici(Vt vt) {
        this.vt = vt;
    }

    /**
     * Inceleme kaydet: dbo.sp_inceleme_kaydet (06_view_procedure.sql).
     * Procedure, incelemeyi ekler ya da gunceller ve album/sarki puan ozetini AYNI TRANSACTION icinde gunceller.
     */
    @PostMapping("/inceleme")
    public Map<String, Object> kaydet(@RequestBody Map<String, Object> g) throws SQLException {
        Integer albumId = Vt.sayi(g.get("album_id"));
        Integer sarkiId = Vt.sayi(g.get("sarki_id"));
        if ((albumId == null) == (sarkiId == null)) throw new ApiHatasi(400, "Bir albüm ya da bir şarkı seçilmeli.");
        if (g.get("puan") == null) throw new ApiHatasi(400, "Puan seçilmeli.");
        BigDecimal puan = new BigDecimal(g.get("puan").toString());
        String metin = g.get("inceleme_metni") == null ? null : g.get("inceleme_metni").toString().trim();

        return vt.satir("""
                EXEC dbo.sp_inceleme_kaydet
                     @kullanici_id = ?, @album_id = ?, @sarki_id = ?,
                     @puan = ?, @inceleme_metni = ?;""",
                Vt.sayi(g.get("kullanici_id")), albumId, sarkiId, puan, metin);
    }

    @GetMapping("/inceleme/{id}")
    public Map<String, Object> inceleme(@PathVariable int id, @RequestParam(required = false) String kullanici_id) throws SQLException {
        List<Map<String, Object>> kart = Kartlar.getir(vt, Vt.sayi(kullanici_id), Kartlar.TEK, id);
        if (kart.isEmpty()) throw new ApiHatasi(404, "İnceleme bulunamadı.");

        Map<String, Object> s = new LinkedHashMap<>();
        s.put("inceleme", kart.get(0));
        // Yorum agaci: ana yorumlar ve cevaplarin cevaplari (ozyinelemeli CTE). Arayuz ust_yorum_id ile ic ice cizer.
        s.put("yorumlar", vt.liste("""
                WITH agac AS (
                    SELECT a.yorum_id, CAST(NULL AS INT) AS ust_yorum_id
                    FROM dbo.ana_yorum a WHERE a.inceleme_id = ?
                    UNION ALL
                    SELECT c.yorum_id, c.ust_yorum_id
                    FROM dbo.cevap_yorum c JOIN agac ON c.ust_yorum_id = agac.yorum_id
                )
                SELECT y.yorum_id, agac.ust_yorum_id, y.kullanici_id, k.kullanici_adi, y.metin, y.tarih
                FROM agac
                JOIN dbo.yorum y     ON y.yorum_id = agac.yorum_id
                JOIN dbo.kullanici k ON k.kullanici_id = y.kullanici_id
                ORDER BY y.tarih;""", id));
        s.put("begenenler", vt.liste("""
                SELECT k.kullanici_adi FROM dbo.inceleme_begeni b
                JOIN dbo.kullanici k ON k.kullanici_id = b.kullanici_id
                WHERE b.inceleme_id = ? ORDER BY b.tarih;""", id)
                .stream().map(r -> r.get("kullanici_adi")).toList());
        return s;
    }

    // ======================= BEGENI =======================

    @PostMapping("/begeni")
    public Map<String, Object> begen(@RequestBody Map<String, Object> g) throws SQLException {
        vt.guncelle("INSERT INTO dbo.inceleme_begeni (kullanici_id, inceleme_id) VALUES (?, ?);",
                Vt.sayi(g.get("kullanici_id")), Vt.sayi(g.get("inceleme_id")));
        return Map.of();
    }

    @DeleteMapping("/begeni")
    public Map<String, Object> begeniSil(@RequestParam String kullanici_id, @RequestParam String inceleme_id) throws SQLException {
        vt.guncelle("DELETE FROM dbo.inceleme_begeni WHERE kullanici_id = ? AND inceleme_id = ?;",
                Vt.sayi(kullanici_id), Vt.sayi(inceleme_id));
        return Map.of();
    }

    // ======================= YORUM (TRANSACTION) =======================

    /**
     * Yorum iki tabloya yazilir: metin dbo.yorum'a, baglandigi yer dbo.ana_yorum'a (incelemeye)
     * ya da dbo.cevap_yorum'a (baska bir yoruma). Ikisi tek transaction'dir: ikinci INSERT
     * basarisiz olursa (ornegin inceleme yoksa) birinci de geri alinir, sahipsiz yorum kalmaz.
     */
    @PostMapping("/yorum")
    public Map<String, Object> yorumEkle(@RequestBody Map<String, Object> g) throws SQLException {
        String metin = g.get("metin") == null ? "" : g.get("metin").toString().trim();
        if (metin.isEmpty()) throw new ApiHatasi(400, "Yorum boş olamaz.");
        Integer kullaniciId = Vt.sayi(g.get("kullanici_id"));
        Integer incelemeId = Vt.sayi(g.get("inceleme_id"));
        Integer ustYorumId = Vt.sayi(g.get("ust_yorum_id"));
        if ((incelemeId == null) == (ustYorumId == null)) throw new ApiHatasi(400, "Yorum bir incelemeye ya da bir yoruma yazılmalı.");

        try (Connection b = vt.baglan()) {
            b.setAutoCommit(false);                       // BEGIN TRANSACTION
            try {
                Object yorumId = Vt.liste(b,
                        "INSERT INTO dbo.yorum (kullanici_id, metin) OUTPUT INSERTED.yorum_id VALUES (?, ?);",
                        kullaniciId, metin).get(0).get("yorum_id");
                if (ustYorumId == null) {
                    Vt.guncelle(b, "INSERT INTO dbo.ana_yorum (yorum_id, inceleme_id) VALUES (?, ?);", yorumId, incelemeId);
                } else {
                    Vt.guncelle(b, "INSERT INTO dbo.cevap_yorum (yorum_id, ust_yorum_id) VALUES (?, ?);", yorumId, ustYorumId);
                }
                b.commit();                               // COMMIT
                return Map.of("yorum_id", yorumId);
            } catch (SQLException | RuntimeException e) {
                b.rollback();                             // ROLLBACK
                throw e;
            }
        }
    }
}
