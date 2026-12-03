import React from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { Fraction, toNumber } from '../math/fraction';
import { FractionView } from './MathDisplay';

interface ExchangeBlocksProps {
  xAmount: Fraction;
  yAmount: Fraction;
  compact?: boolean;
  highlightGood?: 'X' | 'Y' | null;
}

function renderUnitBlocks(amount: Fraction, good: 'X' | 'Y', compact: boolean) {
  const value = toNumber(amount);
  const maxVisual = compact ? 6 : 8;
  const fullCount = Math.floor(value);
  const remainder = value - fullCount;
  const isCapped = value > maxVisual;
  const displayFull = isCapped ? maxVisual - 1 : fullCount;

  const fillClass = good === 'X' ? 'bg-[#2563EB] border-[#1D4ED8]' : 'bg-[#0D9488] border-[#0F766E]';
  const ghostClass = good === 'X' ? 'bg-blue-100 border-blue-300' : 'bg-teal-100 border-teal-300';
  const boxSize = compact ? 'w-9 h-9 text-sm' : 'w-12 h-12 text-base';

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {Array.from({ length: displayFull }).map((_, idx) => (
        <div
          key={idx}
          className={`${boxSize} ${fillClass} border-2 rounded-md text-white font-display font-bold flex items-center justify-center shadow-xs transition-transform duration-200`}
        >
          {good}
        </div>
      ))}
      {!isCapped && remainder > 0.001 && (
        <div
          className={`${boxSize} ${ghostClass} border-2 rounded-md relative overflow-hidden flex items-center justify-center font-display font-bold`}
          title={`${good}재 부분 단위`}
        >
          <div
            className={`absolute inset-y-0 left-0 ${good === 'X' ? 'bg-[#2563EB]' : 'bg-[#0D9488]'}`}
            style={{ width: `${Math.round(remainder * 100)}%` }}
          />
          <span className="relative z-10 text-[#0F294A] bg-white/85 px-1 rounded text-xs font-math">
            {good}
          </span>
        </div>
      )}
      {isCapped && (
        <span className="text-sm font-math font-bold text-slate-600 px-1">
          +{Math.round((value - displayFull) * 100) / 100}
        </span>
      )}
    </div>
  );
}

export const ExchangeBlocks: React.FC<ExchangeBlocksProps> = ({
  xAmount,
  yAmount,
  compact = false,
  highlightGood = null,
}) => {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 md:gap-6 w-full">
      {/* X재 side */}
      <div
        className={`flex flex-col items-center justify-center gap-3 rounded-xl border p-4 md:p-5 transition-colors duration-200 ${
          highlightGood === 'X'
            ? 'border-[#2563EB] bg-blue-50/70'
            : 'border-slate-200 bg-slate-50/70'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm md:text-base font-bold text-[#1D4ED8]">X재</span>
          <FractionView fraction={xAmount} color="blue" size={compact ? 'lg' : 'xl'} />
          <span className="text-sm md:text-base font-semibold text-slate-600">개</span>
        </div>
        {renderUnitBlocks(xAmount, 'X', compact)}
      </div>

      {/* Bidirectional arrow */}
      <div className="flex flex-col items-center justify-center gap-1 text-[#0F294A]">
        <div className="w-11 h-11 md:w-12 md:h-12 rounded-full border-2 border-[#0F294A] bg-white flex items-center justify-center">
          <ArrowLeftRight className="w-5 h-5 md:w-6 md:h-6 text-[#0F294A]" aria-hidden="true" />
        </div>
        <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">교환</span>
      </div>

      {/* Y재 side */}
      <div
        className={`flex flex-col items-center justify-center gap-3 rounded-xl border p-4 md:p-5 transition-colors duration-200 ${
          highlightGood === 'Y'
            ? 'border-[#0D9488] bg-teal-50/70'
            : 'border-slate-200 bg-slate-50/70'
        }`}
      >
        <div className="flex items-center gap-2">
          <span className="text-sm md:text-base font-bold text-[#0F766E]">Y재</span>
          <FractionView fraction={yAmount} color="teal" size={compact ? 'lg' : 'xl'} />
          <span className="text-sm md:text-base font-semibold text-slate-600">개</span>
        </div>
        {renderUnitBlocks(yAmount, 'Y', compact)}
      </div>
    </div>
  );
};
