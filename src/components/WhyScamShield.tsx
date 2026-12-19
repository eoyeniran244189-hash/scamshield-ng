import { useState } from 'react';
import { Shield } from 'lucide-react';

const LAGOS_IMAGE_PATH = '/src/assets/images/nigeria_cyber_protection_1797691234498.jpg';

const PILLARS = [
  {
    index: '01',
    title: 'Grounded in everyday Nigerian contexts',
    body: 'Scam wording in Nigeria blends standard English, Pidgin phrases, and familiar references to BVN, NIN, PND alerts, POS agents, CBN notices, and WhatsApp group investments. ScamShield evaluates those patterns carefully without assuming every mention of a bank or regulator is fraudulent.',
  },
  {
    index: '02',
    title: 'Transparent reasoning instead of black-box labels',
    body: 'Rather than only flashing a warning, every scan quotes the exact phrases that raised concern, explains the underlying manipulation tactic, and clarifies what a text-only review cannot confirm—so users learn to recognize threats over time.',
  },
  {
    index: '03',
    title: 'Built for family WhatsApp groups and daily mobile banking',
    body: 'One-tap summary copying makes it easy to warn a parent, sibling, or colleague before they click a link, share an OTP, or approve an urgent transfer request from a compromised contact.',
  },
  {
    index: '04',
    title: 'Honest, link-safe protection by design',
    body: 'Submitted URLs are never fetched, opened, or rendered as clickable links—removing accidental click risk during inspection. Scores are clearly framed as heuristic estimates rather than verified sender checks.',
  },
];

export function WhyScamShield() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="why" className="scroll-mt-20 border-t border-slate-400/12 bg-[#081120] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          {/* Left: Lagos editorial visual */}
          <div className="lg:col-span-5 flex flex-col">
            <div className="relative overflow-hidden rounded-xl border border-slate-400/16 bg-[#0b1526] min-h-[260px] lg:h-full">
              {!imgFailed ? (
                <img
                  src={LAGOS_IMAGE_PATH}
                  alt="Modern glass office towers in Victoria Island, Lagos at twilight reflecting calm blue dusk light"
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0b182e] via-[#0f233f] to-[#0b2a2d] p-8 text-center">
                  <Shield className="h-12 w-12 text-[#2dd4bf]/70" aria-hidden="true" />
                  <p className="mt-3 font-display text-sm font-medium text-slate-300">
                    ScamShield NG
                  </p>
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060d1a]/88 via-[#060d1a]/25 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="text-xs font-medium text-[#2dd4bf]">Built for Nigeria&rsquo;s digital economy</p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200 max-w-md">
                  Helping everyday internet users pause, inspect suspicious wording, and verify through official channels before losing money or account access.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Editorial content */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#60a5fa]">Why ScamShield?</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
              Practical scam literacy for the messages Nigerians receive every day
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300 max-w-2xl">
              Online fraud succeeds in seconds of panic, excitement, or misplaced trust—whether it arrives as an SMS threatening account suspension, a WhatsApp pitch promising quick Naira returns, or an email demanding customs clearance. ScamShield NG slows that moment down with calm, structured analysis.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2 border-t border-slate-400/12 pt-8">
              {PILLARS.map((item) => (
                <div key={item.index} className="space-y-2">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-xs font-medium text-[#2dd4bf] tabular-nums">
                      {item.index}
                    </span>
                    <h3 className="font-display text-base font-semibold text-white">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-400">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
