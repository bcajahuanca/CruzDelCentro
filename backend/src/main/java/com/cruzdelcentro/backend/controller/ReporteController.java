package com.cruzdelcentro.backend.controller;

import com.cruzdelcentro.backend.dto.ReporteResponse;
import com.cruzdelcentro.backend.service.ReporteService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/reportes")
public class ReporteController {

    private final ReporteService reporteService;

    public ReporteController(
            ReporteService reporteService
    ) {
        this.reporteService = reporteService;
    }


    @PreAuthorize(
        "hasAuthority('reporte.leer') and hasAuthority('incidencia.leer')"
    )
    @GetMapping("/incidencias")
    public ReporteResponse incidencias(
            @RequestParam
            @DateTimeFormat(
                iso = DateTimeFormat.ISO.DATE
            )
            LocalDate fechaDesde,

            @RequestParam
            @DateTimeFormat(
                iso = DateTimeFormat.ISO.DATE
            )
            LocalDate fechaHasta,

            @RequestParam(
                defaultValue = ""
            )
            String busqueda,

            @RequestParam(
                defaultValue = "TODOS"
            )
            String clasificacion
    ) {

        return reporteService.generar(
                true,
                fechaDesde,
                fechaHasta,
                busqueda,
                clasificacion
        );
    }


    @PreAuthorize(
        "hasAuthority('reporte.leer') and hasAuthority('historial.leer')"
    )
    @GetMapping("/mantenimientos")
    public ReporteResponse mantenimientos(
            @RequestParam
            @DateTimeFormat(
                iso = DateTimeFormat.ISO.DATE
            )
            LocalDate fechaDesde,

            @RequestParam
            @DateTimeFormat(
                iso = DateTimeFormat.ISO.DATE
            )
            LocalDate fechaHasta,

            @RequestParam(
                defaultValue = ""
            )
            String busqueda,

            @RequestParam(
                defaultValue = "TODOS"
            )
            String clasificacion
    ) {

        return reporteService.generar(
                false,
                fechaDesde,
                fechaHasta,
                busqueda,
                clasificacion
        );
    }
}