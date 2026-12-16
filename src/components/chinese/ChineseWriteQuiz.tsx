import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from 'antd'
import { ArrowRightOutlined, PlayCircleOutlined, EditOutlined, ReloadOutlined } from '@ant-design/icons'
import HanziWriter from 'hanzi-writer'
import { useTranslation } from 'react-i18next'
import { SessionBar } from '../ui/Session'
import type { ChineseWord } from '../../data/chinese/types'

type Mode = 'preview' | 'quiz' | 'quizDone' | 'allDone'

interface CharResult {
  char: string
  mistakes: number
}

function extractChars(words: ChineseWord[]): string[] {
  const seen = new Set<string>()
  const chars: string[] = []
  for (const word of words) {
    for (const char of word.zh) {
      if (!seen.has(char)) {
        seen.add(char)
        chars.push(char)
      }
    }
  }
  return chars
}

function findWordForChar(char: string, words: ChineseWord[]): ChineseWord | undefined {
  return words.find((w) => w.zh.includes(char))
}

// Read the actual computed color value from CSS variables (supports dark mode)
function getCSSVar(name: string, fallback: string): string {
  if (typeof window === 'undefined') return fallback
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return val || fallback
}

interface ChineseWriteQuizProps {
  words: ChineseWord[]
  onBack: () => void
}

