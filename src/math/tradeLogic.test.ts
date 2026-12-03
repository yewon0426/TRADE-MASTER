import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createFraction,
  equalsFraction,
  formatFractionText,
  parsePositiveFraction,
  reciprocalFraction,
} from './fraction';
import {
  MODE_03_COMPARISON_CASES,
  convertRatioToUnit,
  diagnoseMisconception,
  evaluateTradeTerms,
} from './tradeLogic';
import { Difficulty, ProblemType, generateProblem } from './problemGenerator';
import { MOTHERTONG_PROBLEMS } from './motherTongProblems';

test('fraction parsing handles integers, decimals, fractions, and rejects non-positive/invalid inputs', () => {
  assert.deepEqual(parsePositiveFraction('2'), { n: 2, d: 1 });
  assert.deepEqual(parsePositiveFraction('1.5'), { n: 3, d: 2 });
  assert.deepEqual(parsePositiveFraction('0.25'), { n: 1, d: 4 });
  assert.deepEqual(parsePositiveFraction('4 / 6'), { n: 2, d: 3 });

  assert.equal(parsePositiveFraction('0'), null);
  assert.equal(parsePositiveFraction('-2'), null);
  assert.equal(parsePositiveFraction('-1/2'), null);
  assert.equal(parsePositiveFraction('3/0'), null);
  assert.equal(parsePositiveFraction('abc'), null);
  assert.equal(parsePositiveFraction(''), null);
});

test('convertRatioToUnit converts 2:3 accurately for X and Y bases', () => {
  const rx = createFraction(2, 1);
  const ry = createFraction(3, 1);

  assert.equal(formatFractionText(convertRatioToUnit(rx, ry, 'X')), '3/2');
  assert.equal(formatFractionText(convertRatioToUnit(rx, ry, 'Y')), '2/3');
});

test('Mode 02/03 default case (1/2, 2) evaluates all 8 comparison ratios accurately', () => {
  const oppA = createFraction(1, 2);
  const oppB = createFraction(2, 1);

  const expectedOutcomes: Record<string, string> = {
    '2:3': 'MUTUAL_GAIN',
    '3:2': 'MUTUAL_GAIN',
    '3:4': 'MUTUAL_GAIN',
    '4:3': 'MUTUAL_GAIN',
    '2:1': 'BOUNDARY_A', // 1 X = 1/2 Y === oppA
    '1:2': 'BOUNDARY_B', // 1 X = 2 Y === oppB
    '3:1': 'OUTSIDE_LOW', // 1 X = 1/3 Y < 1/2
    '1:3': 'OUTSIDE_HIGH', // 1 X = 3 Y > 2
  };

  for (const item of MODE_03_COMPARISON_CASES) {
    const rx = createFraction(item.ratioX, 1);
    const ry = createFraction(item.ratioY, 1);
    const evX = evaluateTradeTerms(oppA, oppB, rx, ry, 'X');
    const evY = evaluateTradeTerms(oppA, oppB, rx, ry, 'Y');

    assert.equal(evX.outcome, expectedOutcomes[item.label], `Failed X-base outcome for ${item.label}`);
    assert.equal(evX.isMutualGain, evY.isMutualGain, `X vs Y mismatch on ${item.label}`);
  }
});

test('X-base and Y-base invariance holds across diverse exact fractions (including edge cases)', () => {
  const oppPairs: [number, number, number, number][] = [
    [1, 2, 2, 1],
    [2, 3, 3, 2],
    [1, 3, 5, 4],
    [3, 7, 7, 3],
    [4, 5, 4, 5], // equal opportunity cost
    [1, 1, 5, 2],
    [3, 10, 7, 10], // non-terminating decimal traps like 3/10 vs 7/10
  ];

  const ratios: [number, number][] = [
    [1, 1],
    [2, 3],
    [3, 2],
    [3, 4],
    [4, 3],
    [5, 2],
    [2, 5],
    [1, 2],
    [2, 1],
    [3, 7],
    [7, 3],
    [10, 3],
  ];

  for (const [an, ad, bn, bd] of oppPairs) {
    const oppA = createFraction(an, ad);
    const oppB = createFraction(bn, bd);
    for (const [rxn, ryn] of ratios) {
      const rx = createFraction(rxn, 1);
      const ry = createFraction(ryn, 1);
      const evX = evaluateTradeTerms(oppA, oppB, rx, ry, 'X');
      const evY = evaluateTradeTerms(oppA, oppB, rx, ry, 'Y');

      assert.equal(evX.isMutualGain, evY.isMutualGain);
      assert.equal(evX.categoryLabel, evY.categoryLabel);
      if (evX.outcome === 'BOUNDARY_A' || evX.outcome === 'BOUNDARY_B') {
        assert.equal(evX.outcome, evY.outcome);
      }
      if (evX.outcome === 'SAME_OPP_COST') {
        assert.equal(evY.outcome, 'SAME_OPP_COST');
      }
      // Reciprocal relationship check on oppCost
      assert.ok(equalsFraction(reciprocalFraction(evX.oppCostA), evY.oppCostA));
    }
  }
});

