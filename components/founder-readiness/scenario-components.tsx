import { CircleCheck, CircleDot, CircleHelp, CircleX, Minus, RefreshCw } from "lucide-react"
import { demoScenario, factories, getHumanDispositionLabel, humanDispositions, scenarioSteps, type DemoStepId, type HumanDisposition } from "@/lib/founder-demo-data"
import { factoryPorts, getApiError, getExecuteTraceHttpStatus, getFactoryHealth, getResponseValue, type ApiRequestResult, type DemoConnectionMode, type StepExecutionResult } from "@/lib/demo-api"
import { DataSourceBadge } from "./shared"

export function HumanDispositionSelector({ disposition, onChange }: { disposition: HumanDisposition | null; onChange: (value: HumanDisposition | null) => void }) {
  return (
    <div className="decision-options" role="group" aria-label="Choose how this scenario should proceed">
      {humanDispositions.map((option) => <button key={option.value} className={`decision-option ${disposition === option.value ? "selected" : ""}`} aria-pressed={disposition === option.value} onClick={() => onChange(disposition === option.value ? null : option.value)}>
        <span className="decision-option-indicator">{disposition === option.value ? <CircleDot size={17} /> : <span />}</span>
        <span><strong>{option.label}</strong><small>{option.description}</small></span>
      </button>)}
    </div>
  )
}

export function StepScenarioSummary({ stepId, disposition, onDispositionChange, result }: { stepId: DemoStepId; disposition: HumanDisposition | null; onDispositionChange: (value: HumanDisposition | null) => void; result?: StepExecutionResult }) {
  const decisionOutcome = getOutcomeValue(result?.payload, ["humanDecision", "human_decision", "decision", "disposition"])
  const recommendationOutcome = getOutcomeValue(result?.payload, ["recommendation", "talentRecommendation", "talent_recommendation"])
  const decisionValue = decisionOutcome ?? getResponseValue(result?.payload, ["summary"])
  const recommendationValue = recommendationOutcome ?? getResponseValue(result?.payload, ["summary"])
  const executionHttpStatus = result?.request.upstreamResponded ? getExecuteTraceHttpStatus(getResponseValue(result.payload, ["apiTrace", "api_trace", "trace"])) : undefined
  if (stepId === "F4") return <div className="step-summary-grid"><ScenarioFact label="Initiative objective" value={demoScenario.objective} /><ScenarioFact label="Baseline" value={`${demoScenario.baselineMinutes} minutes per case`} /><ScenarioFact label="Target" value={`${demoScenario.targetMinutes} minutes per case`} /></div>
  if (stepId === "F6") return <div className="step-summary-grid"><ScenarioFact label="Observed result" value={`${demoScenario.observedMinutes} minutes per case`} /><ScenarioFact label="Target" value={`${demoScenario.targetMinutes} minutes per case`} /><ScenarioFact label="Performance gap" value={`+${demoScenario.observedMinutes - demoScenario.targetMinutes} minute per case`} emphasis /></div>
  if (stepId === "decision") return <div className="step-human-decision"><p className="step-guidance">Choose one disposition. It stays in browser state; only a real workflow run can include it in the step 3 request.</p><HumanDispositionSelector disposition={disposition} onChange={onDispositionChange} />{result?.request.upstreamResponded && decisionValue !== undefined && <BackendOutcome label={decisionOutcome === undefined ? "Human decision · backend summary" : "Human decision · backend response"} value={decisionValue} />}</div>
  if (stepId === "F1") return <div className="step-summary-grid"><ScenarioFact label="Simulated qualification claim" value={demoScenario.qualificationClaim} /><ScenarioFact label="Factory assessment" value={demoScenario.assessment} emphasis /><ScenarioFact label="Human decision" value={getHumanDispositionLabel(disposition)} /></div>
  return <div className="step-summary-grid">{result?.request.upstreamResponded && recommendationValue !== undefined && <BackendOutcome label={recommendationOutcome === undefined ? "F11 backend summary" : "F11 recommendation · backend response"} value={recommendationValue} />}<ScenarioFact label="Recommendation" value={demoScenario.recommendation} emphasis /><ScenarioFact label="Execution boundary" value={demoScenario.expectedExecutionDenial} />{executionHttpStatus !== undefined && <BackendOutcome label="Internal execution request · backend trace" value={`Actual backend trace status: HTTP ${executionHttpStatus}`} />}<ScenarioFact label="Recognition record" value={`${demoScenario.recognitionRecord.reference} · ${demoScenario.recognitionRecord.status} · NOT a hire or assignment`} /></div>
}

