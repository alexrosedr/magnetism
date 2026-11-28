import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import MagnetLevel from './levels/MagnetLevel'
import DomainsLevel from './levels/DomainsLevel'
import WallLevel from './levels/WallLevel'
import LatticeLevel from './levels/LatticeLevel'
import AtomLevel from './levels/AtomLevel'
import SpinLevel from './levels/SpinLevel'
import { KidsExplain, KidsIntro, LangSwitch } from './kids/KidsPanels'
import type { Lang } from './kids/content'
import { emit } from './kids/progress'

interface Level {
  id: string
  title: string
  scale: string
  view: () => ReactNode
}

const LEVELS: Level[] = [
  { id: 'magnet', title: 'Bar magnet', scale: '~10 cm', view: () => <MagnetLevel /> },
  { id: 'domains', title: 'Magnetic domains', scale: '~10–100 µm', view: () => <DomainsLevel /> },
  { id: 'wall', title: 'Domain wall', scale: '~10–100 nm', view: () => <WallLevel /> },
  { id: 'lattice', title: 'Crystal lattice', scale: '~1 nm', view: () => <LatticeLevel /> },
  { id: 'atom', title: 'Atom & molecule', scale: '~0.1 nm', view: () => <AtomLevel /> },
  { id: 'spin', title: 'Electron spin', scale: 'quantum', view: () => <SpinLevel /> },
]

function levelFromHash() {
  const id = window.location.hash.replace('#', '')
  const i = LEVELS.findIndex((l) => l.id === id)
  return i >= 0 ? i : 0
}

/** Interface text for the main (kids) mode in both languages. */
const CHROME: Record<Lang, Record<string, string>> = {
  en: {
    subtitle: 'from a bar magnet down to electron spin',
    level: 'Level',
    of: 'of',
    scale: 'size',
    zoomIn: 'Zoom in ▸',
    out: '◂ Out',
    zoomOut: 'Zoom out',
    zoomInTo: 'Zoom in',
    restart: 'Back to the start',
    restartTitle: 'Bar magnet ↺',
    keys: 'Tip: use the ← → keys to zoom between levels',
  },
  de: {
    subtitle: 'vom Stabmagneten bis zum Elektronenspin',
    level: 'Stufe',
    of: 'von',
    scale: 'Größe',
    zoomIn: 'Reinzoomen ▸',
    out: '◂ Raus',
    zoomOut: 'Rauszoomen',
    zoomInTo: 'Reinzoomen',
    restart: 'Zurück zum Anfang',
    restartTitle: 'Stabmagnet ↺',
    keys: 'Tipp: Mit den Tasten ← → wechselst du die Stufe',
  },
}

const TITLES_DE: Record<string, string> = {
  magnet: 'Stabmagnet',
  domains: 'Magnetische Domänen',
  wall: 'Domänenwand',
  lattice: 'Kristallgitter',
  atom: 'Atom & Molekül',
  spin: 'Elektronenspin',
}
const TITLES_KIDS_EN: Record<string, string> = {
  magnet: 'Bar magnet',
  domains: 'Magnet teams',
  wall: 'Domain wall',
  lattice: 'Atoms in rows',
  atom: 'Atom & molecule',
  spin: 'Electron spin',
}

function load<T extends string>(key: string, allowed: readonly T[], fallback: T): T {
  try {
    const v = localStorage.getItem(key)
    if (v && (allowed as readonly string[]).includes(v)) return v as T
  } catch {
    /* storage unavailable */
  }
  return fallback
}
function save(key: string, v: string) {
  try {
    localStorage.setItem(key, v)
  } catch {
    /* ignore */
  }
}

function MagnetIcon() {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
      <path d="M6 4h7v13a3 3 0 0 0 3 3V27A10 10 0 0 1 6 17z" fill="#42a5f5" />
      <path d="M26 4h-7v13a3 3 0 0 1-3 3V27A10 10 0 0 0 26 17z" fill="#ef5350" />
      <rect x="6" y="4" width="7" height="5" fill="#e6edf3" />
      <rect x="19" y="4" width="7" height="5" fill="#e6edf3" />
    </svg>
  )
}

