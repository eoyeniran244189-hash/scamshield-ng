import type { SampleMessage } from '../types';

export const SAMPLE_MESSAGES: SampleMessage[] = [
  {
    id: 'bvn-freeze-sms',
    title: 'Urgent BVN & Account Freeze Alert',
    channel: 'sms',
    category: 'Banking & BVN',
    contextLine: 'SMS · Impersonating CBN compliance deadline',
    message:
      'ALERT: Due to the ongoing CBN BVN/NIN linkage audit, your bank account has been placed on temporary PND (Post No Debit). Update your BVN, ATM card PIN, and incoming OTP within 2 hours to avoid permanent closure. Complete verification now at https://bvn-security-check.example/update or call Compliance Desk on 0800 000 0142.',
  },
  {
    id: 'whatsapp-fx-investment',
    title: 'Guaranteed Weekly Naira / USDT Profit',
    channel: 'whatsapp',
    category: 'Investment',
    contextLine: 'WhatsApp · Group broadcast pitch',
    message:
      'Good evening everyone!! Don’t let inflation eat your savings. Join NaijaWealth Automated FX & USDT Pool today and earn 45% guaranteed return every 7 days. Deposit ₦50,000 and withdraw ₦72,500 straight to your bank account with zero risk. Only 6 slots left before Friday closing. Message Admin Chinedu on +234 800 000 0299 for the registration account details and proof videos.',
  },
  {
    id: 'whatsapp-hijack-loan',
    title: 'Urgent Emergency Transfer From a Contact',
    channel: 'whatsapp',
    category: 'Impersonation',
    contextLine: 'WhatsApp · Possible hijacked contact pattern',
    message:
      'Abeg I need urgent help right now, my mobile banking app just logged me out and I’m stranded at the clinic in Lekki. Can you quickly send ₦120,000 to this POS agent account: 0000000000 (FirstDemo Microfinance - Adeola K.)? I’ll refund ₦130,000 before 6pm when I reach home. Please don’t call me right now, my phone battery is on 2%.',
  },
  {
    id: 'customs-parcel-email',
    title: 'Held Package & Clearance Fee Demand',
    channel: 'email',
    category: 'Delivery & Grants',
    contextLine: 'Email · Unverified courier & customs notice',
    message:
      'From: clearance-notice@parcel-desk.example\nSubject: FINAL NOTICE: Unclaimed International Shipment #NG-48219\n\nDear Recipient, your parcel arriving at Murtala Muhammed International Airport is currently held pending unpaid customs demurrage of ₦18,500. Failure to settle within 24 hours will result in forfeiture. Pay immediately via card portal: https://pay-clearance-ng.example/invoice?ref=48219 and reply with your debit card verification code to release dispatch.',
  },
  {
    id: 'youth-grant-sms',
    title: 'Federal Empowerment Grant Shortlist',
    channel: 'sms',
    category: 'Delivery & Grants',
    contextLine: 'SMS · Unsolicited cash grant with processing fee',
    message:
      'Congratulations! Your phone number was randomly selected for the ₦250,000 Digital Youth Empowerment Grant. To receive instant disbursement today, pay a refundable ₦5,500 processing and verification fee and submit your NIN slip via https://grant-payout-portal.example/claim before midnight.',
  },
  {
    id: 'benign-control',
    title: 'Team Meeting Schedule Confirmation',
    channel: 'whatsapp',
    category: 'Low-Risk Control',
    contextLine: 'WhatsApp · Ordinary non-coercive message',
    message:
      'Hi Tolu, quick reminder that our product design review for the Ikeja branch is moved from 11:00 AM to 2:00 PM tomorrow in Conference Room B. Please bring the updated slide notes if you have them. Let me know if the new time clashes with your standup.',
  },
];

export const SAMPLE_CATEGORIES = [
  'All',
  'Banking & BVN',
  'Investment',
  'Impersonation',
  'Delivery & Grants',
  'Low-Risk Control',
] as const;

export const RISK_META = {
  LOW: {
    label: 'Low Risk',
    color: '#2dd4bf',
    trackBg: 'rgba(45, 212, 191, 0.14)',
    textClass: 'text-[#2dd4bf]',
    borderClass: 'border-[#14b8a6]/35',
    surfaceClass: 'bg-[#14b8a6]/10',
    description: 'Few or no typical scam indicators detected in wording.',
  },
  MEDIUM: {
    label: 'Medium Risk',
    color: '#f59e0b',
    trackBg: 'rgba(245, 158, 11, 0.14)',
    textClass: 'text-[#fbbf24]',
    borderClass: 'border-[#f59e0b]/35',
    surfaceClass: 'bg-[#f59e0b]/10',
    description: 'Some ambiguous or unusual cues; verify independently.',
  },
  HIGH: {
    label: 'High Risk',
    color: '#f97316',
    trackBg: 'rgba(249, 115, 22, 0.14)',
    textClass: 'text-[#fb923c]',
    borderClass: 'border-[#f97316]/35',
    surfaceClass: 'bg-[#f97316]/10',
    description: 'Multiple strong manipulation or fraud patterns observed.',
  },
  CRITICAL: {
    label: 'Critical Risk',
    color: '#ef4444',
    trackBg: 'rgba(239, 68, 68, 0.16)',
    textClass: 'text-[#f87171]',
    borderClass: 'border-[#ef4444]/40',
    surfaceClass: 'bg-[#ef4444]/10',
    description: 'Severe warning signs consistent with active fraud attempts.',
  },
} as const;
