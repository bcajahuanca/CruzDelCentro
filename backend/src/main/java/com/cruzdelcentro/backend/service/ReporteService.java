package com.cruzdelcentro.backend.service;

import com.cruzdelcentro.backend.dto.ReporteResponse;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Date;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
@Transactional(readOnly = true)
public class ReporteService {

    private static final int MAX_FILAS = 5000;

    private final NamedParameterJdbcTemplate jdbc;

    public ReporteService(JdbcTemplate jdbcTemplate) {
        this.jdbc = new NamedParameterJdbcTemplate(jdbcTemplate);
    }


    /*
     * ============================================================
     * REPORTE DE INCIDENCIAS
     * ============================================================
     */

    private static final String SQL_INCIDENCIAS = """
            SELECT
                i.id,
                i.codigo,
                u.codigo,
                u.placa,
                ti.nombre,
                i.prioridad,
                i.estado,
                i.fecha_reporte,
                i.descripcion
            FROM incidencia i
            JOIN unidad u
                ON u.id = i.unidad_id
            JOIN tipo_incidencia ti
                ON ti.id = i.tipo_incidencia_id
            WHERE i.fecha_reporte >= CAST(:desde AS date)
              AND i.fecha_reporte <
                  CAST(:hasta AS date) + INTERVAL '1 day'
              AND (
                  :clasificacion = 'TODOS'
                  OR i.estado = :clasificacion
              )
              AND (
                  :busqueda = ''
                  OR LOWER(i.codigo) LIKE :patron ESCAPE '!'
                  OR LOWER(u.codigo) LIKE :patron ESCAPE '!'
                  OR LOWER(COALESCE(u.placa, '')) LIKE :patron ESCAPE '!'
                  OR LOWER(ti.nombre) LIKE :patron ESCAPE '!'
                  OR LOWER(i.descripcion) LIKE :patron ESCAPE '!'
              )
            ORDER BY
                i.fecha_reporte DESC,
                i.id DESC
            LIMIT :limite
            """;


    /*
     * ============================================================
     * REPORTE DE MANTENIMIENTOS
     * ============================================================
     */

    private static final String SQL_MANTENIMIENTOS = """
            SELECT
                ot.id,
                ot.codigo,
                u.codigo,
                u.placa,
                ot.tipo,
                ot.fecha_cierre,
                ot.kilometraje_intervencion,
                COALESCE(
                    (
                        SELECT SUM(oc.subtotal)
                        FROM orden_costo oc
                        WHERE oc.orden_id = ot.id
                          AND oc.naturaleza = 'REAL'
                    ),
                    0
                ) AS costo_real
            FROM orden_trabajo ot
            JOIN unidad u
                ON u.id = ot.unidad_id
            WHERE ot.estado = 'CERRADA'
              AND ot.fecha_cierre >= CAST(:desde AS date)
              AND ot.fecha_cierre <
                  CAST(:hasta AS date) + INTERVAL '1 day'
              AND (
                  :clasificacion = 'TODOS'
                  OR ot.tipo = :clasificacion
              )
              AND (
                  :busqueda = ''
                  OR LOWER(ot.codigo) LIKE :patron ESCAPE '!'
                  OR LOWER(u.codigo) LIKE :patron ESCAPE '!'
                  OR LOWER(COALESCE(u.placa, '')) LIKE :patron ESCAPE '!'
              )
            ORDER BY
                ot.fecha_cierre DESC,
                ot.id DESC
            LIMIT :limite
            """;


    /*
     * ============================================================
     * GENERAR REPORTE
     * ============================================================
     */

