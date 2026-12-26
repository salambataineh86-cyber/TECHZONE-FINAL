const jod = new Intl.NumberFormat('en-JO', {
  style: 'currency',
  currency: 'JOD',
  minimumFractionDigits: 3,
  maximumFractionDigits: 3
});

/** Format integer fils as Jordanian dinar. 1 JOD = 1000 fils. */
export function formatJod(fils) {
  const amount = Number(fils);
  if (!Number.isInteger(amount)) return '—';
  return jod.format(amount / 1000);
}
