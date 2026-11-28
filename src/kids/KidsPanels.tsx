import { useEffect, useState } from 'react'
import { KIDS, UI } from './content'
import type { Lang } from './content'

const speechOk = () => typeof window !== 'undefined' && 'speechSynthesis' in window

/** Text-to-speech helper using the browser's built-in voices. */
function useSpeech(lang: Lang) {
  const [speaking, setSpeaking] = useState(false)
  useEffect(
    () => () => {
      if (speechOk()) window.speechSynthesis.cancel()
    },
    [lang],
  )
  const toggle = (text: string) => {
    if (!speechOk()) return
    const s = window.speechSynthesis
    s.cancel()
    if (speaking) {
      setSpeaking(false)
      return
    }
    const u = new SpeechSynthesisUtterance(text.replace(/[→↺↻❄▶]/g, ' ').replace(/[“”„]/g, ''))
    u.lang = lang === 'de' ? 'de-DE' : 'en-GB'
    u.rate = 0.92
    const voice = s.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang))
    if (voice) u.voice = voice
    u.onend = () => setSpeaking(false)
    u.onerror = () => setSpeaking(false)
    setSpeaking(true)
    s.speak(u)
  }
  return { speaking, toggle, supported: speechOk() }
}

export function LangSwitch({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div className="seg lang" role="group" aria-label="Language / Sprache">
      <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')} aria-pressed={lang === 'en'}>
        🇬🇧 EN
      </button>
      <button className={lang === 'de' ? 'on' : ''} onClick={() => setLang('de')} aria-pressed={lang === 'de'}>
        🇩🇪 DE
      </button>
    </div>
  )
}

function ReadAloud({ lang, text }: { lang: Lang; text: string }) {
  const { speaking, toggle, supported } = useSpeech(lang)
  if (!supported) return null
  return (
    <button className="read" onClick={() => toggle(text)} aria-pressed={speaking}>
      {speaking ? `⏹ ${UI[lang].stop}` : `🔊 ${UI[lang].read}`}
    </button>
  )
}

/** Shown above the simulation: friendly intro, size comparison and a "Try it!" checklist. */
export function KidsIntro({ levelId, lang, setLang, isLast }: { levelId: string; lang: Lang; setLang: (l: Lang) => void; isLast: boolean }) {
  const k = KIDS[levelId][lang]
  const ui = UI[lang]
  const [done, setDone] = useState<boolean[]>(() => k.tryIt.map(() => false))
  const all = done.every(Boolean)
  return (
    <section className="kids" lang={lang} aria-label={ui.kids}>
      <div className="kids-bar">
        <span className="kids-badge">🧒 {ui.kids}</span>
        <span className="kids-tools">
          <ReadAloud lang={lang} text={`${k.title}. ${k.size} ${k.intro}`} />
          <LangSwitch lang={lang} setLang={setLang} />
        </span>
      </div>
      <h3>{k.title}</h3>
      <p className="kids-size">
        <b>📏 {ui.howSmall}</b> {k.size}
      </p>
      <p className="kids-intro">{k.intro}</p>
      <div className="kids-try">
        <b>🧪 {ui.tryIt}</b>
        <ul>
          {k.tryIt.map((t, i) => (
            <li key={i}>
              <label className={done[i] ? 'ticked' : ''}>
                <input type="checkbox" checked={done[i] ?? false} onChange={(e) => setDone((d) => d.map((v, j) => (j === i ? e.target.checked : v)))} />
                <span>{t}</span>
              </label>
            </li>
          ))}
        </ul>
        {all && <p className="kids-done">{isLast ? ui.doneLast : ui.done}</p>}
      </div>
    </section>
  )
}

/** Shown below the simulation: each principle explained, fun fact and word box. */
export function KidsExplain({ levelId, lang }: { levelId: string; lang: Lang }) {
  const k = KIDS[levelId][lang]
  const ui = UI[lang]
  const speech = `${ui.how}. ${k.points.map((p) => `${p.title}. ${p.text}`).join(' ')} ${ui.funFact} ${k.funFact}`
  return (
    <section className="kids kids-explain" lang={lang} aria-label={ui.how}>
      <div className="kids-bar">
        <span className="kids-badge">🧒 {ui.how}</span>
        <span className="kids-tools">
          <ReadAloud lang={lang} text={speech} />
        </span>
      </div>
      <div className="kids-points">
        {k.points.map((p) => (
          <article key={p.title}>
            <span className="kids-icon" aria-hidden="true">
              {p.icon}
            </span>
            <h4>{p.title}</h4>
            <p>{p.text}</p>
          </article>
        ))}
      </div>
      <div className="kids-fact">
        <b>🤩 {ui.funFact}</b> {k.funFact}
      </div>
      <div className="kids-words">
        <b>📖 {ui.words}</b>
        <dl>
          {k.words.map(([w, d]) => (
            <div key={w}>
              <dt>{w}</dt>
              <dd>{d}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
