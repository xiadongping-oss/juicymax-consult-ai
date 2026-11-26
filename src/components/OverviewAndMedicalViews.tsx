import React from 'react';
import {
  ArrowUpRight,
  AlertTriangle,
  Send,
  Stethoscope,
  Layers,
  Syringe,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { ConsultCaseData } from '../types';

interface OverviewViewProps {
  data: ConsultCaseData;
  onJumpToTranscript: (transcriptId: string) => void;
  onOpenSyncHub: (tab: 'crm' | 'tasks') => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  data,
  onJumpToTranscript,
  onOpenSyncHub,
}) => {
  return (
    <div className="space-y-5 pb-8">
      {/* 一页式面诊摘要 */}
      <section className="ui-card p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-neutral-950">
              AI 面诊全息摘要
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              {data.meta.deviceId} · 时长 {data.meta.durationLabel}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenSyncHub('crm')}
              className="ui-btn-secondary px-3 py-1.5 text-xs cursor-pointer"
            >
              映射入库 CRM
            </button>
            <button
              onClick={() => onOpenSyncHub('tasks')}
              className="ui-btn-primary px-3.5 py-1.5 text-xs cursor-pointer"
            >
              派发跨岗任务
            </button>
          </div>
        </div>

        <p className="text-[13.5px] leading-relaxed text-neutral-700 bg-[#FAFAFA] p-4 rounded-[12px] border border-neutral-100">
          {data.executiveSummary}
        </p>

        {/* 全息动态标签云 */}
        <div className="mt-4 flex items-center gap-1.5 flex-wrap">
          {data.tags.map((tag) => {
            const isDanger = tag.includes('红线') || tag.includes('隐瞒');
            return (
              <span
                key={tag}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] text-[11px] border ${
                  isDanger
                    ? 'bg-red-50/70 text-red-700 border-red-200/70'
                    : 'bg-neutral-50 text-neutral-600 border-neutral-200/70'
                }`}
              >
                {isDanger && <span className="w-1.5 h-1.5 rounded-full bg-red-500" />}
                {tag}
              </span>
            );
          })}
        </div>
      </section>

      {/* AI 经营与美学洞察 */}
      <section className="space-y-3">
        <h3 className="text-xs font-medium text-neutral-500 px-1">
          AI 经营与美学洞察
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {data.aiInsights.map((item) => (
            <div key={item.id} className="ui-card p-4 sm:p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="px-2 py-0.5 rounded-[6px] bg-[#FADEE4]/60 text-[#171413] text-[11px] font-medium">
                    {item.tag}
                  </span>
                  <button
                    onClick={() => onJumpToTranscript(item.transcriptId)}
                    className="inline-flex items-center gap-0.5 text-[11px] font-mono text-[#D44D70] hover:underline cursor-pointer"
                  >
                    {item.timeLabel} <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
                <h4 className="text-[13.5px] font-medium text-neutral-950 leading-snug mb-2">
                  {item.title}
                </h4>
                <p className="text-xs leading-relaxed text-neutral-600">{item.content}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 面诊 5 大阶段复盘轴 */}
      <section className="ui-card p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-neutral-950 flex items-center gap-2">
            <Clock className="w-4 h-4 text-neutral-400" />
            面诊 5 大阶段复盘轴
          </h3>
          <span className="text-[11px] text-neutral-400">点击章节跳转原声</span>
        </div>

        <div className="space-y-2.5">
          {data.chapters.map((ch, index) => {
            const firstLine = data.transcript.find((l) => l.chapterId === ch.id);
            return (
              <div
                key={ch.id}
                onClick={() => firstLine && onJumpToTranscript(firstLine.id)}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-[12px] border border-neutral-200/70 bg-[#FAFAFA] hover:bg-white hover:border-neutral-300 transition-all cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-[8px] bg-[#171413] text-white text-[11px] font-mono flex items-center justify-center shrink-0 mt-0.5">
                    0{index + 1}
                  </span>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-[#D44D70]">
                        {ch.timeLabel}
                      </span>
                      <span className="text-[13.5px] font-medium text-neutral-900 group-hover:text-[#171413]">
                        {ch.title}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{ch.summary}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-[6px] bg-white border border-neutral-200/70 text-neutral-500">
                    {ch.durationMin}m
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-neutral-400 group-hover:text-[#D44D70]" />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

interface DoctorDeliveryViewProps {
  data: ConsultCaseData;
  onJumpToTranscript: (transcriptId: string) => void;
  onQuickDispatchDoctorTask: () => void;
}

export const DoctorDeliveryView: React.FC<DoctorDeliveryViewProps> = ({
  data,
  onJumpToTranscript,
  onQuickDispatchDoctorTask,
}) => {
  const { doctorDelivery, meta } = data;

  return (
    <div className="space-y-5 pb-8">
      {/* 极简纯白岗位抬头卡 */}
      <section className="ui-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] text-neutral-500 mb-1">
            <Stethoscope className="w-3.5 h-3.5 text-[#D44D70]" />
            治疗医生（{meta.doctorName}） & 手术室配台
          </div>
          <h2 className="text-lg font-semibold tracking-tight text-neutral-950">
            术前医疗红线与骨肉皮交付单
          </h2>
        </div>
        <button
          onClick={onQuickDispatchDoctorTask}
          className="ui-btn-primary px-4 py-2 text-xs flex items-center gap-1.5 shrink-0 cursor-pointer self-start sm:self-center"
        >
          <Send className="w-3.5 h-3.5 text-[#FADEE4]" />
          推送核查单给医生
        </button>
      </section>

      {/* 高危医疗安全红线看板（细红左竖条克制警示） */}
      <section className="ui-card p-5 sm:p-6 space-y-3.5 border-l-[3px] border-l-red-500">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-neutral-950 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            高危医疗安全红线与禁忌排查
          </h3>
          <span className="px-2.5 py-0.5 rounded-full bg-red-50 text-red-600 text-[11px] font-medium">
            {doctorDelivery.redLines.length} 项强制拦截
          </span>
        </div>

        <div className="space-y-3">
          {doctorDelivery.redLines.map((rl) => (
            <div
              key={rl.id}
              className="rounded-[12px] p-4 bg-[#FAFAFA] border border-neutral-200/80 space-y-2"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] text-[11px] font-medium ${
                      rl.level === 'critical'
                        ? 'bg-red-50 text-red-600'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        rl.level === 'critical' ? 'bg-red-500' : 'bg-amber-500'
                      }`}
                    />
                    {rl.level === 'critical' ? '红色高危' : '交付限制'}
                  </span>
                  <h4 className="text-[13.5px] font-medium text-neutral-900">{rl.title}</h4>
                </div>
                <button
                  onClick={() => onJumpToTranscript(rl.transcriptId)}
                  className="inline-flex items-center gap-0.5 text-xs font-mono text-[#D44D70] hover:underline cursor-pointer self-start sm:self-center"
                >
                  原声 {rl.timeLabel} <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs text-neutral-600 leading-relaxed">{rl.detail}</p>
              <p className="text-xs text-red-700 bg-red-50/60 px-3 py-2 rounded-[8px] border border-red-100/80">
                执行指令：{rl.actionRequired}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 骨-肉-皮 全层美学诊断矩阵 */}
      <section className="ui-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 className="text-sm font-semibold text-neutral-950 flex items-center gap-2">
            <Layers className="w-4 h-4 text-neutral-400" />
            骨 · 肉 · 皮 全层美学诊断矩阵
          </h3>
          <span className="text-xs text-neutral-500">{meta.aestheticStyle}</span>
        </div>

        <div className="space-y-3">
          {doctorDelivery.layers.map((item) => (
            <div
              key={item.layer}
              className="rounded-[12px] border border-neutral-200/80 p-4 bg-[#FAFAFA] grid grid-cols-1 lg:grid-cols-12 gap-3.5"
            >
              <div className="lg:col-span-3 space-y-2">
                <span className="inline-block px-2.5 py-1 rounded-[8px] bg-[#171413] text-white text-xs font-medium">
                  {item.layer}
                </span>
                <p className="text-[11px] text-neutral-500 leading-relaxed">
                  选材物理逻辑：{item.materialLogic}
                </p>
              </div>
              <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="bg-white p-3 rounded-[10px] border border-neutral-200/70">
                  <div className="text-[11px] text-neutral-400 mb-1">客观临床问题</div>
                  <p className="text-neutral-700 leading-relaxed">{item.objectiveIssue}</p>
                </div>
                <div className="bg-white p-3 rounded-[10px] border border-neutral-200/70">
                  <div className="text-[11px] text-neutral-400 mb-1">客户真正在意点</div>
                  <p className="text-neutral-700 leading-relaxed">{item.clientFocus}</p>
                </div>
                <div className="bg-[#FFF8FA] p-3 rounded-[10px] border border-[#FADEE4]">
                  <div className="text-[11px] text-[#D44D70] font-medium mb-1">本次交付动作</div>
                  <p className="text-neutral-800 leading-relaxed">{item.todayAction}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 核心原则与操作点位规格 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <section className="ui-card p-5 space-y-3">
          <h3 className="text-sm font-semibold text-neutral-950 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-neutral-400" />
            核心交付原则
          </h3>
          {doctorDelivery.treatmentPrinciples.map((p) => (
            <div key={p.title} className="p-3 rounded-[10px] bg-[#FAFAFA] border border-neutral-100">
              <div className="text-xs font-medium text-neutral-900">{p.title}</div>
              <p className="text-xs text-neutral-600 mt-1 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </section>

        <section className="xl:col-span-2 ui-card p-5">
          <h3 className="text-sm font-semibold text-neutral-950 flex items-center gap-1.5 mb-3">
            <Syringe className="w-4 h-4 text-[#D44D70]" />
            注射与皮肤科联合点位规格
          </h3>
          <div className="space-y-3">
            {doctorDelivery.executionSpecs.map((spec) => (
              <div
                key={spec.item}
                className="p-3.5 rounded-[12px] border border-neutral-200/80 bg-[#FAFAFA] space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-neutral-950 text-[13.5px]">{spec.item}</span>
                  <span className="px-2 py-0.5 rounded-[6px] bg-white border border-neutral-200 text-neutral-700 text-[11px]">
                    {spec.dept}
                  </span>
                </div>
                <p className="text-neutral-600">操作点位：{spec.points}</p>
                <p className="text-neutral-600">材料配伍：{spec.materialPhysics}</p>
                <p className="text-red-700 bg-red-50/70 px-2.5 py-1.5 rounded-[8px] border border-red-100/80">
                  避险提示：{spec.safetyNote}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
