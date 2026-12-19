const SAFETY_RULES = [
  {
    number: '01',
    title: 'Guard OTPs, PINs, and BVN',
    detail:
      'No legitimate bank staff, CBN official, or telecom representative will ever ask for your one-time password, card PIN, CVV, or mobile banking password by SMS, call, or WhatsApp.',
  },
  {
    number: '02',
    title: 'Verify through a separate channel',
    detail:
      'When a friend asks for urgent transfer help or a bank alert warns of account freeze, hang up or ignore the embedded link. Open your official banking app or call the saved number independently.',
  },
  {
    number: '03',
    title: 'Treat guaranteed returns as a red flag',
    detail:
      'Promises of fixed double-digit weekly returns with zero risk—especially through personal bank accounts, crypto wallets, or Telegram/WhatsApp groups—are hallmark Ponzi and advance-fee patterns.',
  },
  {
    number: '04',
    title: 'Report suspected fraud promptly',
    detail:
      'Contact your bank’s official fraud desk immediately if funds or credentials were exposed. In Nigeria, cyber-enabled financial fraud can also be reported to the EFCC or your bank’s dispute resolution channel.',
  },
];

export function SafetyGuide() {
  return (
    <section id="guide" className="scroll-mt-20 border-t border-slate-400/12 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#2dd4bf]">Everyday Verification Habits</p>
          <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
            Four checks before you click, reply, or transfer
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4 border-t border-slate-400/12 pt-8">
          {SAFETY_RULES.map((rule) => (
            <div key={rule.number} className="space-y-2.5">
              <span className="font-mono text-xs font-medium text-[#60a5fa] tabular-nums">
                {rule.number}
              </span>
              <h3 className="font-display text-base font-semibold text-white">
                {rule.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-400">{rule.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
