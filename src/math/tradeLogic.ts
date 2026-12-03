import {
  Fraction,
  compareFractions,
  createFraction,
  divFractions,
  equalsFraction,
  formatFractionText,
  reciprocalFraction,
} from './fraction';

export type GoodType = 'X' | 'Y';

export type TradeOutcomeCode =
  | 'MUTUAL_GAIN'
  | 'BOUNDARY_A'
  | 'BOUNDARY_B'
  | 'OUTSIDE_LOW'
  | 'OUTSIDE_HIGH'
  | 'SAME_OPP_COST';

export interface TradeEvaluation {
  base: GoodType;
  /** Opportunity cost of 1 unit of `base` good in Country A (measured in the other good) */
  oppCostA: Fraction;
  /** Opportunity cost of 1 unit of `base` good in Country B (measured in the other good) */
  oppCostB: Fraction;
  /** Exchange terms per 1 unit of `base` good (measured in the other good) */
  termsPerUnit: Fraction;
  /** Lower bound of mutual gain interval */
  minOppCost: Fraction;
  /** Upper bound of mutual gain interval */
  maxOppCost: Fraction;
  outcome: TradeOutcomeCode;
  /** Short badge/headline verdict */
  headline: string;
  /** Category label matching Mode 02 Step 4 */
  categoryLabel: string;
  /** 1-2 sentence explanation of why this condition is favorable/unfavorable */
  explanation: string;
  /** Comparative advantage holder in the `base` good (null if equal opportunity cost) */
  comparativeAdvantageBase: 'A' | 'B' | null;
  /** True only when both countries strictly gain */
  isMutualGain: boolean;
}

/**
 * Converts X:Y = a:b into the unit price of 1 `base` good.
 * - base === 'X' -> 1 X = (b/a) Y
 * - base === 'Y' -> 1 Y = (a/b) X
 */
export function convertRatioToUnit(ratioX: Fraction, ratioY: Fraction, base: GoodType): Fraction {
  return base === 'X' ? divFractions(ratioY, ratioX) : divFractions(ratioX, ratioY);
}

/**
 * Returns the opportunity costs of producing 1 unit of `base` good for Country A and Country B,
 * given both countries' opportunity costs of producing 1 unit of X (in Y units).
 */
export function getOpportunityCostsForBase(
  oppCostX_A: Fraction,
  oppCostX_B: Fraction,
  base: GoodType
): { oppCostA: Fraction; oppCostB: Fraction } {
  if (base === 'X') {
    return { oppCostA: oppCostX_A, oppCostB: oppCostX_B };
  }
  return {
    oppCostA: reciprocalFraction(oppCostX_A),
    oppCostB: reciprocalFraction(oppCostX_B),
  };
}

/**
 * Evaluates trade conditions with exact rational arithmetic.
 * Guarantees identical mutual-gain / boundary / outside / equal verdict regardless of `base` ('X' vs 'Y').
 */
