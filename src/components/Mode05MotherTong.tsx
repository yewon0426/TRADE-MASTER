import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  ListOrdered,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import { Fraction, formatFractionText } from '../math/fraction';
import {
  MOTHERTONG_PAGES,
  MOTHERTONG_PROBLEMS,
  MotherTongProblem,
  MotherTongSimulatorConfig,
} from '../math/motherTongProblems';
import { GoodType, evaluateTradeTerms } from '../math/tradeLogic';
import { ExchangeBlocks } from './ExchangeBlocks';
import { FractionView, RichMathText } from './MathDisplay';
import { NumberLine } from './NumberLine';

interface Mode05MotherTongProps {
  hideAnswers: boolean;
  initialProblemNumber?: number;
  onSyncToSimulator: (config: MotherTongSimulatorConfig, fromProblemNumber: number) => void;
}

const OPTION_MARKERS = ['①', '②', '③', '④', '⑤'];

export const Mode05MotherTong: React.FC<Mode05MotherTongProps> = ({
  hideAnswers,
  initialProblemNumber = 1,
  onSyncToSimulator,
}) => {
  const [selectedPage, setSelectedPage] = useState<'ALL' | 98 | 99 | 100 | 101 | 102>('ALL');
  const [currentNumber, setCurrentNumber] = useState<number>(initialProblemNumber);

  // Per-problem user interaction state keyed by problem number
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number | null>>({});
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});
  const [answerRevealedMap, setAnswerRevealedMap] = useState<Record<number, boolean>>({});
  const [revealedStepsMap, setRevealedStepsMap] = useState<Record<number, number>>({});

  // Live embedded simulator preview overrides
  const problem: MotherTongProblem = useMemo(
    () => MOTHERTONG_PROBLEMS.find((p) => p.number === currentNumber) ?? MOTHERTONG_PROBLEMS[0],
    [currentNumber]
  );

  const [previewBase, setPreviewBase] = useState<GoodType>(problem.simulatorConfig.baseGood);
  const [previewRatioX, setPreviewRatioX] = useState<Fraction>(problem.simulatorConfig.ratioX);
  const [previewRatioY, setPreviewRatioY] = useState<Fraction>(problem.simulatorConfig.ratioY);
  const [previewRatioLabel, setPreviewRatioLabel] = useState<string | null>(null);

  useEffect(() => {
    setPreviewBase(problem.simulatorConfig.baseGood);
    setPreviewRatioX(problem.simulatorConfig.ratioX);
    setPreviewRatioY(problem.simulatorConfig.ratioY);
    setPreviewRatioLabel(null);
  }, [problem]);

  const filteredProblems = useMemo(() => {
    if (selectedPage === 'ALL') return MOTHERTONG_PROBLEMS;
    return MOTHERTONG_PROBLEMS.filter((p) => p.page === selectedPage);
  }, [selectedPage]);

  const handleSelectPage = (page: 'ALL' | 98 | 99 | 100 | 101 | 102) => {
    setSelectedPage(page);
    if (page !== 'ALL') {
      const firstOnPage = MOTHERTONG_PROBLEMS.find((p) => p.page === page);
      if (firstOnPage && problem.page !== page) {
        setCurrentNumber(firstOnPage.number);
      }
    }
  };

  const selectedOption = selectedOptions[problem.number] ?? null;
  const isChecked = checkedMap[problem.number] ?? false;
  const isAnswerRevealed = answerRevealedMap[problem.number] ?? false;
  const revealedStepCount = revealedStepsMap[problem.number] ?? 0;

  const canShowAnswersAndExplanations = !hideAnswers && (isChecked || isAnswerRevealed);
  const isUserCorrect = selectedOption !== null && selectedOption === problem.correctIndex;

  const previewEvaluation = useMemo(
    () =>
      evaluateTradeTerms(
        problem.simulatorConfig.oppCostX_A,
        problem.simulatorConfig.oppCostX_B,
        previewRatioX,
        previewRatioY,
        previewBase
      ),
    [problem, previewRatioX, previewRatioY, previewBase]
  );

  const handleCheckAnswer = () => {
    if (selectedOption === null) return;
    setCheckedMap((prev) => ({ ...prev, [problem.number]: true }));
  };

  const handleToggleRevealAnswer = () => {
    setAnswerRevealedMap((prev) => ({ ...prev, [problem.number]: !prev[problem.number] }));
  };

  const handleNextStep = () => {
    setRevealedStepsMap((prev) => {
      const curr = prev[problem.number] ?? 0;
      const next = curr >= problem.steps.length ? 0 : curr + 1;
      return { ...prev, [problem.number]: next };
    });
  };

  const handleRevealAllSteps = () => {
    setRevealedStepsMap((prev) => ({
      ...prev,
      [problem.number]:
        (prev[problem.number] ?? 0) >= problem.steps.length ? 0 : problem.steps.length,
    }));
  };

  const solvedCount = useMemo(
    () =>
      MOTHERTONG_PROBLEMS.filter(
        (p) => checkedMap[p.number] && selectedOptions[p.number] === p.correctIndex
      ).length,
    [checkedMap, selectedOptions]
  );

  return (
    <div className="space-y-6">
      {/* Page & 1~20 Problem Selector Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-[#0F294A]">
              마더텅 실전 문제 풀이 (98~102쪽 · 1~20번)
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              쪽수별 또는 문항 번호를 선택해 자료 해석, 단계별 풀이, 선지별 해설, 시뮬레이터 연동을 진행하세요.
            </p>
          </div>
          <div className="flex items-center gap-4 text-sm font-bold text-[#0F294A]">
            <span>
              완료 문항{' '}
              <span className="font-math text-lg tabular-nums text-[#2563EB]">
                {solvedCount} / {MOTHERTONG_PROBLEMS.length}
              </span>
            </span>
          </div>
        </div>

        {/* Page Tabs */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="교재 쪽수 선택">
          <button
            type="button"
            onClick={() => handleSelectPage('ALL')}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-bold border cursor-pointer transition-colors ${
              selectedPage === 'ALL'
                ? 'bg-[#0F294A] text-white border-[#0F294A]'
                : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
            }`}
          >
            전체 (1~20번)
          </button>
          {MOTHERTONG_PAGES.map((pg) => {
            const active = selectedPage === pg;
            const startNum = (pg - 98) * 4 + 1;
            const endNum = startNum + 3;
            return (
              <button
                key={pg}
                type="button"
                onClick={() => handleSelectPage(pg)}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-bold border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0F294A] text-white border-[#0F294A]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {pg}쪽 ({startNum}~{endNum}번)
              </button>
            );
          })}
        </div>

        {/* 1~20 Question Grid */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="문항 번호 선택">
          {filteredProblems.map((p) => {
            const active = p.number === problem.number;
            const answeredCorrect = checkedMap[p.number] && selectedOptions[p.number] === p.correctIndex;
            const answeredWrong = checkedMap[p.number] && selectedOptions[p.number] !== p.correctIndex;
            return (
              <button
                key={p.number}
                type="button"
                onClick={() => setCurrentNumber(p.number)}
                aria-label={`${p.page}쪽 ${p.number}번 문항`}
                aria-current={active ? 'true' : undefined}
                className={`min-w-[52px] h-10 px-2.5 rounded-lg font-math text-sm font-bold border-2 flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0F294A] text-white border-[#0F294A]'
                    : answeredCorrect
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-400 hover:bg-emerald-100'
                    : answeredWrong
                    ? 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                    : 'bg-white text-[#0F294A] border-slate-200 hover:border-[#0F294A]'
                }`}
              >
                <span>{p.number}</span>
                {answeredCorrect && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main 2-Column Smartboard Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Problem Statement, Data Material, Options */}
        <section className="xl:col-span-7 rounded-xl border border-slate-200 bg-white p-6 md:p-8 space-y-6">
          {/* Problem Metadata Header + Prev/Next */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex flex-wrap items-center gap-2.5 text-sm font-bold text-slate-600">
              <span className="text-[#0F294A] text-base">{problem.page}쪽 · {problem.number}번</span>
              <span aria-hidden="true">·</span>
              <span>{problem.title}</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#2563EB]">{problem.difficulty}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentNumber((n) => Math.max(1, n - 1))}
                disabled={problem.number <= 1}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-[#0F294A] hover:bg-slate-50 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>이전</span>
              </button>
              <button
                type="button"
                onClick={() => setCurrentNumber((n) => Math.min(MOTHERTONG_PROBLEMS.length, n + 1))}
                disabled={problem.number >= MOTHERTONG_PROBLEMS.length}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-[#0F294A] hover:bg-slate-50 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              >
                <span>다음</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 자료 (Structured Table & Given Conditions) */}
          {(problem.table || problem.givenNotes) && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 space-y-4" data-testid="mothertong-data">
              <p className="text-xs font-bold text-slate-500 tracking-wide">제시 자료</p>

              {problem.table && (
                <div className="overflow-x-auto">
                  <p className="text-sm font-bold text-[#0F294A] mb-2">{problem.table.caption}</p>
                  <table className="w-full border-collapse text-center bg-white rounded-lg overflow-hidden border border-slate-200">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-200 text-sm font-bold text-[#0F294A]">
                        <th className="py-2.5 px-4">구분</th>
                        <th className="py-2.5 px-4 text-[#1D4ED8]">{problem.table.xHeader}</th>
                        <th className="py-2.5 px-4 text-[#0F766E]">{problem.table.yHeader}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-base font-semibold">
                      {problem.table.rows.map((row) => (
                        <tr key={row.country}>
                          <td className="py-3 px-4 font-bold text-[#0F294A] bg-slate-50/60">{row.country}</td>
                          <td className="py-3 px-4 text-slate-800">
                            <RichMathText text={row.xOppCost} fractionSize="md" />
                          </td>
                          <td className="py-3 px-4 text-slate-800">
                            <RichMathText text={row.yOppCost} fractionSize="md" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {problem.givenNotes && (
                <ul className="space-y-1.5 text-sm md:text-base text-slate-700 font-medium">
                  {problem.givenNotes.map((note, idx) => (
                    <li key={idx} className="leading-relaxed">
                      • <RichMathText text={note} fractionSize="sm" />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Prompt */}
          <h3 className="text-xl md:text-2xl font-bold text-[#0F294A] leading-relaxed" data-testid="mothertong-prompt">
            <span className="font-math mr-2">{problem.number}.</span>
            <RichMathText text={problem.prompt} fractionSize="md" />
          </h3>

          {/* Optional ㄱ, ㄴ, ㄷ, ㄹ Statements */}
          {problem.subStatements && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2.5">
              <p className="text-xs font-bold text-slate-500">&lt;보기&gt;</p>
              {problem.subStatements.map((st) => (
                <div key={st.label} className="flex items-start gap-2.5 text-base md:text-lg font-semibold text-[#0F294A]">
                  <span className="font-bold shrink-0">{st.label}.</span>
                  <span className="leading-relaxed">
                    <RichMathText text={st.text} fractionSize="sm" />
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* 5 Multiple Choice Options */}
          <div className="space-y-2.5" role="radiogroup" aria-label="문항 선지">
            {problem.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              const isRightOption = canShowAnswersAndExplanations && idx === problem.correctIndex;
              const isWrongPicked = canShowAnswersAndExplanations && isSelected && idx !== problem.correctIndex;
              const optRatio = problem.optionRatios?.[idx] ?? null;

              return (
                <div key={idx} className="flex items-stretch gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedOptions((prev) => ({ ...prev, [problem.number]: idx }))
                    }
                    className={`flex-1 p-4 rounded-xl border-2 text-left flex items-center gap-3 text-base md:text-lg font-semibold transition-colors cursor-pointer ${
                      isRightOption
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                        : isWrongPicked
                        ? 'border-rose-400 bg-rose-50 text-rose-950'
                        : isSelected
                        ? 'border-[#0F294A] bg-slate-100 text-[#0F294A]'
                        : 'border-slate-200 bg-white text-[#0F294A] hover:bg-slate-50'
                    }`}
                  >
                    <span className="font-math font-bold text-lg shrink-0">{OPTION_MARKERS[idx]}</span>
                    <span className="leading-snug flex-1">
                      <RichMathText text={opt} fractionSize="sm" />
                    </span>
                    {isRightOption && (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700 shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                        정답
                      </span>
                    )}
                    {isWrongPicked && (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-rose-700 shrink-0">
                        <XCircle className="w-4 h-4" />
                        선택한 오답
                      </span>
                    )}
                  </button>

                  {optRatio && (
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewRatioX(optRatio.ratioX);
                        setPreviewRatioY(optRatio.ratioY);
                        setPreviewRatioLabel(optRatio.label);
                      }}
                      title={`${optRatio.label} 비율을 오른쪽 시뮬레이터에 반영`}
                      className={`px-3 rounded-xl border text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                        previewRatioLabel === optRatio.label
                          ? 'border-[#2563EB] bg-blue-50 text-[#1D4ED8]'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      수직선 보기
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleCheckAnswer}
              disabled={selectedOption === null}
              className="px-5 py-2.5 rounded-lg bg-[#0F294A] text-white font-bold text-sm md:text-base hover:bg-[#1E3A5F] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              정답 확인
            </button>

            <button
              type="button"
              onClick={handleToggleRevealAnswer}
              disabled={hideAnswers}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-bold text-[#0F294A] hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              {isAnswerRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              <span>{isAnswerRevealed ? '정답·해설 숨기기' : '정답·선지별 해설 공개'}</span>
            </button>

            <button
              type="button"
              onClick={handleNextStep}
              disabled={hideAnswers}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-bold text-[#0F294A] hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              <ListOrdered className="w-4 h-4" />
              <span>
                {revealedStepCount === 0
                  ? '단계별 풀이 시작'
                  : revealedStepCount < problem.steps.length
                  ? `다음 단계 (${revealedStepCount}/${problem.steps.length})`
                  : '단계별 풀이 접기'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleRevealAllSteps}
              disabled={hideAnswers}
              className="px-3.5 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
            >
              {revealedStepCount >= problem.steps.length ? '풀이 닫기' : '전체 풀이 펼치기'}
            </button>
          </div>

          {hideAnswers && (
            <p className="text-sm font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5">
              교사 도구의 ‘정답·해설 숨기기’가 켜져 있습니다. 해설을 보려면 상단에서 해제해 주세요.
            </p>
          )}
        </section>

        {/* Right: Step-by-Step Solution, Option Explanations & Live Simulator Sync */}
        <div className="xl:col-span-5 space-y-6">
          {/* Simulator Integration Card */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-base font-bold text-[#0F294A] flex items-center gap-1.5">
                  <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />
                  <span>교환 비율 시뮬레이터 연동</span>
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  {previewRatioLabel
                    ? `선택한 선지 비율 (${previewRatioLabel}) 미리보기 중`
                    : problem.simulatorConfig.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSyncToSimulator(
                    {
                      ...problem.simulatorConfig,
                      ratioX: previewRatioX,
                      ratioY: previewRatioY,
                      baseGood: previewBase,
                    },
                    problem.number
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-bold hover:bg-[#1D4ED8] cursor-pointer whitespace-nowrap"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                <span>자유 실험실에서 열기</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <span className="text-xs font-bold text-slate-600">
                현재 비율 <span className="font-math text-[#0F294A]">{formatFractionText(previewRatioX)} : {formatFractionText(previewRatioY)}</span>
                {' · '}1개 기준:{' '}
                <span className="inline-flex items-center gap-1">
                  <FractionView
                    fraction={previewEvaluation.termsPerUnit}
                    color={previewBase === 'X' ? 'teal' : 'blue'}
                    size="sm"
                  />
                </span>
              </span>
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setPreviewBase('X')}
                  className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                    previewBase === 'X' ? 'bg-[#2563EB] text-white' : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  X재 기준
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewBase('Y')}
                  className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer ${
                    previewBase === 'Y' ? 'bg-[#0D9488] text-white' : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  Y재 기준
                </button>
              </div>
            </div>

            <ExchangeBlocks xAmount={previewRatioX} yAmount={previewRatioY} compact highlightGood={previewBase} />
            <NumberLine evaluation={previewEvaluation} hideVerdict={hideAnswers} />
          </section>

          {/* Step-by-Step Derivation */}
          {!hideAnswers && revealedStepCount > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3" data-testid="mothertong-steps">
              <h4 className="text-base font-bold text-[#0F294A]">단계별 풀이</h4>
              <ol className="space-y-3">
                {problem.steps.slice(0, revealedStepCount).map((step, i) => (
                  <li
                    key={i}
                    className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3 text-sm md:text-base text-[#0F294A] font-medium leading-relaxed"
                  >
                    <span className="font-math font-extrabold text-[#2563EB] shrink-0">
                      {i + 1}단계
                    </span>
                    <span>
                      <RichMathText text={step} fractionSize="sm" />
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Answer Verdict + Per-Option Explanations */}
          {canShowAnswersAndExplanations && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4" data-testid="mothertong-explanations">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold text-[#0F294A]">
                    정답: {OPTION_MARKERS[problem.correctIndex]}
                  </span>
                  {isChecked && (
                    <span
                      className={`inline-flex items-center gap-1 text-sm font-bold ${
                        isUserCorrect ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isUserCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>맞았습니다</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          <span>오답입니다</span>
                        </>
                      )}
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-slate-500">선지별 해설 (①~⑤)</span>
              </div>

              <ul className="space-y-2.5">
                {problem.optionExplanations.map((exp, idx) => {
                  const isCorrectOpt = idx === problem.correctIndex;
                  return (
                    <li
                      key={idx}
                      className={`p-3.5 rounded-lg border text-sm leading-relaxed ${
                        isCorrectOpt
                          ? 'border-emerald-300 bg-emerald-50/70 text-emerald-950 font-semibold'
                          : 'border-slate-200 bg-slate-50/70 text-slate-700 font-medium'
                      }`}
                    >
                      <span className="font-math font-bold mr-1.5">{OPTION_MARKERS[idx]}</span>
                      <RichMathText text={exp} fractionSize="sm" />
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
