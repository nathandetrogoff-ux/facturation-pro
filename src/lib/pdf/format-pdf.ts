const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "long",
  year: "numeric",
});

const currencyFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});

export function formatPdfDate(date: Date) {
  return dateFormatter.format(date);
}

export function formatPdfCurrency(amount: number) {
  return currencyFormatter.format(amount);
}
