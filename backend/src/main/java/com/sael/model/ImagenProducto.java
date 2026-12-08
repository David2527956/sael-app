package com.sael.model;

import jakarta.persistence.*;

/** Imagen de un producto guardada en la base de datos (el disco de Render gratis se borra al reiniciar). */
@Entity
@Table(name = "producto_imagenes")
public class ImagenProducto {

    /** Mismo id que el producto (una imagen por producto). */
    @Id
    private Long productoId;

    @Column(nullable = false, length = 50)
    private String contentType;

    @Lob
    @Column(nullable = false, columnDefinition = "LONGBLOB")
    private byte[] datos;

    public ImagenProducto() {}

    public ImagenProducto(Long productoId, String contentType, byte[] datos) {
        this.productoId = productoId;
        this.contentType = contentType;
        this.datos = datos;
    }

    public Long getProductoId() { return productoId; }
    public String getContentType() { return contentType; }
    public byte[] getDatos() { return datos; }
}
