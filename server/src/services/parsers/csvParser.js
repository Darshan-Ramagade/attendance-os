import { parse } from 'csv-parse/sync';

export function parseCsvBuffer(buffer) {
  return parse(buffer.toString('utf-8'), { skip_empty_lines: true });
}