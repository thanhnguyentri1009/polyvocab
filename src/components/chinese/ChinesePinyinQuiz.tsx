import { useEffect, useMemo, useState } from 'react'
import { Button } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { useHotkeys } from '../../hooks/useHotkeys'
import { KeyHint, QuizOption, QuizResult, SessionBar, optionState } from '../ui/Session'
import type { ChineseWord } from '../../data/chinese/types'

interface Option {
  id: string
  pinyin: string
}

interface Question {
  word: ChineseWord
  options: Option[]
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildQuestions(words: ChineseWord[], pool: ChineseWord[]): Question[] {
  return shuffle(words).map((word) => {
    const distractors = shuffle(
      pool.filter((w) => w.id !== word.id && w.pinyin !== word.pinyin),
    )
      .slice(0, 3)
      .map((w): Option => ({ id: w.id, pinyin: w.pinyin }))
    const correct: Option = { id: word.id, pinyin: word.pinyin }
    const options = shuffle([correct, ...distractors])
    return { word, options }
  })
}

interface ChinesePinyinQuizProps {
  words: ChineseWord[]
  pool: ChineseWord[]
  onBack: () => void
}

export default function ChinesePinyinQuiz({ words, pool, onBack }: ChinesePinyinQuizProps) {
  const { t, i18n } = useTranslation()
  const isVietnamese = i18n.language.startsWith('vi')
  const [round, setRound] = useState(0)
  const questions = useMemo(() => buildQuestions(words, pool), [words, pool, round])
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [wrongOptions, setWrongOptions] = useState<Set<string>>(new Set())
  const [flashWrong, setFlashWrong] = useState<string | null>(null)
  const [erred, setErred] = useState(false)
  const [score, setScore] = useState(0)
  const [missedWords, setMissedWords] = useState<ChineseWord[]>([])
  const [finished, setFinished] = useState(false)

  const question = questions[step]
  const isLast = step === questions.length - 1

  const choose = (optionId: string) => {
    if (selected || flashWrong || wrongOptions.has(optionId)) return
    if (optionId === question.word.id) {
      setSelected(optionId)
      if (!erred) setScore((s) => s + 1)
    } else {
      setErred(true)
      setFlashWrong(optionId)
      setWrongOptions((prev) => new Set(prev).add(optionId))
    }
  }

  useEffect(() => {
    if (!flashWrong) return
    const timer = setTimeout(() => setFlashWrong(null), 700)
    return () => clearTimeout(timer)
  }, [flashWrong])

  useEffect(() => {
    if (!selected) return
    const timer = setTimeout(() => {
      setWrongOptions(new Set())
      setErred(false)
      if (erred) setMissedWords((prev) => [...prev, question.word])
      if (isLast) {
        setFinished(true)
      } else {
        setSelected(null)
        setStep((s) => s + 1)
      }
    }, 1100)
    return () => clearTimeout(timer)
  }, [selected, isLast, erred, question])

  const restart = () => {
    setRound((r) => r + 1)
    setStep(0)
    setSelected(null)
    setWrongOptions(new Set())
    setFlashWrong(null)
    setErred(false)
    setScore(0)
    setMissedWords([])
    setFinished(false)
  }

  useHotkeys(
    Object.fromEntries(
      (question?.options ?? []).map((option, i) => [String(i + 1), () => choose(option.id)]),
    ),
    !finished,
  )

  if (questions.length === 0) {
    return (
      <div className="session">
        <SessionBar current={0} total={0} onExit={onBack} exitLabel={t('chinese.pinyinQuiz.back')} />
      </div>
    )
  }

  if (finished) {
    return (
      <div className="session">
        <QuizResult
          score={score}
          total={questions.length}
          title={t('chinese.pinyinQuiz.scored', { score, total: questions.length })}
          subtitle={score === questions.length ? t('chinese.pinyinQuiz.perfect') : t('chinese.pinyinQuiz.tryAgain')}
          actions={
            <>
              <Button type="primary" size="large" icon={<ReloadOutlined />} onClick={restart}>
                {t('chinese.pinyinQuiz.again')}
              </Button>
              <Button size="large" onClick={onBack}>
                {t('chinese.pinyinQuiz.back')}
              </Button>
            </>
          }
          missedTitle={t('chinese.pinyinQuiz.missed', { count: missedWords.length })}
          missed={missedWords.map((word) => ({
            key: word.id,
            primary: word.zh,
            secondary: `${word.pinyin} · ${isVietnamese ? word.vi : word.meaning}`,
            lang: 'zh-CN',
          }))}
        />
      </div>
    )
  }

  return (
    <div className="session">
      <SessionBar
        current={step + 1}
        total={questions.length}
        onExit={onBack}
        exitLabel={t('chinese.pinyinQuiz.back')}
      />

      <div className="quiz-prompt">
        <span className="quiz-prompt-label">{t('chinese.pinyinQuiz.prompt')}</span>
        <div className="pinyin-quiz-char">
          <span className="pinyin-quiz-zh" lang="zh-CN">{question.word.zh}</span>
          {selected && (
            <span className="pinyin-quiz-revealed">{question.word.pinyin}</span>
          )}
          <span className="pinyin-quiz-meaning">
            {isVietnamese ? question.word.vi : question.word.meaning}
          </span>
        </div>
      </div>

      <div className="quiz-options">
        {question.options.map((option, optionIndex) => {
          const isFlashingWrong = flashWrong === option.id
          const isPermanentlyWrong = !isFlashingWrong && wrongOptions.has(option.id)
          return (
            <QuizOption
              key={option.id}
              index={optionIndex}
              state={optionState({
                isCorrect: option.id === question.word.id,
                answered: Boolean(selected),
                flashing: isFlashingWrong,
                eliminated: isPermanentlyWrong,
              })}
              disabled={Boolean(selected) || isFlashingWrong || isPermanentlyWrong}
              onClick={() => choose(option.id)}
              main={option.pinyin}
            />
          )
        })}
      </div>

      <KeyHint>
        <kbd>1</kbd>–<kbd>4</kbd> {t('hotkeys.answer')}
      </KeyHint>
    </div>
  )
}
