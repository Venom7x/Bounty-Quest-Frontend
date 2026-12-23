import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Sparkles, Trophy } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';

export default function LevelEventOverlay() {
  const { levelUpModal, closeLevelUpModal } = useUiStore();

  const progressPct = levelUpModal?.xpRequiredForNextLevel
    ? Math.min(100, (levelUpModal.xpIntoCurrentLevel / levelUpModal.xpRequiredForNextLevel) * 100)
    : 0;

  return (
    <AnimatePresence>
      {levelUpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeLevelUpModal}
            className="fixed inset-0 bg-[#090B16]/85 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 24 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-brand-purple/50 bg-[#111528] p-8 text-center shadow-glowPurple"
          >
            <div className="pointer-events-none absolute inset-x-0 -top-24 h-48 bg-gradient-to-b from-brand-purple/35 to-transparent blur-2xl" />

            <motion.div
              initial={{ rotate: -15, scale: 0.6 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ delay: 0.1, type: 'spring' }}
              className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-purple to-brand-cyan shadow-glowPurple"
            >
              <Trophy className="h-10 w-10 text-white" />
            </motion.div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-cyan/30 bg-brand-cyan/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-cyan">
              <Sparkles className="h-3.5 w-3.5" />
              Level Up Achieved
            </div>

            <div className="mt-5 flex items-center justify-center gap-4 font-display text-3xl font-bold">
              <span className="text-txt-secondary">LVL {levelUpModal.previousLevel}</span>
              <ArrowRight className="h-6 w-6 text-brand-purple" />
              <span className="bg-gradient-to-r from-brand-purple to-brand-cyan bg-clip-text text-transparent">
                LVL {levelUpModal.newLevel}
              </span>
            </div>

            {levelUpModal.previousRank !== levelUpModal.newRank ? (
              <p className="mt-2 text-sm font-medium text-status-warning">
                New Rank Unlocked: {levelUpModal.newRank}!
              </p>
            ) : (
              <p className="mt-2 text-sm text-txt-secondary">Rank: {levelUpModal.newRank}</p>
            )}

            <div className="mt-6 text-left">
              <div className="mb-1.5 flex justify-between text-xs text-txt-secondary">
                <span>Next Level Progress</span>
                <span className="font-semibold text-txt-primary">
                  {levelUpModal.xpIntoCurrentLevel} / {levelUpModal.xpRequiredForNextLevel} XP
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.85, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-brand-purple to-brand-cyan shadow-glowCyan"
                />
              </div>
            </div>

            <button onClick={closeLevelUpModal} className="btn-primary mt-7 w-full">
              Continue Questing
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}