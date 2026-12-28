import { motion } from 'framer-motion'

export interface PipelineConnectorProps {
  activeIndex: number
  count: number
}

/**
 * Dual-theme animated horizontal signal beam linking the 4 Full-Stack Architecture nodes.
 */
export default function PipelineConnector({ activeIndex, count }: PipelineConnectorProps) {
  const ratio = count > 1 ? activeIndex / (count - 1) : 0

  return (
    <div aria-hidden="true" className="relative mt-6 hidden h-4 items-center px-[11%] sm:flex">
      <div className="relative h-[2px] w-full rounded-full bg-[var(--border-subtle)]">
        <motion.div
          animate={{ scaleX: Math.max(0.06, ratio) }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="h-full origin-left rounded-full bg-[var(--accent-ink)]"
        />
        <motion.span
          animate={{ left: `${ratio * 100}%` }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="absolute top-1/2 -ml-2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2 border-[var(--accent-ink)] bg-[var(--accent-fill)] shadow-[0_0_12px_var(--accent-glow)]"
        />
      </div>
    </div>
  )
}
