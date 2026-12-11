import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Home,
  RotateCw,
  Volume2
} from 'lucide-react';
import { FLASHCARDS } from '../data/flashcards';
import { SubjectStrand } from '../types';
import { playClickSound, playCorrectSound, unlockAudio } from '../utils/sound';
import { speakThai, stopSpeech, unlockSpeech } from '../utils/speech';

interface FlashCardPageProps {
  masteredIds: string[];
  onToggleMastered: (id: string, mastered: boolean) => void;
  onBackHome: () => void;
}

export const FlashCardPage: React.FC<FlashCardPageProps> = ({
  masteredIds,
  onToggleMastered,
  onBackHome
}) => {
  const [filter, setFilter] = useState<'all' | SubjectStrand>('all');
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const deck = useMemo(() => {
    if (filter === 'all') return FLASHCARDS;
    return FLASHCARDS.filter((c) => c.strand === filter);
  }, [filter]);

  const safeIndex = Math.min(index, Math.max(0, deck.length - 1));
  const currentCard = deck[safeIndex];
  const isMastered = currentCard ? masteredIds.includes(currentCard.id) : false;

  useEffect(() => {
    setIndex(0);
    setIsFlipped(false);
  }, [filter]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const goPrev = () => {
    void unlockAudio();
    stopSpeech();
    playClickSound();
    setIsFlipped(false);
    setIndex((prev) => (prev > 0 ? prev - 1 : deck.length - 1));
  };

  const goNext = () => {
    void unlockAudio();
    stopSpeech();
    playClickSound();
    setIsFlipped(false);
    setIndex((prev) => (prev < deck.length - 1 ? prev + 1 : 0));
  };

  const handleMarkUnderstood = () => {
    if (!currentCard) return;
    void unlockAudio();
    if (!isMastered) {
      playCorrectSound();
      onToggleMastered(currentCard.id, true);
      window.setTimeout(() => {
        setIsFlipped(false);
        setIndex((prev) => (prev < deck.length - 1 ? prev + 1 : 0));
      }, 320);
    } else {
      playClickSound();
      onToggleMastered(currentCard.id, false);
    }
  };

  const handleSpeakCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentCard) return;
    void unlockAudio();
    unlockSpeech();
    const text = isFlipped
      ? `${currentCard.backAnswer} ... ${currentCard.backDetail}`
      : `${currentCard.frontTitle} ... ${currentCard.frontPrompt}`;
    speakThai(text, { rate: 1.0 });
  };

  if (!currentCard) return null;

  const masteredInDeck = deck.filter((c) => masteredIds.includes(c.id)).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 safe-page-top safe-page-bottom space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1D1D1F]">
            FlashCard - ทบทวนเนื้อหา
          </h1>
          <p className="text-sm text-[#6E6E73] tabular-nums mt-0.5">
            จำได้แล้ว {masteredInDeck} / {deck.length} ใบ · กดที่การ์ดเพื่อพลิกดูคำตอบ
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            stopSpeech();
            playClickSound();
            onBackHome();
          }}
          className="flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-[#1D1D1F] border border-black/[0.08] hover:bg-black/[0.04] active:scale-95 transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Home className="h-4 w-4" />
          <span>กลับไปยังหน้าแรก</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-white rounded-xl border border-black/[0.06]">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              filter === 'all' ? 'bg-[#1D1D1F] text-white' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
            }`}
          >
            ทั้งหมด ({FLASHCARDS.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('religion')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              filter === 'religion'
                ? 'bg-[#1D1D1F] text-white'
                : 'text-[#6E6E73] hover:text-[#1D1D1F]'
            }`}
          >
            สาระศาสนาฯ
          </button>
          <button
            type="button"
            onClick={() => setFilter('economics')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              filter === 'economics'
                ? 'bg-[#1D1D1F] text-white'
                : 'text-[#6E6E73] hover:text-[#1D1D1F]'
            }`}
          >
            สาระเศรษฐศาสตร์
          </button>
        </div>

        <div className="text-sm font-mono font-semibold text-[#1D1D1F] tabular-nums">
          ใบที่ {safeIndex + 1} / {deck.length}
        </div>
      </div>

      {/* 3D Flip Card Area */}
      <div
        className="perspective-1000"
        onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchStartX === null) return;
          const diff = e.changedTouches[0].clientX - touchStartX;
          if (Math.abs(diff) > 50) {
            if (diff < 0) goNext();
            else goPrev();
          }
          setTouchStartX(null);
        }}
      >
        <motion.div
          onClick={() => {
            void unlockAudio();
            playClickSound();
            setIsFlipped((prev) => !prev);
          }}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full min-h-[340px] sm:min-h-[380px] transform-style-3d cursor-pointer select-none"
        >
          {/* Front Face */}
          <div className="absolute inset-0 backface-hidden rounded-3xl bg-white p-6 sm:p-10 shadow-sm border border-black/[0.07] flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-medium text-[#6E6E73]">
                {currentCard.strand === 'religion' ? 'สาระศาสนาฯ' : 'สาระเศรษฐศาสตร์'}
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{currentCard.category}</span>
              </div>

              <button
                type="button"
                onClick={handleSpeakCard}
                className="flex items-center gap-1.5 rounded-xl bg-[#F5F5F7] px-3 py-1.5 text-xs font-medium text-[#1D1D1F] hover:bg-black/[0.06] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#0071E3]" />
                <span>ฟังเสียง</span>
              </button>
            </div>

            <div className="my-auto text-center space-y-4 px-2">
              <p className="text-xs font-semibold text-[#0071E3]">ด้านหน้า · คำถามทบทวน</p>
              <h2 className="text-lg sm:text-2xl font-bold text-[#1D1D1F] text-balance">
                {currentCard.frontTitle}
              </h2>
              <p className="text-base sm:text-lg text-[#6E6E73] leading-relaxed max-w-2xl mx-auto">
                {currentCard.frontPrompt}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-[#6E6E73]">
              <RotateCw className="h-3.5 w-3.5" />
              <span>แตะที่การ์ดเพื่อพลิกดูเฉลยด้านหลัง</span>
            </div>
          </div>

          {/* Back Face */}
          <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-[#1D1D1F] text-white p-6 sm:p-10 shadow-sm border border-white/10 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-medium text-white/65">
                {currentCard.category} · คำตอบและประเด็นสำคัญ
              </div>

              <button
                type="button"
                onClick={handleSpeakCard}
                className="flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/25 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5 text-sky-300" />
                <span>ฟังเสียง</span>
              </button>
            </div>

            <div className="my-auto text-center space-y-4 px-2">
              <p className="text-xs font-semibold text-emerald-400">ด้านหลัง · คำตอบ</p>
              <h2 className="text-lg sm:text-2xl font-bold text-white leading-snug text-balance">
                {currentCard.backAnswer}
              </h2>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl mx-auto">
                {currentCard.backDetail}
              </p>
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-white/60">
              <RotateCw className="h-3.5 w-3.5" />
              <span>แตะเพื่อพลิกกลับด้านหน้า</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Controls Bar */}
      <div className="rounded-2xl bg-white p-4 border border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={goPrev}
          className="flex items-center gap-1.5 rounded-xl bg-[#F5F5F7] px-4 py-2.5 text-sm font-semibold text-[#1D1D1F] border border-black/[0.06] hover:bg-black/[0.05] active:scale-95 transition-all cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>ก่อนหน้า</span>
        </button>

        <button
          type="button"
          onClick={handleMarkUnderstood}
          className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold active:scale-95 transition-all cursor-pointer ${
            isMastered
              ? 'bg-[#16A34A] text-white'
              : 'bg-[#16A34A]/10 text-[#15803D] border border-[#16A34A]/25 hover:bg-[#16A34A]/15'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{isMastered ? 'จำได้แล้ว / เข้าใจแล้ว ✓' : 'จำได้แล้ว / เข้าใจแล้ว'}</span>
        </button>

        <button
          type="button"
          onClick={goNext}
          className="flex items-center gap-1.5 rounded-xl bg-[#0071E3] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0077ED] active:scale-95 transition-all cursor-pointer"
        >
          <span>ถัดไป</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
