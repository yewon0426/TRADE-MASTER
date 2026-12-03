import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import {
  Fraction,
  createFraction,
  equalsFraction,
  formatFractionText,
  parsePositiveFraction,
} from '../math/fraction';
import { GoodType, MODE_01_RATIOS, convertRatioToUnit } from '../math/tradeLogic';
import { CustomStackedFraction, FractionView, GoodLabel } from './MathDisplay';
import { ExchangeBlocks } from './ExchangeBlocks';

interface Mode01RatioUnderstandingProps {
  stepRevealMode: boolean;
  currentStep: number;
  hideAnswers: boolean;
  resetSignal: number;
}

export const Mode01RatioUnderstanding: React.FC<Mode01RatioUnderstandingProps> = ({
  stepRevealMode,
  currentStep,
  hideAnswers,
}) => {
  const [ratioX, setRatioX] = useState<Fraction>(createFraction(2, 1));
  const [ratioY, setRatioY] = useState<Fraction>(createFraction(3, 1));
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);
  const [customXInput, setCustomXInput] = useState<string>('2');
  const [customYInput, setCustomYInput] = useState<string>('3');
  const [customError, setCustomError] = useState<string | null>(null);

  const [baseGood, setBaseGood] = useState<GoodType>('X');
  const [divisorInput, setDivisorInput] = useState<string>('');
  const [divisorSolved, setDivisorSolved] = useState<boolean>(false);
  const [divisorFeedback, setDivisorFeedback] = useState<string | null>(null);

  // Highlight toggle in Step 3 for visual position mapping
  const [activeFormulaFocus, setActiveFormulaFocus] = useState<'X' | 'Y'>('X');

  const expectedDivisor = baseGood === 'X' ? ratioX : ratioY;
  const otherNumber = baseGood === 'X' ? ratioY : ratioX;
  const unitValue = useMemo(() => convertRatioToUnit(ratioX, ratioY, baseGood), [ratioX, ratioY, baseGood]);

  const ratioXText = formatFractionText(ratioX);
  const ratioYText = formatFractionText(ratioY);

  const isOneToOne = equalsFraction(ratioX, createFraction(1, 1)) && equalsFraction(ratioY, createFraction(1, 1));

  const handleSelectPreset = (rx: number, ry: number) => {
    setIsCustomMode(false);
    setCustomError(null);
    setRatioX(createFraction(rx, 1));
    setRatioY(createFraction(ry, 1));
    setCustomXInput(String(rx));
    setCustomYInput(String(ry));
    setDivisorInput('');
    setDivisorSolved(false);
    setDivisorFeedback(null);
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedX = parsePositiveFraction(customXInput);
    const parsedY = parsePositiveFraction(customYInput);
    if (!parsedX || !parsedY) {
      setCustomError('0보다 큰 양수(정수, 소수, 분수)만 입력할 수 있습니다.');
      return;
    }
    setCustomError(null);
    setRatioX(parsedX);
    setRatioY(parsedY);
    setDivisorInput('');
    setDivisorSolved(false);
    setDivisorFeedback(null);
  };

  const handleSelectBase = (g: GoodType) => {
    setBaseGood(g);
    setActiveFormulaFocus(g);
    setDivisorInput('');
    setDivisorSolved(false);
    setDivisorFeedback(null);
  };

  const verifyDivisor = (candidate: Fraction | null) => {
    if (!candidate) {
      setDivisorFeedback('0보다 큰 양수(예: 2 또는 3/2)를 입력해 주세요.');
      return;
    }
    if (equalsFraction(candidate, expectedDivisor)) {
      setDivisorSolved(true);
      setDivisorFeedback(null);
    } else if (equalsFraction(candidate, otherNumber) && !equalsFraction(expectedDivisor, otherNumber)) {
      setDivisorSolved(false);
      const targetLabel = baseGood === 'X' ? 'X재' : 'Y재';
      setDivisorFeedback(
        `${targetLabel}를 1개로 만들어야 하므로 ${targetLabel}의 숫자인 ${formatFractionText(expectedDivisor)}로 양쪽을 나누어야 합니다.`
      );
    } else {
      setDivisorSolved(false);
      const targetLabel = baseGood === 'X' ? 'X재' : 'Y재';
      setDivisorFeedback(
        `어떤 수를 자기 자신으로 나누면 1이 됩니다. ${targetLabel}의 수량(${formatFractionText(expectedDivisor)})으로 나누어 보세요.`
      );
    }
  };

  const choiceCandidates = useMemo(() => {
    const raw: Fraction[] = [expectedDivisor];
    if (!equalsFraction(otherNumber, expectedDivisor)) {
      raw.push(otherNumber);
    }
    const sum = createFraction(ratioX.n * ratioY.d + ratioY.n * ratioX.d, ratioX.d * ratioY.d);
    if (!raw.some((r) => equalsFraction(r, sum))) {
      raw.push(sum);
    }
    const one = createFraction(1, 1);
    if (!raw.some((r) => equalsFraction(r, one))) {
      raw.push(one);
    }
    // Sort deterministically by value so answer isn't always first
    return raw.sort((a, b) => a.n * b.d - b.n * a.d);
  }, [expectedDivisor, otherNumber, ratioX, ratioY]);

  const showStep1 = !stepRevealMode || currentStep >= 1;
  const showStep2 = !stepRevealMode || currentStep >= 2;
  const showStep3 = !stepRevealMode || currentStep >= 3;

  return (
    <div className="space-y-8">
      {/* Top Ratio Control & Visual Exchange Block */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 md:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-bold text-[#0F294A]">교환 비율의 의미와 재화 1개 기준 변환</h2>
            <p className="text-base text-slate-600 mt-1">
              교환 비율 <span className="font-math font-bold text-[#0F294A]">X재 : Y재 = {ratioXText} : {ratioYText}</span>는{' '}
              <span className="font-bold text-[#2563EB]">X재 {ratioXText}개</span>와{' '}
              <span className="font-bold text-[#0D9488]">Y재 {ratioYText}개</span>를 서로 바꾼다는 뜻입니다.
            </p>
          </div>
          {isOneToOne && (
            <span className="text-sm font-semibold text-slate-500">도입 예시 · 1:1 이후 다양한 비율을 탐구하세요</span>
          )}
        </div>

        {/* Preset Ratio Buttons */}
        <div className="flex flex-wrap items-center gap-2 mb-6" role="group" aria-label="교환 비율 선택">
          {MODE_01_RATIOS.map((item) => {
            const active =
              !isCustomMode &&
              equalsFraction(ratioX, createFraction(item.ratioX, 1)) &&
              equalsFraction(ratioY, createFraction(item.ratioY, 1));
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSelectPreset(item.ratioX, item.ratioY)}
                className={`px-3.5 py-2 rounded-lg text-sm font-math font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0F294A] text-white border-[#0F294A]'
                    : 'bg-slate-50 text-[#0F294A] border-slate-200 hover:bg-slate-100'
                }`}
              >
                {item.label}
                {item.label === '1:1' ? ' (도입)' : ''}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setIsCustomMode((v) => !v)}
            className={`px-3.5 py-2 rounded-lg text-sm font-bold border transition-colors cursor-pointer whitespace-nowrap ${
              isCustomMode
                ? 'bg-[#0F294A] text-white border-[#0F294A]'
                : 'bg-white text-[#0F294A] border-slate-300 hover:bg-slate-50'
            }`}
          >
            직접 입력
          </button>
        </div>

        {isCustomMode && (
          <form onSubmit={handleApplyCustom} className="mb-6 p-4 rounded-lg border border-slate-200 bg-slate-50 flex flex-wrap items-end gap-4">
            <div>
              <label htmlFor="m1-custom-x" className="block text-xs font-bold text-[#1D4ED8] mb-1">
                X재 비율 (양수)
              </label>
              <input
                id="m1-custom-x"
                type="text"
                value={customXInput}
                onChange={(e) => setCustomXInput(e.target.value)}
                placeholder="예: 2 또는 3/2"
                className="w-32 px-3 py-2 rounded-lg border border-slate-300 bg-white font-math font-bold text-[#0F294A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
            <span className="font-math text-xl font-bold text-slate-400 pb-2">:</span>
            <div>
              <label htmlFor="m1-custom-y" className="block text-xs font-bold text-[#0F766E] mb-1">
                Y재 비율 (양수)
              </label>
              <input
                id="m1-custom-y"
                type="text"
                value={customYInput}
                onChange={(e) => setCustomYInput(e.target.value)}
                placeholder="예: 3 또는 1.5"
                className="w-32 px-3 py-2 rounded-lg border border-slate-300 bg-white font-math font-bold text-[#0F294A] focus:outline-none focus:ring-2 focus:ring-[#0D9488]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0F294A] text-white text-sm font-bold hover:bg-[#1E3A5F] cursor-pointer"
            >
              적용하기
            </button>
            {customError && <p className="text-sm font-semibold text-rose-600">{customError}</p>}
          </form>
        )}

        <ExchangeBlocks xAmount={ratioX} yAmount={ratioY} highlightGood={baseGood} />
      </section>

      {/* STEP 1. 기준 재화 선택 */}
      {showStep1 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <p className="text-xs font-bold text-slate-500 tracking-wide">STEP 1</p>
              <h3 className="text-xl font-bold text-[#0F294A]">기준 재화 선택</h3>
            </div>
            <p className="text-sm text-slate-600">비교를 쉽게 하기 위해 한 재화의 수량을 <strong className="text-[#0F294A]">1개</strong>로 맞춥니다.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => handleSelectBase('X')}
              className={`flex items-center justify-between p-5 rounded-xl border-2 text-left transition-colors cursor-pointer ${
                baseGood === 'X'
                  ? 'border-[#2563EB] bg-blue-50/70'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <GoodLabel good="X" size="md" />
                  <span className="text-lg font-bold text-[#0F294A]">X재 1개 기준으로 바꾸기</span>
                </div>
                <p className="text-sm text-slate-600">X재 1개를 주면 Y재를 몇 개 받을 수 있는지 계산합니다.</p>
              </div>
              <span className="font-math text-lg font-bold text-[#2563EB] ml-4 whitespace-nowrap">1 : ?</span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectBase('Y')}
              className={`flex items-center justify-between p-5 rounded-xl border-2 text-left transition-colors cursor-pointer ${
                baseGood === 'Y'
                  ? 'border-[#0D9488] bg-teal-50/70'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <GoodLabel good="Y" size="md" />
                  <span className="text-lg font-bold text-[#0F294A]">Y재 1개 기준으로 바꾸기</span>
                </div>
                <p className="text-sm text-slate-600">Y재 1개를 주면 X재를 몇 개 받을 수 있는지 계산합니다.</p>
              </div>
              <span className="font-math text-lg font-bold text-[#0D9488] ml-4 whitespace-nowrap">? : 1</span>
            </button>
          </div>
        </section>
      )}

      {/* STEP 2. 무엇으로 나눌까? */}
      {showStep2 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 md:p-8">
          <div className="mb-6">
            <p className="text-xs font-bold text-slate-500 tracking-wide">STEP 2</p>
            <h3 className="text-xl font-bold text-[#0F294A]">무엇으로 나눌까?</h3>
          </div>

          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 mb-6">
            <p className="text-xl md:text-2xl font-bold text-[#0F294A] leading-snug">
              “
              <span className={baseGood === 'X' ? 'text-[#2563EB]' : 'text-[#0D9488]'}>
                {baseGood === 'X' ? 'X재' : 'Y재'} {formatFractionText(expectedDivisor)}개
              </span>
              를 <span className="underline decoration-2 underline-offset-4">1개</span>로 만들려면 얼마로 나누어야 할까요?”
            </p>

            {/* Quick Choice Buttons + Direct Input */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {choiceCandidates.map((cand) => {
                  const label = formatFractionText(cand);
                  const isSelectedCorrect = divisorSolved && equalsFraction(cand, expectedDivisor);
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => {
                        setDivisorInput(label);
                        verifyDivisor(cand);
                      }}
                      className={`min-w-[64px] px-4 py-2.5 rounded-lg border-2 font-math text-lg font-bold transition-colors cursor-pointer ${
                        isSelectedCorrect
                          ? 'bg-[#0F294A] text-white border-[#0F294A]'
                          : 'bg-white text-[#0F294A] border-slate-300 hover:border-[#0F294A]'
                      }`}
                    >
                      ÷ {label}
                    </button>
                  );
                })}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  verifyDivisor(parsePositiveFraction(divisorInput));
                }}
                className="flex items-center gap-2 ml-auto"
              >
                <label htmlFor="m1-divisor-input" className="text-sm font-semibold text-slate-600 whitespace-nowrap">
                  직접 입력:
                </label>
                <input
                  id="m1-divisor-input"
                  type="text"
                  value={divisorInput}
                  onChange={(e) => setDivisorInput(e.target.value)}
                  placeholder="숫자"
                  className="w-24 px-3 py-2 rounded-lg border border-slate-300 bg-white font-math font-bold text-center text-[#0F294A]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#0F294A] text-white text-sm font-bold hover:bg-[#1E3A5F] cursor-pointer whitespace-nowrap"
                >
                  확인
                </button>
              </form>
            </div>

            {divisorFeedback && (
              <div className="mt-4 flex items-start gap-2.5 p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-900">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
                <p className="text-base font-semibold">{divisorFeedback}</p>
              </div>
            )}
          </div>

          {/* Division Animation & Conclusion (hidden if hideAnswers is active and not yet solved, or revealed when solved and not hidden) */}
          {hideAnswers ? (
            <div className="p-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center text-slate-500 font-semibold">
              정답 및 해설 숨기기 모드가 켜져 있습니다. 상단 도구 모음에서 해제하면 변환 수식이 표시됩니다.
            </div>
          ) : divisorSolved ? (
            <div className="space-y-6 animate-[fadeIn_200ms_ease-out]" data-testid="step2-solution">
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-base">
                <CheckCircle2 className="w-5 h-5" />
                <span>정확합니다! 비율의 양쪽을 똑같이 {formatFractionText(expectedDivisor)}로 나눕니다.</span>
              </div>

              {/* Textbook equation flow */}
              <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 p-6 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-2">
                  <FractionView fraction={ratioX} color="blue" size="2xl" />
                  <span className="font-math text-3xl font-bold text-slate-400">:</span>
                  <FractionView fraction={ratioY} color="teal" size="2xl" />
                </div>

                <ArrowRight className="w-7 h-7 text-[#0F294A]" aria-hidden="true" />

                <div className="flex items-center gap-2 font-math text-xl md:text-2xl font-bold text-[#0F294A]">
                  <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-200">
                    (<span className="text-[#2563EB]">{ratioXText}</span> ÷{' '}
                    <span className={baseGood === 'X' ? 'text-[#2563EB] underline' : 'text-[#0D9488] underline'}>
                      {formatFractionText(expectedDivisor)}
                    </span>
                    )
                  </span>
                  <span className="text-slate-400">:</span>
                  <span className="px-3 py-1.5 rounded-lg bg-white border border-slate-200">
                    (<span className="text-[#0D9488]">{ratioYText}</span> ÷{' '}
                    <span className={baseGood === 'X' ? 'text-[#2563EB] underline' : 'text-[#0D9488] underline'}>
                      {formatFractionText(expectedDivisor)}
                    </span>
                    )
                  </span>
                </div>

                <ArrowRight className="w-7 h-7 text-[#0F294A]" aria-hidden="true" />

                <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-white border-2 border-[#0F294A]">
                  {baseGood === 'X' ? (
                    <>
                      <FractionView fraction={createFraction(1, 1)} color="blue" size="2xl" />
                      <span className="font-math text-3xl font-bold text-slate-400">:</span>
                      <FractionView fraction={unitValue} color="teal" numColor="teal" denColor="blue" size="2xl" />
                    </>
                  ) : (
                    <>
                      <FractionView fraction={unitValue} color="blue" numColor="blue" denColor="teal" size="2xl" />
                      <span className="font-math text-3xl font-bold text-slate-400">:</span>
                      <FractionView fraction={createFraction(1, 1)} color="teal" size="2xl" />
                    </>
                  )}
                </div>
              </div>

              {/* Large classroom takeaway */}
              <div className="p-6 rounded-xl bg-[#0F294A] text-white text-center">
                <p className="text-2xl md:text-3xl font-bold tracking-tight flex flex-wrap items-center justify-center gap-2">
                  <span className={baseGood === 'X' ? 'text-blue-300' : 'text-teal-300'}>
                    {baseGood === 'X' ? 'X재 1개' : 'Y재 1개'}
                  </span>
                  <span>를 주면</span>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white ${baseGood === 'X' ? 'text-[#0F766E]' : 'text-[#1D4ED8]'}`}>
                    <span>{baseGood === 'X' ? 'Y재' : 'X재'}</span>
                    <FractionView
                      fraction={unitValue}
                      color={baseGood === 'X' ? 'teal' : 'blue'}
                      size="xl"
                    />
                    <span>개</span>
                  </span>
                  <span>를 받을 수 있다.</span>
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">위에서 나눌 숫자를 선택하거나 직접 입력하면 변환 과정이 펼쳐집니다.</p>
          )}
        </section>
      )}

      {/* STEP 3. 핵심 공식 발견하기 */}
      {showStep3 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold text-slate-500 tracking-wide">STEP 3</p>
              <h3 className="text-xl font-bold text-[#0F294A]">핵심 공식 발견하기</h3>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100">
              <button
                type="button"
                onClick={() => setActiveFormulaFocus('X')}
                className={`px-3 py-1.5 rounded-md text-sm font-bold cursor-pointer transition-colors ${
                  activeFormulaFocus === 'X' ? 'bg-white text-[#2563EB] shadow-xs' : 'text-slate-600'
                }`}
              >
                X재 1개 기준 보기
              </button>
              <button
                type="button"
                onClick={() => setActiveFormulaFocus('Y')}
                className={`px-3 py-1.5 rounded-md text-sm font-bold cursor-pointer transition-colors ${
                  activeFormulaFocus === 'Y' ? 'bg-white text-[#0D9488] shadow-xs' : 'text-slate-600'
                }`}
              >
                Y재 1개 기준 보기
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Visual Position Mapping */}
            <div className="lg:col-span-7 p-6 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-center">
              <div className="flex flex-wrap items-center justify-center gap-6 md:gap-10">
                {/* Original a : b */}
                <div className="flex flex-col items-center gap-2">
                  <span className="text-xs font-bold text-slate-500">원래 교환 비율 (X : Y)</span>
                  <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-white border border-slate-200">
                    <span
                      className={`font-math text-4xl font-extrabold px-2.5 py-1 rounded-lg transition-transform duration-200 ${
                        activeFormulaFocus === 'X'
                          ? 'bg-blue-100 text-[#2563EB] ring-2 ring-[#2563EB] scale-105'
                          : 'text-[#2563EB]'
                      }`}
                    >
                      a
                    </span>
                    <span className="font-math text-3xl font-bold text-slate-400">:</span>
                    <span
                      className={`font-math text-4xl font-extrabold px-2.5 py-1 rounded-lg transition-transform duration-200 ${
                        activeFormulaFocus === 'Y'
                          ? 'bg-teal-100 text-[#0D9488] ring-2 ring-[#0D9488] scale-105'
                          : 'text-[#0D9488]'
                      }`}
                    >
                      b
                    </span>
                  </div>
                  <span className="text-xs font-math text-slate-500">
                    (현재 예시: {ratioXText} : {ratioYText})
                  </span>
                </div>

                <ArrowRight className="w-8 h-8 text-[#0F294A]" aria-hidden="true" />

                {/* Both formulas side by side */}
                <div className="grid grid-cols-2 gap-4">
                  <div
                    className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all duration-200 ${
                      activeFormulaFocus === 'X'
                        ? 'border-[#2563EB] bg-white shadow-sm scale-[1.03]'
                        : 'border-slate-200 bg-white/70 opacity-75'
                    }`}
                  >
                    <span className="text-sm font-bold text-[#2563EB]">X재 1개 기준</span>
                    <CustomStackedFraction
                      numerator={<span className="text-[#0D9488] px-2 py-0.5 rounded bg-teal-50">b</span>}
                      denominator={<span className="text-[#2563EB] px-2 py-0.5 rounded bg-blue-100">a</span>}
                      size="2xl"
                    />
                    <span className="text-xs text-slate-600 text-center">X의 숫자 a가 분모로!</span>
                  </div>

                  <div
                    className={`p-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all duration-200 ${
                      activeFormulaFocus === 'Y'
                        ? 'border-[#0D9488] bg-white shadow-sm scale-[1.03]'
                        : 'border-slate-200 bg-white/70 opacity-75'
                    }`}
                  >
                    <span className="text-sm font-bold text-[#0D9488]">Y재 1개 기준</span>
                    <CustomStackedFraction
                      numerator={<span className="text-[#2563EB] px-2 py-0.5 rounded bg-blue-50">a</span>}
                      denominator={<span className="text-[#0D9488] px-2 py-0.5 rounded bg-teal-100">b</span>}
                      size="2xl"
                    />
                    <span className="text-xs text-slate-600 text-center">Y의 숫자 b가 분모로!</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Core Memory Phrases */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4">
              <div className="p-6 rounded-xl bg-[#0F294A] text-white flex-1 flex flex-col justify-center">
                <div className="flex items-center gap-2 text-blue-300 text-sm font-bold mb-2">
                  <Sparkles className="w-4 h-4" />
                  <span>핵심 기억 문구</span>
                </div>
                <p className="text-2xl md:text-3xl font-extrabold leading-snug text-balance">
                  “1개로 만들고 싶은 재화의 숫자가 분모!”
                </p>
              </div>

              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50">
                <p className="text-base md:text-lg font-bold text-[#0F294A] leading-relaxed">
                  “X재든 Y재든 계산하기 편한 재화 하나만 선택하면 된다.”
                </p>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
