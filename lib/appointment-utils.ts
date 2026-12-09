const CLINIC_TIME_ZONE = "Africa/Douala";

export function getClinicDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: CLINIC_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const dateString = `${values.year}-${values.month}-${values.day}`;
  const timeString = `${values.hour}:${values.minute}`;

  return {
    date: dateString,
    time: timeString,
    wallClock: new Date(`${dateString}T${timeString}:00.000Z`),
  };
}

export function isValidClinicDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function clinicDateTime(date: string, time: string) {
  if (!isValidClinicDate(date) || !/^\d{2}:\d{2}$/.test(time)) return null;

  const value = new Date(`${date}T${time}:00.000Z`);
  return Number.isNaN(value.getTime()) ? null : value;
}

export function formatClinicDateTime(value: string | Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: "UTC",
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(value));
}

export function formatClinicTimestamp(value: string | Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    timeZone: CLINIC_TIME_ZONE,
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(value));
}
