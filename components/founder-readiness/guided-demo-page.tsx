import { ArrowRight, CheckCircle2, CircleHelp, Play, RotateCcw } from "lucide-react"
import { demoScenario, getHumanDispositionLabel, scenarioSteps, type HumanDisposition, type ViewId } from "@/lib/founder-demo-data"
import type { ApiRequestResult, DemoConnectionMode, StepExecutionResult } from "@/lib/demo-api"
import { ApiResponseDetails, FactoryHealthPanel, StepScenarioSummary } from "./scenario-components"
import { DataSourceBadge, SectionHeader } from "./shared"

export function GuidedDemoPage({ currentStep, completedSteps, disposition, onDispositionChange, onNavigate, onSelectStep, onRunNext, onRunStep, onRunAll, onReset, runMessage, searchTerm, stepResults, configRequest, healthRequest, configPayload, healthPayload, onRefreshServices, connectionMode, busy, refreshing, runningAll, runningStep }: {
  currentStep: number
  completedSteps: number[]
  disposition: HumanDisposition | null
  onDispositionChange: (value: HumanDisposition | null) => void
  onNavigate: (id: ViewId) => void
  onSelectStep: (step: number) => void
  onRunNext: () => void
  onRunStep: (step: number) => void
  onRunAll: () => void
  onReset: () => void
  runMessage: string
  searchTerm: string
  stepResults: Partial<Record<number, StepExecutionResult>>
  configRequest: ApiRequestResult | null
  healthRequest: ApiRequestResult | null
  configPayload: unknown
  healthPayload: unknown
  onRefreshServices: () => void
  connectionMode: DemoConnectionMode
  busy: boolean
  refreshing: boolean
  runningAll: boolean
  runningStep: number | null
}) {
  const active = scenarioSteps[currentStep]
  const activeResult = stepResults[currentStep]
  const visibleSteps = scenarioSteps.map((step, index) => ({ step, index })).filter(({ step }) => `${step.title} ${step.subtitle} ${step.description}`.toLowerCase().includes(searchTerm.toLowerCase()))
  const completedCount = completedSteps.length

  return (
    <div className="page-stack">
      <SectionHeader eyebrow="TECHNICAL CAPSTONE · ORIGINAL TEST FIXTURE · FIVE STEPS" title="A performance gap leads to a talent decision." description="Follow the original technical case-handling scenario through F4 → F6 → Human Decision → F1 → F11. It is separate from the restaurant illustration and does not assess restaurant demand forecasting." />
      <section className="guided-demo-hero"><div className="guided-demo-copy"><DataSourceBadge source={connectionMode === "live" ? "LIVE" : "SIMULATED"} /><h2>{connectionMode === "live" ? "Live factory workflow" : "Illustrative five-step walkthrough"}</h2><p>{connectionMode === "live" ? "The configured backend passed its connection and health checks. Actual responses are identified step by step; local scenario fixtures remain labeled simulated." : connectionMode === "checking" ? "Checking for a reachable backend. If factory services are not connected, the walkthrough runs with clearly labeled example responses." : "Live factory backend not connected — Illustrative Walkthrough active. Workflow steps use clearly labeled simulated examples."}</p></div><div className="guided-controls"><button className="button button-dark" onClick={onRunNext} disabled={busy} aria-busy={runningStep !== null}><Play size={14} /> {runningStep !== null ? "Running step…" : "Run Next Step"}</button><button className="button button-outline" onClick={onRunAll} disabled={busy} aria-busy={runningAll}><CheckCircle2 size={14} /> {runningAll ? "Running all…" : "Run All"}</button><button className="button button-quiet" onClick={onReset} disabled={busy}><RotateCcw size={14} /> Reset</button></div></section>
      <div className="run-progress" role="progressbar" aria-label="Guided demo progress" aria-valuemin={0} aria-valuemax={scenarioSteps.length} aria-valuenow={completedCount}><span style={{ width: `${(completedCount / scenarioSteps.length) * 100}%` }} /></div>
      <p className="demo-run-message" role="status">{runMessage}</p>
      <div className="guided-layout">
        <section className="panel guided-step-list" aria-label="Five demo steps">
          <div className="panel-heading"><div><div className="overline">ORIGINAL TECHNICAL TEST FIXTURE</div><h2>Demo steps</h2></div><span className="mini-label">{completedCount}/{scenarioSteps.length} COMPLETE</span></div>
          <div className="guided-step-items">
            {visibleSteps.map(({ step, index }) => {
              const result = stepResults[index]
              const completed = Boolean(result?.successful)
              const focused = currentStep === index
              const isRunning = busy && focused && (runningAll || runningStep === index)
              const status = result ? completed ? `${result.source} · COMPLETE` : `${result.source} · STOPPED${result.request.httpStatus ? ` · HTTP ${result.request.httpStatus}` : ""}` : isRunning ? "RUNNING NOW" : focused ? "UP NEXT" : "NOT RUN"
              return <button key={step.id} className={`guided-step ${focused ? "current" : ""} ${isRunning ? "running" : ""} ${completed ? "completed" : ""} ${result && !completed ? "failed" : ""}`} onClick={() => onSelectStep(index)} aria-current={focused ? "step" : undefined}>
                <span className="guided-step-number">{completed ? <CheckCircle2 size={16} /> : `0${index + 1}`}</span>
                <span className="guided-step-copy"><strong>{step.title}</strong><small>{step.subtitle}</small></span>
                <span className="guided-step-status">{status}</span>
              </button>
            })}
            {visibleSteps.length === 0 && <div className="empty-search">No demo steps match “{searchTerm}”.</div>}
          </div>
        </section>
        <section className="panel guided-detail" aria-live="polite">
          <div className="panel-heading"><div><div className="overline">STEP {String(currentStep + 1).padStart(2, "0")} OF 05</div><h2>{active.title}</h2></div><DataSourceBadge source={activeResult?.source ?? "SIMULATED"} /></div>
          <p className="panel-intro">{active.description}</p>
          <StepScenarioSummary stepId={active.id} disposition={disposition} onDispositionChange={onDispositionChange} result={activeResult} />
          <div className="guided-detail-actions">
            <button className="button button-dark" onClick={() => onRunStep(currentStep)} disabled={busy} aria-busy={runningStep === currentStep || runningAll}>
              <Play size={14} /> {runningStep === currentStep || runningAll ? "Running step…" : activeResult?.successful ? "Run this step again" : "Run this step"}
            </button>
            {active.view !== "demo" && <button className="text-button guided-detail-link" onClick={() => onNavigate(active.view)}>Open {active.title} detail <ArrowRight size={14} /></button>}
          </div>
          <ApiResponseDetails stepId={active.id} result={activeResult} />
        </section>
      </div>
      {completedCount === scenarioSteps.length && <section className="panel capstone-final-summary" aria-labelledby="capstone-final-summary-title">
        <div className="capstone-completion-heading"><div><div className="overline">SIMULATED · FIVE-STEP SUMMARY</div><h2 id="capstone-final-summary-title">Walkthrough Complete — 5 of 5 Steps</h2></div><DataSourceBadge source="SIMULATED" /></div>
        <p className="capstone-summary-intro">A clear recap of the original objective, the illustrative performance gap, your human decision, and a suggested next step. All items below are simulated; this is not a live factory assessment or an official assurance result.</p>
        <dl className="capstone-summary-grid">
          <div className="summary-objective"><dt>Original objective</dt><dd>{demoScenario.objective}</dd></div>
          <div className="summary-performance-gap"><dt>Illustrative performance gap</dt><dd><strong>+{demoScenario.observedMinutes - demoScenario.targetMinutes} minute</strong><span>per case above target</span></dd><p>{demoScenario.observedMinutes} minutes observed · {demoScenario.targetMinutes} minutes target</p></div>
          <div><dt>Human decision</dt><dd>{getHumanDispositionLabel(disposition)} · selected for this simulated walkthrough</dd></div>
          <div><dt>Suggested next step</dt><dd>{getIllustrativeNextStep(disposition)}</dd></div>
        </dl>
        <p className="capstone-summary-provenance">SIMULATED · Scenario values and human choice are illustrative only. No official assurance result is claimed.</p>
      </section>}
      <FactoryHealthPanel healthRequest={healthRequest} healthPayload={healthPayload} configRequest={configRequest} configPayload={configPayload} onRefresh={onRefreshServices} refreshing={refreshing} actionsDisabled={busy} presentationMode connectionMode={connectionMode} />
      <div className="scenario-caution"><CircleHelp size={15} aria-hidden="true" /><span>Reset clears the walkthrough and human choice from browser memory. It does not send a reset request to factory services.</span></div>
    </div>
  )
}

function getIllustrativeNextStep(disposition: HumanDisposition | null) {
  if (disposition === "proceed") return "Continue to the illustrative people review; any talent recommendation remains subject to human authorization."
  if (disposition === "request-evidence") return "Gather additional example evidence before reconsidering the workforce recommendation."
  if (disposition === "hold") return "Keep the example recommendation on hold for another human review."
  return "Choose a human disposition before continuing to the illustrative people review."
}
