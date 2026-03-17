import { useState } from "react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, ResponsiveContainer, Tooltip,
} from "recharts";

interface Question {
  id: number;
  title: string;
  content: string;
  question: string;
  status: string;
  reason: string;
  userGroup: string;
  subQuestion: string;
  recommendQuestion: string;
  tags: string[];
}

interface Props {
  question: Question;
  onClose: () => void;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const userInfoRows = [
  { name: "付费意向评分", value: "231#手机云参数#0.207#Level-2#0.665#同账会员#0" },
  { name: "小额付费产品品牌到购历史流失用户", value: "207:2, 231:2, 157:2" },
  { name: "当前股票持仓市值区间", value: "100-500万" },
  { name: "历史购买过付费产品", value: "手机超级Level-2" },
  { name: "付费产品累计购买次数", value: "4" },
  { name: "近2年付费产品品项可用", value: "同账会员" },
  { name: "付费VIP等级", value: "VIP" },
  { name: "付费产品标识", value: "成功开通" },
  { name: "付费产品购买力", value: "100万以上" },
  { name: "近一年付费金额", value: "27.0" },
  { name: "近7天手机平均在线时长区间", value: "大于40分钟" },
  { name: "手机锁屏操作系统", value: "android" },
];

const watchedStocks = [
  { code: "605089", name: "茶花股份", change: "+2.34%", up: true },
  { code: "300750", name: "宁德时代", change: "+1.12%", up: true },
  { code: "600519", name: "贵州茅台", change: "-0.45%", up: false },
  { code: "002594", name: "比亚迪", change: "+3.21%", up: true },
  { code: "688981", name: "中芯国际", change: "-1.03%", up: false },
  { code: "000858", name: "五粮液", change: "+0.67%", up: true },
];

const userBehaviors = [
  { time: "03-10 14:32", action: "浏览", target: "茶花股份(605089)", detail: "股票详情页，停留 2m 34s", color: "#1677ff", bg: "#e6f7ff" },
  { time: "03-10 14:28", action: "搜索", target: "茶花股份海外业务", detail: "搜索栏关键词检索", color: "#52c41a", bg: "#f6ffed" },
  { time: "03-10 13:55", action: "关注", target: "茶花股份", detail: "添加至自选股列表", color: "#faad14", bg: "#fffbe6" },
  { time: "03-10 13:41", action: "浏览", target: "快消品行业板块", detail: "行业板块涨跌，停留 1m 12s", color: "#1677ff", bg: "#e6f7ff" },
  { time: "03-10 11:20", action: "资讯", target: "茶花股份季报解读", detail: "投顾资讯，阅读完成率 76%", color: "#722ed1", bg: "#f9f0ff" },
  { time: "03-09 16:45", action: "浏览", target: "K线图（30日）", detail: "查看近5日成交量放量情况", color: "#1677ff", bg: "#e6f7ff" },
  { time: "03-09 15:30", action: "问答", target: "茶花股份盈利能力如何？", detail: "向AI投顾提问，获得回答", color: "#eb2f96", bg: "#fff0f6" },
  { time: "03-09 10:12", action: "买入", target: "茶花股份 200股", detail: "委托价 ¥14.85，成交确认", color: "#cf1322", bg: "#fff2f0" },
];

const aiRadarData = [
  { dim: "真实逻辑性", score: 85, fullScore: 100 },
  { dim: "内容专业性", score: 92, fullScore: 100 },
  { dim: "内容时效性", score: 88, fullScore: 100 },
  { dim: "内容吸引力", score: 90, fullScore: 100 },
  { dim: "用户相关性", score: 84, fullScore: 100 },
];

const aiTotalScore = Math.round(aiRadarData.reduce((s, d) => s + d.score, 0) / aiRadarData.length);

// ─── Prompt ───────────────────────────────────────────────────────────────────

const promptTemplate = `你是一位专业的金融投顾助手，负责为用户生成高质量的个股热点推荐问句。

## 任务目标
根据以下背景信息，为目标用户生成一个具有吸引力和时效性的推荐问句，帮助用户深入了解该个股的当前热点。

## 背景信息

### 个股基本信息
- 股票名称：{stock_name}
- 股票代码：{stock_code}
- 所属行业：{industry}
- 市值规模：{market_cap}

### 当前热点事件
{hot_event_summary}

### 大盘行情
- 生成时间：{gen_time}
- 上证指数：{sh_index}（{sh_change}）
- 市场情绪：{market_sentiment}

### 目标用户画像
- 用户群体：{user_group}
- 风险偏好：{risk_level}
- 近期行为：{recent_behavior}
- KYC标签：{kyc_tags}

## 生成要求
1. 问句需紧扣当前热点事件：{hot_event_keyword}
2. 问句需体现以下分析维度：{analysis_dimension}
3. 问句长度控制在 {min_len}~{max_len} 字之间
4. 语气应符合{tone_style}风格，避免夸大性描述
5. 需包含以下关键信息点：{key_info_points}

## 输出格式
请输出：
1. 推荐问句（主问句）
2. 推荐理由（2~3句话，说明为何该问句对目标用户有价值）
3. 子问句列表（{sub_question_count}个，覆盖不同分析角度）

## 参考输出示例
主问句：{example_question}
推荐理由：{example_reason}
子问句：{example_sub_questions}`;

const paramValues: Record<string, { value: string; color: string; bg: string }> = {
  stock_name: { value: "茶花股份", color: "#1677ff", bg: "#e6f7ff" },
  stock_code: { value: "605089", color: "#1677ff", bg: "#e6f7ff" },
  industry: { value: "家居用品/日用消费品", color: "#1677ff", bg: "#e6f7ff" },
  market_cap: { value: "中小盘（48亿元）", color: "#1677ff", bg: "#e6f7ff" },
  hot_event_summary: { value: "2025年报海外收入同比+43%，东南亚/中东放量，境外占比升至32%", color: "#389e0d", bg: "#f6ffed" },
  gen_time: { value: "2026-03-10 09:15:22", color: "#722ed1", bg: "#f9f0ff" },
  sh_index: { value: "3,367.65", color: "#722ed1", bg: "#f9f0ff" },
  sh_change: { value: "+0.82%", color: "#389e0d", bg: "#f6ffed" },
  market_sentiment: { value: "偏多·活跃，北向资金净流入", color: "#722ed1", bg: "#f9f0ff" },
  user_group: { value: "成长型投资者", color: "#d46b08", bg: "#fff7e6" },
  risk_level: { value: "R3 稳健偏进取", color: "#d46b08", bg: "#fff7e6" },
  recent_behavior: { value: "近7日浏览股票详情3次，已加入自选，曾提问盈利能力", color: "#d46b08", bg: "#fff7e6" },
  kyc_tags: { value: "消费赛道偏好、关注出海概念、注重成长性", color: "#d46b08", bg: "#fff7e6" },
  hot_event_keyword: { value: "海外拓展、业绩增长、出海战略", color: "#cf1322", bg: "#fff2f0" },
  analysis_dimension: { value: "二、盈利贡献与海外增长可持续性", color: "#cf1322", bg: "#fff2f0" },
  min_len: { value: "15", color: "#08979c", bg: "#e6fffb" },
  max_len: { value: "28", color: "#08979c", bg: "#e6fffb" },
  tone_style: { value: "专业客观、启发式提问", color: "#08979c", bg: "#e6fffb" },
  key_info_points: { value: "海外收入+43%、东南亚中东布局、境外占比32%", color: "#cf1322", bg: "#fff2f0" },
  sub_question_count: { value: "3", color: "#08979c", bg: "#e6fffb" },
  example_question: { value: "茶花股份海外拓展与业绩指引怎么看？", color: "#888", bg: "#f5f5f5" },
  example_reason: { value: "海外收入高速增长，出海战略持续兑现，适合成长型投资者跟踪", color: "#888", bg: "#f5f5f5" },
  example_sub_questions: { value: "①海外拓展路径 ②盈利能力变化 ③估值与成长空间", color: "#888", bg: "#f5f5f5" },
};

function renderPromptParts(template: string) {
  const parts: { type: "text" | "param"; content: string; key?: string }[] = [];
  const regex = /\{(\w+)\}/g;
  let lastIndex = 0;
  let match;
  while ((match = regex.exec(template)) !== null) {
    if (match.index > lastIndex) parts.push({ type: "text", content: template.slice(lastIndex, match.index) });
    parts.push({ type: "param", content: match[1], key: match[1] });
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < template.length) parts.push({ type: "text", content: template.slice(lastIndex) });
  return parts;
}

// ─── Eval Dimensions ─────────────────────────────────────────────────────────

const evalDimensions = [
  { key: "logic", name: "真实逻辑性" },
  { key: "professionalism", name: "内容专业性" },
  { key: "timeliness", name: "内容时效性" },
  { key: "attraction", name: "内容吸引力" },
  { key: "relevance", name: "用户相关性" },
];

// ─── Sub Components ───────────────────────────────────────────────────────────

const panelStyle: React.CSSProperties = {
  background: "#fff",
  borderRadius: 8,
  border: "1px solid #e8e8e8",
  boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
};

const panelHeaderStyle: React.CSSProperties = {
  padding: "8px 12px",
  borderBottom: "1px solid #f0f0f0",
  flexShrink: 0,
  display: "flex",
  alignItems: "center",
  gap: 8,
  background: "#fafafa",
};

function StarRating({ value, onChange }: { value: number; onChange?: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: "flex", gap: 1 }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          onClick={() => onChange?.(n)}
          onMouseEnter={() => onChange && setHover(n)}
          onMouseLeave={() => onChange && setHover(0)}
          style={{
            fontSize: 17, lineHeight: 1,
            color: n <= (hover || value) ? "#faad14" : "#ddd",
            cursor: onChange ? "pointer" : "default",
            transition: "color 0.1s",
            userSelect: "none",
          }}
        >★</span>
      ))}
    </div>
  );
}

