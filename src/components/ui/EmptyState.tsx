import { Button } from './Button'

export function EmptyState({ title, description, actionLabel, onAction }: { title: string; description: string; actionLabel?: string; onAction?: () => void }) {
  return <div className="empty-state"><h2>{title}</h2><p>{description}</p>{actionLabel && <Button onClick={onAction}>{actionLabel}</Button>}</div>
}
