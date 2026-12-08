package com.sael.repository;

import com.sael.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductoRepository extends JpaRepository<Producto, Long> {

    List<Producto> findAllByOrderByIdAsc();

    /** Descuento atómico: solo actualiza si hay stock suficiente. Devuelve filas afectadas (0 = sin stock). */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Producto p set p.stock = p.stock - :cant where p.id = :id and p.stock >= :cant")
    int descontarStock(@Param("id") Long id, @Param("cant") int cant);

    /** Devuelve stock al anular una venta. Si el producto ya no existe, no afecta filas. */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update Producto p set p.stock = p.stock + :cant where p.id = :id")
    int reponerStock(@Param("id") Long id, @Param("cant") int cant);
}
