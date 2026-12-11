import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { AppPage } from '../types';
import { unlockAudio } from '../utils/sound';
import { unlockSpeech } from '../utils/speech';

interface HeaderProps {
  currentPage: AppPage;
  isMuted: boolean;
  onToggleMute: () => void;
  onNavigate: (page: AppPage) => void;
  canEnterWorkspace: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  isMuted,
  onToggleMute,
  onNavigate,
  canEnterWorkspace
}) => {
  const handleNavClick = (page: AppPage) => {
    void unlockAudio();
    unlockSpeech();
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F5F5F7]/85 backdrop-blur-xl border-b border-black/[0.07] safe-top-bar pb-3 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Single-line Brand Title */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="text-left text-base sm:text-lg font-bold tracking-tight text-[#1D1D1F] whitespace-nowrap shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
        >
          ติว A-Level สังคมศึกษา TCAS69
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#6E6E73]">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#1D1D1F] ${
              currentPage === 'home' ? 'text-[#1D1D1F] font-semibold underline underline-offset-4' : ''
            }`}
          >
            หน้าแรก
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('flashcards')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#1D1D1F] ${
              currentPage === 'flashcards' ? 'text-[#1D1D1F] font-semibold underline underline-offset-4' : ''
            }`}
          >
            FlashCard
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('lessons')}
            className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#1D1D1F] ${
              currentPage === 'lessons' ? 'text-[#1D1D1F] font-semibold underline underline-offset-4' : ''
            }`}
          >
            บทเรียนพิเศษ
          </button>
          {canEnterWorkspace && (
            <button
              type="button"
              onClick={() => handleNavClick('welcome')}
              className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#1D1D1F] ${
                currentPage === 'welcome' || currentPage === 'quiz' || currentPage === 'exam'
                  ? 'text-[#1D1D1F] font-semibold underline underline-offset-4'
                  : ''
              }`}
            >
              ห้องติวข้อสอบ
            </button>
          )}
        </nav>

        {/* Zone 3: Speaker Mute/Unmute Icon Button (top-right) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              void unlockAudio();
              onToggleMute();
            }}
            aria-label={isMuted ? 'เปิดเสียงเอฟเฟกต์และเสียงบรรยาย' : 'ปิดเสียงเอฟเฟกต์และเสียงบรรยาย'}
            title={isMuted ? 'เปิดเสียง' : 'ปิดเสียง'}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-black/[0.08] text-[#1D1D1F] hover:bg-black/[0.04] active:scale-95 transition-all cursor-pointer shadow-xs"
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4 text-[#6E6E73]" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#0071E3]" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
