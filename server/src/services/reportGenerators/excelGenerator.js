import ExcelJS from 'exceljs';

export async function generateAttendanceExcel({ teacherName, college, generatedAt, rows }) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Attendance Report');

  sheet.addRow([`${teacherName}${college ? ' — ' + college : ''}`]).font = { bold: true, size: 14 };
  sheet.addRow([`Generated: ${generatedAt.toLocaleString()}`]);
  sheet.addRow([]);

  const headerRow = sheet.addRow(['Date', 'Roll Number', 'PRN', 'Name', 'Status', 'Note']);
  headerRow.font = { bold: true };
  headerRow.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE9EDF7' } };
  });

  rows.forEach((r) => sheet.addRow([r.date, r.rollNumber, r.prn, r.name, r.status, r.note]));
  sheet.columns.forEach((col) => { col.width = 18; });

  return workbook.xlsx.writeBuffer();
}

export async function generatePercentageExcel({ teacherName, college, generatedAt, rows }) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Percentage Report');

  sheet.addRow([`${teacherName}${college ? ' — ' + college : ''}`]).font = { bold: true, size: 14 };
  sheet.addRow([`Generated: ${generatedAt.toLocaleString()}`]);
  sheet.addRow([]);

  const headerRow = sheet.addRow(['Roll Number', 'Name', 'Total Sessions', 'Present', 'Percentage']);
  headerRow.font = { bold: true };
  headerRow.eachCell((cell) => {
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE9EDF7' } };
  });

  rows.forEach((r) => sheet.addRow([r.rollNumber, r.name, r.total, r.present, `${r.percentage}%`]));
  sheet.columns.forEach((col) => { col.width = 18; });

  return workbook.xlsx.writeBuffer();
}