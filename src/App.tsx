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

interface Level {
  id: string
  title: string
  scale: string
  lead: string
  view: () => ReactNode
  science: ReactNode
}

const LEVELS: Level[] = [
  {
    id: 'magnet',
    title: 'Bar magnet',
    scale: '~10 cm',
    lead: 'Field lines leave the north pole and return to the south pole. Inside the magnet they continue from S back to N, so every B line is a closed loop – there are no magnetic monopoles.',
    view: () => <MagnetLevel />,
    science: (
      <>
        <p>
          Field computed with the two-pole (Gilbert) model, which matches a uniformly magnetized bar closely outside the magnet. Far away the field falls off as 1/r³ – the
          signature of a <b>magnetic dipole</b>.
        </p>
        <p>
          The red end of a compass needle is its north pole: it points <i>along</i> B, i.e. towards the magnet’s south pole. (Earth’s geographic north is therefore a
          magnetic south pole.)
        </p>
        <p>
          <b>Horseshoe magnet:</b> the same magnetization bent into a U and running along the curve. Then ∇·M = 0 inside and M·n = 0 on the side walls, so the only
          magnetic poles are the two end faces (modelled here as charge distributed across each face). Because both poles face the same way and sit close together, the field
          is concentrated in and just beyond the gap – the basic idea of a magnetic circuit with an air gap, as used in motors and generators.
        </p>
        <p>
          Where does the field come from? Turn on <b>X-ray</b>: the bar is full of magnetization M – trillions of aligned atomic moments, almost all of them from{' '}
          <b>electron spin</b>. Zoom in to see how they line up.
        </p>
      </>
    ),
  },
  {
    id: 'domains',
    title: 'Magnetic domains',
    scale: '~10–100 µm',
    lead: 'Inside iron, spins are aligned in regions called domains. Watch domains form as the metal cools below its Curie temperature, and trace a hysteresis loop as an external field pushes them around.',
    view: () => <DomainsLevel />,
    science: (
      <>
        <p>
          This is a live <b>2D Ising model</b> (128 × 128 spins, Metropolis Monte Carlo). Each spin can only point up or down and feels its four neighbours through the
          exchange energy −J·sᵢ·sⱼ plus the applied field. The model has an exact phase transition at T<sub>c</sub> = 2J / ln(1+√2) ≈ 2.269 J/k<sub>B</sub> (Onsager, 1944).
        </p>
        <p>
          <b>Try:</b> “Cool through the Curie point” – above T<sub>c</sub> spins are disordered (paramagnet); below it, ordered patches appear and grow (coarsening).
          “Hysteresis loop” sweeps the field: magnetization lags behind, because flipping a domain needs a nucleus to form first. The remaining M at h = 0 is the{' '}
          <b>remanence</b> – why a magnet stays magnetized; the field needed to reach M = 0 is the <b>coercivity</b>.
        </p>
        <p className="muted">
          Simplification: the Ising model only has exchange. In real magnets, equilibrium domains exist because of the long-range magnetostatic (stray-field) energy
          sketched below. Real Curie temperatures: Fe 1043 K, Co 1388 K, Ni 627 K, Gd 292 K.
        </p>
      </>
    ),
  },
  {
    id: 'wall',
    title: 'Domain wall',
    scale: '~10–100 nm',
    lead: 'Two domains are not separated by a sharp jump. Across a domain wall the spins rotate gradually – a compromise between exchange (wants slow rotation) and anisotropy (wants spins along the easy axis).',
    view: () => <WallLevel />,
    science: (
      <>
        <p>
          Exact profile of a 180° wall: θ(x) = 2·arctan(e<sup>x/δ</sup>) with δ = √(A/K). Exchange stiffness A tries to make the wall wide, anisotropy K tries to make it
          thin. In the optimal wall both energy densities are equal at every point, and the wall energy is σ = 4√(AK). Iron values: A = 2.1×10⁻¹¹ J/m,
          K₁ = 4.8×10⁴ J/m³ → width πδ ≈ 66 nm, a few hundred atoms.
        </p>
        <p>
          <b>Bloch walls</b> (bulk) rotate the spins out of the plane so no magnetic charge appears on the wall; <b>Néel walls</b> (thin films) rotate in-plane.
        </p>
        <p>
          <b>Try:</b> apply a field – the domain whose M is along the field grows as the wall moves. With defects on, the wall gets <b>pinned</b> until the field is
          strong enough. Pinning is the microscopic origin of coercivity: hard magnets are engineered to pin walls strongly.
        </p>
      </>
    ),
  },
  {
    id: 'lattice',
    title: 'Crystal lattice',
    scale: '~1 nm',
    lead: 'Each atom carries a magnetic moment. Whether neighbours align parallel, antiparallel, or not at all is decided by the quantum-mechanical exchange interaction.',
    view: () => <LatticeLevel />,
    science: (
      <>
        <p>
          Why do neighbouring spins care about each other? Not because of their magnetic dipole fields – that interaction is ~1000× too weak to survive room temperature.
          The real reason is <b>exchange</b>: the Pauli principle forbids two electrons with parallel spin from sharing the same place, which changes their Coulomb
          repulsion. The resulting energy difference behaves like −J·S<sub>i</sub>·S<sub>j</sub>, and in iron it is equivalent to a temperature of about 1000 K.
        </p>
        <p>
          Simulation: classical planar spins on a square lattice, Metropolis Monte Carlo, with exchange J (sign set by the material type), temperature and an applied field.
          Raise the temperature to watch thermal agitation destroy the order.
        </p>
      </>
    ),
  },
  {
    id: 'atom',
    title: 'Atom & molecule',
    scale: '~0.1 nm',
    lead: 'An atom’s moment comes from electrons that are not paired up. Hund’s rule makes electrons occupy separate orbitals with parallel spins first – that is why iron has four unpaired 3d electrons and neon has none.',
    view: () => <AtomLevel />,
    science: (
      <>
        <p>
          Each electron has spin ½ and a magnetic moment of ≈1 Bohr magneton (μB = 9.274×10⁻²⁴ J/T). In a filled orbital the two spins are opposite (Pauli principle) and
          their moments cancel. So only <b>unpaired</b> electrons count.
        </p>
        <p>
          Unpaired electrons are necessary but not sufficient for magnetism: chromium has six, yet is not a magnet. Ferromagnetism also needs positive exchange between
          neighbours – compare the lattice level.
        </p>
        <p className="muted">
          Orbital motion also contributes a moment, but in 3d metals the crystal field largely “quenches” it, so spin dominates. In 4f metals (Nd, Gd) orbital moments
          matter too.
        </p>
      </>
    ),
  },
  {
    id: 'spin',
    title: 'Electron spin',
    scale: 'quantum',
    lead: 'Spin is an intrinsic angular momentum of the electron. It makes the electron a tiny magnet, μ ≈ −g·μB·S/ħ – the moment points opposite to the spin because the electron is negatively charged.',
    view: () => <SpinLevel />,
    science: (
      <>
        <p>
          In a field B, the spin does not simply snap into line: the torque μ×B makes it <b>precess</b> around B at f = gμB·B/h ≈ 28 GHz per tesla. For a spin ½ this
          picture of the average spin ⟨S⟩ (the Bloch vector) is exact quantum mechanics. Electron spin resonance machines use ≈0.35 T and ≈9.8 GHz microwaves; MRI uses
          the same physics with proton spins (42.6 MHz per tesla).
        </p>
        <p>
          A measurement along B can only give two answers, m<sub>s</sub> = ±½, split in energy by ΔE = gμB·B (the Zeeman effect). The electron is <i>not</i> literally a
          spinning ball – it behaves as a point particle that has angular momentum anyway.
        </p>
        <p>
          <b>Closing the loop:</b> these spin moments → unpaired in atoms → aligned by exchange → organised into domains → the field of the bar magnet you started with.
        </p>
      </>
    ),
  },
]

