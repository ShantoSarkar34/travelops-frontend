import { format, parseISO } from "date-fns";

const numberFormatter = new Intl.NumberFormat("en-US");
const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

/** "2026-12-07" becomes "07 Dec 2026" */
export function formatDate(iso: string): string {
  return format(parseISO(iso), "dd MMM yyyy");
}
