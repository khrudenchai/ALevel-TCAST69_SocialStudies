import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  Volume2,
  XCircle
} from 'lucide-react';
import { QuizAnswerRecord, QuizQuestion, QuizSessionResult, StudentInfo } from '../types';
import { QUIZ_QUESTIONS } from '../data/questions';
import { TOPICS } from '../data/topics';
import { shuffleArray } from '../utils/shuffle';
import {
  playClickSound,
  playCorrectSound,
  playStreakSound,
  playWrongSound,
  unlockAudio
} from '../utils/sound';
import { speakThai, stopSpeech, unlockSpeech } from '../utils/speech';
import { ContentModal } from './ContentModal';
import { ConfettiBurst } from './ConfettiBurst';
import { StreakToast } from './StreakToast';

interface QuizPageProps {
  mode: 'quiz' | 'exam';
  student: StudentInfo;
  onFinish: (result: QuizSessionResult) => void;
  onBackToWelcome: () => void;
}

interface PreparedQuestion extends QuizQuestion {
  shuffledOptions: string[];
}

const EXAM_SECONDS_PER_QUESTION = 100;

export const QuizPage: React.FC<QuizPageProps> = ({
  mode,
  student,
  onFinish,
  onBackToWelcome
}) => {
  const isExam = mode === 'exam';

  // Always shuffle questions and options on mount
  const preparedQuestions: PreparedQuestion[] = useMemo(() => {
    const shuffledQs = shuffleArray(QUIZ_QUESTIONS);
    return shuffledQs.map((q) => ({
      ...q,
      shuffledOptions: shuffleArray(q.options)
    }));
  }, []);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [records, setRecords] = useState<QuizAnswerRecord[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(EXAM_SECONDS_PER_QUESTION);

  // Streak & Feedback states (Quiz Mode)
  const [streak, setStreak] = useState(0);
  const [showStreakToast, setShowStreakToast] = useState(false);
  const [toastStreakVal, setToastStreakVal] = useState(3);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const toastTimerRef = useRef<number | null>(null);
  const questionTopRef = useRef<HTMLDivElement | null>(null);

  const currentQuestion = preparedQuestions[currentIndex];
  const matchedTopic = useMemo(() => {
    if (!currentQuestion) return null;
    return TOPICS.find((t) => t.id === currentQuestion.topicId) || null;
  }, [currentQuestion]);

  useEffect(() => {
    return () => {
      stopSpeech();
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Countdown timer for Real Exam Simulation (100 seconds per question)
  useEffect(() => {
    if (!isExam) return;
    setTimeLeft(EXAM_SECONDS_PER_QUESTION);
  }, [isExam, currentIndex]);

  useEffect(() => {
    if (!isExam) return;
    if (timeLeft <= 0) {
      // Auto-submit timeout for current question
      handleExamTimeout();
      return;
    }
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExam, timeLeft, currentIndex]);

  const finishSession = (finalRecords: QuizAnswerRecord[]) => {
    stopSpeech();
    const religionRecords = finalRecords.filter((r) => r.strand === 'religion');
    const economicsRecords = finalRecords.filter((r) => r.strand === 'economics');
    const result: QuizSessionResult = {
      mode,
      student,
      totalQuestions: preparedQuestions.length,
      correctCount: finalRecords.filter((r) => r.isCorrect).length,
      religionCorrect: religionRecords.filter((r) => r.isCorrect).length,
      religionTotal: religionRecords.length,
      economicsCorrect: economicsRecords.filter((r) => r.isCorrect).length,
      economicsTotal: economicsRecords.length,
      records: finalRecords,
      completedAt: new Date().toISOString()
    };
    onFinish(result);
  };

  const handleExamTimeout = () => {
    const newRecord: QuizAnswerRecord = {
      questionId: currentQuestion.id,
      topicId: currentQuestion.topicId,
      strand: currentQuestion.strand,
      topicTitle: currentQuestion.topicTitle,
      question: currentQuestion.question,
      selectedAnswer: selectedOption,
      correctAnswer: currentQuestion.correctAnswer,
      isCorrect: selectedOption === currentQuestion.correctAnswer,
      timedOut: selectedOption === null,
      explanation: currentQuestion.explanation
    };
    const updated = [...records, newRecord];
    setRecords(updated);
    setSelectedOption(null);

    if (currentIndex + 1 < preparedQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      questionTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      finishSession(updated);
    }
  };

  const handleSelectOption = (opt: string) => {
    void unlockAudio();
    if (isExam) {
      playClickSound();
      setSelectedOption(opt);
      return;
    }

    if (hasAnswered) return;

    setSelectedOption(opt);
    setHasAnswered(true);

    const isCorrect = opt === currentQuestion.correctAnswer;
    const newRecord: QuizAnswerRecord = {
      questionId: currentQuestion.id,
      topicId: currentQuestion.topicId,
      strand: currentQuestion.strand,
      topicTitle: currentQuestion.topicTitle,
      question: currentQuestion.question,
      selectedAnswer: opt,
      correctAnswer: currentQuestion.correctAnswer,
      isCorrect,
      explanation: currentQuestion.explanation
    };
    setRecords((prev) => [...prev, newRecord]);

    if (isCorrect) {
      playCorrectSound();
      setConfettiTrigger((k) => k + 1);
      const nextStreak = streak + 1;
      setStreak(nextStreak);

      if (nextStreak >= 3 && nextStreak % 3 === 0) {
        playStreakSound();
        setToastStreakVal(nextStreak);
        setShowStreakToast(true);
        if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = window.setTimeout(() => {
          setShowStreakToast(false);
        }, 3000);
      }
    } else {
      playWrongSound();
      setStreak(0);
    }
  };

  const handleNextQuestion = () => {
    void unlockAudio();
    stopSpeech();
    playClickSound();

    if (isExam) {
      const newRecord: QuizAnswerRecord = {
        questionId: currentQuestion.id,
        topicId: currentQuestion.topicId,
        strand: currentQuestion.strand,
        topicTitle: currentQuestion.topicTitle,
        question: currentQuestion.question,
        selectedAnswer: selectedOption,
        correctAnswer: currentQuestion.correctAnswer,
        isCorrect: selectedOption === currentQuestion.correctAnswer,
        explanation: currentQuestion.explanation
      };
      const updated = [...records, newRecord];
      setRecords(updated);
      setSelectedOption(null);

      if (currentIndex + 1 < preparedQuestions.length) {
        setCurrentIndex((prev) => prev + 1);
        questionTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        finishSession(updated);
      }
      return;
    }

    // Normal Quiz mode
    if (!hasAnswered) return;
    setSelectedOption(null);
    setHasAnswered(false);

    if (currentIndex + 1 < preparedQuestions.length) {
      setCurrentIndex((prev) => prev + 1);
      questionTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      finishSession(records);
    }
  };

  const handleReadAloud = () => {
    void unlockAudio();
    unlockSpeech();
    const choicesText = currentQuestion.shuffledOptions
      .map((opt, idx) => `ตัวเลือกที่ ${idx + 1} ${opt}`)
      .join(' ... ');
    const fullText = `ข้อที่ ${currentIndex + 1} ... ${currentQuestion.question} ... ${choicesText}`;
    speakThai(fullText, { rate: 1.0 });
  };

  const progressPct = ((currentIndex + 1) / preparedQuestions.length) * 100;
  const timerPct = (timeLeft / EXAM_SECONDS_PER_QUESTION) * 100;

  return (
    <div
      ref={questionTopRef}
      className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 safe-page-top safe-page-bottom space-y-6"
    >
      {/* Confetti Canvas & Streak Toast (Quiz mode) */}
      {!isExam && (
        <>
          <ConfettiBurst triggerKey={confettiTrigger} />
          <StreakToast visible={showStreakToast} streakCount={toastStreakVal} />
        </>
      )}

      {/* Top Progress & Mode Bar */}
      <div className="rounded-2xl bg-white p-4 sm:p-5 border border-black/[0.06] shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#6E6E73]">
            <span className="font-semibold text-[#1D1D1F]">
              {isExam ? 'จำลองการสอบจริง' : 'โหมดติว Inline Checkpoint'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              ข้อที่ {currentIndex + 1} / {preparedQuestions.length}
            </span>
            {!isExam && streak > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#D97706] tabular-nums">
                  <Flame className="h-3.5 w-3.5 fill-amber-400" />
                  ถูกติดกัน {streak} ข้อ
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            {isExam && (
              <div
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-mono font-bold tabular-nums border ${
                  timeLeft <= 10
                    ? 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/25'
                    : timeLeft <= 25
                    ? 'bg-[#D97706]/10 text-[#D97706] border-[#D97706]/25'
                    : 'bg-[#F5F5F7] text-[#1D1D1F] border-black/[0.08]'
                }`}
              >
                <Clock className="h-4 w-4" />
                <span>{timeLeft} วินาที</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                stopSpeech();
                onBackToWelcome();
              }}
              className="text-xs font-medium text-[#6E6E73] hover:text-[#1D1D1F] px-2.5 py-1.5 rounded-lg hover:bg-black/[0.04] transition-colors cursor-pointer whitespace-nowrap"
            >
              ออกจากห้องสอบ
            </button>
          </div>
        </div>

        {/* Question Progress Bar */}
        <div className="h-2 w-full rounded-full bg-[#F5F5F7] overflow-hidden">
          <div
            className="h-full bg-[#0071E3] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Exam Timer Bar */}
        {isExam && (
          <div className="h-1.5 w-full rounded-full bg-[#F5F5F7] overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 linear ${
                timeLeft <= 10
                  ? 'bg-[#DC2626]'
                  : timeLeft <= 25
                  ? 'bg-[#D97706]'
                  : 'bg-[#059669]'
              }`}
              style={{ width: `${timerPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Inline Completed Checkpoint Trail (shows previous answered items subtly pushed above) */}
      {records.length > 0 && !isExam && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {records.map((rec, idx) => (
            <div
              key={`${rec.questionId}-${idx}`}
              className={`h-2.5 min-w-5 flex-1 rounded-full transition-colors ${
                rec.isCorrect ? 'bg-[#34C759]' : 'bg-[#FF3B30]'
              }`}
              title={`ข้อ ${idx + 1}: ${rec.isCorrect ? 'ถูก' : 'ผิด'}`}
            />
          ))}
        </div>
      )}

      {/* Main Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl bg-white p-6 sm:p-8 shadow-sm border border-black/[0.06] space-y-6"
        >
          {/* Question Header + Listen Button */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-medium text-[#6E6E73]">
              {currentQuestion.strand === 'religion'
                ? 'สาระศาสนา ศีลธรรม จริยธรรม'
                : 'สาระเศรษฐศาสตร์'}
            </div>

            <button
              type="button"
              onClick={handleReadAloud}
              className="flex items-center gap-1.5 rounded-xl bg-[#F5F5F7] px-3.5 py-2 text-xs sm:text-sm font-medium text-[#1D1D1F] border border-black/[0.06] hover:bg-black/[0.05] active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Volume2 className="h-4 w-4 text-[#0071E3]" />
              <span>ฟังเสียงโจทย์</span>
            </button>
          </div>

          {/* Question Text */}
          <div className="space-y-3">
            <h2 className="text-base sm:text-xl font-semibold text-[#1D1D1F] leading-relaxed">
              {currentQuestion.question}
            </h2>

            {currentQuestion.subItems && currentQuestion.subItems.length > 0 && (
              <div className="rounded-2xl bg-[#F5F5F7] p-4 space-y-1.5 text-sm sm:text-base text-[#1D1D1F]">
                {currentQuestion.subItems.map((item, idx) => (
                  <p key={idx}>{item}</p>
                ))}
              </div>
            )}
          </div>

          {/* Randomized Choices */}
          <div className="space-y-3">
            {currentQuestion.shuffledOptions.map((option, idx) => {
              const isSelected = selectedOption === option;
              const isCorrectOption = option === currentQuestion.correctAnswer;

              let optionStyle =
                'bg-[#F5F5F7] border-black/[0.06] text-[#1D1D1F] hover:bg-black/[0.04]';

              if (isExam) {
                if (isSelected) {
                  optionStyle =
                    'bg-[#0071E3]/10 border-[#0071E3] text-[#1D1D1F] ring-1 ring-[#0071E3]';
                }
              } else if (hasAnswered) {
                if (isCorrectOption) {
                  optionStyle =
                    'bg-[#16A34A]/10 border-[#16A34A] text-[#14532D]';
                } else if (isSelected && !isCorrectOption) {
                  optionStyle =
                    'bg-[#DC2626]/10 border-[#DC2626] text-[#7F1D1D]';
                } else {
                  optionStyle = 'bg-[#F5F5F7]/60 border-black/[0.04] text-[#6E6E73]';
                }
              }

              return (
                <button
                  key={`${currentQuestion.id}-opt-${idx}`}
                  type="button"
                  disabled={!isExam && hasAnswered}
                  onClick={() => handleSelectOption(option)}
                  className={`w-full text-left rounded-2xl p-4 sm:p-4.5 border transition-all flex items-start justify-between gap-3 ${
                    !isExam && hasAnswered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                  } ${optionStyle}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white border border-black/[0.08] text-xs font-bold tabular-nums shrink-0 mt-0.5 text-[#1D1D1F]">
                      {idx + 1}
                    </span>
                    <span className="text-sm sm:text-base leading-relaxed font-medium">
                      {option}
                    </span>
                  </div>

                  {!isExam && hasAnswered && isCorrectOption && (
                    <CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0 mt-0.5" />
                  )}
                  {!isExam && hasAnswered && isSelected && !isCorrectOption && (
                    <XCircle className="h-5 w-5 text-[#DC2626] shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Instant Explanation in Normal Quiz Mode */}
          {!isExam && hasAnswered && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-2xl p-4 sm:p-5 border text-sm sm:text-base leading-relaxed ${
                selectedOption === currentQuestion.correctAnswer
                  ? 'bg-[#16A34A]/8 border-[#16A34A]/25 text-[#14532D]'
                  : 'bg-[#F5F5F7] border-black/[0.08] text-[#1D1D1F]'
              }`}
            >
              <div className="font-bold mb-1">
                {selectedOption === currentQuestion.correctAnswer
                  ? 'ถูกต้อง! เยี่ยมมาก'
                  : 'ยังไม่ถูก ลองดูคำอธิบายเพิ่มเติมนะ'}
              </div>
              <p>{currentQuestion.explanation}</p>
            </motion.div>
          )}

          {/* Action Footer */}
          <div className="pt-2 flex items-center justify-end gap-3">
            {isExam ? (
              <button
                type="button"
                disabled={!selectedOption}
                onClick={handleNextQuestion}
                className="flex items-center gap-2 rounded-xl bg-[#0071E3] px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-[#0077ED] disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                <span>
                  {currentIndex + 1 < preparedQuestions.length
                    ? 'ถัดไป'
                    : 'ส่งข้อสอบและดูคะแนน'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              hasAnswered && (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="flex items-center gap-2 rounded-xl bg-[#0071E3] px-6 py-3 text-sm sm:text-base font-semibold text-white hover:bg-[#0077ED] active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {currentIndex + 1 < preparedQuestions.length
                      ? 'ถัดไป'
                      : 'ดูการ์ดสรุปคะแนน'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Floating Action Button "เนื้อหา" (ONLY in Normal Quiz mode, NEVER in Real Exam Simulation) */}
      {!isExam && matchedTopic && (
        <>
          <button
            type="button"
            onClick={() => {
              void unlockAudio();
              playClickSound();
              setIsModalOpen(true);
            }}
            className="fixed right-4 sm:right-8 safe-fab-bottom z-40 flex items-center gap-2 rounded-2xl bg-[#1D1D1F] text-white px-5 py-3.5 shadow-xl shadow-black/20 hover:bg-black/85 active:scale-95 transition-all cursor-pointer border border-white/15"
            aria-label="เปิดเนื้อหาทบทวนที่เกี่ยวข้องกับข้อสอบข้อนี้"
          >
            <BookOpen className="h-5 w-5 text-[#38BDF8]" />
            <span className="font-semibold text-sm sm:text-base whitespace-nowrap">เนื้อหา</span>
          </button>

          <ContentModal
            isOpen={isModalOpen}
            topic={matchedTopic}
            onClose={() => setIsModalOpen(false)}
          />
        </>
      )}
    </div>
  );
};