// Custom radar label
function RadarLabel({ viewBox, value }: any) {
  const { cx, cy } = viewBox;
  return (
    <text x={cx} y={cy - 4} textAnchor="middle" dominantBaseline="middle"
      style={{ fontSize: 11, fill: "#555", fontWeight: 600 }}>{value}</text>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function EvaluationDetail({ question, onClose }: Props) {
  const [userTab, setUserTab] = useState<"basic" | "watch">("basic");
  const [promptMode, setPromptMode] = useState<"instance" | "template">("instance");
  const [starRatings, setStarRatings] = useState<Record<string, number>>({});
  const [manualSummary, setManualSummary] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const promptParts = renderPromptParts(promptTemplate);

  const calcTotal = (): number | null => {
    const vals = evalDimensions.map((d) => starRatings[d.key] || 0);
    if (vals.every((v) => v === 0)) return null;
    const sum = vals.reduce((s, v) => s + v, 0);
    return Math.round((sum / (evalDimensions.length * 5)) * 100);
  };

  const handleSubmit = () => {
    if (!evalDimensions.every((d) => (starRatings[d.key] || 0) > 0)) {
      alert("请为所有维度打分后再提交！");
      return;
    }
    setSubmitted(true);
  };

  const totalScore = calcTotal();

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "#f0f2f5",
      display: "flex", flexDirection: "column",
      fontFamily: "'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif",
      fontSize: 13, color: "#1a1a1a",
    }}>

      {/* ══════════════════════════════════════════
          TOP NAV BAR
      ══════════════════════════════════════════ */}
      <div style={{
        background: "#fff",
        borderBottom: "1px solid #e4e4e7",
        padding: "0 16px", height: 48,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexShrink: 0, boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button onClick={onClose} style={{
            background: "#fff", color: "#555",
            border: "1px solid #d9d9d9", borderRadius: 5,
            padding: "5px 12px", cursor: "pointer", fontSize: 13,
            display: "flex", alignItems: "center", gap: 4,
          }}>
            <span style={{ fontSize: 15, lineHeight: 1 }}>‹</span> 返回列表
          </button>
          <div style={{ width: 1, height: 18, background: "#e8e8e8" }} />
          <span style={{ fontSize: 12, color: "#888" }}>
            生成时间：<span style={{ color: "#333", fontWeight: 500 }}>2026年12月12日 13:12:12</span>
          </span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ background: "#fff", color: "#555", border: "1px solid #d9d9d9", borderRadius: 5, padding: "5px 14px", cursor: "pointer", fontSize: 13 }}>上一条</button>
          <button style={{ background: "#fff", color: "#555", border: "1px solid #d9d9d9", borderRadius: 5, padding: "5px 14px", cursor: "pointer", fontSize: 13 }}>下一条</button>
          <button onClick={handleSubmit} style={{ background: "#1677ff", color: "#fff", border: "none", borderRadius: 5, padding: "5px 20px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>提交</button>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          PRODUCTION CONTENT + AI EVALUATION ROW
      ══════════════════════════════════════════ */}
      <div style={{
        flexShrink: 0, margin: "10px 10px 0",
        ...panelStyle,
        flexDirection: "row",
        minHeight: 0,
        height: 190,
      }}>
        {/* Left: 生产内容 */}
        <div style={{ flex: 1, padding: "12px 16px", display: "flex", flexDirection: "column", gap: 7, overflow: "hidden", borderRight: "1px solid #f0f0f0" }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a", flexShrink: 0 }}>生产内容</div>
          <div style={{ display: "flex", gap: 6, alignItems: "flex-start", flexShrink: 0 }}>
            <span style={{ fontSize: 12, color: "#aaa", flexShrink: 0, lineHeight: 1.6, minWidth: 28 }}>标题</span>
            <span style={{ fontSize: 12, color: "#1a1a1a", fontWeight: 600, lineHeight: 1.6 }}>
              {question.title}：{question.question}
            </span>
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "flex-start", flex: 1, overflow: "hidden" }}>
            <span style={{ fontSize: 12, color: "#aaa", flexShrink: 0, lineHeight: 1.6, minWidth: 28 }}>内容</span>
            <span style={{ fontSize: 12, color: "#555", lineHeight: 1.6, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" } as React.CSSProperties}>
              {question.content}
            </span>
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "flex-start", flexShrink: 0 }}>
            <span style={{ fontSize: 12, color: "#aaa", flexShrink: 0, lineHeight: 1.6, minWidth: 28 }}>问句</span>
            <span style={{ fontSize: 12, color: "#1677ff", fontWeight: 600, lineHeight: 1.6 }}>
              {question.title}：{question.question}
            </span>
          </div>
        </div>

        {/* Right: AI 测评参考 */}
        <div style={{
          width: 400, flexShrink: 0,
          padding: "12px 16px",
          display: "flex", gap: 12, alignItems: "center",
        }}>
          {/* Radar Chart */}
          <div style={{ width: 190, height: 165, flexShrink: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={aiRadarData} margin={{ top: 12, right: 20, bottom: 12, left: 20 }}>
                <PolarGrid stroke="#e8e8e8" />
                <PolarAngleAxis
                  dataKey="dim"
                  tick={{ fontSize: 10, fill: "#666", fontWeight: 500 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={false}
                  axisLine={false}
                  tickCount={5}
                />
                <Radar
                  name="AI评分"
                  dataKey="score"
                  stroke="#7c3aed"
                  fill="#7c3aed"
                  fillOpacity={0.18}
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#7c3aed" }}
                />
                <Tooltip
                  formatter={(value: number) => [`${value} 分`, "AI评分"]}
                  contentStyle={{ fontSize: 11, borderRadius: 6, border: "1px solid #e8e8e8" }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Score + Summary */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#333" }}>AI 测评参考</div>
            {/* Total score */}
            <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
              <span style={{ fontSize: 32, fontWeight: 800, color: "#7c3aed", lineHeight: 1 }}>{aiTotalScore}</span>
              <span style={{ fontSize: 12, color: "#aaa" }}>分</span>
            </div>
            {/* Dim mini list */}
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              {aiRadarData.map((d) => (
                <div key={d.dim} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 10, color: "#888" }}>{d.dim}</span>
                  <span style={{ fontSize: 10, fontWeight: 700, color: d.score >= 90 ? "#389e0d" : d.score >= 80 ? "#1677ff" : "#faad14" }}>{d.score}</span>
                </div>
              ))}
            </div>
            <div style={{ fontSize: 10, color: "#666", lineHeight: 1.55, background: "#faf5ff", borderRadius: 5, padding: "5px 7px", border: "1px solid #ede9fe" }}>
              问句质量优良，时效性与用户匹配度突出，建议保持运营推送。
            </div>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════
          4-COLUMN MAIN AREA (equal width & height)
      ══════════════════════════════════════════ */}
      <div style={{
        flex: 1, display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr 1fr",
        gap: 10, padding: 10,
        overflow: "hidden", minHeight: 0,
      }}>

        {/* ── COL 1: 用户信息 ── */}
        <div style={panelStyle}>
          <div style={panelHeaderStyle}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a", flex: 1 }}>用户信息</span>
            <div style={{ display: "flex", background: "#efefef", borderRadius: 4, overflow: "hidden" }}>
              {(["basic", "watch"] as const).map((t) => (
                <button key={t} onClick={() => setUserTab(t)} style={{
                  background: userTab === t ? "#1677ff" : "transparent",
                  color: userTab === t ? "#fff" : "#666",
                  border: "none", padding: "3px 9px",
                  cursor: "pointer", fontSize: 11,
                  fontWeight: userTab === t ? 600 : 400,
                }}>
                  {t === "basic" ? "基本信息" : "关注股"}
                </button>
              ))}
            </div>
          </div>
          <div style={{ flex: 1, overflow: "auto" }}>
            {userTab === "basic" ? (
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
                <thead>
                  <tr style={{ background: "#f5f5f5", position: "sticky", top: 0, zIndex: 1 }}>
                    <th style={{ padding: "6px 10px", textAlign: "left", color: "#888", fontWeight: 600, borderBottom: "1px solid #efefef", width: "44%" }}>名称</th>
                    <th style={{ padding: "6px 10px", textAlign: "left", color: "#888", fontWeight: 600, borderBottom: "1px solid #efefef" }}>值</th>
                  </tr>
                </thead>
                <tbody>
                  {userInfoRows.map((row, i) => (
                    <tr key={i} style={{ borderBottom: "1px solid #f5f5f5", background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                      <td style={{ padding: "5px 10px", color: "#666", verticalAlign: "top", lineHeight: 1.45 }}>{row.name}</td>
                      <td style={{ padding: "5px 10px", color: "#333", fontWeight: 500, verticalAlign: "top", lineHeight: 1.45, wordBreak: "break-all" }}>{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div style={{ padding: "8px 10px" }}>
                {watchedStocks.map((s, i) => (
                  <div key={s.code} style={{
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    padding: "6px 2px",
                    borderBottom: i < watchedStocks.length - 1 ? "1px solid #f5f5f5" : "none",
                  }}>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: "#1a1a1a" }}>{s.name}</div>
                      <div style={{ fontSize: 10, color: "#aaa" }}>{s.code}</div>
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: s.up ? "#cf1322" : "#389e0d" }}>{s.change}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── COL 2: 手炒行为序列 ── */}
        <div style={panelStyle}>
          <div style={panelHeaderStyle}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a" }}>手炒行为序列</span>
          </div>
          <div style={{ flex: 1, overflow: "auto", padding: "8px 12px" }}>
            <div style={{ position: "relative", paddingLeft: 18 }}>
              <div style={{ position: "absolute", left: 7, top: 8, bottom: 0, width: 1, background: "#e8e8e8" }} />
              {userBehaviors.map((b, idx) => (
                <div key={idx} style={{ position: "relative", marginBottom: 10 }}>
                  <div style={{
                    position: "absolute", left: -12, top: 5,
                    width: 8, height: 8, borderRadius: "50%",
                    background: b.color, border: "2px solid #fff",
                    boxShadow: `0 0 0 1.5px ${b.color}44`,
                  }} />
                  <div style={{
                    background: "#fafafa", border: "1px solid #f0f0f0",
                    borderRadius: 6, padding: "6px 10px",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 2 }}>
                      <span style={{
                        background: b.bg, color: b.color,
                        borderRadius: 3, padding: "1px 6px",
                        fontSize: 10, fontWeight: 700, flexShrink: 0,
                      }}>{b.action}</span>
                      <span style={{ fontSize: 11, color: "#1a1a1a", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.target}</span>
                    </div>
                    <div style={{ fontSize: 10, color: "#888" }}>{b.detail}</div>
                    <div style={{ fontSize: 10, color: "#bbb", marginTop: 1 }}>{b.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── COL 3: Prompt 实例化信息 ── */}
        <div style={panelStyle}>
          <div style={{ ...panelHeaderStyle, flexWrap: "wrap", gap: 6 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a", flex: 1 }}>Prompt 实例化信息</span>
            <div style={{ display: "flex", background: "#efefef", borderRadius: 4, overflow: "hidden" }}>
              {(["instance", "template"] as const).map((m) => (
                <button key={m} onClick={() => setPromptMode(m)} style={{
                  background: promptMode === m ? "#1677ff" : "transparent",
                  color: promptMode === m ? "#fff" : "#666",
                  border: "none", padding: "3px 9px",
                  cursor: "pointer", fontSize: 11,
                  fontWeight: promptMode === m ? 600 : 400,
                }}>
                  {m === "instance" ? "实例化" : "原始模板"}
                </button>
              ))}
            </div>
          </div>
          {promptMode === "instance" && (
            <div style={{
              padding: "4px 10px", borderBottom: "1px solid #f5f5f5",
              display: "flex", gap: 7, flexWrap: "wrap", alignItems: "center",
              background: "#fafcff", flexShrink: 0,
            }}>
              {[
                { color: "#1677ff", bg: "#e6f7ff", label: "个股" },
                { color: "#389e0d", bg: "#f6ffed", label: "热点" },
                { color: "#722ed1", bg: "#f9f0ff", label: "行情" },
                { color: "#d46b08", bg: "#fff7e6", label: "用户" },
                { color: "#cf1322", bg: "#fff2f0", label: "要求" },
                { color: "#08979c", bg: "#e6fffb", label: "格式" },
              ].map((item) => (
                <span key={item.label} style={{ display: "flex", alignItems: "center", gap: 3 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 2, background: item.bg, border: `1px solid ${item.color}55`, display: "inline-block" }} />
                  <span style={{ fontSize: 10, color: "#888" }}>{item.label}</span>
                </span>
              ))}
            </div>
          )}
          <div style={{ flex: 1, overflow: "auto", padding: "10px 14px" }}>
            {promptMode === "template" ? (
              <pre style={{
                fontFamily: "'SF Mono','Fira Code',monospace",
                fontSize: 11, lineHeight: 1.75, color: "#374151",
                whiteSpace: "pre-wrap", wordBreak: "break-word", margin: 0,
              }}>
                {promptTemplate.split(/(\{[^}]+\})/g).map((part, i) =>
                  /^\{[^}]+\}$/.test(part)
                    ? <span key={i} style={{ background: "#fef3c7", color: "#92400e", border: "1px solid #fcd34d", borderRadius: 3, padding: "0 3px", fontWeight: 600 }}>{part}</span>
                    : <span key={i}>{part}</span>
                )}
              </pre>
            ) : (
              <div style={{
                fontFamily: "'SF Mono','Fira Code',monospace",
                fontSize: 11, lineHeight: 1.8, color: "#374151",
                whiteSpace: "pre-wrap", wordBreak: "break-word",
              }}>
                {promptParts.map((part, i) => {
                  if (part.type === "param" && part.key && paramValues[part.key]) {
                    const pv = paramValues[part.key];
                    return (
                      <span key={i} title={`{${part.key}}`} style={{
                        background: pv.bg, color: pv.color,
                        border: `1px solid ${pv.color}44`,
                        borderRadius: 3, padding: "0 4px", fontWeight: 600, cursor: "default",
                      }}>{pv.value}</span>
                    );
                  }
                  if (part.type === "param" && part.key) {
                    return <span key={i} style={{ background: "#f5f5f5", color: "#aaa", border: "1px dashed #ddd", borderRadius: 3, padding: "0 3px" }}>{`{${part.key}}`}</span>;
                  }
                  return <span key={i}>{part.content}</span>;
                })}
              </div>
            )}
          </div>
        </div>

        {/* ── COL 4: 人工测评 ── */}
        <div style={panelStyle}>
          <div style={panelHeaderStyle}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#1a1a1a" }}>人工测评</span>
          </div>

          {submitted ? (
            <div style={{ flex: 1, overflow: "auto", padding: 14, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <div style={{
                width: 48, height: 48, borderRadius: "50%",
                background: "linear-gradient(135deg, #dcfce7, #bbf7d0)",
                border: "2px solid #16a34a",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
              }}>✓</div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#16a34a" }}>测评已提交</div>
                <div style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>业务员: 王** · 刚刚</div>
              </div>
              <div style={{ width: "100%", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 6, padding: "10px 12px" }}>
                <div style={{ fontSize: 12, color: "#555", marginBottom: 8, display: "flex", alignItems: "baseline", gap: 4 }}>
                  计算总分：<span style={{ color: "#16a34a", fontWeight: 800, fontSize: 20, lineHeight: 1 }}>{totalScore ?? "--"}</span>
                  {totalScore !== null && <span style={{ fontSize: 11, color: "#aaa" }}>分</span>}
                </div>
                {evalDimensions.map((d) => (
                  <div key={d.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: "#555" }}>{d.name}</span>
                    <StarRating value={starRatings[d.key] || 0} />
                  </div>
                ))}
                {manualSummary && (
                  <div style={{ marginTop: 8, fontSize: 11, color: "#444", background: "#fff", borderRadius: 4, padding: "6px 8px", lineHeight: 1.6 }}>
                    <div style={{ fontWeight: 700, marginBottom: 2, color: "#555" }}>综合评价：</div>
                    {manualSummary}
                  </div>
                )}
              </div>
              <button onClick={() => setSubmitted(false)} style={{
                background: "#fff", color: "#16a34a", border: "1px solid #16a34a",
                borderRadius: 5, padding: "5px 16px", cursor: "pointer", fontSize: 12,
              }}>重新编辑</button>
            </div>
          ) : (
            <>
              <div style={{ flex: 1, overflow: "auto", padding: "10px 14px" }}>
                {/* 单项评价 */}
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontSize: 11, color: "#888", fontWeight: 600, marginBottom: 8 }}>单项评价</div>
                  {evalDimensions.map((d) => (
                    <div key={d.key} style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      marginBottom: 9,
                    }}>
                      <span style={{ fontSize: 12, color: "#444", flexShrink: 0, minWidth: 72 }}>{d.name}</span>
                      <StarRating
                        value={starRatings[d.key] || 0}
                        onChange={(v) => setStarRatings((prev) => ({ ...prev, [d.key]: v }))}
                      />
                    </div>
                  ))}
                </div>

                {/* 计算总分 */}
                <div style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "8px 12px", background: "#f8f8f8",
                  borderRadius: 6, border: "1px solid #f0f0f0", marginBottom: 12,
                }}>
                  <span style={{ fontSize: 12, color: "#666", fontWeight: 600 }}>计算总分：</span>
                  <span style={{
                    fontSize: 24, fontWeight: 800, lineHeight: 1,
                    color: totalScore !== null ? (totalScore >= 80 ? "#1677ff" : "#faad14") : "#d0d0d0",
                  }}>
                    {totalScore ?? "--"}
                  </span>
                  {totalScore !== null && <span style={{ fontSize: 11, color: "#aaa" }}>分</span>}
                </div>

                {/* 综合评价 */}
                <div>
                  <div style={{ fontSize: 11, color: "#888", fontWeight: 600, marginBottom: 5 }}>综合评价</div>
                  <textarea
                    value={manualSummary}
                    onChange={(e) => setManualSummary(e.target.value)}
                    placeholder="请输入整体评价意见..."
                    rows={4}
                    style={{
                      width: "100%", border: "1px solid #e0e0e0", borderRadius: 6,
                      padding: "8px 10px", fontSize: 11, outline: "none", resize: "none",
                      color: "#444", boxSizing: "border-box", lineHeight: 1.6,
                      background: "#fafafa",
                    }}
                  />
                </div>
              </div>

              {/* Bottom Buttons */}
              <div style={{
                padding: "10px 14px", borderTop: "1px solid #f0f0f0",
                display: "flex", justifyContent: "flex-end", gap: 8, flexShrink: 0,
              }}>
                <button style={{ background: "#fff", color: "#555", border: "1px solid #d9d9d9", borderRadius: 5, padding: "5px 14px", cursor: "pointer", fontSize: 12 }}>上一条</button>
                <button style={{ background: "#fff", color: "#555", border: "1px solid #d9d9d9", borderRadius: 5, padding: "5px 14px", cursor: "pointer", fontSize: 12 }}>下一条</button>
                <button onClick={handleSubmit} style={{ background: "#1677ff", color: "#fff", border: "none", borderRadius: 5, padding: "5px 18px", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>提交</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
