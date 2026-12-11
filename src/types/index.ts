export type AppPage =
  | 'home'
  | 'welcome'
  | 'quiz'
  | 'exam'
  | 'score'
  | 'flashcards'
  | 'lessons';

export type SubjectStrand = 'religion' | 'economics';

export interface StudentInfo {
  fullName: string;
  className: string;
  studentNumber: string;
}

export interface TopicCarouselCard {
  subtitle: string;
  points: string[];
  highlightTip?: string;
}

export interface TopicItem {
  id: number;
  strand: SubjectStrand;
  title: string;
  shortDesc: string;
  examKeyPoint: string;
  cards: TopicCarouselCard[];
  diagramType: string;
}

export interface QuizQuestion {
  id: number;
  topicId: number;
  strand: SubjectStrand;
  topicTitle: string;
  question: string;
  subItems?: string[];
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface QuizAnswerRecord {
  questionId: number;
  topicId: number;
  strand: SubjectStrand;
  topicTitle: string;
  question: string;
  selectedAnswer: string | null;
  correctAnswer: string;
  isCorrect: boolean;
  timedOut?: boolean;
  explanation: string;
}

export interface QuizSessionResult {
  mode: 'quiz' | 'exam';
  student: StudentInfo;
  totalQuestions: number;
  correctCount: number;
  religionCorrect: number;
  religionTotal: number;
  economicsCorrect: number;
  economicsTotal: number;
  records: QuizAnswerRecord[];
  completedAt: string;
}

export interface FlashCardItem {
  id: string;
  topicId: number;
  strand: SubjectStrand;
  category: string;
  frontTitle: string;
  frontPrompt: string;
  backAnswer: string;
  backDetail: string;
}

// Special Lesson Types
export type ExerciseType = 'mcq' | 'fill' | 'truefalse' | 'matching';

export interface McqExercise {
  id: string;
  type: 'mcq';
  prompt: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface FillExercise {
  id: string;
  type: 'fill';
  prompt: string;
  hint: string;
  acceptedAnswers: string[];
  displayAnswer: string;
  explanation: string;
}

export interface TrueFalseExercise {
  id: string;
  type: 'truefalse';
  prompt: string;
  correctIsTrue: boolean;
  explanation: string;
}

export interface MatchingExercise {
  id: string;
  type: 'matching';
  prompt: string;
  pairs: { left: string; right: string }[];
  explanation: string;
}

export type StepExercise =
  | McqExercise
  | FillExercise
  | TrueFalseExercise
  | MatchingExercise;

export interface LessonStep {
  id: string;
  stepNumber: number;
  title: string;
  summary: string;
  carouselCards: {
    heading: string;
    body: string;
    bulletPoints?: string[];
  }[];
  accordionItems: {
    title: string;
    content: string;
  }[];
  tabs: {
    label: string;
    title: string;
    content: string;
    bullets?: string[];
  }[];
  thinkQuestion: {
    question: string;
    guideAnswer: string;
  };
  diagramId?: string;
  exercises: StepExercise[];
}

export interface LessonFinalQuestion {
  id: string;
  question: string;
  options: [string, string, string, string, string];
  correctAnswer: string;
  explanation: string;
}

export interface SpecialLesson {
  id: string;
  order: number;
  topicId: number;
  strand: SubjectStrand;
  title: string;
  subtitle: string;
  durationLabel: string;
  diagramId: string;
  steps: LessonStep[];
  finalTest: LessonFinalQuestion[];
}

export interface LessonProgressRecord {
  completedStepIndices: number[];
  stepScores: Record<number, { correct: number; total: number }>;
  testLocked: boolean;
  lastTestScore?: {
    correct: number;
    total: number;
    completedAt: string;
  };
}
