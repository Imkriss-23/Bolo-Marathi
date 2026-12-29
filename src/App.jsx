import { useState } from 'react'
import Home from './components/Home.jsx'
import LessonView from './components/LessonView.jsx'
import Practice from './components/Practice.jsx'
import Progress from './components/Progress.jsx'
import { lessons } from './data/lessons.js'
import { useProgress } from './hooks/useProgress.js'

const tabs = [
  { id: 'learn', label: 'Learn', icon: '📖' },
  { id: 'practice', label: 'Practice', icon: '🎯' },
  { id: 'progress', label: 'Progress', icon: '📈' },
]

export default function App() {
  const [tab, setTab] = useState('learn')
  const [lessonId, setLessonId] = useState(null)
  const [quizLessonId, setQuizLessonId] = useState(null)
  const { progress, markLearned, setLastLesson, recordQuiz, reset } = useProgress()

  const openLesson = (id) => {
    setLessonId(id)
    setLastLesson(id)
    setTab('learn')
    window.scrollTo(0, 0)
  }

  const startQuiz = (id) => {
    setQuizLessonId(id)
    setLessonId(null)
    setTab('practice')
    window.scrollTo(0, 0)
  }

  const switchTab = (id) => {
    setTab(id)
    if (id === 'learn') setLessonId(null)
    if (id !== 'practice') setQuizLessonId(null)
    window.scrollTo(0, 0)
  }

  const lesson = lessons.find((l) => l.id === lessonId)

  return (
    <div className="app">
      <main className="content">
        {tab === 'learn' &&
          (lesson ? (
            <LessonView
              lesson={lesson}
              progress={progress}
              markLearned={markLearned}
              onBack={() => setLessonId(null)}
              onQuiz={startQuiz}
            />
          ) : (
            <Home progress={progress} onOpenLesson={openLesson} />
          ))}
        {tab === 'practice' && (
          <Practice
            progress={progress}
            recordQuiz={recordQuiz}
            initialLessonId={quizLessonId}
            clearInitial={() => setQuizLessonId(null)}
          />
        )}
        {tab === 'progress' && <Progress progress={progress} reset={reset} />}
      </main>

      <nav className="bottom-nav" aria-label="Main navigation">
        {tabs.map((t) => (
          <button
            key={t.id}
            className={`nav-btn ${tab === t.id ? 'active' : ''}`}
            onClick={() => switchTab(t.id)}
            aria-current={tab === t.id ? 'page' : undefined}
          >
            <span className="nav-icon" aria-hidden="true">
              {t.icon}
            </span>
            <span className="nav-label">{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
