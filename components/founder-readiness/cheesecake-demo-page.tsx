"use client"

import { useState } from "react"
import { ArrowLeft, ArrowRight, BadgeInfo, BriefcaseBusiness, Check, ClipboardList, Gauge, ShieldCheck, Users } from "lucide-react"
import type { ViewId } from "@/lib/founder-demo-data"
import { SectionHeader } from "./shared"

const stages = [
  { title: "The problem", icon: ClipboardList, intro: "Restaurant demand changes from day to day and season to season. That makes it hard to plan the right staffing and inventory ahead of time.", why: "Better planning could help the restaurant serve guests well while using its people and food thoughtfully." },
  { title: "The AI idea", icon: Gauge, intro: "The restaurant could explore an AI forecasting tool that estimates when demand may be higher or lower, then shares those estimates with managers.", why: "A forecast could inform staffing and inventory plans, but people would still check it against what is happening in the restaurant." },
  { title: "COMRADII's role", icon: ShieldCheck, intro: "COMRADII helps the business examine the idea before moving ahead: clarify the goal, organize the information and people involved, and make risks and open questions visible.", why: "COMRADII supports planning and evaluation. It is not the demand-forecasting system and does not run restaurant operations." },
  { title: "Information needed", icon: BriefcaseBusiness, intro: "The team would identify what business information is available, who understands the work, and whether the information is suitable to use.", why: "Checking sources, permissions, and quality helps people judge whether a forecast could be useful and appropriate." },
  { title: "Potential risks", icon: BadgeInfo, intro: "Before any trial, the team would look closely at data quality, forecast mistakes, costs, and effects on employees.", why: "Making these questions visible early helps the business plan safeguards—or decide the idea is not right for now." },
  { title: "Human decision", icon: Users, intro: "Restaurant leaders review the information and decide what should happen next. The forecast and COMRADII do not make that decision for them.", why: "Managers remain accountable for the choice and for how any recommendations affect staff and guests." },
  { title: "Measuring success", icon: Check, intro: "Before a small trial, the team would agree what to measure, how to compare results, and when to review them.", why: "Comparing with a clear starting point helps people see whether the idea is helping without overlooking service quality or employee impact." },
] as const

const evaluationAreas = [
  { title: "Clarify the goal", text: "What planning problem should the idea help with?" },
  { title: "Organize what is known", text: "What information, people, and evidence are needed?" },
  { title: "Surface questions", text: "What could go wrong, and what is still unknown?" },
  { title: "Support a decision", text: "What should leaders resolve before taking a next step?" },
] as const

const informationGroups = [
  { title: "Business information", items: ["Customer traffic and sales patterns", "Staffing and inventory needs"] },
  { title: "People who know the work", items: ["Restaurant managers and employees", "People responsible for data and systems"] },
  { title: "Evidence to check", items: ["Where information comes from and how complete it is", "Whether its use is permitted and protected"] },
] as const

const riskAreas = [
  { title: "Data quality", text: "Is the information complete, current, and relevant?" },
  { title: "Inaccurate forecasts", text: "How would managers spot and handle a poor estimate?" },
  { title: "Cost and fit", text: "Would setup, ongoing costs, and system changes make sense?" },
  { title: "Employee impact", text: "Could the approach change workloads or how decisions are made?" },
] as const

const decisionOptions = [
  { title: "Explore a small pilot", text: "Only if the evidence, safeguards, and business case are ready." },
  { title: "Gather more information", text: "Resolve important gaps before making a commitment." },
  { title: "Reconsider the idea", text: "Choose another approach if the risks or costs outweigh the value." },
] as const

const successMeasures = [
  { title: "Guest experience", text: "Wait times and customer feedback" },
  { title: "Food and inventory", text: "Ingredient use and food waste" },
  { title: "Staffing and service", text: "Staff coverage, workload, and service quality" },
] as const