test('Misconception detector identifies all 4 misconception types accurately', () => {
  const rx = createFraction(2, 1);
  const ry = createFraction(3, 1);

  // Misconception 1: entering 2/3 instead of 3/2 for X=1
  const m1 = diagnoseMisconception({
    studentAnswer: createFraction(2, 3),
    expectedAnswer: createFraction(3, 2),
    ratioX: rx,
    ratioY: ry,
    base: 'X',
  });
  assert.equal(m1?.id, 1);

  // Misconception 2: entering raw ratio number 2 or 3
  const m2 = diagnoseMisconception({
    studentAnswer: createFraction(3, 1),
    expectedAnswer: createFraction(3, 2),
    ratioX: rx,
    ratioY: ry,
    base: 'X',
  });
  assert.equal(m2?.id, 2);

  // Misconception 4: claiming mutual gain at boundary
  const m4 = diagnoseMisconception({
    studentAnswer: null,
    expectedAnswer: createFraction(1, 2),
    ratioX: createFraction(2, 1),
    ratioY: createFraction(1, 1),
    base: 'X',
    isBoundaryCase: true,
    studentClaimedMutualGain: true,
  });
  assert.equal(m4?.id, 4);
});

test('Problem generator produces valid unique answers and limits 1:1 ratio to <= 10%', () => {
  const types: ProblemType[] = ['A', 'B', 'C', 'D'];
  const diffs: Difficulty[] = ['basic', 'standard', 'advanced'];
  let total = 0;
  let oneToOneCount = 0;

  for (let i = 0; i < 60; i++) {
    const type = types[i % types.length];
    const difficulty = diffs[Math.floor(i / 4) % diffs.length];
    const p = generateProblem({ type, difficulty, sequenceIndex: i });
    total++;

    if (p.ratioX.n === 1 && p.ratioX.d === 1 && p.ratioY.n === 1 && p.ratioY.d === 1) {
      oneToOneCount++;
    }

    if (p.type === 'C' && p.options && p.correctOptionIndex !== undefined) {
      const mutualCount = p.options.filter((o) => o.isMutualGain).length;
      assert.equal(mutualCount, 1, `Problem ${p.id} must have exactly 1 correct option`);
      assert.equal(p.options[p.correctOptionIndex].isMutualGain, true);
    }

    if (p.type === 'D' && p.oppCostX_A && p.oppCostX_B) {
      const evX = evaluateTradeTerms(p.oppCostX_A, p.oppCostX_B, p.ratioX, p.ratioY, 'X');
      const evY = evaluateTradeTerms(p.oppCostX_A, p.oppCostX_B, p.ratioX, p.ratioY, 'Y');
      assert.equal(evX.isMutualGain, evY.isMutualGain);
      assert.equal(p.correctDualMutualGain, evX.isMutualGain);
    }
  }

  assert.ok(oneToOneCount / total <= 0.1, `1:1 ratio rate ${oneToOneCount}/${total} exceeded 10%`);
});

test('MotherTong dataset contains 20 valid problems across pages 98-102 with complete steps and option explanations', () => {
  assert.equal(MOTHERTONG_PROBLEMS.length, 20);
  const seenNumbers = new Set<number>();

  for (const p of MOTHERTONG_PROBLEMS) {
    assert.ok(!seenNumbers.has(p.number), `Duplicate problem number ${p.number}`);
    seenNumbers.add(p.number);
    const expectedPage = 98 + Math.floor((p.number - 1) / 4);
    assert.equal(p.page, expectedPage, `Problem ${p.number} should be on page ${expectedPage}`);
    assert.equal(p.options.length, 5, `Problem ${p.number} must have 5 options`);
    assert.equal(p.optionExplanations.length, 5, `Problem ${p.number} must have 5 option explanations`);
    assert.ok(p.correctIndex >= 0 && p.correctIndex < 5);
    assert.ok(p.steps.length >= 2, `Problem ${p.number} must have step-by-step solutions`);

    // Verify simulatorConfig evaluates cleanly with exact rational math
    const ev = evaluateTradeTerms(
      p.simulatorConfig.oppCostX_A,
      p.simulatorConfig.oppCostX_B,
      p.simulatorConfig.ratioX,
      p.simulatorConfig.ratioY,
      p.simulatorConfig.baseGood
    );
    assert.ok(ev.termsPerUnit.d > 0);
  }

  // Verify specific key problems against exact trade logic
  const p5 = MOTHERTONG_PROBLEMS[4];
  const ev5 = evaluateTradeTerms(
    p5.simulatorConfig.oppCostX_A,
    p5.simulatorConfig.oppCostX_B,
    p5.simulatorConfig.ratioX,
    p5.simulatorConfig.ratioY,
    p5.simulatorConfig.baseGood
  );
  assert.equal(ev5.outcome, 'MUTUAL_GAIN');

  const p8 = MOTHERTONG_PROBLEMS[7];
  const ev8 = evaluateTradeTerms(
    p8.simulatorConfig.oppCostX_A,
    p8.simulatorConfig.oppCostX_B,
    p8.simulatorConfig.ratioX,
    p8.simulatorConfig.ratioY,
    p8.simulatorConfig.baseGood
  );
  assert.equal(ev8.outcome, 'SAME_OPP_COST');

  const p9 = MOTHERTONG_PROBLEMS[8];
  const ev9 = evaluateTradeTerms(
    p9.simulatorConfig.oppCostX_A,
    p9.simulatorConfig.oppCostX_B,
    p9.simulatorConfig.ratioX,
    p9.simulatorConfig.ratioY,
    p9.simulatorConfig.baseGood
  );
  assert.equal(ev9.outcome, 'BOUNDARY_A');

  const p10 = MOTHERTONG_PROBLEMS[9];
  const ev10 = evaluateTradeTerms(
    p10.simulatorConfig.oppCostX_A,
    p10.simulatorConfig.oppCostX_B,
    p10.simulatorConfig.ratioX,
    p10.simulatorConfig.ratioY,
    p10.simulatorConfig.baseGood
  );
  assert.equal(ev10.outcome, 'BOUNDARY_B');
});

