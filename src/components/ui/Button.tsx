import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost'
  icon?: ReactNode
  loading?: boolean
}

export function Button({ variant = 'secondary', icon, loading, children, className = '', disabled, ...props }: ButtonProps) {
  return <button className={`ui-button ui-button-${variant} ${className}`} disabled={disabled || loading} {...props}>{icon}{loading ? 'Loading...' : children}</button>
}