export function CheesecakeDemoPage({ onNavigate }: { onNavigate: (id: ViewId) => void }) {
  const [activeStage, setActiveStage] = useState(0)
  const isComplete = activeStage === stages.length
  const stage = stages[Math.min(activeStage, stages.length - 1)]
  const StageIcon = stage.icon
  const progress = isComplete ? 100 : ((activeStage + 1) / stages.length) * 100

  const goToStep = (step: number) => {
    setActiveStage(Math.max(0, Math.min(stages.length, step)))
    window.scrollTo({ top: 0, behavior: "instant" })
  }

  return (
    <div className="page-stack cheesecake-demo-page">
      <SectionHeader
        eyebrow="FICTIONAL CUSTOMER DEMONSTRATION"
        title="Exploring AI demand forecasting"
        description="How COMRADII helps a business evaluate an AI idea before deciding what to do."
        action={<button className="button button-outline" onClick={() => onNavigate("F4")}><ArrowLeft size={16} aria-hidden="true" />Back to initiatives</button>}
      />

      <div className="illustrative-disclaimer" role="note">
        <BadgeInfo size={18} aria-hidden="true" />
        <span><strong>Fictional demonstration.</strong> Not a real engagement, customer data, or assessment. The Cheesecake Factory is not affiliated with or endorsing COMRADII.</span>
      </div>

      <nav className="guided-demo-progress" aria-label="Customer journey steps">
        {stages.map((item, index) => (
          <button key={item.title} type="button" className={`guided-demo-stage-link ${activeStage === index ? "active" : ""} ${activeStage > index ? "visited" : ""}`} onClick={() => goToStep(index)} aria-current={activeStage === index ? "step" : undefined}>
            <span>STEP {index + 1}</span><b>{item.title}</b>
          </button>
        ))}
      </nav>

      <div className="journey-progress-track" role="progressbar" aria-label="Walkthrough progress" aria-valuemin={0} aria-valuemax={stages.length} aria-valuenow={isComplete ? stages.length : activeStage + 1}>
        <span style={{ width: `${progress}%` }} />
      </div>

      {!isComplete ? (
        <section className="panel guided-demo-content presentation-step" aria-live="polite" aria-labelledby="journey-step-title">
          <div className="guided-demo-content-header">
            <span className="guided-demo-content-icon"><StageIcon size={22} aria-hidden="true" /></span>
            <div><span className="overline">CUSTOMER JOURNEY</span><h2 id="journey-step-title">{stage.title}</h2></div>
            <span className="guided-demo-stage-count">Step {activeStage + 1} of {stages.length}</span>
          </div>

          <div className="presentation-step-copy">
            <p className="presentation-narration">{stage.intro}</p>
            <div className="presentation-why"><strong>Why it matters</strong><p>{stage.why}</p></div>
          </div>

          {activeStage === 0 && <div className="presentation-chip-row" aria-label="Planning challenges"><span>Busy and slow periods</span><span>Staffing plans</span><span>Inventory and food waste</span></div>}

          {activeStage === 1 && <div className="presentation-distinction"><strong>What the AI might do</strong><span>Estimate future demand for managers to consider—not make staffing decisions or place orders on its own.</span></div>}

          {activeStage === 2 && <>
            <div className="presentation-distinction"><strong>COMRADII is the evaluation platform—not the forecasting tool.</strong><span>It helps the business plan and assess whether, and how, AI could be adopted.</span></div>
            <div className="presentation-card-grid four-columns">{evaluationAreas.map((area) => <article key={area.title}><strong>{area.title}</strong><p>{area.text}</p></article>)}</div>
          </>}

          {activeStage === 3 && <div className="presentation-card-grid">{informationGroups.map((group) => <article key={group.title}><strong>{group.title}</strong><ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul></article>)}</div>}

          {activeStage === 4 && <div className="presentation-card-grid four-columns risk-area-grid">{riskAreas.map((risk) => <article key={risk.title}><strong>{risk.title}</strong><p>{risk.text}</p></article>)}</div>}

          {activeStage === 5 && <div className="presentation-card-grid decision-options">{decisionOptions.map((option) => <article key={option.title}><strong>{option.title}</strong><p>{option.text}</p></article>)}</div>}

          {activeStage === 6 && <>
            <div className="presentation-card-grid">{successMeasures.map((measure) => <article key={measure.title}><strong>{measure.title}</strong><p>{measure.text}</p></article>)}</div>
            <p className="presentation-footnote">Agree on a starting point, measurement method, and review period first. This fictional walkthrough contains no performance data or results.</p>
          </>}

          <div className="guided-demo-navigation">
            <button className="button button-outline presentation-nav-button" onClick={() => goToStep(activeStage - 1)} disabled={activeStage === 0}><ArrowLeft size={17} aria-hidden="true" />Previous Step</button>
            {activeStage < stages.length - 1
              ? <button className="button button-dark presentation-nav-button" onClick={() => goToStep(activeStage + 1)}>Next Step<ArrowRight size={17} aria-hidden="true" /></button>
              : <button className="button button-dark presentation-nav-button" onClick={() => goToStep(stages.length)}>Complete Journey<ArrowRight size={17} aria-hidden="true" /></button>}
          </div>
        </section>
      ) : (
        <section className="panel journey-completion" aria-live="polite" aria-labelledby="journey-complete-title">
          <div className="journey-completion-heading">
            <span className="journey-completion-icon"><Check size={25} aria-hidden="true" /></span>
            <div><span className="overline">7 STEPS · FICTIONAL DEMONSTRATION</span><h2 id="journey-complete-title">Customer Journey Complete</h2></div>
          </div>
          <div className="journey-summary-grid">
            <article><span>THE GOAL</span><p>Plan restaurant staffing and inventory around changing customer demand.</p></article>
            <article><span>THE AI IDEA</span><p>Explore forecasts of busy and slow periods to inform managers&apos; plans.</p></article>
            <article><span>COMRADII&apos;S CONTRIBUTION</span><p>Organize the evaluation, information needs, risks, options, and next steps.</p></article>
            <article><span>STILL TO LEARN</span><p>Whether suitable information exists, forecasts would be useful, costs make sense, and employee impacts can be addressed.</p></article>
          </div>
          <div className="journey-next-decision"><strong>The next decision belongs to restaurant leaders</strong><p>Is there enough evidence to explore a small, monitored pilot—or should the team gather more information or reconsider the idea?</p></div>
          <div className="guided-demo-navigation journey-completion-actions">
            <button className="button button-outline presentation-nav-button" onClick={() => goToStep(stages.length - 1)}><ArrowLeft size={17} aria-hidden="true" />Previous Step</button>
            <button className="button button-dark presentation-nav-button" onClick={() => goToStep(0)}>Restart Walkthrough<ArrowRight size={17} aria-hidden="true" /></button>
          </div>
        </section>
      )}

    </div>
  )
}
