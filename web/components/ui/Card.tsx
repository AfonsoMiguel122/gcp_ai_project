import { cn } from '@/lib/cn'

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl bg-[color:var(--surface-elevated)] shadow-[0_0_0_1px_var(--border),0_18px_46px_-32px_rgba(0,0,0,.28)]',
        className
      )}
      {...props}
    />
  )
}
