import React, { useMemo, useState } from 'react';
import {
  X,
  Database,
  Send,
  CheckCircle2,
  Code2,
  Copy,
  Check,
  Calendar,
  UserCheck,
  BellRing,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CrmFieldMapping, PlatformId, SyncTaskItem } from '../types';

interface SyncHubModalProps {
  isOpen: boolean;
  initialTab: 'crm' | 'tasks';
  clientName: string;
  crmMappings: CrmFieldMapping[];
  crmSyncedOrderNo: string | null;
  tasks: SyncTaskItem[];
  onClose: () => void;
  onToggleCrmField: (id: string) => void;
  onConfirmCrmSync: (orderNo: string) => void;
  onToggleTaskSelect: (id: string) => void;
  onDispatchTasks: (platform: PlatformId, taskIds: string[]) => void;
  onAcknowledgeTask: (taskId: string) => void;
  onCopyText: (text: string, label: string) => void;
}

const PLATFORM_META: Record<
  PlatformId,
  {
    name: string;
    shortName: string;
    accentBg: string;
    accentText: string;
    cardHeaderBg: string;
    badge: string;
    botName: string;
  }
> = {
  feishu: {
    name: '飞书 Lark',
    shortName: '飞书',
    accentBg: 'bg-[#3370FF]',
    accentText: 'text-[#3370FF]',
    cardHeaderBg: 'bg-gradient-to-r from-[#3370FF] to-[#245BDB]',
    badge: '飞书互动消息卡片 + 待办',
    botName: 'JUICYMAX 智能面诊助手（飞书机器人）',
  },
  dingtalk: {
    name: '钉钉 DingTalk',
    shortName: '钉钉',
    accentBg: 'bg-[#0089FF]',
    accentText: 'text-[#0089FF]',
    cardHeaderBg: 'bg-gradient-to-r from-[#0089FF] to-[#0066CC]',
    badge: '钉钉待办卡片 + 日程提醒',
    botName: 'JUICYMAX 诊务协同（钉钉工作通知）',
  },
  wecom: {
    name: '企业微信 WeCom',
    shortName: '企业微信',
    accentBg: 'bg-[#2AAE67]',
    accentText: 'text-[#2AAE67]',
    cardHeaderBg: 'bg-gradient-to-r from-[#2AAE67] to-[#1F8F53]',
    badge: '企业微信任务卡片 + 客户群关联',
    botName: 'JUICYMAX 私域协同台（企业微信）',
  },
};

