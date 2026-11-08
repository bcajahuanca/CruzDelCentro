import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

import type {
  ReporteResultado
} from '../types/Reporte'


export function exportarReportePDF(
  reporte: ReporteResultado
): void {

  if (
    reporte.registros.length === 0
  ) {
    throw new Error(
      'No hay registros para exportar'
    )
  }


  if (
    reporte.totalRegistros !==
    reporte.registros.length
  ) {
    throw new Error(
      'El reporte está incompleto'
    )
  }


  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  })


  doc.setFontSize(15)

  doc.text(
    reporte.titulo,
    14,
    15
  )


  const detalle = [
    'Transportes Cruz del Centro',

    `Periodo: ${reporte.fechaDesde} al ${reporte.fechaHasta}`,

    `Criterio: ${reporte.criterioFecha}`,

    `Clasificación: ${reporte.clasificacion.replaceAll('_', ' ')}`,

    `Búsqueda: ${
      reporte.busqueda ||
      'Sin búsqueda adicional'
    }`,

    `Total de registros: ${reporte.totalRegistros}`,

    `Generado en el servidor: ${reporte.generadoEn}`,
  ].join('\n')


  doc.setFontSize(9)


  const lineas: string[] =
    doc.splitTextToSize(
      detalle,
      269
    )


  doc.text(
    lineas,
    14,
    23
  )


  autoTable(doc, {

    startY:
      27 + lineas.length * 4,

    margin: {
      top: 14,
      right: 14,
      bottom: 14,
      left: 14,
    },

    head: [
      reporte.columnas
    ],

    /*
     * IMPORTANTE:
     * se exportan TODOS
     * los registros.
     */
    body:
      reporte.registros.map(
        fila => fila.celdas
      ),

    showHead: 'everyPage',

    styles: {
      fontSize: 8,
      overflow: 'linebreak',
      cellPadding: 2,
    },

    headStyles: {
      fontStyle: 'bold',
    },
  })


  doc.save(
    `reporte_${reporte.tipo.toLowerCase()}_` +
    `${reporte.fechaDesde}_${reporte.fechaHasta}.pdf`
  )
}