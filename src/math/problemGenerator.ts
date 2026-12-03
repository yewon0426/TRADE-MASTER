import {
  Fraction,
  compareFractions,
  createFraction,
  equalsFraction,
  formatFractionText,
} from './fraction';
import { GoodType, MisconceptionFeedback, convertRatioToUnit, diagnoseMisconception, evaluateTradeTerms } from './tradeLogic';

export type ProblemType = 'A' | 'B' | 'C' | 'D';
export type Difficulty = 'basic' | 'standard' | 'advanced';

export interface PracticeProblem {
  id: string;
  type: ProblemType;
  typeLabel: string;
  difficulty: Difficulty;
  prompt: string;
  /** Input format */
  kind: 'fraction' | 'ox' | 'mcq' | 'dual-convert';
  ratioX: Fraction;
  ratioY: Fraction;
  base: GoodType;
  oppCostX_A?: Fraction;
  oppCostX_B?: Fraction;
  /** For kind === 'fraction' */
  correctFraction?: Fraction;
  /** For kind === 'dual-convert' (Type D) */
  correctXUnit?: Fraction;
  correctYUnit?: Fraction;
  correctDualMutualGain?: boolean;
  /** For kind === 'ox' */
  correctBool?: boolean;
  /** For kind === 'mcq' */
  options?: { label: string; ratioX: Fraction; ratioY: Fraction; isMutualGain: boolean; isBoundary: boolean }[];
  correctOptionIndex?: number;
  hint: string;
  steps: string[];
  /** Custom misconception checker */
  checkMisconception?: (payload: {
    fraction?: Fraction | null;
    boolChoice?: boolean | null;
    optionIndex?: number | null;
  }) => MisconceptionFeedback | null;
}

const NON_1_1_RATIOS: [number, number][] = [
  [2, 3],
  [3, 2],
  [3, 4],
  [4, 3],
  [4, 5],
  [5, 4],
  [5, 2],
  [2, 5],
  [1, 2],
  [2, 1],
  [3, 5],
  [5, 3],
];

interface OppCostPair {
  a: [number, number];
  b: [number, number];
}

const OPP_COST_POOLS: Record<Difficulty, OppCostPair[]> = {
  basic: [
    { a: [1, 2], b: [2, 1] },
    { a: [1, 3], b: [2, 1] },
    { a: [1, 2], b: [3, 1] },
    { a: [1, 4], b: [2, 1] },
    { a: [2, 1], b: [1, 2] },
  ],
  standard: [
    { a: [2, 3], b: [3, 2] },
    { a: [1, 2], b: [5, 2] },
    { a: [3, 4], b: [2, 1] },
    { a: [3, 2], b: [2, 3] },
    { a: [2, 5], b: [3, 2] },
  ],
  advanced: [
    { a: [3, 5], b: [4, 3] },
    { a: [4, 5], b: [5, 4] },
    { a: [2, 3], b: [5, 4] },
    { a: [5, 6], b: [3, 2] },
    { a: [3, 4], b: [5, 3] },
  ],
};

function pickItem<T>(arr: T[], seedIndex: number): T {
  return arr[((seedIndex % arr.length) + arr.length) % arr.length];
}

