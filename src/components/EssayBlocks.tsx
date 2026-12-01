import {
  Suspense,
  lazy,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { statusToneFor, type EssayBlock } from '../data/dossiers'
import { FishTankNasIcon } from './FishTankNasIcon'
import { RichText } from './RichText'

const emptySubscribe = () => () => {}

function ClientOnly({
  fallback,
  children,
}: {
  fallback: ReactNode
  children: ReactNode
}) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  )
  if (!isClient) return <>{fallback}</>
  return <Suspense fallback={fallback}>{children}</Suspense>
}

const NegotiationWireDemo = lazy(() =>
  import('./NegotiationWireDemo').then((m) => ({
    default: m.NegotiationWireDemo,
  })),
)
const ContextCascadeDemo = lazy(() =>
  import('./ContextCascadeDemo').then((m) => ({
    default: m.ContextCascadeDemo,
  })),
)
const DocProcessingDemo = lazy(() =>
  import('./DocProcessingDemo').then((m) => ({
    default: m.DocProcessingDemo,
  })),
)
const GuildSimulator = lazy(() => import('./GuildSimulator/GuildSimulator'))
const ChthonisArchitectureDemo = lazy(() =>
  import('./ChthonisArchitectureDemo').then((m) => ({
    default: m.ChthonisArchitectureDemo,
  })),
)

interface EssayBlocksProps {
  blocks: EssayBlock[]
  onNavigate: (path: string) => void
}

