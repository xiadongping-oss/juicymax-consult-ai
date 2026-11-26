import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { ArrowUpRight } from 'lucide-react';
import { ConsultCaseData, QuadrantBubble, SankeyNode } from '../types';

interface AnalyticsDashboardProps {
  data: ConsultCaseData;
  onJumpToTranscript: (transcriptId: string) => void;
}

const KPI_STYLE_MAP = {
  rose: { stroke: '#D44D70', fill: '#FCEBF0', dot: 'bg-[#D44D70]' },
  amber: { stroke: '#B45309', fill: '#FEF3DF', dot: 'bg-amber-600' },
  teal: { stroke: '#171413', fill: '#EFEFEF', dot: 'bg-[#171413]' },
  emerald: { stroke: '#0F9D76', fill: '#E6F7F1', dot: 'bg-emerald-600' },
};

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  data,
  onJumpToTranscript,
}) => {
  const { analytics } = data;
  const [selectedSankeyId, setSelectedSankeyId] = useState<string>('out-closed');
  const [selectedBubble, setSelectedBubble] = useState<QuadrantBubble>(
    analytics.quadrantBubbles[3]
  );

  const sankeyLayout = useMemo(() => {
    const svgW = 760;
    const svgH = 340;
    const nodeW = 168;
    const colX = [16, (svgW - nodeW) / 2, svgW - nodeW - 16];

    const colNodes: Record<number, SankeyNode[]> = { 0: [], 1: [], 2: [] };
    analytics.sankeyNodes.forEach((n) => colNodes[n.col].push(n));

    const positions: Record<
      string,
      { x: number; y: number; w: number; h: number; node: SankeyNode }
    > = {};

    [0, 1, 2].forEach((col) => {
      const list = colNodes[col];
      const gap = col === 2 ? 26 : 16;
      const topPad = col === 2 ? 42 : 20;
      const availH = svgH - topPad * 2 - gap * (list.length - 1);
      const nodeH = Math.floor(availH / list.length);
      list.forEach((node, idx) => {
        positions[node.id] = {
          x: colX[col],
          y: topPad + idx * (nodeH + gap),
          w: nodeW,
          h: nodeH,
          node,
        };
      });
    });

    const sourceOffsets: Record<string, number> = {};
    const targetOffsets: Record<string, number> = {};
    const totalOut: Record<string, number> = {};
    const totalIn: Record<string, number> = {};

    analytics.sankeyLinks.forEach((l) => {
      totalOut[l.source] = (totalOut[l.source] || 0) + l.value;
      totalIn[l.target] = (totalIn[l.target] || 0) + l.value;
    });

    const paths = analytics.sankeyLinks.map((l, idx) => {
      const src = positions[l.source];
      const tgt = positions[l.target];
      const srcSpan = src.h * 0.72;
      const tgtSpan = tgt.h * 0.72;
      const srcThick = Math.max(6, (l.value / (totalOut[l.source] || 1)) * srcSpan);
      const tgtThick = Math.max(6, (l.value / (totalIn[l.target] || 1)) * tgtSpan);

      const sUsed = sourceOffsets[l.source] || 0;
      const tUsed = targetOffsets[l.target] || 0;
      sourceOffsets[l.source] = sUsed + srcThick + 2;
      targetOffsets[l.target] = tUsed + tgtThick + 2;

      const x1 = src.x + src.w;
      const y1 = src.y + src.h * 0.14 + sUsed + srcThick / 2;
      const x2 = tgt.x;
      const y2 = tgt.y + tgt.h * 0.14 + tUsed + tgtThick / 2;
      const cx1 = x1 + (x2 - x1) * 0.48;
      const cx2 = x1 + (x2 - x1) * 0.52;

      const isActive =
        !selectedSankeyId ||
        l.source === selectedSankeyId ||
        l.target === selectedSankeyId;

      return {
        id: `link-${idx}`,
        d: `M ${x1} ${y1} C ${cx1} ${y1}, ${cx2} ${y2}, ${x2} ${y2}`,
        strokeWidth: (srcThick + tgtThick) / 2,
        color: src.node.color,
        isActive,
        link: l,
      };
    });

    return { svgW, svgH, positions, paths };
  }, [analytics.sankeyNodes, analytics.sankeyLinks, selectedSankeyId]);

  const activeSankeyNode = analytics.sankeyNodes.find((n) => n.id === selectedSankeyId);
  const eventPoints = analytics.sentimentTrustSeries.filter((p) => p.eventTitle);

  return (
    <div className="space-y-5 pb-8">
      {/* 4 维核心 KPI 卡片（BoardUI 极简留白风格） */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {analytics.kpis.map((kpi) => {
          const style = KPI_STYLE_MAP[kpi.accent];
          return (
            <div key={kpi.id} className="ui-card p-4 sm:p-5 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                    <p className="text-xs text-neutral-500">{kpi.label}</p>
                  </div>
                  <p className="text-2xl font-semibold tracking-tight text-neutral-950 mt-2 tabular-nums">
                    {kpi.value}
                  </p>
                </div>
                <div className="w-20 h-11 shrink-0 mt-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={kpi.sparkline}>
                      <Area
                        type="monotone"
                        dataKey="val"
                        stroke={style.stroke}
                        strokeWidth={1.8}
                        fill={style.fill}
                        isAnimationActive={false}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-neutral-100 flex items-center justify-between gap-1.5 flex-wrap text-[11px]">
                <span className="text-neutral-500">{kpi.subLabel}</span>
                <span className="px-2 py-0.5 rounded-[6px] bg-neutral-100 text-neutral-700 font-medium shrink-0">
                  {kpi.trend}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 01 情绪 × 信任度双轨时序波形图 */}
      <section className="ui-card p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-neutral-400">01</span>
              <h3 className="text-[15px] font-semibold tracking-tight text-neutral-950">
                情绪波动 × 专业信任爬坡双轨图
              </h3>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              追踪 38 分钟内客户从戒备试探到高信任成单的转折点
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs shrink-0 text-neutral-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#D44D70]" /> 客户情绪
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#171413]" /> 专业信任
            </span>
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={analytics.sentimentTrustSeries}
              margin={{ top: 10, right: 12, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gradSentiment" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D44D70" stopOpacity={0.22} />
                  <stop offset="95%" stopColor="#D44D70" stopOpacity={0.01} />
                </linearGradient>
                <linearGradient id="gradTrust" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#171413" stopOpacity={0.14} />
                  <stop offset="95%" stopColor="#171413" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F2" />
              <XAxis dataKey="timeLabel" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const pt = payload[0].payload;
                  return (
                    <div className="bg-white border border-neutral-200 rounded-[12px] p-3 shadow-lg text-xs max-w-[240px]">
                      <div className="font-medium text-neutral-900 mb-1.5">
                        {pt.timeLabel} · {pt.stage}
                      </div>
                      <div className="flex items-center justify-between gap-4 text-[#D44D70]">
                        <span>情绪指数</span>
                        <span className="font-mono font-semibold">{pt.sentiment}</span>
                      </div>
                      <div className="flex items-center justify-between gap-4 text-neutral-900 mt-0.5">
                        <span>信任指数</span>
                        <span className="font-mono font-semibold">{pt.trust}</span>
                      </div>
                      {pt.eventDesc && (
                        <p className="mt-2 pt-2 border-t border-neutral-100 text-[11px] text-neutral-500 leading-relaxed">
                          {pt.eventDesc}
                        </p>
                      )}
                    </div>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="sentiment"
                stroke="#D44D70"
                strokeWidth={2}
                fill="url(#gradSentiment)"
                activeDot={{ r: 4 }}
              />
              <Area
                type="monotone"
                dataKey="trust"
                stroke="#171413"
                strokeWidth={2}
                fill="url(#gradTrust)"
                activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* 转折锚点胶囊 */}
        <div className="mt-4 pt-4 border-t border-neutral-100">
          <div className="text-[11px] text-neutral-400 mb-2">
            关键转折锚点（点击定位原声）
          </div>
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {eventPoints.map((pt) => (
              <button
                key={pt.timeLabel}
                onClick={() => pt.transcriptId && onJumpToTranscript(pt.transcriptId)}
                className="ui-btn-secondary shrink-0 text-left px-3 py-2 cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-3 text-[11px]">
                  <span className="font-mono text-[#D44D70]">{pt.timeLabel}</span>
                  <span className="text-neutral-400 group-hover:text-neutral-700">
                    信任 {pt.trust}
                  </span>
                </div>
                <div className="text-xs font-medium text-neutral-800 mt-0.5">{pt.eventTitle}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 02 全链路桑基流向图 */}
      <section className="ui-card p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-neutral-400">02</span>
              <h3 className="text-[15px] font-semibold tracking-tight text-neutral-950">
                诉求 → 骨肉皮全层归因 → 商业转化桑基图
              </h3>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              点击任意节点高亮上下游链路并查看对应方案详情
            </p>
          </div>
          <span className="text-[11px] text-neutral-400 sm:hidden">← 左右滑动查看完整链路 →</span>
        </div>

        <div className="overflow-x-auto custom-scrollbar pb-2">
          <div className="min-w-[660px]">
            <svg
              viewBox={`0 0 ${sankeyLayout.svgW} ${sankeyLayout.svgH}`}
              className="w-full h-auto select-none"
            >
              <text x="16" y="13" fontSize="11" fontWeight="500" fill="#71717A">
                01 · 客户显性/隐性诉求
              </text>
              <text x="296" y="13" fontSize="11" fontWeight="500" fill="#71717A">
                02 · 骨·肉·皮 三层美学归因
              </text>
              <text x="576" y="13" fontSize="11" fontWeight="500" fill="#71717A">
                03 · 商业转化与跟进池
              </text>

              {sankeyLayout.paths.map((p) => (
                <path
                  key={p.id}
                  d={p.d}
                  fill="none"
                  stroke={p.color}
                  strokeWidth={p.strokeWidth}
                  strokeOpacity={p.isActive ? 0.28 : 0.06}
                  className="transition-all duration-300"
                >
                  <title>{p.link.label}</title>
                </path>
              ))}

              {Object.values(sankeyLayout.positions).map(({ x, y, w, h, node }) => {
                const isSelected = selectedSankeyId === node.id;
                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedSankeyId(node.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx={10}
                      fill={isSelected ? '#171413' : '#FFFFFF'}
                      stroke={isSelected ? '#171413' : '#E5E7EB'}
                      strokeWidth={1.2}
                    />
                    <rect x={x + 4} y={y + 8} width={3} height={h - 16} rx={1.5} fill={node.color} />
                    <text
                      x={x + 14}
                      y={y + h * 0.36}
                      fontSize="11.5"
                      fontWeight="600"
                      fill={isSelected ? '#FFFFFF' : '#171413'}
                    >
                      {node.label}
                    </text>
                    <text
                      x={x + 14}
                      y={y + h * 0.62}
                      fontSize="10"
                      fill={isSelected ? '#A1A1AA' : '#71717A'}
                    >
                      {node.subLabel}
                    </text>
                    <text
                      x={x + 14}
                      y={y + h * 0.85}
                      fontSize="10.5"
                      fontWeight="500"
                      fill={isSelected ? '#FADEE4' : node.color}
                    >
                      {node.amountLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {activeSankeyNode && (
          <div className="mt-3 p-3.5 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: activeSankeyNode.color }}
                />
                <span className="text-xs font-medium text-neutral-900">
                  {activeSankeyNode.label} · {activeSankeyNode.amountLabel}
                </span>
              </div>
              <p className="text-xs text-neutral-600">{activeSankeyNode.detail}</p>
            </div>
            {activeSankeyNode.transcriptId && (
              <button
                onClick={() => onJumpToTranscript(activeSankeyNode.transcriptId!)}
                className="ui-btn-secondary shrink-0 px-3 py-1.5 text-xs flex items-center gap-1 cursor-pointer self-start sm:self-center"
              >
                溯源原声 <ArrowUpRight className="w-3.5 h-3.5 text-[#D44D70]" />
              </button>
            )}
          </div>
        )}
      </section>

      {/* 03 & 04 并排：六维雷达图 + 四象限气泡升单矩阵 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="ui-card p-4 sm:p-6 flex flex-col">
          <div className="mb-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-neutral-400">03</span>
              <h3 className="text-[15px] font-semibold tracking-tight text-neutral-950">
                六维客户画像 vs 高净值复购均线
              </h3>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              隐私保密(96)与美商成熟度(92)突出，需匹配高知无痕方案
            </p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={analytics.radarSeries}>
                <PolarGrid stroke="#E5E7EB" />
                <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11, fill: '#52525B' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="林女士（实测）"
                  dataKey="client"
                  stroke="#D44D70"
                  fill="#D44D70"
                  fillOpacity={0.22}
                  strokeWidth={2}
                />
                <Radar
                  name="高净值复购均线"
                  dataKey="benchmark"
                  stroke="#171413"
                  fill="#171413"
                  fillOpacity={0.07}
                  strokeDasharray="4 3"
                  strokeWidth={1.6}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    borderColor: '#E5E7EB',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
            {analytics.radarSeries.slice(0, 4).map((r) => (
              <div key={r.dimension} className="p-2.5 rounded-[10px] bg-neutral-50 border border-neutral-100">
                <div className="flex justify-between text-neutral-700 font-medium">
                  <span>{r.dimension}</span>
                  <span className="font-mono text-[#D44D70]">{r.client}</span>
                </div>
                <p className="text-neutral-400 mt-0.5 line-clamp-1">{r.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="ui-card p-4 sm:p-6 flex flex-col">
          <div className="mb-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-neutral-400">04</span>
              <h3 className="text-[15px] font-semibold tracking-tight text-neutral-950">
                确定性→再生高利 四象限气泡升单路径
              </h3>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              点击任意气泡查看“好卖的加有风险的”品项切入节奏
            </p>
          </div>

          <div className="flex-1 min-h-[250px]">
            <svg viewBox="0 0 460 280" className="w-full h-auto select-none">
              <defs>
                <marker
                  id="arrowInk"
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0,0 L0,6 L7,3 z" fill="#171413" />
                </marker>
              </defs>

              <rect x="44" y="18" width="196" height="114" fill="#FAFAFA" rx="8" />
              <rect x="242" y="18" width="198" height="114" fill="#FFF8FA" rx="8" />
              <rect x="44" y="134" width="196" height="114" fill="#F4FBF8" rx="8" />
              <rect x="242" y="134" width="198" height="114" fill="#FAFAFA" rx="8" />

              <line x1="241" y1="18" x2="241" y2="248" stroke="#E4E4E7" strokeDasharray="4 3" />
              <line x1="44" y1="133" x2="440" y2="133" stroke="#E4E4E7" strokeDasharray="4 3" />

              <text x="52" y="34" fontSize="9.5" fontWeight="500" fill="#71717A">
                高毛利高频维养区
              </text>
              <text x="432" y="30" textAnchor="end" fontSize="9.5" fontWeight="500" fill="#D44D70">
                ★ 高利再生升单区
              </text>
              <text x="52" y="240" fontSize="9.5" fontWeight="500" fill="#0F9D76">
                ✓ 确定性建信入口
              </text>
              <text x="432" y="240" textAnchor="end" fontSize="9.5" fontWeight="500" fill="#71717A">
                首诊慎推观察区
              </text>

              <text x="241" y="268" textAnchor="middle" fontSize="10" fill="#71717A">
                信任门槛（左：确定性即刻兑现 → 右：非确定性远期再生）
              </text>
              <text
                x="16"
                y="133"
                textAnchor="middle"
                fontSize="10"
                fill="#71717A"
                transform="rotate(-90 16 133)"
              >
                客单毛利 & 长期价值
              </text>

              {(() => {
                const mapX = (x: number) => 44 + (x / 100) * 396;
                const mapY = (y: number) => 248 - (y / 100) * 230;
                const b = analytics.quadrantBubbles;
                const d = [b[0], b[1], b[2], b[3], b[4]]
                  .map((item, i) => `${i === 0 ? 'M' : 'L'} ${mapX(item.x)} ${mapY(item.y)}`)
                  .join(' ');
                return (
                  <path
                    d={d}
                    fill="none"
                    stroke="#171413"
                    strokeOpacity="0.45"
                    strokeWidth="1.6"
                    strokeDasharray="4 4"
                    markerEnd="url(#arrowInk)"
                  />
                );
              })()}

              {analytics.quadrantBubbles.map((item, idx) => {
                const cx = 44 + (item.x / 100) * 396;
                const cy = 248 - (item.y / 100) * 230;
                const r = 13 + item.freq * 3.2;
                const isClosed = item.status === 'closed';
                const isSelected = selectedBubble.id === item.id;
                const fill = isClosed ? '#171413' : '#D44D70';

                return (
                  <g
                    key={item.id}
                    onClick={() => setSelectedBubble(item)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={r + 5}
                        fill="none"
                        stroke={fill}
                        strokeWidth="1.5"
                        strokeOpacity="0.4"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill={fill}
                      fillOpacity={isSelected ? 0.96 : 0.82}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <text
                      x={cx}
                      y={cy + 3}
                      textAnchor="middle"
                      fontSize="9.5"
                      fontWeight="600"
                      fill="#FFFFFF"
                    >
                      {idx + 1}
                    </text>
                    <text
                      x={cx}
                      y={cy + r + 13}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="500"
                      fill="#27272A"
                    >
                      {item.shortName}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="mt-2 p-3.5 rounded-[12px] bg-[#FAFAFA] border border-neutral-200/80 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded-[6px] text-[10px] font-medium ${
                    selectedBubble.status === 'closed'
                      ? 'bg-[#171413] text-white'
                      : 'bg-[#FADEE4] text-[#171413]'
                  }`}
                >
                  {selectedBubble.timing}
                </span>
                <span className="font-medium text-neutral-900">{selectedBubble.name}</span>
              </div>
              <span className="font-mono text-[#D44D70]">{selectedBubble.priceLabel}</span>
            </div>
            <p className="text-neutral-600 mt-1.5 leading-relaxed">{selectedBubble.logic}</p>
          </div>
        </section>
      </div>

      {/* 05 12 个月 LTV 生命周期预测曲线 */}
      <section className="ui-card p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-neutral-400">05</span>
              <h3 className="text-[15px] font-semibold tracking-tight text-neutral-950">
                12 个月 LTV 收益预测：AI 精准回访 vs 传统随访
              </h3>
            </div>
            <p className="text-xs text-neutral-500 mt-1">
              量化 T+30 对比照与 T+60 童颜升单对客户终身价值的长期拉动
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-[10px] bg-neutral-100 text-xs font-medium text-neutral-800 shrink-0 self-start sm:self-center">
            预期 LTV <span className="font-mono text-[#D44D70]">¥62,800</span> · 提升 +192%
          </div>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={analytics.ltvForecast}
              margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gradLtvAi" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#171413" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#171413" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F2" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#71717A' }} axisLine={false} tickLine={false} />
              <YAxis
                tickFormatter={(v) => `¥${(v / 1000).toFixed(0)}k`}
                tick={{ fontSize: 11, fill: '#71717A' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                formatter={(val: number, name: string) => [
                  `¥${val.toLocaleString()}`,
                  name,
                ]}
                contentStyle={{
                  borderRadius: '10px',
                  borderColor: '#E5E7EB',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Area
                type="monotone"
                name="AI 精准回访闭环预测"
                dataKey="aiSop"
                stroke="#171413"
                strokeWidth={2.2}
                fill="url(#gradLtvAi)"
              />
              <Area
                type="monotone"
                name="传统粗放随访均值"
                dataKey="traditional"
                stroke="#D44D70"
                strokeDasharray="5 4"
                strokeWidth={1.8}
                fill="#FADEE4"
                fillOpacity={0.15}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* 基础双图：话语权 & 科室协同 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <section className="ui-card p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-semibold text-neutral-950">
              基础 01 · 话语权占比与阶段耗时
            </h3>
            <span className="text-[11px] text-neutral-500 bg-neutral-100 px-2.5 py-0.5 rounded-full whitespace-nowrap">
              黄金倾听比 44:56
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-44 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.talkRatio}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={42}
                    outerRadius={64}
                    paddingAngle={3}
                  >
                    <Cell fill="#171413" />
                    <Cell fill="#D44D70" />
                  </Pie>
                  <Tooltip formatter={(v: number) => `${v}%`} />
                </PieChart>
              </ResponsiveContainer>
              <div className="text-center text-xs text-neutral-500 -mt-2">
                客户表达 <span className="text-[#D44D70] font-medium">56%</span> · 顾问引导{' '}
                <span className="text-neutral-900 font-medium">44%</span>
              </div>
            </div>

            <div className="space-y-2.5">
              {analytics.stageDurations.map((st, idx) => (
                <div key={st.name} className="text-xs">
                  <div className="flex justify-between text-neutral-700 mb-1">
                    <span>{st.name}</span>
                    <span className="font-mono text-neutral-400">{st.minutes}m</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-neutral-100 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(st.minutes / 12) * 100}%`,
                        backgroundColor: idx % 2 === 0 ? '#171413' : '#D44D70',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="ui-card p-4 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-semibold text-neutral-950">
              基础 02 · 皮肤科 vs 注射科协同产值
            </h3>
            <span className="text-[11px] text-neutral-500 whitespace-nowrap shrink-0">
              目标 1:1.5
            </span>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.deptMix}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F2" />
                <XAxis dataKey="category" interval={0} tick={{ fontSize: 10, fill: '#71717A' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => `¥${(v / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 11, fill: '#71717A' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(v: number) => `¥${v.toLocaleString()}`}
                  contentStyle={{ borderRadius: '10px', borderColor: '#E5E7EB', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="skin" name="皮肤科（高频建信）" fill="#171413" radius={[5, 5, 0, 0]} />
                <Bar
                  dataKey="injection"
                  name="注射/光电（高值抗衰）"
                  fill="#D44D70"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};
