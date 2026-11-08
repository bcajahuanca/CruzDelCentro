package com.cruzdelcentro.backend.dto;

public record ResponsableMantenimientoResponse(
        Long id,
        String nombres,
        String apellidos,
        String correo,
        String rol
) {
}