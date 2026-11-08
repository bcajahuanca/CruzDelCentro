import type {
  FiltrosReporte,
  ReporteResultado,
} from '../types/Reporte'


const BASE_URL =
  import.meta.env.VITE_API_URL
    .replace(/\/+$/, '')


const API_URL =
  BASE_URL.endsWith('/api')
    ? `${BASE_URL}/reportes`
    : `${BASE_URL}/api/reportes`


export async function generarReporte(
  filtros: FiltrosReporte,
  signal?: AbortSignal
): Promise<ReporteResultado> {

  const token =
    localStorage.getItem('token')


  if (!token) {
    throw new Error(
      'Debes iniciar sesión'
    )
  }


  const rutas = {
    INCIDENCIAS: 'incidencias',
    MANTENIMIENTOS: 'mantenimientos',
  }


  const parametros =
    new URLSearchParams({
      fechaDesde: filtros.fechaDesde,
      fechaHasta: filtros.fechaHasta,
      busqueda: filtros.busqueda.trim(),
      clasificacion:
        filtros.clasificacion,
    })


  const response = await fetch(
    `${API_URL}/${rutas[filtros.tipo]}?${parametros.toString()}`,
    {
      headers: {
        Authorization:
          `Bearer ${token}`,
      },
      signal,
    }
  )


  if (!response.ok) {

    const error =
      await response
        .json()
        .catch(() => null)


    throw new Error(
      error?.mensaje ||
      error?.message ||
      error?.detail ||
      `No se pudo generar el reporte (${response.status})`
    )
  }


  const data: ReporteResultado =
    await response.json()


  /*
   * Validar que el backend haya
   * devuelto un reporte consistente.
   */
  if (
    !data ||
    !Array.isArray(data.columnas) ||
    !Array.isArray(data.registros) ||
    data.totalRegistros !==
      data.registros.length ||
    data.registros.some(
      fila =>
        !fila ||
        !Array.isArray(
          fila.celdas
        ) ||
        fila.celdas.length !==
          data.columnas.length
    )
  ) {
    throw new Error(
      'El servidor devolvió un reporte inconsistente'
    )
  }


  return data
}