function levelFromHash() {
  const id = window.location.hash.replace('#', '')
  const i = LEVELS.findIndex((l) => l.id === id)
  return i >= 0 ? i : 0
}

const TIPS: Record<string, string[]> = {
  magnet: ['Tap around the magnet to place the compass, drag to rotate', 'Switch to “Iron filings”', 'Try the Horseshoe shape', 'Turn on X-ray to see M inside'],
  domains: ['Press ❄ Cool through the Curie point', 'Then press ↻ Hysteresis loop', 'Push the temperature above Tc'],
  wall: ['Raise the anisotropy K – the wall gets thinner', 'Apply a field and watch the wall get pinned', 'Compare Bloch and Néel walls'],
  lattice: ['Heat the ferromagnet to k·T ≈ 1.5', 'Try Antiferromagnet: zero net M', 'Watch a Spin wave'],
  atom: ['Compare Fe, Cu and Gd', 'Press ▶ Replay filling', 'Open the Molecule tab: why O₂ is magnetic'],
  spin: ['Change B and watch the precession speed', 'Open Stern–Gerlach and switch to Classical'],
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
    science: 'For grown-ups: the science behind it',
    kids: '🧒 Kids',
    expert: '🎓 Expert',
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
    science: 'Für Erwachsene: die Physik dahinter (Englisch)',
    kids: '🧒 Kinder',
    expert: '🎓 Profi',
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
  const [mode, setModeState] = useState<'kids' | 'expert'>(() => load('magnetism.mode', ['kids', 'expert'] as const, 'kids'))
  const [lang, setLangState] = useState<Lang>(() =>
    load('magnetism.lang', ['en', 'de'] as const, typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('de') ? 'de' : 'en'),
  )
  const [scienceOpen, setScienceOpen] = useState(() => load('magnetism.scienceOpen2', ['1', '0'] as const, '0') === '1')
  const navRef = useRef<HTMLElement>(null)

  const kids = mode === 'kids'
  // Kids mode is the main mode and follows the chosen language; expert mode is English.
  const L: Lang = kids ? lang : 'en'
  const t = CHROME[L]
  const titleOf = (id: string, fallback: string) => (L === 'de' ? TITLES_DE[id] : kids ? TITLES_KIDS_EN[id] : fallback)

  const setMode = (m: 'kids' | 'expert') => {
    setModeState(m)
    save('magnetism.mode', m)
  }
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
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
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
    <div className={`app ${kids ? 'mode-kids' : 'mode-expert'}`}>
      <header className="top">
        <div className="brand">
          <MagnetIcon />
          <h1>
            {L === 'de' ? 'Magnetismus' : 'Magnetism'} <span>{t.subtitle}</span>
          </h1>
          <div className="brand-tools">
            {kids && <LangSwitch lang={lang} setLang={setLang} />}
            <div className="seg mode" role="group" aria-label="Mode">
              <button className={kids ? 'on' : ''} onClick={() => setMode('kids')} aria-pressed={kids}>
                {t.kids}
              </button>
              <button className={!kids ? 'on' : ''} onClick={() => setMode('expert')} aria-pressed={!kids}>
                {t.expert}
              </button>
            </div>
          </div>
        </div>
        <nav className="levels" aria-label="Zoom levels" ref={navRef}>
          {LEVELS.map((l, i) => (
            <button key={l.id} className={i === idx ? 'on' : i < idx ? 'past' : ''} onClick={() => go(i)} aria-current={i === idx ? 'step' : undefined}>
              <small>
                <i>{i + 1}</i> {l.scale === 'quantum' && L === 'de' ? 'Quanten' : l.scale}
              </small>
              {titleOf(l.id, l.title)}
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
                <button className="ghost" onClick={() => go(idx - 1)} aria-label={`${t.zoomOut}: ${titleOf(prev.id, prev.title)}`}>
                  {t.out}
                </button>
              )}
              {next && <button onClick={() => go(idx + 1)}>{t.zoomIn}</button>}
            </span>
          </div>
          {!kids && (
            <>
              <h2>{lv.title}</h2>
              <p className="lead">{lv.lead}</p>
              <ul className="tips" aria-label="Things to try">
                {TIPS[lv.id].map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </>
          )}
        </div>
        {kids && <KidsIntro levelId={lv.id} lang={lang} setLang={setLang} isLast={!next} />}
        <section className="stage">{lv.view()}</section>
        {kids && <KidsExplain levelId={lv.id} lang={lang} />}
        <details
          className="science"
          open={kids ? scienceOpen : true}
          onToggle={(e) => {
            if (!kids) return
            const o = (e.currentTarget as HTMLDetailsElement).open
            setScienceOpen(o)
            save('magnetism.scienceOpen2', o ? '1' : '0')
          }}
        >
          <summary>{kids ? t.science : 'The science behind it'}</summary>
          {kids && (
            <p className="lead" lang="en">
              {lv.lead}
            </p>
          )}
          <div lang="en">{lv.science}</div>
        </details>
      </main>

      <footer className="zoom-nav">
        {prev ? (
          <button onClick={() => go(idx - 1)}>
            <small>
              {t.zoomOut} ({prev.scale === 'quantum' && L === 'de' ? 'Quanten' : prev.scale})
            </small>
            ◂ {titleOf(prev.id, prev.title)}
          </button>
        ) : (
          <span />
        )}
        {next ? (
          <button className="primary" onClick={() => go(idx + 1)}>
            <small>
              {t.zoomInTo} ({next.scale === 'quantum' && L === 'de' ? 'Quanten' : next.scale})
            </small>
            {titleOf(next.id, next.title)} ▸
          </button>
        ) : (
          <button className="primary" onClick={() => go(0)}>
            <small>{t.restart}</small>
            {t.restartTitle}
          </button>
        )}
      </footer>
      <p className="kbd-hint">{t.keys}</p>
    </div>
  )
}
