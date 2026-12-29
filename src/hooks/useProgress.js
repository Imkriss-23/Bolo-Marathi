import { useCallback, useState } from 'react'

const KEY = 'bolo-marathi-progress-v1'

const empty = { learned: {}, quizzesTaken: 0, bestScore: 0, lastLesson: null }

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...empty, ...JSON.parse(raw) } : empty
  } catch {
    return empty
  }
}

function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // storage unavailable (private mode) — progress stays in memory
  }
}

export function useProgress() {
  const [progress, setProgress] = useState(load)

  const update = useCallback((fn) => {
    setProgress((prev) => {
      const next = fn(prev)
      save(next)
      return next
    })
  }, [])

  const markLearned = useCallback(
    (id) => update((p) => ({ ...p, learned: { ...p.learned, [id]: true } })),
    [update]
  )

  const setLastLesson = useCallback(
    (lessonId) => update((p) => ({ ...p, lastLesson: lessonId })),
    [update]
  )

  const recordQuiz = useCallback(
    (score, total) =>
      update((p) => ({
        ...p,
        quizzesTaken: p.quizzesTaken + 1,
        bestScore: Math.max(p.bestScore, Math.round((score / total) * 100)),
      })),
    [update]
  )

  const reset = useCallback(() => {
    save(empty)
    setProgress(empty)
  }, [])

  return { progress, markLearned, setLastLesson, recordQuiz, reset }
}
