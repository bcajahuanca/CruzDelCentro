import {
  useEffect,
  useRef,
  useState
} from 'react'

import type {
  FormEvent
} from 'react'


import {
  useAuth
} from '../context/AuthContext'

import {
  generarReporte
} from '../services/reporteService'

import ResultadoReporte
  from '../components/ResultadoReporte'


import type {
  FiltrosReporte,
  ReporteResultado,
  TipoReporte,
} from '../types/Reporte'


import '../styles/reportes.css'


type FormularioReporte =
  Omit<
    FiltrosReporte,
    'tipo'
  > & {
    tipo: TipoReporte | ''
  }


const ESTADOS_INCIDENCIA = [
  'REGISTRADA',
  'EN_EVALUACION',
  'ASIGNADA',
  'EN_ATENCION',
  'RESUELTA',
  'CERRADA',
  'ANULADA',
]


export default function ReportesPage() {

  const {
    tienePermiso
  } = useAuth()


  const [
    form,
    setForm
  ] = useState<FormularioReporte>({

    tipo: '',

    fechaDesde: '',

    fechaHasta: '',

    busqueda: '',

    clasificacion: 'TODOS',

  })


  const [
    resultado,
    setResultado
  ] =
    useState<ReporteResultado | null>(
      null
    )


  const [
    cargando,
    setCargando
  ] = useState(false)


  const [
    error,
    setError
  ] = useState('')


  const consulta =
    useRef<AbortController | null>(
      null
    )


  const puedeReportes =
    tienePermiso(
      'reporte.leer'
    )


  const puedeIncidencias =
    puedeReportes &&
    tienePermiso(
      'incidencia.leer'
    )


  const puedeMantenimientos =
    puedeReportes &&
    tienePermiso(
      'historial.leer'
    )


  const clasificaciones =

    form.tipo === 'INCIDENCIAS'

      ? ESTADOS_INCIDENCIA

      : form.tipo ===
        'MANTENIMIENTOS'

        ? [
            'PREVENTIVO',
            'CORRECTIVO'
          ]

        : []


  useEffect(() => {

    return () => {

      consulta.current?.abort()

      consulta.current = null
    }

  }, [])


  const editar = (
    cambio:
      Partial<FormularioReporte>
  ) => {

    setForm(
      actual => ({
        ...actual,
        ...cambio
      })
    )


    /*
     * Si cambia un filtro,
     * el resultado anterior
     * deja de ser válido.
     */
    setResultado(null)

    setError('')
  }


  const consultar =
    async (
      event:
        FormEvent<HTMLFormElement>
    ) => {

      event.preventDefault()


      if (consulta.current) {
        return
      }


      const tipo =
        form.tipo


      const autorizado =

        (
          tipo === 'INCIDENCIAS' &&
          puedeIncidencias
        )

        ||

        (
          tipo === 'MANTENIMIENTOS' &&
          puedeMantenimientos
        )


      if (
        !tipo ||
        !autorizado
      ) {

        setError(
          'Selecciona un reporte que tengas autorizado'
        )

        return
      }


      if (
        !form.fechaDesde ||
        !form.fechaHasta ||
        form.fechaDesde >
          form.fechaHasta
      ) {

        setError(
          'Indica un periodo válido'
        )

        return
      }


      const controller =
        new AbortController()


      consulta.current =
        controller


      setCargando(true)

      setError('')

      setResultado(null)


      try {

        const data =
          await generarReporte(
            {
              ...form,
              tipo
            },
            controller.signal
          )


        if (
          !controller
            .signal
            .aborted
        ) {

          setResultado(
            data
          )
        }

      } catch (
        errorConsulta
      ) {

        if (
          !controller
            .signal
            .aborted
        ) {

          setError(

            errorConsulta
              instanceof Error

              ? errorConsulta.message

              : 'No se pudo consultar el reporte'

          )
        }

      } finally {

        if (
          consulta.current ===
          controller
        ) {

          consulta.current =
            null

          setCargando(false)
        }
      }
    }


  if (
    !puedeIncidencias &&
    !puedeMantenimientos
  ) {

    return (

      <div className="page-container reportes-page">

        <h1>
          Reportes
        </h1>

        <p>
          Tu perfil no tiene
          habilitada la consulta
          de estos reportes.
        </p>

      </div>

    )
  }


  return (

    <div className="page-container reportes-page">


      <div className="reportes-header">

        <div>

          <h1>
            Reportes
          </h1>

          <p>
            Consulta información
            por periodo y exporta
            el resultado completo.
          </p>

        </div>

      </div>


      <form
        className="reportes-formulario"
        onSubmit={consultar}
      >

        <fieldset
          disabled={cargando}
        >

          <legend>
            Filtros del reporte
          </legend>


          <label>

            <span>
              Reporte
            </span>

            <select
              value={form.tipo}
              onChange={
                event =>
                  editar({
                    tipo:
                      (event
                        .target
                        .value as TipoReporte | ''),

                    clasificacion:
                      'TODOS',
                  })
              }
              required
            >

              <option value="">
                Seleccionar reporte
              </option>


              {puedeIncidencias && (

                <option value="INCIDENCIAS">
                  Incidencias registradas
                </option>

              )}


              {puedeMantenimientos && (

                <option value="MANTENIMIENTOS">
                  Mantenimientos con orden cerrada
                </option>

              )}

            </select>

          </label>


          <label>

            <span>
              Desde
            </span>

            <input
              type="date"
              value={
                form.fechaDesde
              }
              onChange={
                event =>
                  editar({
                    fechaDesde:
                      event
                        .target
                        .value
                  })
              }
              required
            />

          </label>


          <label>

            <span>
              Hasta
            </span>

            <input
              type="date"
              value={
                form.fechaHasta
              }
              onChange={
                event =>
                  editar({
                    fechaHasta:
                      event
                        .target
                        .value
                  })
              }
              required
            />

          </label>


          <label>

            <span>
              {form.tipo ===
              'INCIDENCIAS'
                ? 'Estado actual'
                : 'Tipo'}
            </span>

            <select
              value={
                form.clasificacion
              }
              onChange={
                event =>
                  editar({
                    clasificacion:
                      event
                        .target
                        .value
                  })
              }
              disabled={
                !form.tipo
              }
            >

              <option value="TODOS">
                Todos
              </option>


              {clasificaciones.map(
                valor => (

                  <option
                    key={valor}
                    value={valor}
                  >
                    {valor.replaceAll(
                      '_',
                      ' '
                    )}
                  </option>

                )
              )}

            </select>

          </label>


          <label className="reporte-busqueda">

            <span>
              Buscar
            </span>

            <input
              type="search"
              placeholder={
                form.tipo ===
                'INCIDENCIAS'
                  ? 'Código, unidad, placa, tipo o descripción'
                  : 'Código de orden, unidad o placa'
              }
              value={
                form.busqueda
              }
              maxLength={120}
              onChange={
                event =>
                  editar({
                    busqueda:
                      event
                        .target
                        .value
                  })
              }
            />

          </label>


          <button
            type="submit"
            className="reporte-btn-consultar"
            disabled={
              !form.tipo ||
              cargando
            }
          >

            {cargando
              ? 'Consultando...'
              : 'Consultar reporte'}

          </button>

        </fieldset>

      </form>


      {error && (

        <p
          className="reporte-error"
          role="alert"
        >
          {error}
        </p>

      )}


      {resultado && (

        <ResultadoReporte

          key={
            `${resultado.tipo}-` +
            resultado.generadoEn
          }

          reporte={
            resultado
          }

        />

      )}

    </div>
  )
}