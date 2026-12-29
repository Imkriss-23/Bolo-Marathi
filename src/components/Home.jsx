import { lessons } from '../data/lessons.js'

export default function Home({ progress, onOpenLesson }) {
  const learnedCount = Object.keys(progress.learned).length
  const nextLesson =
    lessons.find((l) => l.items.some((it) => !progress.learned[it.id])) || lessons[0]

  return (
    <div className="screen home">
      <section className="hero">
        <p className="hero-kicker">नमस्कार! 🙏 Welcome</p>
        <h1>
          Learn <span className="accent">Marathi</span> from zero
        </h1>
        <p className="hero-sub">
          Hear it 🔊 · See it ✍️ · Trace it 👆 · Say it 🗣️ — one small step at a time.
        </p>
        <button className="btn primary big" onClick={() => onOpenLesson(nextLesson.id)}>
          {learnedCount === 0 ? 'Start learning' : 'Continue learning'} · {nextLesson.emoji}{' '}
          {nextLesson.title.split(' · ')[0]}
        </button>
      </section>

      <section className="lesson-list">
        <h2 className="section-title">Your path</h2>
        {lessons.map((lesson, i) => {
          const done = lesson.items.filter((it) => progress.learned[it.id]).length
          const total = lesson.items.length
          const pct = Math.round((done / total) * 100)
          return (
            <button
              key={lesson.id}
              className="lesson-card"
              style={{ '--card-accent': lesson.color }}
              onClick={() => onOpenLesson(lesson.id)}
            >
              <span className="lesson-emoji" aria-hidden="true">
                {lesson.emoji}
              </span>
              <span className="lesson-info">
                <span className="lesson-step">Step {i + 1}</span>
                <span className="lesson-title">{lesson.title}</span>
                <span className="lesson-sub">{lesson.subtitle}</span>
                <span className="bar">
                  <span className="bar-fill" style={{ width: `${pct}%` }} />
                </span>
                <span className="lesson-count">
                  {done}/{total} learned {pct === 100 ? '· done ✅' : ''}
                </span>
              </span>
              <span className="chevron" aria-hidden="true">
                ›
              </span>
            </button>
          )
        })}
      </section>
    </div>
  )
}
