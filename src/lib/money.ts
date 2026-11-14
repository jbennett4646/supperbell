// "11", "11.5", "$11.50" -> 1150. Returns null if it isn't a price.
export function parsePrice(input: string): number | null {
  const cleaned = input.trim().replace(/^\$/, "");
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}

// 1150 -> "11.50", for filling in a price field.
export function centsToInput(cents: number) {
  return (cents / 100).toFixed(2);
}
