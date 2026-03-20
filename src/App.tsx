import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  TimerScene,
  type CubeSpawn,
  TOTAL_CUBES,
} from './components/TimerScene'
import './App.css'

const PICKS = [30, 60, 120, 300] as const
const TICK_MS = 80

function formatTime(totalSec: number) {
  const s = Math.max(0, Math.ceil(totalSec - 1e-9))
  const m = Math.floor(s / 60)
  const r = s % 60
  return `${m}:${r.toString().padStart(2, '0')}`
}

export default function App() {
  const [duration, setDuration] = useState(60)
  const [remainingSec, setRemainingSec] = useState(60)
  const [running, setRunning] = useState(false)
  const [cubes, setCubes] = useState<CubeSpawn[]>([])
  const [physicsKey, setPhysicsKey] = useState(0)
  const [epoch, setEpoch] = useState(0)

  const endAtRef = useRef<number | null>(null)
  const fillProgressRef = useRef(0)

  const progress =
    duration > 0
      ? Math.min(1, Math.max(0, (duration - remainingSec) / duration))
      : 0

  useLayoutEffect(() => {
    fillProgressRef.current = progress
  }, [progress])

  useEffect(() => {
    if (!running || endAtRef.current == null) return
    const tick = () => {
      const end = endAtRef.current
      if (end == null) return
      const left = Math.max(0, (end - Date.now()) / 1000)
      setRemainingSec(left)
      if (left <= 0) {
        endAtRef.current = null
        setRunning(false)
      }
    }
    tick()
    const id = window.setInterval(tick, TICK_MS)
    return () => window.clearInterval(id)
  }, [running])

  const resetWorld = useCallback(() => {
    setCubes([])
    setPhysicsKey((k) => k + 1)
    setEpoch((e) => e + 1)
  }, [])

  const onSpawn = useCallback((c: CubeSpawn) => {
    setCubes((prev) => [...prev, c])
  }, [])

  const handleStart = () => {
    const base = remainingSec <= 0 ? duration : remainingSec
    if (remainingSec <= 0) resetWorld()
    endAtRef.current = Date.now() + base * 1000
    setRemainingSec(base)
    setRunning(true)
  }

  const handlePause = () => {
    if (endAtRef.current != null) {
      const left = Math.max(0, (endAtRef.current - Date.now()) / 1000)
      setRemainingSec(left)
      endAtRef.current = null
    }
    setRunning(false)
  }

  const handleReset = () => {
    endAtRef.current = null
    setRunning(false)
    setRemainingSec(duration)
    resetWorld()
  }

  const applyDuration = (sec: number) => {
    endAtRef.current = null
    setDuration(sec)
    setRemainingSec(sec)
    setRunning(false)
    resetWorld()
  }

  const fillPct = Math.round(progress * 100)
  const cubePct = Math.min(100, Math.round((cubes.length / TOTAL_CUBES) * 100))

  return (
    <div className="app">
      <div className="viewport" aria-hidden="false">
        <TimerScene
          cubes={cubes}
          physicsKey={physicsKey}
          epoch={epoch}
          fillProgressRef={fillProgressRef}
          onSpawn={onSpawn}
        />
        <div className="overlay">
          <p className="overlay-label">Time remaining</p>
          <time
            className="overlay-time"
            dateTime={`PT${Math.ceil(Math.max(0, remainingSec - 1e-9))}S`}
          >
            {formatTime(remainingSec)}
          </time>
          <div className="overlay-meta">
            <span>{fillPct}% elapsed</span>
            <span className="dot" />
            <span>{cubePct}% cubes dropped</span>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="presets" role="group" aria-label="Duration presets">
          {PICKS.map((sec) => (
            <button
              key={sec}
              type="button"
              className={duration === sec ? 'active' : ''}
              onClick={() => applyDuration(sec)}
            >
              {sec >= 60 ? `${sec / 60} min` : `${sec}s`}
            </button>
          ))}
        </div>
        <label className="custom">
          <span>Custom (seconds)</span>
          <input
            type="number"
            min={5}
            max={3600}
            value={duration}
            onChange={(e) => {
              const v = Number(e.target.value)
              if (!Number.isFinite(v)) return
              const clamped = Math.min(3600, Math.max(5, Math.round(v)))
              applyDuration(clamped)
            }}
          />
        </label>
        <div className="actions">
          {!running ? (
            <button type="button" className="primary" onClick={handleStart}>
              {remainingSec <= 0
                ? 'Restart'
                : remainingSec < duration
                  ? 'Resume'
                  : 'Start'}
            </button>
          ) : (
            <button type="button" onClick={handlePause}>
              Pause
            </button>
          )}
          <button type="button" className="ghost" onClick={handleReset}>
            Reset
          </button>
        </div>
        <p className="hint">
          Cubes rain in as time passes and stack with physics—when the timer hits zero,
          the bin is full ({TOTAL_CUBES} pieces).
        </p>
      </div>
    </div>
  )
}
