package com.plaklik;

/** Kullaniciya gosterilecek Turkce hata ve HTTP durum kodu (400, 401, 404). */
public class ApiHatasi extends RuntimeException {

    private final int durum;

    public ApiHatasi(int durum, String mesaj) {
        super(mesaj);
        this.durum = durum;
    }

    public int getDurum() {
        return durum;
    }
}
