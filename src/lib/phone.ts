// Turns what a guest types ("(404) 555-0123", "404.555.0123") into E.164
// ("+14045550123"). US numbers only for now. Returns null if it isn't one.
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  if (digits.length !== 10 || !/^[2-9]/.test(digits)) return null;
  return `+1${digits}`;
}
