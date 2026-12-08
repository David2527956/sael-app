package com.sael.service;

import com.sael.dto.ProductoResponse;
import com.sael.dto.VentaResponse;
import com.sael.exception.ApiException;
import com.sael.model.Categorias;
import com.sael.model.ImagenProducto;
import com.sael.model.Producto;
import com.sael.model.Venta;
import com.sael.repository.ProductoRepository;
import com.sael.repository.VentaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

@Service
public class ProductoService {

    private final ProductoRepository productos;
    private final VentaRepository ventas;
    private final ImagenService imagenes;

    public ProductoService(ProductoRepository productos, VentaRepository ventas, ImagenService imagenes) {
        this.productos = productos;
        this.ventas = ventas;
        this.imagenes = imagenes;
    }

    @Transactional(readOnly = true)
    public List<ProductoResponse> listar() {
        return productos.findAllByOrderByIdAsc().stream().map(ProductoResponse::de).toList();
    }

    @Transactional
    public ProductoResponse crear(String nombre, BigDecimal precio, Integer stock, String categoria,
                                  MultipartFile imagen) {
        Producto p = new Producto(
                validarNombre(nombre),
                validarPrecio(precio == null ? BigDecimal.ZERO : precio),
                validarStock(stock),
                validarCategoria(categoria));
        ImagenService.Validada img = (imagen != null && !imagen.isEmpty()) ? imagenes.validar(imagen) : null;
        if (img != null) {
            p.setImagen(nuevaVersion());
        }
        Producto guardado = productos.save(p);
        if (img != null) {
            imagenes.guardar(guardado.getId(), img);
        }
        return ProductoResponse.de(guardado);
    }

    @Transactional
    public ProductoResponse actualizar(Long id, String nombre, BigDecimal precio, Integer stock,
                                       String categoria, MultipartFile imagen, boolean quitarImagen) {
        Producto p = obtener(id);
        if (nombre != null) p.setNombre(validarNombre(nombre));
        if (precio != null) p.setPrecio(validarPrecio(precio));
        if (stock != null) p.setStock(validarStock(stock));
        if (categoria != null) p.setCategoria(validarCategoria(categoria));

        if (imagen != null && !imagen.isEmpty()) {
            imagenes.guardar(p.getId(), imagenes.validar(imagen));
            p.setImagen(nuevaVersion());
        } else if (quitarImagen) {
            imagenes.eliminar(p.getId());
            p.setImagen(null);
        }
        return ProductoResponse.de(p);
    }

    @Transactional
    public void eliminar(Long id) {
        Producto p = obtener(id);
        productos.delete(p);
        imagenes.eliminar(id);
    }

    @Transactional(readOnly = true)
    public ImagenProducto imagen(Long id) {
        return imagenes.obtener(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Imagen no encontrada"));
    }

    @Transactional
    public VentaResponse vender(Long id, int cantidad) {
        if (cantidad < 1 || cantidad > 1000) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cantidad inválida");
        }
        Producto p = obtener(id);
        if (productos.descontarStock(id, cantidad) == 0) {
            throw new ApiException(HttpStatus.CONFLICT, "¡Sin stock de " + p.getNombre() + "!");
        }
        Venta v = ventas.save(new Venta(p.getId(), p.getNombre(), p.getPrecio(), cantidad));
        return VentaResponse.de(v);
    }

    /** Anula una venta (p. ej. clic por error): la borra del historial y devuelve el stock al producto. */
    @Transactional
    public void anularVenta(Long id) {
        Venta v = ventas.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Venta no encontrada"));
        if (v.getProductoId() != null) {
            productos.reponerStock(v.getProductoId(), v.getCantidad());
        }
        ventas.delete(v);
    }

    @Transactional(readOnly = true)
    public List<VentaResponse> historial() {
        return ventas.findTop500ByOrderByFechaDescIdDesc().stream().map(VentaResponse::de).toList();
    }

    private static String nuevaVersion() {
        return UUID.randomUUID().toString();
    }

    private Producto obtener(Long id) {
        return productos.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
    }

    private String validarNombre(String nombre) {
        if (nombre == null || nombre.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "El nombre es obligatorio");
        }
        String n = nombre.trim();
        if (n.length() > 150) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "El nombre no puede superar 150 caracteres");
        }
        return n;
    }

    private BigDecimal validarPrecio(BigDecimal precio) {
        if (precio.signum() < 0 || precio.compareTo(new BigDecimal("99999999")) > 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Precio inválido");
        }
        return precio.setScale(2, RoundingMode.HALF_UP);
    }

    private Integer validarStock(Integer stock) {
        if (stock == null || stock < 0 || stock > 1_000_000) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Stock inválido");
        }
        return stock;
    }

    private String validarCategoria(String categoria) {
        if (categoria == null || !Categorias.PERMITIDAS.contains(categoria)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Categoría inválida");
        }
        return categoria;
    }
}
