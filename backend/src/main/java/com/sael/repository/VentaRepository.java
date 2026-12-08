package com.sael.repository;

import com.sael.model.Venta;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VentaRepository extends JpaRepository<Venta, Long> {
    List<Venta> findTop500ByOrderByFechaDescIdDesc();
}
