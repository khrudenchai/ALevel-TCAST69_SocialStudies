import { useEffect, useState } from 'react';
import {
  AppPage,
  LessonProgressRecord,
  QuizSessionResult,
  StudentInfo
} from './types';
import { soundEngine } from './utils/sound';
import { stopSpeech } from './utils/speech';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { WelcomePage } from './components/WelcomePage';
import { QuizPage } from './components/QuizPage';
import { ScoreSummaryPage } from './components/ScoreSummaryPage';
import { FlashCardPage } from './components/FlashCardPage';
import { SpecialLessonsPage } from './components/SpecialLessonsPage';

const STUDENT_STORAGE_KEY = 'tcas69_student_info';
const LESSON_PROGRESS_KEY = 'tcas69_special_lessons_progress';
const FLASHCARD_MASTERED_KEY = 'tcas69_flashcard_mastered';

const DEFAULT_STUDENT: StudentInfo = {
  fullName: '',
  className: '',
  studentNumber: ''
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());

  const [student, setStudent] = useState<StudentInfo>(() => {
    try {
      const raw = localStorage.getItem(STUDENT_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as StudentInfo) : DEFAULT_STUDENT;
    } catch {
      return DEFAULT_STUDENT;
    }
  });

  const [lessonProgress, setLessonProgress] = useState<
    Record<string, LessonProgressRecord>
  >(() => {
    try {
      const raw = localStorage.getItem(LESSON_PROGRESS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, LessonProgressRecord>) : {};
    } catch {
      return {};
    }
  });

  const [masteredFlashcards, setMasteredFlashcards] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FLASHCARD_MASTERED_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [quizSessionKey, setQuizSessionKey] = useState<number>(1);
  const [lastResult, setLastResult] = useState<QuizSessionResult | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(student));
    } catch {
      // Ignore storage quota errors
    }
  }, [student]);

  useEffect(() => {
    try {
      localStorage.setItem(LESSON_PROGRESS_KEY, JSON.stringify(lessonProgress));
    } catch {
      // Ignore storage quota errors
    }
  }, [lessonProgress]);

  useEffect(() => {
    try {
      localStorage.setItem(
        FLASHCARD_MASTERED_KEY,
        JSON.stringify(masteredFlashcards)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [masteredFlashcards]);

  const canEnterWorkspace =
    student.fullName.trim().length > 0 &&
    student.className.trim().length > 0 &&
    student.studentNumber.trim().length > 0;

  const handleNavigate = (page: AppPage) => {
    stopSpeech();
    if (page !== 'lessons') {
      setSelectedLessonId(null);
    }
    if (page === 'quiz' || page === 'exam') {
      setQuizSessionKey((k) => k + 1);
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setIsMuted(nextMuted);
    if (nextMuted) {
      stopSpeech();
    }
  };

  const handleToggleMastered = (id: string, mastered: boolean) => {
    setMasteredFlashcards((prev) => {
      if (mastered) {
        return prev.includes(id) ? prev : [...prev, id];
      }
      return prev.filter((item) => item !== id);
    });
  };

  const handleUpdateLessonProgress = (
    lessonId: string,
    record: LessonProgressRecord
  ) => {
    setLessonProgress((prev) => ({ ...prev, [lessonId]: record }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F7] text-[#1D1D1F]">
      <Header
        currentPage={currentPage}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onNavigate={handleNavigate}
        canEnterWorkspace={canEnterWorkspace}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            student={student}
            onUpdateStudent={setStudent}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'welcome' && (
          <WelcomePage student={student} onNavigate={handleNavigate} />
        )}

        {(currentPage === 'quiz' || currentPage === 'exam') && (
          <QuizPage
            key={`${currentPage}-${quizSessionKey}`}
            mode={currentPage}
            student={student}
            onFinish={(res) => {
              setLastResult(res);
              setCurrentPage('score');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToWelcome={() => handleNavigate('welcome')}
          />
        )}

        {currentPage === 'score' && lastResult && (
          <ScoreSummaryPage
            result={lastResult}
            onRetry={(mode) => handleNavigate(mode)}
            onNavigate={handleNavigate}
            onOpenLesson={(lessonId) => {
              setSelectedLessonId(lessonId);
              setCurrentPage('lessons');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {currentPage === 'flashcards' && (
          <FlashCardPage
            masteredIds={masteredFlashcards}
            onToggleMastered={handleToggleMastered}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {currentPage === 'lessons' && (
          <SpecialLessonsPage
            student={student}
            initialLessonId={selectedLessonId}
            progressMap={lessonProgress}
            onUpdateProgress={handleUpdateLessonProgress}
            onBackHome={() => handleNavigate('home')}
          />
        )}
      </main>
    </div>
  );
}