export default function App() {
  const [idx, setIdx] = useState(levelFromHash)
  const [dir, setDir] = useState<'in' | 'out'>('in')
  const [lang, setLangState] = useState<Lang>(() =>
    load('magnetism.lang', ['en', 'de'] as const, typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en'),
  )
  const navRef = useRef<HTMLElement>(null)

  const L: Lang = lang
  const t = CHROME[L]
  const titleOf = (id: string) => (L === 'de' ? TITLES_DE[id] : TITLES_KIDS_EN[id])

  const setLang = (l: Lang) => {
    setLangState(l)
    save('magnetism.lang', l)
  }

  useEffect(() => {
    document.documentElement.lang = L
    document.title = L === 'de' ? 'Magnetismus – vom Magneten bis zum Elektronenspin' : 'Magnetism – from magnet to electron spin'
  }, [L])

  useEffect(() => {
    const onHash = () => {
      const i = levelFromHash()
      setIdx((prev) => {
        setDir(i >= prev ? 'in' : 'out')
        return i
      })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // keep the active level chip visible in the scrollable nav
  useEffect(() => {
    const el = navRef.current?.querySelector<HTMLElement>('[aria-current="step"]')
    el?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
  }, [idx])

  const go = (i: number) => {
    if (i < 0 || i >= LEVELS.length || i === idx) return
    setDir(i > idx ? 'in' : 'out')
    setIdx(i)
    history.replaceState(null, '', `#${LEVELS[i].id}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const idxRef = useRef(idx)
  useEffect(() => {
    idxRef.current = idx
  }, [idx])
  const goRef = useRef(go)
  useEffect(() => {
    goRef.current = go
  })

  // ← / → keys move between zoom levels (ignored while typing or using a slider)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable || el.getAttribute('role') === 'slider')) return
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowRight') goRef.current(idxRef.current + 1)
      if (e.key === 'ArrowLeft') goRef.current(idxRef.current - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const lv = LEVELS[idx]
  const prev = LEVELS[idx - 1]
  const next = LEVELS[idx + 1]
  const progress = (idx / (LEVELS.length - 1)) * 100

  return (
    <div className="app mode-kids">
      <header className="top">
        <div className="brand">
          <MagnetIcon />
          <h1>
            {L === 'de' ? 'Magnetismus' : 'Magnetism'} <span>{t.subtitle}</span>
          </h1>
          <div className="brand-tools">
            <LangSwitch lang={lang} setLang={setLang} />
          </div>
        </div>
        <nav className="levels" aria-label="Zoom levels" ref={navRef}>
          {LEVELS.map((l, i) => (
            <button key={l.id} className={i === idx ? 'on' : i < idx ? 'past' : ''} onClick={() => go(i)} aria-current={i === idx ? 'step' : undefined}>
              <small>
                <i>{i + 1}</i> {l.scale === 'quantum' && L === 'de' ? 'Quanten' : l.scale}
              </small>
              {titleOf(l.id)}
            </button>
          ))}
        </nav>
        <div className="progress" aria-hidden="true">
          <div style={{ width: `${progress}%` }} />
        </div>
      </header>

      <main key={lv.id} className={`level zoom-${dir}`}>
        <div className="level-head">
          <div className="head-row">
            <span className="depth">
              {t.level} {idx + 1} {t.of} {LEVELS.length} · {t.scale} {lv.scale === 'quantum' && L === 'de' ? 'Quanten' : lv.scale}
            </span>
            <span className="head-nav">
              {prev && (
                <button className="ghost" onClick={() => go(idx - 1)} aria-label={`${t.zoomOut}: ${titleOf(prev.id)}`}>
                  {t.out}
                </button>
              )}
              {next && <button onClick={() => go(idx + 1)}>{t.zoomIn}</button>}
            </span>
          </div>
        </div>
        <KidsIntro levelId={lv.id} lang={lang} setLang={setLang} isLast={!next} />
        <section className="stage">{lv.view()}</section>
        <KidsExplain levelId={lv.id} lang={lang} />
      </main>

      <footer className="zoom-nav">
        {prev ? (
          <button onClick={() => go(idx - 1)}>
            <small>
              {t.zoomOut} ({prev.scale === 'quantum' && L === 'de' ? 'Quanten' : prev.scale})
            </small>
            ◂ {titleOf(prev.id)}
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button className="primary" onClick={() => go(idx + 1)}>
            <small>
              {t.zoomInTo} ({next.scale === 'quantum' && L === 'de' ? 'Quanten' : next.scale})
            </small>
            {titleOf(next.id)} ▸
          </button>
        ) : (
          <button
            className="primary"
            onClick={() => {
              emit('spin', 'restart')
              go(0)
            }}
          >
            <small>{t.restart}</small>
            {t.restartTitle}
          </button>
        )}
      </footer>
      <p className="kbd-hint">{t.keys}</p>
    </div>
  )
}
