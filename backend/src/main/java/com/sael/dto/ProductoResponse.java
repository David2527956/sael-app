package com.sael.dto;

import com.sael.model.Producto;

import java.math.BigDecimal;

public record ProductoResponse(Long id, String nombre, BigDecimal precio, Integer stock,
                               String categoria, String imagenUrl) {

    public static ProductoResponse de(Producto p) {
        String url = p.getImagen() == null ? null : "/api/productos/" + p.getId() + "/imagen?v=" + p.getImagen();
        return new ProductoResponse(p.getId(), p.getNombre(), p.getPrecio(), p.getStock(), p.getCategoria(), url);
    }
}
