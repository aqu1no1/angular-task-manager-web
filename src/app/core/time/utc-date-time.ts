export function toUtcIso(date: Date): string {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

export function formatUtc(value: string): string {
  return toUtcIso(new Date(value));
}

export function localInputToUtc(value: string): string | null {
  const date = new Date(value);
  return value === '' || Number.isNaN(date.getTime()) ? null : toUtcIso(date);
}

function pad(number: number, length = 2): string {
  return String(number).padStart(length, '0');
}

export function utcToLocalInput(value: string | null): string {
  if (!value) return '';
  const date = new Date(value);
  const day = [pad(date.getFullYear(), 4), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
