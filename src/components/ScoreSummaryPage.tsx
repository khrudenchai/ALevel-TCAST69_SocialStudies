import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Home,
  Layers,
  RotateCcw,
  Sparkles,
  XCircle
} from 'lucide-react';
import { AppPage, QuizSessionResult, TopicItem } from '../types';
import { TOPICS } from '../data/topics';
import { SPECIAL_LESSONS } from '../data/specialLessons';
import { ContentModal } from './ContentModal';

interface ScoreSummaryPageProps {
  result: QuizSessionResult;
  onRetry: (mode: 'quiz' | 'exam') => void;
  onNavigate: (page: AppPage) => void;
  onOpenLesson: (lessonId: string) => void;
}

export const ScoreSummaryPage: React.FC<ScoreSummaryPageProps> = ({
  result,
  onRetry,
  onNavigate,
  onOpenLesson
}) => {
  const [showReview, setShowReview] = useState(result.mode === 'exam');
  const [previewTopic, setPreviewTopic] = useState<TopicItem | null>(null);

  const totalPct = Math.round((result.correctCount / result.totalQuestions) * 100);
  const religionPct =
    result.religionTotal > 0
      ? Math.round((result.religionCorrect / result.religionTotal) * 100)
      : 0;
  const economicsPct =
    result.economicsTotal > 0
      ? Math.round((result.economicsCorrect / result.economicsTotal) * 100)
      : 0;

  const wrongRecords = result.records.filter((r) => !r.isCorrect);

  // SVG Line Chart points: 3 data nodes across strands
  const chartPoints = [
    { label: 'สาระศาสนาฯ', pct: religionPct, x: 95 },
    { label: 'สาระเศรษฐศาสตร์', pct: economicsPct, x: 260 },
    { label: 'คะแนนรวม', pct: totalPct, x: 425 }
  ];
  const toY = (pct: number) => 170 - (pct / 100) * 130;
  const polylinePoints = chartPoints.map((p) => `${p.x},${toY(p.pct)}`).join(' ');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10 safe-page-top safe-page-bottom space-y-8">
      {/* 1. Score Summary Card */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl bg-white p-6 sm:p-10 shadow-sm border border-black/[0.06] space-y-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-black/[0.06]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-[#0071E3]">
              <Award className="h-4 w-4" />
              <span>
                {result.mode === 'exam'
                  ? 'ผลการจำลองการสอบจริง A-Level'
                  : 'การ์ดสรุปคะแนนการติว A-Level'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1D1D1F]">
              {result.student.fullName}
            </h1>
            <div className="flex items-center gap-2 text-sm text-[#6E6E73] tabular-nums">
              <span>ชั้น {result.student.className}</span>
              <span aria-hidden="true">·</span>
              <span>เลขที่ {result.student.studentNumber}</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F5F5F7] px-6 py-4 text-center border border-black/[0.06]">
            <div className="text-xs font-medium text-[#6E6E73]">คะแนนที่ได้</div>
            <div className="mt-1 text-3xl sm:text-4xl font-bold text-[#0071E3] tabular-nums">
              {result.correctCount} / {result.totalQuestions}
            </div>
            <div className="text-xs font-semibold text-[#1D1D1F] tabular-nums mt-0.5">
              คิดเป็น {totalPct}%
            </div>
          </div>
        </div>

        {/* Strand KPIs + Line Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-3">
            <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06] flex items-center justify-between">
              <div>
                <div className="text-xs text-[#6E6E73]">สาระศาสนา ศีลธรรม จริยธรรม</div>
                <div className="text-lg font-bold text-[#1D1D1F] tabular-nums mt-0.5">
                  {result.religionCorrect} / {result.religionTotal} ข้อ
                </div>
              </div>
              <div className="text-xl font-bold text-[#059669] tabular-nums">
                {religionPct}%
              </div>
            </div>

            <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06] flex items-center justify-between">
              <div>
                <div className="text-xs text-[#6E6E73]">สาระเศรษฐศาสตร์</div>
                <div className="text-lg font-bold text-[#1D1D1F] tabular-nums mt-0.5">
                  {result.economicsCorrect} / {result.economicsTotal} ข้อ
                </div>
              </div>
              <div className="text-xl font-bold text-[#0071E3] tabular-nums">
                {economicsPct}%
              </div>
            </div>
          </div>

          {/* Line Chart showing % per subject strand */}
          <div className="lg:col-span-7 rounded-2xl bg-[#F5F5F7] p-4 sm:p-5 border border-black/[0.06]">
            <div className="text-sm font-semibold text-[#1D1D1F] mb-2">
              กราฟเส้นแสดงร้อยละ (%) ของคะแนนในแต่ละสาระ
            </div>
            <svg viewBox="0 0 520 215" className="w-full h-auto bg-white rounded-xl border border-black/[0.05] p-2">
              {/* Horizontal Percentage Grid Lines */}
              {[0, 25, 50, 75, 100].map((val) => {
                const y = toY(val);
                return (
                  <g key={val}>
                    <line x1="48" y1={y} x2="485" y2={y} stroke="#E2E8F0" strokeWidth="1" />
                    <text
                      x="40"
                      y={y + 4}
                      textAnchor="end"
                      fontSize="10"
                      fill="#64748B"
                      className="tabular-nums"
                    >
                      {val}%
                    </text>
                  </g>
                );
              })}

              {/* Line path */}
              <polyline
                fill="none"
                stroke="#0071E3"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePoints}
              />

              {/* Data Nodes & Labels */}
              {chartPoints.map((pt) => {
                const y = toY(pt.pct);
                return (
                  <g key={pt.label}>
                    <circle cx={pt.x} cy={y} r="6.5" fill="#FFFFFF" stroke="#0071E3" strokeWidth="3" />
                    <text
                      x={pt.x}
                      y={y - 12}
                      textAnchor="middle"
                      fontSize="12"
                      fontWeight="700"
                      fill="#1D1D1F"
                      className="tabular-nums"
                    >
                      {pt.pct}%
                    </text>
                    <text
                      x={pt.x}
                      y="196"
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight="600"
                      fill="#475569"
                    >
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onRetry('quiz')}
            className="flex items-center gap-2 rounded-xl bg-[#0071E3] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0077ED] active:scale-95 transition-all cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>ติวข้อสอบอีกครั้ง</span>
          </button>
          <button
            type="button"
            onClick={() => onRetry('exam')}
            className="flex items-center gap-2 rounded-xl bg-[#1D1D1F] px-5 py-3 text-sm font-semibold text-white hover:bg-black/85 active:scale-95 transition-all cursor-pointer"
          >
            <span>จำลองสอบจริงอีกครั้ง</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('flashcards')}
            className="flex items-center gap-2 rounded-xl bg-[#F5F5F7] px-4 py-3 text-sm font-semibold text-[#1D1D1F] border border-black/[0.08] hover:bg-black/[0.05] cursor-pointer"
          >
            <Layers className="h-4 w-4 text-[#0071E3]" />
            <span>FlashCard</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 rounded-xl bg-[#F5F5F7] px-4 py-3 text-sm font-semibold text-[#1D1D1F] border border-black/[0.08] hover:bg-black/[0.05] cursor-pointer"
          >
            <Home className="h-4 w-4" />
            <span>กลับหน้าแรก</span>
          </button>
        </div>
      </motion.section>

      {/* 2. Review Recommendations */}
      <section className="rounded-3xl bg-white p-6 sm:p-8 shadow-sm border border-black/[0.06] space-y-4">
        <h2 className="text-lg sm:text-xl font-bold text-[#1D1D1F]">
          คำแนะนำเกี่ยวกับหัวข้อที่ควรทบทวนเพิ่มเติม
        </h2>

        {wrongRecords.length === 0 ? (
          <div className="rounded-2xl bg-[#16A34A]/10 p-5 border border-[#16A34A]/25 text-[#14532D] text-sm sm:text-base font-medium">
            ยอดเยี่ยมมาก! นักเรียนตอบถูกครบทุกข้อทั้งสาระศาสนาฯ และสาระเศรษฐศาสตร์ สามารถฝึกทบทวนซ้ำหรือลุยบทเรียนพิเศษทั้ง 8 เรื่องเพื่อความแม่นยำยิ่งขึ้นได้เลย
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-[#6E6E73]">
              พบหัวข้อที่ตอบผิดหรือหมดเวลาจำนวน {wrongRecords.length} เรื่อง แนะนำให้กดทบทวนหัวข้อเหล่านี้:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {wrongRecords.map((rec) => {
                const topic = TOPICS.find((t) => t.id === rec.topicId) || null;
                const matchingLesson = SPECIAL_LESSONS.find(
                  (l) => l.topicId === rec.topicId
                );

                return (
                  <div
                    key={rec.questionId}
                    className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06] flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs text-[#6E6E73]">
                        {rec.strand === 'religion' ? 'สาระศาสนาฯ' : 'สาระเศรษฐศาสตร์'}
                      </div>
                      <div className="font-bold text-sm sm:text-base text-[#1D1D1F] mt-0.5">
                        {rec.topicTitle}
                      </div>
                      {topic && (
                        <p className="text-xs text-[#6E6E73] mt-1">{topic.examKeyPoint}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {topic && (
                        <button
                          type="button"
                          onClick={() => setPreviewTopic(topic)}
                          className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-[#1D1D1F] border border-black/[0.08] hover:bg-black/[0.03] cursor-pointer"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-[#0071E3]" />
                          <span>เปิดเนื้อหาทบทวน</span>
                        </button>
                      )}
                      {matchingLesson && (
                        <button
                          type="button"
                          onClick={() => onOpenLesson(matchingLesson.id)}
                          className="flex items-center gap-1.5 rounded-lg bg-[#059669]/10 px-3 py-1.5 text-xs font-semibold text-[#059669] border border-[#059669]/20 hover:bg-[#059669]/15 cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>เรียนบทเรียนพิเศษ</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 3. Full Answer Review Accordion */}
      <section className="rounded-3xl bg-white p-6 sm:p-8 shadow-sm border border-black/[0.06] space-y-4">
        <button
          type="button"
          onClick={() => setShowReview((prev) => !prev)}
          className="w-full flex items-center justify-between text-left cursor-pointer"
        >
          <div>
            <h2 className="text-lg font-bold text-[#1D1D1F]">
              ตรวจเฉลยรายข้อทั้งหมด ({result.records.length} ข้อ)
            </h2>
            <p className="text-xs sm:text-sm text-[#6E6E73]">
              กดเพื่อเปิดหรือซ่อนคำอธิบายเฉลยละเอียดทุกข้อ
            </p>
          </div>
          {showReview ? (
            <ChevronUp className="h-5 w-5 text-[#6E6E73]" />
          ) : (
            <ChevronDown className="h-5 w-5 text-[#6E6E73]" />
          )}
        </button>

        {showReview && (
          <div className="space-y-3 pt-2">
            {result.records.map((rec, idx) => (
              <div
                key={`${rec.questionId}-${idx}`}
                className="rounded-2xl bg-[#F5F5F7] p-4 sm:p-5 border border-black/[0.06] space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm sm:text-base font-semibold text-[#1D1D1F]">
                    ข้อ {idx + 1}. {rec.question}
                  </div>
                  {rec.isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-[#16A34A] shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 text-[#DC2626] shrink-0" />
                  )}
                </div>
                <div className="text-xs sm:text-sm space-y-1">
                  <div>
                    <span className="text-[#6E6E73]">คำตอบที่เลือก: </span>
                    <span
                      className={`font-semibold ${
                        rec.isCorrect ? 'text-[#16A34A]' : 'text-[#DC2626]'
                      }`}
                    >
                      {rec.timedOut
                        ? 'หมดเวลา (ไม่ได้เลือกคำตอบ)'
                        : rec.selectedAnswer || '-'}
                    </span>
                  </div>
                  {!rec.isCorrect && (
                    <div>
                      <span className="text-[#6E6E73]">คำตอบที่ถูกต้อง: </span>
                      <span className="font-semibold text-[#16A34A]">
                        {rec.correctAnswer}
                      </span>
                    </div>
                  )}
                  <p className="text-[#6E6E73] pt-1">{rec.explanation}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <ContentModal
        isOpen={previewTopic !== null}
        topic={previewTopic}
        onClose={() => setPreviewTopic(null)}
      />
    </div>
  );
};
