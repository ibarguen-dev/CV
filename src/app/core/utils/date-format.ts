
const MONTHS = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

export function formatPeriod(start: string, end: string | null, isCurrent: boolean): string {
  const s = formatMonth(start);
  const e = isCurrent ? 'Actualidad' : end ? formatMonth(end) : '';
  return [s, e].filter(Boolean).join(' — ');
}


export function formatMonth(date: string | null | undefined): string {
  if (!date) return '';
  const [year, month] = date.split('-');
  const idx = parseInt(month ?? '1', 10) - 1;
  return `${MONTHS[idx] ?? ''} ${year ?? ''}`.trim();
}
