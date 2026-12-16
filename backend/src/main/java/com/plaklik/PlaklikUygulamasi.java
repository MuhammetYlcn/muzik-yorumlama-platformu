package com.plaklik;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * plaklik backend'i. Calistirma: backend klasorunde "mvnw.cmd spring-boot:run",
 * sonra tarayicida http://localhost:5000
 */
@SpringBootApplication
public class PlaklikUygulamasi {

    public static void main(String[] args) {
        SpringApplication.run(PlaklikUygulamasi.class, args);
    }
}
