import React, { useEffect, useMemo, useState } from 'react';
import {
  LayoutDashboard,
  BarChart2,
  Stethoscope,
  Briefcase,
  CalendarHeart,
  ShieldCheck,
  Database,
  FileAudio2,
  PanelLeftClose,
  PanelLeftOpen,
  AlertTriangle,
  CheckCircle2,
  BellRing,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { DEMO_CONSULT_CASE } from './data/demoCase';
import {
  ConsultCaseData,
  PlatformId,
  TabId,
  TranscriptLine,
} from './types';
import {
  AudioTranscriptPanel,
  MobileMiniPlayerDock,
  MobileTranscriptSheet,
} from './components/AudioTranscriptPanel';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import {
  DoctorDeliveryView,
  OverviewView,
} from './components/OverviewAndMedicalViews';
import {
  ConsultantReviewView,
  FollowUpCenterView,
  QualityAndClientView,
} from './components/BusinessAndFollowUpViews';
import { SyncHubModal } from './components/SyncHubModal';
import { ImportTranscriptModal } from './components/ImportTranscriptModal';

const WORKSPACE_TABS: { id: TabId; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: '面诊总览', shortLabel: '总览', icon: <LayoutDashboard className="w-3.5 h-3.5" /> },
  { id: 'analytics', label: '数据报表', shortLabel: '数据报表', icon: <BarChart2 className="w-3.5 h-3.5" /> },
  { id: 'doctor', label: '医疗交付单', shortLabel: '医疗交付', icon: <Stethoscope className="w-3.5 h-3.5" /> },
  { id: 'consultant', label: '顾问复盘台', shortLabel: '顾问复盘', icon: <Briefcase className="w-3.5 h-3.5" /> },
  { id: 'followup', label: '客服回访中心', shortLabel: '回访SOP', icon: <CalendarHeart className="w-3.5 h-3.5" /> },
  { id: 'quality', label: '质控与客户书', shortLabel: '质控客户', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
];

interface ToastState {
  id: number;
  title: string;
  subtitle?: string;
  variant: 'default' | 'im-push';
}

export default function App() {
  const [caseData, setCaseData] = useState<ConsultCaseData>(DEMO_CONSULT_CASE);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [showLeftPanel, setShowLeftPanel] = useState(true);

  const [currentTimeSec, setCurrentTimeSec] = useState(635);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [highlightedLineId, setHighlightedLineId] = useState<string | null>('t10');
  const [jumpCounter, setJumpCounter] = useState(0);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [syncModalTab, setSyncModalTab] = useState<'crm' | 'tasks'>('crm');
  const [crmSyncedOrderNo, setCrmSyncedOrderNo] = useState<string | null>(null);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [showMobileAlertBanner, setShowMobileAlertBanner] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (title: string, subtitle?: string, variant: 'default' | 'im-push' = 'default') => {
    const id = Date.now();
    setToast({ id, title, subtitle, variant });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  };

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentTimeSec((prev) => {
        const next = prev + playbackRate;
        if (next >= caseData.meta.durationSec) {
          setIsPlaying(false);
          return caseData.meta.durationSec;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, playbackRate, caseData.meta.durationSec]);

  const activeChapter = useMemo(() => {
    let cur = caseData.chapters[0];
    for (const ch of caseData.chapters) {
      if (currentTimeSec >= ch.timeSec) cur = ch;
    }
    return cur;
  }, [caseData.chapters, currentTimeSec]);

  const handleJumpToTranscript = (transcriptId: string) => {
    const line = caseData.transcript.find((l) => l.id === transcriptId);
    if (!line) return;
    setCurrentTimeSec(line.timeSec);
    setHighlightedLineId(line.id);
    setJumpCounter((c) => c + 1);
    if (!showLeftPanel) setShowLeftPanel(true);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSheetOpen(true);
    }
  };

  const handleSelectTranscriptLine = (line: TranscriptLine) => {
    setCurrentTimeSec(line.timeSec);
    setHighlightedLineId(line.id);
    setJumpCounter((c) => c + 1);
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore clipboard permissions in restricted environments
    }
    showToast(`已复制「${label}」`, '可直接粘贴发送给客户或团队');
  };

  const handleCompleteFollowUpStep = (stepId: string, note: string) => {
    const nowStr = '2026-12-03 14:25';
    setCaseData((prev) => ({
      ...prev,
      followUpSteps: prev.followUpSteps.map((s) =>
        s.id === stepId
          ? { ...s, status: 'completed', completedNote: note, completedAt: nowStr }
          : s
      ),
    }));
    showToast('回访记录已存档', '客户生命周期进度已同步推进');
  };

  const handleToggleCrmField = (id: string) => {
    setCaseData((prev) => ({
      ...prev,
      crmMappings: prev.crmMappings.map((m) =>
        m.id === id ? { ...m, checked: !m.checked } : m
      ),
    }));
  };

  const handleConfirmCrmSync = (orderNo: string) => {
    setCrmSyncedOrderNo(orderNo);
    showToast(`已写入内部 CRM · ${orderNo}`, '客户档案、安全红线与 ¥28,000 跟进池同步完成');
  };

  const handleToggleTaskSelect = (id: string) => {
    setCaseData((prev) => ({
      ...prev,
      syncTasks: prev.syncTasks.map((t) =>
        t.id === id ? { ...t, selected: !t.selected } : t
      ),
    }));
  };

  const handleDispatchTasks = (platform: PlatformId, taskIds: string[]) => {
    const platName =
      platform === 'feishu' ? '飞书 Lark' : platform === 'dingtalk' ? '钉钉 DingTalk' : '企业微信';
    setCaseData((prev) => ({
      ...prev,
      syncTasks: prev.syncTasks.map((t) =>
        taskIds.includes(t.id) && !t.dispatchedPlatforms.includes(platform)
          ? { ...t, dispatchedPlatforms: [...t.dispatchedPlatforms, platform] }
          : t
      ),
    }));
    showToast(
      `${platName} 待办已推送（${taskIds.length} 条）`,
      '已同步至医生、客服、顾问个人日程与消息卡片',
      'im-push'
    );
  };

  const handleAcknowledgeTask = (taskId: string) => {
    setCaseData((prev) => ({
      ...prev,
      syncTasks: prev.syncTasks.map((t) =>
        t.id === taskId ? { ...t, acknowledged: true } : t
      ),
    }));
    showToast('员工已确认接收任务', '协同工作台已同步状态回执');
  };

  const openSyncHub = (tab: 'crm' | 'tasks') => {
    setSyncModalTab(tab);
    setSyncModalOpen(true);
  };

  const audioPanelProps = {
    deviceId: caseData.meta.deviceId,
    recordDate: caseData.meta.recordDate,
    durationLabel: caseData.meta.durationLabel,
    durationSec: caseData.meta.durationSec,
    chapters: caseData.chapters,
    transcript: caseData.transcript,
    currentTimeSec,
    isPlaying,
    playbackRate,
    highlightedLineId,
    jumpCounter,
    onTogglePlay: () => setIsPlaying((p) => !p),
    onSeek: (sec: number) => setCurrentTimeSec(sec),
    onChangeRate: (rate: number) => setPlaybackRate(rate),
    onSelectLine: handleSelectTranscriptLine,
  };

  const dueFollowUpCount = caseData.followUpSteps.filter((s) => s.status === 'due').length;

  return (
    <div className="min-h-screen bg-[#F7F7F8] text-neutral-900 flex flex-col font-sans selection:bg-[#FADEE4]">
      {/* 全局轻盈通知横幅 */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="fixed top-3 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-[400px] z-[70] no-print"
          >
            <div
              className={`rounded-[14px] px-4 py-3 shadow-lg border flex items-start gap-3 ${
                toast.variant === 'im-push'
                  ? 'bg-[#171413] text-white border-neutral-800'
                  : 'bg-white text-neutral-900 border-neutral-200'
              }`}
            >
              {toast.variant === 'im-push' ? (
                <BellRing className="w-4 h-4 text-[#FADEE4] shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0 text-xs">
                <div className="font-medium">{toast.title}</div>
                {toast.subtitle && (
                  <p
                    className={`mt-0.5 text-[11px] ${
                      toast.variant === 'im-push' ? 'text-neutral-400' : 'text-neutral-500'
                    }`}
                  >
                    {toast.subtitle}
                  </p>
                )}
              </div>
              <button
                onClick={() => setToast(null)}
                className="opacity-60 hover:opacity-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 极简顶部导航栏 */}
      <header className="bg-white/90 backdrop-blur-md border-b border-neutral-200/80 sticky top-0 z-30 no-print">
        <div className="max-w-[1600px] mx-auto px-3.5 sm:px-6 h-14 sm:h-15 flex items-center justify-between gap-2">
          {/* 左上角真实粉黑 Logo + 纯净 JUICYMAX 名称 */}
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="./logo.png"
              alt="JUICYMAX"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-[9px] shrink-0 object-cover border border-black/5 shadow-2xs"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-[15px] sm:text-base font-semibold tracking-tight text-[#171413] whitespace-nowrap">
                  JUICYMAX
                </h1>
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 whitespace-nowrap">
                <span className="text-neutral-800 font-medium">{caseData.meta.clientName}</span>
                <span className="text-neutral-300">·</span>
                <span className="hidden sm:inline">{caseData.meta.occupation}</span>
                <span className="hidden sm:inline text-neutral-300">·</span>
                <span className="font-mono text-neutral-700">
                  ¥{caseData.meta.closedAmount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* 右侧现代控件组 */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* 移动端红线快捷角标 */}
            <button
              onClick={() => setShowMobileAlertBanner((v) => !v)}
              className="lg:hidden h-8 px-2 rounded-[10px] bg-red-50/80 text-red-600 border border-red-200/70 text-[11px] font-medium flex items-center gap-1 cursor-pointer"
              title="查看术前红线"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>3</span>
            </button>

            {crmSyncedOrderNo && (
              <span className="hidden xl:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[10px] bg-emerald-50/70 text-emerald-700 border border-emerald-200/70 text-xs font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {crmSyncedOrderNo}
              </span>
            )}

            <button
              onClick={() => setImportModalOpen(true)}
              className="ui-btn-secondary h-8 sm:h-9 px-2.5 sm:px-3 text-xs flex items-center gap-1.5 cursor-pointer"
              title="导入新录音转写文本测试"
            >
              <FileAudio2 className="w-3.5 h-3.5 text-[#D44D70]" />
              <span className="hidden sm:inline">导入转写</span>
            </button>

            <button
              onClick={() => openSyncHub('crm')}
              className="ui-btn-primary h-8 sm:h-9 px-2.5 sm:px-3.5 text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-[#FADEE4]" />
              <span className="hidden sm:inline">CRM / 派发任务</span>
              <span className="sm:hidden">同步</span>
            </button>

            <button
              onClick={() => setShowLeftPanel((v) => !v)}
              className="hidden lg:inline-flex ui-btn-secondary h-9 w-9 items-center justify-center cursor-pointer"
              title={showLeftPanel ? '收起录音卡实录栏' : '展开录音卡实录栏'}
            >
              {showLeftPanel ? (
                <PanelLeftClose className="w-4 h-4 text-neutral-600" />
              ) : (
                <PanelLeftOpen className="w-4 h-4 text-neutral-600" />
              )}
            </button>
          </div>
        </div>

        {/* 移动端点击红线角标展开的快捷警告条 */}
        {showMobileAlertBanner && (
          <div className="lg:hidden px-3.5 py-2.5 bg-red-50/80 border-t border-red-100 text-xs text-red-900 space-y-1">
            <div className="font-medium flex items-center justify-between">
              <span>术前 3 项医疗与隐私红线</span>
              <button
                onClick={() => {
                  setActiveTab('doctor');
                  setShowMobileAlertBanner(false);
                }}
                className="text-red-700 inline-flex items-center gap-0.5 cursor-pointer"
              >
                去医疗交付单 <ArrowUpRight className="w-3 h-3" />
              </button>
            </div>
            <p className="text-[11px] text-red-800/80 leading-relaxed">
              1) 青霉素/海鲜过敏；2) 2年前泪沟玻尿酸微移位（严禁原位补打）；3) 隐瞒伴侣要求零淤青无恢复期。
            </p>
          </div>
        )}

        {/* 移动端 3×2 无横滚分段式全览导航 */}
        <div className="lg:hidden border-t border-neutral-100 bg-white px-3 py-2">
          <div className="ui-segment-track grid grid-cols-3 gap-1">
            {WORKSPACE_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative px-2 py-1.5 rounded-[9px] text-[11px] font-medium flex items-center justify-center gap-1 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#171413] shadow-[0_1px_2px_rgba(0,0,0,0.08)]'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  <span className={isActive ? 'text-[#D44D70]' : 'text-neutral-400'}>
                    {tab.icon}
                  </span>
                  <span className="truncate">{tab.shortLabel}</span>
                  {tab.id === 'followup' && dueFollowUpCount > 0 && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D44D70] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* 主体双栏/单栏工作区 */}
      <div className="flex-1 max-w-[1600px] w-full mx-auto px-3.5 sm:px-6 py-4 sm:py-5 flex gap-5">
        {showLeftPanel && (
          <aside className="hidden lg:block w-[36%] xl:w-[34%] shrink-0 sticky top-[76px] h-[calc(100vh-96px)] no-print">
            <AudioTranscriptPanel {...audioPanelProps} />
          </aside>
        )}

        <main className="flex-1 min-w-0 pb-24 lg:pb-8">
          {/* 桌面端 BoardUI 风格分段式导航栏 */}
          <div className="hidden lg:flex items-center justify-between gap-3 mb-5 sticky top-[76px] z-20 bg-[#F7F7F8]/90 backdrop-blur-md py-1 no-print">
            <div className="ui-segment-track inline-flex items-center gap-1">
              {WORKSPACE_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-1.5 rounded-[9px] text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#171413] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                        : 'text-neutral-500 hover:text-neutral-900'
                    }`}
                  >
                    <span className={isActive ? 'text-[#D44D70]' : 'text-neutral-400'}>
                      {tab.icon}
                    </span>
                    {tab.label}
                    {tab.id === 'followup' && dueFollowUpCount > 0 && (
                      <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-[#FADEE4] text-[#171413] text-[10px] font-medium">
                        {dueFollowUpCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setActiveTab('doctor')}
              className="ui-btn-secondary h-8 px-3 text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span className="text-neutral-600">术前红线 3 项</span>
            </button>
          </div>

          {activeTab === 'overview' && (
            <OverviewView
              data={caseData}
              onJumpToTranscript={handleJumpToTranscript}
              onOpenSyncHub={openSyncHub}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsDashboard
              data={caseData}
              onJumpToTranscript={handleJumpToTranscript}
            />
          )}

          {activeTab === 'doctor' && (
            <DoctorDeliveryView
              data={caseData}
              onJumpToTranscript={handleJumpToTranscript}
              onQuickDispatchDoctorTask={() => openSyncHub('tasks')}
            />
          )}

          {activeTab === 'consultant' && (
            <ConsultantReviewView
              data={caseData}
              onJumpToTranscript={handleJumpToTranscript}
              onCopyText={handleCopyText}
            />
          )}

          {activeTab === 'followup' && (
            <FollowUpCenterView
              clientName={caseData.meta.clientName}
              csName={caseData.meta.csName}
              steps={caseData.followUpSteps}
              onCompleteStep={handleCompleteFollowUpStep}
              onCopyText={handleCopyText}
              onOpenDispatchTask={() => openSyncHub('tasks')}
            />
          )}

          {activeTab === 'quality' && (
            <QualityAndClientView
              data={caseData}
              onJumpToTranscript={handleJumpToTranscript}
              onCopyText={handleCopyText}
            />
          )}
        </main>
      </div>

      {/* 移动端底部悬浮迷你录音卡 Dock */}
      <MobileMiniPlayerDock
        currentTimeSec={currentTimeSec}
        durationSec={caseData.meta.durationSec}
        durationLabel={caseData.meta.durationLabel}
        isPlaying={isPlaying}
        activeChapterTitle={`${activeChapter.timeLabel} ${activeChapter.title}`}
        onTogglePlay={() => setIsPlaying((p) => !p)}
        onOpenSheet={() => setMobileSheetOpen(true)}
      />

      {/* 移动端底部原声抽屉 */}
      <MobileTranscriptSheet
        isOpen={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
        panelProps={audioPanelProps}
      />

      {/* CRM 入库 & 飞书/钉钉/企微 派发弹窗 */}
      <SyncHubModal
        isOpen={syncModalOpen}
        initialTab={syncModalTab}
        clientName={caseData.meta.clientName}
        crmMappings={caseData.crmMappings}
        crmSyncedOrderNo={crmSyncedOrderNo}
        tasks={caseData.syncTasks}
        onClose={() => setSyncModalOpen(false)}
        onToggleCrmField={handleToggleCrmField}
        onConfirmCrmSync={handleConfirmCrmSync}
        onToggleTaskSelect={handleToggleTaskSelect}
        onDispatchTasks={handleDispatchTasks}
        onAcknowledgeTask={handleAcknowledgeTask}
        onCopyText={handleCopyText}
      />

      {/* 导入新转写弹窗 */}
      <ImportTranscriptModal
        isOpen={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        onNotify={(msg) => showToast(msg)}
      />
    </div>
  );
}
