const HEADER_ALIASES = {
  prn: ['prn', 'prn no', 'prn number'],
  rollNumber: ['roll', 'roll no', 'roll number', 'rollno'],
  name: ['name', 'student name', 'full name'],
};

function detectColumnIndexes(headerRow) {
  const normalized = headerRow.map((h) => String(h ?? '').trim().toLowerCase());
  const indexes = {};
  for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
    indexes[field] = normalized.findIndex((h) => aliases.includes(h));
  }
  return indexes;
}

export function normalizeRosterRows(rawRows) {
  if (!rawRows || rawRows.length === 0) return { students: [], errors: ['File appears to be empty'] };

  const indexes = detectColumnIndexes(rawRows[0]);
  const hasHeader = Object.values(indexes).every((i) => i !== -1);
  const dataRows = hasHeader ? rawRows.slice(1) : rawRows;
  const cols = hasHeader ? indexes : { rollNumber: 0, prn: 1, name: 2 };

  const students = [];
  const errors = [];
  const seenPrns = new Set();

  dataRows.forEach((row, i) => {
    const prn = String(row[cols.prn] ?? '').trim();
    const rollNumber = String(row[cols.rollNumber] ?? '').trim();
    const name = String(row[cols.name] ?? '').trim();

    if (!prn || !rollNumber || !name) {
      errors.push(`Row ${i + 1}: missing required field(s)`);
      return;
    }
    if (seenPrns.has(prn)) {
      errors.push(`Row ${i + 1}: duplicate PRN "${prn}" within this file`);
      return;
    }
    seenPrns.add(prn);
    students.push({ prn, rollNumber, name });
  });

  return { students, errors };
}