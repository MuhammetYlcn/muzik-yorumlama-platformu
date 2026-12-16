package com.plaklik;

import java.sql.SQLException;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Butun hatalar arayuze {"hata": "..."} olarak doner.
 * SQL Server'in kisit hatalari (2627/2601 PK-UNIQUE, 547 CHECK-FK) kisit adina gore Turkcelestirilir.
 */
@RestControllerAdvice
public class HataYakalayici {

    // kisit adi -> mesaj (01_tablolar.sql'deki adlar)
    private static final Map<String, String> KISITLAR = Map.ofEntries(
            Map.entry("PK_inceleme_begeni", "Bu incelemeyi zaten beğendin."),
            Map.entry("PK_takip", "Zaten takip ediyorsun."),
            Map.entry("CK_takip_kendisi", "Kendini takip edemezsin."),
            Map.entry("UX_dinlenecekler_album", "Zaten dinleyeceklerin listesinde."),
            Map.entry("UX_dinlenecekler_sarki", "Zaten dinleyeceklerin listesinde."),
            Map.entry("PK_album_favori", "Zaten favorilerinde."),
            Map.entry("PK_sarki_favori", "Zaten favorilerinde."),
            Map.entry("CK_album_favori_sira", "En fazla 3 favori albüm seçebilirsin."),
            Map.entry("CK_sarki_favori_sira", "En fazla 3 favori şarkı seçebilirsin."),
            Map.entry("CK_inceleme_puan", "Puan 0,5 ile 5 arasında yarım yıldız adımlı olmalı."),
            Map.entry("CK_inceleme_hedef", "İnceleme bir albüme ya da bir şarkıya ait olmalı."),
            Map.entry("FK_ana_yorum_inceleme", "İnceleme bulunamadı."),
            Map.entry("FK_cevap_yorum_ust", "Cevap verilen yorum bulunamadı."),
            Map.entry("FK_begeni_inceleme", "İnceleme bulunamadı."));

    @ExceptionHandler(ApiHatasi.class)
    public ResponseEntity<Map<String, String>> api(ApiHatasi e) {
        return ResponseEntity.status(e.getDurum()).body(Map.of("hata", e.getMessage()));
    }

    @ExceptionHandler(SQLException.class)
    public ResponseEntity<Map<String, String>> sql(SQLException e) {
        String m = e.getMessage() == null ? "" : e.getMessage();
        int kod = e.getErrorCode();
        if (kod == 2627 || kod == 2601 || kod == 547) {
            for (Map.Entry<String, String> k : KISITLAR.entrySet()) {
                if (m.contains("'" + k.getKey() + "'") || m.contains("\"" + k.getKey() + "\"")) {
                    return ResponseEntity.badRequest().body(Map.of("hata", k.getValue()));
                }
            }
            String tur = kod == 547 ? "kısıt ya da ilişki" : "tekillik";
            return ResponseEntity.badRequest().body(Map.of("hata", "Veritabanı " + tur + " kuralına aykırı: " + m));
        }
        return ResponseEntity.internalServerError().body(Map.of("hata", "Veritabanı hatası: " + m));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> genel(Exception e) {
        return ResponseEntity.badRequest().body(Map.of("hata", "İstek işlenemedi: " + e.getMessage()));
    }
}
