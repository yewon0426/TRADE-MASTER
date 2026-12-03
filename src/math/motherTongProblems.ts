import { Fraction, createFraction } from './fraction';
import { GoodType } from './tradeLogic';

export interface MotherTongTableRow {
  country: string;
  xOppCost: string;
  yOppCost: string;
}

export interface MotherTongSimulatorConfig {
  oppCostX_A: Fraction;
  oppCostX_B: Fraction;
  ratioX: Fraction;
  ratioY: Fraction;
  baseGood: GoodType;
  description: string;
}

export interface MotherTongProblem {
  number: number; // 1..20
  page: 98 | 99 | 100 | 101 | 102;
  title: string;
  difficulty: '기초' | '기본' | '실전';
  /** Optional structured opportunity cost table */
  table?: {
    caption: string;
    xHeader: string;
    yHeader: string;
    rows: MotherTongTableRow[];
  };
  /** Optional bulleted conditions in 자료 */
  givenNotes?: string[];
  prompt: string;
  /** Optional ㄱ, ㄴ, ㄷ, ㄹ statements */
  subStatements?: { label: string; text: string }[];
  options: string[];
  correctIndex: number; // 0..4
  /** Per-option explanation for ①~⑤ */
  optionExplanations: string[];
  /** Step-by-step derivation */
  steps: string[];
  /** Sync target for Mode 03 Simulator & live NumberLine preview */
  simulatorConfig: MotherTongSimulatorConfig;
  /** Optional per-option ratio overrides so users can test each option directly in simulator */
  optionRatios?: ({ ratioX: Fraction; ratioY: Fraction; label: string } | null)[];
}

export const MOTHERTONG_PAGES: (98 | 99 | 100 | 101 | 102)[] = [98, 99, 100, 101, 102];

