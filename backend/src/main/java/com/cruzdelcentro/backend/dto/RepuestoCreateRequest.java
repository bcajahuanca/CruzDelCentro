package com.cruzdelcentro.backend.dto;

import java.math.BigDecimal;

public record RepuestoCreateRequest(
        String codigo,
        String nombre,
        Long categoriaId,
        String unidadMedida,
        BigDecimal stockMinimo
) {
}
