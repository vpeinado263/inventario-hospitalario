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

      const doc = new jsPDF();

      doc.setFontSize(18);
      doc.text('Insumos Faltantes - Enfermería', 14, 20);

      doc.setFontSize(10);
      doc.text(`Fecha: ${new Date().toLocaleString()}`, 14, 30);

      const columnas = ['Nombre', 'Cantidad', 'Comentarios'];
      const filas = data.map((item) => [item.name, item.quantity, item.comments || '—']);

      autoTable(doc, {
        head: [columnas],
        body: filas,
        startY: 40,
        theme: 'striped',
        styles: { fontSize: 10, cellPadding: 3 },
        headStyles: { fillColor: [41, 128, 185], textColor: 255 },
        alternateRowStyles: { fillColor: [240, 240, 240] },
      });

      const finalY = (doc.lastAutoTable?.finalY ?? 40) + 10;
      doc.setFontSize(8);
      doc.text(`Total de insumos registrados: ${data.length}`, 14, finalY);

      const footerY = finalY + 20;
      doc.text(
        `Solicitado por: ${solicitante}   Matricula Nº: ${matricula}`,
        14,
        footerY
      );

      const pageCount = doc.getNumberOfPages();
      for (let page = 1; page <= pageCount; page += 1) {
        doc.setPage(page);
        doc.text(
          `Página ${page} de ${pageCount}`,
          doc.internal.pageSize.getWidth() - 14,
          doc.internal.pageSize.getHeight() - 10,
          { align: 'right' }
        );
      }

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
