import { motion } from 'framer-motion';

export default function LevelProgressBar({
  level,
  rankName,
  xpIntoLevel = 0,
  xpRequired = 50,
  progressPercent = 0,
  showHeader = true,
}) {
  const safePct = Math.min(100, Math.max(0, progressPercent));

  return (
    <div className="w-full">
      {showHeader && (
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-semibold text-txt-primary">
            Level {level} <span className="text-brand-cyan">· {rankName}</span>
          </span>
          <span className="font-medium text-txt-secondary">
            <span className="text-txt-primary">{xpIntoLevel}</span> / {xpRequired} XP ({safePct}%)
          </span>
        </div>
      )}
      <div className="h-3 w-full overflow-hidden rounded-full border border-white/10 bg-[#090B16]/90 p-0.5">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${safePct}%` }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-brand-purple via-violet-400 to-brand-cyan shadow-glowCyan"
        />
      </div>
    </div>
  );
}