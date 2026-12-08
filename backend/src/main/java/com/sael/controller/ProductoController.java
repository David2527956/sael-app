package com.sael.controller;

import com.sael.dto.ProductoResponse;
import com.sael.dto.VentaResponse;
import com.sael.model.Categorias;
import com.sael.model.ImagenProducto;
import com.sael.service.ProductoService;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api")
public class ProductoController {

    private final ProductoService service;

    public ProductoController(ProductoService service) {
        this.service = service;
    }

    /** Para que Render y el frontend comprueben que el servidor está despierto (no toca la base de datos). */
    @GetMapping("/salud")
    public Map<String, String> salud() {
        return Map.of("estado", "ok");
    }

    @GetMapping("/categorias")
    public List<String> categorias() {
        return Categorias.PERMITIDAS;
    }

    @GetMapping("/productos")
    public List<ProductoResponse> listar() {
        return service.listar();
    }

    @PostMapping(value = "/productos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ProductoResponse crear(@RequestParam String nombre,
                                  @RequestParam(required = false) BigDecimal precio,
                                  @RequestParam Integer stock,
                                  @RequestParam String categoria,
                                  @RequestParam(value = "imagen", required = false) MultipartFile imagen) {
        return service.crear(nombre, precio, stock, categoria, imagen);
    }

    @PutMapping(value = "/productos/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ProductoResponse actualizar(@PathVariable Long id,
                                       @RequestParam(required = false) String nombre,
                                       @RequestParam(required = false) BigDecimal precio,
                                       @RequestParam(required = false) Integer stock,
                                       @RequestParam(required = false) String categoria,
                                       @RequestParam(value = "imagen", required = false) MultipartFile imagen,
                                       @RequestParam(defaultValue = "false") boolean quitarImagen) {
        return service.actualizar(id, nombre, precio, stock, categoria, imagen, quitarImagen);
    }

    @GetMapping("/productos/{id}/imagen")
    public ResponseEntity<byte[]> imagen(@PathVariable Long id) {
        ImagenProducto img = service.imagen(id);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(img.getContentType()))
                .cacheControl(CacheControl.maxAge(30, TimeUnit.DAYS).cachePublic())
                .header("X-Content-Type-Options", "nosniff")
                .body(img.getDatos());
    }

    @DeleteMapping("/productos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable Long id) {
        service.eliminar(id);
    }

    @PostMapping("/productos/{id}/vender")
    public VentaResponse vender(@PathVariable Long id, @RequestParam(defaultValue = "1") int cantidad) {
        return service.vender(id, cantidad);
    }

    @GetMapping("/ventas")
    public List<VentaResponse> ventas() {
        return service.historial();
    }

    @DeleteMapping("/ventas/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void anularVenta(@PathVariable Long id) {
        service.anularVenta(id);
    }
}
