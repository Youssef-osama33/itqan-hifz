import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  hint: string
  icon: LucideIcon
  accent?: 'gold' | 'green' | 'blue'
}

export function StatCard({ title, value, hint, icon: Icon, accent = 'green' }: StatCardProps) {
  return (
    <article className={`stat-card accent-${accent}`}>
      <div className="stat-card-top">
        <span className="stat-icon">
          <Icon size={19} strokeWidth={1.8} />
        </span>
        <span className="stat-hint">{hint}</span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-title">{title}</div>
    </article>
  )
}
