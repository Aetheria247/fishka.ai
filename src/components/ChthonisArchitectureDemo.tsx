import { useCallback, useEffect, useRef, useState } from 'react'
import { FishTankNasIcon } from './FishTankNasIcon'

type NodeId = 'blue' | 'tessi' | 'bubble' | 'fishtank' | 'eggs'

interface FleetNode {
  id: NodeId
  posClass: string
  hub?: boolean
  comingSoon?: boolean
  accent: string
  sprite?: string
  name: string
  alias: string
  specs: string
  role: string
  readoutName: string
  access: string
  trust: string
}

interface TopologyLink {
  id: string
  from: NodeId
  to: NodeId
  color: string
  dashed: boolean
  pulse: boolean
}

interface ComputedLink extends TopologyLink {
  d: string
  dur: string
}

const NODES: FleetNode[] = [
  {
    id: 'blue',
    posClass: 'ch-pos-blue',
    hub: true,
    accent: '#B378FF',
    sprite: '/images/chthonis/blue.webp',
    name: 'Blue',
    alias: '— The Brain',
    specs: 'Ryzen 7 8745HS · 32GB · Arch Linux',
    role: 'Orchestration, agent runtime, systemd collectors & TowerDefense',
    readoutName: 'Blue — The Brain (Core Hub)',
    access: 'Arch Linux · Headless SSH + Tailscale · systemd timers',
    trust: 'Runs read-only collectors & TowerDefense; The Warder runs advisory-only',
  },
  {
    id: 'tessi',
    posClass: 'ch-pos-tessi',
    accent: '#FF81C8',
    sprite: '/images/chthonis/tessi.webp',
    name: 'Tessi',
    alias: '— The Powerhouse',
    specs: 'RTX 3090 24GB · 128GB · Arch Linux',
    role: 'GPU inference, heavy local dev & experiments',
    readoutName: 'Tessi — The Powerhouse (GPU Rig)',
    access: 'Arch Linux · LAN + Tailscale · Unified Drydock',
    trust: 'Local inference & dev; Restic snapshots to FishTank + Buggout',
  },
  {
    id: 'bubble',
    posClass: 'ch-pos-bubble',
    accent: '#A8D8FF',
    sprite: '/images/chthonis/bubble.webp',
    name: 'BubbleForge',
    alias: '— The Wanderer',
    specs: 'Framework 12 · 32GB · Arch Linux',
    role: 'Portable daily driver & remote command',
    readoutName: 'BubbleForge — The Wanderer (Portable)',
    access: 'Arch Linux · Tailscale overlay · Unified Drydock',
    trust: 'Operator terminal for human merge gates & escalation approvals',
  },
  {
    id: 'fishtank',
    posClass: 'ch-pos-fish',
    accent: '#42D9C8',
    name: 'FishTank',
    alias: '— Shared Storage',
    specs: 'Synology DS223j · 2-Bay NAS · NFS',
    role: 'Shared Drydock repos & scheduled Restic backups',
    readoutName: 'FishTank — Shared Storage (NAS)',
    access: 'Synology DS223j · NFS mounts · Private LAN',
    trust: 'Shared Drydock repos & Restic targets; live SQLite stays host-local',
  },
  {
    id: 'eggs',
    posClass: 'ch-pos-eggs',
    comingSoon: true,
    accent: '#FF81C8',
    sprite: '/images/chthonis/eggs.webp',
    name: 'Eggs',
    alias: '— Dedicated AI Compute',
    specs: 'Lenovo ThinkStation PGX · GB10 · 128GB',
    role: 'Dedicated local inference & larger model workloads',
    readoutName: 'Eggs — Dedicated AI Compute (Planned)',
    access: 'Lenovo ThinkStation PGX · GB10 · 128GB unified memory',
    trust: 'Queued for 12U rack consolidation; isolated local model workloads',
  },
]

const LINKS: TopologyLink[] = [
  { id: 'blue-tessi', from: 'blue', to: 'tessi', color: '#FF81C8', dashed: false, pulse: true },
  { id: 'blue-bubble', from: 'blue', to: 'bubble', color: '#F9AB79', dashed: false, pulse: true },
  { id: 'blue-fishtank', from: 'blue', to: 'fishtank', color: '#42D9C8', dashed: false, pulse: true },
  { id: 'blue-eggs', from: 'blue', to: 'eggs', color: '#FF81C8', dashed: true, pulse: false },
  { id: 'tessi-fish', from: 'tessi', to: 'fishtank', color: '#42D9C8', dashed: false, pulse: true },
  { id: 'tessi-bubble', from: 'tessi', to: 'bubble', color: '#B378FF', dashed: false, pulse: false },
]

