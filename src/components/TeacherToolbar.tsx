import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eraser,
  Eye,
  EyeOff,
  Highlighter,
  Layers,
  MousePointer2,
  Pause,
  PenTool,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { AnnotationTool } from './AnnotationCanvas';

interface TeacherToolbarProps {
  stepRevealMode: boolean;
  onToggleStepRevealMode: () => void;
  currentStep: number;
  maxStep: number;
  onPrevStep: () => void;
  onNextStep: () => void;
  hideAnswers: boolean;
  onToggleHideAnswers: () => void;
  annotationTool: AnnotationTool;
  onChangeAnnotationTool: (tool: AnnotationTool) => void;
  onClearBoard: () => void;
  onResetAll: () => void;
}

export const TeacherToolbar: React.FC<TeacherToolbarProps> = ({
  stepRevealMode,
  onToggleStepRevealMode,
  currentStep,
  maxStep,
  onPrevStep,
  onNextStep,
  hideAnswers,
  onToggleHideAnswers,
  annotationTool,
  onChangeAnnotationTool,
  onClearBoard,
  onResetAll,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const setPresetTimer = (minutes: number) => {
    setTimerRunning(false);
    setSecondsLeft(minutes * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div
      className="w-full border-b border-slate-200 bg-slate-50/90 px-4 md:px-8 py-2.5"
      role="region"
      aria-label="교사 수업 지원 도구"
    >
      <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Step Reveal & Answer Visibility */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleStepRevealMode}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              stepRevealMode
                ? 'bg-[#0F294A] text-white border-[#0F294A]'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" aria-hidden="true" />
            <span>단계별 공개</span>
          </button>

          {stepRevealMode && (
            <div className="inline-flex items-center gap-1 bg-white border border-slate-300 rounded-lg px-1.5 py-1">
              <button
                type="button"
                onClick={onPrevStep}
                disabled={currentStep <= 1}
                aria-label="이전 단계"
                className="p-1 rounded hover:bg-slate-100 disabled:opacity-35 text-[#0F294A] cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 text-xs font-math font-bold text-[#0F294A] whitespace-nowrap">
                {currentStep} / {maxStep}
              </span>
              <button
                type="button"
                onClick={onNextStep}
                disabled={currentStep >= maxStep}
                aria-label="다음 단계"
                className="p-1 rounded hover:bg-slate-100 disabled:opacity-35 text-[#0F294A] cursor-pointer disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleHideAnswers}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              hideAnswers
                ? 'bg-amber-100 text-amber-900 border-amber-400'
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
            }`}
          >
            {hideAnswers ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
            <span>{hideAnswers ? '정답·해설 숨김 중' : '정답·해설 숨기기'}</span>
          </button>
        </div>

        {/* Center: Classroom Timer */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white border border-slate-300 rounded-lg px-2.5 py-1">
          <span className="text-xs font-bold text-slate-500 mr-1 whitespace-nowrap">타이머</span>
          {[1, 2, 3].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setPresetTimer(m)}
              className="px-2 py-1 text-xs font-semibold rounded bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer whitespace-nowrap"
            >
              {m}분
            </button>
          ))}
          <span
            className={`font-math text-base font-bold px-2 tabular-nums ${
              secondsLeft > 0 && secondsLeft <= 10 ? 'text-rose-600' : 'text-[#0F294A]'
            }`}
            aria-label="남은 시간"
          >
            {mins}:{secs}
          </span>
          <button
            type="button"
            onClick={() => secondsLeft > 0 && setTimerRunning((r) => !r)}
            disabled={secondsLeft === 0}
            aria-label={timerRunning ? '타이머 일시정지' : '타이머 시작'}
            className="p-1.5 rounded bg-[#0F294A] text-white hover:bg-[#1E3A5F] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          >
            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              setSecondsLeft(0);
            }}
            aria-label="타이머 초기화"
            className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right: Annotation Tools & Reset */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 bg-white border border-slate-300 rounded-lg p-1 relative z-50">
            <button
              type="button"
              onClick={() => onChangeAnnotationTool('cursor')}
              aria-label="기본 커서"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer whitespace-nowrap ${
                annotationTool === 'cursor'
                  ? 'bg-[#0F294A] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <MousePointer2 className="w-3.5 h-3.5" />
              <span>커서</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeAnnotationTool('pen')}
              aria-label="판서용 펜"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer whitespace-nowrap ${
                annotationTool === 'pen'
                  ? 'bg-[#0F294A] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>펜</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeAnnotationTool('highlighter')}
              aria-label="형광펜"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer whitespace-nowrap ${
                annotationTool === 'highlighter'
                  ? 'bg-amber-400 text-[#0F294A]'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Highlighter className="w-3.5 h-3.5" />
              <span>형광펜</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeAnnotationTool('eraser')}
              aria-label="지우개"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold cursor-pointer whitespace-nowrap ${
                annotationTool === 'eraser'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" />
              <span>지우개</span>
            </button>
            <button
              type="button"
              onClick={onClearBoard}
              aria-label="판서 초기화"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>지우기</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>전체 초기화</span>
          </button>
        </div>
      </div>
    </div>
  );
};
