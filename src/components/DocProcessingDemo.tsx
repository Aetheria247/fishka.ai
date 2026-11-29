import { useCallback, useEffect, useRef, useState } from 'react'

interface DocSection {
  id: number
  title: string
  desc: string
  chars: number
  tokens: number
  summaryBullets: [string, string][]
}

interface ScopedTurn {
  id: string
  section: DocSection
  promptText: string
  streaming: boolean
}

const TOTAL_CHARS = 8051

const SECTIONS: DocSection[] = [
  {
    id: 1,
    title: '1. Introduction',
    desc: 'Opening section describing purpose and scope',
    chars: 640,
    tokens: 182,
    summaryBullets: [
      [
        'Scope',
        'Defines the baseline engineering standards for distributed production services and multi-region infrastructure.',
      ],
      [
        'Audience',
        'Targeted at platform architects, SREs, and backend teams maintaining high-availability workloads.',
      ],
    ],
  },
  {
    id: 2,
    title: '2. System Requirements',
    desc: 'Hardware and software prerequisites',
    chars: 812,
    tokens: 234,
    summaryBullets: [
      [
        'Compute & Memory',
        'Minimum 64 cores per cluster node with 256GB ECC RAM and NVMe storage in RAID 10.',
      ],
      [
        'Runtime Stack',
        'Hardened Linux kernel paired with Kubernetes orchestration and rootless Docker containers.',
      ],
    ],
  },
  {
    id: 3,
    title: '3. Core Architecture Topology',
    desc: 'Overview of system structure and communication',
    chars: 920,
    tokens: 268,
    summaryBullets: [
      [
        'Topology',
        'Active-active multi-zone mesh separating stateless ingress gateways from stateful persistence tiers.',
      ],
      [
        'Transport',
        'Mutual TLS (mTLS) enforced across all internal gRPC service-to-service channels.',
      ],
    ],
  },
  {
    id: 4,
    title: '4. Memory & Caching Management',
    desc: 'Strategies for data storage performance',
    chars: 785,
    tokens: 226,
    summaryBullets: [
      [
        'Caching Tier',
        'Write-through Redis clusters with deterministic TTL eviction and hot-key sharding.',
      ],
      [
        'Memory Guardrails',
        'Strict cgroup limits prevent OOM cascades; read replicas absorb analytical burst traffic.',
      ],
    ],
  },
  {
    id: 5,
    title: '5. Security Protocols & Compliance',
    desc: 'Measures to protect data and enforce policies',
    chars: 706,
    tokens: 274,
    summaryBullets: [
      [
        'Encryption',
        'AES-256 for all data at rest, TLS 1.3+ in transit. Keys auto-rotate every 90 days through a centralized, hardware-backed KMS.',
      ],
      [
        'Access',
        'Universal RBAC across admin and operational surfaces. Physical hardware-key MFA required to touch production, CI/CD, or internal repos.',
      ],
    ],
  },
  {
    id: 6,
    title: '6. Deployment Strategy',
    desc: 'Processes for releasing and updating software',
    chars: 840,
    tokens: 245,
    summaryBullets: [
      [
        'Rollout Model',
        'Progressive canary deployments (5% → 25% → 100%) gated by automated error-budget checks.',
      ],
      [
        'Rollback',
        'Immutable container digests allow sub-60-second deterministic rollback on health-check failure.',
      ],
    ],
  },
  {
    id: 7,
    title: '7. Logging, Monitoring & Maintenance',
    desc: 'Observability and upkeep practices',
    chars: 760,
    tokens: 218,
    summaryBullets: [
      [
        'Telemetry',
        'Structured JSON logs shipped to centralized collectors with distributed trace IDs on every hop.',
      ],
      [
        'Alerting',
        'SLO-based burn-rate alerts page on-call engineers; automated weekly patching windows handle OS upkeep.',
      ],
    ],
  },
  {
    id: 8,
    title: '8. Disaster Recovery & Availability',
    desc: 'Strategies for resilience and data protection',
    chars: 890,
    tokens: 258,
    summaryBullets: [
      [
        'Backups',
        'Nightly 02:00 UTC full snapshots paired with hourly incremental WAL archiving to off-region storage.',
      ],
      [
        'Targets',
        'RTO strictly under 4 hours and RPO under 1 hour, verified through quarterly failover drills.',
      ],
    ],
  },
  {
    id: 9,
    title: '9. Governance & Privacy',
    desc: 'Compliance and audit considerations',
    chars: 798,
    tokens: 230,
    summaryBullets: [
      [
        'Data Handling',
        'PII tokenization at ingest with automated retention schedules and verifiable deletion logs.',
      ],
      [
        'Auditing',
        'Append-only audit trails capture all privilege escalations and schema changes for SOC 2 review.',
      ],
    ],
  },
  {
    id: 10,
    title: '10. Appendices',
    desc: 'Supporting reference material',
    chars: 900,
    tokens: 254,
    summaryBullets: [
      [
        'Reference',
        'Contains the full architecture glossary, port allocation matrix, and standard runbook templates.',
      ],
      [
        'Diagrams',
        'Includes canonical network segmentation maps and incident escalation contact trees.',
      ],
    ],
  },
]

