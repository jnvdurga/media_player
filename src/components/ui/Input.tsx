import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, id, className = '', ...props }: InputProps) {
  return <label className={`ui-input ${className}`} htmlFor={id}>
    {label && <span>{label}</span>}
    <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...props}/>
    {error && <small className="validation-error" id={`${id}-error`} role="alert">{error}</small>}
  </label>
}
