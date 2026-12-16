package com.plaklik;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Veri tabanina erisimin tamami: saf JDBC (java.sql).
 * ORM ya da hazir bir veri tabani kutuphanesi yoktur; her SQL elle yazilir,
 * parametreler her zaman "?" ile PreparedStatement'a verilir (SQL injection'a karsi).
 */
@Component
public class Vt {

    private static final DateTimeFormatter TARIH = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss");

    private final String url;

    public Vt(@Value("${vt.url}") String url) {
        this.url = url;
    }

    /** Yeni baglanti. Cagiran try-with-resources ile kapatir. */
    public Connection baglan() throws SQLException {
        return DriverManager.getConnection(url);
    }

    // ---------- Tek baglantilik kisa yollar ----------

    /** SELECT: butun satirlar, her satir sutun adi -> deger. */
    public List<Map<String, Object>> liste(String sql, Object... p) throws SQLException {
        try (Connection b = baglan()) {
            return liste(b, sql, p);
        }
    }

    /** SELECT: ilk satir ya da null. */
    public Map<String, Object> satir(String sql, Object... p) throws SQLException {
        List<Map<String, Object>> l = liste(sql, p);
        return l.isEmpty() ? null : l.get(0);
    }

    /** INSERT / UPDATE / DELETE: etkilenen satir sayisi. */
    public int guncelle(String sql, Object... p) throws SQLException {
        try (Connection b = baglan()) {
            return guncelle(b, sql, p);
        }
    }

    // ---------- Verilen baglantiyla (transaction icinde kullanmak icin) ----------

    public static List<Map<String, Object>> liste(Connection b, String sql, Object... p) throws SQLException {
        try (PreparedStatement k = hazirla(b, sql, p); ResultSet rs = k.executeQuery()) {
            ResultSetMetaData md = rs.getMetaData();
            List<Map<String, Object>> sonuc = new ArrayList<>();
            while (rs.next()) {
                Map<String, Object> satir = new LinkedHashMap<>();
                for (int i = 1; i <= md.getColumnCount(); i++) {
                    satir.put(md.getColumnLabel(i), cevir(rs.getObject(i)));
                }
                sonuc.add(satir);
            }
            return sonuc;
        }
    }

    public static int guncelle(Connection b, String sql, Object... p) throws SQLException {
        try (PreparedStatement k = hazirla(b, sql, p)) {
            return k.executeUpdate();
        }
    }

    private static PreparedStatement hazirla(Connection b, String sql, Object... p) throws SQLException {
        PreparedStatement k = b.prepareStatement(sql);
        for (int i = 0; i < p.length; i++) {
            k.setObject(i + 1, p[i]);
        }
        return k;
    }

    /** JSON'a uygun tipler: DECIMAL -> sayi, tarih -> "2026-06-04T10:00:00", DATE -> "1973-03-01". */
    private static Object cevir(Object d) {
        if (d instanceof BigDecimal bd) return bd.doubleValue();
        if (d instanceof Timestamp ts) return ts.toLocalDateTime().format(TARIH);
        if (d instanceof java.sql.Date dt) return dt.toString();
        return d;
    }

    // ---------- Istek govdesinden deger okuma ----------

    /** JSON'dan ya da adres parametresinden gelen degeri tamsayiya cevirir; bos ise null. */
    public static Integer sayi(Object d) {
        if (d == null) return null;
        if (d instanceof Number n) return n.intValue();
        String s = d.toString().trim();
        if (s.isEmpty() || s.equals("null")) return null;
        try {
            return Integer.valueOf(s);
        } catch (NumberFormatException e) {
            throw new ApiHatasi(400, "Geçersiz sayı: " + s);
        }
    }

    /** SQL'in dondurdugu 0/1'i true/false yapar. */
    public static boolean mantiksal(Object d) {
        return d instanceof Number n ? n.intValue() != 0 : Boolean.TRUE.equals(d);
    }
}
