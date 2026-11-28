import { useRef, useState } from 'react'
import { emit } from '../kids/progress'
import { useCanvas, isNarrow } from '../lib/useCanvas'
import { C, arrow, clear, label } from '../lib/draw'

interface Sub {
  label: string
  l: number
  n: number
}
interface El {
  sym: string
  name: string
  Z: number
  config: string
  subs: Sub[]
  shells: number[]
  bulk: string
  note: string
}

const s = (label: string, n: number): Sub => ({ label, l: 0, n })
const p = (label: string, n: number): Sub => ({ label, l: 1, n })
const d = (label: string, n: number): Sub => ({ label, l: 2, n })
const f = (label: string, n: number): Sub => ({ label, l: 3, n })

const ELS: El[] = [
  { sym: 'H', name: 'Hydrogen', Z: 1, config: '1s¹', subs: [s('1s', 1)], shells: [1], bulk: 'H₂ gas is diamagnetic', note: 'One unpaired electron in the atom – but two H atoms pair their spins (↑↓) to form H₂. A covalent bond is itself a spin pairing.' },
  { sym: 'O', name: 'Oxygen', Z: 8, config: '[He] 2s² 2p⁴', subs: [s('2s', 2), p('2p', 4)], shells: [2, 6], bulk: 'O₂ is paramagnetic', note: 'Hund’s rule leaves two unpaired 2p electrons. Remarkably, the O₂ molecule also keeps two unpaired electrons – see the Molecule tab.' },
  { sym: 'Ne', name: 'Neon', Z: 10, config: '[He] 2s² 2p⁶', subs: [s('2s', 2), p('2p', 6)], shells: [2, 8], bulk: 'Diamagnetic', note: 'Every orbital is full and every spin is paired: no net spin moment. Only weak diamagnetism (induced orbital currents that oppose B) remains.' },
  { sym: 'Cr', name: 'Chromium', Z: 24, config: '[Ar] 3d⁵ 4s¹', subs: [s('4s', 1), d('3d', 5)], shells: [2, 8, 13, 1], bulk: 'Antiferromagnetic below 311 K', note: 'Six unpaired electrons – yet neighbouring atoms align antiparallel (J < 0), so a chromium bar is not a magnet.' },
  { sym: 'Mn', name: 'Manganese', Z: 25, config: '[Ar] 3d⁵ 4s²', subs: [s('4s', 2), d('3d', 5)], shells: [2, 8, 13, 2], bulk: 'Antiferromagnetic below ≈95 K', note: 'A half-filled 3d shell: five parallel spins, the Hund’s-rule maximum for d electrons. In alloys such as MnBi, manganese becomes strongly ferromagnetic.' },
  { sym: 'Fe', name: 'Iron', Z: 26, config: '[Ar] 3d⁶ 4s²', subs: [s('4s', 2), d('3d', 6)], shells: [2, 8, 14, 2], bulk: 'Ferromagnetic, Curie temperature 1043 K', note: 'The free atom has 4 unpaired 3d electrons. In the metal the 3d electrons form energy bands and the moment drops to ≈2.2 μB per atom – combined with strong exchange, enough to make iron the classic ferromagnet.' },
  { sym: 'Co', name: 'Cobalt', Z: 27, config: '[Ar] 3d⁷ 4s²', subs: [s('4s', 2), d('3d', 7)], shells: [2, 8, 15, 2], bulk: 'Ferromagnetic, Curie temperature 1388 K (highest of all elements)', note: '≈1.7 μB per atom in the metal. Its strong anisotropy makes it essential for SmCo magnets and magnetic recording.' },
  { sym: 'Ni', name: 'Nickel', Z: 28, config: '[Ar] 3d⁸ 4s²', subs: [s('4s', 2), d('3d', 8)], shells: [2, 8, 16, 2], bulk: 'Ferromagnetic, Curie temperature 627 K', note: '≈0.6 μB per atom in the metal – band magnetism makes the moment a non-integer number of μB.' },
  { sym: 'Cu', name: 'Copper', Z: 29, config: '[Ar] 3d¹⁰ 4s¹', subs: [s('4s', 1), d('3d', 10)], shells: [2, 8, 18, 1], bulk: 'Diamagnetic', note: 'The lone 4s electron is unpaired in the atom, but in the metal it joins the conduction band where spins pair up. (A magnet falling through a copper tube is slowed by eddy currents, not by magnetism of copper.)' },
  { sym: 'Ag', name: 'Silver', Z: 47, config: '[Kr] 4d¹⁰ 5s¹', subs: [s('5s', 1), d('4d', 10)], shells: [2, 8, 18, 18, 1], bulk: 'Diamagnetic (metal)', note: 'A single unpaired 5s electron and no orbital angular momentum: the cleanest possible “one spin” atom. That is why Stern and Gerlach used silver in 1922 – see the Electron spin level.' },
  { sym: 'Nd', name: 'Neodymium', Z: 60, config: '[Xe] 4f⁴ 6s²', subs: [s('6s', 2), f('4f', 4)], shells: [2, 8, 18, 22, 8, 2], bulk: 'Antiferromagnetic below ≈20 K', note: 'Deep-lying 4f electrons carry large spin and orbital moments with huge anisotropy. In Nd₂Fe₁₄B magnets, iron supplies strong exchange and neodymium locks the direction.' },
  { sym: 'Gd', name: 'Gadolinium', Z: 64, config: '[Xe] 4f⁷ 5d¹ 6s²', subs: [s('6s', 2), f('4f', 7), d('5d', 1)], shells: [2, 8, 18, 25, 9, 2], bulk: 'Ferromagnetic below 292 K (≈19 °C)', note: 'Seven parallel 4f spins (half-filled shell) give ≈7.6 μB per atom in the metal. Gadolinium is a ferromagnet in a cool room and a paramagnet on a warm day.' },
]

