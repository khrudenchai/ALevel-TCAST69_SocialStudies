import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Layers,
  Play,
  Sparkles,
  User
} from 'lucide-react';
import { AppPage, StudentInfo } from '../types';
import { speakThai, stopSpeech, unlockSpeech } from '../utils/speech';
import { unlockAudio, playClickSound } from '../utils/sound';

interface WelcomePageProps {
  student: StudentInfo;
  onNavigate: (page: AppPage) => void;
}

// Hidden welcome sentence spoken automatically by TTS (NEVER rendered on screen as requested)
const HIDDEN_WELCOME_SPEECH =
  'ยินดีต้อนรับนักเรียนเข้าสู่ห้องติว A-Level วิชาสังคมศึกษา หากพร้อมติวแล้ว กดปุ่มเริ่มติว หรือ ปุ่มจำลองการสอบจริง';

export const WelcomePage: React.FC<WelcomePageProps> = ({ student, onNavigate }) => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      speakThai(HIDDEN_WELCOME_SPEECH, { rate: 1.0 });
    }, 250);

    return () => {
      window.clearTimeout(timer);
      stopSpeech();
    };
  }, []);

  const handleAction = (page: AppPage) => {
    void unlockAudio();
    unlockSpeech();
    stopSpeech();
    playClickSound();
    onNavigate(page);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 safe-page-top safe-page-bottom space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        className="rounded-3xl bg-white p-6 sm:p-10 shadow-sm border border-black/[0.06] space-y-6"
      >
        {/* Student Identity Card */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-black/[0.06]">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0071E3]/10 text-[#0071E3] shrink-0">
              <User className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#6E6E73]">ข้อมูลผู้เข้าเรียน</p>
              <h1 className="text-xl sm:text-2xl font-bold text-[#1D1D1F]">
                {student.fullName}
              </h1>
              <div className="mt-1 flex items-center gap-2 text-sm text-[#6E6E73] tabular-nums">
                <span>ชั้น {student.className}</span>
                <span aria-hidden="true">·</span>
                <span>เลขที่ {student.studentNumber}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleAction('home')}
            className="flex items-center gap-1.5 rounded-xl bg-[#F5F5F7] px-4 py-2 text-xs sm:text-sm font-medium text-[#1D1D1F] hover:bg-black/[0.05] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>แก้ไขข้อมูล / หน้าแรก</span>
          </button>
        </div>

        {/* Mode Selection Grid */}
        <div className="space-y-3">
          <h2 className="text-lg font-bold text-[#1D1D1F]">
            เลือกรูปแบบการเรียนรู้ที่ต้องการ
          </h2>
          <p className="text-sm text-[#6E6E73]">
            ทุกโหมดข้อสอบใช้ระบบสุ่มข้อและสุ่มตัวเลือกอัตโนมัติ พร้อมบันทึกคะแนนเข้าสู่การ์ดสรุปผล
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* 1. Normal Tutoring Mode */}
          <button
            type="button"
            onClick={() => handleAction('quiz')}
            className="group rounded-2xl bg-[#0071E3] text-white p-6 text-left hover:bg-[#0077ED] active:scale-[0.99] transition-all cursor-pointer shadow-sm flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20">
                <Play className="h-5 w-5 fill-current" />
              </div>
              <span className="text-xs font-medium text-white/85">ไม่จับเวลา · มีเนื้อหาประกอบ</span>
            </div>
            <div>
              <div className="text-xl font-bold">เริ่มติว</div>
              <p className="mt-1 text-sm text-white/85 leading-relaxed">
                ฝึกทำข้อสอบทีละข้อ พร้อมปุ่มเปิดดูเนื้อหาเฉพาะข้อ เฉลยละเอียด เสียงเอฟเฟกต์ และพลุฉลอง
              </p>
            </div>
          </button>

          {/* 2. Real Exam Simulation Mode */}
          <button
            type="button"
            onClick={() => handleAction('exam')}
            className="group rounded-2xl bg-[#1D1D1F] text-white p-6 text-left hover:bg-black/85 active:scale-[0.99] transition-all cursor-pointer shadow-sm flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                <Clock className="h-5 w-5 text-amber-300" />
              </div>
              <span className="text-xs font-medium text-white/80 tabular-nums">ข้อละ 100 วินาที</span>
            </div>
            <div>
              <div className="text-xl font-bold">จำลองการสอบจริง</div>
              <p className="mt-1 text-sm text-white/80 leading-relaxed">
                จับเวลาข้อละ 100 วินาที ไม่มีปุ่มเนื้อหาให้ดู และไม่แสดงเฉลยระหว่างสอบ เพื่อวัดผลจริง
              </p>
            </div>
          </button>

          {/* 3. FlashCard Option */}
          <button
            type="button"
            onClick={() => handleAction('flashcards')}
            className="rounded-2xl bg-[#F5F5F7] p-5 border border-black/[0.06] text-left hover:bg-black/[0.04] active:scale-[0.99] transition-all cursor-pointer flex items-start gap-4"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-black/[0.06] text-[#0071E3] shrink-0">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <div className="font-bold text-[#1D1D1F]">FlashCard - ทบทวนเนื้อหา</div>
              <p className="mt-1 text-xs sm:text-sm text-[#6E6E73]">
                ทบทวนจุดเน้นสำคัญผ่านการ์ดพลิกหน้า-หลัง ก่อนเข้าทำข้อสอบ
              </p>
            </div>
          </button>

          {/* 4. Special Lessons Option */}
          <button
            type="button"
            onClick={() => handleAction('lessons')}
            className="rounded-2xl bg-[#F5F5F7] p-5 border border-black/[0.06] text-left hover:bg-black/[0.04] active:scale-[0.99] transition-all cursor-pointer flex items-start gap-4"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-black/[0.06] text-[#059669] shrink-0">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="font-bold text-[#1D1D1F]">บทเรียนพิเศษ</div>
              <p className="mt-1 text-xs sm:text-sm text-[#6E6E73]">
                เจาะลึก 8 หัวข้อสำคัญ พร้อมแบบฝึกทักษะและสอบเก็บคะแนนเรื่องละ 10 ข้อ
              </p>
            </div>
          </button>
        </div>

        <div className="pt-2 flex items-center gap-2 text-xs text-[#6E6E73]">
          <BookOpen className="h-4 w-4 text-[#0071E3] shrink-0" />
          <span>ข้อสอบครอบคลุม 20 ข้อ (สาระศาสนา ศีลธรรม จริยธรรม 10 ข้อ · สาระเศรษฐศาสตร์ 10 ข้อ)</span>
        </div>
      </motion.div>
    </div>
  );
};
