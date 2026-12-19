import { useState } from 'react';
import {
  Copy,
  Check,
  RotateCcw,
  AlertTriangle,
  ShieldCheck,
  Layers,
  Info,
  Link2Off,
  Phone,
  Banknote,
  Mail,
  ListChecks,
} from 'lucide-react';
import type { AnalysisResult } from '../types';
import { RISK_META } from '../data/samples';
import { RiskGauge } from './RiskGauge';

interface AnalysisReportProps {
  result: AnalysisResult;
  onReset: () => void;
}

type ReportTab = 'indicators' | 'techniques' | 'actions' | 'confidence';

const PRIORITY_LABEL: Record<'IMMEDIATE' | 'VERIFY' | 'PREVENTIVE', string> = {
  IMMEDIATE: 'Do right away',
  VERIFY: 'Verify independently',
  PREVENTIVE: 'Protect going forward',
};

const PRIORITY_COLOR: Record<'IMMEDIATE' | 'VERIFY' | 'PREVENTIVE', string> = {
  IMMEDIATE: 'text-[#f87171]',
  VERIFY: 'text-[#fbbf24]',
  PREVENTIVE: 'text-[#2dd4bf]',
};

function buildShareSummary(result: AnalysisResult): string {
  const meta = RISK_META[result.riskLevel];
  const topIndicators = result.suspiciousIndicators
    .slice(0, 3)
    .map((item) => `- ${item.title}: ${item.explanation}`)
    .join('\n');
  const topActions = result.recommendedActions
    .slice(0, 3)
    .map((item) => `- ${item.step}`)
    .join('\n');

  return [
    `ScamShield NG Heuristic Review`,
    `Risk Level: ${meta.label} (${result.riskScore}/100 heuristic score, not a probability)`,
    `Category: ${result.suspectedScamCategory}`,
    ``,
    `Summary: ${result.verdictSummary}`,
    topIndicators ? `\nKey warning signs:\n${topIndicators}` : '',
    topActions ? `\nSuggested next steps:\n${topActions}` : '',
    ``,
    `Note: Text-only assessment. Links were not opened and sender identity was not independently verified.`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function AnalysisReport({ result, onReset }: AnalysisReportProps) {
  const [activeTab, setActiveTab] = useState<ReportTab>('indicators');
  const [copied, setCopied] = useState(false);

  const meta = RISK_META[result.riskLevel];
  const { urls, phoneNumbers, currencyMentions, emailAddresses } = result.detectedArtifacts;
  const hasArtifacts =
    urls.length > 0 ||
    phoneNumbers.length > 0 ||
    currencyMentions.length > 0 ||
    emailAddresses.length > 0;

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(buildShareSummary(result));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard blocked in restricted context; ignore gracefully
    }
  }

  const tabs: { id: ReportTab; label: string; count?: number; icon: typeof AlertTriangle }[] = [
    {
      id: 'indicators',
      label: 'Indicators',
      count: result.suspiciousIndicators.length,
      icon: AlertTriangle,
    },
    {
      id: 'techniques',
      label: 'Techniques',
      count: result.scamTechniques.length,
      icon: Layers,
    },
    {
      id: 'actions',
      label: 'Actions',
      count: result.recommendedActions.length,
      icon: ListChecks,
    },
    {
      id: 'confidence',
      label: 'Confidence',
      icon: Info,
    },
  ];

  const formattedTime = (() => {
    try {
      return new Intl.DateTimeFormat('en-NG', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(result.analyzedAt));
    } catch {
      return '';
    }
  })();

  return (
    <div className="animate-panel-enter flex h-full flex-col rounded-xl border border-slate-400/16 bg-[#0b1526]">
      {/* Report Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-400/12 px-5 py-3.5 sm:px-6">
        <div className="flex items-center gap-2 text-xs text-slate-400 min-w-0">
          <span className="font-medium text-slate-200 whitespace-nowrap">Heuristic Assessment</span>
          <span aria-hidden="true">·</span>
          <span className="capitalize whitespace-nowrap">
            {result.channel === 'auto' ? 'Auto-detected' : result.channel}
          </span>
          {formattedTime && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums whitespace-nowrap">{formattedTime}</span>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-400/20 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800/70 transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#2dd4bf]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                <span>Copy summary</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-400/20 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800/70 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>New scan</span>
          </button>
        </div>
      </div>

      {/* Summary & Heuristic Gauge Header */}
      <div className="grid grid-cols-1 gap-6 border-b border-slate-400/12 p-5 sm:grid-cols-[204px_1fr] sm:items-center sm:p-6">
        <RiskGauge score={result.riskScore} level={result.riskLevel} />

        <div className="min-w-0 space-y-3">
          <p className="text-xs font-medium text-[#2dd4bf]">
            {result.suspectedScamCategory}
          </p>
          <h3 className="font-display text-xl font-semibold leading-snug text-white [text-wrap:balance]">
            {meta.label} — {meta.description}
          </h3>
          <p className="text-sm leading-relaxed text-slate-300">
            {result.verdictSummary}
          </p>
          <p className="text-xs leading-relaxed text-slate-400 pt-1 border-t border-slate-400/10">
            {result.heuristicNote}
          </p>
        </div>
      </div>

      {/* Passive Artifact Strip (Strictly inert non-clickable text) */}
      {hasArtifacts && (
        <div className="border-b border-slate-400/12 bg-[#08101f]/60 px-5 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-medium text-slate-300">
              Strings noticed in message text
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
              <Link2Off className="h-3.5 w-3.5 text-[#2dd4bf]" aria-hidden="true" />
              Links never opened · Unverified
            </span>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
            {urls.map((u) => (
              <span
                key={`url-${u}`}
                className="inline-flex items-center gap-1.5 font-mono text-amber-200/90 break-all"
                title="Inert text extracted from message. Never clicked or fetched."
              >
                <Link2Off className="h-3 w-3 shrink-0 text-amber-400/80" aria-hidden="true" />
                <span>{u}</span>
              </span>
            ))}
            {emailAddresses.map((e) => (
              <span
                key={`email-${e}`}
                className="inline-flex items-center gap-1.5 font-mono text-slate-300 break-all"
              >
                <Mail className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                <span>{e}</span>
              </span>
            ))}
            {phoneNumbers.map((p) => (
              <span
                key={`phone-${p}`}
                className="inline-flex items-center gap-1.5 font-mono text-slate-300 tabular-nums"
              >
                <Phone className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
                <span>{p}</span>
              </span>
            ))}
            {currencyMentions.map((c) => (
              <span
                key={`cur-${c}`}
                className="inline-flex items-center gap-1.5 font-mono text-[#60a5fa] tabular-nums"
              >
                <Banknote className="h-3 w-3 shrink-0 text-[#60a5fa]/80" aria-hidden="true" />
                <span>{c}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Segmented Interactive Tabs */}
      <div
        role="tablist"
        aria-label="Analysis breakdown"
        className="flex overflow-x-auto border-b border-slate-400/12 px-4 sm:px-6"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`relative inline-flex items-center gap-2 px-3.5 py-3 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] ${
                active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {tab.count}
                </span>
              )}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[2px] bg-[#2dd4bf]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel */}
      <div className="flex-1 p-5 sm:p-6 overflow-y-auto max-h-[460px]">
        {activeTab === 'indicators' && (
          <div className="animate-panel-enter divide-y divide-slate-400/12">
            {result.suspiciousIndicators.length === 0 ? (
              <div className="flex items-start gap-3 py-4 text-sm text-slate-300">
                <ShieldCheck className="h-5 w-5 shrink-0 text-[#2dd4bf] mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-white">No major suspicious indicators flagged</p>
                  <p className="mt-1 text-slate-400 leading-relaxed">
                    The wording did not show strong scam signals during this text-only check. Still confirm unexpected requests through an official channel before acting.
                  </p>
                </div>
              </div>
            ) : (
              result.suspiciousIndicators.map((indicator, idx) => {
                const sev = RISK_META[indicator.severity] ?? RISK_META.MEDIUM;
                return (
                  <div key={`${indicator.title}-${idx}`} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h4 className="font-display text-sm font-semibold text-white">
                        {indicator.title}
                      </h4>
                      <span className={`text-xs font-medium ${sev.textClass}`}>
                        {sev.label} signal
                      </span>
                    </div>
                    {indicator.evidenceQuote && (
                      <p className="mt-2 font-mono text-xs leading-relaxed text-slate-200 bg-[#060d1a] border border-slate-400/14 rounded-md px-3 py-2 break-words">
                        &ldquo;{indicator.evidenceQuote}&rdquo;
                      </p>
                    )}
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {indicator.explanation}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        )}

        {activeTab === 'techniques' && (
          <div className="animate-panel-enter divide-y divide-slate-400/12">
            {result.scamTechniques.length === 0 ? (
              <p className="py-4 text-sm leading-relaxed text-slate-300">
                No recognizable social-engineering or fraud techniques stood out in this message text.
              </p>
            ) : (
              result.scamTechniques.map((tech, idx) => (
                <div key={`${tech.name}-${idx}`} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <h4 className="font-display text-sm font-semibold text-white">
                    {String(idx + 1).padStart(2, '0')}. {tech.name}
                  </h4>
                  <p className="text-sm leading-relaxed text-slate-300">{tech.description}</p>
                  {tech.nigerianContext && (
                    <p className="text-xs leading-relaxed text-slate-400">
                      <span className="font-medium text-[#2dd4bf]">Local context: </span>
                      {tech.nigerianContext}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'actions' && (
          <div className="animate-panel-enter divide-y divide-slate-400/12">
            {result.recommendedActions.map((action, idx) => (
              <div key={`${action.step}-${idx}`} className="py-4 first:pt-0 last:pb-0 flex gap-3.5">
                <span className="font-mono text-xs font-medium text-slate-400 tabular-nums pt-0.5 shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <h4 className="font-display text-sm font-semibold text-white">
                      {action.step}
                    </h4>
                    <span className={`text-xs font-medium ${PRIORITY_COLOR[action.priority]}`}>
                      {PRIORITY_LABEL[action.priority]}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-300">{action.detail}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'confidence' && (
          <div className="animate-panel-enter space-y-5">
            <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-slate-400/12">
              <div>
                <h4 className="font-display text-sm font-semibold text-white">
                  Linguistic Assessment Confidence
                </h4>
                <p className="mt-0.5 text-xs text-slate-400">
                  Reflects how clear the text evidence is — not certainty about the sender.
                </p>
              </div>
              <span className="font-mono text-sm font-semibold text-[#60a5fa] shrink-0">
                {result.confidence.level}
              </span>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-slate-400">Why this confidence level</p>
              <p className="text-sm leading-relaxed text-slate-200">
                {result.confidence.explanation}
              </p>
            </div>

            <div className="space-y-1.5 rounded-lg border border-slate-400/16 bg-[#060d1a]/70 p-4">
              <p className="text-xs font-medium text-[#fbbf24]">Scope & verification limits</p>
              <p className="text-sm leading-relaxed text-slate-300">
                {result.confidence.limitations}
              </p>
            </div>

            <p className="text-xs leading-relaxed text-slate-400">
              ScamShield NG does not contact banks, telecoms, regulators, or external websites during a scan. Always verify independently using an official app, website you typed yourself, or published customer-care number.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