    public ReporteResponse generar(
            boolean esIncidencias,
            LocalDate fechaDesde,
            LocalDate fechaHasta,
            String busqueda,
            String clasificacion
    ) {

        /*
         * 1. VALIDAR FECHAS
         */

        if (fechaDesde == null || fechaHasta == null) {
            throw new IllegalArgumentException(
                    "Debe indicar ambas fechas del periodo"
            );
        }

        if (fechaDesde.isAfter(fechaHasta)) {
            throw new IllegalArgumentException(
                    "La fecha desde no puede ser posterior a la fecha hasta"
            );
        }


        /*
         * 2. NORMALIZAR BÚSQUEDA
         */

        String texto =
                busqueda == null
                        ? ""
                        : busqueda.trim();

        if (texto.length() > 120) {
            throw new IllegalArgumentException(
                    "La búsqueda no puede superar 120 caracteres"
            );
        }


        /*
         * 3. NORMALIZAR CLASIFICACIÓN
         */

        String filtro =
                clasificacion == null
                        ? "TODOS"
                        : clasificacion
                            .trim()
                            .toUpperCase(Locale.ROOT);


        /*
         * 4. CLASIFICACIONES PERMITIDAS
         */

        List<String> permitidos =
                esIncidencias

                        ? List.of(
                            "TODOS",
                            "REGISTRADA",
                            "EN_EVALUACION",
                            "ASIGNADA",
                            "EN_ATENCION",
                            "RESUELTA",
                            "CERRADA",
                            "ANULADA"
                        )

                        : List.of(
                            "TODOS",
                            "PREVENTIVO",
                            "CORRECTIVO"
                        );


        if (!permitidos.contains(filtro)) {
            throw new IllegalArgumentException(
                    "La clasificación seleccionada no es válida"
            );
        }


        /*
         * 5. PREPARAR PATRÓN DE BÚSQUEDA
         *
         * %, _ y ! se tratan como texto literal.
         */

        String patron =
                "%"
                + texto
                    .toLowerCase(Locale.ROOT)
                    .replace("!", "!!")
                    .replace("%", "!%")
                    .replace("_", "!_")
                + "%";


        /*
         * 6. PARÁMETROS SQL
         */

        MapSqlParameterSource parametros =
                new MapSqlParameterSource()

                        .addValue(
                                "desde",
                                Date.valueOf(fechaDesde)
                        )

                        .addValue(
                                "hasta",
                                Date.valueOf(fechaHasta)
                        )

                        .addValue(
                                "busqueda",
                                texto
                        )

                        .addValue(
                                "patron",
                                patron
                        )

                        .addValue(
                                "clasificacion",
                                filtro
                        )

                        /*
                         * Solicitamos una fila adicional.
                         *
                         * Si devuelve 5001 sabemos que el reporte
                         * excedió el límite permitido y NO lo
                         * entregamos truncado.
                         */
                        .addValue(
                                "limite",
                                MAX_FILAS + 1
                        );


        /*
         * 7. ELEGIR CONSULTA
         */

        String sql =
                esIncidencias
                        ? SQL_INCIDENCIAS
                        : SQL_MANTENIMIENTOS;


        /*
         * 8. EJECUTAR CONSULTA
         */

        List<ReporteResponse.Fila> filas =
                jdbc.query(
                        sql,
                        parametros,
                        (rs, numeroFila) -> {

                            List<String> celdas =
                                    new ArrayList<>();

                            int cantidadColumnas =
                                    rs.getMetaData()
                                      .getColumnCount();

                            /*
                             * La columna número 1 es el ID interno.
                             *
                             * No se muestra en el reporte.
                             */
                            for (
                                    int columna = 2;
                                    columna <= cantidadColumnas;
                                    columna++
                            ) {

                                String valor =
                                        rs.getString(columna);

                                celdas.add(
                                        valor == null
                                                ? "Sin dato"
                                                : valor
                                );
                            }


                            return new ReporteResponse.Fila(
                                    rs.getLong(1),
                                    List.copyOf(celdas)
                            );
                        }
                );


        /*
         * 9. VALIDAR LÍMITE
         */

        if (filas.size() > MAX_FILAS) {

            throw new IllegalArgumentException(
                    "El resultado supera "
                    + MAX_FILAS
                    + " registros. Reduce el periodo o precisa los filtros."
            );
        }


        /*
         * 10. ENCABEZADOS
         */

        List<String> columnas =
                esIncidencias

                        ? List.of(
                            "Incidencia",
                            "Unidad",
                            "Placa",
                            "Tipo",
                            "Prioridad",
                            "Estado actual",
                            "Fecha de reporte",
                            "Descripción"
                        )

                        : List.of(
                            "Orden",
                            "Unidad",
                            "Placa",
                            "Tipo",
                            "Fecha de cierre",
                            "Km de intervención",
                            "Costo real registrado"
                        );


        /*
         * 11. RESPUESTA
         */

        return new ReporteResponse(

                esIncidencias
                        ? "INCIDENCIAS"
                        : "MANTENIMIENTOS",

                esIncidencias
                        ? "Incidencias registradas"
                        : "Mantenimientos con orden cerrada",

                esIncidencias
                        ? "Fecha de reporte registrada; estado actual al consultar"
                        : "Fecha de cierre registrada; solo órdenes CERRADA",

                fechaDesde,

                fechaHasta,

                texto,

                filtro,

                Instant.now(),

                filas.size(),

                columnas,

                List.copyOf(filas)
        );
    }
}