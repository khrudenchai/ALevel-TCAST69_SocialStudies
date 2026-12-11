import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Layers,
  UserCheck,
  AlertCircle
} from 'lucide-react';
import { AppPage, StudentInfo, SubjectStrand } from '../types';
import { TOPICS } from '../data/topics';
import { unlockAudio, playClickSound } from '../utils/sound';
import { unlockSpeech } from '../utils/speech';

interface HomePageProps {
  student: StudentInfo;
  onUpdateStudent: (info: StudentInfo) => void;
  onNavigate: (page: AppPage) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  student,
  onUpdateStudent,
  onNavigate
}) => {
  const [formError, setFormError] = useState<string>('');
  const [topicFilter, setTopicFilter] = useState<'all' | SubjectStrand>('all');
  // Progressive reveal of topic cards (Inline Checkpoint style): reveals 5 topics per step
  const [visibleBatchCount, setVisibleBatchCount] = useState<number>(1);
  const topicsAnchorRef = useRef<HTMLDivElement | null>(null);
  const nextRevealRef = useRef<HTMLDivElement | null>(null);
  const regCardRef = useRef<HTMLDivElement | null>(null);

  const filteredTopics = useMemo(() => {
    if (topicFilter === 'all') return TOPICS;
    return TOPICS.filter((t) => t.strand === topicFilter);
  }, [topicFilter]);

  const batchSize = 5;
  const visibleCount = Math.min(visibleBatchCount * batchSize, filteredTopics.length);
  const visibleTopics = filteredTopics.slice(0, visibleCount);
  const hasMoreTopics = visibleCount < filteredTopics.length;

  const validateAndProceed = (targetPage: AppPage) => {
    void unlockAudio();
    unlockSpeech();

    if (
      !student.fullName.trim() ||
      !student.className.trim() ||
      !student.studentNumber.trim()
    ) {
      setFormError('กรุณากรอก ชื่อ-นามสกุล, ชั้น และ เลขที่ ให้ครบถ้วนก่อนเข้าสู่ห้องติว');
      regCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setFormError('');
    playClickSound();
    onNavigate(targetPage);
  };

  const handleRevealNextTopics = () => {
    void unlockAudio();
    playClickSound();
    if (hasMoreTopics) {
      setVisibleBatchCount((prev) => prev + 1);
      // Smoothly push earlier content upward and bring newly revealed cards into view
      setTimeout(() => {
        nextRevealRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 120);
    } else {
      validateAndProceed('welcome');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 safe-page-top safe-page-bottom space-y-10">
      {/* 1. Large Hero Card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl bg-white p-6 sm:p-10 shadow-sm border border-black/[0.06]"
      >
        <div className="max-w-4xl space-y-4">
          <p className="text-xs sm:text-sm font-medium text-[#0071E3]">
            Inline Checkpoint · ห้องเรียนเตรียมสอบเข้ามหาวิทยาลัย
          </p>
          <h1 className="text-2xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-[#1D1D1F] leading-snug text-balance">
            ติว A-Level สังคมศึกษา TCAST69 (สาระศาสนา ศีลธรรม จริยธรรม และ สาระเศรษฐศาสตร์)
          </h1>
          <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-base text-[#6E6E73]">
            <GraduationCap className="h-4 w-4 text-[#1D1D1F] shrink-0" />
            <span className="font-medium text-[#1D1D1F]">ครูเด่นชัย ชายทวีป</span>
            <span aria-hidden="true">·</span>
            <span>โรงเรียนหนองขุนศรีวิทยา สังกัด สพม.สุรินทร์</span>
          </div>
        </div>
      </motion.section>

      {/* 2. Registration & Primary Mode Actions (2-Column Balanced Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Student Registration Card */}
        <section
          ref={regCardRef}
          className="lg:col-span-7 rounded-3xl bg-white p-6 sm:p-8 shadow-sm border border-black/[0.06] flex flex-col justify-between space-y-6"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <UserCheck className="h-5 w-5 text-[#0071E3]" />
              <h2 className="text-lg sm:text-xl font-bold text-[#1D1D1F]">
                ลงทะเบียนเข้าติว
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#6E6E73]">
              ระบบจะจดจำชื่อ ชั้น และเลขที่ของนักเรียนไว้แสดงในการ์ดสรุปคะแนน
            </p>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-12">
                <label
                  htmlFor="student-fullname"
                  className="block text-sm font-medium text-[#1D1D1F] mb-1.5"
                >
                  ชื่อ - นามสกุล
                </label>
                <input
                  id="student-fullname"
                  type="text"
                  value={student.fullName}
                  onChange={(e) => {
                    setFormError('');
                    onUpdateStudent({ ...student, fullName: e.target.value });
                  }}
                  placeholder="เช่น เด็กหญิงนภัสสร ใจดี หรือ นางสาวพิมพ์ชนก รักเรียน"
                  className="w-full rounded-xl bg-[#F5F5F7] px-4 py-3 text-sm sm:text-base text-[#1D1D1F] placeholder:text-[#6E6E73]/60 border border-black/[0.08] focus:outline-none focus:ring-2 focus:ring-[#0071E3] focus:bg-white transition-all"
                />
              </div>

              <div className="sm:col-span-7">
                <label
                  htmlFor="student-class"
                  className="block text-sm font-medium text-[#1D1D1F] mb-1.5"
                >
                  ชั้น (เช่น ม.6/1)
                </label>
                <input
                  id="student-class"
                  type="text"
                  value={student.className}
                  onChange={(e) => {
                    setFormError('');
                    onUpdateStudent({ ...student, className: e.target.value });
                  }}
                  placeholder="เช่น ม.6/1"
                  className="w-full rounded-xl bg-[#F5F5F7] px-4 py-3 text-sm sm:text-base text-[#1D1D1F] placeholder:text-[#6E6E73]/60 border border-black/[0.08] focus:outline-none focus:ring-2 focus:ring-[#0071E3] focus:bg-white transition-all"
                />
              </div>

              <div className="sm:col-span-5">
                <label
                  htmlFor="student-number"
                  className="block text-sm font-medium text-[#1D1D1F] mb-1.5"
                >
                  เลขที่
                </label>
                <input
                  id="student-number"
                  type="text"
                  inputMode="numeric"
                  value={student.studentNumber}
                  onChange={(e) => {
                    setFormError('');
                    onUpdateStudent({ ...student, studentNumber: e.target.value });
                  }}
                  placeholder="เช่น 15"
                  className="w-full rounded-xl bg-[#F5F5F7] px-4 py-3 text-sm sm:text-base text-[#1D1D1F] tabular-nums placeholder:text-[#6E6E73]/60 border border-black/[0.08] focus:outline-none focus:ring-2 focus:ring-[#0071E3] focus:bg-white transition-all"
                />
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-xl bg-[#DC2626]/10 px-4 py-3 text-sm font-medium text-[#DC2626]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => validateAndProceed('welcome')}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#0071E3] px-6 py-3.5 text-sm sm:text-base font-semibold text-white hover:bg-[#0077ED] active:scale-[0.98] transition-all cursor-pointer shadow-sm whitespace-nowrap shrink-0"
            >
              <span>เข้าสู่ระบบติว</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Quick Mode Navigation Card */}
        <section className="lg:col-span-5 rounded-3xl bg-white p-6 sm:p-8 shadow-sm border border-black/[0.06] flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <h2 className="text-lg sm:text-xl font-bold text-[#1D1D1F]">
              เครื่องมือทบทวนเนื้อหา
            </h2>
            <p className="text-sm text-[#6E6E73]">
              ทบทวนความรู้ก่อนลงสนามสอบด้วยบัตรคำโต้ตอบ
            </p>

            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  void unlockAudio();
                  unlockSpeech();
                  playClickSound();
                  onNavigate('flashcards');
                }}
                className="w-full flex items-center justify-between gap-4 rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06] hover:bg-black/[0.04] active:scale-[0.99] transition-all cursor-pointer text-left"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-black/[0.06] text-[#0071E3] shrink-0">
                    <Layers className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-[#1D1D1F] text-sm sm:text-base">
                      FlashCard - ทบทวนเนื้อหา
                    </div>
                    <div className="text-xs text-[#6E6E73]">
                      การ์ดพลิกหน้า-หลัง 24 ใบ ครอบคลุม 20 หัวข้อ
                    </div>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#6E6E73] shrink-0" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F5F5F7] p-4 text-xs text-[#6E6E73] leading-relaxed">
            แนะนำ: กดปุ่ม <span className="font-semibold text-[#1D1D1F]">เข้าสู่ระบบติว</span> เพื่อเข้าสู่หน้าต้อนรับและปลดล็อกระบบเสียงบรรยายภาษาไทยอัตโนมัติ
          </div>
        </section>
      </div>

      {/* 3. Progressive Review Topics Section (All 20 Topics from TCAS69 document) */}
      <section ref={topicsAnchorRef} className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#6E6E73]">
              <BookOpen className="h-3.5 w-3.5 text-[#0071E3]" />
              <span>ขอบเขตเนื้อหา TCAS69</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">20 หัวข้อสำคัญ</span>
            </div>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-[#1D1D1F]">
              หัวข้อเรื่องที่จะทบทวนเนื้อหา
            </h2>
          </div>

          {/* Interactive Strand Filter Tabs */}
          <div className="flex items-center gap-1 p-1 bg-white rounded-xl border border-black/[0.06]">
            <button
              type="button"
              onClick={() => {
                setTopicFilter('all');
                setVisibleBatchCount(1);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                topicFilter === 'all'
                  ? 'bg-[#1D1D1F] text-white'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              ทั้งหมด (20)
            </button>
            <button
              type="button"
              onClick={() => {
                setTopicFilter('religion');
                setVisibleBatchCount(1);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                topicFilter === 'religion'
                  ? 'bg-[#1D1D1F] text-white'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              สาระศาสนาฯ (10)
            </button>
            <button
              type="button"
              onClick={() => {
                setTopicFilter('economics');
                setVisibleBatchCount(1);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                topicFilter === 'economics'
                  ? 'bg-[#1D1D1F] text-white'
                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
              }`}
            >
              สาระเศรษฐศาสตร์ (10)
            </button>
          </div>
        </div>

        {/* Topic Text Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleTopics.map((topic) => (
            <motion.article
              key={topic.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="rounded-2xl bg-white p-5 border border-black/[0.06] shadow-xs flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="text-xs font-medium text-[#6E6E73]">
                  {topic.strand === 'religion'
                    ? 'สาระศาสนา ศีลธรรม จริยธรรม'
                    : 'สาระเศรษฐศาสตร์'}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#1D1D1F]">
                  {topic.title}
                </h3>
                <p className="text-sm text-[#6E6E73] leading-relaxed">
                  {topic.shortDesc}
                </p>
              </div>
              <div className="pt-2 border-t border-black/[0.05] text-xs text-[#1D1D1F]">
                <span className="font-semibold text-[#0071E3]">หัวใจข้อสอบ: </span>
                {topic.examKeyPoint}
              </div>
            </motion.article>
          ))}
        </div>

        {/* Progressive Inline Checkpoint Control */}
        <div
          ref={nextRevealRef}
          className="pt-2 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 border border-black/[0.06]"
        >
          <div className="text-sm text-[#6E6E73] tabular-nums">
            กำลังแสดง{' '}
            <span className="font-semibold text-[#1D1D1F]">{visibleTopics.length}</span>{' '}
            จาก{' '}
            <span className="font-semibold text-[#1D1D1F]">{filteredTopics.length}</span>{' '}
            หัวข้อ
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {hasMoreTopics ? (
              <button
                type="button"
                onClick={handleRevealNextTopics}
                className="flex items-center gap-2 rounded-xl bg-[#1D1D1F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-black/85 active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>ถัดไป (เปิดเนื้อหาถัดไป)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => validateAndProceed('quiz')}
                className="flex items-center gap-2 rounded-xl bg-[#0071E3] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0077ED] active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>ถัดไป (เข้าสู่หน้าติวข้อสอบ)</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