export function EssayBlocks({ blocks, onNavigate }: EssayBlocksProps) {
  const handleLink = (path: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    onNavigate(path)
  }

  return (
    <div className="essay-flow">
      {blocks.map((block, idx) => {
        if (block.type === 'p') {
          return (
            <p key={`p-${idx}`} className="essay-p">
              <RichText text={block.text} onNavigate={onNavigate} />
            </p>
          )
        }

        if (block.type === 'subhead') {
          return (
            <h3 key={`subhead-${idx}`} className="essay-subhead">
              {block.text}
            </h3>
          )
        }

        if (block.type === 'standout') {
          return (
            <p key={`standout-${idx}`} className="essay-standout">
              <RichText text={block.text} onNavigate={onNavigate} />
            </p>
          )
        }

        if (block.type === 'callout') {
          const tone = block.tone ?? 'header'
          return (
            <blockquote
              key={`callout-${idx}`}
              className={`law-callout law-callout--${tone}`}
            >
              {block.label ? (
                <div className={`law-discipline tone-${tone}`}>{block.label}</div>
              ) : null}
              {block.quote ? <p className="law-quote">“{block.quote}”</p> : null}
              {block.paragraphs ? (
                <div className="law-body">
                  {block.paragraphs.map((para, pIdx) => (
                    <p key={pIdx} className="law-p">
                      <RichText text={para} onNavigate={onNavigate} />
                    </p>
                  ))}
                </div>
              ) : null}
              {block.sub ? <p className="law-sub">{block.sub}</p> : null}
            </blockquote>
          )
        }

        if (block.type === 'negotiation-wire') {
          return (
            <ClientOnly
              key={`nw-${idx}`}
              fallback={
                <section
                  className="telemetry-box telemetry-box--wire"
                  role="region"
                  aria-label="Negotiation Wire Interactive Demo"
                >
                  Interactive Negotiation Wire diagnostic demo (loads in browser).
                </section>
              }
            >
              <NegotiationWireDemo />
            </ClientOnly>
          )
        }

        if (block.type === 'context-cascade') {
          return (
            <ClientOnly
              key={`cc-${idx}`}
              fallback={
                <section
                  className="telemetry-box telemetry-box--chrome"
                  role="region"
                  aria-label="Context Cascade Interactive Demo"
                >
                  Interactive .dirrc / .chatrc Context Cascade demo (loads in browser).
                </section>
              }
            >
              <ContextCascadeDemo />
            </ClientOnly>
          )
        }

        if (block.type === 'doc-processing') {
          return (
            <ClientOnly
              key={`dp-${idx}`}
              fallback={
                <section
                  className="telemetry-box telemetry-box--media"
                  role="region"
                  aria-label="Two-Stage TOC Retrieval Interactive Demo"
                >
                  Interactive Two-Stage TOC Retrieval demo (loads in browser).
                </section>
              }
            >
              <DocProcessingDemo />
            </ClientOnly>
          )
        }

        if (block.type === 'guild-simulator') {
          return (
            <ClientOnly
              key={`gs-${idx}`}
              fallback={
                <section
                  className="telemetry-box telemetry-box--guild"
                  role="region"
                  aria-label="Guild Run Simulator"
                >
                  Interactive Rust/WebAssembly Guild Run Simulator (loads in browser).
                </section>
              }
            >
              <GuildSimulator />
            </ClientOnly>
          )
        }

        if (block.type === 'chthonis-arch') {
          return (
            <ClientOnly
              key={`ch-arch-${idx}`}
              fallback={
                <section
                  className="telemetry-box telemetry-box--vault"
                  role="region"
                  aria-label="Chthonis Logical Architecture"
                >
                  Interactive Chthonis Logical Architecture topology (Blue, Tessi, BubbleForge, FishTank, Eggs).
                </section>
              }
            >
              <ChthonisArchitectureDemo />
            </ClientOnly>
          )
        }

        if (block.type === 'neon-unicorn-showcase') {
          return (
            <div key={`nu-${idx}`} className="nu-showcase">
              <div className="nu-swatch-strip" aria-label="Neon Unicorn semantic syntax swatches">
                {block.swatches.map((sw) => (
                  <div key={sw.hex} className="nu-swatch-pill">
                    <span
                      className="nu-swatch-dot"
                      style={{ background: sw.hex }}
                      aria-hidden="true"
                    />
                    <span className="nu-swatch-name">{sw.name}</span>
                    <span className="nu-swatch-hex">{sw.hex}</span>
                  </div>
                ))}
              </div>
              <figure className="nu-figure">
                <img
                  src={block.imageSrc}
                  alt={block.imageAlt}
                  className="nu-desktop-img"
                  loading="lazy"
                  decoding="async"
                />
                <figcaption className="nu-caption">{block.caption}</figcaption>
              </figure>
            </div>
          )
        }

        if (block.type === 'fleet-cards') {
          return (
            <div key={`fleet-${idx}`} className="fleet-grid">
              {block.items.map((item) => (
                <div
                  key={item.name}
                  className={`fleet-card${item.status === 'COMING SOON' ? ' is-soon' : ''}`}
                  style={{ ['--fleet-accent' as string]: item.accent }}
                >
                  <div className="fleet-sprite-box">
                    {item.sprite ? (
                      <img
                        src={item.sprite}
                        alt={`${item.name} — ${item.alias}`}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <FishTankNasIcon className="fleet-nas-svg" />
                    )}
                  </div>
                  <div className="fleet-card-body">
                    <div className="fleet-card-top">
                      <div>
                        <h3 className="fleet-card-name">
                          {item.name}{' '}
                          <span className="fleet-card-alias">— {item.alias}</span>
                        </h3>
                        <div className="fleet-card-role">{item.roleTag}</div>
                      </div>
                      <span
                        className={`ch-status-badge ${
                          item.status === 'COMING SOON' ? 'is-soon' : 'is-online'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="fleet-card-specs">{item.specs}</div>
                    <p className="fleet-card-desc">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          )
        }

        if (block.type === 'rack-showcase') {
          return (
            <div key={`rack-${idx}`} className="rack-showcase">
              <div className="rack-art-wrap">
                <img
                  src={block.imageSrc}
                  alt={block.imageAlt}
                  className="rack-art-img"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="rack-info">
                <div className="rack-info-eyebrow">// SUPPORTING INFRASTRUCTURE</div>
                <h3 className="rack-info-title">{block.title}</h3>
                <p className="rack-info-summary">
                  <RichText text={block.summary} onNavigate={onNavigate} />
                </p>
                <div className="rack-cables">
                  {block.cables.map((cable) => (
                    <span key={cable.label} className="rack-cable-chip">
                      <span
                        className="rack-cable-dot"
                        style={{ background: cable.color }}
                        aria-hidden="true"
                      />
                      {cable.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )
        }

        if (block.type === 'demo-slot') {
          const tone = block.tone ?? 'guild'
          return (
            <div key={`slot-${idx}`} className={`demo-slot demo-slot--${tone}`}>
              <div className="demo-slot-head">
                <span className={`demo-slot-eyebrow tone-${tone}`}>
                  {block.eyebrow}
                </span>
                <span className={`demo-slot-status tone-${tone}`}>
                  {block.status}
                </span>
              </div>
              <div className="demo-slot-title">{block.title}</div>
              <p className="demo-slot-body">
                <RichText text={block.body} onNavigate={onNavigate} />
              </p>
            </div>
          )
        }

        if (block.type === 'grid') {
          return (
            <div key={`grid-${idx}`} className="two-col-grid essay-grid">
              {block.items.map((item) => (
                <div key={item.num} className="quality-card">
                  <div className="quality-head">
                    <span className="quality-letter">{item.num}</span>
                    <h3 className="quality-name">{item.title}</h3>
                  </div>
                  <p className="quality-desc">{item.body}</p>
                </div>
              ))}
            </div>
          )
        }

        if (block.type === 'example') {
          return (
            <div key={`example-${idx}`} className="example-panel">
              {block.paragraphs.map((para, pIdx) => (
                <p key={`ex-${pIdx}`} className="essay-p">
                  <RichText text={para} onNavigate={onNavigate} />
                </p>
              ))}
            </div>
          )
        }

        if (block.type === 'links') {
          return (
            <div key={`links-${idx}`} className="card-stack essay-links">
              {block.items.map((item) => (
                <a
                  key={item.route}
                  href={item.route}
                  onClick={handleLink(item.route)}
                  className="dossier-card dossier-card--interactive"
                >
                  <div className="card-title-row">
                    <h3 className="card-title">{item.system}</h3>
                  </div>
                  <p className="card-desc card-desc--tight">{item.body}</p>
                  <div className="card-footer card-footer--end">
                    <span className="cta-link">open dossier →</span>
                  </div>
                </a>
              ))}
            </div>
          )
        }

        if (block.type === 'diagram') {
          return (
            <div key={`diagram-${idx}`} className="walled-viewport">
              <div className="walled-bar">
                <span>{block.title}</span>
                <span>{block.filename}</span>
              </div>
              <pre className="walled-pre">{block.ascii}</pre>
            </div>
          )
        }

        if (block.type === 'bullets') {
          return (
            <ul key={`bullets-${idx}`} className="obs-list">
              {block.items.map((item) => (
                <li key={item.lead}>
                  <span className="obs-bullet">›</span>
                  <span>
                    <strong>
                      <RichText text={item.lead} onNavigate={onNavigate} />
                    </strong>{' '}
                    <RichText text={item.body} onNavigate={onNavigate} />
                  </span>
                </li>
              ))}
            </ul>
          )
        }

        if (block.type === 'steps') {
          return (
            <ol key={`steps-${idx}`} className="step-list essay-links">
              {block.items.map((item, sIdx) => (
                <li key={item.lead} className="step-item">
                  <span className="step-num">0{sIdx + 1}</span>
                  <span>
                    <strong>
                      <RichText text={item.lead} onNavigate={onNavigate} />
                    </strong>{' '}
                    <RichText text={item.body} onNavigate={onNavigate} />
                  </span>
                </li>
              ))}
            </ol>
          )
        }

        if (block.type === 'stages') {
          return (
            <div key={`stages-${idx}`} className="card-stack essay-links">
              {block.items.map((stage) => (
                <div key={stage.num} className="stage-card">
                  <div className="stage-head">
                    <span className="quality-letter">{stage.num}</span>
                    <h3 className="quality-name">{stage.title}</h3>
                  </div>
                  <div className="stage-body">
                    {stage.paragraphs.map((para, pIdx) => (
                      <p key={`s-${stage.num}-${pIdx}`} className="essay-p">
                        <RichText text={para} onNavigate={onNavigate} />
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        }

        if (block.type === 'capabilities') {
          const tone = block.tone ?? 'header'
          return (
            <div key={`caps-${idx}`} className="essay-links">
              <div className="dossier-h2-row" style={{ marginBottom: '0.6rem' }}>
                <span className="telemetry-heading" style={{ marginBottom: 0 }}>
                  capability_status
                </span>
                <div className="status-legend">
                  <span className="tone-media">● WORKING</span>
                  <span className="tone-note">● EXPERIMENTAL</span>
                  <span className="tone-meta">● PLANNED</span>
                </div>
              </div>
              <div className={`telemetry-box telemetry-box--${tone} telemetry-box--flush`}>
                {block.items.map((cap) => (
                  <div key={cap.name} className="cap-status-row">
                    <div className="cap-status-main">
                      <span className="cap-status-name">{cap.name}</span>
                      <span className={`cap-status-badge tone-${statusToneFor(cap.status)}`}>
                        [ {cap.status} ]
                      </span>
                    </div>
                    {cap.note ? <div className="cap-status-note">{cap.note}</div> : null}
                  </div>
                ))}
              </div>
            </div>
          )
        }

        return null
      })}
    </div>
  )
}