export const SyncHubModal: React.FC<SyncHubModalProps> = ({
  isOpen,
  initialTab,
  clientName,
  crmMappings,
  crmSyncedOrderNo,
  tasks,
  onClose,
  onToggleCrmField,
  onConfirmCrmSync,
  onToggleTaskSelect,
  onDispatchTasks,
  onAcknowledgeTask,
  onCopyText,
}) => {
  const [activeTab, setActiveTab] = useState<'crm' | 'tasks'>(initialTab);
  const [platform, setPlatform] = useState<PlatformId>('feishu');
  const [showJson, setShowJson] = useState(false);
  const [isSyncingCrm, setIsSyncingCrm] = useState(false);
  const [crmStepIdx, setCrmStepIdx] = useState(0);
  const [isDispatching, setIsDispatching] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const checkedMappings = crmMappings.filter((m) => m.checked);
  const selectedTasks = tasks.filter((t) => t.selected);

  const webhookJson = useMemo(() => {
    const fieldsMap: Record<string, string> = {};
    checkedMappings.forEach((item) => {
      fieldsMap[item.crmTableField] = item.value;
    });
    return JSON.stringify(
      {
        event: 'juicymax.consult.structured_sync',
        timestamp: new Date().toISOString(),
        source_device: 'JUICYMAX Air-04',
        client_name: clientName,
        fields: fieldsMap,
      },
      null,
      2
    );
  }, [checkedMappings, clientName]);

  const handleRunCrmSync = () => {
    if (checkedMappings.length === 0 || isSyncingCrm) return;
    setIsSyncingCrm(true);
    setCrmStepIdx(1);
    setTimeout(() => setCrmStepIdx(2), 380);
    setTimeout(() => setCrmStepIdx(3), 780);
    setTimeout(() => {
      setCrmStepIdx(4);
      setIsSyncingCrm(false);
      onConfirmCrmSync('CRM-20261126-8841');
    }, 1180);
  };

  const handleRunDispatch = () => {
    if (selectedTasks.length === 0 || isDispatching) return;
    setIsDispatching(true);
    setTimeout(() => {
      setIsDispatching(false);
      onDispatchTasks(
        platform,
        selectedTasks.map((t) => t.id)
      );
    }, 650);
  };

  const platMeta = PLATFORM_META[platform];
  const previewTask = selectedTasks[0] || tasks[0];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-xs"
          />

          <motion.div
            initial={{ y: 36, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 36, opacity: 0 }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="relative bg-[#F7F7F8] w-full sm:max-w-4xl h-[90vh] sm:h-auto sm:max-h-[88vh] rounded-t-[20px] sm:rounded-[18px] shadow-2xl border border-neutral-200 flex flex-col overflow-hidden"
          >
            {/* 极简头部 */}
            <div className="bg-white px-5 py-4 border-b border-neutral-200/80 flex items-center justify-between gap-3 shrink-0">
              <div>
                <h2 className="text-base font-semibold tracking-tight text-neutral-950">
                  CRM 结构化入库 & 外部终端任务派发
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  数据直接映射至院内系统，并在飞书/钉钉/企业微信自动创建跨岗待办
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 分段切换器 */}
            <div className="px-5 py-3 bg-white border-b border-neutral-200/80 shrink-0">
              <div className="ui-segment-track grid grid-cols-2 gap-1 max-w-md">
                <button
                  onClick={() => setActiveTab('crm')}
                  className={`py-1.5 px-3 rounded-[9px] text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === 'crm'
                      ? 'bg-white text-[#171413] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                      : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  <Database className="w-3.5 h-3.5 text-[#D44D70]" />
                  ① 写入内部 CRM
                  {crmSyncedOrderNo && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('tasks')}
                  className={`py-1.5 px-3 rounded-[9px] text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeTab === 'tasks'
                      ? 'bg-white text-[#171413] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                      : 'text-neutral-500 hover:text-neutral-900'
                  }`}
                >
                  <Send className="w-3.5 h-3.5 text-[#D44D70]" />
                  ② 飞书/钉钉/企微派单
                </button>
              </div>
            </div>

            {/* 主体内容 */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6">
              {activeTab === 'crm' ? (
                <div className="space-y-4">
                  {crmSyncedOrderNo && (
                    <div className="ui-card p-4 border-l-[3px] border-l-emerald-500 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 text-neutral-900">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <div className="text-xs">
                          <div className="font-medium">
                            已成功写入内部 CRM（流水号：{crmSyncedOrderNo}）
                          </div>
                          <div className="text-neutral-500 mt-0.5">
                            已关联客户主档、医疗红线库、¥28,000 跟进池及 5 阶段回访排期
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => setActiveTab('tasks')}
                        className="ui-btn-primary px-3 py-1.5 text-xs shrink-0 cursor-pointer self-start sm:self-center"
                      >
                        下一步：派发外部待办 →
                      </button>
                    </div>
                  )}

                  {isSyncingCrm && (
                    <div className="ui-card p-4 space-y-2.5 text-xs">
                      <div className="flex items-center gap-2 font-medium text-neutral-900">
                        <Loader2 className="w-4 h-4 animate-spin text-[#D44D70]" />
                        正在向内部 CRM REST API 写入结构化字段...
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                        {['1. 校验字段规范', '2. 写入安全红线库', '3. 创建商机与订单', '4. 生成回访排期'].map(
                          (step, i) => (
                            <div
                              key={step}
                              className={`px-2.5 py-1.5 rounded-[8px] border ${
                                crmStepIdx >= i + 1
                                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-medium'
                                  : 'bg-neutral-50 border-neutral-200 text-neutral-400'
                              }`}
                            >
                              {step}
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  <div className="ui-card overflow-hidden">
                    <div className="px-4 py-3 bg-[#FAFAFA] border-b border-neutral-200/80 flex items-center justify-between">
                      <span className="text-xs font-medium text-neutral-800">
                        AI 提取字段 → CRM 库表映射（已选 {checkedMappings.length} / {crmMappings.length}）
                      </span>
                      <button
                        onClick={() => setShowJson((v) => !v)}
                        className="text-xs text-neutral-600 hover:text-neutral-950 flex items-center gap-1 cursor-pointer"
                      >
                        <Code2 className="w-3.5 h-3.5 text-[#D44D70]" />
                        {showJson ? '收起 JSON' : '查看标准 API JSON'}
                      </button>
                    </div>

                    <div className="divide-y divide-neutral-100">
                      {crmMappings.map((item) => (
                        <label
                          key={item.id}
                          className="p-3.5 flex items-start gap-3 hover:bg-neutral-50/70 cursor-pointer transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => onToggleCrmField(item.id)}
                            className="mt-1 accent-[#171413] w-4 h-4 rounded cursor-pointer shrink-0"
                          />
                          <div className="flex-1 min-w-0 text-xs">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="px-2 py-0.5 rounded-[6px] bg-neutral-100 text-neutral-700 font-medium text-[11px]">
                                {item.module}
                              </span>
                              <span className="font-medium text-neutral-900">{item.aiField}</span>
                              <span className="font-mono text-[11px] text-neutral-500">
                                → {item.crmTableField}
                              </span>
                              {item.isCritical && (
                                <span className="px-1.5 py-0.5 rounded-[6px] bg-red-50 text-red-600 text-[10px] font-medium">
                                  强校验红线
                                </span>
                              )}
                            </div>
                            <p className="text-neutral-600 mt-1 break-all">{item.value}</p>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  {showJson && (
                    <div className="bg-[#171413] text-neutral-100 rounded-[14px] p-4 text-xs">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-[#FADEE4]">
                          POST /api/v1/crm/consult-sync
                        </span>
                        <button
                          onClick={() => {
                            onCopyText(webhookJson, 'CRM Webhook JSON');
                            setCopiedJson(true);
                            setTimeout(() => setCopiedJson(false), 1800);
                          }}
                          className="px-2.5 py-1 rounded-[8px] bg-white/10 hover:bg-white/20 text-white text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          {copiedJson ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                          {copiedJson ? '已复制' : '复制 JSON'}
                        </button>
                      </div>
                      <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-neutral-300 max-h-52">
                        {webhookJson}
                      </pre>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="ui-card p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span className="text-xs font-medium text-neutral-700 px-1">
                      选择机构外部协同终端：
                    </span>
                    <div className="ui-segment-track grid grid-cols-3 gap-1">
                      {(['feishu', 'dingtalk', 'wecom'] as PlatformId[]).map((pid) => {
                        const meta = PLATFORM_META[pid];
                        const isActive = platform === pid;
                        return (
                          <button
                            key={pid}
                            onClick={() => setPlatform(pid)}
                            className={`px-3 py-1.5 rounded-[9px] text-xs font-medium transition-all cursor-pointer ${
                              isActive
                                ? 'bg-white text-[#171413] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                                : 'text-neutral-500 hover:text-neutral-900'
                            }`}
                          >
                            {meta.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-6 space-y-2.5">
                      <div className="text-xs font-medium text-neutral-500 px-1">
                        下一步跨岗待办（已选 {selectedTasks.length} 项）
                      </div>
                      {tasks.map((t) => {
                        const alreadyDispatched = t.dispatchedPlatforms.includes(platform);
                        return (
                          <label
                            key={t.id}
                            className={`ui-card block p-3.5 cursor-pointer transition-all ${
                              t.selected ? 'border-[#171413]' : 'opacity-70'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <input
                                type="checkbox"
                                checked={t.selected}
                                onChange={() => onToggleTaskSelect(t.id)}
                                className="mt-1 accent-[#171413] w-4 h-4 shrink-0 cursor-pointer"
                              />
                              <div className="flex-1 min-w-0 text-xs">
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <div className="flex items-center gap-1.5">
                                    <span className="px-2 py-0.5 rounded-[6px] bg-neutral-100 text-neutral-800 font-medium text-[10px]">
                                      {t.role} · {t.assignee}
                                    </span>
                                    <span
                                      className={`px-1.5 py-0.5 rounded-[6px] text-[10px] font-medium ${
                                        t.priority === 'high'
                                          ? 'bg-red-50 text-red-600'
                                          : 'bg-[#FADEE4]/60 text-[#171413]'
                                      }`}
                                    >
                                      {t.roleBadge}
                                    </span>
                                  </div>
                                  {alreadyDispatched && (
                                    <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                                      ✓ 已发至{platMeta.shortName}
                                    </span>
                                  )}
                                </div>
                                <div className="font-medium text-neutral-900 mt-1.5">{t.title}</div>
                                <div className="text-[11px] text-neutral-500 mt-1 flex items-center gap-1">
                                  <Calendar className="w-3 h-3" /> 截止：{t.dueLabel}
                                </div>
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>

                    <div className="lg:col-span-6 space-y-2.5">
                      <div className="text-xs font-medium text-neutral-500 px-1">
                        {platMeta.name} 原生消息卡片仿真（{platMeta.badge}）
                      </div>

                      <div className="bg-neutral-200/60 rounded-[14px] p-3.5 border border-neutral-200">
                        <div className="text-[11px] text-neutral-500 mb-2 flex items-center gap-1.5">
                          <BellRing className="w-3.5 h-3.5" />
                          {platMeta.botName} · 刚刚
                        </div>

                        <div className="bg-white rounded-[12px] overflow-hidden shadow-md border border-neutral-200">
                          <div className={`${platMeta.cardHeaderBg} text-white px-4 py-3`}>
                            <div className="text-[11px] opacity-85">
                              【{platMeta.shortName}智能待办】面诊闭环协同任务
                            </div>
                            <div className="text-sm font-semibold mt-0.5">
                              {previewTask ? previewTask.title : '请选择左侧待派发任务'}
                            </div>
                          </div>

                          {previewTask && (
                            <div className="p-4 space-y-3 text-xs">
                              <div className="grid grid-cols-2 gap-2 bg-neutral-50 p-2.5 rounded-[8px] border border-neutral-100">
                                <div>
                                  <span className="text-neutral-400">关联客户：</span>
                                  <span className="font-medium text-neutral-900">{clientName}</span>
                                </div>
                                <div>
                                  <span className="text-neutral-400">执行人：</span>
                                  <span className="font-medium text-neutral-900">@{previewTask.assignee}</span>
                                </div>
                                <div className="col-span-2">
                                  <span className="text-neutral-400">期望完成：</span>
                                  <span className={`font-medium ${platMeta.accentText}`}>
                                    {previewTask.dueLabel}
                                  </span>
                                </div>
                              </div>

                              <p className="text-neutral-700 leading-relaxed">{previewTask.summary}</p>

                              {previewTask.privacyNote && (
                                <div className="p-2.5 rounded-[8px] bg-red-50/70 border border-red-100 text-red-700 text-[11px]">
                                  注意事项：{previewTask.privacyNote}
                                </div>
                              )}

                              {selectedTasks.length > 1 && (
                                <div className="text-[11px] text-neutral-500 bg-neutral-50 px-2.5 py-1.5 rounded-[8px]">
                                  + 本次还将同步下发其余 {selectedTasks.length - 1} 条分岗位卡片
                                </div>
                              )}

                              <div className="pt-2 border-t border-neutral-100 flex items-center justify-between gap-2">
                                <button
                                  onClick={() => onAcknowledgeTask(previewTask.id)}
                                  className={`flex-1 py-2 rounded-[9px] text-xs font-medium cursor-pointer transition-colors flex items-center justify-center gap-1 ${
                                    previewTask.acknowledged
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                      : `${platMeta.accentBg} text-white`
                                  }`}
                                >
                                  <UserCheck className="w-3.5 h-3.5" />
                                  {previewTask.acknowledged
                                    ? '负责人已点击「确认接收」'
                                    : '模拟员工点击：确认接收并加入日程'}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 底部现代操作栏 */}
            <div className="bg-white px-5 py-3.5 border-t border-neutral-200/80 flex items-center justify-between gap-3 shrink-0 pb-safe">
              <div className="text-xs text-neutral-500 hidden sm:block">
                {activeTab === 'crm'
                  ? '支持标准 REST Webhook / 院内 HIS/CRM 中间库对接'
                  : `当前选中 ${selectedTasks.length} 条任务，将同步创建 ${platMeta.shortName} 待办与日程`}
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={onClose}
                  className="ui-btn-secondary px-4 py-2 text-xs cursor-pointer"
                >
                  关闭
                </button>
                {activeTab === 'crm' ? (
                  <button
                    onClick={handleRunCrmSync}
                    disabled={isSyncingCrm || checkedMappings.length === 0}
                    className="ui-btn-primary px-5 py-2 disabled:opacity-40 text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    {isSyncingCrm ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> 写入中...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-[#FADEE4]" />
                        {crmSyncedOrderNo ? '重新同步写入 CRM' : '确认写入内部 CRM'}
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleRunDispatch}
                    disabled={isDispatching || selectedTasks.length === 0}
                    className={`px-5 py-2 rounded-[10px] ${platMeta.accentBg} hover:opacity-95 disabled:opacity-40 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer`}
                  >
                    {isDispatching ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" /> 正在派发...
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" /> 一键派发至{platMeta.shortName}（
                        {selectedTasks.length}）
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
