package com.sael.config;

import com.sael.model.Producto;
import com.sael.repository.ProductoRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/** Carga los 22 productos originales de SAEL solo si la tabla está vacía. */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private final ProductoRepository repo;

    public DataSeeder(ProductoRepository repo) {
        this.repo = repo;
    }

    @Override
    public void run(String... args) {
        if (repo.count() > 0) return;

        List<Producto> iniciales = List.of(
                p("Papel Cuellero - BANDIDO", 3, "Barbería"),
                p("Talco - IT'S YES MAN", 3, "Barbería"),
                p("Gel de afeitar - BANDIDO", 5, "Afeitado"),
                p("Loción AFTER SHAVE", 3, "Afeitado"),
                p("Mascarillas - BIOACUA", 60, "Cuidado Facial"),
                p("Mascarilla Carbón - P&W", 30, "Cuidado Facial"),
                p("Navajas - DARCO", 60, "Barbería"),
                p("Laca Fijadora - BANDIDO", 5, "Fijación"),
                p("Polvo Texturizador POWDER- BANDIDO", 5, "Fijación"),
                p("Polvo Texturizador - BANDIDO", 1, "Fijación"),
                p("Gotas de Cristal - LANOSTERIN", 2, "Cuidado Capilar"),
                p("Gel Fijador - ROLDA 120G", 2, "Fijación"),
                p("Gel Fijador - ROLDA 250G", 5, "Fijación"),
                p("Gel Fijador - ROLDA 500G", 3, "Fijación"),
                p("Cera Fijadora - BON BRILLÉ", 11, "Ceras"),
                p("Cera Fijadora - BANDIDO #7", 6, "Ceras"),
                p("Cera Fijadora - BANDIDO #3", 5, "Ceras"),
                p("Cera Fijadora - BANDIDO #matte", 13, "Ceras"),
                p("Cera Fijadora - BANDIDO #2", 1, "Ceras"),
                p("Cera Fijadora - BANDIDO #5", 5, "Ceras"),
                p("Cera Fijadora - BANDIDO #aqua", 12, "Ceras"),
                p("Cera Fijadora - BANDIDO #8", 4, "Ceras"));

        repo.saveAll(iniciales);
        log.info("Se cargaron {} productos iniciales", iniciales.size());
    }

    private static Producto p(String nombre, int stock, String categoria) {
        return new Producto(nombre, BigDecimal.ZERO.setScale(2), stock, categoria);
    }
}
