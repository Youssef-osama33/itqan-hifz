import { CheckCircle2, Circle, GraduationCap } from 'lucide-react'
import type { TajweedTopic } from '../data/tajweed'
import { tajweedTopics } from '../data/tajweed'
import { SectionHeader } from '../components/SectionHeader'

interface TajweedProps {
  completed: string[]
  onToggle: (id: string) => void
}

export function Tajweed({ completed, onToggle }: TajweedProps) {
  const groups = [...new Set(tajweedTopics.map((topic) => topic.group))]
  const percent = Math.round((completed.length / tajweedTopics.length) * 100)

  return (
    <div className="page-stack">
      <SectionHeader
        eyebrow="تعلم بالتلقي والتطبيق"
        title="مسار التجويد"
        description="قائمة تنظيمية لأبواب الدراسة. علّم الموضوع بعد دراسته ومراجعته مع معلمك."
      />

      <section className="surface-card progress-panel">
        <div className="progress-heading">
          <div>
            <span className="eyebrow">تقدم القائمة</span>
            <h3>{completed.length} من {tajweedTopics.length} موضوعات</h3>
          </div>
          <div className="progress-percent">{percent}%</div>
        </div>

        <div className="progress-track">
          <span style={{ width: `${percent}%` }} />
        </div>

        <p>التأشير هنا لمتابعة دراستك الشخصية، وليس شهادة بإتقان الأحكام.</p>
      </section>

      {groups.map((group) => (
        <section className="surface-card" key={group}>
          <SectionHeader title={group} />

          <div className="topic-list">
            {tajweedTopics
              .filter((topic) => topic.group === group)
              .map((topic: TajweedTopic) => {
                const isDone = completed.includes(topic.id)

                return (
                  <button
                    className={`topic-row ${isDone ? 'topic-done' : ''}`}
                    key={topic.id}
                    onClick={() => onToggle(topic.id)}
                  >
                    <span className="topic-check">
                      {isDone ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                    </span>

                    <span className="topic-copy">
                      <strong>{topic.title}</strong>
                      <small>{topic.detail}</small>
                    </span>

                    <span className="topic-action">
                      {isDone ? 'تمت الدراسة' : 'تحديد كمنجز'}
                    </span>
                  </button>
                )
              })}
          </div>
        </section>
      ))}

      <div className="note-strip">
        <GraduationCap size={17} />
        <span>استعن بمتن تحفة الأطفال للتأسيس، ثم المقدمة الجزرية، مع شرح موثوق وتطبيق عملي ومشافهة.</span>
      </div>
    </div>
  )
}
