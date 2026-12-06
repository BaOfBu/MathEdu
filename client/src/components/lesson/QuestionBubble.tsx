import { useState, useEffect } from 'react'
import { useLesson } from '../../store/lesson'
import { useGeometry } from '../../store/geometry'
import { hasNoChangeMeaning, hasEqualMeaning } from '../../lib/grading'
import { recordMistake } from '../../lib/mistakes'
import { removeAccents } from '../../lib/geometry'
import { api } from '../../lib/api'
import type { TabQuestion } from '../../types'

interface Props {
  question: TabQuestion
  onClose: () => void
  onDone: () => void
}

function BotAvatar() {
  return (
    <div className="flex items-center gap-2 shrink-0">
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-white shadow-md">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h.01M15 9h.01M8 13a4 4 0 008 0" />
        </svg>
      </div>
      <span className="text-[11px] font-black text-pink-500 dark:text-pink-400 tracking-wide">EDUBOT</span>
    </div>
  )
}

function ChoiceButtons({ options, onPick, selected }: { options: string[]; onPick: (i: number) => void; selected?: number | null }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {options.map((opt, i) => (
        <button
          key={i}
          onClick={() => onPick(i)}
          className={`py-2.5 px-3 rounded-xl font-bold text-xs transition-all border ${
            selected === i
              ? 'bg-pink-600 border-pink-600 text-white'
              : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-pink-400 hover:bg-pink-50 dark:hover:bg-pink-950/20 text-slate-700 dark:text-slate-200'
          }`}
        >
          {opt}
        </button>
      ))}
    </div>
  )
}

function hasKeyword(answer: string, keywords: string[]): boolean {
  const a = removeAccents(answer.toLowerCase())
  return keywords.some((k) => a.includes(removeAccents(k.toLowerCase())))
}

const SINGLE_FEEDBACK: Record<string, { success: string; wrong: string; taskName: string }> = {
  q1: {
    success: 'Chính xác! Từ đó ta có thể thấy, khi thay đổi đơn vị đo, tỉ số độ dài của hai đoạn thẳng không thay đổi. Ta gọi tỉ số đó là tỉ số của hai đoạn thẳng.',
    wrong: 'Chưa chính xác. Em hãy thử bấm nút "Đổi đ.vị" và quan sát kết quả phép chia AB / CD trong Hộp tính toán nhé!',
    taskName: 'Câu hỏi 1 (Tỉ số & Đổi đơn vị)',
  },
  q2: {
    success: 'Chính xác! Hai tỉ số AB/CD và EF/GH đều bằng 1,5 (bằng nhau). Khi đó ta nói hai đoạn thẳng AB và CD tỉ lệ với hai đoạn thẳng EF và GH.',
    wrong: 'Chưa chính xác. Em hãy kiểm tra lại hình vẽ xem đã vẽ đúng EF = 12 đơn vị và GH = 8 đơn vị chưa, rồi dùng Hộp tính toán (chế độ 2 cặp) để so sánh AB/CD và EF/GH nhé!',
    taskName: 'Câu hỏi 2 (So sánh tỉ số AB/CD và EF/GH)',
  },
}