const STEPS = [
  { num: 1, label: 'Ingest & Fidelity Lock' },
  { num: 2, label: 'Inspect TOC' },
  { num: 3, label: 'Select Section' },
  { num: 4, label: 'Scoped Pull' },
]

export function DocProcessingDemo() {
  const [ingestResolved, setIngestResolved] = useState(true)
  const [tocExpanded, setTocExpanded] = useState(false)
  const [selectedSection, setSelectedSection] = useState<DocSection | null>(null)
  const [inspectedSection, setInspectedSection] = useState<DocSection | null>(null)
  const [inspectedSent, setInspectedSent] = useState(false)
  const [composerText, setComposerText] = useState('')
  const [turns, setTurns] = useState<ScopedTurn[]>([])
  const [currentStep, setCurrentStep] = useState(1)
  const [walkthroughPlaying, setWalkthroughPlaying] = useState(false)

  const feedRef = useRef<HTMLDivElement | null>(null)
  const timersRef = useRef<number[]>([])
  const turnSeqRef = useRef(0)

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id)
    }
    timersRef.current = []
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  const scrollFeedBottom = useCallback(() => {
    window.requestAnimationFrame(() => {
      const feed = feedRef.current
      if (feed) feed.scrollTop = feed.scrollHeight
    })
  }, [])

  const stopWalkthrough = useCallback(() => {
    clearTimers()
    setWalkthroughPlaying(false)
  }, [clearTimers])

  const toggleToc = useCallback(
    (forceOpen?: boolean) => {
      setTocExpanded((prev) => {
        const next = forceOpen !== undefined ? forceOpen : !prev
        if (next) {
          setCurrentStep((s) => (s < 2 ? 2 : s))
        }
        return next
      })
      scrollFeedBottom()
    },
    [scrollFeedBottom]
  )

  const selectSection = useCallback((secId: number) => {
    const sec = SECTIONS.find((s) => s.id === secId)
    if (!sec) return
    setSelectedSection(sec)
    setInspectedSection(sec)
    setInspectedSent(false)
    setComposerText((prev) => (prev.trim() ? prev : 'Please summarize this section'))
    setCurrentStep(3)
  }, [])

  const clearSelection = useCallback(() => {
    setSelectedSection(null)
    setComposerText('')
    setInspectedSection(null)
    setInspectedSent(false)
  }, [])

  const sendScopedPull = useCallback(
    (overrideSection?: DocSection, overridePrompt?: string) => {
      const sec = overrideSection ?? selectedSection
      if (!sec) return
      const promptText =
        (overridePrompt ?? composerText).trim() || 'Please summarize this section'

      setSelectedSection(null)
      setComposerText('')
      setInspectedSection(sec)
      setInspectedSent(true)
      setCurrentStep(4)

      const turnId = `pull-${sec.id}-${++turnSeqRef.current}`
      setTurns((prev) => [...prev, { id: turnId, section: sec, promptText, streaming: true }])
      scrollFeedBottom()

      const revealId = window.setTimeout(() => {
        setTurns((prev) =>
          prev.map((t) => (t.id === turnId ? { ...t, streaming: false } : t))
        )
        scrollFeedBottom()
      }, 520)
      timersRef.current.push(revealId)
    },
    [composerText, scrollFeedBottom, selectedSection]
  )

  const resetDemo = useCallback(
    (forWalkthrough = false) => {
      clearTimers()
      setWalkthroughPlaying(forWalkthrough)
      setTocExpanded(false)
      setSelectedSection(null)
      setInspectedSection(null)
      setInspectedSent(false)
      setComposerText('')
      setTurns([])
      setCurrentStep(1)
      setIngestResolved(!forWalkthrough)
    },
    [clearTimers]
  )

  const handleWalkthrough = () => {
    if (walkthroughPlaying) {
      stopWalkthrough()
      return
    }

    resetDemo(true)

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms)
      timersRef.current.push(id)
    }

    // Step 1: Ingest resolves cleanly with Fidelity Lock
    schedule(() => {
      setIngestResolved(true)
      scrollFeedBottom()
    }, 1100)

    // Step 2: Expand TOC drawer
    schedule(() => {
      toggleToc(true)
    }, 2100)

    // Step 3: Select Section 5
    schedule(() => {
      selectSection(5)
    }, 3600)

    // Step 4: Send Scoped Pull for Section 5
    const sec5 = SECTIONS.find((s) => s.id === 5)
    if (sec5) {
      schedule(() => {
        sendScopedPull(sec5, 'Please summarize this section')
      }, 5200)
    }

    // Finish walkthrough
    schedule(() => {
      setWalkthroughPlaying(false)
    }, 6200)
  }

  const pctWidth = inspectedSection
    ? Math.max(6, (inspectedSection.chars / TOTAL_CHARS) * 100)
    : 0
  const savedPct = inspectedSection
    ? Math.round(((TOTAL_CHARS - inspectedSection.chars) / TOTAL_CHARS) * 100)
    : null
  const savedChars = inspectedSection ? TOTAL_CHARS - inspectedSection.chars : null

  const shortChipLabel = selectedSection
    ? selectedSection.title.length > 26
      ? `${selectedSection.title.slice(0, 26)}...`
      : selectedSection.title
    : ''

  return (
    <div
      className="dp-widget"
      role="region"
      aria-label=".dotChat Document Processing Two-Stage TOC Retrieval demo"
    >
      {/* 1. Top Editorial Header Bar */}
      <div className="dp-header">
        <div className="dp-header-left">
          <span className="dp-eyebrow">02 // DOING · DOCUMENT PROCESSING</span>
          <div className="dp-title">Two-Stage TOC Retrieval</div>
        </div>

        <div className="dp-header-actions">
          <button
            type="button"
            className={`dp-btn-walk${walkthroughPlaying ? ' is-playing' : ''}`}
            onClick={handleWalkthrough}
          >
            <span>{walkthroughPlaying ? '❚❚' : '▶'}</span>
            <span>{walkthroughPlaying ? 'Playing...' : 'Play Walkthrough'}</span>
          </button>
          <button
            type="button"
            className="dp-btn-reset"
            onClick={() => resetDemo(false)}
          >
            Reset
          </button>
        </div>
      </div>

      {/* 4-Step Progress Bar */}
      <div className="dp-progress" role="status" aria-label="Walkthrough progress">
        {STEPS.map((step) => {
          const isCompleted = step.num < currentStep
          const isActive = step.num === currentStep
          return (
            <div
              key={step.num}
              className={`dp-step${isCompleted ? ' is-completed' : ''}${
                isActive ? ' is-active' : ''
              }`}
            >
              <span className="dp-step-num">{step.num}</span>
              <span className="dp-step-label">{step.label}</span>
            </div>
          )
        })}
      </div>

      {/* 2. Split Workspace (Left Chat / Right Inspector) */}
      <div className="dp-grid">
        {/* Left Column: .dotChat Surface */}
        <div className="dp-chat">
          <div className="dp-topbar">
            <div className="dp-path">
              <span>~/.dotChat</span>
              <span className="dp-sep">&gt;</span>
              <span>doc-lab</span>
              <span className="dp-sep">&gt;</span>
              <span className="dp-active-file">Test2.pdf</span>
            </div>
            <span className="dp-model-tag">OR-Gemini-4</span>
          </div>

          <div className="dp-feed" ref={feedRef}>
            {/* 1. User Upload Message */}
            <div className="dp-msg-user">
              <span className="dp-file-pill">📄 Test2.pdf</span>
              <div className="dp-msg-user-text">This is the test upload.</div>
            </div>

            {/* 2. Ingest Trace or Expandable Doc Card */}
            {!ingestResolved ? (
              <div className="dp-trace-streaming">
                <span>---&gt; structuring document &lt;---</span>
                <span className="dp-streaming-tag">STREAMING</span>
              </div>
            ) : (
              <>
                <div className={`dp-doc-card${tocExpanded ? ' is-expanded' : ''}`}>
                  <button
                    type="button"
                    className="dp-doc-head"
                    aria-expanded={tocExpanded}
                    onClick={() => {
                      stopWalkthrough()
                      toggleToc()
                    }}
                  >
                    <span className="dp-doc-label">
                      <span className="dp-doc-chevron">▶</span>
                      <span>---&gt; file · att_01M8JF6JQRKENQQITM &lt;---</span>
                    </span>
                    <span className="dp-fidelity-badge">FIDELITY LOCK: VERIFIED</span>
                  </button>

                  {tocExpanded ? (
                    <div className="dp-toc-drawer">
                      <div className="dp-toc-helper">
                        Table of Contents — Click any section to pull it into your next
                        message.
                      </div>
                      <div className="dp-toc-list">
                        {SECTIONS.map((sec) => {
                          const isSelected = selectedSection?.id === sec.id
                          return (
                            <button
                              key={sec.id}
                              type="button"
                              className={`dp-toc-item${isSelected ? ' is-selected' : ''}`}
                              onClick={() => {
                                stopWalkthrough()
                                selectSection(sec.id)
                              }}
                            >
                              <div className="dp-toc-main">
                                <span className="dp-toc-title">{sec.title}</span>
                                <span className="dp-toc-desc">{sec.desc}</span>
                              </div>
                              <span className="dp-toc-chars">{sec.chars} chars</span>
                            </button>
                          )
                        })}
                      </div>
                      <div className="dp-toc-foot">
                        <span>• processed document · 10 sections</span>
                        <span className="dp-muted">
                          Comprehensive Architecture &amp; Technical Guidelines
                        </span>
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* 3. Assistant Confirmation */}
                <div className="dp-msg-asst">
                  <div className="dp-thought">
                    <span className="dp-thought-dot" aria-hidden="true" />
                    <span>---&gt; Thought &lt;---</span>
                  </div>
                  <div className="dp-msg-asst-body">
                    Landed clean. Full text came through—8,051 characters, all ten sections
                    intact, plus indexed cleanly on my end.
                  </div>
                  <div className="dp-msg-asst-meta">
                    <span>OR-Gemini-4</span>
                    <span>·</span>
                    <span>sidecar indexed</span>
                  </div>
                </div>
              </>
            )}

            {/* 4. Scoped Pull Turns */}
            {turns.map((turn) => (
              <div key={turn.id} className="dp-turn-group">
                <div className="dp-msg-user">
                  <span className="dp-file-pill dp-file-pill--section">
                    § {turn.section.title}
                  </span>
                  <div className="dp-msg-user-text">{turn.promptText}</div>
                </div>

                <div className="dp-msg-asst">
                  <div className="dp-trace-row">
                    ---&gt; section · att_01M8JF6JQRKENQQITM ({turn.section.chars} chars)
                    &lt;---
                  </div>
                  <div className="dp-thought">
                    <span className="dp-thought-dot" aria-hidden="true" />
                    <span>---&gt; Thought &lt;---</span>
                  </div>
                  <div className="dp-msg-asst-body">
                    {turn.streaming ? (
                      <span className="dp-cursor" aria-label="Streaming response" />
                    ) : (
                      <>
                        <div>Two pieces:</div>
                        <ul>
                          {turn.section.summaryBullets.map(([lead, body]) => (
                            <li key={lead}>
                              <strong>{lead}:</strong> {body}
                            </li>
                          ))}
                        </ul>
                        <div className="dp-asst-note">
                          Section-pull landed clean—verbatim, {turn.section.chars} chars, no
                          truncation.
                        </div>
                      </>
                    )}
                  </div>
                  {!turn.streaming ? (
                    <div className="dp-msg-asst-meta">
                      <span>OR-Gemini-4</span>
                      <span>·</span>
                      <span className="tone-media">{turn.section.tokens} tok</span>
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Composer Bar */}
          <div className="dp-composer">
            {selectedSection ? (
              <div className="dp-chip-row">
                <span className="dp-chip">
                  <span>{shortChipLabel}</span>
                  <button
                    type="button"
                    className="dp-chip-rm"
                    aria-label="Remove attached section"
                    onClick={() => {
                      stopWalkthrough()
                      clearSelection()
                    }}
                  >
                    ×
                  </button>
                </span>
              </div>
            ) : null}

            <div className={`dp-input-row${selectedSection ? ' is-staged' : ''}`}>
              <input
                type="text"
                className="dp-input"
                aria-label="Message input"
                placeholder="Click any TOC section above to stage a scoped pull..."
                value={composerText}
                onChange={(e) => setComposerText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && selectedSection) {
                    e.preventDefault()
                    stopWalkthrough()
                    sendScopedPull()
                  }
                }}
              />
              <button
                type="button"
                className={`dp-btn-send${selectedSection ? ' is-ready' : ''}`}
                disabled={!selectedSection}
                onClick={() => {
                  stopWalkthrough()
                  sendScopedPull()
                }}
              >
                Send
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Payload & Fidelity Inspector */}
        <aside className="dp-inspector" aria-label="Payload and Fidelity Inspector">
          <div className="dp-insp-head">
            <span className="dp-insp-title">PAYLOAD &amp; FIDELITY INSPECTOR</span>
            <span className="dp-readonly-pill">READ-ONLY</span>
          </div>

          {/* Card 1: Fidelity Lock */}
          <div className="dp-insp-card dp-insp-card--seafoam">
            <div className="dp-insp-row">
              <span>Fidelity Lock Status</span>
              <span className="dp-fidelity-badge">● VERIFIED</span>
            </div>
            <div className="dp-fidelity-stats">
              <strong className="dp-bright">10/10 sections</strong>
              <span className="dp-sep">·</span>
              <span>8,051 chars</span>
              <span className="dp-sep">·</span>
              <span className="tone-media">0 dropped bytes</span>
            </div>
          </div>

          {/* Card 2: Wire Payload Comparison */}
          <div className="dp-insp-card">
            <div className="dp-insp-row">
              <span>Wire Payload Comparison</span>
              <span
                className={
                  !inspectedSection
                    ? 'tone-truth'
                    : inspectedSent
                      ? 'tone-media'
                      : 'tone-chrome'
                }
              >
                {!inspectedSection
                  ? 'TOC INDEX ONLY'
                  : inspectedSent
                    ? 'SCOPED PULL SENT'
                    : 'STAGED FOR PULL'}
              </span>
            </div>

            <div className="dp-bar-block">
              <div className="dp-bar-meta">
                <span className="dp-bar-name">Naive Full-Doc Dump</span>
                <span className="dp-bar-val">8,051 chars (~2,150 tok)</span>
              </div>
              <div className="dp-bar-track">
                <div className="dp-bar-naive" />
              </div>
            </div>

            <div className="dp-bar-block">
              <div className="dp-bar-meta">
                <span className="dp-bar-name">
                  {inspectedSection
                    ? `Section ${inspectedSection.id} Slice`
                    : 'Current Scoped Pull'}
                </span>
                <span className="dp-bar-val tone-media">
                  {inspectedSection
                    ? `${inspectedSection.chars.toLocaleString()} chars (~${inspectedSection.tokens} tok)`
                    : '0 chars (awaiting selection)'}
                </span>
              </div>
              <div className="dp-bar-track">
                <div
                  className="dp-bar-scoped"
                  style={{ width: `${pctWidth.toFixed(1)}%` }}
                />
              </div>
            </div>

            <div className="dp-savings">
              <div className="dp-savings-big">
                {savedPct !== null
                  ? `${savedPct}% context saved`
                  : '87%–91% context saved'}
              </div>
              <div className="dp-savings-sub">
                {savedChars !== null
                  ? `${savedChars.toLocaleString()} chars kept off the wire`
                  : 'Select any section to inspect exact wire slice'}
              </div>
            </div>
          </div>

          {/* Card 3: Active Sidecar Artifact */}
          <div className="dp-insp-card">
            <div className="dp-insp-row">
              <span>Active Sidecar Artifact</span>
              <span className="dp-muted">att_01M8JF6J</span>
            </div>

            <pre className="dp-sidecar-pre">
              <span className="dp-muted">~/.dotChat/sidecars/att_01M8JF6J/</span>
              {'\n'}
              {'├── '}
              <span className="tone-truth">Test2.pdf.md</span>
              {'      '}
              <span className="dp-muted">(8,051 chars · canonical)</span>
              {'\n'}
              {'├── '}
              <span className="tone-media">toc.json</span>
              {'          '}
              <span className="dp-muted">(10 indexed headings)</span>
              {'\n'}
              {'└── '}
              <span className="dp-muted">fidelity.sha256   (lock: verified)</span>
            </pre>

            <div className="dp-mounted">
              <span className="dp-mounted-lbl">Mounted for Interior Customer (Model)</span>
              <span className="dp-mounted-val">
                {inspectedSection
                  ? `Test2.pdf.md :: [${inspectedSection.title}] (${inspectedSection.chars} chars)`
                  : 'toc.json (lightweight index only)'}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
