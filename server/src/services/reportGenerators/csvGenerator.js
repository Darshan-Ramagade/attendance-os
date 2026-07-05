function escapeCsvField(field) {
  const str = String(field ?? '');
  return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function generateAttendanceCsv({ rows }) {
  const header = 'Date,Roll Number,PRN,Name,Status,Note\n';
  const body = rows
    .map((r) => [r.date, r.rollNumber, r.prn, r.name, r.status, r.note].map(escapeCsvField).join(','))
    .join('\n');
  return header + body;
}

export function generatePercentageCsv({ rows }) {
  const header = 'Roll Number,Name,Total Sessions,Present,Percentage\n';
  const body = rows
    .map((r) => [r.rollNumber, r.name, r.total, r.present, `${r.percentage}%`].map(escapeCsvField).join(','))
    .join('\n');
  return header + body;
}