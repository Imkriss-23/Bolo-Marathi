import { useEffect, useRef, useState } from 'react'

export default function TraceCanvas({ glyph, color = '#16a34a' }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const drawing = useRef(false)
  const last = useRef(null)
  const [hasInk, setHasInk] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      const ctx = canvas.getContext('2d')
      ctx.scale(dpr, dpr)
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 12
      ctx.strokeStyle = color
      setHasInk(false)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [glyph, color])

  const pos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    return { x: e.clientX - rect.left, y: e.clientY - rect.top }
  }

  const onDown = (e) => {
    e.preventDefault()
    canvasRef.current.setPointerCapture(e.pointerId)
    drawing.current = true
    last.current = pos(e)
    const ctx = canvasRef.current.getContext('2d')
    ctx.beginPath()
    ctx.arc(last.current.x, last.current.y, 6, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    setHasInk(true)
  }

  const onMove = (e) => {
    if (!drawing.current) return
    const p = pos(e)
    const ctx = canvasRef.current.getContext('2d')
    ctx.beginPath()
    ctx.moveTo(last.current.x, last.current.y)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    last.current = p
  }

  const onUp = () => {
    drawing.current = false
    last.current = null
  }

  const clear = () => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.restore()
    setHasInk(false)
  }

  return (
    <div className="trace">
      <div className="trace-board" ref={wrapRef}>
        <div className="trace-guides" aria-hidden="true">
          <span className="guide-line top" />
          <span className="guide-line mid" />
          <span className="guide-line base" />
        </div>
        <span className="trace-glyph devanagari" aria-hidden="true">
          {glyph}
        </span>
        <canvas
          ref={canvasRef}
          className="trace-canvas"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          aria-label={`Trace the letter ${glyph} with your finger`}
        />
      </div>
      <div className="trace-actions">
        <p className="trace-tip">👆 Draw over the faded letter with your finger</p>
        <button className="btn ghost small" onClick={clear} disabled={!hasInk}>
          Clear
        </button>
      </div>
    </div>
  )
}