export default function QuestionBubble({ question, onClose, onDone }: Props) {
  const addError = useLesson((s) => s.addError)
  const addBonusScore = useLesson((s) => s.addBonusScore)
  const showToast = useGeometry((s) => s.showToast)

  const isCompare3 = question.kind === 'compare3'
  const hasChoice = !!question.options
  const [singleValue, setSingleValue] = useState('')
  const [choiceIdx, setChoiceIdx] = useState<number | null>(null)
  const [step, setStep] = useState<1 | 2>(1)
  const [compareValues, setCompareValues] = useState<string[]>(question.items ? question.items.map(() => '') : [])
  const [compareChoices, setCompareChoices] = useState<number[]>(question.items ? question.items.map(() => -1) : [])
  const [step2Value, setStep2Value] = useState('')
  const [step2Choice, setStep2Choice] = useState<number | null>(null)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [showBonus, setShowBonus] = useState(false)
  const [bonusValue, setBonusValue] = useState('')
  const [bonusChoice, setBonusChoice] = useState<number | null>(null)
  const [bonusFeedback, setBonusFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    if (feedback?.type === 'success') {
      if (question.bonus) {
        // Don't auto-close if there's a bonus question
        return
      }
      const t = setTimeout(() => {
        onDone()
        onClose()
      }, 5000)
      return () => clearTimeout(t)
    }
    if (bonusFeedback?.type === 'success') {
      const t = setTimeout(() => {
        onDone()
        onClose()
      }, 5000)
      return () => clearTimeout(t)
    }
  }, [feedback, bonusFeedback])

  function submitBonus() {
    if (!question.bonus) return
    // Choice-based bonus
    if (question.bonus.choiceOptions) {
      if (bonusChoice === null) {
        setBonusFeedback({ type: 'error', text: 'Em hãy chọn một đáp án nhé!' })
        return
      }
      if (bonusChoice === question.bonus.choiceCorrect) {
        addBonusScore(10)
        api.addBonusPoints(10).catch(() => {})
        setBonusFeedback({ type: 'success', text: 'Chính xác! +10 điểm thưởng! 🌟' })
      } else {
        setBonusFeedback({ type: 'error', text: question.bonus.solution || 'Chưa chính xác. Em hãy thử lại nhé!' })
      }
      return
    }
    // Free-text bonus
    if (!bonusValue.trim()) {
      setBonusFeedback({ type: 'error', text: 'Em có thể bỏ qua hoặc nhập câu trả lời nhé!' })
      return
    }
    if (hasKeyword(bonusValue, question.bonus.keywords)) {
      addBonusScore(10)
      api.addBonusPoints(10).catch(() => {})
      setBonusFeedback({ type: 'success', text: 'Xuất sắc! Em chứng minh rất hay. +10 điểm thưởng! 🌟' })
    } else {
      setBonusFeedback({ type: 'error', text: question.bonus.solution })
    }
  }

  function skipBonus() {
    if (!question.bonus) return
    setBonusFeedback({ type: 'error', text: question.bonus.solution })
  }

  function submitSingle() {
    // Keyword-based grading (new lessons)
    if (question.keywords) {
      if (!singleValue.trim()) {
        setFeedback({ type: 'error', text: 'Vui lòng nhập câu trả lời của em!' })
        return
      }
      if (hasKeyword(singleValue, question.keywords)) {
        const successMsg = question.successText ?? 'Chính xác!'
        setFeedback({ type: 'success', text: successMsg })
        if (question.bonus) setShowBonus(true)
      } else {
        const wrongMsg = question.wrongText ?? 'Chưa chính xác. Em hãy thử lại nhé!'
        addError(question.id as any, { input: singleValue, reason: wrongMsg })
        recordMistake(question.label, singleValue, wrongMsg)
        setFeedback({ type: 'error', text: wrongMsg })
      }
      return
    }

    const fb = SINGLE_FEEDBACK[question.id]
    if (hasChoice) {
      if (choiceIdx === null) {
        setFeedback({ type: 'error', text: 'Em hãy chọn một đáp án nhé!' })
        return
      }
      if (choiceIdx === question.correctIndex) {
        setFeedback({ type: 'success', text: fb.success })
      } else {
        const key = (question.id === 'q1' ? 'q1' : 'q2') as 'q1' | 'q2'
        const chosen = question.options![choiceIdx]
        addError(key, { input: chosen, reason: fb.wrong })
        recordMistake(fb.taskName, chosen, fb.wrong)
        setFeedback({ type: 'error', text: fb.wrong })
      }
      return
    }
    const grader = question.id === 'q1' ? hasNoChangeMeaning : hasEqualMeaning
    if (!singleValue.trim()) {
      setFeedback({ type: 'error', text: 'Vui lòng nhập câu trả lời của em!' })
      return
    }
    if (grader(singleValue)) {
      setFeedback({ type: 'success', text: fb.success })
    } else {
      const key = (question.id === 'q1' ? 'q1' : 'q2') as 'q1' | 'q2'
      addError(key, { input: singleValue, reason: fb.wrong })
      recordMistake(fb.taskName, singleValue, fb.wrong)
      setFeedback({ type: 'error', text: fb.wrong })
    }
  }

  function submitCompareStep1() {
    const hasChoiceOpts = !!question.choiceOptions
    if (hasChoiceOpts) {
      if (compareChoices.some((c) => c === -1)) {
        setFeedback({ type: 'error', text: 'Em hãy chọn đáp án cho đủ cả 3 câu a, b, c nhé!' })
        return
      }
      const allCorrect = compareChoices.every((c) => c === question.choiceCorrect)
      if (allCorrect) {
        setStep(2)
        setFeedback(null)
      } else {
        const wrongIdx = compareChoices.findIndex((c) => c !== question.choiceCorrect)
        const label = ['a', 'b', 'c'][wrongIdx]
        addError('q3_step1', { input: compareChoices.map((c) => question.choiceOptions![c]).join(' | '), reason: `Câu ${label} chưa nhận ra hai tỉ số bằng nhau.` })
        recordMistake('Câu hỏi 3 (So sánh tỉ số)', compareChoices.map((c) => question.choiceOptions![c]).join(' | '), `Câu ${label} chưa chính xác.`)
        setFeedback({ type: 'error', text: `Em hãy dùng Hộp tính toán (chế độ 2 cặp) để kiểm tra lại câu ${label} xem các cặp tỉ số có bằng nhau không nhé!` })
      }
      return
    }
    const allEqual = compareValues.every((v) => hasEqualMeaning(v))
    if (!compareValues.every((v) => v.trim())) {
      setFeedback({ type: 'error', text: 'Em hãy trả lời đủ cả 3 câu a, b, c nhé!' })
      return
    }
    if (allEqual) {
      setStep(2)
      setFeedback(null)
    } else {
      const wrongIdx = compareValues.findIndex((v) => !hasEqualMeaning(v))
      const label = ['a', 'b', 'c'][wrongIdx]
      addError('q3_step1', { input: compareValues.join(' | '), reason: `Câu ${label} chưa nhận ra hai tỉ số bằng nhau.` })
      recordMistake('Câu hỏi 3 (So sánh tỉ số)', compareValues.join(' | '), `Câu ${label} chưa chính xác.`)
      setFeedback({ type: 'error', text: `Em hãy dùng Hộp tính toán (chế độ 2 cặp) để kiểm tra lại câu ${label} xem các cặp tỉ số có bằng nhau không nhé!` })
    }
  }

  function submitCompareStep2() {
    const step2Opts = question.step2?.choiceOptions
    if (step2Opts) {
      if (step2Choice === null) {
        setFeedback({ type: 'error', text: 'Em hãy chọn một đáp án nhé!' })
        return
      }
      if (step2Choice === question.step2!.choiceCorrect) {
        setFeedback({ type: 'success', text: 'Chính xác! Dù D thay đổi vị trí, các tỉ số vẫn luôn bằng nhau.' })
      } else {
        addError('q3_step2', { input: step2Opts[step2Choice], reason: 'Dù D thay đổi vị trí, tỉ số hai vế vẫn luôn bằng nhau.' })
        recordMistake('Câu hỏi 3 (Kéo thả điểm D)', step2Opts[step2Choice], 'Dù D thay đổi vị trí, tỉ số hai vế vẫn luôn bằng nhau.')
        setFeedback({ type: 'error', text: 'Em hãy chọn công cụ "Chọn", kéo thả điểm D trượt dọc trên cạnh AB và quan sát kết quả trong Hộp tính toán nhé!' })
      }
      return
    }
    if (!step2Value.trim()) {
      setFeedback({ type: 'error', text: 'Vui lòng nhập kết quả của em!' })
      return
    }
    if (hasEqualMeaning(step2Value)) {
      setFeedback({ type: 'success', text: 'Chính xác! Dù D thay đổi vị trí, các tỉ số vẫn luôn bằng nhau.' })
    } else {
      addError('q3_step2', { input: step2Value, reason: 'Dù D thay đổi vị trí, tỉ số hai vế vẫn luôn bằng nhau.' })
      recordMistake('Câu hỏi 3 (Kéo thả điểm D)', step2Value, 'Dù D thay đổi vị trí, tỉ số hai vế vẫn luôn bằng nhau.')
      setFeedback({ type: 'error', text: 'Em hãy chọn công cụ "Chọn", kéo thả điểm D trượt dọc trên cạnh AB và quan sát kết quả trong Hộp tính toán nhé!' })
    }
  }

  return (
    <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-40 w-[440px] max-w-[calc(100%-2rem)]">
      <div className="bg-white/97 dark:bg-slate-900/97 backdrop-blur-md border border-pink-300/50 dark:border-pink-800/50 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-start gap-3 p-4">
          <BotAvatar />
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-semibold mb-3">{question.text}</p>

            {isCompare3 ? (
              step === 1 ? (
                <div className="space-y-2.5">
                  {question.items!.map((item, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 font-bold shrink-0 w-24">{item}</span>
                      {question.choiceOptions ? (
                        <div className="flex-1">
                          <ChoiceButtons
                            options={question.choiceOptions}
                            selected={compareChoices[i]}
                            onPick={(idx) => setCompareChoices((prev) => prev.map((c, ci) => (ci === i ? idx : c)))}
                          />
                        </div>
                      ) : (
                        <input
                          value={compareValues[i]}
                          onChange={(e) => setCompareValues((prev) => prev.map((v, idx) => (idx === i ? e.target.value : v)))}
                          placeholder="Nhận xét của em..."
                          className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-pink-500"
                        />
                      )}
                    </div>
                  ))}
                  <button onClick={submitCompareStep1} className="w-full py-2.5 rounded-xl font-bold text-xs bg-pink-600 hover:bg-pink-500 text-white transition-all">
                    Kiểm tra
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="bg-slate-100 dark:bg-slate-950/60 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    {question.step2!.text}
                  </div>
                  {question.step2!.choiceOptions ? (
                    <div>
                      <label className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block mb-1">{question.step2!.answerLabel}</label>
                      <ChoiceButtons
                        options={question.step2!.choiceOptions}
                        selected={step2Choice}
                        onPick={setStep2Choice}
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block mb-1">{question.step2!.answerLabel}</label>
                      <input
                        value={step2Value}
                        onChange={(e) => setStep2Value(e.target.value)}
                        placeholder="Vẫn bằng nhau? ..."
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-pink-500"
                      />
                    </div>
                  )}
                  <button onClick={submitCompareStep2} className="w-full py-2.5 rounded-xl font-bold text-xs bg-pink-600 hover:bg-pink-500 text-white transition-all">
                    Gửi câu trả lời
                  </button>
                </div>
              )
            ) : (
              <div className="space-y-2.5">
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block mb-1">{question.answerLabel}</label>
                  {hasChoice ? (
                    <ChoiceButtons
                      options={question.options!}
                      selected={choiceIdx}
                      onPick={setChoiceIdx}
                    />
                  ) : (
                    <input
                      value={singleValue}
                      onChange={(e) => setSingleValue(e.target.value)}
                      placeholder={question.placeholder}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-pink-500"
                    />
                  )}
                </div>
                <button onClick={submitSingle} className="w-full py-2.5 rounded-xl font-bold text-xs bg-pink-600 hover:bg-pink-500 text-white transition-all">
                  Gửi câu trả lời
                </button>
              </div>
            )}

            {feedback && (
              <div
                className={`mt-3 p-3 rounded-xl text-[11px] font-semibold border leading-relaxed ${
                  feedback.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/40'
                    : 'bg-red-50 dark:bg-red-950/20 text-red-500 dark:text-red-400 border-red-200 dark:border-red-900/30'
                }`}
              >
                {feedback.text}
              </div>
            )}

            {showBonus && question.bonus && (
              <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-[10px] font-black text-amber-500 bg-amber-50 dark:bg-amber-950/30 px-2 py-0.5 rounded-full">CÂU HỎI BỔ SUNG</span>
                  <span className="text-[9px] text-slate-400">(không bắt buộc)</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-semibold">{question.bonus.text}</p>
                <div>
                  <label className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block mb-1">{question.bonus.answerLabel}</label>
                  {question.bonus.choiceOptions ? (
                    <div className="grid grid-cols-2 gap-2">
                      {question.bonus.choiceOptions.map((opt, i) => (
                        <button
                          key={i}
                          onClick={() => !bonusFeedback && setBonusChoice(i)}
                          disabled={!!bonusFeedback}
                          className={`py-2.5 px-3 rounded-xl font-bold text-xs transition-all border ${
                            bonusChoice === i
                              ? 'bg-pink-600 border-pink-600 text-white'
                              : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-pink-400 hover:bg-pink-50 dark:hover:bg-pink-950/20 text-slate-700 dark:text-slate-200'
                          } ${bonusFeedback ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <textarea
                      value={bonusValue}
                      onChange={(e) => setBonusValue(e.target.value)}
                      placeholder={question.bonus.placeholder}
                      rows={3}
                      disabled={!!bonusFeedback}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-pink-500 resize-none disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={submitBonus} className="flex-1 py-2.5 rounded-xl font-bold text-xs bg-pink-600 hover:bg-pink-500 text-white transition-all">
                    Gửi câu trả lời
                  </button>
                  <button onClick={skipBonus} className="flex-1 py-2.5 rounded-xl font-bold text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-all">
                    Bỏ qua
                  </button>
                </div>
                {bonusFeedback && (
                  <div
                    className={`p-3 rounded-xl text-[11px] font-semibold border leading-relaxed ${
                      bonusFeedback.type === 'success'
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/40'
                        : 'bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-900/30'
                    }`}
                  >
                    {bonusFeedback.text}
                  </div>
                )}
                {bonusFeedback && (
                  <button
                    onClick={() => { onDone(); onClose() }}
                    className="w-full py-2.5 rounded-xl font-bold text-xs bg-slate-800 dark:bg-slate-700 hover:bg-slate-700 dark:hover:bg-slate-600 text-white transition-all"
                  >
                    Tiếp tục →
                  </button>
                )}
              </div>
            )}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
