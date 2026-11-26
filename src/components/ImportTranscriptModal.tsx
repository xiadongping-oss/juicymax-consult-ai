import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import {
  X,
  Sparkles,
  Loader2,
  AlertTriangle,
  FileAudio2,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ImportTranscriptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

const SAMPLE_QUICK_TRANSCRIPT = `[00:12] 顾问：张小姐您好，看您今天想了解眼周和苹果肌，平时作息规律吗？
[00:45] 客户：刚生完二胎还在哺乳期，下个月要复工见重要客户，特别想把黑眼圈和法令纹填平，但我对麻药轻微过敏，而且不想被婆婆看出来。
[01:30] 顾问：收到！哺乳期属于注射与部分光电禁忌窗口，我们今天绝对不给您做破皮或侵入性填充，先给您做无创舒敏导入，等断奶后再安排骨相复位方案。`;

interface QuickParsedResult {
  criticalAlerts: string;
  aestheticConcerns: string;
  salesInsights: string;
  actionPlan: string;
  modeUsed: 'gemini' | 'demo-fallback';
}

function getSafeGeminiApiKey(): string | undefined {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    if (metaEnv?.VITE_GEMINI_API_KEY) return metaEnv.VITE_GEMINI_API_KEY;
    if (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) {
      return process.env.GEMINI_API_KEY;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export const ImportTranscriptModal: React.FC<ImportTranscriptModalProps> = ({
  isOpen,
  onClose,
  onNotify,
}) => {
  const [text, setText] = useState(SAMPLE_QUICK_TRANSCRIPT);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<QuickParsedResult | null>(null);

  const handleAnalyze = async () => {
    if (!text.trim()) return;
    setIsLoading(true);
    setResult(null);

    const apiKey = getSafeGeminiApiKey();

    if (apiKey) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const prompt = `你是医美首席面诊顾问助理。请从下面这段面诊录音转写中提取4项内容并用JSON返回（字段名: criticalAlerts, aestheticConcerns, salesInsights, actionPlan，全部使用简洁专业的中文字符串）：\n\n${text}`;
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: { temperature: 0.2 },
        });
        const raw = (response.text || '').replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(raw);
        setResult({
          criticalAlerts: parsed.criticalAlerts || '未检测到显著医疗禁忌',
          aestheticConcerns: parsed.aestheticConcerns || '已记录诉求',
          salesInsights: parsed.salesInsights || '已提取隐性诉求',
          actionPlan: parsed.actionPlan || '建议分阶段跟进',
          modeUsed: 'gemini',
        });
        setIsLoading(false);
        return;
      } catch {
        // Fallback gracefully
      }
    }

    setTimeout(() => {
      const hasAllergyOrFeed = /哺乳|孕|过敏|心脏病|疤痕|生完|海鲜|青霉素/.test(text);
      const hasPrivacy = /婆婆|老公|瞒|闺蜜|同事|看不出/.test(text);
      setResult({
        criticalAlerts: hasAllergyOrFeed
          ? '检测到特殊生理期或过敏风险关键词（如哺乳期/表麻过敏等），已自动阻断侵入性注射与破皮光电，仅允许无创舒敏护理。'
          : '暂未触发重大生理禁忌红线，仍建议术前常规核查既往注射史。',
        aestheticConcerns:
          '主要诉求集中在面中部疲态、黑眼圈/眼周状态与轮廓紧致度，强调自然过渡、零恢复期。',
        salesInsights: hasPrivacy
          ? '存在重要复工/社交节点及家庭隐私忌讳，需采用“无痕交付+私域避讳称呼”策略建信。'
          : '建议先以确定性轻护理建立首诊信任，再逐步引导远期再生抗衰方案。',
        actionPlan:
          '本次：无创舒敏修护建信；跟进池：锁定断奶/节点后预约复诊评估（同步生成回访 SOP 与 CRM 跟进商机）。',
        modeUsed: 'demo-fallback',
      });
      setIsLoading(false);
    }, 650);
  };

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
            className="relative bg-white w-full sm:max-w-2xl max-h-[88vh] rounded-t-[20px] sm:rounded-[18px] shadow-2xl border border-neutral-200 flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-neutral-200/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FileAudio2 className="w-4 h-4 text-[#D44D70]" />
                <div>
                  <h2 className="text-base font-semibold text-neutral-950">
                    导入新录音转写 · 实时解析演练
                  </h2>
                  <p className="text-xs text-neutral-500">
                    支持粘贴转写文本，测试高危红线拦截与结构化提取
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-neutral-700">口语化面诊转写文本</span>
                <button
                  onClick={() => {
                    setText(SAMPLE_QUICK_TRANSCRIPT);
                    setResult(null);
                  }}
                  className="text-[#D44D70] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" /> 载入“哺乳期高危拦截”样例
                </button>
              </div>

              <textarea
                rows={5}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="请粘贴录音卡转写对话或口语化面诊记录..."
                className="w-full p-3.5 text-xs leading-relaxed rounded-[12px] border border-neutral-200 bg-[#FAFAFA] focus:bg-white focus:outline-none focus:border-neutral-400"
              />

              <button
                onClick={handleAnalyze}
                disabled={isLoading || !text.trim()}
                className="ui-btn-primary w-full py-2.5 disabled:opacity-40 text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> 正在解析转写内容...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#FADEE4]" /> 立即提取高危红线与分岗档案
                  </>
                )}
              </button>

              {result && (
                <div className="space-y-3 pt-3 border-t border-neutral-100 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-neutral-900 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      实时提取结果
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-500">
                      {result.modeUsed === 'gemini' ? 'Gemini 实时解析' : '本地演示规则引擎'}
                    </span>
                  </div>

                  <div className="p-3 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/80 border-l-[3px] border-l-red-500 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-medium text-red-700">高危医疗红线</div>
                      <p className="mt-0.5 text-neutral-700 leading-relaxed">{result.criticalAlerts}</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/80">
                    <div className="font-medium text-neutral-900">美学诉求归纳</div>
                    <p className="mt-0.5 text-neutral-600 leading-relaxed">{result.aestheticConcerns}</p>
                  </div>

                  <div className="p-3 rounded-[12px] bg-[#FFF8FA] border border-[#FADEE4]">
                    <div className="font-medium text-neutral-900">隐性动机洞察</div>
                    <p className="mt-0.5 text-neutral-700 leading-relaxed">{result.salesInsights}</p>
                  </div>

                  <div className="p-3 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/80">
                    <div className="font-medium text-neutral-900">分阶段执行与跟进池</div>
                    <p className="mt-0.5 text-neutral-600 leading-relaxed">{result.actionPlan}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 py-3 bg-[#FAFAFA] border-t border-neutral-200/80 flex items-center justify-between text-xs shrink-0 pb-safe">
              <span className="text-neutral-500">主工作台保留“林女士 38分钟旗舰案例”</span>
              <button
                onClick={() => {
                  onClose();
                  onNotify('已切回旗舰演示案例：林女士');
                }}
                className="ui-btn-secondary px-3.5 py-1.5 text-xs cursor-pointer"
              >
                返回旗舰案例
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
