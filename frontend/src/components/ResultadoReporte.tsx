import {
  useState
} from 'react'

import type {
  ReporteResultado
} from '../types/Reporte'

import {
  exportarReportePDF
} from '../utils/exportarReportePDF'


interface Props {
  reporte: ReporteResultado
}


const TAMANIO_PAGINA = 25


export default function ResultadoReporte({
  reporte
}: Props) {

  const [
    pagina,
    setPagina
  ] = useState(0)

  const [
    errorPDF,
    setErrorPDF
  ] = useState('')


  const totalPaginas =
    Math.ceil(
      reporte.registros.length /
      TAMANIO_PAGINA
    )


  const inicio =
    pagina * TAMANIO_PAGINA


  const filas =
    reporte.registros.slice(
      inicio,
      inicio + TAMANIO_PAGINA
    )


  const descargar = () => {

    setErrorPDF('')

    try {

      exportarReportePDF(
        reporte
      )

    } catch (error) {

      setErrorPDF(
        error instanceof Error
          ? error.message
          : 'No se pudo generar el PDF'
      )
    }
  }


  return (

    <section className="reporte-resultado">

      <div className="reporte-resultado-header">

        <div>

          <h2>
            {reporte.titulo}
          </h2>

          <p className="reporte-subtitulo">
            {reporte.criterioFecha}
          </p>

        </div>


        <button
          type="button"
          className="reporte-btn-exportar"
          onClick={descargar}
          disabled={
            reporte.totalRegistros === 0
          }
        >
          Exportar PDF
        </button>

      </div>


      <div className="reporte-resumen">

        <div>
          <span>Periodo</span>
          <strong>
            {reporte.fechaDesde}
            {' '}al{' '}
            {reporte.fechaHasta}
          </strong>
        </div>


        <div>
          <span>Clasificación</span>
          <strong>
            {reporte.clasificacion
              .replaceAll('_', ' ')}
          </strong>
        </div>


        <div>
          <span>Búsqueda</span>
          <strong>
            {reporte.busqueda ||
              'Sin filtro'}
          </strong>
        </div>


        <div>
          <span>Total</span>
          <strong>
            {reporte.totalRegistros}
          </strong>
        </div>

      </div>


      {errorPDF && (
        <p
          className="reporte-error"
          role="alert"
        >
          {errorPDF}
        </p>
      )}


      {reporte.totalRegistros === 0 ? (

        <div className="reporte-vacio">

          No se encontraron registros
          para los filtros seleccionados.

        </div>

      ) : (

        <>

          <div className="reporte-tabla-wrapper">

            <table className="reporte-tabla">

              <thead>

                <tr>

                  {reporte.columnas.map(
                    columna => (

                      <th
                        key={columna}
                        scope="col"
                      >
                        {columna}
                      </th>

                    )
                  )}

                </tr>

              </thead>


              <tbody>

                {filas.map(
                  fila => (

                    <tr key={fila.id}>

                      {fila.celdas.map(
                        (
                          celda,
                          indice
                        ) => (

                          <td
                            key={indice}
                          >
                            {celda}
                          </td>

                        )
                      )}

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>


          <div className="reporte-pie">

            <p>
              Mostrando{' '}
              {inicio + 1}
              {' '}a{' '}
              {inicio + filas.length}
              {' '}de{' '}
              {reporte.totalRegistros}.
            </p>


            {totalPaginas > 1 && (

              <div className="reporte-paginacion">

                <button
                  type="button"
                  disabled={
                    pagina === 0
                  }
                  onClick={() =>
                    setPagina(
                      actual =>
                        actual - 1
                    )
                  }
                >
                  Anterior
                </button>


                <span>
                  Página{' '}
                  {pagina + 1}
                  {' '}de{' '}
                  {totalPaginas}
                </span>


                <button
                  type="button"
                  disabled={
                    pagina >=
                    totalPaginas - 1
                  }
                  onClick={() =>
                    setPagina(
                      actual =>
                        actual + 1
                    )
                  }
                >
                  Siguiente
                </button>

              </div>

            )}

          </div>

        </>

      )}

    </section>
  )
}