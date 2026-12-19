import { useEffect, useRef, useState } from 'react';
import {
  Shield,
  ClipboardPaste,
  Trash2,
  ArrowRight,
  AlertCircle,
  Loader2,
  Link2Off,
  History,
  X,
} from 'lucide-react';
import { Header } from './components/Header';
import { AnalysisReport } from './components/AnalysisReport';
import { SampleLibrary } from './components/SampleLibrary';
import { WhyScamShield } from './components/WhyScamShield';
import { SafetyGuide } from './components/SafetyGuide';
import { RISK_META, SAMPLE_MESSAGES } from './data/samples';
import type { AnalysisResult, HistoryEntry, MessageChannel, SampleMessage } from './types';

const HERO_EMBLEM_PATH = '/src/assets/images/scamshield_hero_emblem_1797691236252.jpg';
const HISTORY_STORAGE_KEY = 'scamshield_ng_history_v1';
const MAX_MESSAGE_LENGTH = 6000;
const MIN_MESSAGE_LENGTH = 10;

const CHANNELS: { id: MessageChannel; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'sms', label: 'SMS' },
  { id: 'email', label: 'Email' },
  { id: 'social', label: 'Social DM' },
];

const EVALUATION_AREAS = [
  'Urgency, threat, and deadline pressure cues',
  'Impersonation of banks, regulators, or known contacts',
  'Requests for OTPs, PINs, BVN, NIN, or advance fees',
  'Unrealistic investment profits and off-platform redirects',
];

function loadHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState<MessageChannel>('auto');
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());
  const [emblemFailed, setEmblemFailed] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const resultPaneRef = useRef<HTMLDivElement>(null);
  const analyzerSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 8)));
    } catch {
      // Storage unavailable; ignore gracefully
    }
  }, [history]);

  function scrollToAnalyzer(focusInput = true) {
    analyzerSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (focusInput) {
      window.setTimeout(() => textareaRef.current?.focus({ preventScroll: true }), 350);
    }
  }

  function handleSelectSample(sample: SampleMessage) {
    setMessage(sample.message);
    setChannel(sample.channel);
    setActiveSampleId(sample.id);
    setErrorMessage(null);
    scrollToAnalyzer(false);
    // Keep any previous result clear only if user hasn't run this sample yet
    if (status === 'error') {
      setStatus('idle');
    }
  }

  async function handlePasteClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setMessage(text.slice(0, MAX_MESSAGE_LENGTH));
        setActiveSampleId(null);
        setErrorMessage(null);
      }
    } catch {
      setErrorMessage('Clipboard access was blocked by the browser. Please paste manually with Ctrl+V or Cmd+V.');
    }
  }

  function handleClearInput() {
    setMessage('');
    setActiveSampleId(null);
    setErrorMessage(null);
    if (status === 'error') setStatus('idle');
    textareaRef.current?.focus();
  }

  function handleResetResult() {
    setStatus('idle');
    setResult(null);
    setErrorMessage(null);
    textareaRef.current?.focus();
  }

  async function handleAnalyze(e?: React.FormEvent) {
    if (e) e.preventDefault();

    const trimmed = message.trim();
    if (trimmed.length < MIN_MESSAGE_LENGTH) {
      setErrorMessage(
        `Please paste at least ${MIN_MESSAGE_LENGTH} characters of a message so ScamShield can inspect it properly.`
      );
      setStatus('error');
      return;
    }
    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setErrorMessage(`Please shorten the message to ${MAX_MESSAGE_LENGTH} characters or fewer.`);
      setStatus('error');
      return;
    }

    setStatus('loading');
    setErrorMessage(null);

    if (window.innerWidth < 1024) {
      window.setTimeout(() => {
        resultPaneRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    }

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, channel }),
      });

      const payload = (await response.json().catch(() => null)) as
        | (AnalysisResult & { error?: string })
        | null;

      if (!response.ok || !payload || typeof payload.riskScore !== 'number') {
        const msg =
          payload?.error ||
          'Unable to complete analysis right now. Please check your connection and try again.';
        setErrorMessage(msg);
        setStatus('error');
        return;
      }

      setResult(payload);
      setStatus('success');

      const entry: HistoryEntry = {
        id: `${Date.now()}`,
        snippet: trimmed.replace(/\s+/g, ' ').slice(0, 88),
        channel,
        result: payload,
      };
      setHistory((prev) => [entry, ...prev].slice(0, 8));
    } catch {
      setErrorMessage(
        'Network error while reaching the analysis server. Please check your connection and retry.'
      );
      setStatus('error');
    }
  }

  function handleRestoreHistory(entry: HistoryEntry) {
    setResult(entry.result);
    setChannel(entry.channel);
    setStatus('success');
    setErrorMessage(null);
    scrollToAnalyzer(false);
  }

  function handleClearHistory() {
    setHistory([]);
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  const quickSamples = SAMPLE_MESSAGES.slice(0, 3);
  const charCount = message.length;
  const isOverLimit = charCount > MAX_MESSAGE_LENGTH;

  return (
    <div id="top" className="min-h-screen bg-[#060d1a] text-[#e8eef7]">
      <Header onJumpToAnalyzer={() => scrollToAnalyzer(true)} />

      <main>
        {/* Hero + Interactive Analyzer Workspace */}
        <section
          ref={analyzerSectionRef}
          id="analyzer"
          className="relative scroll-mt-16 overflow-x-clip cyber-grid-surface hero-ambient"
        >
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
            {/* Editorial Headline Row */}
            <div className="max-w-3xl">
              <p className="text-xs font-medium text-[#2dd4bf]">
                Nigerian Message &amp; Phishing Risk Analyzer
              </p>
              <h1 className="mt-2.5 font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-bold leading-[1.12] tracking-tight text-white [text-wrap:balance]">
                Inspect suspicious messages before you click, reply, or transfer.
              </h1>
              <p className="mt-3.5 text-base leading-relaxed text-slate-300 max-w-2xl">
                Paste any suspicious WhatsApp chat, SMS alert, email, or investment pitch to receive a structured heuristic risk score, quoted warning signs, and practical next steps tailored to Nigeria.
              </p>
            </div>

            {/* Primary Split Workspace */}
            <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
              {/* Left Column: Input Workbench */}
              <div className="lg:col-span-5 flex flex-col">
                <form
                  onSubmit={handleAnalyze}
                  className="flex h-full flex-col rounded-xl border border-slate-400/16 bg-[#0b1526] p-5 sm:p-6"
                >
                  {/* Channel Selector */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label
                      htmlFor="message-input"
                      className="font-display text-sm font-semibold text-white"
                    >
                      Suspicious message
                    </label>
                    <div
                      role="group"
                      aria-label="Message channel"
                      className="flex flex-wrap gap-1"
                    >
                      {CHANNELS.map((item) => {
                        const active = channel === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setChannel(item.id)}
                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] ${
                              active
                                ? 'bg-[#1e3a8a]/80 text-[#93c5fd] border border-[#3b82f6]/45'
                                : 'text-slate-400 hover:text-slate-200 border border-transparent'
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Textarea */}
                  <div className="mt-3.5 flex-1 flex flex-col">
                    <textarea
                      ref={textareaRef}
                      id="message-input"
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (activeSampleId) setActiveSampleId(null);
                        if (errorMessage && status !== 'loading') setErrorMessage(null);
                      }}
                      placeholder="Paste a suspicious WhatsApp message, bank/BVN SMS alert, email, or investment pitch here. Do not share real passwords or OTP codes."
                      rows={9}
                      className="min-h-[210px] w-full flex-1 resize-y rounded-lg border border-slate-400/18 bg-[#060d1a] px-4 py-3 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-[#3b82f6] focus:outline-none focus:ring-1 focus:ring-[#3b82f6] transition-colors"
                    />

                    {/* Utility Toolbar */}
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={handlePasteClipboard}
                          className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Paste</span>
                        </button>
                        {message.length > 0 && (
                          <button
                            type="button"
                            onClick={handleClearInput}
                            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Clear</span>
                          </button>
                        )}
                      </div>
                      <span
                        className={`font-mono tabular-nums ${
                          isOverLimit ? 'text-[#f87171]' : 'text-slate-400'
                        }`}
                      >
                        {charCount.toLocaleString()} / {MAX_MESSAGE_LENGTH.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Quick Demo Picks */}
                  <div className="mt-5 pt-4 border-t border-slate-400/12">
                    <p className="text-xs text-slate-400">Quick demo examples:</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {quickSamples.map((sample) => (
                        <button
                          key={sample.id}
                          type="button"
                          onClick={() => handleSelectSample(sample)}
                          className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] ${
                            activeSampleId === sample.id
                              ? 'border-[#2dd4bf]/60 bg-[#14b8a6]/12 text-[#2dd4bf]'
                              : 'border-slate-400/16 bg-[#060d1a]/70 text-slate-300 hover:border-slate-400/35 hover:text-white'
                          }`}
                        >
                          {sample.category}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Primary Submit Button */}
                  <button
                    type="submit"
                    disabled={status === 'loading' || isOverLimit}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#2563eb] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.99] transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60a5fa] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1526]"
                  >
                    {status === 'loading' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Analyzing message...</span>
                      </>
                    ) : (
                      <>
                        <span>Analyze with Gemini</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>

                  {/* Honest safety notice */}
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400 text-center">
                    <Link2Off className="h-3.5 w-3.5 shrink-0 text-[#2dd4bf]" aria-hidden="true" />
                    <span>Links are never opened. Senders are not independently verified.</span>
                  </p>
                </form>
              </div>

              {/* Right Column: Dynamic Analysis Output */}
              <div ref={resultPaneRef} className="lg:col-span-7 flex flex-col min-h-[420px]">
                {status === 'idle' && (
                  <div className="flex h-full flex-col justify-between rounded-xl border border-slate-400/16 bg-[#0b1526] p-6 sm:p-8">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-[1fr_180px] sm:items-center">
                      <div>
                        <p className="text-xs font-medium text-[#60a5fa]">Ready to inspect</p>
                        <h2 className="mt-2 font-display text-xl sm:text-2xl font-semibold text-white [text-wrap:balance]">
                          Structured risk analysis in seconds
                        </h2>
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                          Paste a message on the left or pick a demo scenario. ScamShield evaluates wording through a secure server-side Gemini call and returns a transparent 0–100 heuristic score.
                        </p>
                      </div>

                      <div className="mx-auto sm:mx-0 w-36 sm:w-44 aspect-square overflow-hidden rounded-xl border border-slate-400/14 bg-[#060d1a] shrink-0">
                        {!emblemFailed ? (
                          <img
                            src={HERO_EMBLEM_PATH}
                            alt="Faceted dark sapphire geometric security shield representing ScamShield NG"
                            referrerPolicy="no-referrer"
                            onError={() => setEmblemFailed(true)}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0b182e] to-[#0a2530]">
                            <Shield className="h-14 w-14 text-[#2dd4bf]/80" aria-hidden="true" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-8 border-t border-slate-400/12 pt-6">
                      <p className="text-xs font-medium text-slate-400">
                        What each review examines
                      </p>
                      <ul className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {EVALUATION_AREAS.map((area, idx) => (
                          <li key={area} className="flex items-start gap-2.5 text-sm text-slate-300">
                            <span className="font-mono text-xs text-[#2dd4bf] pt-0.5 tabular-nums shrink-0">
                              0{idx + 1}
                            </span>
                            <span className="leading-snug">{area}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-slate-400/12 pt-5 text-xs text-slate-400">
                      <span>Classifications: Low · Medium · High · Critical</span>
                      <span>Never store real PINs or OTPs</span>
                    </div>
                  </div>
                )}

                {status === 'loading' && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex h-full flex-col justify-between rounded-xl border border-slate-400/16 bg-[#0b1526] p-6 sm:p-8"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <Loader2 className="h-5 w-5 animate-spin text-[#2dd4bf]" aria-hidden="true" />
                        <p className="font-display text-lg font-semibold text-white">
                          Evaluating message wording with Gemini
                        </p>
                      </div>
                      <p className="mt-2 text-sm text-slate-400">
                        Analyzing text patterns server-side without opening links or contacting external senders.
                      </p>

                      {/* Smooth compositor sweep bar */}
                      <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-slate-800">
                        <div className="animate-scan-sweep h-full w-2/5 rounded-full bg-gradient-to-r from-[#2563eb] via-[#2dd4bf] to-[#2563eb]" />
                      </div>
                    </div>

                    {/* Geometry-matched skeleton placeholders */}
                    <div className="my-8 grid grid-cols-1 gap-6 sm:grid-cols-[190px_1fr] sm:items-center">
                      <div className="mx-auto h-44 w-44 rounded-full border border-slate-400/10 bg-[#060d1a]/70" />
                      <div className="space-y-3">
                        <div className="h-3 w-36 rounded bg-slate-800/90" />
                        <div className="h-6 w-4/5 rounded bg-slate-800/90" />
                        <div className="h-4 w-full rounded bg-slate-800/60" />
                        <div className="h-4 w-3/4 rounded bg-slate-800/60" />
                      </div>
                    </div>

                    <div className="space-y-3 border-t border-slate-400/12 pt-5">
                      <div className="h-4 w-1/3 rounded bg-slate-800/70" />
                      <div className="h-12 w-full rounded-lg bg-[#060d1a]/70 border border-slate-400/10" />
                    </div>
                  </div>
                )}

                {status === 'error' && (
                  <div
                    role="alert"
                    className="flex h-full flex-col justify-center rounded-xl border border-[#ef4444]/35 bg-[#0b1526] p-6 sm:p-8"
                  >
                    <div className="flex items-start gap-3.5">
                      <AlertCircle className="h-5 w-5 shrink-0 text-[#f87171] mt-0.5" aria-hidden="true" />
                      <div className="space-y-2">
                        <h2 className="font-display text-lg font-semibold text-white">
                          Analysis could not be completed
                        </h2>
                        <p className="text-sm leading-relaxed text-slate-300">
                          {errorMessage || 'An unexpected error occurred while contacting the analysis service.'}
                        </p>
                        <p className="text-xs text-slate-400 pt-1">
                          ScamShield NG never displays fabricated scores when the live Gemini service is unavailable.
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 flex flex-wrap gap-3 pl-8">
                      <button
                        type="button"
                        onClick={() => handleAnalyze()}
                        className="rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-medium text-white hover:bg-[#1d4ed8] transition-colors cursor-pointer"
                      >
                        Try again
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatus('idle')}
                        className="rounded-lg border border-slate-400/20 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800/70 transition-colors cursor-pointer"
                      >
                        Back to overview
                      </button>
                    </div>
                  </div>
                )}

                {status === 'success' && result && (
                  <AnalysisReport result={result} onReset={handleResetResult} />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Local Session History (shown only after at least 1 real scan) */}
        {history.length > 0 && (
          <section className="border-t border-slate-400/12 bg-[#070f1d] py-10">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
                  <History className="h-4 w-4 text-[#2dd4bf]" aria-hidden="true" />
                  <span>Recent scans in this browser</span>
                  <span className="font-mono text-xs text-slate-400 tabular-nums">
                    ({history.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear history</span>
                </button>
              </div>

              <div className="mt-4 overflow-x-auto rounded-xl border border-slate-400/14 bg-[#0b1526]">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-400/12 text-xs text-slate-400">
                      <th className="px-4 py-2.5 font-medium">Excerpt</th>
                      <th className="px-4 py-2.5 font-medium">Category</th>
                      <th className="px-4 py-2.5 font-medium">Level</th>
                      <th className="px-4 py-2.5 font-medium text-right">Heuristic</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-400/10">
                    {history.map((entry) => {
                      const meta = RISK_META[entry.result.riskLevel];
                      return (
                        <tr
                          key={entry.id}
                          onClick={() => handleRestoreHistory(entry)}
                          className="cursor-pointer hover:bg-slate-800/45 transition-colors"
                        >
                          <td className="max-w-[290px] truncate px-4 py-2.5 text-slate-200">
                            {entry.snippet}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-slate-400 whitespace-nowrap">
                            {entry.result.suspectedScamCategory}
                          </td>
                          <td className={`px-4 py-2.5 text-xs font-medium whitespace-nowrap ${meta.textClass}`}>
                            {meta.label}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono text-xs text-slate-200 tabular-nums">
                            {entry.result.riskScore}/100
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        <SampleLibrary
          activeSampleId={activeSampleId}
          onSelectSample={handleSelectSample}
        />

        <WhyScamShield />

        <SafetyGuide />
      </main>

      <footer className="border-t border-slate-400/12 bg-[#050b16] py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1">
            <p className="font-display text-sm font-semibold text-white">ScamShield NG</p>
            <p className="text-xs leading-relaxed text-slate-400 max-w-lg">
              Heuristic text analysis only. Submitted messages are not stored on the server, links are never opened, and sender identities are not independently verified.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-6 text-xs text-slate-400">
            <a href="#analyzer" className="hover:text-white transition-colors whitespace-nowrap">
              Analyzer
            </a>
            <a href="#samples" className="hover:text-white transition-colors whitespace-nowrap">
              Samples
            </a>
            <a href="#why" className="hover:text-white transition-colors whitespace-nowrap">
              Why ScamShield
            </a>
            <a href="#guide" className="hover:text-white transition-colors whitespace-nowrap">
              Safety Guide
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
