package com.plaklik;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.sql.SQLException;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Giris, katalog (v_katalog VIEW), album, sarki ve sanatci sayfalari. */
@RestController
@RequestMapping("/api")
public class KatalogDenetleyici {

    private final Vt vt;

    public KatalogDenetleyici(Vt vt) {
        this.vt = vt;
    }

    // ======================= GIRIS =======================

    @GetMapping("/kullanicilar")
    public List<Map<String, Object>> kullanicilar() throws SQLException {
        return vt.liste("SELECT kullanici_id, kullanici_adi FROM dbo.kullanici ORDER BY kullanici_adi;");
    }

    /** Sifre veri tabaninda SHA-256 (buyuk harfli hex) olarak saklanir; girilen sifre de ayni bicimde hash'lenir. */
    @PostMapping("/giris")
    public Map<String, Object> giris(@RequestBody Map<String, Object> g) throws SQLException {
        String ad = g.get("kullanici_adi") == null ? "" : g.get("kullanici_adi").toString().trim();
        String sifre = g.get("sifre") == null ? "" : g.get("sifre").toString();
        Map<String, Object> k = vt.satir("""
                SELECT kullanici_id, kullanici_adi
                FROM dbo.kullanici
                WHERE kullanici_adi = ? AND sifre_hash = ?;""", ad, sha256(sifre));
        if (k == null) throw new ApiHatasi(401, "Kullanıcı adı ya da şifre hatalı.");
        return k;
    }

