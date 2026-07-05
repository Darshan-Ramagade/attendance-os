import PDFDocument from 'pdfkit';

const COLORS = {
  accent: '#2E4374',
  accentSoft: '#E9EDF7',
  ink: '#1B1E27',
  inkMuted: '#5B5F6E',
  border: '#E4E2DC',
  stripe: '#F7F8FA',
};

function drawHeaderBanner(doc, { teacherName, college, generatedAt, reportTitle }) {
  doc.rect(0, 0, doc.page.width, 90).fill(COLORS.accent);
  doc.fillColor('#FFFFFF').fontSize(18).font('Helvetica-Bold').text(reportTitle, 40, 24);
  doc.fontSize(10).font('Helvetica').text(
    `${teacherName}${college ? ' · ' + college : ''}`,
    40, 50
  );
  doc.fontSize(8).fillColor('#D8DEEF').text(`Generated ${generatedAt.toLocaleString()}`, 40, 66);
  doc.y = 110;
}

function drawTableHeader(doc, headers, colX, colWidths, y) {
  doc.rect(40, y, doc.page.width - 80, 24).fill(COLORS.accentSoft);
  doc.fillColor(COLORS.accent).fontSize(9).font('Helvetica-Bold');
  headers.forEach((h, i) => {
    doc.text(h, colX[i], y + 7, { width: colWidths[i] });
  });
  return y + 24;
}

function drawFooter(doc, pageNum) {
  doc.fontSize(8).fillColor(COLORS.inkMuted).font('Helvetica')
    .text(`Page ${pageNum}`, 40, doc.page.height - 40, { width: doc.page.width - 80, align: 'center' });
}

function buildPdf({ teacherName, college, generatedAt, headers, colX, colWidths, rows, rowToValues, reportTitle }) {
  const doc = new PDFDocument({ margin: 0, size: 'A4' });
  const buffers = [];
  doc.on('data', (chunk) => buffers.push(chunk));

  let pageNum = 1;
  const rowHeight = 22;
  const bottomLimit = doc.page.height - 60;

  drawHeaderBanner(doc, { teacherName, college, generatedAt, reportTitle });
  let y = drawTableHeader(doc, headers, colX, colWidths, doc.y);
  drawFooter(doc, pageNum);

  rows.forEach((row, index) => {
    if (y + rowHeight > bottomLimit) {
      doc.addPage();
      pageNum += 1;
      y = 40;
      y = drawTableHeader(doc, headers, colX, colWidths, y);
      drawFooter(doc, pageNum);
    }

    if (index % 2 === 1) {
      doc.rect(40, y, doc.page.width - 80, rowHeight).fill(COLORS.stripe);
    }

    const values = rowToValues(row);
    doc.fillColor(COLORS.ink).fontSize(9).font('Helvetica');
    values.forEach((val, i) => {
      doc.text(String(val ?? ''), colX[i] + 2, y + 6, { width: colWidths[i] - 4 });
    });

    doc.moveTo(40, y + rowHeight).lineTo(doc.page.width - 40, y + rowHeight)
      .strokeColor(COLORS.border).lineWidth(0.5).stroke();

    y += rowHeight;
  });

  doc.end();
  return new Promise((resolve) => {
    doc.on('end', () => resolve(Buffer.concat(buffers)));
  });
}

export function generateAttendancePdf(data) {
  const colX = [40, 100, 170, 250, 350, 430];
  const colWidths = [55, 65, 75, 95, 75, 120];
  return buildPdf({
    ...data,
    reportTitle: 'Attendance Report',
    headers: ['Date', 'Roll No', 'PRN', 'Name', 'Status', 'Note'],
    colX,
    colWidths,
    rows: data.rows,
    rowToValues: (r) => [r.date, r.rollNumber, r.prn, r.name, capitalize(r.status), r.note],
  });
}

export function generatePercentagePdf(data) {
  const colX = [40, 130, 260, 350, 440];
  const colWidths = [85, 125, 85, 85, 75];
  return buildPdf({
    ...data,
    reportTitle: 'Attendance Percentage Report',
    headers: ['Roll No', 'Name', 'Total', 'Present', 'Percentage'],
    colX,
    colWidths,
    rows: data.rows,
    rowToValues: (r) => [r.rollNumber, r.name, r.total, r.present, `${r.percentage}%`],
  });
}

function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}