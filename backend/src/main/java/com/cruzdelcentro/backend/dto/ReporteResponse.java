package com.cruzdelcentro.backend.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record ReporteResponse(
        String tipo,
        String titulo,
        String criterioFecha,
        LocalDate fechaDesde,
        LocalDate fechaHasta,
        String busqueda,
        String clasificacion,
        Instant generadoEn,
        int totalRegistros,
        List<String> columnas,
        List<Fila> registros) {

    public record Fila(
            long id,
            List<String> celdas) {
    }
}