    static String sha256(String metin) {
        try {
            byte[] h = MessageDigest.getInstance("SHA-256").digest(metin.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().withUpperCase().formatHex(h);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    @GetMapping("/turler")
    public List<Map<String, Object>> turler() throws SQLException {
        return vt.liste("SELECT tur_id, ad FROM dbo.tur ORDER BY ad;");
    }

    // ======================= KESFET (VIEW) =======================

    // Siralama secenekleri sabit listeden gelir; kullanicinin yazdigi metin ORDER BY'a girmez
    private static final Map<String, String> SIRALAMA = Map.of(
            "puan", "ortalama DESC, puanlama_sayisi DESC",
            "populer", "puanlama_sayisi DESC, ortalama DESC",
            "ad", "ad",
            "yeni", "yil DESC, ad");

    @GetMapping("/katalog")
    public List<Map<String, Object>> katalog(@RequestParam(defaultValue = "album") String tip,
                                             @RequestParam(required = false) String q,
                                             @RequestParam(required = false) String tur,
                                             @RequestParam(defaultValue = "puan") String sirala) throws SQLException {
        String ara = q == null || q.isBlank() ? null : q.trim();
        String t = tur == null || tur.isBlank() ? null : tur;
        String sql = """
                SELECT tip, id, ad, yil, album_id, album_adi, turler, sanatcilar, ortalama, puanlama_sayisi
                FROM dbo.v_katalog
                WHERE tip = ?
                  AND (? IS NULL OR ad LIKE N'%' + ? + N'%' OR sanatcilar LIKE N'%' + ? + N'%')
                  AND (? IS NULL OR N', ' + turler + N',' LIKE N'%, ' + ? + N',%')
                ORDER BY""" + " " + SIRALAMA.getOrDefault(sirala, SIRALAMA.get("puan")) + ";";
        return vt.liste(sql, tip, ara, ara, ara, t, t);
    }

    // ======================= ALBUM / SARKI =======================

    @GetMapping("/album/{id}")
    public Map<String, Object> album(@PathVariable int id, @RequestParam(required = false) String kullanici_id) throws SQLException {
        Integer ben = Vt.sayi(kullanici_id);
        Map<String, Object> album = vt.satir("""
                SELECT v.*, a.cikis_tarihi
                FROM dbo.v_katalog v JOIN dbo.album a ON a.album_id = v.id
                WHERE v.tip = N'album' AND v.id = ?;""", id);
        if (album == null) throw new ApiHatasi(404, "Kayıt bulunamadı.");

        Map<String, Object> s = new LinkedHashMap<>();
        s.put("album", album);
        s.put("sanatcilar", vt.liste("""
                SELECT sa.sanatci_id, sa.ad, sa.ulke
                FROM dbo.album_sanatci asa JOIN dbo.sanatci sa ON sa.sanatci_id = asa.sanatci_id
                WHERE asa.album_id = ?
                ORDER BY sa.ad;""", id));
        s.put("sarkilar", vt.liste("""
                SELECT s.sarki_id, s.sira_no, s.ad, s.sure_sn, s.ortalama, t.ad AS tur_adi
                FROM dbo.sarki s JOIN dbo.tur t ON t.tur_id = s.tur_id
                WHERE s.album_id = ?
                ORDER BY s.sira_no;""", id));
        s.put("incelemeler", Kartlar.getir(vt, ben, Kartlar.ALBUM, id));
        s.put("dagilim", dagilim("album_id", id));
        s.put("ben", ben("album", id, ben));
        return s;
    }

    @GetMapping("/sarki/{id}")
    public Map<String, Object> sarki(@PathVariable int id, @RequestParam(required = false) String kullanici_id) throws SQLException {
        Integer ben = Vt.sayi(kullanici_id);
        Map<String, Object> sarki = vt.satir("""
                SELECT v.*, s.sure_sn, s.sira_no
                FROM dbo.v_katalog v JOIN dbo.sarki s ON s.sarki_id = v.id
                WHERE v.tip = N'sarki' AND v.id = ?;""", id);
        if (sarki == null) throw new ApiHatasi(404, "Kayıt bulunamadı.");

        Map<String, Object> s = new LinkedHashMap<>();
        s.put("sarki", sarki);
        s.put("sanatcilar", vt.liste("""
                SELECT sa.sanatci_id, sa.ad, sa.ulke, ss.rol
                FROM dbo.sarki_sanatci ss JOIN dbo.sanatci sa ON sa.sanatci_id = ss.sanatci_id
                WHERE ss.sarki_id = ?
                ORDER BY ss.rol, sa.ad;""", id));
        s.put("incelemeler", Kartlar.getir(vt, ben, Kartlar.SARKI, id));
        s.put("dagilim", dagilim("sarki_id", id));
        s.put("ben", ben("sarki", id, ben));
        return s;
    }

    /** Puan dagilimi: 0,5'ten 5'e 10 satir, hic verilmeyen puanlar 0. alan: sabit "album_id" ya da "sarki_id". */
    private List<Map<String, Object>> dagilim(String alan, int id) throws SQLException {
        return vt.liste(
                "SELECT p.puan, COUNT(i.inceleme_id) AS sayi\n"
                + "FROM (VALUES (0.5),(1.0),(1.5),(2.0),(2.5),(3.0),(3.5),(4.0),(4.5),(5.0)) p(puan)\n"
                + "LEFT JOIN dbo.inceleme i ON i.puan = p.puan AND i." + alan + " = ?\n"
                + "GROUP BY p.puan\n"
                + "ORDER BY p.puan;", id);
    }

    /** Giris yapan kullanicinin bu album/sarki ile iliskisi. tip: sabit "album" ya da "sarki". */
    private Map<String, Object> ben(String tip, int id, Integer ben) throws SQLException {
        String alan = tip + "_id";
        Map<String, Object> inceleme = vt.satir(
                "SELECT inceleme_id, puan, inceleme_metni FROM dbo.inceleme WHERE kullanici_id = ? AND " + alan + " = ?;",
                ben, id);
        Map<String, Object> d = vt.satir(
                "SELECT (SELECT COUNT(*) FROM dbo.dinleme_kaydi WHERE kullanici_id = ? AND " + alan + " = ?) AS dinleme_sayisi,\n"
                + "       CASE WHEN EXISTS (SELECT 1 FROM dbo.dinlenecekler WHERE kullanici_id = ? AND " + alan + " = ?) THEN 1 ELSE 0 END AS dinlenecek,\n"
                + "       CASE WHEN EXISTS (SELECT 1 FROM dbo." + tip + "_favori WHERE kullanici_id = ? AND " + alan + " = ?) THEN 1 ELSE 0 END AS favori;",
                ben, id, ben, id, ben, id);
        Map<String, Object> s = new LinkedHashMap<>();
        s.put("inceleme", inceleme);
        s.put("dinleme_sayisi", d.get("dinleme_sayisi"));
        s.put("dinlenecek", Vt.mantiksal(d.get("dinlenecek")));
        s.put("favori", Vt.mantiksal(d.get("favori")));
        return s;
    }

    // ======================= SANATCI =======================

    @GetMapping("/sanatci/{id}")
    public Map<String, Object> sanatci(@PathVariable int id) throws SQLException {
        Map<String, Object> sanatci = vt.satir("SELECT sanatci_id, ad, ulke FROM dbo.sanatci WHERE sanatci_id = ?;", id);
        if (sanatci == null) throw new ApiHatasi(404, "Sanatçı bulunamadı.");
        Map<String, Object> s = new LinkedHashMap<>();
        s.put("sanatci", sanatci);
        s.put("albumler", vt.liste("""
                SELECT v.* FROM dbo.v_katalog v
                JOIN dbo.album_sanatci asa ON asa.album_id = v.id AND v.tip = N'album'
                WHERE asa.sanatci_id = ?
                ORDER BY v.yil;""", id));
        s.put("sarkilar", vt.liste("""
                SELECT v.*, ss.rol FROM dbo.v_katalog v
                JOIN dbo.sarki_sanatci ss ON ss.sarki_id = v.id AND v.tip = N'sarki'
                WHERE ss.sanatci_id = ?
                ORDER BY v.ortalama DESC;""", id));
        return s;
    }
}