interface Mol {
  id: string
  valence: number
  oType: boolean
}
const MOLS: Mol[] = [
  { id: 'B₂', valence: 6, oType: false },
  { id: 'C₂', valence: 8, oType: false },
  { id: 'N₂', valence: 10, oType: false },
  { id: 'O₂', valence: 12, oType: true },
  { id: 'F₂', valence: 14, oType: true },
]

function hund(sub: Sub) {
  const k = 2 * sub.l + 1
  const up = Math.min(sub.n, k)
  const down = sub.n - up
  return { k, up, down, unpaired: up - down }
}

function drawBoxes(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, up: number, down: number, bw: number, bh: number, upCol = C.amber, dnCol = C.south) {
  for (let o = 0; o < k; o++) {
    const bx = x + o * bw
    ctx.strokeStyle = '#8b98a9'
    ctx.lineWidth = 1.3
    ctx.strokeRect(bx, y, bw, bh)
    if (o < up) arrow(ctx, bx + bw * 0.36, y + bh * 0.85, bx + bw * 0.36, y + bh * 0.15, upCol, 2, 6)
    if (o < down) arrow(ctx, bx + bw * 0.66, y + bh * 0.15, bx + bw * 0.66, y + bh * 0.85, dnCol, 2, 6)
  }
}

export default function AtomLevel() {
  const [tab, setTab] = useState<'atom' | 'mol'>('atom')
  return (
    <>
      <div className="controls">
        <div className="seg" role="tablist">
          <button role="tab" aria-selected={tab === 'atom'} className={tab === 'atom' ? 'on' : ''} onClick={() => setTab('atom')}>
            Atom: Hund’s rule
          </button>
          <button role="tab" aria-selected={tab === 'mol'} className={tab === 'mol' ? 'on' : ''} onClick={() => {
              setTab('mol')
              emit('atom', 'molecule')
            }}>
            Molecule: O₂ vs N₂
          </button>
        </div>
      </div>
      {tab === 'atom' ? <AtomView /> : <MoleculeView />}
    </>
  )
}

