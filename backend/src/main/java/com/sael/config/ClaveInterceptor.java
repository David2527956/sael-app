package com.sael.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.regex.Pattern;

/**
 * Protección opcional con una clave compartida. Si la variable APP_CLAVE está vacía, no se pide nada
 * (comportamiento original). Si tiene valor, toda la API exige la cabecera X-Clave con ese valor.
 * Quedan públicos: /api/salud y las fotos (una etiqueta img no puede enviar cabeceras).
 */
@Component
public class ClaveInterceptor implements HandlerInterceptor {

    private static final Pattern IMAGEN = Pattern.compile("^/api/productos/\\d+/imagen$");

    private final byte[] clave;

    public ClaveInterceptor(@Value("${app.clave:}") String clave) {
        this.clave = clave.getBytes(StandardCharsets.UTF_8);
    }

    @Override
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) throws IOException {
        if (clave.length == 0) return true;

        String metodo = req.getMethod();
        String ruta = req.getRequestURI();
        if ("OPTIONS".equals(metodo)) return true;
        if ("/api/salud".equals(ruta)) return true;
        if ("GET".equals(metodo) && IMAGEN.matcher(ruta).matches()) return true;

        String enviada = req.getHeader("X-Clave");
        if (enviada != null && MessageDigest.isEqual(enviada.getBytes(StandardCharsets.UTF_8), clave)) {
            return true;
        }
        res.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"error\":\"Clave de acceso incorrecta\"}");
        return false;
    }
}
