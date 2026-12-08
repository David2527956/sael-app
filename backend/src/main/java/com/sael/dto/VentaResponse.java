package com.sael.dto;

import com.sael.model.Venta;

import java.math.BigDecimal;
import java.time.Instant;

public record VentaResponse(Long id, Long productoId, String productoNombre, BigDecimal precio,
                            Integer cantidad, BigDecimal total, Instant fecha) {

    public static VentaResponse de(Venta v) {
        return new VentaResponse(v.getId(), v.getProductoId(), v.getProductoNombre(), v.getPrecio(),
                v.getCantidad(), v.getPrecio().multiply(BigDecimal.valueOf(v.getCantidad())), v.getFecha());
    }
}
