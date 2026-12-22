import { formatBoostClock, remainingBoostMs } from '../lib/boost'
import { useBoostNow } from '../lib/boostClock'

export function BoostCountdown({ boostedAt }: { boostedAt: string }) {
  const now = useBoostNow()
  const remain = remainingBoostMs({ topBoost: { active: true, boostedAt } }, now)
  const clock = formatBoostClock(remain)
  return (
    <span className="boost-timer" aria-label={`Tiempo restante del boost: ${clock}`}>
      {clock}
    </span>
  )
}
