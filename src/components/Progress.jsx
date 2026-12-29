import { useState } from 'react'
import { lessons, allItems } from '../data/lessons.js'

export default function Progress({ progress, reset }) {
  const [confirming, setConfirming] = useState(false)
  const learnedCount = allItems.filter((it) => progress.learned[it.id]).length
  const pct = Math.round((learnedCount / allItems.length) * 100)

  return (
    <div className="screen">
      <section className="hero compact">
        <h1>Your progress 📈</h1>
        <p className="hero-sub">Every item you mark as learned is saved on this device.</p>
      </section>

      <div className="stats-grid">
        <div className="stat">
          <span className="stat-num">{learnedCount}</span>
          <span className="stat-label">items learned</span>
        </div>
        <div className="stat">
          <span className="stat-num">{pct}%</span>
          <span className="stat-label">of the course</span>
        </div>
        <div className="stat">
          <span className="stat-num">{progress.quizzesTaken}</span>
          <span className="stat-label">quizzes taken</span>
        </div>
        <div className="stat">
          <span className="stat-num">{progress.bestScore}%</span>
          <span className="stat-label">best quiz score</span>
        </div>
      </div>

      <h2 className="section-title">By lesson</h2>
      <div className="progress-lessons">
        {lessons.map((lesson) => {
          const done = lesson.items.filter((it) => progress.learned[it.id]).length
          const p = Math.round((done / lesson.items.length) * 100)
          return (
            <div key={lesson.id} className="progress-row" style={{ '--card-accent': lesson.color }}>
              <span className="lesson-emoji">{lesson.emoji}</span>
              <div className="progress-row-info">
                <span className="lesson-title">
                  {lesson.title} {p === 100 ? '✅' : ''}
                </span>
                <div className="bar slim">
                  <span className="bar-fill" style={{ width: `${p}%` }} />
                </div>
              </div>
              <span className="lesson-count">
                {done}/{lesson.items.length}
              </span>
            </div>
          )
        })}
      </div>

      <div className="reset-zone">
        {confirming ? (
          <>
            <p className="muted">Erase all learned items and quiz stats?</p>
            <div className="reset-actions">
              <button className="btn danger" onClick={() => { reset(); setConfirming(false) }}>
                Yes, reset
              </button>
              <button className="btn ghost" onClick={() => setConfirming(false)}>
                Cancel
              </button>
            </div>
          </>
        ) : (
          <button className="btn ghost small" onClick={() => setConfirming(true)}>
            Reset progress
          </button>
        )}
      </div>
    </div>
  )
}
