import React from 'react';
import { Fraction } from '../math/fraction';

export type FractionColor = 'navy' | 'blue' | 'teal' | 'emerald' | 'rose' | 'amber' | 'slate';
export type FractionSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl';

const COLOR_MAP: Record<FractionColor, string> = {
  navy: 'text-[#0F294A]',
  blue: 'text-[#2563EB]',
  teal: 'text-[#0D9488]',
  emerald: 'text-[#047857]',
  rose: 'text-[#BE123C]',
  amber: 'text-[#B45309]',
  slate: 'text-slate-600',
};

const BAR_COLOR_MAP: Record<FractionColor, string> = {
  navy: 'bg-[#0F294A]',
  blue: 'bg-[#2563EB]',
  teal: 'bg-[#0D9488]',
  emerald: 'bg-[#047857]',
  rose: 'bg-[#BE123C]',
  amber: 'bg-[#B45309]',
  slate: 'bg-slate-500',
};

const SIZE_MAP: Record<FractionSize, { num: string; bar: string; int: string; pad: string }> = {
  sm: { num: 'text-sm leading-tight', bar: 'h-[1.5px] my-0.5', int: 'text-base', pad: 'px-1' },
  md: { num: 'text-base leading-tight', bar: 'h-[2px] my-0.5', int: 'text-xl', pad: 'px-1.5' },
  lg: { num: 'text-xl leading-tight', bar: 'h-[2px] my-1', int: 'text-2xl', pad: 'px-2' },
  xl: { num: 'text-2xl leading-tight', bar: 'h-[2.5px] my-1', int: 'text-3xl', pad: 'px-2.5' },
  '2xl': { num: 'text-3xl leading-tight', bar: 'h-[3px] my-1.5', int: 'text-4xl', pad: 'px-3' },
};

interface FractionViewProps {
  fraction: Fraction;
  color?: FractionColor;
  numColor?: FractionColor;
  denColor?: FractionColor;
  size?: FractionSize;
  forceStacked?: boolean;
  className?: string;
}

/**
 * Renders an exact rational number as a vertical textbook fraction (numerator over bar over denominator),
 * or a crisp tabular integer when denominator === 1 (unless forceStacked is true).
 */
export const FractionView: React.FC<FractionViewProps> = ({
  fraction,
  color = 'navy',
  numColor,
  denColor,
  size = 'lg',
  forceStacked = false,
  className = '',
}) => {
  const s = SIZE_MAP[size];
  const nCls = COLOR_MAP[numColor ?? color];
  const dCls = COLOR_MAP[denColor ?? color];
  const barCls = BAR_COLOR_MAP[color];

  if (fraction.d === 1 && !forceStacked) {
    return (
      <span className={`inline-flex items-center justify-center font-math font-bold ${s.int} ${nCls} ${className}`}>
        {fraction.n}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex flex-col items-center justify-center align-middle font-math font-bold select-none ${s.pad} ${className}`}
      aria-label={`${fraction.n}분의 ${fraction.d}` /* accessible reading */}
    >
      <span className={`${s.num} ${nCls}`}>{fraction.n}</span>
      <span className={`w-full min-w-[1.25em] rounded-full ${s.bar} ${barCls}`} aria-hidden="true" />
      <span className={`${s.num} ${dCls}`}>{fraction.d}</span>
    </span>
  );
};

interface CustomStackedFractionProps {
  numerator: React.ReactNode;
  denominator: React.ReactNode;
  size?: FractionSize;
  barColor?: FractionColor;
  className?: string;
}

export const CustomStackedFraction: React.FC<CustomStackedFractionProps> = ({
  numerator,
  denominator,
  size = 'lg',
  barColor = 'navy',
  className = '',
}) => {
  const s = SIZE_MAP[size];
  return (
    <span className={`inline-flex flex-col items-center justify-center align-middle font-math font-bold ${s.pad} ${className}`}>
      <span className={s.num}>{numerator}</span>
      <span className={`w-full min-w-[1.5em] rounded-full ${s.bar} ${BAR_COLOR_MAP[barColor]}`} aria-hidden="true" />
      <span className={s.num}>{denominator}</span>
    </span>
  );
};

export const GoodLabel: React.FC<{ good: 'X' | 'Y'; size?: 'sm' | 'md' | 'lg' }> = ({ good, size = 'md' }) => {
  const sizeCls = size === 'lg' ? 'text-xl px-2.5 py-1' : size === 'sm' ? 'text-xs px-1.5 py-0.5' : 'text-sm px-2 py-0.5';
  if (good === 'X') {
    return (
      <span className={`inline-flex items-center gap-1.5 font-bold rounded border border-blue-200 bg-blue-50 text-[#1D4ED8] whitespace-nowrap shrink-0 ${sizeCls}`}>
        <span className="w-2.5 h-2.5 rounded-xs bg-[#2563EB]" aria-hidden="true" />
        X재
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1.5 font-bold rounded border border-teal-200 bg-teal-50 text-[#0F766E] whitespace-nowrap shrink-0 ${sizeCls}`}>
      <span className="w-2.5 h-2.5 rounded-xs bg-[#0D9488]" aria-hidden="true" />
      Y재
    </span>
  );
};

/**
 * Splits prose containing fraction tokens (e.g. "3/4", "2/3") and renders them as stacked textbook fractions.
 */
export const RichMathText: React.FC<{ text: string; fractionSize?: FractionSize }> = ({
  text,
  fractionSize = 'sm',
}) => {
  const parts = text.split(/(\b\d+\/\d+\b)/g);
  return (
    <>
      {parts.map((part, idx) => {
        const match = /^(\d+)\/(\d+)$/.exec(part);
        if (match) {
          const n = Number.parseInt(match[1], 10);
          const d = Number.parseInt(match[2], 10);
          if (d > 0) {
            return (
              <FractionView
                key={idx}
                fraction={{ n, d }}
                color="navy"
                size={fractionSize}
                className="mx-0.5"
              />
            );
          }
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};

