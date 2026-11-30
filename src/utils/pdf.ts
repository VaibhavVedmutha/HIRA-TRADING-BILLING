import { jsPDF } from 'jspdf';
import {
  calcRowsTotals,
  formatINR,
  paginateSlipRows,
  PRINT_ROWS_PER_PAGE,
  Slip,
} from '../types';

export function exportSlipPDF(slip: Slip): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a5' });
  const pageWidth = doc.internal.pageSize.getWidth(); // 148mm
  const margin = 9;
  const contentWidth = pageWidth - margin * 2; // 130mm
  const pages = paginateSlipRows(slip.rows, PRINT_ROWS_PER_PAGE);

  const cols = [
    { label: 'Sl', width: 9, align: 'center' as const },
    { label: 'Rate', width: 19, align: 'right' as const },
    { label: 'Particulars', width: contentWidth - 9 - 19 - 17 - 15 - 24, align: 'left' as const },
    { label: 'Size', width: 17, align: 'center' as const },
    { label: 'Qty', width: 15, align: 'right' as const },
    { label: 'Total', width: 24, align: 'right' as const },
  ];

  const rowHeight = 7.2;

  pages.forEach((pageRows, pageIndex) => {
    if (pageIndex > 0) {
      doc.addPage();
    }

    const { qtyTotal, gstAmount, pageTotal } = calcRowsTotals(pageRows, slip.gst);

    // Header: Estimate only
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(17, 24, 39);
    doc.text('Estimate', margin, 14);

    if (pages.length > 1) {
      doc.setFontSize(9);
      doc.setTextColor(75, 85, 99);
      doc.text(`Page ${pageIndex + 1} of ${pages.length}`, pageWidth - margin, 14, {
        align: 'right',
      });
    }

    doc.setDrawColor(17, 24, 39);
    doc.setLineWidth(0.45);
    doc.line(margin, 17, pageWidth - margin, 17);

    // Customer & Transport Details Grid (tuned for A5)
    doc.setFontSize(8.5);
    doc.setTextColor(85, 85, 85);
    doc.setFont('helvetica', 'bold');
    doc.text('NAME:', margin, 22.5);
    doc.text('PLACE:', margin, 27.5);
    doc.text('TRANSPORT:', margin, 32.5);
    doc.text('MOBILE:', pageWidth / 2 + 4, 22.5);
    doc.text('DATE:', pageWidth / 2 + 4, 27.5);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(17, 24, 39);
    doc.text(doc.splitTextToSize(slip.name || '—', 44)[0] ?? '—', margin + 21, 22.5);
    doc.text(doc.splitTextToSize(slip.place || '—', 44)[0] ?? '—', margin + 21, 27.5);
    doc.text(doc.splitTextToSize(slip.transport || '—', 95)[0] ?? '—', margin + 21, 32.5);
    doc.text(slip.mob || '—', pageWidth / 2 + 20, 22.5);
    doc.text(slip.date || '—', pageWidth / 2 + 20, 27.5);

    let y = 37;

    const drawRow = (
      cells: string[],
      opts: { bold?: boolean; fill?: [number, number, number]; fontSize?: number } = {}
    ) => {
      if (opts.fill) {
        doc.setFillColor(...opts.fill);
        doc.rect(margin, y, contentWidth, rowHeight, 'F');
      }
      doc.setDrawColor(60, 60, 60);
      doc.setLineWidth(0.28);
      doc.rect(margin, y, contentWidth, rowHeight, 'S');

      doc.setFont('helvetica', opts.bold ? 'bold' : 'normal');
      doc.setFontSize(opts.fontSize ?? 8.5);
      doc.setTextColor(17, 24, 39);

      let x = margin;
      cols.forEach((col, idx) => {
        if (idx > 0) {
          doc.line(x, y, x, y + rowHeight);
        }
        const text = cells[idx] ?? '';
        const textY = y + rowHeight / 2 + 1.1;
        if (col.align === 'center') {
          doc.text(text, x + col.width / 2, textY, { align: 'center' });
        } else if (col.align === 'right') {
          doc.text(text, x + col.width - 1.8, textY, { align: 'right' });
        } else {
          doc.text(doc.splitTextToSize(text, col.width - 3)[0] ?? '', x + 1.8, textY);
        }
        x += col.width;
      });

      y += rowHeight;
    };

    // Table Header
    drawRow(
      cols.map((c) => c.label),
      { bold: true, fill: [241, 243, 246], fontSize: 8.5 }
    );

    // Page Rows
    const startSl = pageIndex * PRINT_ROWS_PER_PAGE;
    pageRows.forEach((row, idx) => {
      const lineTotal = (Number(row.r) || 0) * (Number(row.q) || 0);
      drawRow([
        String(startSl + idx + 1),
        row.r ? formatINR(row.r) : '',
        row.p || '',
        row.s || '-',
        row.q ? formatINR(row.q) : '',
        lineTotal ? formatINR(lineTotal) : '',
      ]);
    });

    const drawSummaryRow = (
      leftText: string,
      qtyText: string,
      amountText: string,
      highlight = false
    ) => {
      const leftWidth = cols[0].width + cols[1].width + cols[2].width + cols[3].width;
      const qtyWidth = cols[4].width;
      const amtWidth = cols[5].width;
      const h = highlight ? rowHeight + 1 : rowHeight;

      if (highlight) {
        doc.setFillColor(241, 245, 255);
        doc.rect(margin, y, contentWidth, h, 'F');
      }

      doc.setDrawColor(60, 60, 60);
      doc.setLineWidth(0.32);
      doc.rect(margin, y, contentWidth, h, 'S');
      doc.line(margin + leftWidth, y, margin + leftWidth, y + h);
      doc.line(margin + leftWidth + qtyWidth, y, margin + leftWidth + qtyWidth, y + h);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(highlight ? 9.5 : 8.5);
      doc.setTextColor(17, 24, 39);
      const ty = y + h / 2 + 1.2;
      doc.text(leftText, margin + leftWidth - 2.2, ty, { align: 'right' });
      if (qtyText) {
        doc.text(qtyText, margin + leftWidth + qtyWidth - 1.8, ty, { align: 'right' });
      }
      doc.text(amountText, margin + leftWidth + qtyWidth + amtWidth - 1.8, ty, { align: 'right' });
      y += h;
    };

    if (slip.gst) {
      drawSummaryRow('GST @ 5%', '', `Rs. ${formatINR(gstAmount)}`);
    }
    const pageTotalLabel = pages.length > 1 ? `Page ${pageIndex + 1} Total` : 'Page Total';
    drawSummaryRow(pageTotalLabel, formatINR(qtyTotal), `Rs. ${formatINR(pageTotal)}`, true);
  });

  const safeName = (slip.name || 'Estimate')
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .slice(0, 28);
  doc.save(`Estimate-${safeName || 'Slip'}-${slip.date || 'today'}.pdf`);
}
