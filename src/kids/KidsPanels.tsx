import { useEffect, useState, useSyncExternalStore } from 'react'
import { KIDS, UI } from './content'
import type { Lang } from './content'

/** Classic blue (S) / red (N) horseshoe magnet with white tips – replaces the red 🧲 emoji. */
function MagnetGlyph() {
  return (
    <svg viewBox="0 0 32 32" width="1.15em" height="1.15em" aria-hidden="true" style={{ verticalAlign: '-0.15em' }}>
      <path d="M6 4h7v13a3 3 0 0 0 3 3V27A10 10 0 0 1 6 17z" fill="#42a5f5" />
      <path d="M26 4h-7v13a3 3 0 0 1-3 3V27A10 10 0 0 0 26 17z" fill="#ef5350" />
      <rect x="6" y="4" width="7" height="5" fill="#e6edf3" />
      <rect x="19" y="4" width="7" height="5" fill="#e6edf3" />
    </svg>
  )
}

const speechOk = () => typeof window !== 'undefined' && 'speechSynthesis' in window

/** Shared text-to-speech state: only one section is read at a time; the others show "Read aloud" again. */
let currentId: string | null = null
const listeners = new Set<() => void>()
const setCurrent = (id: string | null) => {
  currentId = id
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

function speak(id: string, text: string, lang: Lang) {
  if (!speechOk()) return
  const s = window.speechSynthesis
  const wasThis = currentId === id
  s.cancel()
  if (wasThis) {
    setCurrent(null)
    return
  }
  const u = new SpeechSynthesisUtterance(text.replace(/[→↺↻❄▶]/g, ' ').replace(/[“”„]/g, ''))
  u.lang = lang === 'de' ? 'de-DE' : 'en-GB'
  u.rate = 0.92
  const voice = s.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang))
  if (voice) u.voice = voice
  const done = () => {
    if (currentId === id) setCurrent(null)
  }
  u.onend = done
  u.onerror = done
  setCurrent(id)
  s.speak(u)
}

function useSpeaking(id: string) {
  return useSyncExternalStore(
    subscribe,
    () => currentId === id,
    () => false,
  )
}

/** Stop talking when the level or language changes. */
function useStopOnChange(key: string) {
  useEffect(
    () => () => {
      if (speechOk()) window.speechSynthesis.cancel()
      setCurrent(null)
    },
    [key],
  )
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

function ReadAloud({ id, lang, text, small }: { id: string; lang: Lang; text: string; small?: boolean }) {
  const speaking = useSpeaking(id)
  if (!speechOk()) return null
  return (
    <button className={`read${small ? ' small' : ''}`} onClick={() => speak(id, text, lang)} aria-pressed={speaking} aria-label={`${speaking ? UI[lang].stop : UI[lang].read}: ${text.slice(0, 40)}`}>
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
  useStopOnChange(`${levelId}-${lang}`)
  return (
    <section className="kids" lang={lang} aria-label={ui.kids}>
      <div className="kids-bar">
        <span className="kids-badge">🧒 {ui.kids}</span>
        <span className="kids-tools">
          <ReadAloud id={`${levelId}-intro`} lang={lang} text={`${k.title}. ${k.size} ${k.intro}`} />
          <LangSwitch lang={lang} setLang={setLang} />
        </span>
      </div>
      <h3>{k.title}</h3>
      <p className="kids-size">
        <b>📏 {ui.howSmall}</b> {k.size}
      </p>
      <p className="kids-intro">{k.intro}</p>
      <div className="kids-try">
        <div className="kids-sec-head">
          <b>🧪 {ui.tryIt}</b>
          <ReadAloud small id={`${levelId}-try`} lang={lang} text={`${ui.tryIt}. ${k.tryIt.join(' ')}`} />
        </div>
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
  useStopOnChange(`${levelId}-${lang}-x`)
  return (
    <section className="kids kids-explain" lang={lang} aria-label={ui.how}>
      <div className="kids-bar">
        <span className="kids-badge">🧒 {ui.how}</span>
        <span className="kids-tools">
          <ReadAloud id={`${levelId}-all`} lang={lang} text={`${ui.how}. ${k.points.map((p) => `${p.title}. ${p.text}`).join(' ')} ${ui.funFact} ${k.funFact}`} />
        </span>
      </div>
      <div className="kids-points">
        {k.points.map((p) => (
          <article key={p.title}>
            <span className="kids-icon" aria-hidden="true">
              {p.icon === '🧲' ? <MagnetGlyph /> : p.icon}
            </span>
            <h4>{p.title}</h4>
            <p>{p.text}</p>
            <ReadAloud small id={`${levelId}-p-${p.title}`} lang={lang} text={`${p.title}. ${p.text}`} />
          </article>
        ))}
      </div>
      <div className="kids-fact">
        <b>🤩 {ui.funFact}</b> {k.funFact}
        <div>
          <ReadAloud small id={`${levelId}-fact`} lang={lang} text={`${ui.funFact} ${k.funFact}`} />
        </div>
      </div>
      <div className="kids-words">
        <div className="kids-sec-head">
          <b>📖 {ui.words}</b>
          <ReadAloud small id={`${levelId}-words`} lang={lang} text={`${ui.words}. ${k.words.map(([w, d]) => `${w}: ${d}`).join('. ')}`} />
        </div>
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
