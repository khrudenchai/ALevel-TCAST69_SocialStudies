import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X, BookOpen, Lightbulb } from 'lucide-react';
import { TopicItem } from '../types';
import { TopicDiagram } from './TopicDiagrams';

interface ContentModalProps {
  isOpen: boolean;
  topic: TopicItem | null;
  onClose: () => void;
}

export const ContentModal: React.FC<ContentModalProps> = ({ isOpen, topic, onClose }) => {
  const [cardIndex, setCardIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    setCardIndex(0);
  }, [topic?.id, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!topic) return null;

  // Carousel slides = topic.cards + 1 slide for interactive visual diagram
  const totalSlides = topic.cards.length + 1;
  const isDiagramSlide = cardIndex === topic.cards.length;
  const activeCard = !isDiagramSlide ? topic.cards[cardIndex] : null;

  const goPrev = () => setCardIndex((prev) => (prev > 0 ? prev - 1 : totalSlides - 1));
  const goNext = () => setCardIndex((prev) => (prev < totalSlides - 1 ? prev + 1 : 0));

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(diff) > 45) {
      if (diff < 0) goNext();
      else goPrev();
    }
    setTouchStartX(null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="content-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm"
          />

          {/* Large Detail / Content Preview Modal */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-3xl max-h-[85vh] flex flex-col rounded-3xl bg-white shadow-2xl border border-black/[0.08] overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5 border-b border-black/[0.06] bg-[#FAFAFC]">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-medium text-[#6E6E73]">
                  <BookOpen className="h-3.5 w-3.5 text-[#0071E3] shrink-0" />
                  <span>
                    {topic.strand === 'religion'
                      ? 'สาระศาสนา ศีลธรรม จริยธรรม'
                      : 'สาระเศรษฐศาสตร์'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>เนื้อหาเฉพาะข้อนี้</span>
                </div>
                <h2
                  id="content-modal-title"
                  className="mt-1 text-lg sm:text-xl font-bold text-[#1D1D1F] text-balance"
                >
                  {topic.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดหน้าต่างเนื้อหา"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-black/[0.05] text-[#1D1D1F] hover:bg-black/[0.1] transition-colors shrink-0 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Carousel Body (Supports Swipe Left/Right & Scroll) */}
            <div
              className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-4"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {/* Slide Indicator Bar */}
              <div className="flex items-center justify-between text-xs text-[#6E6E73]">
                <span>ปัดซ้าย-ขวา หรือกดปุ่มเพื่อเลื่อนการ์ดเนื้อหา</span>
                <span className="font-mono tabular-nums font-semibold text-[#1D1D1F]">
                  การ์ด {cardIndex + 1} / {totalSlides}
                </span>
              </div>

              <AnimatePresence mode="wait">
                {isDiagramSlide ? (
                  <motion.div
                    key="diagram-slide"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.18 }}
                  >
                    <TopicDiagram diagramType={topic.diagramType} />
                  </motion.div>
                ) : (
                  activeCard && (
                    <motion.div
                      key={`card-${cardIndex}`}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -16 }}
                      transition={{ duration: 0.18 }}
                      className="rounded-2xl bg-[#F5F5F7] p-5 border border-black/[0.06] space-y-3"
                    >
                      <h3 className="text-base sm:text-lg font-semibold text-[#1D1D1F]">
                        {activeCard.subtitle}
                      </h3>
                      <ul className="space-y-2.5 text-sm sm:text-base leading-relaxed text-[#1D1D1F]">
                        {activeCard.points.map((pt, i) => (
                          <li key={i} className="flex items-start gap-2.5">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0071E3] shrink-0" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                      {activeCard.highlightTip && (
                        <div className="mt-3 rounded-xl bg-white p-3.5 border border-[#0071E3]/20 flex items-start gap-2.5">
                          <Lightbulb className="h-4 w-4 text-[#D97706] shrink-0 mt-0.5" />
                          <p className="text-xs sm:text-sm text-[#1D1D1F] font-medium">
                            {activeCard.highlightTip}
                          </p>
                        </div>
                      )}
                    </motion.div>
                  )
                )}
              </AnimatePresence>

              {/* Exam Key Point Summary */}
              <div className="rounded-2xl bg-[#FAFAFC] p-4 border border-black/[0.06] text-xs sm:text-sm text-[#6E6E73]">
                <span className="font-semibold text-[#1D1D1F]">หลักคิดในการทำข้อสอบ: </span>
                {topic.examKeyPoint}
              </div>
            </div>

            {/* Carousel Controls Footer */}
            <div className="flex items-center justify-between gap-3 px-5 sm:px-7 py-4 border-t border-black/[0.06] bg-[#FAFAFC]">
              <button
                type="button"
                onClick={goPrev}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-black/[0.08] text-sm font-medium text-[#1D1D1F] hover:bg-black/[0.03] active:scale-95 transition-all cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>ก่อนหน้า</span>
              </button>

              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalSlides }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`ไปยังการ์ดที่ ${idx + 1}`}
                    onClick={() => setCardIndex(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === cardIndex ? 'w-6 bg-[#0071E3]' : 'w-2 bg-black/15 hover:bg-black/30'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={goNext}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0071E3] text-sm font-medium text-white hover:bg-[#0077ED] active:scale-95 transition-all cursor-pointer"
              >
                <span>ถัดไป</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
