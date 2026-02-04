'use client'

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cn } from '@/lib/cn'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  asChild?: boolean
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  asChild,
  ...props
}: ButtonProps) {
  const Comp = (asChild ? Slot : 'button') as React.ElementType

  return (
    <Comp
      className={cn(
        'relative inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition will-change-transform',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--primary-glow)] focus-visible:ring-offset-0',
        'disabled:pointer-events-none disabled:opacity-50',
        size === 'sm' && 'h-9 px-3 text-sm',
        size === 'md' && 'h-10 px-4',
        size === 'lg' && 'h-12 px-5 text-base',
        variant === 'primary' &&
          'bg-[linear-gradient(135deg,var(--primary),var(--primary-2))] text-white shadow-[0_12px_30px_-18px_var(--primary-glow)] hover:shadow-[0_18px_40px_-20px_var(--primary-glow)] hover:scale-[1.02]',
        variant === 'secondary' &&
          'bg-[color:var(--surface-elevated)] text-[color:var(--text-primary)] shadow-[inset_0_0_0_1px_var(--border)] hover:bg-[color:var(--surface-elevated-2)] hover:scale-[1.01]',
        variant === 'ghost' &&
          'bg-transparent text-[color:var(--text-primary)] hover:bg-[color:var(--surface-elevated-2)] shadow-[inset_0_0_0_1px_var(--border)]',
        className
      )}
      {...props}
    />
  )
}
