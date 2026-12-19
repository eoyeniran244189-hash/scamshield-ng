export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type MessageChannel = 'auto' | 'whatsapp' | 'sms' | 'email' | 'social';

export interface SuspiciousIndicator {
  title: string;
  severity: RiskLevel;
  evidenceQuote: string;
  explanation: string;
}

export interface ScamTechnique {
  name: string;
  description: string;
  nigerianContext: string;
}

export interface RecommendedAction {
  step: string;
  priority: 'IMMEDIATE' | 'VERIFY' | 'PREVENTIVE';
  detail: string;
}

export interface ConfidenceAssessment {
  level: 'LOW' | 'MEDIUM' | 'HIGH';
  explanation: string;
  limitations: string;
}

export interface DetectedArtifacts {
  urls: string[];
  phoneNumbers: string[];
  currencyMentions: string[];
  emailAddresses: string[];
}

export interface AnalysisResult {
  riskScore: number;
  riskLevel: RiskLevel;
  suspectedScamCategory: string;
  verdictSummary: string;
  heuristicNote: string;
  suspiciousIndicators: SuspiciousIndicator[];
  scamTechniques: ScamTechnique[];
  recommendedActions: RecommendedAction[];
  confidence: ConfidenceAssessment;
  detectedArtifacts: DetectedArtifacts;
  channel: MessageChannel;
  analyzedAt: string;
  messageLength: number;
}

export interface SampleMessage {
  id: string;
  title: string;
  channel: Exclude<MessageChannel, 'auto'>;
  category: 'Banking & BVN' | 'Investment' | 'Impersonation' | 'Delivery & Grants' | 'Low-Risk Control';
  contextLine: string;
  message: string;
}

export interface HistoryEntry {
  id: string;
  snippet: string;
  channel: MessageChannel;
  result: AnalysisResult;
}
