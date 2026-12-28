/**
 * A number whose digits roll into place like a counter, and roll on to the
 * next value when it changes. The strips of digits are drawn by CSS, so
 * readers, search engines and copy and paste only ever meet the real number.
 */
export function RollingNumber({ value }: { value: number }) {
  const digits = [...String(value)];
  return (
    <span className="rolling">
      <span className="sr-only">{value}</span>
      <span aria-hidden className="rolling-digits">
        {digits.map((digit, i) => (
          // Keyed from the right, so the ones stay the ones when a digit is added.
          <span key={digits.length - i} className="rolling-digit" style={{ "--digit": digit, "--place": i } as React.CSSProperties} />
        ))}
      </span>
    </span>
  );
}