export function evaluateTradeTerms(
  oppCostX_A: Fraction,
  oppCostX_B: Fraction,
  ratioX: Fraction,
  ratioY: Fraction,
  base: GoodType
): TradeEvaluation {
  const { oppCostA, oppCostB } = getOpportunityCostsForBase(oppCostX_A, oppCostX_B, base);
  const termsPerUnit = convertRatioToUnit(ratioX, ratioY, base);
  const otherGood = base === 'X' ? 'Y재' : 'X재';
  const baseGood = base === 'X' ? 'X재' : 'Y재';

  const cmpAB = compareFractions(oppCostA, oppCostB);
  const minOppCost = cmpAB <= 0 ? oppCostA : oppCostB;
  const maxOppCost = cmpAB <= 0 ? oppCostB : oppCostA;

  if (cmpAB === 0) {
    return {
      base,
      oppCostA,
      oppCostB,
      termsPerUnit,
      minOppCost,
      maxOppCost,
      outcome: 'SAME_OPP_COST',
      categoryLabel: '양국 기회비용 동일',
      headline: '비교 우위의 차이에 따른 교역 이익 없음',
      explanation: `갑국과 을국 모두 ${baseGood} 1개 생산의 기회비용이 ${otherGood} ${formatFractionText(oppCostA)}개로 같아, 어떤 교환 비율에서도 교역 이익이 발생하지 않습니다.`,
      comparativeAdvantageBase: null,
      isMutualGain: false,
    };
  }

  const lowCountry = cmpAB < 0 ? '갑국' : '을국';
  const highCountry = cmpAB < 0 ? '을국' : '갑국';
  const comparativeAdvantageBase: 'A' | 'B' = cmpAB < 0 ? 'A' : 'B';

  const cmpMin = compareFractions(termsPerUnit, minOppCost);
  const cmpMax = compareFractions(termsPerUnit, maxOppCost);

  if (cmpMin > 0 && cmpMax < 0) {
    return {
      base,
      oppCostA,
      oppCostB,
      termsPerUnit,
      minOppCost,
      maxOppCost,
      outcome: 'MUTUAL_GAIN',
      categoryLabel: '범위 내부',
      headline: '양국 모두 교역 이익 발생',
      explanation: `${lowCountry}은 ${baseGood} 1개를 ${otherGood} ${formatFractionText(minOppCost)}개보다 비싸게 팔 수 있고, ${highCountry}은 직접 생산 비용(${formatFractionText(maxOppCost)}개)보다 싸게 살 수 있어 양국 모두 이익을 얻습니다.`,
      comparativeAdvantageBase,
      isMutualGain: true,
    };
  }

  if (cmpMin === 0) {
    const zeroCountry = lowCountry;
    const gainCountry = highCountry;
    return {
      base,
      oppCostA,
      oppCostB,
      termsPerUnit,
      minOppCost,
      maxOppCost,
      outcome: cmpAB < 0 ? 'BOUNDARY_A' : 'BOUNDARY_B',
      categoryLabel: '범위 경계',
      headline: `${zeroCountry}의 교역 이익이 0`,
      explanation: `교환 조건(${otherGood} ${formatFractionText(termsPerUnit)}개)이 ${zeroCountry}의 국내 기회비용과 정확히 같아 ${zeroCountry}은 교역 이익이 0이며, ${gainCountry}만 이익을 얻습니다.`,
      comparativeAdvantageBase,
      isMutualGain: false,
    };
  }

  if (cmpMax === 0) {
    const zeroCountry = highCountry;
    const gainCountry = lowCountry;
    return {
      base,
      oppCostA,
      oppCostB,
      termsPerUnit,
      minOppCost,
      maxOppCost,
      outcome: cmpAB < 0 ? 'BOUNDARY_B' : 'BOUNDARY_A',
      categoryLabel: '범위 경계',
      headline: `${zeroCountry}의 교역 이익이 0`,
      explanation: `교환 조건(${otherGood} ${formatFractionText(termsPerUnit)}개)이 ${zeroCountry}의 국내 기회비용과 정확히 같아 ${zeroCountry}은 교역 이익이 0이며, ${gainCountry}만 이익을 얻습니다.`,
      comparativeAdvantageBase,
      isMutualGain: false,
    };
  }

  if (cmpMin < 0) {
    return {
      base,
      oppCostA,
      oppCostB,
      termsPerUnit,
      minOppCost,
      maxOppCost,
      outcome: 'OUTSIDE_LOW',
      categoryLabel: '범위 외부',
      headline: '양국 모두 교역 이익을 얻는 조건 불충족',
      explanation: `${baseGood} 1개당 교환 비율(${otherGood} ${formatFractionText(termsPerUnit)}개)이 ${lowCountry}의 생산 비용(${formatFractionText(minOppCost)}개)보다 낮아 ${lowCountry}이 손해를 보게 되므로 교역이 성립하지 않습니다.`,
      comparativeAdvantageBase,
      isMutualGain: false,
    };
  }

  return {
    base,
    oppCostA,
    oppCostB,
    termsPerUnit,
    minOppCost,
    maxOppCost,
    outcome: 'OUTSIDE_HIGH',
    categoryLabel: '범위 외부',
    headline: '양국 모두 교역 이익을 얻는 조건 불충족',
    explanation: `${baseGood} 1개당 교환 비율(${otherGood} ${formatFractionText(termsPerUnit)}개)이 ${highCountry}의 생산 비용(${formatFractionText(maxOppCost)}개)보다 높아 ${highCountry}이 직접 생산하는 편이 유리하므로 교역이 성립하지 않습니다.`,
    comparativeAdvantageBase,
    isMutualGain: false,
  };
}

export type MisconceptionId = 1 | 2 | 3 | 4;

export interface MisconceptionFeedback {
  id: MisconceptionId;
  title: string;
  message: string;
}

/**
 * Diagnoses student errors into one of the 4 pedagogical misconceptions specified in the brief.
 */
