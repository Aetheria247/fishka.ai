import { useEffect, useRef, useState } from 'react'
import './GuildSimulator.css'
import { FALLBACK_NOTICE, loadRecordedBundle, loadWasmEngine, type FoldResponse, type LiveEngine, type MaturityCode, type RecordedBundle, type StepResponse } from './wasmEngine'

const toneFor = (m: MaturityCode | null) =>
  m === 'working_now' ? 'tone-media' : m === 'specified_not_implemented' ? 'tone-note' : 'tone-meta'

export function GuildSimulator() {
  const [engine, setEngine] = useState<LiveEngine | null>(null)
  const [recorded, setRecorded] = useState<RecordedBundle | null>(null)
  const [mode, setMode] = useState<'loading' | 'live' | 'fallback' | 'unavailable'>('loading')
  const [scenarioId, setScenarioId] = useState(0)
  const [actorId, setActorId] = useState(0)
  const [step, setStep] = useState<StepResponse | null>(null)
  const [recIdx, setRecIdx] = useState(0)
  const [foldMask, setFoldMask] = useState(0b111111)
  const [fold, setFold] = useState<FoldResponse | null>(null)
  const [recFoldIdx, setRecFoldIdx] = useState(0)
  const [showRules, setShowRules] = useState(false)
  const mountedRef = useRef(true)

  const applyRecorded = (bundle: RecordedBundle, id: number) => {
    const run = bundle.runs.find((r) => r.scenario_id === id) ?? bundle.runs[0]
    const lastFoldIdx = bundle.folds.length - 1
    setEngine(null)
    setRecorded(bundle)
    setScenarioId(id)
    setRecIdx(0)
    setStep(run.steps[0])
    setFold(bundle.folds[lastFoldIdx])
    setRecFoldIdx(lastFoldIdx)
    setMode('fallback')
  }

  useEffect(() => {
    mountedRef.current = true
    let active = true
    loadWasmEngine(5000)
      .then((eng) => {
        if (!active) return
        const initStep = eng.reset(0)
        const initFold = eng.fold(0b111111)
        setEngine(eng); setScenarioId(0); setStep(initStep); setFold(initFold); setMode('live')
      })
      .catch(() =>
        loadRecordedBundle(5000)
          .then((bundle) => {
            if (!active) return
            applyRecorded(bundle, 0)
          })
          .catch(() => {
            if (!active) return
            setEngine(null); setRecorded(null); setMode('unavailable')
          }),
      )
    return () => {
      active = false
      mountedRef.current = false
    }
  }, [])

  const catalog = engine ? engine.catalog : recorded?.catalog ?? null
  const scenario = catalog ? (catalog.scenarios[scenarioId] ?? catalog.scenarios[0]) : null
  const recRun = recorded ? (recorded.runs.find((r) => r.scenario_id === scenarioId) ?? recorded.runs[0]) : null
  const activeRule = catalog && step?.rule_id ? catalog.rules.find((r) => r.id === step.rule_id) : undefined

  const fallbackTo = (id: number) => {
    setEngine(null)
    if (recorded) {
      applyRecorded(recorded, id)
      return
    }
    setMode('loading')
    void loadRecordedBundle(5000)
      .then((bundle) => {
        if (!mountedRef.current) return
        applyRecorded(bundle, id)
      })
      .catch(() => {
        if (!mountedRef.current) return
        setRecorded(null); setMode('unavailable')
      })
  }

  const switchScenario = (nextId: number) => {
    setScenarioId(nextId)
    if (engine && mode === 'live') {
      try { setStep(engine.reset(nextId)) } catch { fallbackTo(nextId) }
    } else if (recorded) {
      const nextRun = recorded.runs.find((r) => r.scenario_id === nextId) ?? recorded.runs[0]
      setRecIdx(0); setStep(nextRun.steps[0])
    }
  }

  const runAction = (actionId: number) => {
    if (!engine || mode !== 'live') return
    try { setStep(engine.apply(actorId, actionId)) } catch { fallbackTo(scenarioId) }
  }

  const toggleFoldBit = (bit: number) => {
    if (!engine || mode !== 'live') return
    const nextMask = foldMask ^ (1 << bit)
    try { setFoldMask(nextMask); setFold(engine.fold(nextMask)) } catch { fallbackTo(scenarioId) }
  }

  const stepRecorded = (delta: number) => {
    if (!recRun) return
    const next = Math.max(0, Math.min(recRun.steps.length - 1, recIdx + delta))
    setRecIdx(next); setStep(recRun.steps[next])
  }

  const st = step?.state ?? null

  return (
    <section className="gs-shell" role="region" aria-label="Guild Run Simulator">
      <div className="gs-head">
        <div>
          <div className="gs-eyebrow">GUILD RUN SIMULATOR // RUST → WASM (SAMPLE DATA ONLY)</div>
          <p className="gs-sub">
            Fictional sample actors and bounties on Tessi, Chthonis, and Blue. Curious is disabled; class, level, and skill-grid ideas are future concepts, never live unlocks.
          </p>
        </div>
        <span className={`gs-badge ${mode === 'live' ? 'tone-media' : 'tone-note'}`}>
          {mode === 'live' ? '[ LIVE WASM ]' : mode === 'loading' ? '[ LOADING ]' : mode === 'fallback' ? '[ RECORDED FALLBACK ]' : '[ UNAVAILABLE ]'}
        </span>
      </div>

      {mode === 'fallback' ? <div className="gs-notice" role="status">{FALLBACK_NOTICE}</div> : null}
      {mode === 'loading' ? <div className="gs-notice" role="status">Loading Rust/WebAssembly simulator…</div> : null}
      {mode === 'unavailable' ? <div className="gs-notice" role="status">{FALLBACK_NOTICE} Recorded fallback data could not be loaded.</div> : null}

      {catalog && scenario && step && fold ? (
        <>
          <div className="gs-bar" role="group" aria-label="Scenario selector">
            {catalog.scenarios.map((sc) => (
              <button key={sc.id} type="button" className={`gs-tab${scenarioId === sc.id ? ' is-active' : ''}`} onClick={() => switchScenario(sc.id)}>
                {sc.code}: {sc.title}
              </button>
            ))}
            <button type="button" className="gs-btn" onClick={() => switchScenario(scenarioId)}>Reset</button>
          </div>

          <div className="gs-meta">
            <span><strong>Machine:</strong> {scenario.machine}</span>
            <span><strong>Phase:</strong> <code className="tone-truth">{st?.phase ?? 'n/a'}</code></span>
            <span><strong>Pool XP:</strong> {st?.pool_xp ?? 0}</span>
            <span><strong>Curious:</strong> OFF</span>
            <span><strong>Level:</strong> {st?.level_status ?? 'TBD (future concept)'}</span>
          </div>

          <div className={`gs-result gs-result--${step.outcome}`} aria-live="polite">
            <div className="gs-result-top">
              <span className={step.outcome === 'accepted' ? 'tone-media' : 'tone-error'}>[ {step.outcome.toUpperCase()} ]</span>
              {activeRule ? <><code>{activeRule.id}</code><span className={toneFor(activeRule.maturity)}>[ {activeRule.maturity_label} ]</span></> : null}
              {step.terminal ? <span className="tone-media">[ TERMINAL POST-AWARD ]</span> : null}
            </div>
            <p className="gs-reason">{step.reason}</p>
            {activeRule ? <div className="gs-cite">Citation: {activeRule.citation}</div> : null}
            <div className="gs-hint">Next: {step.hints[0]}</div>
            <div className="gs-key">Key: <code>{step.state_key}</code></div>
          </div>

          {mode === 'live' ? (
            <div className="gs-controls">
              <label className="gs-actor-row">
                <span>Acting as</span>
                <select className="gs-select" aria-label="Select actor" value={actorId} onChange={(e) => setActorId(Number(e.target.value))}>
                  {catalog.actors.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
                </select>
              </label>
              <div className="gs-actions" role="group" aria-label="Simulator actions">
                {catalog.actions.map((act) => (
                  <button key={act.id} type="button" className="gs-act-btn" onClick={() => runAction(act.id)}>{act.label}</button>
                ))}
              </div>
            </div>
          ) : recRun ? (
            <div className="gs-bar" role="group" aria-label="Recorded replay controls">
              <button type="button" className="gs-btn" disabled={recIdx <= 0} onClick={() => stepRecorded(-1)}>← Prev Step</button>
              <span className="gs-meta-text">Recorded step {recIdx + 1} / {recRun.steps.length}</span>
              <button type="button" className="gs-btn" disabled={recIdx >= recRun.steps.length - 1} onClick={() => stepRecorded(1)}>Next Step →</button>
            </div>
          ) : null}

          <div className="gs-grid">
            <div className="gs-panel">
              <div className="gs-panel-title">// DERIVED PARTY XP (FLAT XP ONLY)</div>
              <div className="gs-xp-list">
                {catalog.actors.map((a) => (
                  <div key={a.id} className="gs-xp-row"><span>{a.label}</span><code>{st ? st.xp[a.id] : 0} XP</code></div>
                ))}
              </div>
            </div>
            <div className="gs-panel">
              <div className="gs-panel-title">// LEDGER FOLD PROJECTION (R-CARD-VIEW)</div>
              {mode === 'live' ? (
                <div className="gs-fold-list">
                  {catalog.fold_entries.map((fe) => (
                    <label key={fe.bit} className="gs-fold-item">
                      <input type="checkbox" checked={(foldMask & (1 << fe.bit)) !== 0} onChange={() => toggleFoldBit(fe.bit)} />
                      <span>{fe.label}</span>
                    </label>
                  ))}
                </div>
              ) : recorded ? (
                <div className="gs-bar">
                  {recorded.folds.map((f, idx) => (
                    <button key={f.mask} type="button" className={`gs-tab${recFoldIdx === idx ? ' is-active' : ''}`} onClick={() => { setRecFoldIdx(idx); setFold(f) }}>
                      mask {f.mask}
                    </button>
                  ))}
                </div>
              ) : null}
              <div className="gs-fold-summary">
                Selected: {fold.selected_count} · Unique keys: {fold.unique_keys} · Dupes skipped: {fold.duplicate_keys_skipped} · Mina {fold.xp[0]} XP · Kestrel {fold.xp[1]} XP · Rowan {fold.xp[2]} XP
              </div>
            </div>
          </div>

          <div className="gs-rules-wrap">
            <button type="button" className="gs-btn" aria-expanded={showRules} onClick={() => setShowRules((v) => !v)}>
              {showRules ? 'Hide 16 Governance Rules & Citations' : 'Inspect All 16 Governance Rules & Citations'}
            </button>
            {showRules ? (
              <div className="gs-rules-list">
                {catalog.rules.map((r) => (
                  <div key={r.id} className="gs-rule-row">
                    <div className="gs-rule-head"><code>{r.id}</code><strong>{r.title}</strong><span className={toneFor(r.maturity)}>[ {r.maturity_label} ]</span></div>
                    <div className="gs-rule-desc">{r.summary}</div>
                    <div className="gs-cite">{r.citation}</div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </section>
  )
}

export default GuildSimulator
