import React from "react";

const tools = [
  ["fetch_and_inspect_file", "Downloads and reads task attachments"],
  ["python_repl", "Runs Python for math, counting and sorting"],
  ["web_search", "Searches the web with DuckDuckGo"],
  ["visit_webpage", "Reads the text of a webpage"],
];

const fallbackChain = [
  "openai/gpt-oss-20b      (primary)",
  "→ openai/gpt-oss-120b   (fallback 1)",
  "→ qwen/qwen3.8-27b      (fallback 2)",
];

type Tone = "default" | "decision" | "final";

const nodes: Record<string, { icon: string; title: string; detail: string; tone?: Tone }> = {
  question: { icon: "▤", title: "Question", detail: "+ optional file" },
  assistant: { icon: "✦", title: "Assistant", detail: "LLM reasons about the next step" },
  decision: { icon: "◆", title: "Needs a tool?", detail: "Yes → tools · No → answer", tone: "decision" },
  tools: { icon: "⌘", title: "Tools", detail: "inspect file · run Python · web search · read webpage" },
  answer: { icon: "✓", title: "Final answer", detail: "One exact string", tone: "final" },
};

function Node({ id, compact = false, className = "" }: { id: keyof typeof nodes; compact?: boolean; className?: string }) {
  const { icon, title, detail, tone = "default" } = nodes[id];
  const toneClass =
    tone === "final"
      ? "border-[#0A66C2] bg-[#0A66C2]"
      : tone === "decision"
        ? "border-dashed border-[#0A66C2] bg-white"
        : "border-blue-100 bg-blue-50/60";
  return <div className={`relative z-10 flex min-w-0 flex-col items-center justify-center rounded-xl border text-center ${toneClass} ${compact ? "gap-0.5 p-1 sm:p-1.5" : "gap-2 p-3"} ${className}`}>
    <span className={`flex shrink-0 items-center justify-center rounded-lg bg-white font-bold text-[#0A66C2] shadow-sm ${compact ? "h-4 w-4 text-[8px] sm:h-5 sm:w-5 sm:text-[10px]" : "h-9 w-9 text-lg"}`}>{icon}</span>
    <p className={`font-bold leading-tight ${tone === "final" ? "text-white" : "text-zinc-900"} ${compact ? "text-[7px] sm:text-[9px]" : "text-sm"}`}>{title}</p>
    <p className={`leading-tight ${tone === "final" ? "text-white/80" : "text-zinc-600"} ${compact ? "hidden text-[6px] sm:block sm:text-[7px]" : "text-[11px] leading-4"}`}>{detail}</p>
  </div>;
}

function Arrow({ glyph, label, compact = false, row = false, className = "" }: { glyph: string; label?: string; compact?: boolean; row?: boolean; className?: string }) {
  return <div aria-hidden="true" className={`relative z-10 flex items-center justify-center font-bold text-[#0A66C2] ${row ? "flex-row gap-1" : "flex-col"} ${className}`}>
    {label && <span className={`uppercase tracking-[.12em] ${compact ? "text-[5px] sm:text-[6px]" : "text-[10px]"}`}>{label}</span>}
    <span className={compact ? "text-[10px] leading-none sm:text-sm" : "text-xl leading-none"}>{glyph}</span>
  </div>;
}

/* Horizontal layout: used for desktop and for the compact project card. */
function LoopGrid({ compact = false }: { compact?: boolean }) {
  return <div className={`grid w-full items-stretch ${compact ? "grid-cols-[1fr_0.75rem_1fr_0.75rem_1fr_1.1rem_1fr] gap-y-1" : "grid-cols-[1fr_1.75rem_1fr_1.75rem_1fr_2.5rem_1fr] gap-y-2"}`}>
    <div aria-hidden="true" className={`col-span-3 col-start-3 row-start-1 rounded-2xl border border-dashed border-[#0A66C2]/40 bg-blue-50/30 ${compact ? "row-span-3 -m-1" : "row-span-4 -m-2"}`} />
    <Node id="question" compact={compact} className="col-start-1 row-start-1" />
    <Arrow glyph="→" compact={compact} className="col-start-2 row-start-1" />
    <Node id="assistant" compact={compact} className="col-start-3 row-start-1" />
    <Arrow glyph="→" compact={compact} className="col-start-4 row-start-1" />
    <Node id="decision" compact={compact} className="col-start-5 row-start-1" />
    <Arrow glyph="→" label="No" compact={compact} className="col-start-6 row-start-1" />
    <Node id="answer" compact={compact} className="col-start-7 row-start-1" />
    <Arrow glyph="↑" label="results" row compact={compact} className="col-start-3 row-start-2" />
    <Arrow glyph="↓" label="Yes" row compact={compact} className="col-start-5 row-start-2" />
    <Node id="tools" compact={compact} className="col-span-3 col-start-3 row-start-3" />
    {!compact && <p className="relative z-10 col-span-3 col-start-3 row-start-4 text-center text-[10px] font-bold uppercase tracking-[.16em] text-[#0A66C2]">↻ Loop repeats until no tool is needed</p>}
  </div>;
}

