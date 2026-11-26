export type Speaker = 'consultant' | 'client';

export type PlatformId = 'feishu' | 'dingtalk' | 'wecom';

export type TabId =
  | 'overview'
  | 'analytics'
  | 'doctor'
  | 'consultant'
  | 'followup'
  | 'quality';

export type SemanticTagType = 'alert' | 'insight' | 'objection' | 'deal';

export interface TranscriptLine {
  id: string;
  timeSec: number;
  timeLabel: string;
  speaker: Speaker;
  text: string;
  chapterId: string;
  semanticTag?: {
    label: string;
    type: SemanticTagType;
  };
}

export interface ChapterItem {
  id: string;
  timeSec: number;
  timeLabel: string;
  title: string;
  summary: string;
  durationMin: number;
}

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  subLabel: string;
  trend: string;
  accent: 'rose' | 'amber' | 'teal' | 'emerald';
  sparkline: { idx: number; val: number }[];
}

export interface SentimentTrustPoint {
  timeLabel: string;
  timeSec: number;
  sentiment: number;
  trust: number;
  stage: string;
  eventTitle?: string;
  eventDesc?: string;
  transcriptId?: string;
}

export interface SankeyNode {
  id: string;
  col: 0 | 1 | 2;
  label: string;
  subLabel: string;
  amountLabel: string;
  color: string;
  detail: string;
  transcriptId?: string;
}

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
  label: string;
}

export interface RadarPoint {
  dimension: string;
  client: number;
  benchmark: number;
  note: string;
}

export interface QuadrantBubble {
  id: string;
  name: string;
  shortName: string;
  department: '皮肤科' | '注射科' | '光电联合';
  x: number; // 0-100: 信任门槛（确定性 -> 非确定性）
  y: number; // 0-100: 客单毛利与长期价值
  freq: number; // 预期年复购频次（决定气泡大小）
  priceLabel: string;
  status: 'closed' | 'pipeline';
  timing: string;
  logic: string;
  transcriptId?: string;
}

export interface LtvForecastPoint {
  month: string;
  aiSop: number;
  traditional: number;
  milestone?: string;
}

export interface FollowUpStep {
  id: string;
  dayLabel: string;
  title: string;
  scheduledDate: string;
  status: 'completed' | 'due' | 'upcoming';
  goal: string;
  privacyWarning: string;
  wechatScript: string;
  anxietyTip: string;
  completedNote?: string;
  completedAt?: string;
  linkedTaskId?: string;
}

export interface SyncTaskItem {
  id: string;
  role: '医生' | '客服' | '顾问';
  roleBadge: string;
  assignee: string;
  title: string;
  dueLabel: string;
  priority: 'high' | 'medium';
  summary: string;
  privacyNote?: string;
  selected: boolean;
  dispatchedPlatforms: PlatformId[];
  acknowledged?: boolean;
}

export interface CrmFieldMapping {
  id: string;
  module: string;
  aiField: string;
  crmTableField: string;
  value: string;
  isCritical?: boolean;
  checked: boolean;
}

export interface ConsultCaseData {
  id: string;
  meta: {
    clientName: string;
    age: number;
    occupation: string;
    clientLevel: string;
    aestheticStyle: string;
    deviceId: string;
    recordDate: string;
    durationLabel: string;
    durationSec: number;
    consultantName: string;
    doctorName: string;
    csName: string;
    closedAmount: number;
    pipelineAmount: number;
    trustScore: number;
    qualityScore: number;
  };
  tags: string[];
  executiveSummary: string;
  aiInsights: {
    id: string;
    title: string;
    tag: string;
    content: string;
    transcriptId: string;
    timeLabel: string;
  }[];
  chapters: ChapterItem[];
  transcript: TranscriptLine[];
  doctorDelivery: {
    redLines: {
      id: string;
      level: 'critical' | 'warning';
      title: string;
      detail: string;
      actionRequired: string;
      transcriptId: string;
      timeLabel: string;
    }[];
    layers: {
      layer: '骨相支撑层' | '肉相容量/肌肉层' | '皮相肤质层';
      objectiveIssue: string;
      clientFocus: string;
      todayAction: string;
      materialLogic: string;
    }[];
    treatmentPrinciples: {
      title: string;
      desc: string;
    }[];
    executionSpecs: {
      item: string;
      dept: string;
      points: string;
      materialPhysics: string;
      safetyNote: string;
    }[];
  };
  consultantReview: {
    implicitProfile: {
      label: string;
      value: string;
      transcriptId: string;
      timeLabel: string;
    }[];
    closedDeals: {
      name: string;
      dept: string;
      category: string;
      amount: number;
      roleInStrategy: string;
      transcriptId: string;
      timeLabel: string;
    }[];
    pipelineDeals: {
      name: string;
      dept: string;
      category: string;
      potentialAmount: number;
      objectionReason: string;
      nextTrigger: string;
      transcriptId: string;
      timeLabel: string;
    }[];
    coachStrengths: string[];
    coachImprovements: string[];
    nextFollowUpPitch: string;
  };
  qualityAudit: {
    complianceItems: {
      label: string;
      status: 'pass' | 'attention';
      detail: string;
      transcriptId?: string;
    }[];
    deptSynergyRatio: string;
    ltvPredictionSummary: string;
  };
  clientProposal: {
    salutation: string;
    aestheticPhilosophy: string;
    todayPlanSummary: {
      name: string;
      purpose: string;
      recovery: string;
    }[];
    careCalendar: {
      phase: string;
      tip: string;
    }[];
  };
  analytics: {
    kpis: KpiMetric[];
    talkRatio: { name: string; value: number; color: string }[];
    stageDurations: { name: string; minutes: number; color: string }[];
    deptMix: {
      category: string;
      skin: number;
      injection: number;
    }[];
    certaintySplit: {
      type: string;
      amount: number;
      count: number;
      color: string;
    }[];
    sentimentTrustSeries: SentimentTrustPoint[];
    sankeyNodes: SankeyNode[];
    sankeyLinks: SankeyLink[];
    radarSeries: RadarPoint[];
    quadrantBubbles: QuadrantBubble[];
    ltvForecast: LtvForecastPoint[];
  };
  followUpSteps: FollowUpStep[];
  crmMappings: CrmFieldMapping[];
  syncTasks: SyncTaskItem[];
}
