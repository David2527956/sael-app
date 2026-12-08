package com.sael.service;

import com.sael.exception.ApiException;
import com.sael.model.ImagenProducto;
import com.sael.repository.ImagenProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Optional;

/**
 * Guarda las imágenes en la base de datos. El frontend ya las reduce (~900 px, JPEG) antes de subirlas,
 * así que pesan poco. Aquí solo se valida el tipo real (por los bytes, no por el nombre) y el tamaño.
 */
@Service
public class ImagenService {

    private static final int MAX_BYTES = 2 * 1024 * 1024;

    private final ImagenProductoRepository repo;

    public ImagenService(ImagenProductoRepository repo) {
        this.repo = repo;
    }

    /** Imagen ya validada, lista para guardar. */
    public record Validada(byte[] datos, String contentType) {}

    public Validada validar(MultipartFile archivo) {
        byte[] datos;
        try {
            datos = archivo.getBytes();
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "No se pudo leer la imagen");
        }
        if (datos.length > MAX_BYTES) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "La imagen es muy pesada (máximo 2 MB)");
        }
        String tipo = detectarTipo(datos);
        if (tipo == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Formato de imagen no válido (usa JPG, PNG, WEBP o GIF)");
        }
        return new Validada(datos, tipo);
    }

    /** Crea o reemplaza la imagen del producto. */
    public void guardar(Long productoId, Validada imagen) {
        repo.save(new ImagenProducto(productoId, imagen.contentType(), imagen.datos()));
    }

    public void eliminar(Long productoId) {
        repo.deleteById(productoId);
    }

    public Optional<ImagenProducto> obtener(Long productoId) {
        return repo.findById(productoId);
    }

    private static String detectarTipo(byte[] b) {
        if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) return "image/jpeg";
        if (b.length >= 4 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G') return "image/png";
        if (b.length >= 4 && b[0] == 'G' && b[1] == 'I' && b[2] == 'F' && b[3] == '8') return "image/gif";
        if (b.length >= 12
                && "RIFF".equals(new String(b, 0, 4, StandardCharsets.US_ASCII))
                && "WEBP".equals(new String(b, 8, 4, StandardCharsets.US_ASCII))) return "image/webp";
        return null;
    }
}