function getOutcomeValue(payload: unknown, keys: string[]) {
  const directValue = getResponseValue(payload, keys)
  if (directValue !== undefined) return directValue
  return getResponseValue(getResponseValue(payload, ["liveData", "live_data"]), keys)
}

function BackendOutcome({ label, value }: { label: string; value: unknown }) {
  return <div className="backend-outcome"><div className="scenario-fact-label">{label}<DataSourceBadge source="LIVE" /></div><p>{formatValue(value)}</p></div>
}

function ScenarioFact({ label, value, emphasis = false }: { label: string; value: string; emphasis?: boolean }) {
  return <div className={`scenario-fact ${emphasis ? "emphasis" : ""}`}><div className="scenario-fact-label">{label}<DataSourceBadge source="SIMULATED" /></div><p>{value}</p></div>
}

function formatValue(value: unknown) {
  if (typeof value === "string") return value
  if (value === undefined) return "Not provided by this response."
  try { return JSON.stringify(value, null, 2) } catch { return String(value) }
}

function RequestStatus({ request }: { request: ApiRequestResult }) {
  return <div className={`api-request-status ${request.ok && request.upstreamResponded ? "success" : "error"}`}><code>{request.method} {request.path}</code><strong>{request.httpStatus === null ? "No HTTP status" : `HTTP ${request.httpStatus}`}</strong><span>{request.durationMs} ms</span></div>
}

