import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Flame } from 'lucide-react';

interface StreakToastProps {
  visible: boolean;
  streakCount: number;
}

export const StreakToast: React.FC<StreakToastProps> = ({ visible, streakCount }) => {
  return (
    <div
      className="fixed right-4 sm:right-6 z-50 pointer-events-none"
      style={{ top: 'max(4.75rem, calc(env(safe-area-inset-top, 0px) + 4.5rem))' }}
      aria-live="polite"
    >
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none flex items-center gap-2.5 rounded-2xl bg-[#16A34A] text-white px-4 py-3 shadow-lg shadow-emerald-900/15 border border-emerald-400/40"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20 shrink-0">
              <Flame className="h-5 w-5 text-amber-200 fill-amber-300" />
            </div>
            <div className="text-sm font-semibold whitespace-nowrap">
              {streakCount <= 3
                ? 'สุดยอด! ตอบถูก 3 ข้อติดแล้ว 🔥'
                : `สุดยอด! ตอบถูก ${streakCount} ข้อติดแล้ว 🔥`}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
