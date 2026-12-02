import { useState } from 'react';
import { toast } from 'sonner';

import CrudTableRow from '../molecules/CrudTableRow';
import styles from '@/styles/CrudTable.module.css';

const CrudTable = ({
  data = [],
  loading = false,
  error = null,
  onRetry,
  deleteData,
  setDataToEdit,
  solicitante,
  matricula,
}) => {
  const [exporting, setExporting] = useState(false);

  const exportarPDF = async () => {
    if (exporting) return;

    setExporting(true);

    try {
      const [{ jsPDF }, autoTableModule] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable'),
      ]);
      const autoTable = autoTableModule.default || autoTableModule;

      const doc = new jsPDF({
        orientation: 'p',
        unit: 'pt',
        format: 'a4',
      });

      const marginLeft = 40;
      const pageWidth = doc.internal.pageSize.getWidth();

      doc.setFont('helvetica');

      // Cabecera: título en negrita
      doc.setFontSize(16);
      doc.setFontStyle('bold');
      doc.setTextColor(20, 30, 45);
      doc.text('INSUMOS FALTANTES - ENFERMERÍA', marginLeft, 34);

      // Línea separadora sutil
      doc.setLineWidth(0.5);
      doc.setDrawColor(200, 200, 200);
      doc.line(marginLeft, 44, pageWidth - marginLeft, 44);

      // Meta: fecha y solicitante
      doc.setFontStyle('normal');
      doc.setFontSize(10);
      doc.setTextColor(90, 90, 90);
      const fecha = new Date().toLocaleString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
      doc.text(`Fecha y hora: ${fecha}`, marginLeft, 58);
      doc.text(
        `Solicitante: ${solicitante}   Matrícula: ${matricula}`,
        marginLeft,
        70
      );

      // Cuerpo: tabla simple
      const columnas = ['Insumo', 'Cantidad', 'Observaciones'];
      const filas = data.map((item) => [
        item.name || '—',
        String(item.quantity || ''),
        item.comments || '—',
      ]);

      autoTable(doc, {
        head: [columnas],
        body: filas,
        startY: 92,
        theme: 'plain',
        styles: {
          font: 'helvetica',
          fontSize: 10,
          textColor: [50, 50, 50],
          cellPadding: 7,
          lineColor: [210, 210, 210],
          lineWidth: 0.4,
        },
        headStyles: {
          fontStyle: 'bold',
          fillColor: [41, 60, 90],
          textColor: [255, 255, 255],
          lineColor: [41, 60, 90],
          lineWidth: 0.4,
        },
        alternateRowStyles: {
          fillColor: [248, 248, 249],
        },
        margin: { left: marginLeft, right: marginLeft },
        tableWidth: pageWidth - marginLeft * 2,
      });

      const finalY = (doc.lastAutoTable?.finalY ?? 92) + 14;

      // Pie de página: total
      doc.setFontSize(10);
      doc.setFontStyle('normal');
      doc.setTextColor(20, 30, 45);
      doc.text(`Total de insumos: ${data.length}`, marginLeft, finalY);

      const timestamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
      doc.save(`lista-insumos-${timestamp}.pdf`);
      toast.success('PDF generado correctamente.');
    } catch (pdfError) {
      console.error('Error generando PDF:', pdfError);
      toast.error('No se pudo generar el PDF. Intenta de nuevo.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className={styles['table-container']}>
      <table className={styles.table} aria-busy={loading}>
        <caption className={styles.caption}>Insumos faltantes registrados</caption>
        <thead>
          <tr>
            <th scope="col" className={styles.th}>
              Nombre
            </th>
            <th scope="col" className={styles.th}>
              Cantidad
            </th>
            <th scope="col" className={styles.th}>
              Comentarios
            </th>
            <th scope="col" className={styles.th}>
              Acciones
            </th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr className={styles['empty-row']}>
              <td className={styles.td} colSpan={4}>
                ⏳ Cargando insumos...
              </td>
            </tr>
          ) : error ? (
            <tr className={styles['empty-row']}>
              <td className={styles.td} colSpan={4}>
                <p className={styles.error}>{error}</p>
                {onRetry && (
                  <button type="button" onClick={onRetry} className={styles.retry}>
                    Reintentar
                  </button>
                )}
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr className={styles['empty-row']}>
              <td className={styles.td} colSpan={4}>
                📋 Sin insumos registrados
              </td>
            </tr>
          ) : (
            data.map((insumo) => (
              <CrudTableRow
                key={insumo.id}
                insumo={insumo}
                deleteData={deleteData}
                setDataToEdit={setDataToEdit}
              />
            ))
          )}
        </tbody>
      </table>

      <div className={styles['export-button-container']}>
        <button
          type="button"
          onClick={exportarPDF}
          className={styles['btn-pdf']}
          disabled={data.length === 0 || loading || Boolean(error) || exporting}
          title={
            data.length === 0
              ? 'No hay insumos para exportar'
              : 'Descargar PDF para enviar a compras'
          }
        >
          {exporting ? 'Generando...' : '📄 Descargar PDF'}
        </button>
      </div>
    </div>
  );
};

export default CrudTable;
