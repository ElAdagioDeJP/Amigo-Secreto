const MONTHS = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const MEXICO_PARTS = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Mexico_City",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatMoney(cents: number, currency: string) {
  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  const whole = Math.floor(absolute / 100);
  const fraction = absolute % 100;
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const amount =
    fraction === 0 ? grouped : `${grouped}.${String(fraction).padStart(2, "0")}`;

  return `${sign}${amount} ${currency}`;
}

export function formatDateTime(date: Date) {
  const parts = MEXICO_PARTS.formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  const day = Number(get("day"));
  const month = MONTHS[Number(get("month")) - 1] ?? "";
  const year = get("year");
  const hour24 = Number(get("hour"));
  const minute = get("minute").padStart(2, "0");
  const suffix = hour24 < 12 ? "a.m." : "p.m.";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;

  return `${day} de ${month} de ${year}, ${hour12}:${minute} ${suffix}`;
}
