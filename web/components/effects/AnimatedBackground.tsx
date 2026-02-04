import { ParticlesCanvas } from '@/components/effects/ParticlesCanvas'
import { cn } from '@/lib/cn'

export function AnimatedBackground({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      <div className="absolute inset-0 bg-[radial-gradient(60%_40%_at_20%_10%,rgba(124,92,255,.22),transparent_60%),radial-gradient(50%_40%_at_80%_20%,rgba(33,212,253,.16),transparent_65%),radial-gradient(50%_50%_at_50%_90%,rgba(99,102,241,.16),transparent_60%)]" />
      <div className="absolute -inset-[40%] bg-[conic-gradient(from_180deg_at_50%_50%,rgba(124,92,255,.18),rgba(33,212,253,.10),rgba(99,102,241,.14),rgba(124,92,255,.18))] opacity-70 blur-3xl motion-safe:animate-[spin_18s_linear_infinite]" />
      <div className="absolute inset-0 opacity-[0.045] mix-blend-overlay [background-image:url('https://coreva-normal.trae.ai/api/ide/v1/text_to_image?prompt=subtle%20monochrome%20film%20grain%20noise%20texture%2C%20soft%2C%20even%2C%20minimal%2C%20seamless%2C%20no%20pattern%2C%20premium%20ui%20overlay&image_size=square')]" />
      <ParticlesCanvas className="absolute inset-0 h-full w-full" />
    </div>
  )
}

