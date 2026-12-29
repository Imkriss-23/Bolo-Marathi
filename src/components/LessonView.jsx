import { useEffect, useState } from 'react'
import TraceCanvas from './TraceCanvas.jsx'
import Confetti from './Confetti.jsx'
import { useSpeech } from '../hooks/useSpeech.js'

const PRAISES = [
  'Awesome! You learned it! 🌟',
  'Shaabbaas! शानदार! 👏',
  'Ekdam barobar! 💯',
  'Brilliant work! Keep it up! 🔥',
  'Mast! You’re doing great! ✨',
  'Wah! One more step closer! 🚀',
  'Superstar! You nailed it! 🏆',
  'Beautifully done! 💚',
  'Zabardast! Keep shining! 🎉',
  'You’re getting better every day! 🌈',
]

export default function LessonView({ lesson, progress, markLearned, onBack, onQuiz }) {
  const [index, setIndex] = useState(() => {
    const firstNew = lesson.items.findIndex((it) => !progress.learned[it.id])
    return firstNew === -1 ? 0 : firstNew
  })
  const [showIntro, setShowIntro] = useState(true)
  const [tracing, setTracing] = useState(false)
  const [finished, setFinished] = useState(false)
  const [celebration, setCelebration] = useState(false)
  const [praise, setPraise] = useState('')
  const { speak, speaking, error } = useSpeech()

  const item = lesson.items[index]
  const isLast = index === lesson.items.length - 1
  const learned = Boolean(progress.learned[item.id])
  const isLetter = lesson.kind === 'letter'
  const glyphSize = item.dev.length > 3 ? 'md' : item.dev.length > 1 ? 'sm' : 'lg'

  useEffect(() => {
    setTracing(false)
  }, [index])

  useEffect(() => {
    if (!celebration) return
    const timer = window.setTimeout(() => {
      setCelebration(false)
      if (isLast) setFinished(true)
      else setIndex((i) => i + 1)
    }, 1500)
    return () => window.clearTimeout(timer)
  }, [celebration, isLast])

  const hear = () => speak(item.dev)

  const next = () => {
    if (celebration) return
    markLearned(item.id)
    setPraise(PRAISES[Math.floor(Math.random() * PRAISES.length)])
    setCelebration(true)
  }

  if (finished) {
    return (
      <div className="screen lesson">
        <div className="finish-card">
          <div className="finish-emoji">🎉</div>
          <h2>Shaabbaas! (Well done!)</h2>
          <p>
            You finished <strong>{lesson.title}</strong> — all {lesson.items.length} items
            learned.
          </p>
          <button className="btn primary big" onClick={() => onQuiz(lesson.id)}>
            Test yourself · 8 questions
          </button>
          <button className="btn ghost" onClick={onBack}>
            Back to path
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="screen lesson">
      <header className="lesson-head">
        <button className="icon-btn" onClick={onBack} aria-label="Back to lessons">
          ←
        </button>
        <div className="lesson-head-info">
          <span className="lesson-head-title">{lesson.title}</span>
          <div className="bar slim">
            <span
              className="bar-fill"
              style={{ width: `${((index + 1) / lesson.items.length) * 100}%` }}
            />
          </div>
        </div>
        <span className="lesson-counter">
          {index + 1}/{lesson.items.length}
        </span>
      </header>

      {showIntro && (
        <div className="intro-note">
          <p>{lesson.intro}</p>
          <button className="btn ghost small" onClick={() => setShowIntro(false)}>
            Got it
          </button>
        </div>
      )}

      <article className="flashcard" style={{ '--card-accent': lesson.color }} key={item.id}>
        <div className={`glyph devanagari ${glyphSize}`}>{item.dev}</div>

        <button
          className={`btn sound ${speaking ? 'playing' : ''}`}
          onClick={hear}
          title="Hear it in Marathi"
        >
          🔊 {speaking ? 'Playing…' : 'Hear it'}
        </button>
        {error && <p className="muted tiny">{error}</p>}

        <div className="pronounce">
          <span className="roman">{item.roman}</span>
          <span className="hint">sounds like: {item.hint}</span>
          {item.meaning && <span className="meaning">“{item.meaning}”</span>}
        </div>

        {isLetter && (
          <>
            <button className="btn ghost" onClick={() => setTracing((t) => !t)}>
              {tracing ? 'Hide writing practice' : '✍️ Practice writing it'}
            </button>
            {tracing && <TraceCanvas glyph={item.dev} color={lesson.color} />}
          </>
        )}

        {learned && <span className="learned-tag">✅ learned</span>}
      </article>

      <footer className="lesson-nav">
        <button
          className="btn ghost"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0 || celebration}
        >
          ← Prev
        </button>
        <button className="btn primary" onClick={next} disabled={celebration}>
          {isLast ? 'Finish ✓' : 'I learned it →'}
        </button>
      </footer>

      {celebration && (
        <div className="learn-celebration" role="status" aria-live="polite">
          <Confetti />
          <div className="learn-celebration-card">
            <div className="learn-celebration-emoji">🎉</div>
            <h2>{praise}</h2>
            <p>{item.dev} · {item.roman}</p>
            <span>Keep up the great work!</span>
          </div>
        </div>
      )}
    </div>
  )
}
