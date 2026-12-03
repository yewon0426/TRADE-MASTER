import React, { useCallback, useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { AnnotationCanvas, AnnotationTool } from './components/AnnotationCanvas';
import { TeacherToolbar } from './components/TeacherToolbar';
import { Mode01RatioUnderstanding } from './components/Mode01RatioUnderstanding';
import { Mode02TradeConditions } from './components/Mode02TradeConditions';
import { Mode03Sandbox, SandboxExternalPreset } from './components/Mode03Sandbox';
import { Mode04Practice } from './components/Mode04Practice';
import { Mode05MotherTong } from './components/Mode05MotherTong';
import { MotherTongSimulatorConfig } from './math/motherTongProblems';

type LearningMode = 'mode1' | 'mode2' | 'mode3' | 'mode4' | 'mode5';

const MODE_ITEMS: { id: LearningMode; label: string; maxSteps: number }[] = [
  { id: 'mode1', label: '1. 교환 비율 이해하기', maxSteps: 3 },
  { id: 'mode2', label: '2. 교역 조건 판단하기', maxSteps: 4 },
  { id: 'mode3', label: '3. 자유 실험실', maxSteps: 1 },
  { id: 'mode4', label: '4. 실전 문제 풀이', maxSteps: 1 },
  { id: 'mode5', label: '5. 마더텅 실전 문제 풀이', maxSteps: 1 },
];

export default function App() {
  const [activeMode, setActiveMode] = useState<LearningMode>('mode1');
  const [stepRevealMode, setStepRevealMode] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [hideAnswers, setHideAnswers] = useState<boolean>(false);
  const [annotationTool, setAnnotationTool] = useState<AnnotationTool>('cursor');
  const [clearBoardSignal, setClearBoardSignal] = useState<number>(0);
  const [resetSignal, setResetSignal] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [sandboxPreset, setSandboxPreset] = useState<SandboxExternalPreset | null>(null);
  const [motherTongFocusNum, setMotherTongFocusNum] = useState<number>(1);

  const activeModeConfig = MODE_ITEMS.find((m) => m.id === activeMode) ?? MODE_ITEMS[0];
  const maxStep = activeModeConfig.maxSteps;

  const handleSelectMode = (mode: LearningMode) => {
    setActiveMode(mode);
    setCurrentStep(1);
  };

  const handlePrevStep = useCallback(() => {
    setCurrentStep((s) => Math.max(1, s - 1));
  }, []);

  const handleNextStep = useCallback(() => {
    setCurrentStep((s) => Math.min(maxStep, s + 1));
  }, [maxStep]);

  // Keyboard arrow keys for step-by-step navigation (smartboard clicker / keyboard support)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!stepRevealMode) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNextStep();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrevStep();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stepRevealMode, handleNextStep, handlePrevStep]);

  // Sync fullscreen state with browser ESC exit
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in restricted iframes
    }
  };

  const handleResetAll = () => {
    setStepRevealMode(false);
    setCurrentStep(1);
    setHideAnswers(false);
    setAnnotationTool('cursor');
    setClearBoardSignal((c) => c + 1);
    setSandboxPreset(null);
    setMotherTongFocusNum(1);
    setResetSignal((r) => r + 1);
  };

  const handleSyncToSimulator = (config: MotherTongSimulatorConfig, fromProblemNumber: number) => {
    setSandboxPreset({
      config,
      fromProblemNumber,
      nonce: Date.now(),
    });
    setMotherTongFocusNum(fromProblemNumber);
    setActiveMode('mode3');
    setCurrentStep(1);
  };

  const handleReturnToMotherTong = (problemNumber: number) => {
    setMotherTongFocusNum(problemNumber);
    setActiveMode('mode5');
    setCurrentStep(1);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F294A] flex flex-col">
      {/* Top Bar (3-zone contract) */}
      <header className="bg-white border-b border-slate-200 px-4 md:px-8 py-3.5 sticky top-0 z-30">
        <div className="max-w-[1600px] mx-auto flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleSelectMode('mode1');
            }}
            className="font-display text-xl md:text-2xl font-extrabold tracking-tight text-[#0F294A] whitespace-nowrap shrink-0"
          >
            TRADE LAB
          </a>

          {/* Zone 2: 4 Mode Navigation Links */}
          <nav className="flex items-center gap-2 md:gap-6 overflow-x-auto" aria-label="학습 모드 메뉴">
            {MODE_ITEMS.map((item) => {
              const active = activeMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectMode(item.id)}
                  className={`py-1.5 text-sm md:text-base font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-[#0F294A] border-[#0F294A]'
                      : 'text-slate-500 border-transparent hover:text-[#0F294A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action (Fullscreen) */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0F294A] text-white text-sm font-bold hover:bg-[#1E3A5F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span>{isFullscreen ? '창 모드' : '전체 화면'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Subheader + Teacher Support Toolbar */}
      <div className="bg-white border-b border-slate-200 px-4 md:px-8 py-3">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <h1 className="font-bold text-[#0F294A]">교환 비율, 숫자 속 원리를 발견하다</h1>
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-slate-500 font-medium">통합사회2 국제 분업과 무역 교역 조건 집중 실험실</span>
          </div>
          <div className="flex items-center gap-4 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 text-[#1D4ED8]">
              <span className="w-3 h-3 rounded-xs bg-[#2563EB]" aria-hidden="true" />
              X재 (블루)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#0F766E]">
              <span className="w-3 h-3 rounded-xs bg-[#0D9488]" aria-hidden="true" />
              Y재 (청록)
            </span>
          </div>
        </div>
      </div>

      <TeacherToolbar
        stepRevealMode={stepRevealMode}
        onToggleStepRevealMode={() => {
          setStepRevealMode((v) => !v);
          setCurrentStep(1);
        }}
        currentStep={currentStep}
        maxStep={maxStep}
        onPrevStep={handlePrevStep}
        onNextStep={handleNextStep}
        hideAnswers={hideAnswers}
        onToggleHideAnswers={() => setHideAnswers((h) => !h)}
        annotationTool={annotationTool}
        onChangeAnnotationTool={setAnnotationTool}
        onClearBoard={() => setClearBoardSignal((c) => c + 1)}
        onResetAll={handleResetAll}
      />

      {/* Main Stage (Optimized for 1920x1080 Smartboard & Desktop) */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto px-4 md:px-8 py-6 md:py-8">
        {activeMode === 'mode1' && (
          <Mode01RatioUnderstanding
            key={`m1-${resetSignal}`}
            stepRevealMode={stepRevealMode}
            currentStep={currentStep}
            hideAnswers={hideAnswers}
            resetSignal={resetSignal}
          />
        )}
        {activeMode === 'mode2' && (
          <Mode02TradeConditions
            key={`m2-${resetSignal}`}
            stepRevealMode={stepRevealMode}
            currentStep={currentStep}
            hideAnswers={hideAnswers}
          />
        )}
        {activeMode === 'mode3' && (
          <Mode03Sandbox
            key={`m3-${resetSignal}`}
            hideAnswers={hideAnswers}
            externalPreset={sandboxPreset}
            onReturnToMotherTong={handleReturnToMotherTong}
          />
        )}
        {activeMode === 'mode4' && (
          <Mode04Practice key={`m4-${resetSignal}`} hideAnswers={hideAnswers} />
        )}
        {activeMode === 'mode5' && (
          <Mode05MotherTong
            key={`m5-${resetSignal}`}
            hideAnswers={hideAnswers}
            initialProblemNumber={motherTongFocusNum}
            onSyncToSimulator={handleSyncToSimulator}
          />
        )}
      </main>

      {/* Transparent Smartboard Annotation Layer */}
      <AnnotationCanvas tool={annotationTool} clearSignal={clearBoardSignal} />
    </div>
  );
}