/* Vertical layout for mobile, with a loop arrow from Tools back to Assistant. */
function MobileFlow() {
  return <div className="flex flex-col gap-2 md:hidden">
    <Node id="question" />
    <Arrow glyph="↓" />
    <div className="rounded-2xl border border-dashed border-[#0A66C2]/40 bg-blue-50/30 p-2">
      <p className="mb-2 text-center text-[10px] font-bold uppercase tracking-[.16em] text-[#0A66C2]">↻ Loop repeats until no tool is needed</p>
      <div className="grid grid-cols-[1fr_1.5rem]">
        <div className="flex flex-col gap-2">
          <Node id="assistant" />
          <Arrow glyph="↓" />
          <Node id="decision" />
          <Arrow glyph="↓" label="Yes" row />
          <Node id="tools" />
        </div>
        <div aria-hidden="true" className="relative">
          <div className="absolute bottom-12 left-0 right-1 top-12 rounded-r-xl border-y-2 border-r-2 border-[#0A66C2]" />
          <span className="absolute -left-2 top-12 -translate-y-1/2 text-base leading-none text-[#0A66C2]">◀</span>
        </div>
      </div>
    </div>
    <Arrow glyph="↓" label="No" row />
    <Node id="answer" />
  </div>;
}

export function GaiaWorkflow({ compact = false }: { compact?: boolean }) {
  return <section aria-label="GAIA research agent flow" className={compact ? "flex h-full items-center bg-white p-2 sm:p-3" : "rounded-2xl border border-zinc-200 bg-white p-4 shadow-lg shadow-zinc-200/60 sm:p-6"}>
    {!compact && <>
      <p className="text-xs font-bold uppercase tracking-[.22em] text-[#0A66C2]">Agent flow</p>
      <h2 className="mb-6 mt-2 text-xl font-bold text-zinc-900">Reason, call tools, repeat, then answer</h2>
    </>}
    {compact ? <LoopGrid compact /> : <>
      <div className="hidden md:block"><LoopGrid /></div>
      <MobileFlow />
    </>}
  </section>;
}

export default function GaiaShowcase() {
  return <div className="space-y-8">
    <GaiaWorkflow />

    <section aria-label="Agent tools and model fallback">
      <p className="text-xs font-bold uppercase tracking-[.22em] text-[#0A66C2]">Inside the agent</p>
      <h2 className="mb-5 mt-2 text-2xl font-bold text-zinc-900">Tools and model fallback</h2>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <article className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[.18em] text-[#0A66C2]">Agent Tools</p>
          <h3 className="mb-4 mt-2 font-bold text-zinc-900">Four tools the agent can call</h3>
          <dl className="divide-y divide-zinc-100">
            {tools.map(([name, detail]) => <div key={name} className="py-3">
              <dt className="font-mono text-xs font-semibold text-[#0A66C2]">{name}</dt>
              <dd className="mt-1 text-sm text-zinc-600">{detail}</dd>
            </div>)}
          </dl>
        </article>

        <article className="flex flex-col overflow-hidden rounded-2xl border border-zinc-700 bg-[#1B1F23] shadow-sm">
          <div className="flex items-center gap-2 border-b border-white/10 bg-[#252a30] px-4 py-3"><i className="h-2.5 w-2.5 rounded-full bg-red-400" /><i className="h-2.5 w-2.5 rounded-full bg-yellow-400" /><i className="h-2.5 w-2.5 rounded-full bg-green-400" /><span className="ml-2 text-xs text-zinc-300">Model Fallback Chain</span></div>
          <pre className="flex-1 overflow-x-auto p-5 text-xs leading-7 text-emerald-300 sm:text-sm">{fallbackChain.join("\n")}</pre>
          <p className="border-t border-white/10 px-4 py-3 text-center text-[10px] font-semibold uppercase tracking-[.12em] text-zinc-400">Switches model immediately on a 429 rate-limit error</p>
        </article>
      </div>
    </section>
  </div>;
}