export default function ChineseWriteQuiz({ words, onBack }: ChineseWriteQuizProps) {
  const { t, i18n } = useTranslation()
  const isVietnamese = i18n.language.startsWith('vi')

  const chars = useRef(extractChars(words))
  const [charIdx, setCharIdx] = useState(0)
  const [mode, setMode] = useState<Mode>('preview')
  const [mistakes, setMistakes] = useState(0)
  const [results, setResults] = useState<CharResult[]>([])
  const [loadError, setLoadError] = useState(false)

  // Reference panel (shows the character model)
  const refRef = useRef<HTMLDivElement>(null)
  const refWriterRef = useRef<HanziWriter | null>(null)

  // Drawing canvas (quiz / tracing)
  const drawRef = useRef<HTMLDivElement>(null)
  const drawWriterRef = useRef<HanziWriter | null>(null)

  const char = chars.current[charIdx]
  const total = chars.current.length
  const word = char ? findWordForChar(char, words) : undefined
  const pinyin = word?.pinyin ?? ''
  const meaning = word ? (isVietnamese ? word.vi : word.meaning) : ''

  const MAX_MISTAKES_TO_PASS = 5
const CANVAS_SIZE = Math.min(220, Math.floor((window.innerWidth - 80) / 2))

  const initWriters = useCallback((character: string) => {
    setLoadError(false)
    setMistakes(0)

    const ink = getCSSVar('--ink', '#1c1d1f')
    const accent = getCSSVar('--accent', '#2c4d86')
    const lineFaint = getCSSVar('--line', '#e4e2dc')
    const success = getCSSVar('--success', '#1f7a46')

    // ── Reference writer (left panel) ──────────────────────────
    if (refRef.current) {
      refRef.current.innerHTML = ''
      const refWriter = HanziWriter.create(refRef.current, character, {
        width: CANVAS_SIZE,
        height: CANVAS_SIZE,
        padding: 12,
        showOutline: false,
        strokeColor: ink,
        strokeAnimationSpeed: 1,
        delayBetweenStrokes: 400,
        onLoadCharDataError: () => setLoadError(true),
      })
      refWriterRef.current = refWriter
      refWriter.animateCharacter({ onComplete: () => refWriter.showCharacter() })
    }

    // ── Drawing writer (right panel, tracing canvas) ────────────
    if (drawRef.current) {
      drawRef.current.innerHTML = ''
      const drawWriter = HanziWriter.create(drawRef.current, character, {
        width: CANVAS_SIZE,
        height: CANVAS_SIZE,
        padding: 12,
        showOutline: true,
        strokeColor: accent,
        outlineColor: lineFaint,
        drawingColor: ink,
        drawingWidth: 5,
        showHintAfterMisses: 3,
        highlightOnComplete: true,
        highlightColor: success,
        onLoadCharDataError: () => setLoadError(true),
      })
      drawWriterRef.current = drawWriter
      // Start in preview mode: show animated stroke order in drawing canvas too
      drawWriter.animateCharacter()
    }
  }, [CANVAS_SIZE])

  const startQuiz = useCallback(() => {
    const writer = drawWriterRef.current
    if (!writer) return
    setMistakes(0)
    setMode('quiz')
    writer.quiz({
      onMistake: () => setMistakes((m) => m + 1),
      onComplete: (summary) => {
        setResults((prev) => [...prev, { char: chars.current[charIdx], mistakes: summary.totalMistakes }])
        setMode('quizDone')
      },
    })
  }, [charIdx])

  // Re-init both writers when the character changes
  useEffect(() => {
    if (!char) return
    setMode('preview')
    initWriters(char)
    return () => {
      if (refRef.current) refRef.current.innerHTML = ''
      if (drawRef.current) drawRef.current.innerHTML = ''
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [charIdx])

  const handleReplayRef = () => {
    refWriterRef.current?.animateCharacter({ onComplete: () => refWriterRef.current?.showCharacter() })
  }

  const handleReplayDraw = () => {
    drawWriterRef.current?.cancelQuiz()
    drawWriterRef.current?.animateCharacter()
    setMode('preview')
  }

  const handleNext = () => {
    if (charIdx + 1 >= total) {
      setMode('allDone')
    } else {
      setCharIdx((i) => i + 1)
    }
  }

  const handleRestart = () => {
    setResults([])
    setCharIdx(0)
    setMode('preview')
    initWriters(chars.current[0])
  }

  if (mode === 'allDone') {
    const totalMistakes = results.reduce((sum, r) => sum + r.mistakes, 0)
    const perfect = results.filter((r) => r.mistakes === 0)
    return (
      <div className="session">
        <div className="result">
          <div className="result-score">
            {perfect.length}<small>/{total}</small>
          </div>
          <h2 className="result-title">{t('chinese.writeQuiz.doneTitle', { count: total })}</h2>
          <p className="result-sub">
            {totalMistakes === 0
              ? t('chinese.writeQuiz.donePerfect')
              : t('chinese.writeQuiz.doneMistakes', { count: totalMistakes })}
          </p>
          <div className="result-actions">
            <Button type="primary" size="large" icon={<ReloadOutlined />} onClick={handleRestart}>
              {t('chinese.writeQuiz.again')}
            </Button>
            <Button size="large" onClick={onBack}>
              {t('chinese.writeQuiz.back')}
            </Button>
          </div>
          {results.filter((r) => r.mistakes > 0).length > 0 && (
            <div className="missed">
              <span className="section-label">{t('chinese.writeQuiz.hadMistakes')}</span>
              <div className="list">
                {results.filter((r) => r.mistakes > 0).map((r) => (
                  <div key={r.char} className="missed-row">
                    <strong lang="zh-CN" style={{ fontSize: 24 }}>{r.char}</strong>
                    <span style={{ color: 'var(--muted)' }}>
                      {t('chinese.writeQuiz.mistakeCount', { count: r.mistakes })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="session">
      <SessionBar
        current={charIdx + 1}
        total={total}
        onExit={onBack}
        exitLabel={t('chinese.writeQuiz.back')}
      />

      {/* Info row */}
      <div className="write-quiz-info">
        <span className="write-quiz-pinyin">{pinyin}</span>
        <span className="write-quiz-meaning">{meaning}</span>
      </div>

      {/* Two canvases side by side */}
      <div className="write-quiz-panels">

        {/* Left: character model/reference */}
        <div className="write-quiz-panel">
          <span className="write-quiz-panel-label">{t('chinese.writeQuiz.labelRef')}</span>
          <div className="write-quiz-canvas write-quiz-canvas--ref">
            <div ref={refRef} />
          </div>
          <Button size="small" icon={<PlayCircleOutlined />} onClick={handleReplayRef}>
            {t('chinese.writeQuiz.replay')}
          </Button>
        </div>

        {/* Right: drawing / tracing canvas */}
        <div className="write-quiz-panel">
          <span className="write-quiz-panel-label">{t('chinese.writeQuiz.labelDraw')}</span>
          <div
            className="write-quiz-canvas write-quiz-canvas--draw"
            style={{ touchAction: mode === 'quiz' ? 'none' : 'auto' }}
          >
            <div ref={drawRef} />
          </div>
          {mode === 'quiz' && (
            <span className="write-quiz-status">
              {mistakes > 0
                ? t('chinese.writeQuiz.mistakes', { count: mistakes })
                : t('chinese.writeQuiz.drawing')}
            </span>
          )}
          {mode === 'quizDone' && (() => {
            const lastMistakes = results[results.length - 1]?.mistakes ?? 0
            const passed = lastMistakes < MAX_MISTAKES_TO_PASS
            return (
              <span className={`write-quiz-status${passed ? ' write-quiz-status--done' : ' write-quiz-status--fail'}`}>
                {lastMistakes === 0
                  ? t('chinese.writeQuiz.perfect')
                  : passed
                    ? t('chinese.writeQuiz.doneMistakesChar', { count: lastMistakes })
                    : t('chinese.writeQuiz.tooManyMistakes', { count: lastMistakes })}
              </span>
            )
          })()}
          {mode === 'preview' && (
            <span className="write-quiz-status">{t('chinese.writeQuiz.hintWatch')}</span>
          )}
        </div>
      </div>

      {loadError && (
        <p className="write-quiz-error">{t('chinese.writeQuiz.loadError')}</p>
      )}

      {/* Action buttons */}
      <div className="write-quiz-actions">
        {(mode === 'preview' || mode === 'quiz') && (
          <Button icon={<PlayCircleOutlined />} onClick={handleReplayDraw}>
            {t('chinese.writeQuiz.showStrokes')}
          </Button>
        )}
        {mode === 'preview' && (
          <Button type="primary" icon={<EditOutlined />} onClick={startQuiz} disabled={loadError}>
            {t('chinese.writeQuiz.practice')}
          </Button>
        )}
        {mode === 'quizDone' && (() => {
          const lastMistakes = results[results.length - 1]?.mistakes ?? 0
          const passed = lastMistakes < MAX_MISTAKES_TO_PASS
          return (
            <>
              <Button icon={<ReloadOutlined />} onClick={() => { initWriters(char); startQuiz() }}>
                {t('chinese.writeQuiz.tryAgain')}
              </Button>
              {passed && (
                <Button type="primary" icon={<ArrowRightOutlined />} onClick={handleNext}>
                  {charIdx + 1 < total ? t('chinese.writeQuiz.next') : t('chinese.writeQuiz.finish')}
                </Button>
              )}
            </>
          )
        })()}
      </div>
    </div>
  )
}