function AtomView() {
  const [sym, setSym] = useState('Fe')
  const el = ELS.find((e) => e.sym === sym)!
  const anim = useRef({ start: -1, sym: '' })
  const unpaired = el.subs.reduce((a, sb) => a + hund(sb).unpaired, 0)
  const S = unpaired / 2

  const ref = useCanvas(
    (ctx, w, h, t) => {
      if (anim.current.sym !== el.sym) anim.current = { start: t, sym: el.sym }
      const shown = Math.floor((t - anim.current.start) / 0.3)
      clear(ctx, w, h)
      const narrow = w < 560
      const ax = narrow ? w / 2 : w * 0.27
      const ay = narrow ? h * 0.24 : h / 2
      const R = narrow ? Math.min(w * 0.38, h * 0.2) : Math.min(w * 0.24, h * 0.44)

      // --- schematic atom ---
      const nSh = el.shells.length
      const unpairedShell = new Map<number, number>()
      for (const sb of el.subs) {
        const u = hund(sb).unpaired
        if (u > 0) unpairedShell.set(+sb.label[0] - 1, (unpairedShell.get(+sb.label[0] - 1) ?? 0) + u)
      }
      for (let i = 0; i < nSh; i++) {
        const r = R * (0.28 + (0.72 * (i + 1)) / nSh)
        ctx.strokeStyle = 'rgba(122,162,247,0.25)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.arc(ax, ay, r, 0, Math.PI * 2)
        ctx.stroke()
        const cnt = el.shells[i]
        const hi = unpairedShell.get(i) ?? 0
        const rot = t * (0.25 / (i + 1))
        for (let e = 0; e < cnt; e++) {
          const a = rot + (2 * Math.PI * e) / cnt
          const ex = ax + r * Math.cos(a)
          const ey = ay + r * Math.sin(a)
          if (e < hi) {
            ctx.fillStyle = C.amber
            ctx.beginPath()
            ctx.arc(ex, ey, 4.2, 0, Math.PI * 2)
            ctx.fill()
            arrow(ctx, ex + 7, ey + 5, ex + 7, ey - 7, C.amber, 1.5, 4)
          } else {
            ctx.fillStyle = '#7aa2f7'
            ctx.beginPath()
            ctx.arc(ex, ey, 2.6, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }
      ctx.fillStyle = '#c0504d'
      ctx.beginPath()
      ctx.arc(ax, ay, Math.max(9, R * 0.12), 0, Math.PI * 2)
      ctx.fill()
      label(ctx, `${el.Z}+`, ax, ay, { size: 11, align: 'center', weight: 700 })
      if (unpaired > 0) {
        const L = Math.min(R * 0.95, 14 + unpaired * R * 0.1)
        arrow(ctx, ax - R - 8, ay + L / 2, ax - R - 8, ay - L / 2, C.amber, 3, 9)
        label(ctx, 'S', ax - R - 8, ay - L / 2 - 12, { size: 13, weight: 700, color: C.amber, align: 'center' })
        arrow(ctx, ax + R + 8, ay - L / 2, ax + R + 8, ay + L / 2, C.purple, 3, 9)
        label(ctx, 'μ', ax + R + 8, ay + L / 2 + 12, { size: 13, weight: 700, color: C.purple, align: 'center' })
      }
      label(ctx, 'schematic shells · amber = unpaired · S = net spin, μ = moment (opposite)', ax, ay + R + 14, { size: 10, align: 'center', color: C.muted })

      // --- orbital boxes ---
      const bx0 = narrow ? 16 : w * 0.56
      let by = narrow ? h * 0.57 : h * 0.18
      const bw = narrow ? Math.min(30, (w - 80) / 7) : Math.min(32, (w * 0.42 - 50) / 7)
      const bh = bw * 1.15
      label(ctx, `${el.name} (${el.sym}): ${el.config}`, bx0, by - 18, { size: 14, weight: 700 })
      let counter = 0
      const order: { si: number; o: number; up: boolean }[] = []
      el.subs.forEach((sb, si) => {
        const k = 2 * sb.l + 1
        for (let e = 0; e < sb.n; e++) order.push({ si, o: e < k ? e : e - k, up: e < k })
      })
      el.subs.forEach((sb, si) => {
        const k = 2 * sb.l + 1
        let up = 0
        let down = 0
        order.forEach((e, idx) => {
          if (e.si === si && idx < shown) {
            if (e.up) up++
            else down++
          }
        })
        label(ctx, sb.label, bx0, by + bh / 2, { size: 13, weight: 700, color: C.muted })
        drawBoxes(ctx, bx0 + 34, by, k, up, down, bw, bh)
        by += bh + 16
        counter += sb.n
      })
      const done = shown >= counter
      label(ctx, done ? 'Hund’s rule: fill each orbital with one parallel spin before pairing' : 'Filling electrons…', bx0, by + 6, {
        size: 12,
        color: done ? C.muted : C.amber,
      })
      label(ctx, `Unpaired electrons: ${unpaired}  →  spin moment ≈ ${unpaired} μB`, bx0, by + 28, { size: 13, weight: 700, color: unpaired ? C.amber : C.text })
    },
    isNarrow() ? 1.35 : 0.55,
    640,
    300,
  )

  return (
    <>
      <div className="controls">
        <div className="seg wrap" role="group" aria-label="Element">
          {ELS.map((e) => (
            <button key={e.sym} className={sym === e.sym ? 'on' : ''} onClick={() => {
                setSym(e.sym)
                emit('atom', `el:${e.sym}`)
              }} title={e.name}>
              {e.sym}
            </button>
          ))}
        </div>
        <button onClick={() => {
            anim.current.sym = ''
            emit('atom', 'replay')
          }}>▶ Replay filling</button>
      </div>
      <div className="canvas-wrap">
        <canvas ref={ref} />
      </div>
      <div className="readouts">
        <div>
          <b>{unpaired}</b>
          <span>unpaired electrons</span>
        </div>
        <div>
          <b>S = {S % 1 ? `${unpaired}/2` : S}</b>
          <span>total spin (free atom)</span>
        </div>
        <div>
          <b>{(2 * Math.sqrt(S * (S + 1))).toFixed(2)} μB</b>
          <span>spin-only moment 2√(S(S+1))</span>
        </div>
      </div>
      <p className="caption">
        <b>In bulk: {el.bulk}.</b> {el.note}
      </p>
    </>
  )
}

function MoleculeView() {
  const [id, setId] = useState('O₂')
  const mol = MOLS.find((m) => m.id === id)!
  // MO list (bottom → top). π levels are doubly degenerate.
  const mos = mol.oType
    ? [
        { n: 'σ2s', k: 1, y: 0.9, b: true },
        { n: 'σ*2s', k: 1, y: 0.76, b: false },
        { n: 'σ2p', k: 1, y: 0.58, b: true },
        { n: 'π2p', k: 2, y: 0.49, b: true },
        { n: 'π*2p', k: 2, y: 0.32, b: false },
        { n: 'σ*2p', k: 1, y: 0.16, b: false },
      ]
    : [
        { n: 'σ2s', k: 1, y: 0.9, b: true },
        { n: 'σ*2s', k: 1, y: 0.76, b: false },
        { n: 'π2p', k: 2, y: 0.58, b: true },
        { n: 'σ2p', k: 1, y: 0.49, b: true },
        { n: 'π*2p', k: 2, y: 0.32, b: false },
        { n: 'σ*2p', k: 1, y: 0.16, b: false },
      ]
  let left = mol.valence
  let bonding = 0
  let anti = 0
  let unpaired = 0
  const fill = mos.map((m) => {
    const e = Math.min(left, 2 * m.k)
    left -= e
    if (m.b) bonding += e
    else anti += e
    const up = Math.min(e, m.k)
    const down = e - up
    unpaired += up - down
    return { ...m, up, down }
  })
  const bo = (bonding - anti) / 2
  const atomE = mol.valence / 2
  const a2s = Math.min(2, atomE)
  const a2p = atomE - a2s
  const a2pUp = Math.min(3, a2p)

  const ref = useCanvas(
    (ctx, w, h) => {
      clear(ctx, w, h)
      const top = 30
      const H = h - top - 14
      const Y = (f: number) => top + f * H
      const bw = Math.min(28, w * 0.06)
      const bh = bw * 1.1
      const lx = w * 0.06
      const rx = w * 0.94 - 3 * bw
      const mx = w / 2
      // atomic levels
      const atomY2s = Y(0.83)
      const atomY2p = Y(0.4)
      const atomSym = mol.id[0]
      label(ctx, `${atomSym} atom`, lx + 1.5 * bw, 12, { size: 12, align: 'center', color: C.muted })
      label(ctx, `${atomSym} atom`, rx + 1.5 * bw, 12, { size: 12, align: 'center', color: C.muted })
      label(ctx, `${mol.id} molecule`, mx, 12, { size: 12, align: 'center', color: C.muted })
      for (const x of [lx, rx]) {
        drawBoxes(ctx, x + bw, atomY2s - bh / 2, 1, Math.min(1, a2s), a2s - 1 > 0 ? 1 : 0, bw, bh)
        label(ctx, '2s', x + bw / 2 - 4, atomY2s, { size: 12, color: C.muted, align: 'right' })
        drawBoxes(ctx, x, atomY2p - bh / 2, 3, a2pUp, a2p - a2pUp, bw, bh)
      }
      label(ctx, '2p', lx - 4, atomY2p, { size: 12, color: C.muted, align: 'right' })
      // correlation lines
      ctx.setLineDash([3, 4])
      ctx.strokeStyle = 'rgba(139,152,169,0.4)'
      ctx.lineWidth = 1
      for (const m of fill) {
        const fromY = m.n.includes('2s') ? atomY2s : atomY2p
        const my = Y(m.y)
        ctx.beginPath()
        ctx.moveTo(lx + 3 * bw + 4, fromY)
        ctx.lineTo(mx - bw * m.k * 0.5 - 6, my)
        ctx.moveTo(rx - 4, fromY)
        ctx.lineTo(mx + bw * m.k * 0.5 + 6, my)
        ctx.stroke()
      }
      ctx.setLineDash([])
      for (const m of fill) {
        const my = Y(m.y)
        drawBoxes(ctx, mx - (bw * m.k) / 2, my - bh / 2, m.k, m.up, m.down, bw, bh)
        label(ctx, m.n, mx + (bw * m.k) / 2 + 8, my, { size: 12, color: m.b ? C.green : C.north })
      }
      label(ctx, 'energy ↑', 6, h - 8, { size: 10, color: C.muted })
    },
    isNarrow() ? 1.1 : 0.55,
    560,
    320,
  )

  return (
    <>
      <div className="controls">
        <div className="seg" role="group" aria-label="Molecule">
          {MOLS.map((m) => (
            <button key={m.id} className={id === m.id ? 'on' : ''} onClick={() => setId(m.id)}>
              {m.id}
            </button>
          ))}
        </div>
      </div>
      <div className="canvas-wrap">
        <canvas ref={ref} />
      </div>
      <div className="readouts">
        <div>
          <b>{bo}</b>
          <span>bond order</span>
        </div>
        <div>
          <b>{unpaired}</b>
          <span>unpaired electrons</span>
        </div>
        <div>
          <b className={unpaired ? 'amber' : ''}>{unpaired ? 'Paramagnetic' : 'Diamagnetic'}</b>
          <span>prediction</span>
        </div>
      </div>
      <p className="caption">
        Molecular orbitals (green = bonding, red = antibonding) are filled from the bottom; degenerate π orbitals follow Hund’s rule.{' '}
        {mol.id === 'O₂'
          ? 'O₂ ends with two unpaired electrons in its π* orbitals – so liquid oxygen is attracted to a strong magnet and can hang between its poles. A simple “all electrons paired” Lewis structure gets this wrong.'
          : mol.id === 'N₂'
            ? 'N₂ has every electron paired: liquid nitrogen pours straight past a magnet. Note the π2p level lies below σ2p for B₂–N₂ (s–p mixing).'
            : mol.id === 'B₂'
              ? 'B₂ is paramagnetic: its two highest electrons sit in two separate π orbitals – experimental proof that π2p lies below σ2p in light diatomics.'
              : mol.id === 'C₂'
                ? 'C₂ (found in flames and comets) has all electrons paired in this simple picture: diamagnetic.'
                : 'F₂ has every electron paired: diamagnetic, with a single bond.'}
      </p>
    </>
  )
}
