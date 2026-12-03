import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Flame,
  HelpCircle,
  ListOrdered,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import {
  equalsFraction,
  formatFractionText,
  parsePositiveFraction,
} from '../math/fraction';
import {
  Difficulty,
  PracticeProblem,
  ProblemType,
  generateProblem,
} from '../math/problemGenerator';
import { MisconceptionFeedback } from '../math/tradeLogic';
import { FractionView, RichMathText } from './MathDisplay';

interface Mode04PracticeProps {
  hideAnswers: boolean;
}

const PROBLEM_TYPES: { id: ProblemType | 'ALL'; label: string }[] = [
  { id: 'ALL', label: '전체 유형' },
  { id: 'A', label: '유형 A · 비율 변환' },
  { id: 'B', label: '유형 B · 교역 판단' },
  { id: 'C', label: '유형 C · 비율 선택' },
  { id: 'D', label: '유형 D · 기준 바꾸기' },
];

const DIFFICULTIES: { id: Difficulty; label: string }[] = [
  { id: 'basic', label: '기초' },
  { id: 'standard', label: '기본' },
  { id: 'advanced', label: '실전' },
];

export const Mode04Practice: React.FC<Mode04PracticeProps> = ({ hideAnswers }) => {
  const [selectedType, setSelectedType] = useState<ProblemType | 'ALL'>('ALL');
  const [difficulty, setDifficulty] = useState<Difficulty>('standard');
  const [sequenceIndex, setSequenceIndex] = useState<number>(0);

  // Student answer states
  const [fractionInput, setFractionInput] = useState<string>('');
  const [yFractionInput, setYFractionInput] = useState<string>('');
  const [boolChoice, setBoolChoice] = useState<boolean | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  // Feedback & reveal states
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [misconception, setMisconception] = useState<MisconceptionFeedback | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [revealedSteps, setRevealedSteps] = useState<number>(0);

  // Streak counter
  const [streak, setStreak] = useState<number>(0);
  const [solvedCount, setSolvedCount] = useState<number>(0);

  const problem: PracticeProblem = useMemo(() => {
    const typeCycle: ProblemType[] = ['A', 'B', 'C', 'D'];
    const actualType: ProblemType =
      selectedType === 'ALL' ? typeCycle[sequenceIndex % typeCycle.length] : selectedType;
    return generateProblem({
      type: actualType,
      difficulty,
      sequenceIndex,
      allowOneToOne: true,
    });
  }, [selectedType, difficulty, sequenceIndex]);

  const parsedInputPreview = useMemo(() => parsePositiveFraction(fractionInput), [fractionInput]);
  const parsedYPreview = useMemo(() => parsePositiveFraction(yFractionInput), [yFractionInput]);

  const resetAttemptState = () => {
    setFractionInput('');
    setYFractionInput('');
    setBoolChoice(null);
    setSelectedOption(null);
    setSubmitted(false);
    setIsCorrect(null);
    setValidationError(null);
    setMisconception(null);
    setShowHint(false);
    setRevealedSteps(0);
  };

  const handleNextProblem = () => {
    setSequenceIndex((i) => i + 1);
    resetAttemptState();
  };

  const handleChangeType = (t: ProblemType | 'ALL') => {
    setSelectedType(t);
    setSequenceIndex((i) => i + 1);
    resetAttemptState();
  };

  const handleChangeDifficulty = (d: Difficulty) => {
    setDifficulty(d);
    setSequenceIndex((i) => i + 1);
    resetAttemptState();
  };

  const handleCheckAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    let correct = false;
    let feedback: MisconceptionFeedback | null = null;

    if (problem.kind === 'fraction') {
      const parsed = parsePositiveFraction(fractionInput);
      if (!parsed) {
        setValidationError('0보다 큰 양수 또는 기약분수(예: 4/3)를 입력해 주세요.');
        return;
      }
      correct = !!problem.correctFraction && equalsFraction(parsed, problem.correctFraction);
      if (!correct && problem.checkMisconception) {
        feedback = problem.checkMisconception({ fraction: parsed });
      }
    } else if (problem.kind === 'ox') {
      if (boolChoice === null) {
        setValidationError('‘그렇다’ 또는 ‘아니다’를 선택해 주세요.');
        return;
      }
      correct = boolChoice === problem.correctBool;
      if (!correct && problem.checkMisconception) {
        feedback = problem.checkMisconception({ boolChoice });
      }
    } else if (problem.kind === 'mcq') {
      if (selectedOption === null) {
        setValidationError('보기 ①~⑤ 중 하나를 선택해 주세요.');
        return;
      }
      correct = selectedOption === problem.correctOptionIndex;
      if (!correct && problem.checkMisconception) {
        feedback = problem.checkMisconception({ optionIndex: selectedOption });
      }
    } else if (problem.kind === 'dual-convert') {
      const px = parsePositiveFraction(fractionInput);
      const py = parsePositiveFraction(yFractionInput);
      if (!px || !py || boolChoice === null) {
        setValidationError('X재 기준, Y재 기준 분수와 교역 이익 여부를 모두 입력해 주세요.');
        return;
      }
      const xOk = !!problem.correctXUnit && equalsFraction(px, problem.correctXUnit);
      const yOk = !!problem.correctYUnit && equalsFraction(py, problem.correctYUnit);
      const boolOk = boolChoice === problem.correctDualMutualGain;
      correct = xOk && yOk && boolOk;
      if (!correct && problem.checkMisconception) {
        feedback = problem.checkMisconception({ fraction: px, boolChoice });
      }
    }

    setSubmitted(true);
    setIsCorrect(correct);
    setMisconception(feedback);
    if (correct) {
      setStreak((s) => s + 1);
      setSolvedCount((c) => c + 1);
    } else {
      setStreak(0);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Filter & Streak Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Difficulty Selector */}
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-100" role="group" aria-label="난이도 선택">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => handleChangeDifficulty(d.id)}
                className={`px-3 py-1.5 rounded-md text-sm font-bold cursor-pointer transition-colors ${
                  difficulty === d.id
                    ? 'bg-[#0F294A] text-white'
                    : 'text-slate-600 hover:text-[#0F294A]'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>

          {/* Type Selector */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="문제 유형 선택">
            {PROBLEM_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleChangeType(t.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-semibold border cursor-pointer transition-colors ${
                  selectedType === t.id
                    ? 'border-[#2563EB] bg-blue-50 text-[#1D4ED8]'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Streak & Score (clean unboxed tabular text) */}
        <div className="flex items-center gap-5 text-sm font-bold text-[#0F294A]">
          <div className="inline-flex items-center gap-1.5">
            <Flame className={`w-4 h-4 ${streak > 0 ? 'text-amber-500' : 'text-slate-400'}`} />
            <span>연속 정답</span>
            <span className="font-math text-lg tabular-nums text-[#2563EB]" data-testid="practice-streak">
              {streak}
            </span>
          </div>
          <span className="text-slate-300" aria-hidden="true">|</span>
          <div>
            <span>누적 정답 </span>
            <span className="font-math text-lg tabular-nums">{solvedCount}</span>
          </div>
        </div>
      </section>

      {/* Main Problem Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 md:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3 text-sm font-bold text-slate-500">
            <span className="text-[#0F294A]">{problem.typeLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{DIFFICULTIES.find((d) => d.id === problem.difficulty)?.label} 난이도</span>
          </div>
          <button
            type="button"
            onClick={handleNextProblem}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-sm font-bold text-[#0F294A] hover:bg-slate-50 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>새 문제 생성</span>
          </button>
        </div>

        <h2 className="text-xl md:text-2xl font-bold text-[#0F294A] leading-relaxed" data-testid="problem-prompt">
          <RichMathText text={problem.prompt} fractionSize="md" />
        </h2>

        {/* Answer Form */}
        <form onSubmit={handleCheckAnswer} className="space-y-5">
          {problem.kind === 'fraction' && (
            <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-5">
              <div>
                <label htmlFor="p4-fraction-input" className="block text-sm font-bold text-[#0F294A] mb-1.5">
                  정답 입력 (분수는 예: 4/3 형태로 입력)
                </label>
                <input
                  id="p4-fraction-input"
                  type="text"
                  value={fractionInput}
                  onChange={(e) => setFractionInput(e.target.value)}
                  placeholder="예: 4/3"
                  className="w-48 px-4 py-2.5 rounded-lg border border-slate-300 bg-white font-math text-xl font-bold text-[#0F294A]"
                />
              </div>
              {parsedInputPreview && (
                <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200">
                  <span className="text-xs font-semibold text-slate-500">미리보기:</span>
                  <FractionView fraction={parsedInputPreview} color="navy" size="xl" />
                </div>
              )}
            </div>
          )}

          {problem.kind === 'ox' && (
            <div className="grid grid-cols-2 gap-4 max-w-xl">
              <button
                type="button"
                onClick={() => setBoolChoice(true)}
                className={`p-5 rounded-xl border-2 text-lg font-extrabold cursor-pointer transition-colors ${
                  boolChoice === true
                    ? 'border-[#0F294A] bg-[#0F294A] text-white'
                    : 'border-slate-200 bg-slate-50 text-[#0F294A] hover:bg-slate-100'
                }`}
              >
                O · 그렇다 (양국 모두 이익)
              </button>
              <button
                type="button"
                onClick={() => setBoolChoice(false)}
                className={`p-5 rounded-xl border-2 text-lg font-extrabold cursor-pointer transition-colors ${
                  boolChoice === false
                    ? 'border-[#0F294A] bg-[#0F294A] text-white'
                    : 'border-slate-200 bg-slate-50 text-[#0F294A] hover:bg-slate-100'
                }`}
              >
                X · 아니다
              </button>
            </div>
          )}

          {problem.kind === 'mcq' && problem.options && (
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {problem.options.map((opt, idx) => {
                const markers = ['①', '②', '③', '④', '⑤'];
                const active = selectedOption === idx;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setSelectedOption(idx)}
                    className={`p-4 rounded-xl border-2 flex items-center justify-center gap-2 font-math text-xl font-bold cursor-pointer transition-colors ${
                      active
                        ? 'border-[#0F294A] bg-[#0F294A] text-white'
                        : 'border-slate-200 bg-slate-50 text-[#0F294A] hover:bg-slate-100'
                    }`}
                  >
                    <span>{markers[idx]}</span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {problem.kind === 'dual-convert' && (
            <div className="space-y-4 p-5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="p4-dual-x" className="block text-sm font-bold text-[#1D4ED8] mb-1.5">
                    1) X재 1개 기준 교환되는 Y재의 양
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="p4-dual-x"
                      type="text"
                      value={fractionInput}
                      onChange={(e) => setFractionInput(e.target.value)}
                      placeholder="예: 3/2"
                      className="w-36 px-3.5 py-2 rounded-lg border border-slate-300 bg-white font-math text-lg font-bold text-[#0F294A]"
                    />
                    {parsedInputPreview && <FractionView fraction={parsedInputPreview} color="teal" size="lg" />}
                  </div>
                </div>
                <div>
                  <label htmlFor="p4-dual-y" className="block text-sm font-bold text-[#0F766E] mb-1.5">
                    2) Y재 1개 기준 교환되는 X재의 양
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="p4-dual-y"
                      type="text"
                      value={yFractionInput}
                      onChange={(e) => setYFractionInput(e.target.value)}
                      placeholder="예: 2/3"
                      className="w-36 px-3.5 py-2 rounded-lg border border-slate-300 bg-white font-math text-lg font-bold text-[#0F294A]"
                    />
                    {parsedYPreview && <FractionView fraction={parsedYPreview} color="blue" size="lg" />}
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm font-bold text-[#0F294A] mb-2">
                  3) 두 기준에서 모두 양국에 교역 이익이 발생하는가?
                </p>
                <div className="flex gap-3 max-w-md">
                  <button
                    type="button"
                    onClick={() => setBoolChoice(true)}
                    className={`flex-1 py-2.5 px-4 rounded-lg border-2 font-bold cursor-pointer ${
                      boolChoice === true
                        ? 'border-[#0F294A] bg-[#0F294A] text-white'
                        : 'border-slate-300 bg-white text-[#0F294A]'
                    }`}
                  >
                    그렇다
                  </button>
                  <button
                    type="button"
                    onClick={() => setBoolChoice(false)}
                    className={`flex-1 py-2.5 px-4 rounded-lg border-2 font-bold cursor-pointer ${
                      boolChoice === false
                        ? 'border-[#0F294A] bg-[#0F294A] text-white'
                        : 'border-slate-300 bg-white text-[#0F294A]'
                    }`}
                  >
                    아니다
                  </button>
                </div>
              </div>
            </div>
          )}

          {validationError && <p className="text-sm font-bold text-rose-600">{validationError}</p>}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              className="px-6 py-3 rounded-lg bg-[#0F294A] text-white font-bold text-base hover:bg-[#1E3A5F] cursor-pointer"
            >
              정답 확인
            </button>
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{showHint ? '힌트 닫기' : '힌트 보기'}</span>
            </button>
            {!hideAnswers && (
              <button
                type="button"
                onClick={() =>
                  setRevealedSteps((s) => (s >= problem.steps.length ? 0 : s + 1))
                }
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-lg border border-slate-300 bg-white text-sm font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ListOrdered className="w-4 h-4" />
                <span>
                  {revealedSteps === 0
                    ? '단계별 해설 공개'
                    : revealedSteps < problem.steps.length
                    ? `다음 해설 (${revealedSteps}/${problem.steps.length})`
                    : '해설 접기'}
                </span>
              </button>
            )}
          </div>
        </form>

        {/* Hint Box */}
        {showHint && (
          <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-[#0F294A]" data-testid="problem-hint">
            <p className="text-sm font-bold text-[#1D4ED8] mb-1">힌트</p>
            <p className="text-base font-medium leading-relaxed">
              <RichMathText text={problem.hint} fractionSize="sm" />
            </p>
          </div>
        )}

        {/* Evaluation Result & Misconception Feedback */}
        {submitted && !hideAnswers && (
          <div
            data-testid="problem-feedback"
            className={`p-5 rounded-xl border-2 space-y-3 ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                : 'bg-rose-50 border-rose-300 text-rose-950'
            }`}
          >
            <div className="flex items-center gap-2.5 text-lg font-extrabold">
              {isCorrect ? (
                <>
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                  <span>정답입니다!</span>
                </>
              ) : (
                <>
                  <XCircle className="w-6 h-6 text-rose-600" />
                  <span>오답입니다. 다시 확인해 보세요.</span>
                </>
              )}
            </div>

            {!isCorrect && misconception && (
              <div
                className="p-4 rounded-lg bg-white border border-rose-200 flex items-start gap-3"
                data-testid="misconception-feedback"
              >
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-extrabold text-[#0F294A]">{misconception.title}</p>
                  <p className="text-base font-semibold text-slate-700 mt-0.5">{misconception.message}</p>
                </div>
              </div>
            )}

            {isCorrect && problem.kind === 'fraction' && problem.correctFraction && (
              <p className="text-base font-semibold">
                정답: <span className="font-math font-bold">{formatFractionText(problem.correctFraction)}개</span>
              </p>
            )}
          </div>
        )}

        {/* Step-by-Step Explanation */}
        {!hideAnswers && revealedSteps > 0 && (
          <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-3" data-testid="problem-steps">
            <p className="text-sm font-bold text-[#0F294A]">단계별 해설</p>
            <ol className="space-y-2">
              {problem.steps.slice(0, revealedSteps).map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-base text-slate-800 font-medium leading-relaxed">
                  <span className="font-math font-bold text-[#2563EB] shrink-0">{i + 1}.</span>
                  <span><RichMathText text={step} fractionSize="sm" /></span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>
    </div>
  );
};
