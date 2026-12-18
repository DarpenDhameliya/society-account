const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatMoney(amount: number) {
  return rupees.format(amount);
}

/** "2026-12" → "December 2026" */
export function formatMonth(month: string) {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "2026-12-17" → "17 Dec 2026" */
export function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function flatLabel(flat: { wing?: string; flatNumber?: string }) {
  if (!flat.flatNumber) return "—";
  return flat.wing ? `${flat.wing}-${flat.flatNumber}` : flat.flatNumber;
}

/** Sorts flats the way people read them: 9, 10, 101, A-101, B-101. */
export function compareFlats(a: string, b: string) {
  return a.localeCompare(b, "en", { numeric: true });
}

/** 2026-12-18 as 18/12/2026, or 18/12 without the year. */
export function formatShortDate(date: string, withYear = true) {
  const [year, month, day] = date.split("-");
  return withYear ? `${day}/${month}/${year}` : `${day}/${month}`;
}