export function diagnoseMisconception(params: {
  studentAnswer: Fraction | null;
  expectedAnswer: Fraction;
  ratioX: Fraction;
  ratioY: Fraction;
  base: GoodType;
  isBoundaryCase?: boolean;
  studentClaimedMutualGain?: boolean;
}): MisconceptionFeedback | null {
  const { studentAnswer, expectedAnswer, ratioX, ratioY, base, isBoundaryCase, studentClaimedMutualGain } = params;

  // Misconception 4: Treating boundary value as mutual gain
  if (isBoundaryCase && studentClaimedMutualGain) {
    return {
      id: 4,
      title: '경계값 오개념',
      message:
        '경계값에서는 한 국가의 교역 이익이 0입니다. 양국 모두 이익을 얻으려면 교환 조건이 두 기회비용 사이에 있어야 합니다.',
    };
  }

  if (!studentAnswer) return null;

  // Misconception 1: Inverted fraction (e.g. computing a/b instead of b/a when converting to X=1)
  const inverted = convertRatioToUnit(ratioX, ratioY, base === 'X' ? 'Y' : 'X');
  if (equalsFraction(studentAnswer, inverted) && !equalsFraction(expectedAnswer, inverted)) {
    const divisorText = formatFractionText(base === 'X' ? ratioX : ratioY);
    const targetName = base === 'X' ? 'X재' : 'Y재';
    return {
      id: 1,
      title: '분자·분모 뒤집힘 (오개념 1)',
      message: `${targetName}를 1개로 만들어야 하므로 ${targetName}의 숫자인 ${divisorText}로 양쪽을 나누어야 합니다.`,
    };
  }

  // Misconception 2: Using raw ratio number a or b instead of dividing to unit 1
  if (
    (equalsFraction(studentAnswer, ratioX) || equalsFraction(studentAnswer, ratioY)) &&
    !equalsFraction(studentAnswer, expectedAnswer)
  ) {
    return {
      id: 2,
      title: '단위 변환 누락 (오개념 2)',
      message: '기회비용은 재화 1개 기준입니다. 교환 비율도 반드시 재화 1개 기준으로 바꾸어야 합니다.',
    };
  }

  // Misconception 3: Comparing X opportunity cost with Y-based terms (or vice versa)
  // Covered when student picks/enters inverted terms during trade condition comparison
  const oppBaseMismatch = createFraction(ratioX.n, ratioY.n);
  if (equalsFraction(studentAnswer, oppBaseMismatch) && base === 'X' && !equalsFraction(expectedAnswer, oppBaseMismatch)) {
    return {
      id: 3,
      title: '기준 재화 불일치 (오개념 3)',
      message: '기회비용과 교환 조건의 기준 재화를 통일해야 합니다.',
    };
  }

  return null;
}

export interface PresetRatioItem {
  ratioX: number;
  ratioY: number;
  label: string;
}

export const MODE_01_RATIOS: PresetRatioItem[] = [
  { ratioX: 1, ratioY: 1, label: '1:1' },
  { ratioX: 1, ratioY: 2, label: '1:2' },
  { ratioX: 2, ratioY: 1, label: '2:1' },
  { ratioX: 2, ratioY: 3, label: '2:3' },
  { ratioX: 3, ratioY: 2, label: '3:2' },
  { ratioX: 3, ratioY: 4, label: '3:4' },
  { ratioX: 4, ratioY: 3, label: '4:3' },
  { ratioX: 4, ratioY: 5, label: '4:5' },
  { ratioX: 5, ratioY: 4, label: '5:4' },
  { ratioX: 5, ratioY: 2, label: '5:2' },
  { ratioX: 2, ratioY: 5, label: '2:5' },
];

export interface ComparisonButtonCase {
  ratioX: number;
  ratioY: number;
  label: string;
  expectedSummary: string;
}

export const MODE_03_COMPARISON_CASES: ComparisonButtonCase[] = [
  { ratioX: 2, ratioY: 3, label: '2:3', expectedSummary: '양국 모두 이익' },
  { ratioX: 3, ratioY: 2, label: '3:2', expectedSummary: '양국 모두 이익' },
  { ratioX: 3, ratioY: 4, label: '3:4', expectedSummary: '양국 모두 이익' },
  { ratioX: 4, ratioY: 3, label: '4:3', expectedSummary: '양국 모두 이익' },
  { ratioX: 2, ratioY: 1, label: '2:1', expectedSummary: '갑국의 교역 이익 0' },
  { ratioX: 1, ratioY: 2, label: '1:2', expectedSummary: '을국의 교역 이익 0' },
  { ratioX: 3, ratioY: 1, label: '3:1', expectedSummary: '양국 모두 이익을 얻는 조건 불충족' },
  { ratioX: 1, ratioY: 3, label: '1:3', expectedSummary: '양국 모두 이익을 얻는 조건 불충족' },
];
