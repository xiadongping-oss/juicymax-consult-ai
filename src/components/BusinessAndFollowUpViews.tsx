import React, { useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Award,
  AlertCircle,
  Copy,
  Check,
  ShieldCheck,
  Printer,
  Send,
  CalendarHeart,
  Briefcase,
  Lock,
} from 'lucide-react';
import { ConsultCaseData, FollowUpStep } from '../types';

interface ConsultantReviewViewProps {
  data: ConsultCaseData;
  onJumpToTranscript: (transcriptId: string) => void;
  onCopyText: (text: string, label: string) => void;
}

export const ConsultantReviewView: React.FC<ConsultantReviewViewProps> = ({
  data,
  onJumpToTranscript,
  onCopyText,
}) => {
  const { consultantReview, meta } = data;

  return (
    <div className="space-y-5 pb-8">
      {/* 极简纯白抬头卡 */}
      <section className="ui-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-neutral-500 mb-1">
            <Briefcase className="w-3.5 h-3.5 text-[#D44D70]" />
            面诊顾问（{meta.consultantName}） · 销售教练复盘
          </div>
          <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
            隐性心理画像 · 商机漏斗与升单路线
          </h2>
        </div>
        <div className="flex items-center gap-2.5 text-xs shrink-0">
          <div className="px-3 py-1.5 rounded-[10px] bg-neutral-100 text-neutral-800">
            本次实收 <span className="font-mono font-semibold">¥{meta.closedAmount.toLocaleString()}</span>
          </div>
          <div className="px-3 py-1.5 rounded-[10px] bg-[#FADEE4]/60 text-[#171413]">
            跟进池 <span className="font-mono font-semibold">¥{meta.pipelineAmount.toLocaleString()}</span>
          </div>
        </div>
      </section>

      {/* 隐性心理画像 */}
      <section className="ui-card p-5 sm:p-6">
        <h3 className="text-sm font-semibold text-neutral-950 mb-3.5">
          客户隐性动机与心理决策密码
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {consultantReview.implicitProfile.map((item) => (
            <div
              key={item.label}
              className="p-3.5 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/70 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-xs font-medium text-neutral-900">{item.label}</span>
                <button
                  onClick={() => onJumpToTranscript(item.transcriptId)}
                  className="text-[11px] font-mono text-[#D44D70] hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  {item.timeLabel} <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>
              <p className="text-xs text-neutral-600 leading-relaxed">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 双栏品项漏斗 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="ui-card p-5">
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-sm font-semibold text-neutral-950 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              本次已成单（确定性建信）
            </h3>
            <span className="text-sm font-semibold text-neutral-900 font-mono">
              ¥{meta.closedAmount.toLocaleString()}
            </span>
          </div>
          <div className="space-y-3">
            {consultantReview.closedDeals.map((d) => (
              <div
                key={d.name}
                className="p-3.5 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/70 text-xs space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium text-neutral-900">{d.name}</span>
                  <span className="font-mono font-semibold text-neutral-900 shrink-0">
                    ¥{d.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-neutral-500">
                    {d.dept} · {d.category}
                  </span>
                  <button
                    onClick={() => onJumpToTranscript(d.transcriptId)}
                    className="font-mono text-[#D44D70] hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    {d.timeLabel} <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
                <p className="text-neutral-600 leading-relaxed">{d.roleInStrategy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="ui-card p-5">
          <div className="flex items-center justify-between mb-3.5">
            <h3 className="text-sm font-semibold text-neutral-950 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#D44D70]" />
              跟进池商机（非确定性高利）
            </h3>
            <span className="text-sm font-semibold text-[#D44D70] font-mono">
              ¥{meta.pipelineAmount.toLocaleString()}
            </span>
          </div>
          <div className="space-y-3">
            {consultantReview.pipelineDeals.map((d) => (
              <div
                key={d.name}
                className="p-3.5 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/70 text-xs space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-medium text-neutral-900">{d.name}</span>
                  <span className="font-mono font-semibold text-[#D44D70] shrink-0">
                    ¥{d.potentialAmount.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-neutral-500">
                    {d.dept} · {d.category}
                  </span>
                  <button
                    onClick={() => onJumpToTranscript(d.transcriptId)}
                    className="font-mono text-[#D44D70] hover:underline flex items-center gap-0.5 cursor-pointer"
                  >
                    {d.timeLabel} <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
                <p className="text-neutral-600">未成交原因：{d.objectionReason}</p>
                <p className="text-neutral-800 bg-white p-2.5 rounded-[8px] border border-neutral-200/70">
                  下次突破口：{d.nextTrigger}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* AI 销售教练点评 */}
      <section className="ui-card p-5 sm:p-6 space-y-4">
        <h3 className="text-sm font-semibold text-neutral-950 flex items-center gap-2">
          <Award className="w-4 h-4 text-[#D44D70]" />
          AI 销售教练点评 & T+30 升单话术
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/70 space-y-2">
            <div className="font-medium text-neutral-900 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              本次高分亮点
            </div>
            <ul className="space-y-2 text-neutral-600 leading-relaxed list-disc pl-4">
              {consultantReview.coachStrengths.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/70 space-y-2">
            <div className="font-medium text-neutral-900 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              可进一步优化点
            </div>
            <ul className="space-y-2 text-neutral-600 leading-relaxed list-disc pl-4">
              {consultantReview.coachImprovements.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="p-4 rounded-[12px] bg-[#FFF8FA] border border-[#FADEE4]">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-medium text-neutral-900">
              推荐 T+30 复诊升单私信话术
            </span>
            <button
              onClick={() => onCopyText(consultantReview.nextFollowUpPitch, '复诊升单话术')}
              className="ui-btn-secondary px-2.5 py-1 text-[11px] flex items-center gap-1 cursor-pointer"
            >
              <Copy className="w-3 h-3 text-[#D44D70]" /> 复制话术
            </button>
          </div>
          <p className="text-xs text-neutral-700 leading-relaxed">
            {consultantReview.nextFollowUpPitch}
          </p>
        </div>
      </section>
    </div>
  );
};

interface FollowUpCenterViewProps {
  clientName: string;
  csName: string;
  steps: FollowUpStep[];
  onCompleteStep: (stepId: string, note: string) => void;
  onCopyText: (text: string, label: string) => void;
  onOpenDispatchTask: () => void;
}

export const FollowUpCenterView: React.FC<FollowUpCenterViewProps> = ({
  clientName,
  csName,
  steps,
  onCompleteStep,
  onCopyText,
  onOpenDispatchTask,
}) => {
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [expandedTips, setExpandedTips] = useState<Record<string, boolean>>({});
  const [copiedStepId, setCopiedStepId] = useState<string | null>(null);

  const completedCount = steps.filter((s) => s.status === 'completed').length;
  const progressPct = Math.round((completedCount / steps.length) * 100);

  return (
    <div className="space-y-5 pb-8">
      {/* 极简抬头与闭环进度卡 */}
      <section className="ui-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] text-neutral-500 mb-1">
              <CalendarHeart className="w-3.5 h-3.5 text-[#D44D70]" />
              客服与私域运营（{csName}）
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
              {clientName} · 全周期回访 SOP 与对比照升单
            </h2>
          </div>

          <button
            onClick={onOpenDispatchTask}
            className="ui-btn-primary px-4 py-2 text-xs flex items-center gap-1.5 shrink-0 cursor-pointer self-start sm:self-center"
          >
            <Send className="w-3.5 h-3.5 text-[#FADEE4]" />
            同步至飞书/钉钉/企微
          </button>
        </div>

        <div className="p-3.5 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/70">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-neutral-600">
              回访闭环进度：<span className="font-medium text-neutral-950">{completedCount}</span> / {steps.length} 阶段
            </span>
            <span className="font-mono text-[#D44D70] font-medium">{progressPct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-neutral-200/80 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#171413] to-[#D44D70] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </section>

      {/* 5阶段交互时间轴 */}
      <div className="space-y-4">
        {steps.map((step) => {
          const isCompleted = step.status === 'completed';
          const isDue = step.status === 'due';
          const noteVal = draftNotes[step.id] ?? '';

          return (
            <section
              key={step.id}
              className={`ui-card p-5 transition-all ${
                isDue ? 'border-l-[3px] border-l-[#D44D70]' : ''
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2.5 py-0.5 rounded-[8px] text-xs font-medium ${
                      isCompleted
                        ? 'bg-emerald-50 text-emerald-700'
                        : isDue
                        ? 'bg-[#171413] text-[#FADEE4]'
                        : 'bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    {step.dayLabel}
                  </span>
                  <h3 className="text-[14.5px] font-medium text-neutral-950">
                    {step.title}
                  </h3>
                  {isDue && (
                    <span className="px-2 py-0.5 rounded-full bg-[#FADEE4]/70 text-[#171413] text-[10px] font-medium">
                      今日待回访
                    </span>
                  )}
                  {isCompleted && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> 已完成
                    </span>
                  )}
                </div>
                <span className="text-xs font-mono text-neutral-400">
                  {step.scheduledDate}
                </span>
              </div>

              <p className="text-xs text-neutral-600 mb-3 leading-relaxed">
                目标：{step.goal}
              </p>

              {/* 隐私红线 */}
              <div className="p-2.5 rounded-[10px] bg-red-50/60 border border-red-100 text-xs text-red-800 flex items-start gap-2 mb-3">
                <Lock className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                <span>防踩坑红线：{step.privacyWarning}</span>
              </div>

              {/* 微信话术 */}
              <div className="p-3.5 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/70 mb-3">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-medium text-neutral-800">
                    专属微信 1v1 话术
                  </span>
                  <button
                    onClick={() => {
                      onCopyText(step.wechatScript, `${step.dayLabel} 回访话术`);
                      setCopiedStepId(step.id);
                      setTimeout(() => setCopiedStepId(null), 1800);
                    }}
                    className="ui-btn-secondary px-2.5 py-1 text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    {copiedStepId === step.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" /> 已复制
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-[#D44D70]" /> 一键复制发微信
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs leading-relaxed text-neutral-700">{step.wechatScript}</p>
              </div>

              {/* 焦虑应对 */}
              <div className="mb-3">
                <button
                  onClick={() =>
                    setExpandedTips((prev) => ({ ...prev, [step.id]: !prev[step.id] }))
                  }
                  className="text-[11px] text-neutral-500 hover:text-neutral-900 underline cursor-pointer"
                >
                  {expandedTips[step.id] ? '收起焦虑应对锦囊 ▲' : '展开常见焦虑应对锦囊 ▼'}
                </button>
                {expandedTips[step.id] && (
                  <div className="mt-2 p-3 rounded-[10px] bg-[#FFF8FA] border border-[#FADEE4] text-xs text-neutral-700 leading-relaxed">
                    {step.anxietyTip}
                  </div>
                )}
              </div>

              {/* 完成记录 / 现场打卡 */}
              {isCompleted ? (
                <div className="p-3 rounded-[10px] bg-emerald-50/50 border border-emerald-200/70 text-xs text-neutral-800">
                  <div className="flex items-center justify-between text-[11px] text-emerald-700 mb-1">
                    <span>回访实录存档</span>
                    <span className="font-mono">{step.completedAt}</span>
                  </div>
                  <p>{step.completedNote}</p>
                </div>
              ) : (
                <div className="pt-3 border-t border-neutral-100 flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={noteVal}
                    onChange={(e) =>
                      setDraftNotes((prev) => ({ ...prev, [step.id]: e.target.value }))
                    }
                    placeholder="可输入客户微信反馈要点（留空则使用默认记录）..."
                    className="flex-1 px-3 py-2 text-xs rounded-[10px] border border-neutral-200 bg-neutral-50/60 focus:bg-white focus:outline-none focus:border-neutral-400"
                  />
                  <button
                    onClick={() => {
                      const fallbackNote =
                        step.id === 'fu-2'
                          ? '客户反馈眼下卡粉明显改善，咬肌微酸感经解释后完全放心，期待峰会表现。'
                          : '已完成该节点私域回访并同步记录客户满意状态。';
                      onCompleteStep(step.id, noteVal.trim() || fallbackNote);
                    }}
                    className="ui-btn-primary px-4 py-2 text-xs shrink-0 cursor-pointer"
                  >
                    完成回访并推进进度
                  </button>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};

interface QualityAndClientViewProps {
  data: ConsultCaseData;
  onJumpToTranscript: (transcriptId: string) => void;
  onCopyText: (text: string, label: string) => void;
}

export const QualityAndClientView: React.FC<QualityAndClientViewProps> = ({
  data,
  onJumpToTranscript,
  onCopyText,
}) => {
  const [subMode, setSubMode] = useState<'proposal' | 'audit'>('proposal');

  const proposalPlainText = [
    data.clientProposal.salutation,
    '',
    `【美学设计思路】\n${data.clientProposal.aestheticPhilosophy}`,
    '',
    '【本次专属定制方案】',
    ...data.clientProposal.todayPlanSummary.map(
      (p, i) => `${i + 1}. ${p.name}：${p.purpose}（${p.recovery}）`
    ),
    '',
    '【30天专属维养日历】',
    ...data.clientProposal.careCalendar.map((c) => `• ${c.phase}：${c.tip}`),
  ].join('\n');

  return (
    <div className="space-y-5 pb-8">
      {/* BoardUI 分段控制器 */}
      <div className="ui-segment-track grid grid-cols-2 gap-1 no-print">
        <button
          onClick={() => setSubMode('proposal')}
          className={`py-2 px-3 rounded-[9px] text-xs font-medium transition-all cursor-pointer ${
            subMode === 'proposal'
              ? 'bg-white text-[#171413] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
              : 'text-neutral-500 hover:text-neutral-900'
          }`}
        >
          客户版：《专属美学建议书》（已脱敏）
        </button>
        <button
          onClick={() => setSubMode('audit')}
          className={`py-2 px-3 rounded-[9px] text-xs font-medium transition-all cursor-pointer ${
            subMode === 'audit'
              ? 'bg-white text-[#171413] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
              : 'text-neutral-500 hover:text-neutral-900'
          }`}
        >
          院方内部：医疗合规质控审计
        </button>
      </div>

      {subMode === 'proposal' ? (
        <section className="ui-card p-5 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-100 pb-4">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-[#D44D70]">
                JUICYMAX · PRIVATE PROPOSAL
              </div>
              <h2 className="text-lg font-semibold text-neutral-950 mt-1">
                {data.clientProposal.salutation}
              </h2>
            </div>
            <div className="flex items-center gap-2 no-print shrink-0">
              <button
                onClick={() => onCopyText(proposalPlainText, '脱敏客户建议书')}
                className="ui-btn-secondary px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5 text-[#D44D70]" /> 复制发微信
              </button>
              <button
                onClick={() => window.print()}
                className="ui-btn-secondary px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" /> 打印/PDF
              </button>
            </div>
          </div>

          <div className="p-3 rounded-[10px] bg-neutral-50 border border-neutral-200/70 text-xs text-neutral-600 flex items-center gap-2 no-print">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            已自动剔除内部销售话术、隐瞒伴侣备注及敏感医疗警报，仅保留优雅可交付的客户视角内容。
          </div>

          <div className="p-4 rounded-[12px] bg-[#FFF8FA] border border-[#FADEE4]">
            <h3 className="text-xs font-medium text-[#D44D70] mb-1.5">您的专属美学设计思路</h3>
            <p className="text-[13.5px] text-neutral-700 leading-relaxed">
              {data.clientProposal.aestheticPhilosophy}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-neutral-950 mb-3">本次温和焕新项目</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {data.clientProposal.todayPlanSummary.map((item) => (
                <div
                  key={item.name}
                  className="p-4 rounded-[12px] border border-neutral-200/80 bg-[#FAFAFA] space-y-2"
                >
                  <div className="text-sm font-medium text-neutral-950">{item.name}</div>
                  <p className="text-xs text-neutral-600 leading-relaxed">{item.purpose}</p>
                  <div className="text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-[6px] inline-block">
                    恢复期：{item.recovery}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-neutral-950 mb-3">未来 30 天维养日历</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {data.clientProposal.careCalendar.map((c) => (
                <div
                  key={c.phase}
                  className="p-3.5 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/70 text-xs"
                >
                  <div className="font-medium text-neutral-900 mb-1">{c.phase}</div>
                  <p className="text-neutral-600 leading-relaxed">{c.tip}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section className="ui-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold text-neutral-950">
                院方管理质控与经营健康度审计
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">
                自动核查病史询问完整性、合规承诺边界及科室协同结构
              </p>
            </div>
            <span className="px-3 py-1 rounded-[8px] bg-neutral-100 text-xs font-medium text-neutral-900 self-start sm:self-center">
              综合质控分 <span className="font-mono">{data.meta.qualityScore}</span> / 100
            </span>
          </div>

          <div className="space-y-2.5">
            {data.qualityAudit.complianceItems.map((item) => (
              <div
                key={item.label}
                className="p-3.5 rounded-[12px] border border-neutral-200/80 bg-[#FAFAFA] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-[6px] text-[10px] font-medium ${
                        item.status === 'pass'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {item.status === 'pass' ? '合格' : '需平衡'}
                    </span>
                    <span className="font-medium text-neutral-900">{item.label}</span>
                  </div>
                  <p className="text-neutral-600">{item.detail}</p>
                </div>
                {item.transcriptId && (
                  <button
                    onClick={() => onJumpToTranscript(item.transcriptId!)}
                    className="shrink-0 text-[11px] font-mono text-[#D44D70] hover:underline flex items-center gap-0.5 cursor-pointer self-end sm:self-center"
                  >
                    查验原声 <ArrowUpRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
            <div className="p-3.5 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/70">
              <div className="font-medium text-neutral-900 mb-1">皮肤科 × 注射科联合占比</div>
              <p className="text-neutral-600">{data.qualityAudit.deptSynergyRatio}</p>
            </div>
            <div className="p-3.5 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/70">
              <div className="font-medium text-neutral-900 mb-1">12个月 LTV 价值归因</div>
              <p className="text-neutral-600">{data.qualityAudit.ltvPredictionSummary}</p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