export function ApiResponseDetails({ stepId, result }: { stepId: DemoStepId; result?: StepExecutionResult }) {
  const step = scenarioSteps.find((item) => item.id === stepId)
  const isTalentStep = stepId === "F11"
  const payload = result?.payload
  const summary = getResponseValue(payload, ["summary"])
  const liveData = getResponseValue(payload, ["liveData", "live_data"])
  const simulatedData = getResponseValue(payload, ["simulatedData", "simulated_data"])
  const apiTrace = getResponseValue(payload, ["apiTrace", "api_trace", "trace"])
  const backendStatus = result?.backendStatus

  return (
    <details className="api-details">
      <summary><span>Response details</span><span className="api-details-hint">{result ? result.source === "SIMULATED" ? "Simulated example · expand" : `${result.request.httpStatus === null ? "No HTTP status" : `HTTP ${result.request.httpStatus}`} · expand` : "Expand · no request yet"}</span><CircleHelp size={14} /></summary>
      <div className="api-details-grid">
        <section className="api-source-card live-response-card"><div className="panel-heading"><h3>{result?.source === "SIMULATED" ? "Illustrative response" : "Backend response"}</h3>{result && <DataSourceBadge source={result.source} />}</div>
          {!result ? <p>No request has been made for this step.</p> : result.source === "SIMULATED" ? <>
            <div className="api-request-status success"><code>Illustrative step output · no HTTP request</code><strong>SIMULATED</strong></div>
            <div className="api-response-field"><strong>Step status</strong><span>{backendStatus}</span></div>
            {isTalentStep && <div className="api-response-field"><strong>Execution boundary</strong><p>SIMULATED example of a denied action. No execution request was sent and no HTTP status is represented.</p></div>}
            <details className="api-json-details"><summary>Illustrative response data</summary><pre>{formatValue(result.payload)}</pre></details>
          </> : <>
            <RequestStatus request={result.request} />
            {!result.request.upstreamResponded && <p className="api-error-message">{result.request.error ?? getApiError(result.request.payload) ?? "No response was received from the Factory API."}</p>}
            {result.request.upstreamResponded && <>
              <div className="api-response-field"><strong>Step status</strong><span>{backendStatus}</span></div>
              {summary !== undefined && <div className="api-response-field"><strong>Summary</strong><p>{formatValue(summary)}</p></div>}
              <div className="api-response-field"><strong>Backend factory data</strong>{liveData === undefined ? <p>No separate liveData field was returned. The actual backend response is shown below.</p> : <pre>{formatValue(liveData)}</pre>}</div>
              {isTalentStep && <div className={`api-response-field ${getExecuteTraceHttpStatus(apiTrace) === undefined ? "" : "execution-status-confirmed"}`}><strong>Internal execution request · backend trace</strong>{getExecuteTraceHttpStatus(apiTrace) === undefined ? <p>No trace-confirmed internal execution status was returned. The denied-action illustration remains simulated only.</p> : <p>The actual backend trace reports HTTP {getExecuteTraceHttpStatus(apiTrace)} for its internal execution request, separate from the overall workflow response.</p>}</div>}
              {apiTrace !== undefined && <div className="api-response-field"><strong>API trace</strong><pre>{formatValue(apiTrace)}</pre></div>}
            </>}
            {result.request.payload !== null && <details className="api-json-details"><summary>{result.request.upstreamResponded ? "Full backend response" : "Proxy error response"}</summary><pre>{formatValue(result.request.payload)}</pre></details>}
          </>}
          <small>LIVE means the Next.js proxy received an HTTP response from the configured backend. A failed or blocked status is still reported as a failure.</small>
        </section>
        <section className="api-source-card simulated-response-card"><div className="panel-heading"><h3>SIMULATED scenario data</h3><DataSourceBadge source="SIMULATED" /></div>
          {simulatedData !== undefined ? <pre className="simulated-response-json">{formatValue(simulatedData)}</pre> : <p>No simulatedData field was returned by this step. The dashboard&apos;s local scenario fixtures below remain explicitly simulated.</p>}
          <dl className="scenario-definition-list"><dt>Workflow step</dt><dd>{step?.title}</dd><dt>Scenario fixture</dt><dd>Local dashboard values are not backend results.</dd>{isTalentStep && <><dt>F11 recommendation</dt><dd>{demoScenario.recommendation}</dd><dt>Execution example</dt><dd>SIMULATED denied action only; no execution request or HTTP status is represented by the example.</dd></>}</dl>
          {isTalentStep && <strong className="recognition-guardrail">{demoScenario.recognitionRecord.guardrail}</strong>}
        </section>
      </div>
    </details>
  )
}