export function generateProblem(params: {
  type: ProblemType;
  difficulty: Difficulty;
  sequenceIndex: number;
  allowOneToOne?: boolean;
}): PracticeProblem {
  const { type, difficulty, sequenceIndex, allowOneToOne = true } = params;
  // Strictly limit 1:1 ratio to <= 10% (only when sequenceIndex % 12 === 11 and type === 'A' basic)
  const useOneToOne = allowOneToOne && type === 'A' && difficulty === 'basic' && sequenceIndex % 12 === 11;

  if (type === 'A') {
    const [rx, ry] = useOneToOne
      ? [1, 1]
      : pickItem(
          difficulty === 'basic'
            ? [
                [1, 2],
                [2, 1],
                [2, 3],
                [3, 2],
                [3, 4],
                [4, 3],
              ]
            : difficulty === 'standard'
            ? [
                [2, 3],
                [3, 4],
                [4, 3],
                [4, 5],
                [5, 4],
                [2, 5],
                [5, 2],
              ]
            : NON_1_1_RATIOS,
          sequenceIndex
        );
    const ratioX = createFraction(rx, 1);
    const ratioY = createFraction(ry, 1);
    const base: GoodType = sequenceIndex % 2 === 0 ? 'X' : 'Y';
    const baseName = base === 'X' ? 'X재' : 'Y재';
    const otherName = base === 'X' ? 'Y재' : 'X재';
    const divisor = base === 'X' ? rx : ry;
    const expected = convertRatioToUnit(ratioX, ratioY, base);

    return {
      id: `A-${difficulty}-${sequenceIndex}`,
      type: 'A',
      typeLabel: '유형 A · 교환 비율 변환',
      difficulty,
      kind: 'fraction',
      ratioX,
      ratioY,
      base,
      correctFraction: expected,
      prompt: `X재와 Y재의 교환 비율이 ${rx}:${ry}일 때, ${baseName} 1개와 교환되는 ${otherName}의 양은 얼마인가? (기약분수 또는 정수로 입력)`,
      hint: `${baseName}를 1개로 만들어야 하므로 비율의 양쪽을 ${baseName}의 숫자인 ${divisor}로 나누어 보세요.`,
      steps: [
        `주어진 교환 비율은 X재 : Y재 = ${rx} : ${ry}입니다.`,
        `${baseName} 1개 기준을 구하기 위해 양쪽을 ${divisor}로 나눕니다: (${rx}÷${divisor}) : (${ry}÷${divisor})`,
        `따라서 ${baseName} 1개당 ${otherName} ${formatFractionText(expected)}개가 교환됩니다.`,
      ],
      checkMisconception: ({ fraction }) =>
        diagnoseMisconception({
          studentAnswer: fraction ?? null,
          expectedAnswer: expected,
          ratioX,
          ratioY,
          base,
        }),
    };
  }

  if (type === 'B') {
    const pair = pickItem(OPP_COST_POOLS[difficulty], sequenceIndex);
    const oppA = createFraction(pair.a[0], pair.a[1]);
    const oppB = createFraction(pair.b[0], pair.b[1]);

    // Pick a ratio: alternate between inside (mutual gain), boundary, and outside
    const mode = sequenceIndex % 3;
    let chosenRatio: [number, number] | null = null;
    for (let i = 0; i < NON_1_1_RATIOS.length; i++) {
      const candidate = NON_1_1_RATIOS[(sequenceIndex + i) % NON_1_1_RATIOS.length];
      const ev = evaluateTradeTerms(
        oppA,
        oppB,
        createFraction(candidate[0], 1),
        createFraction(candidate[1], 1),
        'X'
      );
      if (mode === 0 && ev.isMutualGain) {
        chosenRatio = candidate;
        break;
      }
      if (mode === 1 && (ev.outcome === 'BOUNDARY_A' || ev.outcome === 'BOUNDARY_B')) {
        chosenRatio = candidate;
        break;
      }
      if (mode === 2 && (ev.outcome === 'OUTSIDE_LOW' || ev.outcome === 'OUTSIDE_HIGH')) {
        chosenRatio = candidate;
        break;
      }
    }
    if (!chosenRatio) {
      // Construct exact boundary or inside ratio deterministically
      if (mode === 1) {
        chosenRatio = [oppA.d, oppA.n]; // Since X:Y = d:n -> 1 X = n/d Y = oppA!
      } else {
        chosenRatio = [2, 3];
      }
    }

    const ratioX = createFraction(chosenRatio[0], 1);
    const ratioY = createFraction(chosenRatio[1], 1);
    const ev = evaluateTradeTerms(oppA, oppB, ratioX, ratioY, 'X');
    const minStr = formatFractionText(ev.minOppCost);
    const maxStr = formatFractionText(ev.maxOppCost);
    const termsStr = formatFractionText(ev.termsPerUnit);
    const isBoundary = ev.outcome === 'BOUNDARY_A' || ev.outcome === 'BOUNDARY_B';

    return {
      id: `B-${difficulty}-${sequenceIndex}`,
      type: 'B',
      typeLabel: '유형 B · 교역 조건 판단',
      difficulty,
      kind: 'ox',
      ratioX,
      ratioY,
      base: 'X',
      oppCostX_A: oppA,
      oppCostX_B: oppB,
      correctBool: ev.isMutualGain,
      prompt: `양국의 X재 1개 생산 기회비용이 각각 Y재 ${formatFractionText(oppA)}개, Y재 ${formatFractionText(oppB)}개일 때, 교환 비율이 X:Y = ${chosenRatio[0]}:${chosenRatio[1]}라면 양국 모두 교역 이익을 얻을 수 있는가?`,
      hint: `교환 비율 X:Y = ${chosenRatio[0]}:${chosenRatio[1]}을 X재 1개 기준으로 먼저 변환한 뒤, 두 기회비용(${minStr}과 ${maxStr}) 사이에 있는지 확인하세요.`,
      steps: [
        `X:Y = ${chosenRatio[0]}:${chosenRatio[1]}을 X재 1개 기준으로 변환하면 Y재 ${termsStr}개입니다.`,
        `양국의 X재 1개 기회비용 범위는 ${minStr} ~ ${maxStr}입니다.`,
        ev.isMutualGain
          ? `${minStr} < ${termsStr} < ${maxStr} 이므로 양국 모두 교역 이익을 얻습니다. (정답: 그렇다)`
          : isBoundary
          ? `교환 조건 ${termsStr}가 기회비용 경계값과 같아 한 국가의 교역 이익이 0입니다. (정답: 아니다)`
          : `${termsStr}가 양국의 기회비용 범위(${minStr} ~ ${maxStr}) 밖에 있으므로 교역 조건을 충족하지 못합니다. (정답: 아니다)`,
      ],
      checkMisconception: ({ boolChoice }) => {
        if (boolChoice === true && isBoundary) {
          return diagnoseMisconception({
            studentAnswer: null,
            expectedAnswer: ev.termsPerUnit,
            ratioX,
            ratioY,
            base: 'X',
            isBoundaryCase: true,
            studentClaimedMutualGain: true,
          });
        }
        // Check if student would have arrived at wrong answer by using inverted ratio (X/Y instead of Y/X)
        if (boolChoice !== null && boolChoice !== undefined && boolChoice !== ev.isMutualGain) {
          const invertedEv = evaluateTradeTerms(oppA, oppB, ratioY, ratioX, 'X');
          if (invertedEv.isMutualGain === boolChoice) {
            return {
              id: 3,
              title: '기준 재화/역수 혼동 (오개념 3)',
              message:
                '기회비용과 교환 조건의 기준 재화를 통일해야 합니다. X재 1개 기준은 Y재 숫자 ÷ X재 숫자입니다.',
            };
          }
          // Check raw numbers a or b
          const cmpMinRaw = compareFractions(ratioX, ev.minOppCost);
          const cmpMaxRaw = compareFractions(ratioX, ev.maxOppCost);
          const rawXInside = cmpMinRaw > 0 && cmpMaxRaw < 0;
          if (rawXInside === boolChoice) {
            return {
              id: 2,
              title: '단위 변환 누락 (오개념 2)',
              message: '기회비용은 재화 1개 기준입니다. 교환 비율도 반드시 재화 1개 기준으로 바꾸어야 합니다.',
            };
          }
        }
        return null;
      },
    };
  }

  if (type === 'C') {
    const pair = pickItem(OPP_COST_POOLS[difficulty], sequenceIndex);
    const oppA = createFraction(pair.a[0], pair.a[1]);
    const oppB = createFraction(pair.b[0], pair.b[1]);

    // Find 1 strictly mutual-gain option, 2 boundary options, and 2 outside options (all distinct ratios!)
    const candidateRatios: [number, number][] = [
      ...NON_1_1_RATIOS,
      [oppA.d, oppA.n],
      [oppB.d, oppB.n],
      [1, 3],
      [3, 1],
      [1, 4],
      [4, 1],
      [6, 5],
      [5, 6],
    ];

    const seenKeys = new Set<string>();
    const mutualOpts: { ratioX: Fraction; ratioY: Fraction; label: string; isMutualGain: boolean; isBoundary: boolean }[] = [];
    const boundaryOpts: { ratioX: Fraction; ratioY: Fraction; label: string; isMutualGain: boolean; isBoundary: boolean }[] = [];
    const outsideOpts: { ratioX: Fraction; ratioY: Fraction; label: string; isMutualGain: boolean; isBoundary: boolean }[] = [];

    for (const [rx, ry] of candidateRatios) {
      const fX = createFraction(rx, 1);
      const fY = createFraction(ry, 1);
      const unit = convertRatioToUnit(fX, fY, 'X');
      const unitKey = `${unit.n}/${unit.d}`;
      if (seenKeys.has(unitKey)) continue;
      seenKeys.add(unitKey);

      const ev = evaluateTradeTerms(oppA, oppB, fX, fY, 'X');
      const item = {
        ratioX: fX,
        ratioY: fY,
        label: `${rx}:${ry}`,
        isMutualGain: ev.isMutualGain,
        isBoundary: ev.outcome === 'BOUNDARY_A' || ev.outcome === 'BOUNDARY_B',
      };
      if (ev.isMutualGain) mutualOpts.push(item);
      else if (item.isBoundary) boundaryOpts.push(item);
      else outsideOpts.push(item);
    }

    const correctOpt = mutualOpts[sequenceIndex % mutualOpts.length];
    const distractors = [
      ...boundaryOpts.slice(0, 2),
      ...outsideOpts.slice(0, 4 - Math.min(2, boundaryOpts.length)),
    ].slice(0, 4);

    // Build 5 options and place correct option deterministically by sequenceIndex % 5
    const correctIndex = sequenceIndex % 5;
    const options: typeof mutualOpts = [];
    let dIdx = 0;
    for (let i = 0; i < 5; i++) {
      if (i === correctIndex) {
        options.push(correctOpt);
      } else {
        options.push(distractors[dIdx++]);
      }
    }

    const evCorrect = evaluateTradeTerms(oppA, oppB, correctOpt.ratioX, correctOpt.ratioY, 'X');
    const minStr = formatFractionText(evCorrect.minOppCost);
    const maxStr = formatFractionText(evCorrect.maxOppCost);

    return {
      id: `C-${difficulty}-${sequenceIndex}`,
      type: 'C',
      typeLabel: '유형 C · 적절한 교환 비율 선택',
      difficulty,
      kind: 'mcq',
      ratioX: correctOpt.ratioX,
      ratioY: correctOpt.ratioY,
      base: 'X',
      oppCostX_A: oppA,
      oppCostX_B: oppB,
      options,
      correctOptionIndex: correctIndex,
      prompt: `양국의 X재 1개 생산 기회비용이 각각 Y재 ${formatFractionText(oppA)}개, Y재 ${formatFractionText(oppB)}개일 때, 양국 모두 교역 이익을 얻을 수 있는 교환 비율(X재 : Y재)은?`,
      hint: `모든 선택지를 X재 1개 기준(Y재 수량 ÷ X재 수량)으로 바꾸어 ${minStr}보다 크고 ${maxStr}보다 작은 값을 찾으세요. 경계값(${minStr}, ${maxStr})은 제외됩니다.`,
      steps: [
        `양국의 X재 1개 생산 기회비용 범위는 ${minStr} < (X재 1개당 Y재 교환량) < ${maxStr}입니다.`,
        ...options.map((opt, idx) => {
          const u = formatFractionText(convertRatioToUnit(opt.ratioX, opt.ratioY, 'X'));
          const status = opt.isMutualGain ? '범위 내부 (정답)' : opt.isBoundary ? '경계값 (한 국가 이익 0)' : '범위 외부';
          return `${['①', '②', '③', '④', '⑤'][idx]} ${opt.label} → X재 1개당 Y재 ${u}개 [${status}]`;
        }),
      ],
      checkMisconception: ({ optionIndex }) => {
        if (optionIndex === null || optionIndex === undefined) return null;
        const picked = options[optionIndex];
        if (!picked) return null;
        if (picked.isBoundary) {
          return {
            id: 4,
            title: '경계값 선택 (오개념 4)',
            message:
              '경계값에서는 한 국가의 교역 이익이 0입니다. 양국 모두 이익을 얻으려면 교환 조건이 두 기회비용 사이에 있어야 합니다.',
          };
        }
        // Check if inverted ratio of picked option WOULD have been inside
        const invEv = evaluateTradeTerms(oppA, oppB, picked.ratioY, picked.ratioX, 'X');
        if (invEv.isMutualGain) {
          return {
            id: 1,
            title: '분자·분모 뒤집힘 (오개념 1)',
            message: `X재를 1개로 만들어야 하므로 X재의 숫자인 ${formatFractionText(picked.ratioX)}로 양쪽을 나누어야 합니다. (${picked.label}은 X재 1개당 Y재 ${formatFractionText(convertRatioToUnit(picked.ratioX, picked.ratioY, 'X'))}개입니다.)`,
          };
        }
        return null;
      },
    };
  }

  // Type D: 기준 재화 바꾸기 (X재 기준 & Y재 기준 변환 후 교역 이익 동일성 확인)
  const pair = pickItem(OPP_COST_POOLS[difficulty], sequenceIndex);
  const oppA = createFraction(pair.a[0], pair.a[1]);
  const oppB = createFraction(pair.b[0], pair.b[1]);
  const [rx, ry] = pickItem(NON_1_1_RATIOS, sequenceIndex + 3);
  const ratioX = createFraction(rx, 1);
  const ratioY = createFraction(ry, 1);

  const evX = evaluateTradeTerms(oppA, oppB, ratioX, ratioY, 'X');
  const evY = evaluateTradeTerms(oppA, oppB, ratioX, ratioY, 'Y');
  const unitX = convertRatioToUnit(ratioX, ratioY, 'X');
  const unitY = convertRatioToUnit(ratioX, ratioY, 'Y');

  return {
    id: `D-${difficulty}-${sequenceIndex}`,
    type: 'D',
    typeLabel: '유형 D · 기준 재화 바꾸기',
    difficulty,
    kind: 'dual-convert',
    ratioX,
    ratioY,
    base: 'X',
    oppCostX_A: oppA,
    oppCostX_B: oppB,
    correctXUnit: unitX,
    correctYUnit: unitY,
    correctDualMutualGain: evX.isMutualGain,
    prompt: `양국의 X재 1개 생산 기회비용이 각각 Y재 ${formatFractionText(oppA)}개, Y재 ${formatFractionText(oppB)}개이고, 교환 비율이 X:Y = ${rx}:${ry}입니다. X재 기준과 Y재 기준으로 각각 변환하고, 양국 모두 교역 이익이 발생하는지 판단하세요.`,
    hint: `X재 1개당 Y재는 ${ry}÷${rx}, Y재 1개당 X재는 ${rx}÷${ry}입니다. Y재 1개 생산 기회비용은 X재 기회비용의 역수입니다.`,
    steps: [
      `X재 1개 기준 교환 조건: Y재 ${formatFractionText(unitX)}개 (기회비용 범위: ${formatFractionText(evX.minOppCost)} ~ ${formatFractionText(evX.maxOppCost)}) → ${evX.headline}`,
      `Y재 1개 기준 교환 조건: X재 ${formatFractionText(unitY)}개 (기회비용 범위: ${formatFractionText(evY.minOppCost)} ~ ${formatFractionText(evY.maxOppCost)}) → ${evY.headline}`,
      `어떤 재화를 기준으로 통일해도 교역 조건 판단 결과는 항상 동일합니다! (양국 모두 이익: ${evX.isMutualGain ? '그렇다' : '아니다'})`,
    ],
    checkMisconception: ({ fraction, boolChoice }) => {
      if (fraction && !equalsFraction(fraction, unitX) && equalsFraction(fraction, unitY)) {
        return {
          id: 1,
          title: 'X재 기준 변환 오류 (오개념 1)',
          message: `X재를 1개로 만들어야 하므로 X재의 숫자인 ${rx}로 양쪽을 나누어야 합니다.`,
        };
      }
      if (boolChoice === true && (evX.outcome === 'BOUNDARY_A' || evX.outcome === 'BOUNDARY_B')) {
        return {
          id: 4,
          title: '경계값 오개념 (오개념 4)',
          message:
            '경계값에서는 한 국가의 교역 이익이 0입니다. 양국 모두 이익을 얻으려면 교환 조건이 두 기회비용 사이에 있어야 합니다.',
        };
      }
      return null;
    },
  };
}
