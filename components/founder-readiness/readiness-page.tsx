"use client"

import { ArrowRight, CircleHelp, ShieldCheck } from "lucide-react"
import type { ViewId } from "@/lib/founder-demo-data"
import { assessmentAreas, getReadinessSnapshot, readinessQuestions } from "@/lib/planning-model"
import { useInitiativeWorkspace } from "@/lib/initiative-workspace"

export function ReadinessPage({ onNavigate }: { onNavigate: (id: ViewId) => void }) {
  const { selectedDraft, updateDraft } = useInitiativeWorkspace()

  if (!selectedDraft) return (
    <div className="page-stack">
      <div className="business-page-heading"><div><div className="overline">READINESS PLANNING</div><h1>Start with the questions that matter.</h1><p className="page-subtitle">Use plain-language prompts to organize what is known, what needs discussion, and what information to gather next.</p></div></div>
      <section className="panel initiative-empty"><span className="initiative-path-icon"><CircleHelp size={18} aria-hidden="true" /></span><div><h2>Select or create an initiative</h2><p>Your answers are saved locally to the selected plan. They are planning notes—not a readiness verdict or factory assessment.</p></div><button className="button button-dark" onClick={() => onNavigate("F4")}>Start an initiative <ArrowRight size={14} aria-hidden="true" /></button><button className="button button-outline" onClick={() => onNavigate("example")}>Explore the fictional example</button></section>
    </div>
  )

  const snapshot = getReadinessSnapshot(selectedDraft)
  const isIllustrative = selectedDraft.source === "illustrative"
  const answer = (questionId: string, value: string) => updateDraft({ ...selectedDraft, readinessAnswers: { ...selectedDraft.readinessAnswers, [questionId]: value } })
  const note = (questionId: string, value: string) => updateDraft({ ...selectedDraft, readinessNotes: { ...selectedDraft.readinessNotes, [questionId]: value } })

  return (
    <div className={`page-stack readiness-workspace ${isIllustrative ? "sandbox-simple-page" : ""}`}>
      <div className="business-page-heading"><div><div className="overline">{isIllustrative ? "FICTIONAL CHEESECAKE FACTORY SANDBOX" : "READINESS & ASSURANCE · LOCAL PLANNING"}</div><h1>{isIllustrative ? "Is the Business Ready for AI?" : "Organize your readiness questions."}</h1><p className="page-subtitle">{isIllustrative ? "Before introducing AI, COMRADII helps the business understand what it has, what it needs, and what risks to consider." : <>Work through six practical areas. Your answers are saved to <strong>{selectedDraft.name}</strong> in this browser and can be revisited at any time.</>}</p>{isIllustrative && <p className="sandbox-caveat">This guided planning exercise does not verify readiness or approve AI deployment.</p>}</div></div>

      <section className={`panel readiness-snapshot-panel ${isIllustrative ? "sandbox-readiness-snapshot" : ""}`} aria-labelledby="readiness-snapshot-title">
        <div className="panel-heading"><div><div className="overline">{isIllustrative ? "WHAT THE PLAN CONTAINS" : "PLANNING PROGRESS · NOT AN ASSURANCE RESULT"}</div><h2 id="readiness-snapshot-title">{isIllustrative ? "What’s known and what needs attention" : "Your AI Readiness Planning Snapshot"}</h2></div><span className="readiness-status-icon simulated"><ShieldCheck size={18} aria-hidden="true" /></span></div>
        <p className="panel-intro">{isIllustrative ? "Answers are fictional planning notes. A completed questionnaire is not verified AI readiness." : "Planning completion reflects information provided and does not represent verified organizational readiness."}</p>
        {isIllustrative ? <div className="sandbox-known-grid"><div><strong>Already in the plan</strong><p>{snapshot.answered} of {snapshot.total} questions have a planning note across {snapshot.areasReviewed} areas.</p></div><div><strong>Still needs attention</strong><p>{snapshot.gaps ? `${snapshot.gaps} questions are unanswered, including ${snapshot.areasNeedingReview.map((area) => simpleAreaLabel(area)).join(", ")}.` : "No questions are blank, but answers still need review and verification."}</p></div></div> : <><div className="planning-snapshot-metrics"><div><strong>{snapshot.answered} / {snapshot.total}</strong><span>Questions answered</span></div><div><strong>{snapshot.areasReviewed} / {assessmentAreas.length}</strong><span>Areas reviewed</span></div><div><strong>{snapshot.completion}%</strong><span>Planning completion</span></div><div><strong>{snapshot.gaps}</strong><span>Information gaps</span></div></div><div className="planning-progress-track" role="progressbar" aria-label="Readiness planning completion" aria-valuenow={snapshot.completion} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${snapshot.completion}%` }} /></div><div className="readiness-snapshot-foot"><span>{snapshot.areasComplete} areas have all their planning questions answered.</span><span>{snapshot.areasNeedingReview.length ? `Further review: ${snapshot.areasNeedingReview.join(", ")}` : "All questionnaire prompts have a response; this does not verify the information."}</span></div></>}
        {snapshot.answered === 0 && <div className="readiness-start-note"><CircleHelp size={16} aria-hidden="true" /><span>Start with the questions you can answer today. It is fine to write “not known yet” and create an action to follow up.</span></div>}
      </section>
      {isIllustrative && <div className="sandbox-readiness-next"><span>Next: review the suggested follow-up tasks.</span><button className="button button-outline" onClick={() => onNavigate("decision")}>What happens next?<ArrowRight size={14} aria-hidden="true" /></button></div>}

      <div className="readiness-questionnaire-heading"><div><div className="overline">{isIllustrative ? "SIX SIMPLE PLANNING AREAS" : "GUIDED QUESTIONNAIRE"}</div><h2>{isIllustrative ? "Choose an area to explore" : selectedDraft.name}</h2></div><span className="local-data-badge">SAVED IN THIS BROWSER</span></div>
      <div className="readiness-questionnaire-grid">
        {assessmentAreas.map((area) => {
          const questions = readinessQuestions.filter((item) => item.areaId === area.id)
          const answered = questions.filter((item) => Boolean(selectedDraft.readinessAnswers[item.id]?.trim())).length
          const complete = answered === questions.length
          const questionList = <div className="readiness-question-list">{questions.map((question, index) => {
            const controlId = `answer-${question.id}`
            const noteId = `note-${question.id}`
            return <div className="readiness-question" key={question.id}>
              <label className="initiative-field" htmlFor={controlId}><span><b>{index + 1}.</b> {isIllustrative ? simpleQuestionPrompt(question.id, question.prompt) : question.prompt}</span>
                {question.input === "select" ? <select id={controlId} value={selectedDraft.readinessAnswers[question.id] ?? ""} onChange={(event) => answer(question.id, event.target.value)}><option value="">Choose an answer</option>{question.options?.map((option) => <option key={option} value={option}>{isIllustrative ? simpleOptionLabel(option) : option}</option>)}</select> : <textarea id={controlId} rows={3} value={selectedDraft.readinessAnswers[question.id] ?? ""} onChange={(event) => answer(question.id, event.target.value)} placeholder="Add a short planning note, or write ‘not known yet’." />}
              </label>
              <details className="question-help"><summary><CircleHelp size={13} aria-hidden="true" />Help and example</summary><div className="question-help-content"><p><strong>Why this is useful</strong>{question.help}</p><p><strong>Example</strong>{question.example}</p><span className="question-help-note">Use a high-level description. Do not include credentials, confidential records, or personal information.</span></div></details>
              <label className="initiative-field readiness-question-note" htmlFor={noteId}><span>Optional note</span><input id={noteId} value={selectedDraft.readinessNotes[question.id] ?? ""} onChange={(event) => note(question.id, event.target.value)} placeholder="Source, follow-up, or context to remember" /></label>
            </div>
          })}</div>
          return isIllustrative ? <details className="sandbox-readiness-category" key={area.id}><summary><span><strong>{simpleAreaLabel(area.label)}</strong><small>{isIllustrative ? simpleAreaDescription(area.id) : area.why}</small></span><span className={`planning-area-state ${complete ? "complete" : answered ? "in-progress" : "not-started"}`}>{answered} of {questions.length} noted</span></summary><section className="panel readiness-question-card"><p className="readiness-question-area-help">Add what you know; it&apos;s fine to leave something unanswered.</p>{questionList}</section></details> : <section className="panel readiness-question-card" key={area.id}><div className="readiness-question-card-heading"><div><span className="overline">PLANNING AREA</span><h3>{area.label}</h3></div><span className={`planning-area-state ${complete ? "complete" : answered ? "in-progress" : "not-started"}`}>{complete ? "Reviewed" : answered ? "In progress" : "Not started"}</span></div><p className="readiness-question-area-help">{area.why}</p>{questionList}</section>
        })}
      </div>

      {isIllustrative ? <details className="panel sandbox-advanced-details"><summary>What would verified readiness mean?</summary><p>A planning questionnaire only organizes questions. It cannot confirm that answers are complete or accurate, establish organizational readiness, or approve AI use. Separate evidence and qualified reviews would be needed.</p></details> : <section className="panel future-assurance-placeholder"><div className="panel-heading"><div><div className="overline">FUTURE VERIFIED FINDINGS</div><h2>Factory assessments are not connected here.</h2></div><span className="local-data-badge">NOT AVAILABLE</span></div><p>Future integrations may display results from F3 Product Assurance and F9 Assurance Intelligence with their source, status, and provenance. No factory result, verified evidence, or organizational score is represented by this planning snapshot.</p></section>}
    </div>
  )
}

function simpleAreaDescription(id: string) {
  return ({
    people: "Who may use the tool, review its suggestions, or need guidance?",
    processes: "What does the restaurant do today, and where should a person stay involved?",
    product: "What should the tool help with, and what information might it need?",
    delivery: "Who might coordinate the planning, and what needs to happen first?",
    performance: "What results would matter, and how could the team compare them?",
    security: "What information needs care, what could go wrong, and who should review it?",
  } as Record<string, string>)[id] ?? "Questions to help organize what the business knows and still needs to check."
}

function simpleAreaLabel(label: string) {
  return {
    "People & Skills": "People and training",
    "Processes & Operations": "How the work gets done",
    "Product, Technology & Information": "Tools and information",
    "Project Planning": "Plan and timing",
    "Performance & Business Value": "How to measure success",
    "Security & Risk": "Safety and privacy",
  }[label] ?? label
}

function simpleQuestionPrompt(id: string, fallback: string) {
  return ({
    "people-users": "Who might use this AI or review its suggestions?",
    "people-training": "Might people need training or guidance?",
    "people-review": "Who should check the AI suggestions?",
    "process-work": "What restaurant task could this help with?",
    "process-current": "How is this done today?",
    "process-override": "Can a person review or change a suggestion?",
    "product-purpose": "What should AI help people do?",
    "product-systems": "What information or tools might it need?",
    "product-quality": "How could you check whether the predictions are useful?",
    "delivery-owner": "Who might coordinate this work?",
    "delivery-milestones": "What are some useful review points?",
    "delivery-resources": "What people, time, or tools might be needed?",
    "performance-outcome": "What business result would you like to improve?",
    "performance-measure": "How could you tell if things improved?",
    "performance-baseline": "Is there a current measurement to compare against?",
    "security-sensitive": "Could private or personal information be involved?",
    "security-harms": "What could happen if a prediction is wrong or misused?",
    "security-reviewer": "Who should help review possible risks?",
  } as Record<string, string>)[id] ?? fallback
}

function simpleOptionLabel(option: string) {
  return ({
    "Possibly — we need to learn more": "Maybe — we need to learn more",
    "No additional training identified yet": "No extra training identified yet",
    "Yes, a person will make the final decision": "Yes, a person should make the final decision",
    "Not yet — this needs to be designed": "Not yet — this needs planning",
    "Unsure — we need to investigate": "Not sure — we need to find out",
    "Yes, a current baseline is available": "Yes, there is a current measurement",
    "No, we need to establish one": "No, we need to start measuring",
    "Unsure — the measurement method needs review": "Not sure — the measurement needs review",
    "Possibly — this needs a privacy or security review": "Maybe — ask someone to review privacy and safety",
    "No sensitive information is expected": "No private information is expected",
    "Unsure — information sources are not defined": "Not sure — we need to identify the information",
  } as Record<string, string>)[option] ?? option
}