export function FactoryHealthPanel({ compact = false, healthRequest = null, healthPayload = null, configRequest = null, configPayload = null, onRefresh, refreshing = false, actionsDisabled = false, technicalDetails = true, presentationMode = false, connectionMode = "checking" }: {
  compact?: boolean
  healthRequest?: ApiRequestResult | null
  healthPayload?: unknown
  configRequest?: ApiRequestResult | null
  configPayload?: unknown
  onRefresh?: () => void
  refreshing?: boolean
  actionsDisabled?: boolean
  technicalDetails?: boolean
  presentationMode?: boolean
  connectionMode?: DemoConnectionMode
}) {
  const hasHealthResponse = Boolean(healthRequest?.upstreamResponded && healthRequest.ok)
  const connectionMessage = connectionMode === "checking"
    ? "Checking the live factory backend — the illustrative walkthrough is available while status is checked."
    : connectionMode === "live"
      ? "Live factory backend connected — live workflow is available."
      : "Live factory backend not connected — Illustrative Walkthrough active."
  return (
    <section className={`panel factory-health-panel ${compact ? "compact" : ""}`}>
      <div className="panel-heading"><div><div className="overline">{presentationMode ? "CONNECTION STATUS" : "DEMO BACKEND STATUS"}</div><h2>{presentationMode ? "Live factory backend" : "Assessment service health"}</h2></div><div className="health-panel-actions">{!presentationMode && hasHealthResponse && <DataSourceBadge source="LIVE" />}{onRefresh && <button className="button button-quiet health-refresh" onClick={onRefresh} disabled={refreshing || actionsDisabled}><RefreshCw size={13} /> {refreshing ? "Checking…" : "Re-check services"}</button>}</div></div>
      {presentationMode ? <p className={`demo-connection-note ${connectionMode === "live" ? "connected" : ""}`} role="status">{connectionMessage}</p> : <>
        <p className="panel-intro">{!healthRequest ? technicalDetails ? "Factory health has not been checked yet. Use Re-check services to request GET /api/health." : "Service availability has not been checked yet." : hasHealthResponse ? technicalDetails ? "Status below is parsed from the actual GET /api/health response." : "The configured backend returned a health response. Individual service statuses may still be unreported." : technicalDetails ? healthRequest.error ?? "The health endpoint did not return a successful response." : healthRequest.upstreamResponded ? "The backend responded but could not confirm a successful service health check. Technical details are available in the Capstone Showcase." : "The demo services could not be reached from this environment. No service status is available."}</p>
        <div className="health-list">{factories.map((factory) => {
          const status = hasHealthResponse ? getFactoryHealth(healthPayload, factory.id) : "unknown"
          const unavailable = Boolean(healthRequest && !hasHealthResponse)
          const label = status === "online" ? "Online" : status === "offline" ? "Offline" : unavailable ? "Unavailable" : healthRequest ? "Not reported" : "Not checked"
          const Icon = status === "online" ? CircleCheck : status === "offline" ? CircleX : unavailable ? CircleHelp : Minus
          return <div className="health-row" key={factory.id}><span className={`health-unchecked health-icon-${status}`}><Icon size={13} /></span><span className="health-factory"><strong>{technicalDetails ? `${factory.id} · ${factory.name}` : factory.name}</strong><small>{technicalDetails ? `${factory.team} · port ${factoryPorts[factory.id]}` : "Status from configured demo backend"}</small></span><span className={`health-status health-status-${status}`}>{label}</span></div>
        })}</div>
        {technicalDetails && (healthRequest || configRequest) && <div className="health-api-summary">{healthRequest && <RequestStatus request={healthRequest} />}{configRequest && <details className="config-response-details"><summary>GET /api/config · {configRequest.httpStatus === null ? "No HTTP status" : `HTTP ${configRequest.httpStatus}`}</summary><div>{configRequest.upstreamResponded ? <DataSourceBadge source="LIVE" /> : <p className="api-error-message">{configRequest.error}</p>}<pre>{formatValue(configPayload)}</pre></div></details>}</div>}
        {!compact && technicalDetails && <p className="health-footnote"><CircleHelp size={14} /> A service is marked LIVE only when health data comes from the configured Factory Services. Configured ports: F4 · 3004, F6 · 3006, F1 · 3001, F11 · 3011.</p>}
      </>}
      {presentationMode && (healthRequest || configRequest) && <details className="technical-diagnostics"><summary>Technical Diagnostics</summary><div className="technical-diagnostics-grid">
        {healthRequest && <DiagnosticResponse title="Assessment service health · GET /api/health" request={healthRequest} />}
        {configRequest && <DiagnosticResponse title="Backend configuration · GET /api/config" request={configRequest} />}
      </div><p className="technical-diagnostics-note">Captured request status and response bodies are shown as received. These diagnostics do not change the illustrative walkthrough results.</p></details>}
    </section>
  )
}

function DiagnosticResponse({ title, request }: { title: string; request: ApiRequestResult }) {
  return <section className="technical-diagnostic-response"><h3>{title}</h3><RequestStatus request={request} />{request.error && <p className="api-error-message">{request.error}</p>}<div className="api-response-field"><strong>Captured response body</strong><pre>{formatValue(request.payload)}</pre></div></section>
}