function buildCurvePath(
  a: { x: number; y: number },
  b: { x: number; y: number },
): string {
  const dx = b.x - a.x
  const dy = b.y - a.y
  if (Math.abs(dy) > Math.abs(dx) * 0.45) {
    const cY = a.y + dy * 0.5
    return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${a.x.toFixed(1)} ${cY.toFixed(1)}, ${b.x.toFixed(1)} ${cY.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
  }
  const cX = a.x + dx * 0.5
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${cX.toFixed(1)} ${a.y.toFixed(1)}, ${cX.toFixed(1)} ${b.y.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`
}

export function ChthonisArchitectureDemo() {
  const [selected, setSelected] = useState<NodeId | null>(null)
  const [svgSize, setSvgSize] = useState({ w: 0, h: 0 })
  const [computedLinks, setComputedLinks] = useState<ComputedLink[]>([])

  const stageRef = useRef<HTMLDivElement | null>(null)
  const nodeRefs = useRef<Partial<Record<NodeId, HTMLButtonElement | null>>>({})

  const recomputeLinks = useCallback(() => {
    const stage = stageRef.current
    if (!stage) return
    const sr = stage.getBoundingClientRect()
    if (sr.width === 0 || sr.height === 0) return

    const next: ComputedLink[] = []
    LINKS.forEach((link, idx) => {
      const elA = nodeRefs.current[link.from]
      const elB = nodeRefs.current[link.to]
      if (!elA || !elB) return
      const rA = elA.getBoundingClientRect()
      const rB = elB.getBoundingClientRect()
      const pA = {
        x: rA.left - sr.left + rA.width / 2,
        y: rA.top - sr.top + rA.height / 2,
      }
      const pB = {
        x: rB.left - sr.left + rB.width / 2,
        y: rB.top - sr.top + rB.height / 2,
      }
      next.push({
        ...link,
        d: buildCurvePath(pA, pB),
        dur: `${(3.2 + (idx % 3) * 0.75).toFixed(2)}s`,
      })
    })
    setSvgSize({ w: sr.width, h: sr.height })
    setComputedLinks(next)
  }, [])

  useEffect(() => {
    const raf = window.requestAnimationFrame(recomputeLinks)
    const stage = stageRef.current
    let ro: ResizeObserver | null = null
    if (stage && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(recomputeLinks)
      ro.observe(stage)
    }
    window.addEventListener('resize', recomputeLinks)
    return () => {
      window.cancelAnimationFrame(raf)
      ro?.disconnect()
      window.removeEventListener('resize', recomputeLinks)
    }
  }, [recomputeLinks])

  const connectedSet = new Set<NodeId>()
  if (selected) {
    connectedSet.add(selected)
    for (const l of LINKS) {
      if (l.from === selected || l.to === selected) {
        connectedSet.add(l.from)
        connectedSet.add(l.to)
      }
    }
  }

  const activeNode = selected ? NODES.find((n) => n.id === selected) ?? null : null

  return (
    <div
      className="ch-arch-shell"
      role="region"
      aria-label="Chthonis Logical Architecture Diagram"
    >
      <div className="ch-arch-inner">
        {/* 1. Crest Header */}
        <div className="ch-arch-header">
          <div className="ch-mascot-crest">
            <img
              src="/images/chthonis/mascot.webp"
              alt="Chthonis Arch mascot"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="ch-arch-eyebrow">04 // WHO · INFRASTRUCTURE</div>
          <div className="ch-arch-title">CHTHONIS // LOGICAL ARCHITECTURE</div>
          <p className="ch-arch-subtitle">
            Many machines. One environment. Logical topology — not a physical
            wiring diagram.
          </p>
        </div>

        {/* 2. Hub-and-Spoke Stage */}
        <div className="ch-topology-stage" ref={stageRef}>
          {svgSize.w > 0 && svgSize.h > 0 ? (
            <svg
              className="ch-topology-svg"
              viewBox={`0 0 ${svgSize.w} ${svgSize.h}`}
              aria-hidden="true"
            >
              {computedLinks.map((link) => {
                const isLinked =
                  selected !== null &&
                  (link.from === selected || link.to === selected)
                const isDimmed = selected !== null && !isLinked
                return (
                  <g
                    key={link.id}
                    className={`ch-link-group${isLinked ? ' is-highlighted' : ''}${
                      isDimmed ? ' is-dimmed' : ''
                    }`}
                    style={{ color: link.color }}
                  >
                    <path
                      d={link.d}
                      stroke={link.color}
                      className={`ch-link-path${link.dashed ? ' is-dashed' : ''}`}
                    />
                    {link.pulse ? (
                      <circle r="2.8" fill={link.color} className="ch-link-pulse">
                        <animateMotion
                          dur={link.dur}
                          repeatCount="indefinite"
                          path={link.d}
                        />
                      </circle>
                    ) : null}
                  </g>
                )
              })}
            </svg>
          ) : null}

          <div className="ch-topology-grid">
            {NODES.map((node) => {
              const isSelected = selected === node.id
              const isDimmed = selected !== null && !connectedSet.has(node.id)
              return (
                <button
                  key={node.id}
                  ref={(el) => {
                    nodeRefs.current[node.id] = el
                  }}
                  type="button"
                  aria-pressed={isSelected}
                  className={`ch-node-card ${node.posClass}${
                    node.hub ? ' is-hub' : ''
                  }${node.comingSoon ? ' is-soon' : ''}${
                    isSelected ? ' is-selected' : ''
                  }${isDimmed ? ' is-dimmed' : ''}`}
                  style={{ ['--node-accent' as string]: node.accent }}
                  onClick={() =>
                    setSelected((prev) => (prev === node.id ? null : node.id))
                  }
                >
                  <div className="ch-sprite-slot">
                    {node.sprite ? (
                      <img
                        src={node.sprite}
                        alt={`${node.name} ${node.alias}`}
                        loading="lazy"
                        decoding="async"
                        onLoad={recomputeLinks}
                      />
                    ) : (
                      <FishTankNasIcon className="ch-nas-svg" />
                    )}
                  </div>
                  <div className="ch-node-body">
                    <div className="ch-node-top">
                      <span className="ch-node-name">
                        {node.name}{' '}
                        <span className="ch-node-alias">{node.alias}</span>
                      </span>
                      <span
                        className={`ch-status-badge ${
                          node.comingSoon ? 'is-soon' : 'is-online'
                        }`}
                      >
                        {node.comingSoon ? 'COMING SOON' : 'ONLINE'}
                      </span>
                    </div>
                    <div className="ch-node-specs">{node.specs}</div>
                    <div className="ch-node-role">{node.role}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* 3. Interactive Readout Bar */}
        <div
          className="ch-readout-bar"
          aria-live="polite"
          style={{
            borderColor: activeNode ? activeNode.accent : undefined,
          }}
        >
          <div className="ch-readout-col">
            <span className="ch-readout-label">Selected Node</span>
            <span
              className="ch-readout-val"
              style={{ color: activeNode ? activeNode.accent : '#B378FF' }}
            >
              {activeNode
                ? activeNode.readoutName
                : 'Fleet Overview — Click any node'}
            </span>
          </div>
          <div className="ch-readout-col">
            <span className="ch-readout-label">OS &amp; Access Path</span>
            <span className="ch-readout-val">
              {activeNode
                ? activeNode.access
                : 'Arch Linux · Tailscale + SSH · Unified Drydock'}
            </span>
          </div>
          <div className="ch-readout-col">
            <span className="ch-readout-label">Trust Boundary</span>
            <span className="ch-readout-val">
              {activeNode
                ? activeNode.trust
                : 'Read-only collectors · Human merge & upgrade gate'}
            </span>
          </div>
          {activeNode ? (
            <button
              type="button"
              className="ch-readout-clear"
              onClick={() => setSelected(null)}
            >
              Reset View
            </button>
          ) : null}
        </div>

        {/* 4. Cable Color Contract Footer */}
        <div className="ch-arch-footer">
          <div className="ch-legend-group" aria-label="Cable Color Contract">
            <span className="ch-legend-title">Cable Contract</span>
            <span className="ch-legend-item">
              <span className="ch-legend-swatch" style={{ background: '#B378FF' }} />
              Orchestration
            </span>
            <span className="ch-legend-item">
              <span className="ch-legend-swatch" style={{ background: '#FF81C8' }} />
              AI Compute
            </span>
            <span className="ch-legend-item">
              <span className="ch-legend-swatch" style={{ background: '#42D9C8' }} />
              Storage
            </span>
            <span className="ch-legend-item">
              <span className="ch-legend-swatch" style={{ background: '#F9AB79' }} />
              Uplink
            </span>
            <span className="ch-legend-item">
              <span className="ch-legend-swatch" style={{ background: '#E6E4EB' }} />
              Management
            </span>
          </div>

          <div className="ch-rack-badge">
            <span className="ch-rack-tag">COMING SOON</span>
            <span>
              12U Rack Consolidation · DeskPi RackMate T2 · Beryl-7 · CyberPower
              UPS
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChthonisArchitectureDemo
