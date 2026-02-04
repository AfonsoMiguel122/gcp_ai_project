import { cn } from '@/lib/cn'

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium',
        'bg-[color:var(--surface-elevated-2)] text-[color:var(--text-secondary)] shadow-[inset_0_0_0_1px_var(--border)]',
        className
      )}
      {...props}
    />
  )
}
