import { cn } from '@/lib/cn'

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'h-11 w-full rounded-xl bg-[color:var(--surface-elevated)] px-4 text-sm text-[color:var(--text-primary)]',
        'shadow-[inset_0_0_0_1px_var(--border)] outline-none transition',
        'placeholder:text-[color:var(--muted)] focus:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--primary)_55%,transparent),0_0_0_4px_var(--primary-glow)]',
        className
      )}
      {...props}
    />
  )
}
