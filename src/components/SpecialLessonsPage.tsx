import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  HelpCircle,
  Home,
  Lock,
  RotateCcw,
  Sparkles,
  XCircle
} from 'lucide-react';
import {
  LessonProgressRecord,
  LessonStep,
  SpecialLesson,
  StepExercise,
  StudentInfo
} from '../types';
import { SPECIAL_LESSONS } from '../data/specialLessons';
import { TopicDiagram } from './TopicDiagrams';
import { playClickSound, playCorrectSound, playWrongSound, unlockAudio } from '../utils/sound';
import { ConfettiBurst } from './ConfettiBurst';

interface SpecialLessonsPageProps {
  student: StudentInfo;
  initialLessonId?: string | null;
  progressMap: Record<string, LessonProgressRecord>;
  onUpdateProgress: (lessonId: string, record: LessonProgressRecord) => void;
  onBackHome: () => void;
}

const DEFAULT_PROGRESS: LessonProgressRecord = {
  completedStepIndices: [],
  stepScores: {},
  testLocked: false
};

export const SpecialLessonsPage: React.FC<SpecialLessonsPageProps> = ({
  student,
  initialLessonId,
  progressMap,
  onUpdateProgress,
  onBackHome
}) => {
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(
    initialLessonId || null
  );

  useEffect(() => {
    if (initialLessonId) {
      setSelectedLessonId(initialLessonId);
    }
  }, [initialLessonId]);

  const activeLesson = SPECIAL_LESSONS.find((l) => l.id === selectedLessonId) || null;

  if (activeLesson) {
    const progress = progressMap[activeLesson.id] || DEFAULT_PROGRESS;
    return (
      <LessonPlayer
        lesson={activeLesson}
        student={student}
        progress={progress}
        onSaveProgress={(rec) => onUpdateProgress(activeLesson.id, rec)}
        onExitToHub={() => setSelectedLessonId(null)}
      />
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 safe-page-top safe-page-bottom space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#059669]">
            <Sparkles className="h-4 w-4" />
            <span>บทเรียนพิเศษแบบเจาะลึกทีละขั้นตอน</span>
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#1D1D1F]">
            บทเรียนพิเศษ A-Level สังคมศึกษา (8 เรื่อง)
          </h1>
          <p className="mt-1 text-sm text-[#6E6E73]">
            เรียนเนื้อหาทีละขั้นผ่านการ์ด แผนภาพจำลอง และแบบฝึกทักษะ ก่อนเข้าทำแบบทดสอบเก็บคะแนนเรื่องละ 10 ข้อ
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            playClickSound();
            onBackHome();
          }}
          className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#1D1D1F] border border-black/[0.08] hover:bg-black/[0.04] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Home className="h-4 w-4" />
          <span>กลับหน้าแรก</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SPECIAL_LESSONS.map((lesson) => {
          const prog = progressMap[lesson.id] || DEFAULT_PROGRESS;
          const completedSteps = prog.completedStepIndices.length;
          const totalSteps = lesson.steps.length;

          return (
            <motion.div
              key={lesson.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl bg-white p-6 border border-black/[0.06] shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-[#6E6E73]">
                  <span>
                    บทที่ {lesson.order} ·{' '}
                    {lesson.strand === 'religion' ? 'สาระศาสนาฯ' : 'สาระเศรษฐศาสตร์'}
                  </span>
                  <span className="font-mono tabular-nums">
                    {completedSteps}/{totalSteps} ขั้นตอน
                  </span>
                </div>

                <h2 className="text-lg font-bold text-[#1D1D1F]">{lesson.title}</h2>
                <p className="text-sm text-[#6E6E73] leading-relaxed">{lesson.subtitle}</p>
              </div>

              <div className="pt-3 border-t border-black/[0.05] flex flex-wrap items-center justify-between gap-3">
                {prog.lastTestScore ? (
                  <div className="text-xs font-semibold text-[#059669] tabular-nums">
                    สอบเก็บคะแนนแล้ว: {prog.lastTestScore.correct}/{prog.lastTestScore.total} คะแนน
                  </div>
                ) : (
                  <div className="text-xs text-[#6E6E73]">{lesson.durationLabel}</div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    void unlockAudio();
                    playClickSound();
                    setSelectedLessonId(lesson.id);
                  }}
                  className="flex items-center gap-1.5 rounded-xl bg-[#0071E3] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0077ED] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>{prog.testLocked ? 'ดูคะแนน / เรียนซ้ำ' : 'เข้าเรียนบทนี้'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * Lesson Player (Step-by-Step Interactive Content + Mixed Exercises + 10Q Test)
 * ============================================================================ */

interface LessonPlayerProps {
  lesson: SpecialLesson;
  student: StudentInfo;
  progress: LessonProgressRecord;
  onSaveProgress: (rec: LessonProgressRecord) => void;
  onExitToHub: () => void;
}

const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  student,
  progress,
  onSaveProgress,
  onExitToHub
}) => {
  // viewMode: 'step' (0..steps.length-1) or 'test' or 'scorecard'
  const [viewMode, setViewMode] = useState<'step' | 'test' | 'scorecard'>(
    progress.testLocked ? 'scorecard' : 'step'
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [confettiKey, setConfettiKey] = useState(0);

  // Final 10-question test state
  const [testAnswers, setTestAnswers] = useState<Record<string, string>>({});

  const currentStep = lesson.steps[stepIndex];
  const allStepsCompleted = lesson.steps.every((_, i) =>
    progress.completedStepIndices.includes(i)
  );

  const handleRestartLesson = () => {
    void unlockAudio();
    playClickSound();
    // Unlock the graded test ONLY after re-studying the lesson steps from Step 1
    onSaveProgress({
      completedStepIndices: [],
      stepScores: {},
      testLocked: false,
      lastTestScore: progress.lastTestScore
    });
    setStepIndex(0);
    setTestAnswers({});
    setViewMode('step');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStepExercisesComplete = (correct: number, total: number) => {
    const completedSet = new Set(progress.completedStepIndices);
    completedSet.add(stepIndex);
    onSaveProgress({
      ...progress,
      completedStepIndices: Array.from(completedSet),
      stepScores: {
        ...progress.stepScores,
        [stepIndex]: { correct, total }
      }
    });
  };

  const handleSubmitFinalTest = () => {
    void unlockAudio();
    let correctCount = 0;
    for (const q of lesson.finalTest) {
      if (testAnswers[q.id] === q.correctAnswer) {
        correctCount += 1;
      }
    }

    if (correctCount >= 6) {
      playCorrectSound();
      setConfettiKey((k) => k + 1);
    } else {
      playClickSound();
    }

    onSaveProgress({
      ...progress,
      testLocked: true,
      lastTestScore: {
        correct: correctCount,
        total: lesson.finalTest.length,
        completedAt: new Date().toISOString()
      }
    });
    setViewMode('scorecard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 safe-page-top safe-page-bottom space-y-6">
      <ConfettiBurst triggerKey={confettiKey} />

      {/* Header Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExitToHub}
          className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#1D1D1F] border border-black/[0.08] hover:bg-black/[0.04] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>รวมบทเรียนพิเศษ (8 เรื่อง)</span>
        </button>

        <div className="text-xs font-medium text-[#6E6E73] tabular-nums">
          บทที่ {lesson.order} · {lesson.title}
        </div>
      </div>

      {/* Stepper Bar */}
      <div className="rounded-2xl bg-white p-4 border border-black/[0.06] flex flex-wrap items-center gap-2">
        {lesson.steps.map((st, idx) => {
          const isDone = progress.completedStepIndices.includes(idx);
          const isActive = viewMode === 'step' && stepIndex === idx;
          return (
            <button
              key={st.id}
              type="button"
              disabled={progress.testLocked}
              onClick={() => {
                setViewMode('step');
                setStepIndex(idx);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                isActive
                  ? 'bg-[#0071E3] text-white'
                  : isDone
                  ? 'bg-[#16A34A]/10 text-[#15803D]'
                  : 'bg-[#F5F5F7] text-[#6E6E73]'
              }`}
            >
              <span>ขั้นที่ {idx + 1}</span>
              {isDone && <CheckCircle2 className="h-3.5 w-3.5" />}
            </button>
          );
        })}

        <button
          type="button"
          disabled={progress.testLocked || !allStepsCompleted}
          onClick={() => {
            setViewMode('test');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`ml-auto px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
            viewMode === 'test'
              ? 'bg-[#1D1D1F] text-white'
              : 'bg-[#F5F5F7] text-[#1D1D1F] border border-black/[0.08]'
          }`}
        >
          {progress.testLocked ? (
            <>
              <Lock className="h-3.5 w-3.5" />
              <span>ทดสอบแล้ว (ล็อก)</span>
            </>
          ) : (
            <span>แบบทดสอบเก็บคะแนน (10 ข้อ)</span>
          )}
        </button>
      </div>

      {/* VIEW 1: LESSON STEP */}
      {viewMode === 'step' && currentStep && (
        <StepContentView
          key={currentStep.id}
          step={currentStep}
          savedScore={progress.stepScores[stepIndex]}
          onCompleteExercises={handleStepExercisesComplete}
          isLastStep={stepIndex === lesson.steps.length - 1}
          allStepsCompleted={allStepsCompleted}
          onNext={() => {
            if (stepIndex < lesson.steps.length - 1) {
              setStepIndex((p) => p + 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              setViewMode('test');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        />
      )}

      {/* VIEW 2: 10-QUESTION 5-CHOICE GRADED TEST */}
      {viewMode === 'test' && (
        <div className="rounded-3xl bg-white p-6 sm:p-8 border border-black/[0.06] shadow-sm space-y-6">
          {progress.testLocked ? (
            <div className="text-center py-8 space-y-4">
              <Lock className="h-10 w-10 text-[#6E6E73] mx-auto" />
              <h2 className="text-xl font-bold text-[#1D1D1F]">
                แบบทดสอบเก็บคะแนนถูกล็อกแล้ว
              </h2>
              <p className="text-sm text-[#6E6E73] max-w-md mx-auto">
                นักเรียนได้ทำแบบทดสอบเก็บคะแนนของหัวข้อนี้ไปแล้ว หากต้องการทำข้อสอบเก็บคะแนนอีกครั้ง กรุณากดปุ่ม "เรียนซ้ำ" เพื่อทบทวนบทเรียนใหม่อีกครั้ง
              </p>
              <button
                type="button"
                onClick={handleRestartLesson}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0071E3] px-5 py-3 text-sm font-semibold text-white cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>เรียนซ้ำหัวข้อนี้</span>
              </button>
            </div>
          ) : (
            <>
              <div className="pb-4 border-b border-black/[0.06]">
                <div className="text-xs font-medium text-[#0071E3]">
                  แบบทดสอบเก็บคะแนนท้ายบท (5 ตัวเลือก · 10 ข้อ)
                </div>
                <h2 className="mt-1 text-xl sm:text-2xl font-bold text-[#1D1D1F]">
                  {lesson.title}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-[#6E6E73]">
                  ทำได้เพียงครั้งเดียวต่อการเข้าเรียน 1 รอบ (หากต้องการทำซ้ำต้องเข้าเรียนบทเรียนนี้ใหม่อีกครั้ง)
                </p>
              </div>

              <div className="space-y-6">
                {lesson.finalTest.map((q, qIdx) => (
                  <div
                    key={q.id}
                    className="rounded-2xl bg-[#F5F5F7] p-5 border border-black/[0.06] space-y-3"
                  >
                    <p className="font-semibold text-sm sm:text-base text-[#1D1D1F]">
                      ข้อ {qIdx + 1}. {q.question}
                    </p>
                    <div className="space-y-2">
                      {q.options.map((opt, optIdx) => {
                        const selected = testAnswers[q.id] === opt;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => {
                              playClickSound();
                              setTestAnswers((prev) => ({ ...prev, [q.id]: opt }));
                            }}
                            className={`w-full text-left rounded-xl p-3.5 text-sm border transition-all flex items-start gap-3 cursor-pointer ${
                              selected
                                ? 'bg-[#0071E3]/10 border-[#0071E3] text-[#1D1D1F] font-semibold'
                                : 'bg-white border-black/[0.06] text-[#1D1D1F] hover:bg-black/[0.03]'
                            }`}
                          >
                            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#F5F5F7] text-xs font-bold tabular-nums shrink-0">
                              {optIdx + 1}
                            </span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <div className="text-sm text-[#6E6E73] tabular-nums">
                  ตอบแล้ว {Object.keys(testAnswers).length} / {lesson.finalTest.length} ข้อ
                </div>
                <button
                  type="button"
                  disabled={Object.keys(testAnswers).length < lesson.finalTest.length}
                  onClick={handleSubmitFinalTest}
                  className="rounded-xl bg-[#0071E3] px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-[#0077ED] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  ส่งคำตอบและดูการ์ดสรุปคะแนน
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* VIEW 3: LESSON SCORE SUMMARY CARD */}
      {viewMode === 'scorecard' && progress.lastTestScore && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl bg-white p-6 sm:p-10 border border-black/[0.06] shadow-sm space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-black/[0.06]">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#059669]">
                <Award className="h-4 w-4" />
                <span>การ์ดสรุปคะแนนบทเรียนพิเศษ</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1D1D1F]">
                เรื่อง: {lesson.title}
              </h2>
              <p className="text-sm text-[#6E6E73] tabular-nums">
                ผู้เรียน: {student.fullName || 'นักเรียนผู้เข้าเรียน'} · ชั้น{' '}
                {student.className || '-'} · เลขที่ {student.studentNumber || '-'}
              </p>
            </div>

            <div className="rounded-2xl bg-[#F5F5F7] px-6 py-4 text-center border border-black/[0.06]">
              <div className="text-xs text-[#6E6E73]">คะแนนเก็บท้ายบท</div>
              <div className="text-3xl font-bold text-[#0071E3] tabular-nums mt-1">
                {progress.lastTestScore.correct} / {progress.lastTestScore.total}
              </div>
              <div className="text-xs font-semibold text-[#1D1D1F] tabular-nums">
                {Math.round(
                  (progress.lastTestScore.correct / progress.lastTestScore.total) * 100
                )}
                %
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06] text-xs sm:text-sm text-[#6E6E73]">
            สถานะข้อสอบเก็บคะแนน: <span className="font-semibold text-[#1D1D1F]">ทำเสร็จแล้ว (ไม่สามารถทำซ้ำได้จนกว่าจะกดเรียนซ้ำหัวข้อนี้)</span>
          </div>

          {/* Review of Test Answers if student just finished in this session */}
          {Object.keys(testAnswers).length > 0 && (
            <div className="space-y-3">
              <h3 className="text-base font-bold text-[#1D1D1F]">เฉลยแบบทดสอบท้ายบท</h3>
              {lesson.finalTest.map((q, idx) => {
                const chosen = testAnswers[q.id];
                const correct = chosen === q.correctAnswer;
                return (
                  <div
                    key={q.id}
                    className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06] text-xs sm:text-sm space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2 font-semibold text-[#1D1D1F]">
                      <span>
                        ข้อ {idx + 1}. {q.question}
                      </span>
                      {correct ? (
                        <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0" />
                      ) : (
                        <XCircle className="h-4 w-4 text-[#DC2626] shrink-0" />
                      )}
                    </div>
                    <div className={correct ? 'text-[#16A34A]' : 'text-[#DC2626]'}>
                      คำตอบที่เลือก: {chosen}
                    </div>
                    {!correct && (
                      <div className="text-[#16A34A] font-medium">
                        เฉลยที่ถูก: {q.correctAnswer}
                      </div>
                    )}
                    <div className="text-[#6E6E73]">{q.explanation}</div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleRestartLesson}
              className="flex items-center gap-2 rounded-xl bg-[#0071E3] px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-[#0077ED] active:scale-95 transition-all cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>เรียนซ้ำ</span>
            </button>

            <button
              type="button"
              onClick={onExitToHub}
              className="flex items-center gap-2 rounded-xl bg-[#F5F5F7] px-5 py-3 text-sm sm:text-base font-semibold text-[#1D1D1F] border border-black/[0.08] hover:bg-black/[0.05] cursor-pointer"
            >
              <span>เลือกบทเรียนอื่น</span>
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

/* ============================================================================
 * Step Content & Interactive Checkpoint Exercises Sub-component
 * ============================================================================ */

interface StepContentViewProps {
  step: LessonStep;
  savedScore?: { correct: number; total: number };
  onCompleteExercises: (correct: number, total: number) => void;
  isLastStep: boolean;
  allStepsCompleted: boolean;
  onNext: () => void;
}

const StepContentView: React.FC<StepContentViewProps> = ({
  step,
  savedScore,
  onCompleteExercises,
  isLastStep,
  allStepsCompleted,
  onNext
}) => {
  const [carouselIdx, setCarouselIdx] = useState(0);
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [openAccordion, setOpenAccordion] = useState<number | null>(0);
  const [showThinkAnswer, setShowThinkAnswer] = useState(false);

  // Checkpoint exercises state
  const [exerciseResults, setExerciseResults] = useState<Record<string, boolean>>({});
  const [showSubScore, setShowSubScore] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  const activeCard = step.carouselCards[carouselIdx];
  const activeTab = step.tabs[activeTabIdx];
  const answeredCount = Object.keys(exerciseResults).length;
  const allExercisesDone = answeredCount === step.exercises.length;
  const currentScore = Object.values(exerciseResults).filter(Boolean).length;

  const handleExerciseEvaluated = (exId: string, isCorrect: boolean) => {
    const nextResults = { ...exerciseResults, [exId]: isCorrect };
    setExerciseResults(nextResults);
    if (Object.keys(nextResults).length === step.exercises.length) {
      const totalRight = Object.values(nextResults).filter(Boolean).length;
      onCompleteExercises(totalRight, step.exercises.length);
      setShowSubScore(true);
    }
  };

  const handleRedoExercises = () => {
    playClickSound();
    setExerciseResults({});
    setShowSubScore(false);
    setResetKey((k) => k + 1);
  };

  return (
    <div className="space-y-6">
      {/* Step Intro & Carousel */}
      <section className="rounded-3xl bg-white p-6 sm:p-8 border border-black/[0.06] shadow-sm space-y-5">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#0071E3]">
            <BookOpen className="h-3.5 w-3.5" />
            <span>ขั้นตอนที่ {step.stepNumber}</span>
          </div>
          <h2 className="mt-1 text-xl sm:text-2xl font-bold text-[#1D1D1F]">{step.title}</h2>
          <p className="mt-1 text-sm text-[#6E6E73]">{step.summary}</p>
        </div>

        {/* Carousel Card */}
        {activeCard && (
          <div className="rounded-2xl bg-[#F5F5F7] p-5 border border-black/[0.06] space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs text-[#6E6E73]">
              <span>การ์ดเนื้อหา</span>
              <span className="font-mono tabular-nums font-semibold text-[#1D1D1F]">
                {carouselIdx + 1} / {step.carouselCards.length}
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-[#1D1D1F]">
              {activeCard.heading}
            </h3>
            <p className="text-sm sm:text-base text-[#1D1D1F] leading-relaxed">
              {activeCard.body}
            </p>
            {activeCard.bulletPoints && (
              <ul className="space-y-2 text-sm text-[#1D1D1F]">
                {activeCard.bulletPoints.map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0071E3] shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}

            {step.carouselCards.length > 1 && (
              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIdx((p) => (p > 0 ? p - 1 : step.carouselCards.length - 1))
                  }
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-black/[0.08] text-xs font-medium cursor-pointer"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>การ์ดก่อนหน้า</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCarouselIdx((p) => (p < step.carouselCards.length - 1 ? p + 1 : 0))
                  }
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-black/[0.08] text-xs font-medium cursor-pointer"
                >
                  <span>การ์ดถัดไป</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Interactive Diagram Simulation */}
        {step.diagramId && <TopicDiagram diagramType={step.diagramId} />}

        {/* Tabs Section */}
        {step.tabs.length > 0 && activeTab && (
          <div className="rounded-2xl bg-[#F5F5F7] p-4 sm:p-5 border border-black/[0.06] space-y-3">
            <div className="flex flex-wrap gap-1.5 p-1 bg-white rounded-xl border border-black/[0.06] w-fit">
              {step.tabs.map((tab, idx) => (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setActiveTabIdx(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    idx === activeTabIdx
                      ? 'bg-[#1D1D1F] text-white'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="pt-1 space-y-1.5">
              <div className="font-bold text-sm sm:text-base text-[#1D1D1F]">
                {activeTab.title}
              </div>
              <p className="text-sm text-[#6E6E73] leading-relaxed">{activeTab.content}</p>
              {activeTab.bullets && (
                <ul className="space-y-1 text-xs sm:text-sm text-[#1D1D1F] pt-1">
                  {activeTab.bullets.map((b, i) => (
                    <li key={i}>• {b}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {/* Accordion Section */}
        {step.accordionItems.length > 0 && (
          <div className="space-y-2">
            {step.accordionItems.map((acc, idx) => {
              const isOpen = openAccordion === idx;
              return (
                <div
                  key={acc.title}
                  className="rounded-2xl bg-[#F5F5F7] border border-black/[0.06] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(isOpen ? null : idx)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left font-semibold text-sm text-[#1D1D1F] cursor-pointer"
                  >
                    <span>{acc.title}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-[#6E6E73] shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[#6E6E73] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-sm text-[#6E6E73] leading-relaxed">
                      {acc.content}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Think Question Callout */}
        <div className="rounded-2xl bg-[#0071E3]/6 p-5 border border-[#0071E3]/20 space-y-3">
          <div className="flex items-start gap-2.5">
            <HelpCircle className="h-5 w-5 text-[#0071E3] shrink-0 mt-0.5" />
            <div className="text-sm sm:text-base font-semibold text-[#1D1D1F]">
              {step.thinkQuestion.question}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowThinkAnswer((prev) => !prev)}
            className="text-xs font-semibold text-[#0071E3] hover:underline cursor-pointer"
          >
            {showThinkAnswer ? 'ซ่อนแนวคำตอบ' : 'ดูแนวคำตอบชวนคิด'}
          </button>
          {showThinkAnswer && (
            <p className="text-sm text-[#1D1D1F] bg-white rounded-xl p-3.5 border border-black/[0.06]">
              {step.thinkQuestion.guideAnswer}
            </p>
          )}
        </div>
      </section>

      {/* Checkpoint Exercises Section (2-3 mixed exercises per step) */}
      <section className="rounded-3xl bg-white p-6 sm:p-8 border border-black/[0.06] shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-[#1D1D1F]">
              แบบฝึกทักษะตรวจสอบความเข้าใจ (ขั้นที่ {step.stepNumber})
            </h3>
            <p className="text-xs sm:text-sm text-[#6E6E73]">
              ทำแบบฝึกทักษะให้ครบทั้ง {step.exercises.length} ข้อ เพื่อปลดล็อกขั้นตอนถัดไป
            </p>
          </div>
          <button
            type="button"
            onClick={handleRedoExercises}
            className="flex items-center gap-1.5 rounded-xl bg-[#F5F5F7] px-3 py-2 text-xs font-semibold text-[#1D1D1F] hover:bg-black/[0.05] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>ทำแบบฝึกทักษะซ้ำ</span>
          </button>
        </div>

        <div key={resetKey} className="space-y-4">
          {step.exercises.map((ex, idx) => (
            <ExerciseCard
              key={ex.id}
              index={idx + 1}
              exercise={ex}
              onEvaluated={(ok) => handleExerciseEvaluated(ex.id, ok)}
            />
          ))}
        </div>

        {/* Sub-step Score Summary Card */}
        {(showSubScore || savedScore) && (
          <div className="rounded-2xl bg-[#16A34A]/10 p-5 border border-[#16A34A]/25 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold text-[#15803D]">
                การ์ดสรุปคะแนนเรื่องย่อย · ขั้นที่ {step.stepNumber}
              </div>
              <div className="text-lg font-bold text-[#14532D] tabular-nums mt-0.5">
                ได้คะแนน{' '}
                {allExercisesDone
                  ? `${currentScore} / ${step.exercises.length}`
                  : savedScore
                  ? `${savedScore.correct} / ${savedScore.total}`
                  : `0 / ${step.exercises.length}`}{' '}
                ข้อ
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRedoExercises}
                className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#1D1D1F] border border-black/[0.08] hover:bg-black/[0.03] cursor-pointer"
              >
                ฝึกซ้ำอีกครั้ง
              </button>
              <button
                type="button"
                disabled={!allExercisesDone && !savedScore}
                onClick={onNext}
                className="flex items-center gap-1.5 rounded-xl bg-[#0071E3] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0077ED] disabled:opacity-40 cursor-pointer"
              >
                <span>
                  {isLastStep
                    ? allStepsCompleted
                      ? 'เข้าทำแบบทดสอบเก็บคะแนน (10 ข้อ)'
                      : 'ไปแบบทดสอบเก็บคะแนน'
                    : `ไปขั้นตอนที่ ${step.stepNumber + 1}`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

/* ============================================================================
 * Interactive Exercise Card (MCQ, Fill, True/False, Matching)
 * ============================================================================ */

interface ExerciseCardProps {
  index: number;
  exercise: StepExercise;
  onEvaluated: (isCorrect: boolean) => void;
}

const ExerciseCard: React.FC<ExerciseCardProps> = ({ index, exercise, onEvaluated }) => {
  const [done, setDone] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  // States for specific exercise types
  const [selectedMcq, setSelectedMcq] = useState<string | null>(null);
  const [fillText, setFillText] = useState('');
  const [matchingSelections, setMatchingSelections] = useState<Record<number, string>>({});

  const complete = (ok: boolean) => {
    void unlockAudio();
    setDone(true);
    setIsCorrect(ok);
    if (ok) playCorrectSound();
    else playWrongSound();
    onEvaluated(ok);
  };

  return (
    <div className="rounded-2xl bg-[#F5F5F7] p-4 sm:p-5 border border-black/[0.06] space-y-3">
      <div className="flex items-center justify-between gap-2 text-xs text-[#6E6E73]">
        <span>
          ข้อที่ {index} ·{' '}
          {exercise.type === 'mcq'
            ? 'ปรนัย'
            : exercise.type === 'fill'
            ? 'เติมคำ'
            : exercise.type === 'truefalse'
            ? 'ถูก / ผิด'
            : 'จับคู่'}
        </span>
        {done && (
          <span
            className={`font-semibold ${
              isCorrect ? 'text-[#16A34A]' : 'text-[#DC2626]'
            }`}
          >
            {isCorrect ? 'ถูกต้อง ✓' : 'ยังไม่ถูก'}
          </span>
        )}
      </div>

      <p className="font-semibold text-sm sm:text-base text-[#1D1D1F]">{exercise.prompt}</p>

      {/* 1. MCQ */}
      {exercise.type === 'mcq' && (
        <div className="space-y-2">
          {exercise.options.map((opt) => (
            <button
              key={opt}
              type="button"
              disabled={done}
              onClick={() => {
                setSelectedMcq(opt);
                complete(opt === exercise.correctAnswer);
              }}
              className={`w-full text-left rounded-xl p-3 text-sm border transition-all cursor-pointer disabled:cursor-default ${
                done
                  ? opt === exercise.correctAnswer
                    ? 'bg-[#16A34A]/15 border-[#16A34A] text-[#14532D] font-semibold'
                    : opt === selectedMcq
                    ? 'bg-[#DC2626]/10 border-[#DC2626] text-[#7F1D1D]'
                    : 'bg-white/60 border-black/[0.05] text-[#6E6E73]'
                  : 'bg-white border-black/[0.06] hover:bg-black/[0.03]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {/* 2. True / False */}
      {exercise.type === 'truefalse' && (
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'ถูก', val: true },
            { label: 'ผิด', val: false }
          ].map((btn) => (
            <button
              key={btn.label}
              type="button"
              disabled={done}
              onClick={() => complete(btn.val === exercise.correctIsTrue)}
              className={`rounded-xl py-3 text-sm font-semibold border transition-all cursor-pointer disabled:cursor-default ${
                done
                  ? btn.val === exercise.correctIsTrue
                    ? 'bg-[#16A34A]/15 border-[#16A34A] text-[#14532D]'
                    : 'bg-white/60 border-black/[0.05] text-[#6E6E73]'
                  : 'bg-white border-black/[0.06] hover:bg-black/[0.03]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      )}

      {/* 3. Fill in the blank */}
      {exercise.type === 'fill' && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            disabled={done}
            value={fillText}
            onChange={(e) => setFillText(e.target.value)}
            placeholder={exercise.hint}
            className="flex-1 min-w-[200px] rounded-xl bg-white px-3.5 py-2.5 text-sm border border-black/[0.08] focus:outline-none focus:ring-2 focus:ring-[#0071E3]"
          />
          <button
            type="button"
            disabled={done || !fillText.trim()}
            onClick={() => {
              const normalized = fillText.trim().toLowerCase();
              const ok = exercise.acceptedAnswers.some(
                (ans) => ans.toLowerCase() === normalized
              );
              complete(ok);
            }}
            className="rounded-xl bg-[#0071E3] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40 cursor-pointer"
          >
            ตรวจคำตอบ
          </button>
          {done && !isCorrect && (
            <div className="w-full text-xs font-semibold text-[#16A34A]">
              คำตอบที่ถูกต้อง: {exercise.displayAnswer}
            </div>
          )}
        </div>
      )}

      {/* 4. Matching */}
      {exercise.type === 'matching' && (
        <div className="space-y-2.5">
          {exercise.pairs.map((pair, pIdx) => (
            <div
              key={pair.left}
              className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center bg-white p-3 rounded-xl border border-black/[0.06]"
            >
              <div className="text-xs sm:text-sm font-semibold text-[#1D1D1F]">
                {pair.left}
              </div>
              <select
                disabled={done}
                value={matchingSelections[pIdx] || ''}
                onChange={(e) =>
                  setMatchingSelections((prev) => ({ ...prev, [pIdx]: e.target.value }))
                }
                className="rounded-lg bg-[#F5F5F7] px-3 py-2 text-xs sm:text-sm border border-black/[0.08]"
              >
                <option value="">-- เลือกคู่ที่ตรงกัน --</option>
                {exercise.pairs.map((optPair) => (
                  <option key={optPair.right} value={optPair.right}>
                    {optPair.right}
                  </option>
                ))}
              </select>
            </div>
          ))}
          {!done && (
            <button
              type="button"
              disabled={Object.keys(matchingSelections).length < exercise.pairs.length}
              onClick={() => {
                const allMatch = exercise.pairs.every(
                  (pair, pIdx) => matchingSelections[pIdx] === pair.right
                );
                complete(allMatch);
              }}
              className="rounded-xl bg-[#0071E3] px-4 py-2 text-xs sm:text-sm font-semibold text-white disabled:opacity-40 cursor-pointer"
            >
              ตรวจคำตอบจับคู่
            </button>
          )}
        </div>
      )}

      {done && (
        <div className="text-xs sm:text-sm text-[#6E6E73] bg-white rounded-xl p-3 border border-black/[0.05]">
          <span className="font-semibold text-[#1D1D1F]">คำอธิบาย: </span>
          {exercise.explanation}
        </div>
      )}
    </div>
  );
};
