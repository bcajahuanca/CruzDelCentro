import type { MovimientoRepuesto } from "../types/Almacen"

interface TablaMovimientosAlmacenProps {
  movimientos: MovimientoRepuesto[]
  totalRegistros: number
}

const etiquetasTipo: Record<MovimientoRepuesto['tipo'], string> = {
  ENTRADA: 'Entrada',
  SALIDA: 'Salida',
  DEVOLUCION: 'Devolución',
  AJUSTE_POSITIVO: 'Ajuste positivo',
  AJUSTE_NEGATIVO: 'Ajuste negativo',
}

export default function TablaMovimientosAlmacen({
  movimientos,
  totalRegistros,
}: TablaMovimientosAlmacenProps) {
  if (movimientos.length === 0) {
    return (
      <p className="almacen-vacio" role="status">
        No se encontraron movimientos para los filtros seleccionados.
      </p>
    )
  }

  return (
    <>
      <p className="almacen-resultados" aria-live="polite">
        Mostrando {movimientos.length} de {totalRegistros} movimientos.
      </p>

      <div className="almacen-tabla-wrapper">
        <table
          className="almacen-tabla"
          aria-label="Movimientos de repuestos"
        >
          <thead>
            <tr>
              <th scope="col">Fecha y hora</th>
              <th scope="col">Código</th>
              <th scope="col">Repuesto</th>
              <th scope="col">Almacén</th>
              <th scope="col">Tipo</th>
              <th scope="col">Cantidad</th>
              <th scope="col">Precio unitario</th>
              <th scope="col">Orden de trabajo</th>
              <th scope="col">Proveedor</th>
              <th scope="col">Registrado por</th>
              <th scope="col">Motivo</th>
            </tr>
          </thead>

          <tbody>
            {movimientos.map((movimiento) => (
              <tr key={movimiento.id}>
                <td>
                  {/* Presentar la fecha recibida sin alterar su zona horaria. */}
                  {movimiento.fecha.replace('T', ' ')}
                </td>

                <td className="almacen-codigo">
                  {movimiento.codigoRepuesto}
                </td>

                <td>
                  {movimiento.nombreRepuesto}
                </td>

                <td>
                  {movimiento.almacen}
                </td>

                <td>
                  {etiquetasTipo[movimiento.tipo] ?? movimiento.tipo}
                </td>

                <td>
                  {movimiento.cantidad}
                </td>

                <td>
                  {movimiento.precioUnitario}
                </td>

                <td>
                  {movimiento.codigoOrden ?? '—'}
                </td>

                <td>
                  {movimiento.proveedor ?? '—'}
                </td>

                <td>
                  {movimiento.usuario}
                </td>

                <td>
                  {movimiento.motivo}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
