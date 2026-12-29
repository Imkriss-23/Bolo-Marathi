import { useEffect, useRef, useState } from 'react'
import { lessons, allItems } from '../data/lessons.js'
import { useSpeech } from '../hooks/useSpeech.js'
import Confetti from './Confetti.jsx'

const QUIZ_LEN = 8

const PRAISES = [
  'Brilliant! You got it! 🌟',
  'Shaabbaas! That was perfect! 👏',
  'Ekdam barobar! 10/10 energy! 💯',
  'You’re a Marathi superstar! ⭐',
  'Wah! Kya baat hai! 🔥',
  'Mast jawab! Keep shining! ✨',
  'Spot on! Your practice is paying off! 🎯',
  'Ayy, look at you go! 🚀',
  'Superb! You’re getting better every time! 🏆',
  'Zabardast! Absolutely nailed it! 💥',
  'That’s the way! सुंदर! 🌸',
  'Too good! Your brain is on fire! 🧠',
  'Excellent work! Give yourself a high-five! 🙌',
  'Correct! Marathi is becoming your superpower! 💚',
  'Wah re wah! काय भारी! 🎉',
  'Flawless! Keep that streak alive! ⚡',
  'You smashed that one! 💪',
  'Perfect answer! भारी काम! 🌈',
  'Champion move! You should be proud! 🥇',
  'Yes! You’re learning like a pro! 😎',
]

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildQuestions(pool) {
  const picked = shuffle(pool).slice(0, QUIZ_LEN)
  const types = ['read', 'pick', 'listen']
  return picked.map((item, i) => {
    const distractors = shuffle(pool.filter((it) => it.id !== item.id)).slice(0, 3)
    const options = shuffle([item, ...distractors])
    return { item, type: types[i % types.length], options }
  })
}

function labelFor(item) {
  return item.meaning ? `${item.roman} · ${item.meaning}` : item.roman
}

function Quiz({ pool, title, onExit, recordQuiz }) {
  const { speak, error } = useSpeech()
  const [questions] = useState(() => buildQuestions(pool))
  const [idx, setIdx] = useState(0)
  const [pickedId, setPickedId] = useState(null)
  const [score, setScore] = useState(0)
  const [praise, setPraise] = useState('')
  const recorded = useRef(false)

  const q = questions[idx]
  const done = idx >= questions.length
  const answered = pickedId !== null
  const correct = answered && pickedId === q?.item.id

  useEffect(() => {
    if (done && !recorded.current) {
      recorded.current = true
      recordQuiz(score, questions.length)
    }
  }, [done, score, questions.length, recordQuiz])

  useEffect(() => {
    if (!done && q.type === 'listen') speak(q.item.dev)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx])

  if (done) {
    const pct = Math.round((score / questions.length) * 100)
    const msg =
      pct === 100 ? 'Perfect! Ekdam barobar! 💯' : pct >= 70 ? 'Shaabbaas! Great job! 🎉' : 'Good start — keep practicing! 💪'
    return (
      <div className="screen">
        <div className="finish-card">
          {pct >= 70 && <Confetti />}
          <div className="finish-emoji">{pct >= 70 ? '🏆' : '🌱'}</div>
          <h2>
            {score} / {questions.length}
          </h2>
          <p>{msg}</p>
          <button className="btn primary big" onClick={onExit}>
            Back to practice
          </button>
        </div>
      </div>
    )
  }

  const choose = (opt) => {
    if (answered) return
    setPickedId(opt.id)
    if (opt.id === q.item.id) {
      setScore((s) => s + 1)
      setPraise(PRAISES[Math.floor(Math.random() * PRAISES.length)])
    }
  }

  const next = () => {
    setPickedId(null)
    setPraise('')
    setIdx((i) => i + 1)
  }

  return (
    <div className="screen quiz">
      <header className="lesson-head">
        <button className="icon-btn" onClick={onExit} aria-label="Exit quiz">
          ←
        </button>
        <div className="lesson-head-info">
          <span className="lesson-head-title">{title}</span>
          <div className="bar slim">
            <span className="bar-fill" style={{ width: `${(idx / questions.length) * 100}%` }} />
          </div>
        </div>
        <span className="lesson-counter">
          {idx + 1}/{questions.length}
        </span>
      </header>

      <div className="quiz-prompt">
        {q.type === 'read' && (
          <>
            <p className="quiz-task">How do you say this?</p>
            <div className="glyph devanagari sm">{q.item.dev}</div>
          </>
        )}
        {q.type === 'pick' && (
          <>
            <p className="quiz-task">Which one is “{labelFor(q.item)}”?</p>
          </>
        )}
        {q.type === 'listen' && (
          <>
            <p className="quiz-task">Listen and pick what you heard</p>
            <button className="btn sound" onClick={() => speak(q.item.dev)}>
              🔊 Play again
            </button>
            {error && <p className="muted tiny">{error}</p>}
          </>
        )}
      </div>

      <div className={`quiz-options ${q.type === 'read' ? 'text' : 'glyphs'}`}>
        {q.options.map((opt) => {
          let cls = 'quiz-option'
          if (answered) {
            if (opt.id === q.item.id) cls += ' right'
            else if (opt.id === pickedId) cls += ' wrong'
            else cls += ' dim'
          }
          return (
            <button key={opt.id} className={cls} onClick={() => choose(opt)} disabled={answered}>
              {q.type === 'read' ? (
                <span className="opt-text">{labelFor(opt)}</span>
              ) : (
                <span className="opt-glyph devanagari">{opt.dev}</span>
              )}
            </button>
          )
        })}
      </div>

      {answered && correct && <Confetti key={idx} />}

      {answered && (
        <div className={`quiz-feedback ${correct ? 'ok' : 'no'}`}>
          {correct && <p className="praise">{praise}</p>}
          <p>
            {correct ? 'Barobar! (Correct!) ✅' : `Not quite — it's “${labelFor(q.item)}”`}
            {q.type !== 'read' && <> · <span className="devanagari">{q.item.dev}</span></>}
          </p>
          <button className="btn primary" onClick={next}>
            {idx === questions.length - 1 ? 'See result' : 'Next →'}
          </button>
        </div>
      )}
    </div>
  )
}

