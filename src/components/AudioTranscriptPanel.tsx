import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Search,
  Radio,
  Sparkles,
  ChevronUp,
  X,
  MessageSquareQuote,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ChapterItem, SemanticTagType, TranscriptLine } from '../types';

export function formatTimeSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface AudioTranscriptPanelProps {
  deviceId: string;
  recordDate: string;
  durationLabel: string;
  durationSec: number;
  chapters: ChapterItem[];
  transcript: TranscriptLine[];
  currentTimeSec: number;
  isPlaying: boolean;
  playbackRate: number;
  highlightedLineId: string | null;
  jumpCounter: number;
  onTogglePlay: () => void;
  onSeek: (sec: number) => void;
  onChangeRate: (rate: number) => void;
  onSelectLine: (line: TranscriptLine) => void;
}

const TAG_FILTERS: { id: 'all' | SemanticTagType; label: string }[] = [
  { id: 'all', label: '全部原声' },
  { id: 'alert', label: '红线/隐私' },
  { id: 'insight', label: '隐性/建信' },
  { id: 'objection', label: '抗拒点' },
  { id: 'deal', label: '成交/回访' },
];

const TAG_DOT_MAP: Record<SemanticTagType, { dot: string; text: string; bg: string }> = {
  alert: { dot: 'bg-red-500', text: 'text-red-600', bg: 'bg-red-50/80' },
  insight: { dot: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50/80' },
  objection: { dot: 'bg-orange-500', text: 'text-orange-700', bg: 'bg-orange-50/80' },
  deal: { dot: 'bg-emerald-500', text: 'text-emerald-700', bg: 'bg-emerald-50/80' },
};

const WAVE_BARS = [32, 58, 44, 82, 65, 92, 50, 74, 38, 86, 62, 48, 78, 95, 56, 40, 70, 88, 52, 64, 42, 76, 58, 46];

export const AudioTranscriptPanel: React.FC<AudioTranscriptPanelProps> = ({
  deviceId,
  recordDate,
  durationLabel,
  durationSec,
  chapters,
  transcript,
  currentTimeSec,
  isPlaying,
  playbackRate,
  highlightedLineId,
  jumpCounter,
  onTogglePlay,
  onSeek,
  onChangeRate,
  onSelectLine,
}) => {
  const [filterTag, setFilterTag] = useState<'all' | SemanticTagType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const lineRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const activeChapter = useMemo(() => {
    let current = chapters[0];
    for (const ch of chapters) {
      if (currentTimeSec >= ch.timeSec) current = ch;
    }
    return current;
  }, [chapters, currentTimeSec]);

  const filteredTranscript = useMemo(() => {
    return transcript.filter((line) => {
      const matchTag = filterTag === 'all' || line.semanticTag?.type === filterTag;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        line.text.toLowerCase().includes(q) ||
        line.semanticTag?.label.toLowerCase().includes(q) ||
        line.timeLabel.includes(q);
      return matchTag && matchSearch;
    });
  }, [transcript, filterTag, searchQuery]);

  useEffect(() => {
    if (!highlightedLineId) return;
    const targetExistsInFiltered = filteredTranscript.some((l) => l.id === highlightedLineId);
    if (!targetExistsInFiltered) {
      setFilterTag('all');
      setSearchQuery('');
    }
    const timer = setTimeout(() => {
      const el = lineRefs.current[highlightedLineId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
    return () => clearTimeout(timer);
  }, [highlightedLineId, jumpCounter, filteredTranscript]);

  const progressPct = Math.min(100, Math.max(0, (currentTimeSec / durationSec) * 100));

  return (
    <div className="ui-card flex flex-col h-full overflow-hidden">
      {/* 极简粉黑录音卡播放器头部 */}
      <div className="p-4 border-b border-neutral-100 bg-white shrink-0 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FADEE4]/60 text-[#171413]">
              <Radio className="w-3 h-3 text-[#D44D70] animate-pulse" />
              录音卡实录
            </span>
            <span className="text-[11px] text-neutral-500 truncate">{deviceId}</span>
          </div>
          <span className="text-[11px] font-mono text-neutral-400 shrink-0">{recordDate}</span>
        </div>

        {/* 曜石黑精巧波形播放条 */}
        <div className="bg-[#171413] text-white rounded-[12px] p-3 flex items-center gap-3">
          <button
            onClick={onTogglePlay}
            aria-label={isPlaying ? '暂停播放' : '播放录音'}
            className="w-8 h-8 rounded-full bg-[#FADEE4] hover:bg-[#f7cdd6] text-[#171413] flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between text-[11px] text-neutral-300 mb-1.5">
              <span className="truncate pr-2 text-white/90">
                {activeChapter ? `${activeChapter.timeLabel} ${activeChapter.title}` : '面诊全记录'}
              </span>
              <span className="font-mono shrink-0 text-[#FADEE4]">
                {formatTimeSec(currentTimeSec)} / {durationLabel}
              </span>
            </div>

            <div
              className="relative h-5 flex items-center gap-[3px] cursor-pointer group"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
                onSeek(Math.round(ratio * durationSec));
              }}
              title="点击跳转播放进度"
            >
              {WAVE_BARS.map((h, i) => {
                const barPct = ((i + 0.5) / WAVE_BARS.length) * 100;
                const passed = barPct <= progressPct;
                return (
                  <div
                    key={i}
                    style={{
                      height: `${isPlaying && passed ? Math.min(100, h + (i % 3) * 8) : h}%`,
                    }}
                    className={`flex-1 rounded-full transition-all duration-200 ${
                      passed
                        ? 'bg-[#F09BB1]'
                        : 'bg-white/20 group-hover:bg-white/35'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          <button
            onClick={() => {
              const rates = [1, 1.5, 2];
              const next = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
              onChangeRate(next);
            }}
            className="px-2 py-1 rounded-[8px] bg-white/10 hover:bg-white/20 text-[11px] font-mono text-neutral-200 shrink-0 cursor-pointer transition-colors"
            title="切换倍速"
          >
            {playbackRate}x
          </button>
        </div>

        {/* 章节快速索引 */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {chapters.map((ch) => {
            const isActive = activeChapter?.id === ch.id;
            return (
              <button
                key={ch.id}
                onClick={() => {
                  onSeek(ch.timeSec);
                  const firstLine = transcript.find((l) => l.chapterId === ch.id);
                  if (firstLine) onSelectLine(firstLine);
                }}
                className={`px-2.5 py-1 rounded-[8px] text-[11px] whitespace-nowrap transition-all shrink-0 cursor-pointer border ${
                  isActive
                    ? 'bg-[#171413] text-white border-[#171413] font-medium'
                    : 'bg-neutral-50 text-neutral-600 border-neutral-200/70 hover:bg-neutral-100'
                }`}
              >
                {ch.timeLabel} {ch.title.slice(0, 6)}
              </button>
            );
          })}
        </div>
      </div>

      {/* 极简搜索与标签筛选 */}
      <div className="px-3.5 py-2.5 border-b border-neutral-100 bg-neutral-50/50 shrink-0 space-y-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="检索原话、过敏史、材料名..."
            className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-neutral-200/80 rounded-[10px] focus:outline-none focus:border-neutral-400 text-neutral-700 placeholder:text-neutral-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {TAG_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterTag(f.id)}
              className={`px-2.5 py-1 rounded-[8px] text-[11px] whitespace-nowrap transition-colors cursor-pointer ${
                filterTag === f.id
                  ? 'bg-[#171413] text-white font-medium'
                  : 'text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* 逐字稿对话流 */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-3.5 space-y-2.5 bg-[#FAFAFA]">
        {filteredTranscript.length === 0 ? (
          <div className="py-12 text-center text-xs text-neutral-400">
            没有匹配的逐字稿片段，请更换关键词
          </div>
        ) : (
          filteredTranscript.map((line) => {
            const isConsultant = line.speaker === 'consultant';
            const isHighlighted = highlightedLineId === line.id;
            const tagStyle = line.semanticTag ? TAG_DOT_MAP[line.semanticTag.type] : null;

            return (
              <div
                key={`${line.id}-${isHighlighted ? jumpCounter : 0}`}
                ref={(el) => {
                  lineRefs.current[line.id] = el;
                }}
                onClick={() => onSelectLine(line)}
                className={`group rounded-[12px] p-3 border transition-all cursor-pointer ${
                  isHighlighted
                    ? 'border-[#D44D70] ring-2 ring-[#FADEE4] bg-[#FFF8FA] transcript-highlight-pulse'
                    : isConsultant
                    ? 'bg-white border-neutral-200/80 hover:border-neutral-300'
                    : 'bg-[#FFFDFD] border-[#FADEE4] hover:border-[#f0bac7]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                        isConsultant ? 'text-neutral-800' : 'text-[#B84A62]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isConsultant ? 'bg-neutral-800' : 'bg-[#D44D70]'
                        }`}
                      />
                      {isConsultant ? '顾问 · 苏菲' : '客户 · 林女士'}
                    </span>
                    <span className="font-mono text-[11px] text-neutral-400 group-hover:text-neutral-700">
                      {line.timeLabel}
                    </span>
                  </div>

                  {line.semanticTag && tagStyle && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${tagStyle.bg} ${tagStyle.text}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${tagStyle.dot}`} />
                      {line.semanticTag.label}
                    </span>
                  )}
                </div>

                <p className="text-[13px] leading-relaxed text-neutral-700 font-normal">
                  {line.text}
                </p>
              </div>
            );
          })
        )}
      </div>

      {/* 底部极简溯源说明 */}
      <div className="px-3.5 py-2 bg-white border-t border-neutral-100 text-[11px] text-neutral-400 flex items-center justify-between shrink-0">
        <span className="flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-[#D44D70]" />
          点击右侧任意时间戳或图表节点可溯源原声
        </span>
        <span className="font-mono">{transcript.length} 段</span>
      </div>
    </div>
  );
};

interface MobileMiniPlayerDockProps {
  currentTimeSec: number;
  durationSec: number;
  durationLabel: string;
  isPlaying: boolean;
  activeChapterTitle: string;
  onTogglePlay: () => void;
  onOpenSheet: () => void;
}

export const MobileMiniPlayerDock: React.FC<MobileMiniPlayerDockProps> = ({
  currentTimeSec,
  durationSec,
  durationLabel,
  isPlaying,
  activeChapterTitle,
  onTogglePlay,
  onOpenSheet,
}) => {
  const pct = Math.min(100, Math.max(0, (currentTimeSec / durationSec) * 100));
  return (
    <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#171413]/95 backdrop-blur-md text-white border-t border-white/10 shadow-2xl pb-safe no-print">
      <div className="h-0.5 bg-white/10 w-full">
        <div
          className="h-full bg-[#FADEE4] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="px-3.5 py-2.5 flex items-center justify-between gap-2.5">
        <button
          onClick={onTogglePlay}
          aria-label={isPlaying ? '暂停录音' : '播放录音'}
          className="w-8 h-8 rounded-full bg-[#FADEE4] text-[#171413] flex items-center justify-center shrink-0 active:scale-95"
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
        </button>

        <div onClick={onOpenSheet} className="flex-1 min-w-0 cursor-pointer">
          <div className="flex items-center gap-1.5 text-[11px] text-[#FADEE4] font-medium">
            <Radio className={`w-3 h-3 ${isPlaying ? 'animate-pulse' : ''}`} />
            <span className="truncate">{activeChapterTitle}</span>
          </div>
          <div className="text-[11px] font-mono text-neutral-400 mt-0.5">
            {formatTimeSec(currentTimeSec)} / {durationLabel} · 点击展开原声
          </div>
        </div>

        <button
          onClick={onOpenSheet}
          className="px-3 py-1.5 rounded-[10px] bg-white/12 hover:bg-white/20 text-xs font-medium flex items-center gap-1 shrink-0 border border-white/10"
        >
          <MessageSquareQuote className="w-3.5 h-3.5 text-[#FADEE4]" />
          原声
          <ChevronUp className="w-3.5 h-3.5 text-neutral-400" />
        </button>
      </div>
    </div>
  );
};

interface MobileTranscriptSheetProps {
  isOpen: boolean;
  onClose: () => void;
  panelProps: AudioTranscriptPanelProps;
}

export const MobileTranscriptSheet: React.FC<MobileTranscriptSheetProps> = ({
  isOpen,
  onClose,
  panelProps,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-xs"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative bg-[#F7F7F8] rounded-t-[20px] h-[86vh] flex flex-col shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3 bg-white border-b border-neutral-200 flex items-center justify-between shrink-0">
              <span className="text-xs font-medium text-neutral-800">录音卡原声溯源</span>
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 p-2.5">
              <AudioTranscriptPanel {...panelProps} />
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
