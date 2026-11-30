import type { MouseEvent } from 'react'
import { statusToneFor } from '../data/dossiers'
import type { SectionId } from '../lib/router'
import { DottedLeader } from './DottedLeader'

interface HomePageProps {
  onNavigate: (path: string) => void
  onNavigateSection: (section: SectionId) => void
}

export function HomePage({ onNavigate, onNavigateSection }: HomePageProps) {
  const linkCardProps = (path: string, extraClass = '') => ({
    href: path,
    className: `dossier-card dossier-card--interactive ${extraClass}`.trim(),
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
      e.preventDefault()
      onNavigate(path)
    },
  })

  const arcProps = (section: SectionId) => ({
    href: `/#${section}`,
    className: 'arc-step',
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
      e.preventDefault()
      onNavigateSection(section)
    },
  })

  return (
    <main className="view-main">
      {/* 1. HERO / MASTHEAD */}
      <section className="hero">
        <div className="masthead-eyebrow">
          <span className="signal-dot" aria-hidden="true" />
          <span>EDITORIAL DOSSIER // FISHKA.AI</span>
        </div>

        <h1 className="hero-title">
          How you like to AI should be a configuration, not an ultimatum
        </h1>

        <p className="hero-lead">
          An exploration of individual agency, continuity, privacy, security, and
          trust—and the engineering required to make personal AI genuinely personal.
        </p>

        <div className="arc-panel">
          <div className="arc-head">
            <span>// THE ENGINEERING ARC</span>
            <span className="arc-sub">observation → investigation → system</span>
          </div>
          <div className="arc-grid">
            <a {...arcProps('thinking')}>
              <div className="arc-step-label">01 THINKING</div>
              <div className="arc-step-desc">philosophy</div>
            </a>
            <a {...arcProps('doing')}>
              <div className="arc-step-label">02 DOING</div>
              <div className="arc-step-desc">investigation</div>
            </a>
            <a {...arcProps('building')}>
              <div className="arc-step-label">03 BUILDING</div>
              <div className="arc-step-desc">systems</div>
            </a>
            <a {...arcProps('who')}>
              <div className="arc-step-label">04 WHO</div>
              <div className="arc-step-desc">the human &amp; lab</div>
            </a>
          </div>
        </div>
      </section>

      {/* 2. 01 // THINKING */}
      <section id="section-thinking" className="editorial-section">
        <div className="section-header">
          <h2 className="section-eyebrow">01 // THINKING</h2>
          <span className="section-caption">the philosophy</span>
        </div>

        <div className="prose-stack">
          <p>
            Most contemporary AI software is designed around organizational
            priorities—centralized telemetry, uniform compliance scripts,
            predictable SaaS retention, and risk-managed defaults. Even when
            packaged for consumers, the underlying architecture assumes the
            platform is the primary stakeholder and the individual is a guest.
          </p>
          <p>
            The tension sharpens the moment you try to make an AI genuinely useful
            to one specific person. Real usefulness requires memory, context,
            persistence, and permission to act. Yet every step toward deeper
            personal utility introduces harder, interlocking problems around{' '}
            <strong>privacy, safety, security, autonomy, and control</strong>. You
            cannot bolt those qualities onto a black box afterward; they have to
            be treated as first-class engineering constraints from the start.
          </p>
        </div>

        <div className="card-stack">
          <a
            {...linkCardProps(
              '/thinking/care-benchmark',
              'dossier-card--accent-left',
            )}
          >
            <div className="card-top">
              <div className="card-tags">
                <span className="badge badge--header">EVALUATION FRAMEWORK</span>
                <span className="route-slug">/thinking/care-benchmark</span>
              </div>
              <span className="tone-media" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)' }}>
                [ FEATURED DOSSIER ]
              </span>
            </div>

            <div className="card-title-row">
              <h3 className="card-title">The CARE Benchmark</h3>
            </div>

            <p className="card-desc">
              An AI can be technically correct, perfectly polite, and still
              provide terrible service. Drawing on twenty years in customer
              service, the CARE Benchmark explores how to evaluate whether an AI
              genuinely listens, exercises sound judgment, respects individual
              agency, and helps the person it serves—not merely whether it
              produces an acceptable response.
            </p>

            <div className="telemetry-box telemetry-box--header">
              <DottedLeader
                label="origin"
                value="20 yrs human-service pattern analysis"
                tone="neutral"
              />
              <DottedLeader
                label="role_in_fishka"
                value="[ ENGINEERING COMPASS ]"
                tone="media"
              />
            </div>

            <div className="card-footer">
              <span className="card-stack-meta">
                Origin · What CARE evaluates · A small example · Engineering bridge
              </span>
              <span className="cta-link">read dossier →</span>
            </div>
          </a>

          <a {...linkCardProps('/thinking/interior-exterior-customers')}>
            <div className="card-top">
              <div className="card-tags">
                <span className="badge badge--header">DESIGN PHILOSOPHY</span>
                <span className="route-slug">/thinking/interior-exterior-customers</span>
              </div>
              <span className="tone-media" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)' }}>
                [ GOVERNING PRINCIPLE ]
              </span>
            </div>

            <div className="card-title-row">
              <h3 className="card-title">Interior and Exterior Customers</h3>
            </div>

            <p className="card-desc card-desc--tight">
              A good experience depends on more than what the user sees. The AI
              model also relies on the context, tools, and environment we build
              around it. Interior and Exterior Customers is a design philosophy
              that considers both sides of that relationship, seeking solutions
              that help models perform effectively while making the human
              experience more coherent, capable, and trustworthy.
            </p>

            <div className="card-footer card-footer--end">
              <span className="cta-link">read dossier →</span>
            </div>
          </a>

          <a {...linkCardProps('/thinking/color-contract')}>
            <div className="card-top">
              <div className="card-tags">
                <span className="badge badge--header">VISUAL GRAMMAR</span>
                <span className="route-slug">/thinking/color-contract</span>
              </div>
              <span className="tone-media" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)' }}>
                [ RATIFIED SPEC ]
              </span>
            </div>

            <div className="card-title-row">
              <h3 className="card-title">The Color Contract</h3>
            </div>

            <p className="card-desc card-desc--tight">
              Color is more than decoration. By developing consistent visual
              associations, an interface can communicate state, hierarchy, and
              meaning before a person reads a single label. The Color Contract
              explores how a shared visual language makes complex workspaces more
              cohesive, intuitive, and informative—without sacrificing clarity or
              accessibility.
            </p>

            <div className="card-footer card-footer--end">
              <span className="cta-link">inspect contract →</span>
            </div>
          </a>
        </div>
      </section>

      {/* 3. 02 // DOING */}
      <section id="section-doing" className="editorial-section">
        <div className="section-header">
          <h2 className="section-eyebrow">02 // DOING</h2>
          <span className="section-caption">the engineering laboratory</span>
        </div>

        <div className="prose-stack">
          <p>
            There is a difference between shipping software and running technical
            investigations. Before committing to an architecture, I run focused
            lab inquiries—testing hypotheses, inspecting wire behavior, and
            documenting open questions where the ecosystem still disagrees with
            its own documentation.
          </p>
        </div>

        <div className="card-stack">
          <a {...linkCardProps('/doing/turing')}>
            <div className="card-top">
              <div className="card-tags">
                <span className="badge badge--header">INTEROPERABILITY</span>
                <span className="route-slug">/doing/turing</span>
              </div>
              <span className="tone-media" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)' }}>
                [ ACTIVE LAB ]
              </span>
            </div>
            <div className="card-title-row">
              <h3 className="card-title">Turing</h3>
            </div>
            <p className="card-desc card-desc--tight">
              When new models release, third-party applications frequently
              break—producing garbled output, misplaced thinking blocks, or
              opaque errors that require manual patches. Turing investigates an
              alternative: modeling the translation across client, provider,
              host, and model as an adjacent dialect that can be calibrated
              deliberately, stored cleanly, and executed deterministically.
            </p>
            <div className="card-footer card-footer--end">
              <span className="cta-link">open lab note →</span>
            </div>
          </a>

          <a {...linkCardProps('/doing/document-processing', 'dossier-card--media')}>
            <div className="card-top">
              <div className="card-tags">
                <span className="badge badge--media">STRUCTURED DATA</span>
                <span className="route-slug">/doing/document-processing</span>
              </div>
              <span className="tone-media" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)' }}>
                [ ACTIVE LAB ]
              </span>
            </div>
            <div className="card-title-row">
              <h3 className="card-title">Document Processing</h3>
            </div>
            <p className="card-desc card-desc--tight">
              Attaching a document to an AI conversation often means introducing
              a large amount of temporary context, even when only a small
              portion is relevant. Building on Neraphis&apos;s structured
              Markdown architecture, Document Processing explores a more
              efficient approach: organizing source material into navigable
              sidecars, checking for content drift, and retrieving individual
              sections on demand. The result is reusable document context
              without requiring embeddings or repeatedly loading entire files
              into the conversation.
            </p>
            <div className="card-footer card-footer--end">
              <span className="cta-link">open lab note →</span>
            </div>
          </a>

          <a {...linkCardProps('/doing/wirewench', 'dossier-card--wire')}>
            <div className="card-top">
              <div className="card-tags">
                <span className="badge badge--wire">WIRE &amp; ROUTING AUDIT</span>
                <span className="route-slug">/doing/wirewench</span>
              </div>
              <span className="tone-wire" style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)' }}>
                [ ONGOING ]
              </span>
            </div>
            <div className="card-title-row">
              <h3 className="card-title">WireWench</h3>
            </div>
            <p className="card-desc card-desc--tight">
              An AI response reveals what came back, but rarely everything that
              happened along the way. Inspired by Wireshark, WireWench
              investigates the infrastructure behind AI API connections: model
              identity, inference configuration, provider routing, behavioral
              changes, and data handling. Its objective is to make those
              connections continuously inspectable, giving individuals the
              evidence they need to understand—and make informed decisions
              about—the services they&apos;re purchasing.
            </p>
            <div className="card-footer card-footer--end">
              <span className="cta-link">open lab note →</span>
            </div>
          </a>
        </div>
      </section>

      {/* 4. 03 // BUILDING */}
      <section id="section-building" className="editorial-section">
        <div className="section-header">
          <h2 className="section-eyebrow">03 // BUILDING</h2>
          <span className="section-caption">the systems</span>
        </div>

        <div className="prose-stack">
          <p>
            To serve an individual well, personal AI needs three foundational
            capabilities: it needs to <strong>remember</strong>,{' '}
            <strong>interact</strong>, and <strong>act</strong>. Each system below
            investigates one of those pillars, with clear boundaries between what
            is working today, what is experimental, and what remains planned.
          </p>
        </div>

        <div className="card-stack card-stack--lg">
          <a {...linkCardProps('/building/neraphis', 'dossier-card--truth')}>
            <div className="card-top">
              <div className="card-title-group">
                <h3 className="card-title">Neraphis</h3>
                <span className="card-pillar tone-truth">— Continuity</span>
              </div>
              <span className="route-slug">/building/neraphis</span>
            </div>

            <p className="card-desc">
              Memory is not simply a record of what has been said. It is the
              context that allows previous experiences, established knowledge,
              and ongoing work to inform what happens next. Neraphis explores
              persistent, individual AI memory through structured knowledge,
              evidence-based claim graduation, contextual retrieval, and
              scheduled consolidation—building toward continuity that can
              survive changes in models, conversations, and platforms without
              surrendering control of that history.
            </p>

            <div className="telemetry-box telemetry-box--truth">
              <DottedLeader
                label="standalone_memory_&_retrieval"
                value="[ WORKING ]"
                tone={statusToneFor('WORKING')}
              />
              <DottedLeader
                label="memorynodes_&_claim_graduation"
                value="[ EXPERIMENTAL ]"
                tone={statusToneFor('EXPERIMENTAL')}
              />
              <DottedLeader
                label="tool_mediated_access_&_dotchat"
                value="[ PLANNED ]"
                tone={statusToneFor('PLANNED')}
              />
            </div>

            <div className="card-footer">
              <span className="card-stack-meta">
                Python · SQLite · Qdrant · Markdown MemoryNodes
              </span>
              <span className="cta-link">inspect architecture →</span>
            </div>
          </a>

          <a {...linkCardProps('/building/dotchat', 'dossier-card--chrome')}>
            <div className="card-top">
              <div className="card-title-group">
                <h3 className="card-title">.dotChat</h3>
                <span className="card-pillar tone-chrome">— Interaction</span>
              </div>
              <span className="route-slug">/building/dotchat</span>
            </div>

            <p className="card-desc">
              Most AI chat apps let you swap models while locking the rest of
              the workspace to one global setup. Inspired by Linux dotfiles,
              .dotChat treats the workspace itself as a cascading configuration
              system—letting you run distinct assistants with independent
              environments, bind multi-key credentials from a local encrypted
              Vault, inspect exact runtime state, and sync privately across
              desktop and mobile without surrendering ownership of your data.
            </p>

            <div className="telemetry-box telemetry-box--chrome">
              <DottedLeader
                label="dotfile_cascade_&_opfs_pwa"
                value="[ WORKING ]"
                tone={statusToneFor('WORKING')}
              />
              <DottedLeader
                label="ghost_sync_&_hermes_bridge"
                value="[ EXPERIMENTAL ]"
                tone={statusToneFor('EXPERIMENTAL')}
              />
              <DottedLeader
                label="neraphis_memory_integration"
                value="[ PLANNED ]"
                tone={statusToneFor('PLANNED')}
              />
            </div>

            <div className="card-footer">
              <span className="card-stack-meta">
                TypeScript · Next.js · OPFS / PWA · Local Vault · Ghost-Sync
              </span>
              <span className="cta-link">inspect architecture →</span>
            </div>
          </a>

          <a {...linkCardProps('/building/guild', 'dossier-card--guild')}>
            <div className="card-top">
              <div className="card-title-group">
                <h3 className="card-title">The Guild</h3>
                <span className="card-pillar tone-guild">— Agency</span>
              </div>
              <span className="route-slug">/building/guild</span>
            </div>

            <p className="card-desc">
              Most multi-agent setups break down for the same reason: a model
              that grades its own homework optimizes for looking finished rather
              than being right. The Guild replaces self-certification with an
              incentive-balanced workflow—plain-Markdown bounties, isolated
              execution, independent verification, append-only audit ledgers,
              and explicit human merge authority—where agent track records
              emerge strictly from accepted work.
            </p>

            <div className="telemetry-box telemetry-box--guild">
              <DottedLeader
                label="bounty_lifecycle_&_god_dispatch"
                value="[ WORKING ]"
                tone={statusToneFor('WORKING')}
              />
              <DottedLeader
                label="rust_wasm_guild_simulator"
                value="[ WORKING ]"
                tone={statusToneFor('WORKING')}
              />
              <DottedLeader
                label="progression_&_class_lines"
                value="[ PLANNED ]"
                tone={statusToneFor('PLANNED')}
              />
            </div>

            <div className="card-footer">
              <span className="card-stack-meta">
                Governance · Verification · Rust / Wasm · Chthonis Ops
              </span>
              <span className="cta-link">inspect architecture →</span>
            </div>
          </a>
        </div>
      </section>

      {/* 5. 04 // WHO */}
      <section
        id="section-who"
        className="editorial-section editorial-section--last"
      >
        <div className="section-header">
          <h2 className="section-eyebrow">04 // WHO</h2>
          <span className="section-caption">the human, the iron, the dog</span>
        </div>

        <div className="prose-stack">
          <p>
            Every technical system has a human history and a physical room behind
            it. Here is who is responsible for all of this.
          </p>
        </div>

        <div className="card-stack card-stack--lg">
          {/* Me */}
          <div className="who-card who-card--me">
            <div className="who-me-media">
              <img
                src="/images/scottie.webp"
                alt="Portrait of Scottie"
                className="who-me-photo"
                loading="lazy"
                decoding="async"
              />
            </div>
            <div className="who-me-content">
              <div className="who-eyebrow tone-header">// THE HUMAN</div>
              <h3 className="who-title">Me</h3>
              <p className="who-me-p">
                I didn&rsquo;t come to systems engineering through a standard
                CS pipeline. I spent twenty years in customer service—working
                the fault line between what organizations believe their tools
                do and what real people actually deal with when those tools
                fail.
              </p>
              <p className="who-me-p">
                That fault line is an unforgiving engineering lens. I build
                across the full stack—from interface grammar down to local
                inference and wire audits—because the failures that break human
                trust almost never stay politely inside one layer. When I
                design a workspace, a memory pipeline, or an agent workflow,
                I&rsquo;m not asking what demos well. I&rsquo;m asking where a
                real person gets trapped in a loop, loses visibility, or has
                the lever hidden from them.
              </p>
              <p className="who-me-p who-me-closer">
                Fishka is where I build the answers in public—real code, real
                hardware, and receipts.
              </p>
            </div>
          </div>

          {/* Chthonis — Vault / Security Ops Register (Dream Blue) */}
          <a
            {...linkCardProps('/who/chthonis', 'who-card who-card--vault who-card--chthonis')}
          >
            <div className="who-chthonis-grid">
              <div className="who-chthonis-visual">
                <img
                  src="/images/chthonis/mascot.webp"
                  alt="Chthonis Arch mascot"
                  className="who-chthonis-mascot"
                  loading="lazy"
                  decoding="async"
                />
                <div className="who-chthonis-sprites" aria-hidden="true">
                  <img src="/images/chthonis/blue.webp" alt="" loading="lazy" decoding="async" />
                  <img src="/images/chthonis/tessi.webp" alt="" loading="lazy" decoding="async" />
                  <img src="/images/chthonis/bubble.webp" alt="" loading="lazy" decoding="async" />
                  <img src="/images/chthonis/eggs.webp" alt="" loading="lazy" decoding="async" />
                </div>
              </div>

              <div className="who-chthonis-body">
                <div className="card-top">
                  <span className="who-eyebrow tone-vault" style={{ marginBottom: 0 }}>
                    // HOME INFRASTRUCTURE &amp; OPS
                  </span>
                  <span className="route-slug">/who/chthonis</span>
                </div>
                <h3 className="who-title">Chthonis</h3>
                <p className="card-desc">
                  None of these local-first experiments live in the abstract. They
                  run on <strong>Chthonis</strong>—the Arch Linux fleet, Neon
                  Unicorn visual grammar, shared Drydock storage, deterministic
                  telemetry collectors, and advisory security ops I have assembled
                  and maintained myself. Running your own iron keeps your
                  abstractions honest.
                </p>

                <div className="card-footer">
                  <span className="card-stack-meta">
                    Arch Linux · Blue · Tessi · BubbleForge · FishTank · Eggs
                  </span>
                  <span className="cta-link">explore infrastructure →</span>
                </div>
              </div>
            </div>
          </a>

          {/* CLYDE */}
          <div className="who-card who-card--cryptic">
            <div className="card-top">
              <span
                style={{
                  letterSpacing: '0.12em',
                  fontWeight: 600,
                  color: 'var(--neutral)',
                  fontSize: 'var(--text-xs)',
                }}
              >
                CLYDE
              </span>
              <span className="route-slug">REF: 0x00</span>
            </div>
            <div className="telemetry-box telemetry-box--flush" style={{ border: 'none', padding: 0, background: 'transparent' }}>
              <DottedLeader label="status" value="[ PRESENT ]" tone="media" />
              <DottedLeader label="clearance" value="n/a" tone="meta" />
            </div>
            <p className="clyde-quote">
              &ldquo;If you need to ask, it isn&apos;t for you.&rdquo;
            </p>
          </div>

          {/* Chewy */}
          <div className="who-card who-card--chewy">
            <div className="who-chewy-media">
              <img
                src="/images/chewy.webp"
                alt="Portrait of Chewy, goldendoodle and Executive Director of Snacks and Workplace Interruptions"
                className="who-chewy-photo"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="who-chewy-content">
              <div className="card-top">
                <span className="who-eyebrow tone-note" style={{ marginBottom: 0 }}>
                  // EXECUTIVE LEADERSHIP
                </span>
                <span
                  className="tone-media"
                  style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xs)' }}
                >
                  [ ON DUTY ]
                </span>
              </div>
              <h3 className="who-title">Chewy</h3>
              <p className="who-role">
                Executive Director of Snacks and Workplace Interruptions
              </p>

              <div className="telemetry-box telemetry-box--note telemetry-box--flush">
                <div className="telemetry-heading">live_telemetry</div>
                <DottedLeader
                  label="snack_audit"
                  value="[ CONTINUOUS ]"
                  tone="media"
                />
                <DottedLeader
                  label="meeting_veto"
                  value="[ ACTIVE ]"
                  tone="wire"
                />
                <DottedLeader
                  label="morale_uptime"
                  value="[ 100% ]"
                  tone="note"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
