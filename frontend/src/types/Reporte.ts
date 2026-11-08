export type TipoReporte =
  | 'INCIDENCIAS'
  | 'MANTENIMIENTOS'


export interface FiltrosReporte {
  tipo: TipoReporte
  fechaDesde: string
  fechaHasta: string
  busqueda: string
  clasificacion: string
}


export interface FilaReporte {
  id: number
  celdas: string[]
}


export interface ReporteResultado
  extends FiltrosReporte {

  titulo: string
  criterioFecha: string
  generadoEn: string
  totalRegistros: number
  columnas: string[]
  registros: FilaReporte[]
}