import { useCallback, useEffect, useRef, useState } from 'react'

const synth =
  typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null

function indianVoice() {
  if (!synth) return null
  const voices = synth.getVoices()
  return (
    voices.find((v) => v.lang === 'mr-IN') ||
    voices.find((v) => v.lang.startsWith('mr')) ||
    voices.find((v) => v.lang === 'hi-IN') ||
    voices.find((v) => v.lang.startsWith('hi')) ||
    null
  )
}

function ttsUrl(text) {
  return `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=mr&q=${encodeURIComponent(text)}`
}

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false)
  const [error, setError] = useState(null)
  const audioRef = useRef(null)

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current = null
    }
    if (synth) synth.cancel()
    setSpeaking(false)
  }, [])

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause()
      if (synth) synth.cancel()
    }
  }, [])

  const speakWithDeviceVoice = useCallback((text, rate, mediaCode) => {
    const voice = indianVoice()
    if (!voice) {
      setSpeaking(false)
      setError(
        `Couldn't load online Marathi audio${mediaCode ? ` (media error ${mediaCode})` : ''}. ` +
          'Check your internet, or try Chrome/Edge on this device.'
      )
      return
    }
    const utter = new SpeechSynthesisUtterance(text)
    utter.voice = voice
    utter.lang = voice.lang
    utter.rate = rate
    utter.onstart = () => setSpeaking(true)
    utter.onend = () => setSpeaking(false)
    utter.onerror = () => {
      setSpeaking(false)
      setError('Could not play audio on this device.')
    }
    synth.speak(utter)
  }, [])

  const speak = useCallback(
    (text, rate = 0.85) => {
      stop()
      setError(null)
      const audio = new Audio(ttsUrl(text))
      audio.playbackRate = rate
      audioRef.current = audio
      let fellBack = false
      const fallback = () => {
        if (fellBack || audioRef.current !== audio) return
        fellBack = true
        audioRef.current = null
        speakWithDeviceVoice(text, rate, audio.error && audio.error.code)
      }
      audio.onplay = () => setSpeaking(true)
      audio.onended = () => setSpeaking(false)
      audio.onerror = fallback
      audio.play().catch((e) => {
        if (audioRef.current !== audio) return
        if (e && e.name === 'NotAllowedError') {
          audioRef.current = null
          setSpeaking(false)
          setError('The browser blocked autoplay — tap 🔊 once more. If it stays silent, open this page in Chrome/Edge.')
          return
        }
        fallback()
      })
    },
    [stop, speakWithDeviceVoice]
  )

  return { speak, speaking, error, stop }
}
