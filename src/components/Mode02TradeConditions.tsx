import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, AlertTriangle, XCircle, MinusCircle } from 'lucide-react';
import { createFraction, formatFractionText } from '../math/fraction';
import { GoodType, MODE_01_RATIOS, evaluateTradeTerms } from '../math/tradeLogic';
import { FractionView, GoodLabel } from './MathDisplay';
import { NumberLine } from './NumberLine';

interface Mode02TradeConditionsProps {
  stepRevealMode: boolean;
  currentStep: number;
  hideAnswers: boolean;
}

export const Mode02TradeConditions: React.FC<Mode02TradeConditionsProps> = ({
  stepRevealMode,
  currentStep,
  hideAnswers,
}) => {
  // Default textbook table: 갑국 (X: 1/2, Y: 2), 을국 (X: 2, Y: 1/2), ratio 2:3
  const oppCostX_A = createFraction(1, 2);
  const oppCostX_B = createFraction(2, 1);
  const oppCostY_A = createFraction(2, 1);
  const oppCostY_B = createFraction(1, 2);

  const [baseGood, setBaseGood] = useState<GoodType>('X');
  const [ratioXNum, setRatioXNum] = useState<number>(2);
  const [ratioYNum, setRatioYNum] = useState<number>(3);

  const ratioX = useMemo(() => createFraction(ratioXNum, 1), [ratioXNum]);
  const ratioY = useMemo(() => createFraction(ratioYNum, 1), [ratioYNum]);

  const evaluation = useMemo(
    () => evaluateTradeTerms(oppCostX_A, oppCostX_B, ratioX, ratioY, baseGood),
    [oppCostX_A, oppCostX_B, ratioX, ratioY, baseGood]
  );

  const showStep1 = !stepRevealMode || currentStep >= 1;
  const showStep2 = !stepRevealMode || currentStep >= 2;
  const showStep3 = !stepRevealMode || currentStep >= 3;
  const showStep4 = !stepRevealMode || currentStep >= 4;

  const verdictOptions = [
    {
      key: 'MUTUAL_GAIN',
      title: '범위 내부',
      desc: '양국 모두 교역 이익 발생',
      icon: <CheckCircle2 className="w-5 h-5" />,
      activeCls: 'border-emerald-500 bg-emerald-50 text-emerald-900',
      matches: evaluation.outcome === 'MUTUAL_GAIN',
    },
    {
      key: 'BOUNDARY',
      title: '범위 경계',
      desc: '한 국가의 교역 이익이 0',
      icon: <AlertTriangle className="w-5 h-5" />,
      activeCls: 'border-amber-500 bg-amber-50 text-amber-900',
      matches: evaluation.outcome === 'BOUNDARY_A' || evaluation.outcome === 'BOUNDARY_B',
    },
    {
      key: 'OUTSIDE',
      title: '범위 외부',
      desc: '양국 모두 교역 이익을 얻는 조건 불충족',
      icon: <XCircle className="w-5 h-5" />,
      activeCls: 'border-rose-500 bg-rose-50 text-rose-900',
      matches: evaluation.outcome === 'OUTSIDE_LOW' || evaluation.outcome === 'OUTSIDE_HIGH',
    },
    {
      key: 'SAME',
      title: '양국 기회비용 동일',
      desc: '비교 우위의 차이에 따른 교역 이익 없음',
      icon: <MinusCircle className="w-5 h-5" />,
      activeCls: 'border-slate-500 bg-slate-100 text-slate-900',
      matches: evaluation.outcome === 'SAME_OPP_COST',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Default Opportunity Cost Table & Ratio Selector */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#0F294A]">교역 조건 판단하기</h2>
            <p className="text-base text-slate-600 mt-1">
              이미 계산된 양국의 기회비용 표를 보고, 기준 재화 하나를 골라 교환 비율과 비교해 봅시다.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-slate-600 mr-1">교환 비율(X:Y):</span>
            {MODE_01_RATIOS.filter((r) => r.label !== '1:1').slice(0, 7).map((r) => {
              const active = r.ratioX === ratioXNum && r.ratioY === ratioYNum;
              return (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => {
                    setRatioXNum(r.ratioX);
                    setRatioYNum(r.ratioY);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-math text-sm font-bold border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0F294A] text-white border-[#0F294A]'
                      : 'bg-slate-50 text-[#0F294A] border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Opportunity Cost Table with Dynamic Column Focus */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center rounded-xl overflow-hidden border border-slate-200">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="py-4 px-5 text-base font-bold text-[#0F294A] w-1/5">구분</th>
                <th
                  className={`py-4 px-5 text-base font-bold transition-opacity duration-200 w-2/5 ${
                    baseGood === 'X' ? 'bg-blue-50/80 text-[#1D4ED8]' : 'opacity-35 text-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <GoodLabel good="X" />
                    <span>X재 1개 생산의 기회비용</span>
                  </div>
                </th>
                <th
                  className={`py-4 px-5 text-base font-bold transition-opacity duration-200 w-2/5 ${
                    baseGood === 'Y' ? 'bg-teal-50/80 text-[#0F766E]' : 'opacity-35 text-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <GoodLabel good="Y" />
                    <span>Y재 1개 생산의 기회비용</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-lg font-semibold">
              <tr>
                <td className="py-5 px-5 font-bold text-[#0F294A] bg-slate-50/40">갑국</td>
                <td
                  data-testid="opp-table-x-a"
                  className={`py-5 px-5 transition-opacity duration-200 ${
                    baseGood === 'X' ? 'bg-blue-50/40 opacity-100' : 'opacity-30'
                  }`}
                >
                  <div className="inline-flex items-center gap-2">
                    <span className="text-[#0F766E]">Y재</span>
                    <FractionView fraction={oppCostX_A} color="teal" size="xl" />
                    <span>개</span>
                  </div>
                </td>
                <td
                  data-testid="opp-table-y-a"
                  className={`py-5 px-5 transition-opacity duration-200 ${
                    baseGood === 'Y' ? 'bg-teal-50/40 opacity-100' : 'opacity-30'
                  }`}
                >
                  <div className="inline-flex items-center gap-2">
                    <span className="text-[#1D4ED8]">X재</span>
                    <FractionView fraction={oppCostY_A} color="blue" size="xl" />
                    <span>개</span>
                  </div>
                </td>
              </tr>
              <tr>
                <td className="py-5 px-5 font-bold text-[#0F294A] bg-slate-50/40">을국</td>
                <td
                  data-testid="opp-table-x-b"
                  className={`py-5 px-5 transition-opacity duration-200 ${
                    baseGood === 'X' ? 'bg-blue-50/40 opacity-100' : 'opacity-30'
                  }`}
                >
                  <div className="inline-flex items-center gap-2">
                    <span className="text-[#0F766E]">Y재</span>
                    <FractionView fraction={oppCostX_B} color="teal" size="xl" />
                    <span>개</span>
                  </div>
                </td>
                <td
                  data-testid="opp-table-y-b"
                  className={`py-5 px-5 transition-opacity duration-200 ${
                    baseGood === 'Y' ? 'bg-teal-50/40 opacity-100' : 'opacity-30'
                  }`}
                >
                  <div className="inline-flex items-center gap-2">
                    <span className="text-[#1D4ED8]">X재</span>
                    <FractionView fraction={oppCostY_B} color="blue" size="xl" />
                    <span>개</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* STEP 1 & STEP 2 Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {showStep1 && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 tracking-wide">STEP 1</p>
              <h3 className="text-xl font-bold text-[#0F294A] mb-2">기준 통일하기</h3>
              <p className="text-sm text-slate-600 mb-5">
                두 재화의 기회비용을 모두 비교할 필요 없이, <strong className="text-[#0F294A]">하나의 재화</strong>만 선택해 비교합니다.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBaseGood('X')}
                className={`p-4 rounded-xl border-2 font-bold text-base transition-colors cursor-pointer ${
                  baseGood === 'X'
                    ? 'border-[#2563EB] bg-blue-50 text-[#1D4ED8]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                X재 기준 선택
              </button>
              <button
                type="button"
                onClick={() => setBaseGood('Y')}
                className={`p-4 rounded-xl border-2 font-bold text-base transition-colors cursor-pointer ${
                  baseGood === 'Y'
                    ? 'border-[#0D9488] bg-teal-50 text-[#0F766E]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                Y재 기준 선택
              </button>
            </div>
          </section>
        )}

        {showStep2 && (
          <section className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold text-slate-500 tracking-wide">STEP 2</p>
              <h3 className="text-xl font-bold text-[#0F294A] mb-2">교환 비율 변환하기</h3>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="font-math text-2xl font-bold text-[#0F294A]">
                X : Y = <span className="text-[#2563EB]">{ratioXNum}</span> :{' '}
                <span className="text-[#0D9488]">{ratioYNum}</span>
              </div>
              <ArrowRight className="w-6 h-6 text-[#0F294A]" aria-hidden="true" />
              <div className="flex items-center gap-2 text-xl font-bold text-[#0F294A]">
                <span className={baseGood === 'X' ? 'text-[#2563EB]' : 'text-[#0D9488]'}>
                  {baseGood === 'X' ? 'X재 1개당' : 'Y재 1개당'}
                </span>
                <span>{baseGood === 'X' ? 'Y재' : 'X재'}</span>
                <FractionView
                  fraction={evaluation.termsPerUnit}
                  color={baseGood === 'X' ? 'teal' : 'blue'}
                  size="xl"
                />
                <span>개</span>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* STEP 3. 수직선에서 비교하기 */}
      {showStep3 && (
        <section className="space-y-3">
          <div className="px-1">
            <p className="text-xs font-bold text-slate-500 tracking-wide">STEP 3</p>
            <h3 className="text-xl font-bold text-[#0F294A]">
              수직선에서 비교하기 —{' '}
              <span className="font-math text-lg">
                {formatFractionText(evaluation.minOppCost)} &lt; {formatFractionText(evaluation.termsPerUnit)} &lt;{' '}
                {formatFractionText(evaluation.maxOppCost)}
              </span>{' '}
              확인
            </h3>
          </div>
          <NumberLine evaluation={evaluation} hideVerdict={hideAnswers} />
        </section>
      )}

      {/* STEP 4. 교역 조건 판정 */}
      {showStep4 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 md:p-8">
          <p className="text-xs font-bold text-slate-500 tracking-wide">STEP 4</p>
          <h3 className="text-xl font-bold text-[#0F294A] mb-5">교역 조건 판정</h3>

          {hideAnswers ? (
            <div className="p-6 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center text-slate-500 font-semibold">
              정답 및 해설 숨기기 모드가 활성화되어 있습니다. 학생들이 먼저 수직선을 보고 결과를 예측한 뒤 공개해 보세요.
            </div>
          ) : (
            <div className="space-y-5" data-testid="mode2-verdict">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {verdictOptions.map((opt) => (
                  <div
                    key={opt.key}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      opt.matches ? opt.activeCls : 'border-slate-200 bg-slate-50/60 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-base mb-1">
                      {opt.icon}
                      <span>{opt.title}</span>
                    </div>
                    <p className="text-sm font-semibold">{opt.desc}</p>
                  </div>
                ))}
              </div>

              <div className="p-5 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-lg font-bold text-[#0F294A] mb-1">{evaluation.headline}</p>
                <p className="text-base text-slate-700 leading-relaxed">{evaluation.explanation}</p>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
