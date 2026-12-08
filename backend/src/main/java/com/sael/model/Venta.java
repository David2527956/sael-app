package com.sael.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * Una venta guarda una "foto" del nombre y precio al momento de vender,
 * así el historial no cambia si luego se edita o elimina el producto.
 */
@Entity
@Table(name = "ventas", indexes = @Index(name = "idx_ventas_fecha", columnList = "fecha"))
public class Venta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long productoId;

    @Column(nullable = false, length = 150)
    private String productoNombre;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal precio;

    @Column(nullable = false)
    private Integer cantidad;

    @Column(nullable = false)
    private Instant fecha = Instant.now();

    public Venta() {}

    public Venta(Long productoId, String productoNombre, BigDecimal precio, Integer cantidad) {
        this.productoId = productoId;
        this.productoNombre = productoNombre;
        this.precio = precio;
        this.cantidad = cantidad;
    }

    public Long getId() { return id; }
    public Long getProductoId() { return productoId; }
    public String getProductoNombre() { return productoNombre; }
    public BigDecimal getPrecio() { return precio; }
    public Integer getCantidad() { return cantidad; }
    public Instant getFecha() { return fecha; }
}