export const MOTHERTONG_PROBLEMS: MotherTongProblem[] = [
  // ===================== 98쪽 (1~4번): 교환 비율 해석과 기준 재화 변환 =====================
  {
    number: 1,
    page: 98,
    title: '교환 비율의 의미와 1개 기준 변환',
    difficulty: '기초',
    givenNotes: [
      '갑국과 을국은 X재와 Y재만을 생산하며, 교역 시 거래 비용은 없다.',
      '양국이 합의한 교환 비율은 X재 : Y재 = 2 : 3이다.',
    ],
    prompt: '교환 비율이 X재 : Y재 = 2 : 3일 때, 이에 대한 옳은 해석을 고른 것은?',
    options: [
      'X재 1개를 주면 Y재 2/3개를 받을 수 있다.',
      'X재 1개를 주면 Y재 3/2개를 받을 수 있다.',
      'Y재 1개를 주면 X재 3/2개를 받을 수 있다.',
      'X재 3개와 Y재 2개를 교환하는 조건과 같다.',
      'Y재 1개를 받기 위해 X재 3개를 주어야 한다.',
    ],
    correctIndex: 1,
    optionExplanations: [
      '오답: X재 1개 기준을 구하려면 X재의 숫자인 2로 양쪽을 나누어야 합니다. 2/3는 Y재 1개 기준(X재 2/3개)입니다.',
      '정답: (2÷2) : (3÷2) = 1 : 3/2이므로 X재 1개를 주면 Y재 3/2개를 받습니다.',
      '오답: Y재 1개 기준은 양쪽을 3으로 나눈 (2÷3) : (3÷3) = 2/3 : 1이므로 X재 2/3개입니다.',
      '오답: X재 : Y재 = 2 : 3은 X재 2개와 Y재 3개의 교환을 뜻하며, 3 : 2와 다릅니다.',
      '오답: Y재 1개당 X재는 2/3개만 주면 됩니다.',
    ],
    steps: [
      '교환 비율 X재 : Y재 = 2 : 3은 X재 2개와 Y재 3개를 바꾼다는 의미입니다.',
      'X재 1개 기준으로 바꾸려면 X재의 숫자인 2로 양쪽을 나눕니다: (2÷2) : (3÷2) = 1 : 3/2.',
      'Y재 1개 기준으로 바꾸려면 Y재의 숫자인 3으로 양쪽을 나눕니다: (2÷3) : (3÷3) = 2/3 : 1.',
      '따라서 X재 1개는 Y재 3/2개와 같으므로 ②가 정답입니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(1, 2),
      oppCostX_B: createFraction(2, 1),
      ratioX: createFraction(2, 1),
      ratioY: createFraction(3, 1),
      baseGood: 'X',
      description: '98쪽 1번 · X:Y = 2:3 변환 확인',
    },
  },
  {
    number: 2,
    page: 98,
    title: '여러 교환 비율의 X재 1개당 가치 비교',
    difficulty: '기초',
    givenNotes: [
      '다음은 X재와 Y재의 서로 다른 다섯 가지 교환 비율(X재 : Y재)이다.',
    ],
    prompt: '다음 교환 비율(X재 : Y재) 중 X재 1개를 수출할 때 받을 수 있는 Y재의 양이 가장 많은 것은?',
    options: ['2 : 3', '3 : 4', '4 : 5', '5 : 2', '2 : 5'],
    correctIndex: 4,
    optionExplanations: [
      '오답: 2:3 → X재 1개당 Y재 3/2개(= 1.5개)입니다.',
      '오답: 3:4 → X재 1개당 Y재 4/3개(≈ 1.33개)입니다.',
      '오답: 4:5 → X재 1개당 Y재 5/4개(= 1.25개)입니다.',
      '오답: 5:2 → X재 1개당 Y재 2/5개(= 0.4개)입니다.',
      '정답: 2:5 → X재 1개당 Y재 5/2개(= 2.5개)로 가장 많습니다.',
    ],
    steps: [
      'X재 1개당 받는 Y재의 양은 X재의 숫자 a를 분모, Y재의 숫자 b를 분자로 둔 b/a입니다.',
      '각 보기를 X재 1개 기준으로 바꾸면 ① 3/2, ② 4/3, ③ 5/4, ④ 2/5, ⑤ 5/2입니다.',
      '다섯 분수의 크기를 비교하면 2/5 < 5/4 < 4/3 < 3/2 < 5/2이므로 ⑤ 2:5가 가장 큽니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(1, 2),
      oppCostX_B: createFraction(3, 1),
      ratioX: createFraction(2, 1),
      ratioY: createFraction(5, 1),
      baseGood: 'X',
      description: '98쪽 2번 · 2:5 비율(X재 1개=Y재 5/2개)',
    },
    optionRatios: [
      { ratioX: createFraction(2, 1), ratioY: createFraction(3, 1), label: '2:3' },
      { ratioX: createFraction(3, 1), ratioY: createFraction(4, 1), label: '3:4' },
      { ratioX: createFraction(4, 1), ratioY: createFraction(5, 1), label: '4:5' },
      { ratioX: createFraction(5, 1), ratioY: createFraction(2, 1), label: '5:2' },
      { ratioX: createFraction(2, 1), ratioY: createFraction(5, 1), label: '2:5' },
    ],
  },
  {
    number: 3,
    page: 98,
    title: '교환 비율 3:5와 양국 기회비용 비교',
    difficulty: '기초',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 1개', yOppCost: 'X재 1개' },
        { country: '을국', xOppCost: 'Y재 2개', yOppCost: 'X재 1/2개' },
      ],
    },
    givenNotes: ['양국의 합의된 교환 비율은 X재 : Y재 = 3 : 5이다.'],
    prompt: '표의 기회비용을 바탕으로 X재 : Y재 = 3 : 5로 교역할 때의 설명으로 옳은 것은?',
    options: [
      '교환 비율 숫자 3이 양국의 X재 기회비용(1, 2)보다 크므로 교역이 불성립한다.',
      '교환 비율을 X재 1개 기준으로 바꾸면 Y재 3/5개이므로 갑국이 손해를 본다.',
      '교환 비율을 X재 1개 기준으로 바꾸면 Y재 5/3개이므로 양국 모두 교역 이익을 얻는다.',
      '을국은 X재에 비교 우위가 있어 X재를 수출한다.',
      '갑국은 Y재를 직접 생산하는 것보다 수입하는 것이 불리하다.',
    ],
    correctIndex: 2,
    optionExplanations: [
      '오답: 기회비용은 1개 기준이므로 교환 비율 3:5를 그대로 비교하면 안 되고 1개 기준으로 바꾸어야 합니다(오개념 2).',
      '오답: 3:5에서 X재 1개 기준은 3/5가 아니라 5/3입니다(오개념 1).',
      '정답: X재 1개당 교환 조건은 Y재 5/3개이며, 갑국(1) < 5/3 < 을국(2)이므로 양국 모두 이익을 얻습니다.',
      '오답: X재 1개 기회비용이 갑국(1) < 을국(2)이므로 갑국이 X재에, 을국이 Y재에 비교 우위가 있습니다.',
      '오답: 갑국은 Y재 1개를 직접 만들면 X재 1개를 포기해야 하지만, 교역 시 X재 3/5개만 주면 되므로 유리합니다.',
    ],
    steps: [
      '먼저 X재 1개 생산의 기회비용을 비교하면 갑국(Y재 1개) < 을국(Y재 2개)이므로 갑국은 X재, 을국은 Y재에 비교 우위가 있습니다.',
      '양국 모두 이익을 얻으려면 X재 1개당 교환 비율이 1 < (Y재 교환량) < 2 범위에 있어야 합니다.',
      '교환 비율 3:5를 X재 1개 기준으로 변환하면 Y재 5/3개입니다.',
      '1 < 5/3 < 2를 만족하므로 양국 모두 교역 이익이 발생합니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(1, 1),
      oppCostX_B: createFraction(2, 1),
      ratioX: createFraction(3, 1),
      ratioY: createFraction(5, 1),
      baseGood: 'X',
      description: '98쪽 3번 · 기회비용 (1, 2)와 교환 비율 3:5',
    },
  },
  {
    number: 4,
    page: 98,
    title: '기준 재화 전환(X재 기준 → Y재 기준)',
    difficulty: '기본',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 1/2개', yOppCost: 'X재 2개' },
        { country: '을국', xOppCost: 'Y재 3/2개', yOppCost: 'X재 2/3개' },
      ],
    },
    givenNotes: ['양국은 X재 : Y재 = 4 : 3의 비율로 교역하고자 한다.'],
    prompt: '교환 비율 X재 : Y재 = 4 : 3을 Y재 1개 기준으로 변환하고 교역 이익 발생 여부를 옳게 판단한 것은?',
    options: [
      'Y재 1개당 X재 3/4개이며, 양국 모두 교역 이익이 발생한다.',
      'Y재 1개당 X재 4/3개이며, 양국 모두 교역 이익이 발생한다.',
      'Y재 1개당 X재 4/3개이며, 을국의 교역 이익이 0이다.',
      'Y재 1개당 X재 3/4개이며, 갑국만 교역 이익을 얻는다.',
      'Y재 1개당 X재 4/3개이며, 양국 모두 이익을 얻지 못한다.',
    ],
    correctIndex: 1,
    optionExplanations: [
      '오답: Y재 1개 기준은 Y재의 숫자인 3으로 나누어야 하므로 4/3개입니다.',
      '정답: 4:3에서 Y재 1개당 X재는 4/3개이며, 을국(2/3) < 4/3 < 갑국(2)이므로 양국 모두 이익을 얻습니다.',
      '오답: 을국의 Y재 기회비용은 2/3이므로 4/3은 경계값이 아니라 범위 내부입니다.',
      '오답: 변환 값이 4/3이어야 하며 범위 내부에 속합니다.',
      '오답: 2/3 < 4/3 < 2가 성립하므로 양국 모두 이익이 발생합니다.',
    ],
    steps: [
      'Y재 1개 기준을 선택했으므로 표의 Y재 1개 생산 기회비용(을국 X재 2/3개, 갑국 X재 2개)만 비교합니다.',
      '교환 비율 X:Y = 4:3을 Y재 1개 기준으로 바꾸면 (4÷3):(3÷3) = 4/3 : 1, 즉 Y재 1개당 X재 4/3개입니다.',
      '수직선에서 2/3 < 4/3 < 2가 성립하므로 양국 모두 교역 이익을 얻습니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(1, 2),
      oppCostX_B: createFraction(3, 2),
      ratioX: createFraction(4, 1),
      ratioY: createFraction(3, 1),
      baseGood: 'Y',
      description: '98쪽 4번 · Y재 기준 변환(4/3)과 범위 비교',
    },
  },

  // ===================== 99쪽 (5~8번): 기회비용 표와 교역 조건 범위 =====================
  {
    number: 5,
    page: 99,
    title: '양국 모두 이익을 얻는 교환 비율 찾기',
    difficulty: '기초',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 1/2개', yOppCost: 'X재 2개' },
        { country: '을국', xOppCost: 'Y재 2개', yOppCost: 'X재 1/2개' },
      ],
    },
    prompt: '표와 같은 기회비용을 가진 갑국과 을국이 교역할 때, 양국 모두 교역 이익을 얻을 수 있는 교환 비율(X재 : Y재)은?',
    options: ['3 : 1', '2 : 1', '3 : 4', '1 : 2', '1 : 3'],
    correctIndex: 2,
    optionExplanations: [
      '오답: 3:1 → X재 1개당 Y재 1/3개로, 1/2보다 작아 갑국이 손해를 봅니다(범위 외부).',
      '오답: 2:1 → X재 1개당 Y재 1/2개로, 갑국 기회비용과 같은 경계값입니다(갑국 이익 0).',
      '정답: 3:4 → X재 1개당 Y재 4/3개로, 1/2 < 4/3 < 2를 만족하여 양국 모두 이익을 얻습니다.',
      '오답: 1:2 → X재 1개당 Y재 2개로, 을국 기회비용과 같은 경계값입니다(을국 이익 0).',
      '오답: 1:3 → X재 1개당 Y재 3개로, 2보다 커서 을국이 직접 생산하는 편이 유리합니다(범위 외부).',
    ],
    steps: [
      'X재 1개 기준을 선택하면 갑국 기회비용은 Y재 1/2개, 을국 기회비용은 Y재 2개입니다.',
      '양국 모두 이익이 발생하려면 1/2 < (X재 1개당 Y재 교환량) < 2여야 합니다.',
      '각 선지를 X재 1개 기준으로 변환하면 ① 1/3, ② 1/2, ③ 4/3, ④ 2, ⑤ 3입니다.',
      '경계값을 제외한 범위 내부 값은 ③ 4/3(= 3:4)뿐입니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(1, 2),
      oppCostX_B: createFraction(2, 1),
      ratioX: createFraction(3, 1),
      ratioY: createFraction(4, 1),
      baseGood: 'X',
      description: '99쪽 5번 · 기본 모형 (1/2, 2)에서 3:4 검증',
    },
    optionRatios: [
      { ratioX: createFraction(3, 1), ratioY: createFraction(1, 1), label: '3:1' },
      { ratioX: createFraction(2, 1), ratioY: createFraction(1, 1), label: '2:1' },
      { ratioX: createFraction(3, 1), ratioY: createFraction(4, 1), label: '3:4' },
      { ratioX: createFraction(1, 1), ratioY: createFraction(2, 1), label: '1:2' },
      { ratioX: createFraction(1, 1), ratioY: createFraction(3, 1), label: '1:3' },
    ],
  },
  {
    number: 6,
    page: 99,
    title: '분수 기회비용(2/3, 3/2)에서의 교역 조건 선택',
    difficulty: '기본',
    table: {
      caption: '갑국과 을국의 X재 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 2/3개', yOppCost: 'X재 3/2개' },
        { country: '을국', xOppCost: 'Y재 3/2개', yOppCost: 'X재 2/3개' },
      ],
    },
    prompt: '위 표와 같을 때, 양국 모두 교역 이익을 얻을 수 있는 교환 비율(X재 : Y재)로 옳은 것은?',
    options: ['3 : 1', '3 : 2', '3 : 4', '2 : 3', '1 : 2'],
    correctIndex: 2,
    optionExplanations: [
      '오답: 3:1 → X재 1개당 Y재 1/3개로, 2/3보다 작아 교역 불성립입니다.',
      '오답: 3:2 → X재 1개당 Y재 2/3개로, 갑국의 기회비용과 동일한 경계값입니다.',
      '정답: 3:4 → X재 1개당 Y재 4/3개로, 2/3 < 4/3 < 3/2를 만족합니다.',
      '오답: 2:3 → X재 1개당 Y재 3/2개로, 을국의 기회비용과 동일한 경계값입니다.',
      '오답: 1:2 → X재 1개당 Y재 2개로, 3/2보다 커서 교역 불성립입니다.',
    ],
    steps: [
      'X재 1개 기준 기회비용 범위는 2/3 < (X재 1개당 Y재) < 3/2입니다.',
      '① 3:1(1/3), ② 3:2(2/3, 경계), ③ 3:4(4/3, 내부), ④ 2:3(3/2, 경계), ⑤ 1:2(2, 외부)입니다.',
      '경계값인 3:2와 2:3에서는 한 국가의 이익이 0이 되므로 정답은 ③ 3:4입니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(2, 3),
      oppCostX_B: createFraction(3, 2),
      ratioX: createFraction(3, 1),
      ratioY: createFraction(4, 1),
      baseGood: 'X',
      description: '99쪽 6번 · (2/3, 3/2)에서 3:4 검증',
    },
    optionRatios: [
      { ratioX: createFraction(3, 1), ratioY: createFraction(1, 1), label: '3:1' },
      { ratioX: createFraction(3, 1), ratioY: createFraction(2, 1), label: '3:2' },
      { ratioX: createFraction(3, 1), ratioY: createFraction(4, 1), label: '3:4' },
      { ratioX: createFraction(2, 1), ratioY: createFraction(3, 1), label: '2:3' },
      { ratioX: createFraction(1, 1), ratioY: createFraction(2, 1), label: '1:2' },
    ],
  },
  {
    number: 7,
    page: 99,
    title: '교역이 성립하지 않는(범위 외부) 교환 비율 판별',
    difficulty: '기본',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 3/4개', yOppCost: 'X재 4/3개' },
        { country: '을국', xOppCost: 'Y재 5/3개', yOppCost: 'X재 3/5개' },
      ],
    },
    prompt: '양국이 교역할 때 다음 교환 비율 중 어느 일방이 손해를 보아 교역 자체가 성립할 수 없는(범위 외부) 것은?',
    options: ['1 : 1', '4 : 5', '5 : 4', '2 : 3', '1 : 2'],
    correctIndex: 4,
    optionExplanations: [
      '오답: 1:1 → X재 1개당 Y재 1개로, 3/4 < 1 < 5/3 내부입니다.',
      '오답: 4:5 → X재 1개당 Y재 5/4(=1.25)개로, 3/4(=0.75) < 5/4 < 5/3(≈1.67) 내부입니다.',
      '오답: 5:4 → X재 1개당 Y재 4/5(=0.8)개로, 3/4 < 4/5 < 5/3 내부입니다.',
      '오답: 2:3 → X재 1개당 Y재 3/2(=1.5)개로, 3/4 < 3/2 < 5/3 내부입니다.',
      '정답: 1:2 → X재 1개당 Y재 2개로, 을국의 기회비용 5/3보다 커서 을국이 손해를 보므로 범위 외부입니다.',
    ],
    steps: [
      'X재 1개 기준 기회비용 범위는 3/4 < (X재 1개당 Y재) < 5/3입니다.',
      '각 선지를 X재 1개 기준으로 변환하면 ① 1, ② 5/4, ③ 4/5, ④ 3/2, ⑤ 2입니다.',
      '분모가 다른 분수를 통분(60 기준)하면 3/4 = 45/60, 5/3 = 100/60이며, 2 = 120/60이므로 범위 밖입니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(3, 4),
      oppCostX_B: createFraction(5, 3),
      ratioX: createFraction(1, 1),
      ratioY: createFraction(2, 1),
      baseGood: 'X',
      description: '99쪽 7번 · (3/4, 5/3)에서 범위 외부 1:2 확인',
    },
    optionRatios: [
      { ratioX: createFraction(1, 1), ratioY: createFraction(1, 1), label: '1:1' },
      { ratioX: createFraction(4, 1), ratioY: createFraction(5, 1), label: '4:5' },
      { ratioX: createFraction(5, 1), ratioY: createFraction(4, 1), label: '5:4' },
      { ratioX: createFraction(2, 1), ratioY: createFraction(3, 1), label: '2:3' },
      { ratioX: createFraction(1, 1), ratioY: createFraction(2, 1), label: '1:2' },
    ],
  },
  {
    number: 8,
    page: 99,
    title: '양국 기회비용이 동일한 경우의 교역 판단',
    difficulty: '기초',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 3/2개', yOppCost: 'X재 2/3개' },
        { country: '을국', xOppCost: 'Y재 3/2개', yOppCost: 'X재 2/3개' },
      ],
    },
    prompt: '표와 같은 상황에서 양국의 교역에 대한 설명으로 옳은 것은?',
    options: [
      '교환 비율을 X재 : Y재 = 2 : 3으로 정하면 양국 모두 교역 이익을 얻는다.',
      '교환 비율을 X재 : Y재 = 3 : 2로 정하면 갑국이 X재를 수출하여 이익을 얻는다.',
      '양국 모두 X재 1개 기회비용이 같으므로 비교 우위의 차이에 따른 교역 이익이 없다.',
      '을국은 Y재에 비교 우위가 있으므로 Y재를 수출한다.',
      'X재 : Y재 = 1 : 1로 교환하면 양국 모두 이익이 발생한다.',
    ],
    correctIndex: 2,
    optionExplanations: [
      '오답: X:Y = 2:3은 X재 1개당 Y재 3/2개로 양국의 기회비용과 같아 양국 모두 이익이 0입니다.',
      '오답: X재 1개당 Y재 2/3개라면 X재 수출국은 손해를 보고, Y재 수출국은 직접 생산과 무차별하거나 전체 무역이 성립하지 않습니다.',
      '정답: 양국의 기회비용이 완전히 동일하므로 비교 우위가 발생하지 않아 교역 이익을 얻을 수 없습니다.',
      '오답: 두 나라의 Y재 기회비용도 X재 2/3개로 같아 어느 나라도 비교 우위가 없습니다.',
      '오답: 1:1 역시 두 나라 중 한쪽이 손해를 보거나 기회비용 차이에서 오는 상호 이익이 없습니다.',
    ],
    steps: [
      '갑국과 을국 모두 X재 1개 생산의 기회비용이 Y재 3/2개로 동일합니다.',
      '수직선 위에서 두 기회비용이 한 점으로 겹치므로 교역 이익이 발생하는 구간이 존재하지 않습니다.',
      '따라서 어떤 교환 비율에서도 비교 우위에 따른 교역 이익은 없습니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(3, 2),
      oppCostX_B: createFraction(3, 2),
      ratioX: createFraction(2, 1),
      ratioY: createFraction(3, 1),
      baseGood: 'X',
      description: '99쪽 8번 · 양국 기회비용 동일(3/2, 3/2)',
    },
  },

  // ===================== 100쪽 (9~12번): 경계값 판정과 오개념 분석 =====================
  {
    number: 9,
    page: 100,
    title: '갑국 기회비용 경계값에서의 교역 이익 분석',
    difficulty: '기본',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 1/2개', yOppCost: 'X재 2개' },
        { country: '을국', xOppCost: 'Y재 2개', yOppCost: 'X재 1/2개' },
      ],
    },
    givenNotes: ['양국이 X재 : Y재 = 2 : 1의 교환 비율로 교역한다.'],
    prompt: '위 조건에서 교역이 이루어질 때, 각국의 교역 결과에 대한 옳은 설명은?',
    options: [
      '교환 비율이 두 기회비용 범위 내에 있으므로 양국 모두 교역 이익을 얻는다.',
      '갑국의 교역 이익은 0이고, 을국만 교역 이익을 얻는다.',
      '을국의 교역 이익은 0이고, 갑국만 교역 이익을 얻는다.',
      '갑국과 을국 모두 교역 이익이 0이다.',
      '을국이 X재를 수출하고 갑국이 Y재를 수출한다.',
    ],
    correctIndex: 1,
    optionExplanations: [
      '오답: 경계값에서는 한 국가의 교역 이익이 0입니다(오개념 4).',
      '정답: X:Y = 2:1은 X재 1개당 Y재 1/2개로, 갑국의 X재 1개 기회비용(Y재 1/2개)과 정확히 일치합니다. 갑국 이익은 0, 을국은 직접 생산 비용(Y재 2개)보다 싸게 얻어 이익을 얻습니다.',
      '오답: 을국은 Y재 1/2개로 X재 1개를 사 오므로(직접 생산 시 Y재 2개 필요) Y재 3/2개만큼의 이익을 얻습니다.',
      '오답: 을국은 분명한 교역 이익을 얻습니다.',
      '오답: 비교 우위에 따라 갑국이 X재를, 을국이 Y재를 특화·수출합니다.',
    ],
    steps: [
      'X재 : Y재 = 2 : 1을 X재 1개 기준으로 바꾸면 Y재 1/2개입니다.',
      '갑국의 X재 1개 생산 기회비용이 Y재 1/2개이므로, 갑국은 직접 생산하나 수출하여 교환하나 결과(Y재 1/2개)가 같아 교역 이익이 0입니다.',
      '반면 을국은 X재 1개를 직접 만들려면 Y재 2개를 포기해야 하지만, 교역으로 Y재 1/2개만 내면 되므로 교역 이익이 발생합니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(1, 2),
      oppCostX_B: createFraction(2, 1),
      ratioX: createFraction(2, 1),
      ratioY: createFraction(1, 1),
      baseGood: 'X',
      description: '100쪽 9번 · 경계값 2:1 (갑국 교역 이익 0)',
    },
  },
  {
    number: 10,
    page: 100,
    title: '을국 기회비용 경계값에서의 교역 이익 분석',
    difficulty: '기본',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 2/3개', yOppCost: 'X재 3/2개' },
        { country: '을국', xOppCost: 'Y재 5/2개', yOppCost: 'X재 2/5개' },
      ],
    },
    givenNotes: ['양국은 X재 : Y재 = 2 : 5의 비율로 교역한다.'],
    prompt: '교환 비율이 X재 : Y재 = 2 : 5일 때 옳은 설명을 <보기>에서 모두 고른 것은?',
    subStatements: [
      { label: 'ㄱ', text: 'X재 1개 기준 교환 조건은 Y재 5/2개이다.' },
      { label: 'ㄴ', text: '을국의 교역 이익은 0이다.' },
      { label: 'ㄷ', text: '갑국과 을국 모두 교역 전보다 후생이 증가한다.' },
    ],
    options: ['ㄱ', 'ㄷ', 'ㄱ, ㄴ', 'ㄴ, ㄷ', 'ㄱ, ㄴ, ㄷ'],
    correctIndex: 2,
    optionExplanations: [
      '오답: ㄱ뿐만 아니라 ㄴ도 옳습니다.',
      '오답: 을국은 자신의 국내 기회비용과 같은 비율로 교환하므로 이익이 0입니다.',
      '정답: ㄱ(X재 1개당 Y재 5/2개)과 ㄴ(을국 기회비용 5/2개와 같아 을국 이익 0)이 옳습니다.',
      '오답: ㄷ이 틀렸고 ㄱ이 맞습니다.',
      '오답: 경계값에서는 한 나라의 교역 이익이 0이므로 양국 모두 이익이 증가하지 않습니다.',
    ],
    steps: [
      'ㄱ: X:Y = 2:5를 X재 1개 기준으로 변환하면 (2÷2):(5÷2) = 1 : 5/2이므로 참입니다.',
      'ㄴ: 을국의 X재 1개 생산 기회비용이 Y재 5/2개이므로 교역 조건과 같아 을국의 교역 이익은 0입니다. 참입니다.',
      'ㄷ: 갑국은 이익을 얻지만 을국은 이익이 0이므로 양국 모두 증가한다는 설명은 거짓입니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(2, 3),
      oppCostX_B: createFraction(5, 2),
      ratioX: createFraction(2, 1),
      ratioY: createFraction(5, 1),
      baseGood: 'X',
      description: '100쪽 10번 · 경계값 2:5 (을국 교역 이익 0)',
    },
  },
  {
    number: 11,
    page: 100,
    title: '교역 조건 범위 내부·경계·외부 구분하기',
    difficulty: '기본',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 2/5개', yOppCost: 'X재 5/2개' },
        { country: '을국', xOppCost: 'Y재 5/2개', yOppCost: 'X재 2/5개' },
      ],
    },
    prompt: '다음 교환 비율(X재 : Y재) 중 한 국가의 교역 이익이 정확히 0이 되는 경계 조건으로 옳은 것은?',
    options: ['1 : 2', '3 : 2', '5 : 2', '4 : 3', '1 : 3'],
    correctIndex: 2,
    optionExplanations: [
      '오답: 1:2 → X재 1개당 Y재 2개(2/5 < 2 < 5/2, 범위 내부).',
      '오답: 3:2 → X재 1개당 Y재 2/3개(2/5 < 2/3 < 5/2, 범위 내부).',
      '정답: 5:2 → X재 1개당 Y재 2/5개로, 갑국의 기회비용 2/5와 정확히 일치하여 갑국의 교역 이익이 0입니다.',
      '오답: 4:3 → X재 1개당 Y재 3/4개(2/5 < 3/4 < 5/2, 범위 내부).',
      '오답: 1:3 → X재 1개당 Y재 3개로, 5/2보다 커서 범위 외부입니다.',
    ],
    steps: [
      'X재 1개 기준 양국의 기회비용은 갑국 2/5, 을국 5/2입니다.',
      '한 국가의 교역 이익이 0이 되려면 X재 1개당 Y재 교환량이 2/5 또는 5/2와 같아야 합니다.',
      '5:2를 X재 1개 기준으로 바꾸면 2/5이므로 ③이 경계 조건입니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(2, 5),
      oppCostX_B: createFraction(5, 2),
      ratioX: createFraction(5, 1),
      ratioY: createFraction(2, 1),
      baseGood: 'X',
      description: '100쪽 11번 · (2/5, 5/2) 경계값 5:2 검증',
    },
    optionRatios: [
      { ratioX: createFraction(1, 1), ratioY: createFraction(2, 1), label: '1:2' },
      { ratioX: createFraction(3, 1), ratioY: createFraction(2, 1), label: '3:2' },
      { ratioX: createFraction(5, 1), ratioY: createFraction(2, 1), label: '5:2' },
      { ratioX: createFraction(4, 1), ratioY: createFraction(3, 1), label: '4:3' },
      { ratioX: createFraction(1, 1), ratioY: createFraction(3, 1), label: '1:3' },
    ],
  },
  {
    number: 12,
    page: 100,
    title: '기준 재화 불일치 오개념 교정 문제',
    difficulty: '실전',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 1/2개', yOppCost: 'X재 2개' },
        { country: '을국', xOppCost: 'Y재 2개', yOppCost: 'X재 1/2개' },
      ],
    },
    givenNotes: [
      '학생 A: "교환 비율이 X:Y = 2:3일 때 X재 1개 기준은 2/3이므로 1/2 < 2/3 < 2여서 성립해."',
      '학생 B: "교환 비율이 X:Y = 1:3일 때 X재 1개당 Y재는 3개이므로 을국의 Y재 기회비용(1/2)과 비교해야 해."',
    ],
    prompt: '두 학생의 풀이에 대한 옳은 진단을 <보기>에서 모두 고른 것은?',
    subStatements: [
      { label: 'ㄱ', text: '학생 A는 X재 1개 기준을 구할 때 X재 숫자인 2가 아니라 3으로 나누는 실수를 했다.' },
      { label: 'ㄴ', text: '학생 A의 최종 결론(교역 성립)은 우연히 맞았지만, 정확한 X재 1개 기준 교환 조건은 Y재 3/2개이다.' },
      { label: 'ㄷ', text: '학생 B는 X재 기준 교환 조건(Y재 3개)을 Y재 기회비용(X재 1/2개)과 비교하여 기준 재화를 통일하지 못했다.' },
    ],
    options: ['ㄱ', 'ㄷ', 'ㄱ, ㄴ', 'ㄴ, ㄷ', 'ㄱ, ㄴ, ㄷ'],
    correctIndex: 4,
    optionExplanations: [
      '오답: ㄴ, ㄷ도 모두 옳은 진단입니다.',
      '오답: ㄱ, ㄴ도 모두 옳은 진단입니다.',
      '오답: ㄷ 역시 기준 재화 불일치(오개념 3)에 대한 정확한 진단입니다.',
      '오답: ㄱ 역시 분자·분모 뒤집힘(오개념 1)에 대한 정확한 진단입니다.',
      '정답: ㄱ(오개념 1 진단), ㄴ(정확한 값 3/2), ㄷ(오개념 3 진단) 모두 옳습니다.',
    ],
    steps: [
      'ㄱ·ㄴ: X:Y = 2:3에서 X재 1개 기준은 Y재 3/2개입니다. 학생 A는 Y재 기준 값(2/3)을 X재 기준으로 착각했습니다.',
      'ㄷ: X재 1개당 Y재 3개는 X재 기준이므로 반드시 X재 1개 기회비용(1/2, 2)과 비교해야 합니다. 3 > 2이므로 실제로는 교역이 성립하지 않습니다.',
      '따라서 ㄱ, ㄴ, ㄷ 모두 옳은 진단입니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(1, 2),
      oppCostX_B: createFraction(2, 1),
      ratioX: createFraction(2, 1),
      ratioY: createFraction(3, 1),
      baseGood: 'X',
      description: '100쪽 12번 · 오개념 1·3 검증 (2:3 vs 1:3)',
    },
  },

  // ===================== 101쪽 (13~16번): 기준 재화 전환과 교역 이익 크기 비교 =====================
  {
    number: 13,
    page: 101,
    title: 'X재 기준과 Y재 기준 판단 결과 동일성 확인',
    difficulty: '기본',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 1/3개', yOppCost: 'X재 3개' },
        { country: '을국', xOppCost: 'Y재 3개', yOppCost: 'X재 1/3개' },
      ],
    },
    givenNotes: ['양국이 X재 : Y재 = 2 : 5로 교역하는 경우와 5 : 2로 교역하는 경우를 비교한다.'],
    prompt: '이에 대한 옳은 설명을 <보기>에서 모두 고른 것은?',
    subStatements: [
      { label: 'ㄱ', text: 'X재 : Y재 = 2 : 5일 때 X재 기준으로 비교하면 1/3 < 5/2 < 3이므로 양국 모두 이익이다.' },
      { label: 'ㄴ', text: 'X재 : Y재 = 2 : 5일 때 Y재 기준으로 비교하면 1/3 < 2/5 < 3이므로 역시 양국 모두 이익이다.' },
      { label: 'ㄷ', text: 'X재 : Y재 = 5 : 2일 때는 Y재 1개당 X재 5/2개이므로 을국만 이익을 얻는다.' },
    ],
    options: ['ㄱ', 'ㄱ, ㄴ', 'ㄱ, ㄷ', 'ㄴ, ㄷ', 'ㄱ, ㄴ, ㄷ'],
    correctIndex: 1,
    optionExplanations: [
      '오답: ㄴ도 참입니다.',
      '정답: ㄱ(X재 기준 1/3 < 5/2 < 3)과 ㄴ(Y재 기준 1/3 < 2/5 < 3)은 기준이 달라도 같은 결론이 나며 모두 참입니다.',
      '오답: 5:2에서는 1/3 < 5/2 < 3이므로 역시 양국 모두 이익을 얻습니다(ㄷ 거짓).',
      '오답: ㄷ이 거짓입니다.',
      '오답: ㄷ에서 5:2도 Y재 기준 기회비용 범위(1/3 ~ 3) 내부에 속하므로 양국 모두 이익을 얻습니다.',
    ],
    steps: [
      'ㄱ: 2:5에서 X재 1개당 Y재는 5/2개이며 1/3 < 5/2 < 3이므로 성립합니다.',
      'ㄴ: 2:5에서 Y재 1개당 X재는 2/5개이며 Y재 기회비용 범위(1/3 ~ 3) 안에 있으므로 역시 성립합니다.',
      'ㄷ: 5:2에서 Y재 1개당 X재는 5/2개이며 1/3 < 5/2 < 3 범위 내부이므로 양국 모두 이익을 얻습니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(1, 3),
      oppCostX_B: createFraction(3, 1),
      ratioX: createFraction(2, 1),
      ratioY: createFraction(5, 1),
      baseGood: 'Y',
      description: '101쪽 13번 · (1/3, 3)에서 X/Y 기준 일치 확인',
    },
  },
  {
    number: 14,
    page: 101,
    title: '교환 비율 변화에 따른 유리·불리 방향 판단',
    difficulty: '기본',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 1/2개', yOppCost: 'X재 2개' },
        { country: '을국', xOppCost: 'Y재 2개', yOppCost: 'X재 1/2개' },
      ],
    },
    givenNotes: ['교환 비율이 기존 X재 : Y재 = 4 : 3에서 X재 : Y재 = 3 : 4로 변경되었다.'],
    prompt: '교환 비율 변경에 따른 양국의 교역 이익 변화로 옳은 것은?',
    options: [
      'X재 1개당 Y재 교환량이 3/4에서 4/3으로 증가하여 갑국에 더 유리해진다.',
      'X재 1개당 Y재 교환량이 4/3에서 3/4으로 감소하여 을국에 더 유리해진다.',
      'X재 수출국인 갑국은 Y재를 더 많이 받게 되므로 교역 이익이 감소한다.',
      '변경 전과 변경 후 모두 을국은 교역 이익이 0이다.',
      '변경 후에는 양국 모두 교역 이익을 얻을 수 없다.',
    ],
    correctIndex: 0,
    optionExplanations: [
      '정답: X재 수출국인 갑국은 X재 1개당 받는 Y재가 3/4개(4:3)에서 4/3개(3:4)로 늘어나 더 큰 이익을 얻습니다.',
      '오답: 4:3은 X재 1개당 Y재 3/4개, 3:4는 4/3개이므로 오히려 증가했습니다.',
      '오답: X재 1개당 Y재를 더 많이 받으면 갑국의 교역 이익은 증가합니다.',
      '오답: 3/4과 4/3 모두 1/2 < 조건 < 2 범위에 있어 양국 모두 이익을 얻습니다.',
      '오답: 3:4(=4/3)도 범위 내부이므로 양국 모두 이익이 발생합니다.',
    ],
    steps: [
      'X재 비교 우위국은 갑국(1/2 < 2)이므로 갑국이 X재를 수출하고 Y재를 수입합니다.',
      '변경 전 4:3은 X재 1개당 Y재 3/4개, 변경 후 3:4는 X재 1개당 Y재 4/3개입니다.',
      'X재 수출국인 갑국 입장에서는 X재 1개당 받는 Y재가 3/4에서 4/3로 늘어나므로 갑국에 더 유리해집니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(1, 2),
      oppCostX_B: createFraction(2, 1),
      ratioX: createFraction(3, 1),
      ratioY: createFraction(4, 1),
      baseGood: 'X',
      description: '101쪽 14번 · 4:3 → 3:4 변화 비교',
    },
  },
  {
    number: 15,
    page: 101,
    title: '단위 교환 시 추가 교역 이익 크기 계산',
    difficulty: '실전',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 1/2개', yOppCost: 'X재 2개' },
        { country: '을국', xOppCost: 'Y재 2개', yOppCost: 'X재 1/2개' },
      ],
    },
    givenNotes: ['양국이 X재 : Y재 = 2 : 3의 교환 비율로 X재 4개와 Y재 6개를 교환하였다.'],
    prompt: '교역 전과 비교할 때, 갑국과 을국이 이번 교역을 통해 추가로 얻은 재화의 순이익으로 옳은 것은?',
    options: [
      '갑국: Y재 2개 추가 이득, 을국: Y재 4개 추가 이득',
      '갑국: Y재 4개 추가 이득, 을국: Y재 2개 추가 이득',
      '갑국: X재 2개 추가 이득, 을국: Y재 2개 추가 이득',
      '갑국: Y재 1개 추가 이득, 을국: Y재 1개 추가 이득',
      '갑국: Y재 6개 추가 이득, 을국: X재 4개 추가 이득',
    ],
    correctIndex: 1,
    optionExplanations: [
      '오답: 갑국은 4×(3/2 - 1/2) = 4개, 을국은 4×(2 - 3/2) = 2개(또는 X재 1개) 이득입니다.',
      '정답: 갑국은 X재 4개 수출 시 국내 기회비용(Y재 2개)보다 4개 더 많은 Y재 6개를 얻고, 을국은 X재 4개 생산 비용(Y재 8개) 대비 Y재 6개만 지출하여 Y재 2개만큼 이득을 얻습니다.',
      '오답: 갑국은 Y재 4개, 을국은 Y재 2개(X재 환산 1개) 이득입니다.',
      '오답: 1개당 이득이 갑국 Y재 1개, 을국 Y재 1/2개이므로 4개 교환 시 각각 4배가 됩니다.',
      '오답: 총 교역량과 순이익(교역 이득 - 기회비용)을 혼동한 보기입니다.',
    ],
    steps: [
      'X재 1개당 교환 조건은 Y재 3/2개입니다.',
      '갑국(X재 수출국): X재 1개당 (3/2 - 1/2) = Y재 1개의 순이익을 얻으므로, X재 4개 교환 시 Y재 4개의 이득을 얻습니다.',
      '을국(X재 수입국): X재 1개를 직접 만들면 Y재 2개가 드는데 Y재 3/2개만 주므로 1개당 (2 - 3/2) = Y재 1/2개, 총 4 × 1/2 = Y재 2개의 이득을 얻습니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(1, 2),
      oppCostX_B: createFraction(2, 1),
      ratioX: createFraction(2, 1),
      ratioY: createFraction(3, 1),
      baseGood: 'X',
      description: '101쪽 15번 · 2:3 교역 시 단위당 순이익',
    },
  },
  {
    number: 16,
    page: 101,
    title: '갑국에 가장 유리한 교역 성립 조건 선택',
    difficulty: '실전',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 3/4개', yOppCost: 'X재 4/3개' },
        { country: '을국', xOppCost: 'Y재 2개', yOppCost: 'X재 1/2개' },
      ],
    },
    prompt: '양국 모두 교역 이익을 얻는 교환 비율(X재 : Y재) 중에서 갑국에 교역 이익이 가장 크게 돌아가는 것은?',
    options: ['1 : 1', '3 : 5', '1 : 2', '5 : 4', '1 : 3'],
    correctIndex: 1,
    optionExplanations: [
      '오답: 1:1 → X재 1개당 Y재 1개(성립하지만 5/3보다 갑국에 덜 유리).',
      '정답: 3:5 → X재 1개당 Y재 5/3개로, 3/4 < 5/3 < 2를 만족하면서 2에 가장 가까워 갑국에 가장 유리합니다.',
      '오답: 1:2 → X재 1개당 Y재 2개로 경계값이므로 을국의 교역 이익이 0이 됩니다.',
      '오답: 5:4 → X재 1개당 Y재 4/5개로, 3/4에 가까워 을국에 더 유리한 조건입니다.',
      '오답: 1:3 → X재 1개당 Y재 3개로 범위 외부(교역 불성립)입니다.',
    ],
    steps: [
      'X재 1개 기회비용은 갑국(3/4) < 을국(2)이므로 갑국이 X재 수출국입니다.',
      '양국 모두 이익이 발생하려면 3/4 < (X재 1개당 Y재 교환량) < 2여야 합니다.',
      '성립하는 선택지는 ① 1:1(1), ② 3:5(5/3), ④ 5:4(4/5)이며, 이 중 갑국(X재 수출국)에 가장 유리한 값은 상한 2에 가장 가까운 5/3(= 3:5)입니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(3, 4),
      oppCostX_B: createFraction(2, 1),
      ratioX: createFraction(3, 1),
      ratioY: createFraction(5, 1),
      baseGood: 'X',
      description: '101쪽 16번 · (3/4, 2)에서 갑국 최대 이익 3:5',
    },
    optionRatios: [
      { ratioX: createFraction(1, 1), ratioY: createFraction(1, 1), label: '1:1' },
      { ratioX: createFraction(3, 1), ratioY: createFraction(5, 1), label: '3:5' },
      { ratioX: createFraction(1, 1), ratioY: createFraction(2, 1), label: '1:2' },
      { ratioX: createFraction(5, 1), ratioY: createFraction(4, 1), label: '5:4' },
      { ratioX: createFraction(1, 1), ratioY: createFraction(3, 1), label: '1:3' },
    ],
  },

  // ===================== 102쪽 (17~20번): 실전 고난도 종합 =====================
  {
    number: 17,
    page: 102,
    title: '복합 분수 기회비용(3/5, 4/3) 종합 추론',
    difficulty: '실전',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 3/5개', yOppCost: 'X재 5/3개' },
        { country: '을국', xOppCost: 'Y재 4/3개', yOppCost: 'X재 3/4개' },
      ],
    },
    prompt: '위 표를 바탕으로 교역 조건을 분석한 <보기> 중 옳은 것을 모두 고른 것은?',
    subStatements: [
      { label: 'ㄱ', text: '양국 모두 이익을 얻는 X재 1개당 Y재 교환량 범위는 3/5 초과 4/3 미만이다.' },
      { label: 'ㄴ', text: '교환 비율이 X재 : Y재 = 1 : 1이면 양국 모두 교역 이익을 얻는다.' },
      { label: 'ㄷ', text: '교환 비율이 X재 : Y재 = 5 : 3이면 갑국은 이익을 얻고 을국은 손해를 본다.' },
    ],
    options: ['ㄱ', 'ㄴ', 'ㄱ, ㄴ', 'ㄴ, ㄷ', 'ㄱ, ㄴ, ㄷ'],
    correctIndex: 2,
    optionExplanations: [
      '오답: ㄴ도 참입니다.',
      '오답: ㄱ도 참입니다.',
      '정답: ㄱ(3/5 < 조건 < 4/3)과 ㄴ(1은 범위 내부이므로 양국 이익)이 옳습니다.',
      '오답: ㄷ에서 5:3은 X재 1개당 Y재 3/5개로, 갑국의 기회비용과 같아 갑국 이익이 0이고 을국만 이익을 얻습니다.',
      '오답: ㄷ이 거짓입니다.',
    ],
    steps: [
      'ㄱ: 갑국 X재 기회비용은 3/5, 을국은 4/3이므로 3/5 < (X재 1개당 Y재) < 4/3입니다. 참입니다.',
      'ㄴ: 1:1은 X재 1개당 Y재 1개이며 3/5(=0.6) < 1 < 4/3(≈1.33)이므로 양국 모두 이익입니다. 참입니다.',
      'ㄷ: 5:3은 X재 1개당 Y재 3/5개이므로 갑국(X재 수출국)의 이익이 0이고, 을국은 오히려 이득을 봅니다. 거짓입니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(3, 5),
      oppCostX_B: createFraction(4, 3),
      ratioX: createFraction(1, 1),
      ratioY: createFraction(1, 1),
      baseGood: 'X',
      description: '102쪽 17번 · (3/5, 4/3) 종합 분석',
    },
  },
  {
    number: 18,
    page: 102,
    title: '교역 성립을 위한 미지수 k의 조건 구하기',
    difficulty: '실전',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 2/3개', yOppCost: 'X재 3/2개' },
        { country: '을국', xOppCost: 'Y재 5/2개', yOppCost: 'X재 2/5개' },
      ],
    },
    givenNotes: ['양국은 X재 : Y재 = 3 : k의 교환 비율로 교역하며, k는 자연수이다.'],
    prompt: '양국 모두 교역 이익을 얻을 수 있도록 하는 자연수 k의 개수로 옳은 것은?',
    options: ['3개', '4개', '5개', '6개', '7개'],
    correctIndex: 2,
    optionExplanations: [
      '오답: 2 < k < 15/2(=7.5)를 만족하는 자연수는 3, 4, 5, 6, 7로 총 5개입니다.',
      '오답: 경계값인 k=2(3:2 → 2/3)는 제외되지만 3부터 7까지 5개입니다.',
      '정답: 2/3 < k/3 < 5/2에서 양변에 3을 곱하면 2 < k < 7.5이므로 k ∈ {3, 4, 5, 6, 7}로 5개입니다.',
      '오답: 경계값 k=2를 포함하면 안 됩니다.',
      '오답: 부등식 계산 범위를 다시 확인하세요.',
    ],
    steps: [
      '교환 비율 X:Y = 3:k를 X재 1개 기준으로 변환하면 Y재 k/3개입니다.',
      '양국 모두 이익을 얻는 조건은 2/3 < k/3 < 5/2입니다.',
      '부등식의 각 변에 3을 곱하면 2 < k < 15/2(= 7.5)가 됩니다.',
      '따라서 가능한 자연수 k는 3, 4, 5, 6, 7의 총 5개입니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(2, 3),
      oppCostX_B: createFraction(5, 2),
      ratioX: createFraction(3, 1),
      ratioY: createFraction(4, 1),
      baseGood: 'X',
      description: '102쪽 18번 · 3:k (k=3~7일 때 성립)',
    },
  },
  {
    number: 19,
    page: 102,
    title: '역전된 비교 우위 구조와 교역 조건 비교',
    difficulty: '실전',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 3/2개', yOppCost: 'X재 2/3개' },
        { country: '을국', xOppCost: 'Y재 3/4개', yOppCost: 'X재 4/3개' },
      ],
    },
    givenNotes: ['양국은 X재 : Y재 = 4 : 5에서 5 : 4로 교역 조건을 조정하고자 한다.'],
    prompt: '갑국과 을국의 비교 우위 및 교역 조건 조정에 대한 설명으로 옳은 것은?',
    options: [
      '갑국이 X재를 수출하고 을국이 Y재를 수출한다.',
      '4:5와 5:4 모두 양국에 교역 이익을 준다.',
      '교역 조건이 4:5에서 5:4로 바뀌면 갑국은 이익이 줄고 을국은 이익이 늘어난다.',
      '4:5는 범위 내부이지만 5:4는 범위 외부여서 교역이 깨진다.',
      '5:4로 교역하면 Y재 1개당 X재는 4/5개이다.',
    ],
    correctIndex: 1,
    optionExplanations: [
      '오답: X재 1개 기회비용이 을국(3/4) < 갑국(3/2)이므로 을국이 X재를, 갑국이 Y재를 수출합니다.',
      '정답: X재 1개당 4:5는 5/4(=1.25), 5:4는 4/5(=0.8)이며, 두 값 모두 3/4(=0.75) < 조건 < 3/2(=1.5) 범위 내부에 있어 양국 모두 이익을 얻습니다.',
      '오답: 갑국은 Y재 수출국(X재 수입국)이므로 X재 1개당 Y재를 덜 주는 5:4(4/5개)가 되면 오히려 갑국 이익이 늘어납니다.',
      '오답: 4/5(=0.8) > 3/4(=0.75)이므로 5:4도 범위 내부입니다.',
      '오답: 5:4에서 Y재 1개당 X재는 5/4개입니다.',
    ],
    steps: [
      'X재 1개 기회비용을 비교하면 을국(3/4) < 갑국(3/2)이므로 을국이 X재, 갑국이 Y재에 비교 우위가 있습니다.',
      '양국 모두 이익을 얻는 범위는 3/4 < (X재 1개당 Y재) < 3/2입니다.',
      '4:5는 X재 1개당 Y재 5/4(=1.25)개, 5:4는 4/5(=0.8)개로 모두 0.75와 1.5 사이에 있으므로 둘 다 양국 모두 이익을 얻습니다.',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(3, 2),
      oppCostX_B: createFraction(3, 4),
      ratioX: createFraction(5, 1),
      ratioY: createFraction(4, 1),
      baseGood: 'X',
      description: '102쪽 19번 · 을국 X재 비교우위(3/4 < 4/5 < 3/2)',
    },
  },
  {
    number: 20,
    page: 102,
    title: '종합 추론 — 기회비용 빈칸 완성 및 교역 조건 검증',
    difficulty: '실전',
    table: {
      caption: '갑국과 을국의 재화 1개 생산의 기회비용 (일부 미공개)',
      xHeader: 'X재 1개 생산의 기회비용',
      yHeader: 'Y재 1개 생산의 기회비용',
      rows: [
        { country: '갑국', xOppCost: 'Y재 2/5개', yOppCost: '( ㉠ )' },
        { country: '을국', xOppCost: '( ㉡ )', yOppCost: 'X재 3/5개' },
      ],
    },
    prompt: '표의 빈칸을 채운 뒤, 두 국가의 교역 조건을 분석한 <보기>에서 옳은 것을 모두 고른 것은?',
    subStatements: [
      { label: 'ㄱ', text: '㉠은 X재 5/2개, ㉡은 Y재 5/3개이다.' },
      { label: 'ㄴ', text: '교환 비율이 X재 : Y재 = 2 : 3이면 양국 모두 교역 이익을 얻는다.' },
      { label: 'ㄷ', text: '교환 비율이 X재 : Y재 = 5 : 2이면 을국만 교역 이익을 얻는다.' },
      { label: 'ㄹ', text: 'Y재 1개 기준으로 2:3을 변환하면 X재 3/2개이므로 교역 이익 범위 밖에 있다.' },
    ],
    options: ['ㄱ, ㄴ', 'ㄱ, ㄷ', 'ㄱ, ㄴ, ㄷ', 'ㄴ, ㄷ, ㄹ', 'ㄱ, ㄴ, ㄷ, ㄹ'],
    correctIndex: 2,
    optionExplanations: [
      '오답: ㄷ도 옳은 진술입니다.',
      '오답: ㄴ도 옳은 진술입니다.',
      '정답: ㄱ(역수 계산), ㄴ(2/5 < 3/2 < 5/3 성립), ㄷ(5:2 → 2/5는 갑국 경계값이므로 을국만 이익)이 모두 참입니다.',
      '오답: ㄹ에서 Y재 1개 기준 2:3은 X재 2/3개이며, Y재 기회비용 범위(3/5 ~ 5/2) 내부에 있습니다.',
      '오답: ㄹ이 거짓입니다.',
    ],
    steps: [
      'ㄱ: Y재 기회비용은 X재 기회비용의 역수이므로 ㉠ = X재 5/2개, ㉡ = Y재 5/3개입니다. (참)',
      'ㄴ: X재 기준 범위는 2/5(=0.4) < 조건 < 5/3(≈1.67)이며, 2:3(3/2=1.5)은 범위 내부이므로 양국 모두 이익입니다. (참)',
      'ㄷ: 5:2는 X재 1개당 Y재 2/5개로 갑국의 기회비용(2/5)과 같아 갑국 이익은 0, 을국만 이익을 얻습니다. (참)',
      'ㄹ: 2:3을 Y재 1개 기준으로 바꾸면 X재 2/3개(≈0.67)이며, Y재 범위 3/5(=0.6) < 2/3 < 5/2(=2.5) 내부입니다. (거짓)',
    ],
    simulatorConfig: {
      oppCostX_A: createFraction(2, 5),
      oppCostX_B: createFraction(5, 3),
      ratioX: createFraction(2, 1),
      ratioY: createFraction(3, 1),
      baseGood: 'X',
      description: '102쪽 20번 · 빈칸 역수 추론 (2/5, 5/3) & 2:3 검증',
    },
  },
];
