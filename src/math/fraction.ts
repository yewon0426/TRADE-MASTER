export interface Fraction {
  readonly n: number;
  readonly d: number;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0 ? 1 : x;
}

export function createFraction(numerator: number, denominator = 1): Fraction {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator)) {
    throw new Error('유효한 숫자가 아닙니다.');
  }
  if (denominator === 0) {
    throw new Error('분모는 0이 될 수 없습니다.');
  }
  if (!Number.isInteger(numerator) || !Number.isInteger(denominator)) {
    // Convert finite decimals accurately via string scaling
    const nFrac = parsePositiveNumberToken(String(numerator));
    const dFrac = parsePositiveNumberToken(String(denominator));
    if (!nFrac || !dFrac) {
      throw new Error('양수만 입력할 수 있습니다.');
    }
    return divFractions(nFrac, dFrac);
  }
  const sign = denominator < 0 ? -1 : 1;
  const nSigned = numerator * sign;
  const dPos = Math.abs(denominator);
  if (nSigned === 0) {
    return { n: 0, d: 1 };
  }
  const g = gcd(nSigned, dPos);
  return { n: nSigned / g, d: dPos / g };
}

function parsePositiveNumberToken(raw: string): Fraction | null {
  const s = raw.trim();
  if (!/^\d+(\.\d+)?$/.test(s)) return null;
  if (!s.includes('.')) {
    const val = Number.parseInt(s, 10);
    if (!Number.isFinite(val) || val <= 0) return null;
    return { n: val, d: 1 };
  }
  const [intPart, decPart] = s.split('.');
  const scale = 10 ** decPart.length;
  const combined = Number.parseInt(intPart + decPart, 10);
  if (!Number.isFinite(combined) || combined <= 0) return null;
  return createFraction(combined, scale);
}

/**
 * Parses a positive rational number from integer ("2"), decimal ("1.5"), or fraction ("3/4").
 * Returns null if invalid, zero, or negative.
 */
export function parsePositiveFraction(input: string): Fraction | null {
  const trimmed = input.trim().replace(/\s+/g, '');
  if (!trimmed) return null;

  if (trimmed.includes('/')) {
    const parts = trimmed.split('/');
    if (parts.length !== 2) return null;
    const [numStr, denStr] = parts;
    if (!numStr || !denStr) return null;
    const numFrac = parsePositiveNumberToken(numStr);
    const denFrac = parsePositiveNumberToken(denStr);
    if (!numFrac || !denFrac) return null;
    const result = divFractions(numFrac, denFrac);
    return result.n > 0 ? result : null;
  }

  return parsePositiveNumberToken(trimmed);
}

export function addFractions(a: Fraction, b: Fraction): Fraction {
  return createFraction(a.n * b.d + b.n * a.d, a.d * b.d);
}

export function subFractions(a: Fraction, b: Fraction): Fraction {
  return createFraction(a.n * b.d - b.n * a.d, a.d * b.d);
}

export function mulFractions(a: Fraction, b: Fraction): Fraction {
  return createFraction(a.n * b.n, a.d * b.d);
}

export function divFractions(a: Fraction, b: Fraction): Fraction {
  if (b.n === 0) {
    throw new Error('0으로 나눌 수 없습니다.');
  }
  return createFraction(a.n * b.d, a.d * b.n);
}

export function reciprocalFraction(a: Fraction): Fraction {
  if (a.n === 0) {
    throw new Error('0의 역수는 존재하지 않습니다.');
  }
  return createFraction(a.d, a.n);
}

export function compareFractions(a: Fraction, b: Fraction): -1 | 0 | 1 {
  const lhs = a.n * b.d;
  const rhs = b.n * a.d;
  if (lhs < rhs) return -1;
  if (lhs > rhs) return 1;
  return 0;
}

export function equalsFraction(a: Fraction, b: Fraction): boolean {
  return a.n * b.d === b.n * a.d;
}

export function toNumber(f: Fraction): number {
  return f.n / f.d;
}

export function isIntegerFraction(f: Fraction): boolean {
  return f.d === 1;
}

export function formatFractionText(f: Fraction): string {
  if (f.d === 1) return `${f.n}`;
  return `${f.n}/${f.d}`;
}

export function simplifyRatio(a: Fraction, b: Fraction): [Fraction, Fraction] {
  // Express a:b as simplified integer ratio if both are rational
  const rawNum = a.n * b.d;
  const rawDen = a.d * b.n;
  const g = gcd(rawNum, rawDen);
  return [createFraction(rawNum / g, 1), createFraction(rawDen / g, 1)];
}
