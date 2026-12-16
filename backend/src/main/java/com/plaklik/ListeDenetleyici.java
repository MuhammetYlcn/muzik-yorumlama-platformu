package com.plaklik;

import java.sql.SQLException;
import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Dinleme gunlugu, dinlenecekler listesi ve favoriler. Her biri bir albume YA DA bir sarkiya baglidir. */
@RestController
@RequestMapping("/api")
public class ListeDenetleyici {

    private final Vt vt;

    public ListeDenetleyici(Vt vt) {
        this.vt = vt;
    }

    /** Albüm mü şarkı mı: tablo ve sütun adı bu sabit iki seçenekten biri olur, kullanıcı metni SQL'e girmez. */
    private record Hedef(String tip, int id) {
        static Hedef oku(Object albumId, Object sarkiId) {
            Integer a = Vt.sayi(albumId), s = Vt.sayi(sarkiId);
            if ((a == null) == (s == null)) throw new ApiHatasi(400, "Bir albüm ya da bir şarkı seçilmeli.");
            return a != null ? new Hedef("album", a) : new Hedef("sarki", s);
        }
        Integer album() { return tip.equals("album") ? id : null; }
        Integer sarki() { return tip.equals("sarki") ? id : null; }
        String alan() { return tip + "_id"; }
    }

    // ======================= DINLEME =======================

    @PostMapping("/dinleme")
    public Map<String, Object> dinlemeEkle(@RequestBody Map<String, Object> g) throws SQLException {
        Hedef h = Hedef.oku(g.get("album_id"), g.get("sarki_id"));
        return vt.satir("""
                INSERT INTO dbo.dinleme_kaydi (kullanici_id, album_id, sarki_id)
                OUTPUT INSERTED.dinleme_id
                VALUES (?, ?, ?);""", Vt.sayi(g.get("kullanici_id")), h.album(), h.sarki());
    }

    // ======================= DINLENECEKLER =======================

    @PostMapping("/dinlenecekler")
    public Map<String, Object> dinlenecekEkle(@RequestBody Map<String, Object> g) throws SQLException {
        Hedef h = Hedef.oku(g.get("album_id"), g.get("sarki_id"));
        vt.guncelle("INSERT INTO dbo.dinlenecekler (kullanici_id, album_id, sarki_id) VALUES (?, ?, ?);",
                Vt.sayi(g.get("kullanici_id")), h.album(), h.sarki());
        return Map.of();
    }

    @DeleteMapping("/dinlenecekler")
    public Map<String, Object> dinlenecekSil(@RequestParam String kullanici_id,
                                             @RequestParam(required = false) String album_id,
                                             @RequestParam(required = false) String sarki_id) throws SQLException {
        Hedef h = Hedef.oku(album_id, sarki_id);
        vt.guncelle("DELETE FROM dbo.dinlenecekler WHERE kullanici_id = ? AND " + h.alan() + " = ?;",
                Vt.sayi(kullanici_id), h.id());
        return Map.of();
    }

    // ======================= FAVORI (en fazla 3) =======================

    /** Bos ilk sira (1-3) SQL'de bulunur; uc sira da doluysa hic satir eklenmez. */
    @PostMapping("/favori")
    public Map<String, Object> favoriEkle(@RequestBody Map<String, Object> g) throws SQLException {
        Hedef h = Hedef.oku(g.get("album_id"), g.get("sarki_id"));
        Integer ben = Vt.sayi(g.get("kullanici_id"));
        String tablo = "dbo." + h.tip() + "_favori";
        List<Map<String, Object>> eklenen = vt.liste(
                "INSERT INTO " + tablo + " (kullanici_id, " + h.alan() + ", sira)\n"
                + "OUTPUT INSERTED.sira\n"
                + "SELECT ?, ?, MIN(n.sira)\n"
                + "FROM (VALUES (1),(2),(3)) n(sira)\n"
                + "WHERE n.sira NOT IN (SELECT sira FROM " + tablo + " WHERE kullanici_id = ?)\n"
                + "HAVING MIN(n.sira) IS NOT NULL;", ben, h.id(), ben);
        if (eklenen.isEmpty()) {
            throw new ApiHatasi(400, "En fazla 3 favori " + (h.tip().equals("album") ? "albüm" : "şarkı")
                    + " seçebilirsin. Önce profilinden birini çıkar.");
        }
        return eklenen.get(0);
    }

    @DeleteMapping("/favori")
    public Map<String, Object> favoriSil(@RequestParam String kullanici_id,
                                         @RequestParam(required = false) String album_id,
                                         @RequestParam(required = false) String sarki_id) throws SQLException {
        Hedef h = Hedef.oku(album_id, sarki_id);
        vt.guncelle("DELETE FROM dbo." + h.tip() + "_favori WHERE kullanici_id = ? AND " + h.alan() + " = ?;",
                Vt.sayi(kullanici_id), h.id());
        return Map.of();
    }
}
