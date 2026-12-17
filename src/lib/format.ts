const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const dateFromIso = (isoDate: string): Date => {
  const match = DATE_PATTERN.exec(isoDate);
  if (!match) throw new Error(`Date ISO invalide : ${isoDate}`);

  const [, year, month, day] = match;
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
};

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(isoDate: string): string {
  return dateFormatter.format(dateFromIso(isoDate));
}

export function daysUntil(isoDate: string, today: Date = new Date()): number {
  const todayUtc = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const dueDate = dateFromIso(isoDate);
  return Math.round((dueDate.getTime() - todayUtc) / 86_400_000);
}

export function formatDueIn(isoDate: string, today = new Date()): string {
  const days = daysUntil(isoDate, today);

  if (days === 0) return "aujourd'hui";
  if (days === 1) return "demain";
  if (days === -1) return "hier";
  if (days > 0) return `dans ${days} jours`;
  return `il y a ${Math.abs(days)} jours`;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
