package com.plaklik;

import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Profil, takip ve ana sayfa akisi. */
@RestController
@RequestMapping("/api")
public class SosyalDenetleyici {

    private final Vt vt;

    public SosyalDenetleyici(Vt vt) {
        this.vt = vt;
    }

    // ======================= PROFIL =======================

    @GetMapping("/profil/{ad}")
    public Map<String, Object> profil(@PathVariable String ad, @RequestParam(required = false) String kullanici_id) throws SQLException {
        Integer ben = Vt.sayi(kullanici_id);
        Map<String, Object> k = vt.satir(
                "SELECT kullanici_id, kullanici_adi, kayit_tarihi FROM dbo.kullanici WHERE kullanici_adi = ?;", ad);
        if (k == null) throw new ApiHatasi(404, "Kullanıcı bulunamadı.");
        Object id = k.get("kullanici_id");

        Map<String, Object> s = new LinkedHashMap<>();
        s.put("kullanici", k);
        s.put("sayilar", vt.satir("""
                SELECT (SELECT COUNT(*) FROM dbo.dinleme_kaydi WHERE kullanici_id = ?) AS dinleme,
                       (SELECT COUNT(*) FROM dbo.inceleme      WHERE kullanici_id = ?) AS inceleme,
                       (SELECT COUNT(*) FROM dbo.takip WHERE takip_edilen_id = ?)      AS takipci,
                       (SELECT COUNT(*) FROM dbo.takip WHERE takip_eden_id   = ?)      AS takip;""", id, id, id, id));
        // Favori tur saklanmaz, dinleme kayitlarindan hesaplanir
        s.put("favori_tur", vt.satir("""
                SELECT TOP (1) t.ad, COUNT(DISTINCT d.dinleme_id) AS dinleme
                FROM dbo.dinleme_kaydi d
                JOIN dbo.sarki s ON s.sarki_id = d.sarki_id OR s.album_id = d.album_id
                JOIN dbo.tur   t ON t.tur_id   = s.tur_id
                WHERE d.kullanici_id = ?
                GROUP BY t.ad
                ORDER BY dinleme DESC, t.ad;""", id));
        s.put("favori_albumler", vt.liste("""
                SELECT f.sira, v.* FROM dbo.album_favori f
                JOIN dbo.v_katalog v ON v.tip = N'album' AND v.id = f.album_id
                WHERE f.kullanici_id = ? ORDER BY f.sira;""", id));
        s.put("favori_sarkilar", vt.liste("""
                SELECT f.sira, v.* FROM dbo.sarki_favori f
                JOIN dbo.v_katalog v ON v.tip = N'sarki' AND v.id = f.sarki_id
                WHERE f.kullanici_id = ? ORDER BY f.sira;""", id));
        s.put("incelemeler", Kartlar.getir(vt, ben, Kartlar.KULLANICI, id));
        s.put("gunluk", vt.liste("""
                SELECT d.dinleme_id, d.dinleme_tarihi, i.puan, v.*
                FROM dbo.dinleme_kaydi d
                JOIN dbo.v_katalog v ON (v.tip = N'album' AND v.id = d.album_id) OR (v.tip = N'sarki' AND v.id = d.sarki_id)
                LEFT JOIN dbo.inceleme i ON i.kullanici_id = d.kullanici_id
                     AND (i.album_id = d.album_id OR i.sarki_id = d.sarki_id)
                WHERE d.kullanici_id = ? ORDER BY d.dinleme_tarihi DESC;""", id));
        s.put("dinlenecekler", vt.liste("""
                SELECT l.liste_id, l.ekleme_tarihi, v.*
                FROM dbo.dinlenecekler l
                JOIN dbo.v_katalog v ON (v.tip = N'album' AND v.id = l.album_id) OR (v.tip = N'sarki' AND v.id = l.sarki_id)
                WHERE l.kullanici_id = ? ORDER BY l.ekleme_tarihi DESC;""", id));
        s.put("takipciler", vt.liste("""
                SELECT k.kullanici_id, k.kullanici_adi FROM dbo.takip t
                JOIN dbo.kullanici k ON k.kullanici_id = t.takip_eden_id
                WHERE t.takip_edilen_id = ? ORDER BY t.tarih;""", id));
        s.put("takip_edilenler", vt.liste("""
                SELECT k.kullanici_id, k.kullanici_adi FROM dbo.takip t
                JOIN dbo.kullanici k ON k.kullanici_id = t.takip_edilen_id
                WHERE t.takip_eden_id = ? ORDER BY t.tarih;""", id));
        s.put("takip_ediyorum", Vt.mantiksal(vt.satir("""
                SELECT CASE WHEN EXISTS (SELECT 1 FROM dbo.takip
                                         WHERE takip_eden_id = ? AND takip_edilen_id = ?) THEN 1 ELSE 0 END AS var;""",
                ben, id).get("var")));
        return s;
    }

    // ======================= TAKIP =======================

    @PostMapping("/takip")
    public Map<String, Object> takipEt(@RequestBody Map<String, Object> g) throws SQLException {
        vt.guncelle("INSERT INTO dbo.takip (takip_eden_id, takip_edilen_id) VALUES (?, ?);",
                Vt.sayi(g.get("takip_eden_id")), Vt.sayi(g.get("takip_edilen_id")));
        return Map.of();
    }

    @DeleteMapping("/takip")
    public Map<String, Object> takipBirak(@RequestParam String takip_eden_id, @RequestParam String takip_edilen_id) throws SQLException {
        vt.guncelle("DELETE FROM dbo.takip WHERE takip_eden_id = ? AND takip_edilen_id = ?;",
                Vt.sayi(takip_eden_id), Vt.sayi(takip_edilen_id));
        return Map.of();
    }

    // ======================= ANA SAYFA AKISI =======================

    @GetMapping("/akis")
    public Map<String, Object> akis(@RequestParam(required = false) String kullanici_id) throws SQLException {
        Integer ben = Vt.sayi(kullanici_id);
        Map<String, Object> s = new LinkedHashMap<>();
        // Takip edilenlerin son 12 incelemesi
        s.put("incelemeler", Kartlar.getir(vt, ben, Kartlar.AKIS, ben));
        // En yuksek puanli 6 album
        s.put("populer", vt.liste("""
                SELECT TOP (6) * FROM dbo.v_katalog
                WHERE tip = N'album' AND puanlama_sayisi > 0
                ORDER BY ortalama DESC, puanlama_sayisi DESC;"""));
        return s;
    }
}