export default function Practice({ progress, recordQuiz, initialLessonId, clearInitial }) {
  const [active, setActive] = useState(() =>
    initialLessonId ? { pool: lessons.find((l) => l.id === initialLessonId).items, title: lessons.find((l) => l.id === initialLessonId).title } : null
  )

  useEffect(() => {
    if (initialLessonId) clearInitial()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (active) {
    return (
      <Quiz
        pool={active.pool}
        title={active.title}
        recordQuiz={recordQuiz}
        onExit={() => setActive(null)}
      />
    )
  }

  const learnedItems = allItems.filter((it) => progress.learned[it.id])
  const canMix = learnedItems.length >= 4

  return (
    <div className="screen">
      <section className="hero compact">
        <h1>Practice 🎯</h1>
        <p className="hero-sub">8 quick questions: read it, pick it, hear it.</p>
      </section>

      {canMix && (
        <button
          className="lesson-card mix"
          onClick={() => setActive({ pool: learnedItems, title: 'Everything you learned' })}
        >
          <span className="lesson-emoji">🧠</span>
          <span className="lesson-info">
            <span className="lesson-title">Mix it up</span>
            <span className="lesson-sub">Quiz on all {learnedItems.length} items you've learned</span>
          </span>
          <span className="chevron">›</span>
        </button>
      )}

      <h2 className="section-title">Quiz a lesson</h2>
      {lessons.map((lesson) => (
        <button
          key={lesson.id}
          className="lesson-card"
          style={{ '--card-accent': lesson.color }}
          onClick={() => setActive({ pool: lesson.items, title: lesson.title })}
        >
          <span className="lesson-emoji">{lesson.emoji}</span>
          <span className="lesson-info">
            <span className="lesson-title">{lesson.title}</span>
            <span className="lesson-sub">{lesson.subtitle}</span>
          </span>
          <span className="chevron">›</span>
        </button>
      ))}
    </div>
  )
}
