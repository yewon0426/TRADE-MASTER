import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff, RotateCcw } from 'lucide-react';
import {
  Fraction,
  createFraction,
  formatFractionText,
  parsePositiveFraction,
  reciprocalFraction,
} from '../math/fraction';
import { MotherTongSimulatorConfig } from '../math/motherTongProblems';
import {
  GoodType,
  MODE_03_COMPARISON_CASES,
  evaluateTradeTerms,
} from '../math/tradeLogic';
import { ExchangeBlocks } from './ExchangeBlocks';
import { FractionView, GoodLabel } from './MathDisplay';
import { NumberLine } from './NumberLine';

export interface SandboxExternalPreset {
  config: MotherTongSimulatorConfig;
  fromProblemNumber: number;
  nonce: number;
}

interface Mode03SandboxProps {
  hideAnswers: boolean;
  externalPreset?: SandboxExternalPreset | null;
  onReturnToMotherTong?: (problemNumber: number) => void;
}

export const Mode03Sandbox: React.FC<Mode03SandboxProps> = ({
  hideAnswers,
  externalPreset = null,
  onReturnToMotherTong,
}) => {
  const [oppAInput, setOppAInput] = useState<string>('1/2');
  const [oppBInput, setOppBInput] = useState<string>('2');
  const [oppCostA, setOppCostA] = useState<Fraction>(createFraction(1, 2));
  const [oppCostB, setOppCostB] = useState<Fraction>(createFraction(2, 1));
  const [oppAError, setOppAError] = useState<string | null>(null);
  const [oppBError, setOppBError] = useState<string | null>(null);

  const [ratioXInput, setRatioXInput] = useState<string>('2');
  const [ratioYInput, setRatioYInput] = useState<string>('3');
  const [ratioX, setRatioX] = useState<Fraction>(createFraction(2, 1));
  const [ratioY, setRatioY] = useState<Fraction>(createFraction(3, 1));
  const [ratioError, setRatioError] = useState<string | null>(null);

  const [baseGood, setBaseGood] = useState<GoodType>('X');

  // Prediction-first state for comparison buttons
  const [predictMode, setPredictMode] = useState<boolean>(true);
  const [verdictRevealed, setVerdictRevealed] = useState<boolean>(false);
  const [activeComparisonLabel, setActiveComparisonLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!externalPreset) return;
    const { config } = externalPreset;
    setOppAInput(formatFractionText(config.oppCostX_A));
    setOppBInput(formatFractionText(config.oppCostX_B));
    setOppCostA(config.oppCostX_A);
    setOppCostB(config.oppCostX_B);
    setOppAError(null);
    setOppBError(null);
    setRatioXInput(formatFractionText(config.ratioX));
    setRatioYInput(formatFractionText(config.ratioY));
    setRatioX(config.ratioX);
    setRatioY(config.ratioY);
    setRatioError(null);
    setBaseGood(config.baseGood);
    setActiveComparisonLabel(null);
    setVerdictRevealed(true);
  }, [externalPreset]);

  const oppCostY_A = useMemo(() => reciprocalFraction(oppCostA), [oppCostA]);
  const oppCostY_B = useMemo(() => reciprocalFraction(oppCostB), [oppCostB]);

  const evaluation = useMemo(
    () => evaluateTradeTerms(oppCostA, oppCostB, ratioX, ratioY, baseGood),
    [oppCostA, oppCostB, ratioX, ratioY, baseGood]
  );

  const handleOppAChange = (val: string) => {
    setOppAInput(val);
    const parsed = parsePositiveFraction(val);
    if (!parsed) {
      setOppAError('0보다 큰 양수(정수, 소수, 분수)를 입력하세요.');
      return;
    }
    setOppAError(null);
    setOppCostA(parsed);
  };

  const handleOppBChange = (val: string) => {
    setOppBInput(val);
    const parsed = parsePositiveFraction(val);
    if (!parsed) {
      setOppBError('0보다 큰 양수(정수, 소수, 분수)를 입력하세요.');
      return;
    }
    setOppBError(null);
    setOppCostB(parsed);
  };

  const applyRatio = (rxStr: string, ryStr: string) => {
    setRatioXInput(rxStr);
    setRatioYInput(ryStr);
    const px = parsePositiveFraction(rxStr);
    const py = parsePositiveFraction(ryStr);
    if (!px || !py) {
      setRatioError('교환 비율은 양수만 입력할 수 있습니다.');
      return;
    }
    setRatioError(null);
    setRatioX(px);
    setRatioY(py);
  };

  const handleSelectComparisonCase = (rx: number, ry: number, label: string) => {
    // Comparison cases correspond to the default example (갑국 X=1/2, 을국 X=2)
    setOppAInput('1/2');
    setOppBInput('2');
    setOppCostA(createFraction(1, 2));
    setOppCostB(createFraction(2, 1));
    setOppAError(null);
    setOppBError(null);
    setActiveComparisonLabel(label);
    applyRatio(String(rx), String(ry));
    if (predictMode) {
      setVerdictRevealed(false);
    } else {
      setVerdictRevealed(true);
    }
  };

  const handleResetToDefault = () => {
    setOppAInput('1/2');
    setOppBInput('2');
    setOppCostA(createFraction(1, 2));
    setOppCostB(createFraction(2, 1));
    setOppAError(null);
    setOppBError(null);
    setRatioXInput('2');
    setRatioYInput('3');
    setRatioX(createFraction(2, 1));
    setRatioY(createFraction(3, 1));
    setRatioError(null);
    setBaseGood('X');
    setActiveComparisonLabel(null);
    setVerdictRevealed(false);
  };

  const effectiveHideVerdict = hideAnswers || (predictMode && !verdictRevealed);

  return (
    <div className="space-y-6">
      {externalPreset && (
        <div
          className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
          data-testid="sandbox-linked-banner"
        >
          <div className="text-sm font-bold text-[#0F294A]">
            마더텅 실전 문제 <span className="text-[#2563EB]">{externalPreset.fromProblemNumber}번</span> 조건이 시뮬레이터에 연동되었습니다
            <span className="font-medium text-slate-600 ml-2">({externalPreset.config.description})</span>
          </div>
          {onReturnToMotherTong && (
            <button
              type="button"
              onClick={() => onReturnToMotherTong(externalPreset.fromProblemNumber)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0F294A] text-white text-xs font-bold hover:bg-[#1E3A5F] cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>마더텅 {externalPreset.fromProblemNumber}번으로 돌아가기</span>
            </button>
          )}
        </div>
      )}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Control Deck */}
        <aside className="xl:col-span-4 rounded-xl border border-slate-200 bg-white p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-[#0F294A]">자유 실험실 변수 설정</h2>
              <p className="text-xs text-slate-500 mt-0.5">정수, 소수(1.5), 분수(2/3) 모두 입력 가능</p>
            </div>
            <button
              type="button"
              onClick={handleResetToDefault}
              className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 hover:text-[#0F294A] px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>기본 예시</span>
            </button>
          </div>

          {/* Opportunity Costs */}
          <div className="space-y-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="s3-opp-a" className="text-sm font-bold text-[#0F294A]">
                  갑국 X재 1개 기회비용 (Y재)
                </label>
                <span className="text-xs font-semibold text-[#0F766E]">
                  Y재 1개 = X재 {formatFractionText(oppCostY_A)}개 (자동)
                </span>
              </div>
              <input
                id="s3-opp-a"
                type="text"
                value={oppAInput}
                onChange={(e) => handleOppAChange(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white font-math text-lg font-bold text-[#0F294A]"
              />
              {oppAError && <p className="text-xs font-semibold text-rose-600">{oppAError}</p>}
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="s3-opp-b" className="text-sm font-bold text-[#0F294A]">
                  을국 X재 1개 기회비용 (Y재)
                </label>
                <span className="text-xs font-semibold text-[#0F766E]">
                  Y재 1개 = X재 {formatFractionText(oppCostY_B)}개 (자동)
                </span>
              </div>
              <input
                id="s3-opp-b"
                type="text"
                value={oppBInput}
                onChange={(e) => handleOppBChange(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white font-math text-lg font-bold text-[#0F294A]"
              />
              {oppBError && <p className="text-xs font-semibold text-rose-600">{oppBError}</p>}
            </div>
          </div>

          {/* Exchange Ratio Controls (Inputs + Sliders) */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#0F294A]">교환 비율 (X재 : Y재)</span>
              <span className="font-math text-base font-bold text-[#0F294A]">
                {formatFractionText(ratioX)} : {formatFractionText(ratioY)}
              </span>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
              <div>
                <label htmlFor="s3-rx-input" className="block text-xs font-bold text-[#1D4ED8] mb-1">
                  X재
                </label>
                <input
                  id="s3-rx-input"
                  type="text"
                  value={ratioXInput}
                  onChange={(e) => applyRatio(e.target.value, ratioYInput)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-math text-lg font-bold text-center text-[#1D4ED8]"
                />
              </div>
              <span className="font-math text-xl font-bold text-slate-400 pt-5">:</span>
              <div>
                <label htmlFor="s3-ry-input" className="block text-xs font-bold text-[#0F766E] mb-1">
                  Y재
                </label>
                <input
                  id="s3-ry-input"
                  type="text"
                  value={ratioYInput}
                  onChange={(e) => applyRatio(ratioXInput, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white font-math text-lg font-bold text-center text-[#0F766E]"
                />
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <div className="flex justify-between text-xs font-semibold text-[#1D4ED8] mb-1">
                  <label htmlFor="s3-rx-slider">X재 수량 슬라이더</label>
                  <span className="font-math">{ratioXInput}</span>
                </div>
                <input
                  id="s3-rx-slider"
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={Math.min(10, Math.max(1, Math.round(ratioX.n / ratioX.d)))}
                  onChange={(e) => applyRatio(e.target.value, ratioYInput)}
                  className="w-full accent-[#2563EB] cursor-pointer"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold text-[#0F766E] mb-1">
                  <label htmlFor="s3-ry-slider">Y재 수량 슬라이더</label>
                  <span className="font-math">{ratioYInput}</span>
                </div>
                <input
                  id="s3-ry-slider"
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  value={Math.min(10, Math.max(1, Math.round(ratioY.n / ratioY.d)))}
                  onChange={(e) => applyRatio(ratioXInput, e.target.value)}
                  className="w-full accent-[#0D9488] cursor-pointer"
                />
              </div>
            </div>
            {ratioError && <p className="text-xs font-semibold text-rose-600">{ratioError}</p>}
          </div>

          {/* Base Good Toggle */}
          <div>
            <p className="text-sm font-bold text-[#0F294A] mb-2">기준 재화</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setBaseGood('X')}
                className={`py-2.5 px-3 rounded-lg border-2 font-bold text-sm cursor-pointer transition-colors ${
                  baseGood === 'X'
                    ? 'border-[#2563EB] bg-blue-50 text-[#1D4ED8]'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                X재 1개 기준
              </button>
              <button
                type="button"
                onClick={() => setBaseGood('Y')}
                className={`py-2.5 px-3 rounded-lg border-2 font-bold text-sm cursor-pointer transition-colors ${
                  baseGood === 'Y'
                    ? 'border-[#0D9488] bg-teal-50 text-[#0F766E]'
                    : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                Y재 1개 기준
              </button>
            </div>
          </div>
        </aside>

        {/* Right Real-Time Stage */}
        <div className="xl:col-span-8 space-y-6">
          {/* 1. Blocks & Unit Conversion Equation */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <GoodLabel good={baseGood} />
                <h3 className="text-lg font-bold text-[#0F294A]">실시간 교환 블록 및 단위 변환</h3>
              </div>
              <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-slate-50 border border-slate-200">
                <span className="font-math text-lg font-bold text-[#0F294A]">
                  {formatFractionText(ratioX)} : {formatFractionText(ratioY)}
                </span>
                <ArrowRight className="w-5 h-5 text-[#0F294A]" aria-hidden="true" />
                <span className="text-base font-bold text-[#0F294A] inline-flex items-center gap-1.5">
                  <span className={baseGood === 'X' ? 'text-[#2563EB]' : 'text-[#0D9488]'}>
                    {baseGood === 'X' ? 'X재 1개' : 'Y재 1개'}
                  </span>
                  <span>= {baseGood === 'X' ? 'Y재' : 'X재'}</span>
                  <FractionView
                    fraction={evaluation.termsPerUnit}
                    color={baseGood === 'X' ? 'teal' : 'blue'}
                    size="lg"
                  />
                  <span>개</span>
                </span>
              </div>
            </div>

            <ExchangeBlocks xAmount={ratioX} yAmount={ratioY} compact highlightGood={baseGood} />
          </section>

          {/* 2. Number Line */}
          <NumberLine evaluation={evaluation} hideVerdict={effectiveHideVerdict} />

          {/* 3. Verdict & Inequality Card */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <h3 className="text-lg font-bold text-[#0F294A]">교역 조건 부등식 및 교역 이익 판정</h3>
              <button
                type="button"
                onClick={() => setPredictMode((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-slate-300 bg-slate-50 text-[#0F294A] hover:bg-slate-100 cursor-pointer"
              >
                {predictMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{predictMode ? '학생 예상 모드 켜짐' : '즉시 판정 모드'}</span>
              </button>
            </div>

            {effectiveHideVerdict ? (
              <div className="p-6 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <p className="text-base font-bold text-[#0F294A]">
                    수직선과 변환 수식을 보고 양국 모두 이익을 얻을 수 있는지 먼저 예상해 보세요.
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    예상이 끝난 뒤 오른쪽 버튼을 누르면 판정 결과와 이유를 확인할 수 있습니다.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setVerdictRevealed(true)}
                  disabled={hideAnswers}
                  className="px-5 py-3 rounded-lg bg-[#0F294A] text-white font-bold text-sm hover:bg-[#1E3A5F] disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                >
                  판정 결과 공개
                </button>
              </div>
            ) : (
              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-2" data-testid="sandbox-verdict">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-bold text-slate-500">[{evaluation.categoryLabel}]</span>
                  <span className="text-xl font-extrabold text-[#0F294A]">{evaluation.headline}</span>
                </div>
                <p className="text-base text-slate-700 leading-relaxed">{evaluation.explanation}</p>
              </div>
            )}
          </section>

          {/* 4. Default Example Comparison Buttons (Hidden verdict until clicked!) */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#0F294A]">교환 비율 비교 실험 버튼</h3>
                <p className="text-sm text-slate-600">
                  비율 버튼을 누르면 판정 결과는 숨겨집니다. 학생이 먼저 예상한 뒤 ‘판정 결과 공개’로 확인하세요.
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                기본 예시(갑국 X=1/2, 을국 X=2) 기준
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {MODE_03_COMPARISON_CASES.map((item) => {
                const isSelected = activeComparisonLabel === item.label;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleSelectComparisonCase(item.ratioX, item.ratioY, item.label)}
                    className={`p-3.5 rounded-xl border-2 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#0F294A] bg-slate-100'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="font-math text-xl font-extrabold text-[#0F294A]">{item.label}</div>
                    <div className="text-xs font-semibold text-slate-500 mt-1">
                      {isSelected && verdictRevealed && !hideAnswers
                        ? item.expectedSummary
                        : '클릭 후 결과 예상'}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
