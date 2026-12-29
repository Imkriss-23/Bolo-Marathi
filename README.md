# Bolo Marathi 🙏

A mobile-first React app to learn Marathi from zero — built with React (JS) and plain CSS.

## What it teaches

| Step | Lesson | Content |
|------|--------|---------|
| 1 | Vowels · स्वर | 13 vowel sounds |
| 2 | Consonants I · व्यंजन | क to ञ (15 letters) |
| 3 | Consonants II · व्यंजन | त to ळ (19 letters) |
| 4 | Numbers · अंक | Devanagari digits 0–10 |
| 5 | First Words · शब्द | 12 everyday words |
| 6 | Daily Phrases · वाक्ये | 12 useful sentences |

## Interactive features

- **🔊 Hear it** — tap to hear any letter/word/phrase in real Marathi audio
  (Google Translate TTS, `tl=mr`, needs internet). If the audio can't load, it
  falls back to the device's Web Speech API with a Marathi `mr-IN` or Hindi
  `hi-IN` voice when one is installed.
- **English pronunciation guides** — every item shows a simple roman spelling
  plus a "sounds like" hint using English words.
- **✍️ Writing practice** — a finger/mouse tracing canvas over a faded glyph
  with handwriting guide lines, so you see exactly how each letter is shaped.
- **🎯 Quizzes** — 8-question rounds per lesson (or mixed from everything you've
  learned) with three question types: read the script, pick the script, and
  listen-and-pick.
- **📈 Progress** — learned items, quiz stats and per-lesson completion saved
  in `localStorage`.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173 (also on your LAN IP for phone testing)
npm run build    # production build in dist/
npm run preview  # serve the production build
```

Open the dev URL on your phone (same Wi-Fi) for the true mobile experience —
tracing with a finger is the fun part.

## Structure

```
src/
  data/lessons.js          # all lesson content
  hooks/useProgress.js     # localStorage progress
  hooks/useSpeech.js       # Marathi/Hindi TTS
  components/
    Home.jsx               # lesson path
    LessonView.jsx         # flashcards + audio + tracing
    TraceCanvas.jsx        # finger-tracing board
    Practice.jsx           # quiz menu + quiz engine
    Progress.jsx           # stats
  App.jsx                  # tabs + routing
  styles.css               # mobile-first styling
```
