export function formatDivisionLabel(division) {
    if (!division) return '';
    return division.year ? `${division.year} - ${division.name}` : division.name;
  }