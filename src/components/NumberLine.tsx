import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, MinusCircle } from 'lucide-react';
import { Fraction, compareFractions, formatFractionText, toNumber } from '../math/fraction';
import { TradeEvaluation } from '../math/tradeLogic';
import { FractionView } from './MathDisplay';

interface NumberLineProps {
  evaluation: TradeEvaluation;
  hideVerdict?: boolean;
}

export const NumberLine: React.FC<NumberLineProps> = ({ evaluation, hideVerdict = false }) => {
  const { oppCostA, oppCostB, termsPerUnit, minOppCost, maxOppCost, base, outcome } = evaluation;

  const valA = toNumber(oppCostA);
  const valB = toNumber(oppCostB);
  const valTerms = toNumber(termsPerUnit);
  const valMin = toNumber(minOppCost);
  const valMax = toNumber(maxOppCost);

  const rawMin = Math.min(valA, valB, valTerms);
  const rawMax = Math.max(valA, valB, valTerms);
  const span = Math.max(rawMax - rawMin, 0.8);

  const domainMin = Math.max(0, rawMin - span * 0.25);
  const domainMax = rawMax + span * 0.25;
  const domainSpan = Math.max(domainMax - domainMin, 0.5);

  const toPct = (v: number) => {
    const pct = ((v - domainMin) / domainSpan) * 100;
    return Math.min(92, Math.max(8, pct));
  };

  const pctA = toPct(valA);
  const pctB = toPct(valB);
  const pctMin = toPct(valMin);
  const pctMax = toPct(valMax);
  const pctTerms = toPct(valTerms);

  const sameOpp = compareFractions(oppCostA, oppCostB) === 0;
  const unitText = base === 'X' ? 'X재 1개당 Y재 교환량' : 'Y재 1개당 X재 교환량';
  const markerColor = base === 'X' ? '#2563EB' : '#0D9488';

  const statusMeta = (() => {
    if (outcome === 'MUTUAL_GAIN') {
      return {
        colorClass: 'text-[#047857] bg-emerald-50 border-emerald-300',
        dotColor: '#059669',
        icon: <CheckCircle2 className="w-4 h-4 shrink-0" />,
        label: '범위 내부 · 양국 모두 이익',
      };
    }
    if (outcome === 'BOUNDARY_A' || outcome === 'BOUNDARY_B') {
      return {
        colorClass: 'text-[#B45309] bg-amber-50 border-amber-300',
        dotColor: '#D97706',
        icon: <AlertTriangle className="w-4 h-4 shrink-0" />,
        label: '범위 경계 · 한 국가 이익 0',
      };
    }
    if (outcome === 'SAME_OPP_COST') {
      return {
        colorClass: 'text-slate-700 bg-slate-100 border-slate-300',
        dotColor: '#475569',
        icon: <MinusCircle className="w-4 h-4 shrink-0" />,
        label: '양국 기회비용 동일 · 교역 이익 없음',
      };
    }
    return {
      colorClass: 'text-[#BE123C] bg-rose-50 border-rose-300',
      dotColor: '#DC2626',
      icon: <XCircle className="w-4 h-4 shrink-0" />,
      label: '범위 외부 · 교역 조건 불충족',
    };
  })();

  // Prevent label overlap if A and B are close
  const closeAB = Math.abs(pctA - pctB) < 10;

  return (
    <div className="w-full rounded-xl border border-slate-200 bg-white p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <p className="text-sm font-bold text-[#0F294A]">수직선 비교 ({unitText})</p>
          <p className="text-xs text-slate-500 mt-0.5">
            양 끝의 속이 빈 원(○)은 경계값이 교역 이익 범위에 포함되지 않음을 뜻합니다.
          </p>
        </div>
        {!hideVerdict && (
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm font-bold ${statusMeta.colorClass}`}>
            {statusMeta.icon}
            <span>{statusMeta.label}</span>
          </div>
        )}
      </div>

      {/* Main SVG / Responsive Track */}
      <div className="relative w-full h-48 select-none" data-testid="trade-number-line">
        {/* Moving Terms Marker (above axis) */}
        <div
          className="absolute top-1 -translate-x-1/2 flex flex-col items-center transition-all duration-300 ease-out z-20"
          style={{ left: `${pctTerms}%` }}
        >
          <div
            className="flex flex-col items-center rounded-lg border-2 bg-white px-3 py-1.5 shadow-sm"
            style={{ borderColor: hideVerdict ? markerColor : statusMeta.dotColor }}
          >
            <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap">현재 교환 조건</span>
            <FractionView
              fraction={termsPerUnit}
              color={base === 'X' ? 'blue' : 'teal'}
              size="lg"
            />
          </div>
          <div
            className="w-0.5 h-5"
            style={{ backgroundColor: hideVerdict ? markerColor : statusMeta.dotColor }}
          />
          <div
            className="w-4 h-4 rounded-full border-2 border-white shadow-sm -mt-1"
            style={{ backgroundColor: hideVerdict ? markerColor : statusMeta.dotColor }}
          />
        </div>

        {/* Horizontal Axis Line */}
        <div className="absolute left-[4%] right-[4%] top-[116px] h-1 bg-slate-300 rounded-full" />

        {/* Green Mutual Gain Interval */}
        {!sameOpp && (
          <div
            className="absolute top-[106px] h-6 rounded-sm bg-emerald-200/75 border-y-2 border-emerald-500 transition-all duration-300"
            style={{
              left: `${pctMin}%`,
              width: `${Math.max(0, pctMax - pctMin)}%`,
            }}
            aria-label="교역 이익 발생 범위"
          />
        )}

        {/* Endpoint A (Hollow Circle) */}
        <div
          className="absolute top-[109px] -translate-x-1/2 flex flex-col items-center z-10 transition-all duration-300"
          style={{ left: `${pctA}%` }}
        >
          <div
            className="w-4 h-4 rounded-full bg-white border-[3px] border-[#0F294A]"
            title={`갑국 기회비용: ${formatFractionText(oppCostA)}`}
          />
          <div className={`mt-3 flex flex-col items-center ${closeAB && valA <= valB ? '-translate-x-6' : ''}`}>
            <span className="text-xs font-bold text-[#0F294A] whitespace-nowrap">갑국 기회비용</span>
            <FractionView fraction={oppCostA} color="navy" size="md" />
          </div>
        </div>

        {/* Endpoint B (Hollow Circle) */}
        {!sameOpp && (
          <div
            className="absolute top-[109px] -translate-x-1/2 flex flex-col items-center z-10 transition-all duration-300"
            style={{ left: `${pctB}%` }}
          >
            <div
              className="w-4 h-4 rounded-full bg-white border-[3px] border-[#0F294A]"
              title={`을국 기회비용: ${formatFractionText(oppCostB)}`}
            />
            <div className={`mt-3 flex flex-col items-center ${closeAB && valB > valA ? 'translate-x-6' : ''}`}>
              <span className="text-xs font-bold text-[#0F294A] whitespace-nowrap">을국 기회비용</span>
              <FractionView fraction={oppCostB} color="navy" size="md" />
            </div>
          </div>
        )}
      </div>

      {/* Inequality summary strip cleanly below track in normal flow */}
      <div className="mt-3 flex items-center justify-center">
        {!sameOpp ? (
          <div className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-sm md:text-base font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2">
            <span className="inline-flex items-center gap-1.5">
              <span>교역 이익 범위:</span>
              <FractionView fraction={minOppCost} color="navy" size="sm" />
              <span className="font-math text-emerald-700 font-bold">&lt;</span>
              <span className="text-[#0F294A] font-bold">
                {base === 'X' ? 'X재 1개당 Y재' : 'Y재 1개당 X재'}
              </span>
              <span className="font-math text-emerald-700 font-bold">&lt;</span>
              <FractionView fraction={maxOppCost} color="navy" size="sm" />
            </span>
            {!hideVerdict && (
              <>
                <span className="text-slate-300 hidden sm:inline" aria-hidden="true">|</span>
                <span className="inline-flex items-center gap-1.5">
                  <span>현재 조건:</span>
                  <FractionView
                    fraction={termsPerUnit}
                    color={base === 'X' ? 'blue' : 'teal'}
                    size="sm"
                  />
                  <span className="text-xs font-bold text-slate-600">
                    ({outcome === 'MUTUAL_GAIN'
                      ? '범위 안 · 성립'
                      : outcome === 'BOUNDARY_A' || outcome === 'BOUNDARY_B'
                      ? '경계값과 일치'
                      : '범위 밖'})
                  </span>
                </span>
              </>
            )}
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2">
            <span>갑국 기회비용</span>
            <FractionView fraction={oppCostA} color="navy" size="sm" />
            <span>= 을국 기회비용</span>
            <FractionView fraction={oppCostB} color="navy" size="sm" />
          </div>
        )}
      </div>
    </div>
  );
};
