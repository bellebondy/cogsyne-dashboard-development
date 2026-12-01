"use client"

import { useState } from "react"
import { ArrowLeft, ArrowRight, BadgeInfo, Check, ClipboardCheck, ClipboardList, Gauge, ShieldCheck, Users } from "lucide-react"
import type { ViewId } from "@/lib/founder-demo-data"
import { SectionHeader } from "./shared"

const stages = [
  { title: "The Problem", icon: ClipboardList, description: "The Cheesecake Factory has trouble predicting when restaurants will be busy, making staffing and food planning difficult." },
  { title: "The AI Solution", icon: Gauge, description: "They are considering using AI to predict busy periods and help managers prepare." },
  { title: "How COMRADII Helps", icon: ShieldCheck, description: "COMRADII helps the business evaluate the idea, understand what information is needed, and identify potential risks." },
  { title: "The Decision", icon: Users, description: "Restaurant managers review the information and decide whether to try the idea, gather more information, or stop." },
  { title: "The Result", icon: ClipboardCheck, description: "COMRADII helps organize a clear next-step plan, including what the business should check before moving forward." },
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
        title="A restaurant considers AI"
        description="A simple example of how COMRADII helps a business assess an AI idea."
        action={<button className="button button-outline" onClick={() => onNavigate("F4")}><ArrowLeft size={16} aria-hidden="true" />Back to initiatives</button>}
      />

      <div className="illustrative-disclaimer" role="note">
        <BadgeInfo size={16} aria-hidden="true" />
        <span><strong>Fictional example.</strong> The Cheesecake Factory is not affiliated with COMRADII.</span>
      </div>

      <div className="cheesecake-progress-meta" aria-live="polite">
        <span>{isComplete ? "Demo Complete" : `Step ${activeStage + 1} of ${stages.length}`}</span>
        <span>{isComplete ? "You reached the end" : stage.title}</span>
      </div>
      <div className="cheesecake-progress" role="progressbar" aria-label="Demo progress" aria-valuemin={0} aria-valuemax={stages.length} aria-valuenow={isComplete ? stages.length : activeStage + 1} aria-valuetext={isComplete ? "Demo complete" : `Step ${activeStage + 1} of ${stages.length}`}>
        <span style={{ width: `${progress}%` }} />
      </div>

      {!isComplete ? (
        <section className="panel cheesecake-slide" aria-live="polite" aria-labelledby="cheesecake-slide-title">
          <div className="cheesecake-slide-content">
            <span className="cheesecake-slide-icon"><StageIcon size={42} aria-hidden="true" /></span>
            <h2 id="cheesecake-slide-title">{stage.title}</h2>
            <p>{stage.description}</p>
          </div>
          <div className="cheesecake-navigation">
            <button className="button button-outline cheesecake-nav-button" onClick={() => goToStep(activeStage - 1)} disabled={activeStage === 0}><ArrowLeft size={18} aria-hidden="true" />Previous</button>
            <button className="button button-dark cheesecake-nav-button" onClick={() => goToStep(activeStage + 1)}>Next<ArrowRight size={18} aria-hidden="true" /></button>
          </div>
        </section>
      ) : (
        <section className="panel cheesecake-slide cheesecake-complete" aria-live="polite" aria-labelledby="cheesecake-complete-title">
          <div className="cheesecake-slide-content">
            <span className="cheesecake-slide-icon"><Check size={42} aria-hidden="true" /></span>
            <h2 id="cheesecake-complete-title">Demo Complete</h2>
            <p>This fictional example showed how COMRADII can help a restaurant assess an AI idea, understand what to check, and organize a next-step plan.</p>
            <p className="cheesecake-complete-note">No real evaluation, AI prediction, or business result is represented.</p>
          </div>
          <div className="cheesecake-navigation">
            <button className="button button-outline cheesecake-nav-button" onClick={() => goToStep(stages.length - 1)}><ArrowLeft size={18} aria-hidden="true" />Previous</button>
            <button className="button button-dark cheesecake-nav-button" onClick={() => goToStep(0)}>Restart<ArrowRight size={18} aria-hidden="true" /></button>
          </div>
        </section>
      )}
    </div>
  )
}
