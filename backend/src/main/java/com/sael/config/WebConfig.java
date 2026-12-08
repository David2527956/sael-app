package com.sael.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.Arrays;

/**
 * - CORS: solo si defines CORS_ORIGINS (p. ej. https://sael.vercel.app), para que el frontend en Vercel
 *   pueda llamar a este backend. Con Docker + Nginx (mismo dominio) no hace falta.
 * - Registra la clave de acceso opcional.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final ClaveInterceptor clave;
    private final String[] origenes;

    public WebConfig(ClaveInterceptor clave, @Value("${app.cors-origins:}") String[] origenes) {
        this.clave = clave;
        this.origenes = Arrays.stream(origenes)
                .map(String::trim)
                .map(o -> o.replaceAll("/+$", ""))
                .filter(o -> !o.isEmpty())
                .toArray(String[]::new);
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        if (origenes.length == 0) return;
        registry.addMapping("/api/**")
                .allowedOriginPatterns(origenes)
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .maxAge(3600);
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(clave).addPathPatterns("/api/**");
    }
}
