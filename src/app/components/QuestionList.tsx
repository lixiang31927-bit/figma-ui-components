import { useState } from "react";
import { EvaluationDetail } from "./EvaluationDetail";
import exampleImage from "figma:asset/d60888e9b145f2672047340a0a037194a8b6d608.png";

const mockQuestions = [
  {
    id: 1,
    title: "茶花股份",
    content: "「茶花股份回应投资者提问时表示，公司在海外市场积极拓展，业绩持续增长...」",
    question: "茶花股份海外拓展与业绩指...",
    status: "已运营",
    reason: "「'分析维度':'二、盈利贡献'...」",
    userGroup: "成长型投资者",
    subQuestion: "3",
    recommendQuestion: "是",
    tags: ["盈利分析", "海外拓展"],
  },
  {
    id: 2,
    title: "山科智能",
    content: "「截至2月27日山科智能股东人数为10.2万户，较上期减少0.6%，机构持仓...」",
    question: "山科智能筹码分散趋势显现...",
    status: "已运营",
    reason: "「'分析维度':'二、异动持续性'...」",
    userGroup: "价值型投资者",
    subQuestion: "2",
    recommendQuestion: "是",
    tags: ["筹码分析", "股东变化"],
  },
  {
    id: 3,
    title: "大鹏工业",
    content: "「1月19日北交所整体成交额240亿元，大鹏工业营收利润双降且处于亏损...」",
    question: "大鹏工业营收利润双降且处...",
    status: "已运营",
    reason: "「'分析维度':'二、风格偏好切'...」",
    userGroup: "稳健型投资者",
    subQuestion: "4",
    recommendQuestion: "是",
    tags: ["风格偏好", "营收分析"],
  },
  {
    id: 4,
    title: "洪汇新材",
    content: "「公司已实际完成105.61万股回购，洪汇新材完成回购目的是本次回购股份...」",
    question: "洪汇新材完成回购目的是本...",
    status: "已运营",
    reason: "「'分析维度':'二、监管与资金'...」",
    userGroup: "成长型投资者",
    subQuestion: "2",
    recommendQuestion: "是",
    tags: ["股票回购", "资金流向"],
  },
  {
    id: 5,
    title: "苏轴股份",
    content: "「东吴证券深度报告提及苏轴股...苏轴股份盈利稳增、机构覆盖率提升...」",
    question: "苏轴股份盈利稳增、机构覆...",
    status: "已运营",
    reason: "「'分析维度':'一、盈利预测修'...」",
    userGroup: "机构跟踪者",
    subQuestion: "3",
    recommendQuestion: "是",
    tags: ["盈利预测", "机构覆盖"],
  },
  {
    id: 6,
    title: "帅丰电器",
    content: "「公司预计2025年净利润亏损43...帅丰电器连续四年业绩下滑，现金流...」",
    question: "帅丰电器连续四年业绩下滑...",
    status: "已运营",
    reason: "「'分析维度':'二、现金流与债'...」",
    userGroup: "风险厌恶者",
    subQuestion: "2",
    recommendQuestion: "否",
    tags: ["业绩下滑", "现金流"],
  },
  {
    id: 7,
    title: "本立科技",
    content: "「公司于3月4日回应投资者称密...本立科技股东人数持续波动...」",
    question: "本立科技股东人数持续波动...",
    status: "已运营",
    reason: "「'分析维度':'二、现金流与债'...」",
    userGroup: "短线交易者",
    subQuestion: "3",
    recommendQuestion: "是",
    tags: ["股东变化", "资金监控"],
  },
  {
    id: 8,
    title: "复旦张江",
    content: "「复旦张江2025年实现营收6.86...复旦张江营收下降且转为大额亏损...」",
    question: "复旦张江营收下降且转为大...",
    status: "已运营",
    reason: "「'分析维度':'二、现金流与债'...」",
    userGroup: "价值型投资者",
    subQuestion: "2",
    recommendQuestion: "否",
    tags: ["营收下滑", "亏损分析"],
  },
  {
    id: 9,
    title: "耐科装备",
    content: "「据官方信息，2025年9月以来...耐科装备受益于存储芯片涨价及供给...」",
    question: "耐科装备受益于存储芯片涨...",
    status: "已运营",
    reason: "「'分析维度':'二、供给端调节'...」",
    userGroup: "科技成长者",
    subQuestion: "4",
    recommendQuestion: "是",
    tags: ["芯片产业", "供需分析"],
  },
  {
    id: 10,
    title: "巨一科技",
    content: "「巨一科技2025年实现营业总收...巨一科技业绩强劲修复且现金流持续...」",
    question: "巨一科技业绩强劲修复且现...",
    status: "已运营",
    reason: "「'分析维度':'二、现金流与债'...」",
    userGroup: "价值型投资者",
    subQuestion: "3",
    recommendQuestion: "是",
    tags: ["业绩修复", "现金流"],
  },
  {
    id: 11,
    title: "湘联股份",
    content: "「截至2月27日湘联股份股东人...湘联股份筹码略有集中且目业绩...」",
    question: "湘联股份筹码略有集中且目...",
    status: "已运营",
    reason: "「'分析维度':'二、资金行为联'...」",
    userGroup: "成长型投资者",
    subQuestion: "2",
    recommendQuestion: "是",
    tags: ["筹码集中", "资金行为"],
  },
  {
    id: 12,
    title: "西麦食品",
    content: "「截至2月27日西麦食品股东人...西麦食品筹码集中度提升意...」",
    question: "西麦食品筹码集中度提升意...",
    status: "已运营",
    reason: "「'分析维度':'二、预期差变化'...」",
    userGroup: "消费行业者",
    subQuestion: "2",
    recommendQuestion: "是",
    tags: ["消费板块", "筹码分析"],
  },
  {
    id: 13,
    title: "劢动科技",
    content: "「劢动科技实施2025年前三季度...劢动科技持续派发现金红利且...」",
    question: "劢动科技持续派发现金红利...",
    status: "已运营",
    reason: "「'分析维度':'二、现金流与债'...」",
    userGroup: "红利偏好者",
    subQuestion: "3",
    recommendQuestion: "是",
    tags: ["现金分红", "股东回报"],
  },
  {
    id: 14,
    title: "佳发教育",
    content: "「教育部召开专题会议全面部署...佳发教育获政策催化与AI技术双重...」",
    question: "佳发教育获政策催化与AI技...",
    status: "已运营",
    reason: "「'分析维度':'四、长期产业价'...」",
    userGroup: "科技成长者",
    subQuestion: "4",
    recommendQuestion: "是",
    tags: ["政策催化", "教育科技"],
  },
];

interface Props {
  onOpenEvaluation: (question: (typeof mockQuestions)[0]) => void;
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      style={{
        background: "#e6f7ed",
        color: "#27ae60",
        border: "1px solid #b7e4c7",
        borderRadius: 4,
        padding: "2px 10px",
        fontSize: 12,
        whiteSpace: "nowrap",
      }}
    >
      {status}
    </span>
  );
}

export function QuestionList({ onOpenEvaluation }: Props) {
  const [selected, setSelected] = useState<number[]>([]);
  const [searchQuestion, setSearchQuestion] = useState("");
  const [searchStatus, setSearchStatus] = useState("");
  const [searchStock, setSearchStock] = useState("");
  const [searchTag, setSearchTag] = useState("");

  const toggleSelect = (id: number) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selected.length === mockQuestions.length) setSelected([]);
    else setSelected(mockQuestions.map((q) => q.id));
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f5f6fa", fontFamily: "system-ui, sans-serif" }}>
      {/* Header */}
      <div
        style={{
          background: "#fff",
          borderBottom: "1px solid #e8e8e8",
          padding: "0 24px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 56,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#666" }}>←</button>
          <div>
            <span style={{ fontWeight: 600, fontSize: 15, color: "#1a1a1a" }}>
              个股热点整理_测试(standard-stock-hotspot-test)
            </span>
            <span style={{ marginLeft: 12, color: "#888", fontSize: 13 }}>工坊ID: occ</span>
          </div>
          <div style={{ marginLeft: 16, color: "#666", fontSize: 12 }}>
            用于给5000支个股获取对应的热点，开始出给实时问句生成的场景
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button style={{ background: "#1677ff", color: "#fff", border: "none", borderRadius: 4, padding: "6px 18px", cursor: "pointer", fontSize: 13 }}>
            物品
          </button>
          <button style={{ background: "#fff", color: "#333", border: "1px solid #d9d9d9", borderRadius: 4, padding: "6px 18px", cursor: "pointer", fontSize: 13 }}>
            工作流
          </button>
          <div style={{ marginLeft: 24, textAlign: "right", fontSize: 12, color: "#888" }}>
            <div>负责人: 杨凌霄</div>
            <div>创建时间: 2026/1/21</div>
          </div>
          <button style={{ background: "#fff", color: "#333", border: "1px solid #d9d9d9", borderRadius: 4, padding: "6px 14px", cursor: "pointer", fontSize: 12 }}>
            自动化运营配置
          </button>
          <button style={{ background: "#ff4d4f", color: "#fff", border: "none", borderRadius: 4, padding: "6px 16px", cursor: "pointer", fontSize: 12 }}>
            删除
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div
        style={{
          background: "#fff",
          borderBottom: "1px solid #e8e8e8",
          display: "flex",
          alignItems: "center",
          padding: "16px 24px",
          gap: 0,
        }}
      >
        {[
          { label: "总问句数", value: "123363" },
          { label: "自动入库问句数", value: "123363" },
          { label: "手动入库问句数", value: "--" },
          { label: "当日新增问句数", value: "4772" },
          { label: "已运营问句数", value: "4795" },
          { label: "当日新增运营问句数", value: "4795" },
          { label: "运营场景", value: "1" },
        ].map((item, idx, arr) => (
          <div
            key={item.label}
            style={{
              flex: 1,
              textAlign: "center",
              borderRight: idx < arr.length - 1 ? "1px solid #f0f0f0" : "none",
              padding: "0 12px",
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 700, color: "#1677ff", lineHeight: 1.3 }}>
              {item.value}
            </div>
            <div style={{ fontSize: 12, color: "#888", marginTop: 4 }}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* Search Bar */}
      <div style={{ background: "#fff", padding: "16px 24px", marginBottom: 8, borderBottom: "1px solid #e8e8e8" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 13, color: "#333", whiteSpace: "nowrap" }}>问句：</span>
            <input
              value={searchQuestion}
              onChange={(e) => setSearchQuestion(e.target.value)}
              placeholder="请输入问句"
              style={{
                border: "1px solid #d9d9d9", borderRadius: 4, padding: "6px 12px",
                fontSize: 13, width: 200, outline: "none",
              }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 13, color: "#333", whiteSpace: "nowrap" }}>状态：</span>
            <select
              value={searchStatus}
              onChange={(e) => setSearchStatus(e.target.value)}
              style={{
                border: "1px solid #d9d9d9", borderRadius: 4, padding: "6px 12px",
                fontSize: 13, width: 160, outline: "none", background: "#fff",
              }}
            >
              <option value="">请选择状态</option>
              <option value="已运营">已运营</option>
              <option value="待运营">待运营</option>
              <option value="已下线">已下线</option>
            </select>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 13, color: "#333", whiteSpace: "nowrap" }}>相关股票：</span>
            <input
              value={searchStock}
              onChange={(e) => setSearchStock(e.target.value)}
              placeholder="请输入相关股票"
              style={{
                border: "1px solid #d9d9d9", borderRadius: 4, padding: "6px 12px",
                fontSize: 13, width: 200, outline: "none",
              }}
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 13, color: "#333", whiteSpace: "nowrap" }}>话题标签：</span>
            <input
              value={searchTag}
              onChange={(e) => setSearchTag(e.target.value)}
              placeholder="请输入话题标签"
              style={{
                border: "1px solid #d9d9d9", borderRadius: 4, padding: "6px 12px",
                fontSize: 13, width: 200, outline: "none",
              }}
            />
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
            <button
              style={{
                background: "#1677ff", color: "#fff", border: "none",
                borderRadius: 4, padding: "7px 24px", cursor: "pointer", fontSize: 13,
              }}
            >
              查询
            </button>
            <button
              style={{
                background: "#fff", color: "#333", border: "1px solid #d9d9d9",
                borderRadius: 4, padding: "7px 24px", cursor: "pointer", fontSize: 13,
              }}
            >
              重置
            </button>
          </div>
        </div>
        <div style={{ marginTop: 10, display: "flex", justifyContent: "flex-end" }}>
          <button
            style={{
              background: "#fff", color: "#ff4d4f", border: "1px solid #ff4d4f",
              borderRadius: 4, padding: "5px 14px", cursor: "pointer", fontSize: 12,
            }}
          >
            批量删除
          </button>
        </div>
      </div>

      {/* Table */}
      <div style={{ background: "#fff", margin: "0 0 0 0", overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#fafafa", borderBottom: "1px solid #f0f0f0" }}>
              <th style={{ padding: "12px 16px", textAlign: "left", fontWeight: 600, color: "#666", width: 40 }}>
                <input
                  type="checkbox"
                  checked={selected.length === mockQuestions.length}
                  onChange={toggleAll}
                  style={{ cursor: "pointer" }}
                />
              </th>
              <th style={{ padding: "12px 8px", textAlign: "left", fontWeight: 600, color: "#666", width: 50 }}>序号</th>
              <th style={{ padding: "12px 8px", textAlign: "left", fontWeight: 600, color: "#666", width: 100 }}>标题</th>
              <th style={{ padding: "12px 8px", textAlign: "left", fontWeight: 600, color: "#666", minWidth: 200 }}>内容</th>
              <th style={{ padding: "12px 8px", textAlign: "left", fontWeight: 600, color: "#666", minWidth: 180 }}>问句</th>
              <th style={{ padding: "12px 8px", textAlign: "left", fontWeight: 600, color: "#666", width: 80 }}>状态</th>
              <th style={{ padding: "12px 8px", textAlign: "left", fontWeight: 600, color: "#666", minWidth: 180 }}>推荐理由</th>
              <th style={{ padding: "12px 8px", textAlign: "left", fontWeight: 600, color: "#666", width: 100 }}>用户群</th>
              <th style={{ padding: "12px 8px", textAlign: "left", fontWeight: 600, color: "#666", width: 70 }}>子问句</th>
              <th style={{ padding: "12px 8px", textAlign: "left", fontWeight: 600, color: "#666", width: 90 }}>推荐问句</th>
              <th style={{ padding: "12px 8px", textAlign: "left", fontWeight: 600, color: "#666", width: 100 }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {mockQuestions.map((q, idx) => (
              <tr
                key={q.id}
                style={{
                  borderBottom: "1px solid #f0f0f0",
                  background: selected.includes(q.id) ? "#f0f7ff" : idx % 2 === 0 ? "#fff" : "#fafafa",
                  transition: "background 0.15s",
                }}
                onMouseEnter={(e) => {
                  if (!selected.includes(q.id)) (e.currentTarget as HTMLElement).style.background = "#f5f5f5";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background = selected.includes(q.id)
                    ? "#f0f7ff"
                    : idx % 2 === 0
                    ? "#fff"
                    : "#fafafa";
                }}
              >
                <td style={{ padding: "12px 16px" }}>
                  <input
                    type="checkbox"
                    checked={selected.includes(q.id)}
                    onChange={() => toggleSelect(q.id)}
                    style={{ cursor: "pointer" }}
                  />
                </td>
                <td style={{ padding: "12px 8px", color: "#888" }}>{q.id}</td>
                <td style={{ padding: "12px 8px", fontWeight: 500, color: "#1a1a1a" }}>{q.title}</td>
                <td style={{ padding: "12px 8px", color: "#666", maxWidth: 200 }}>
                  <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {q.content}
                  </div>
                </td>
                <td style={{ padding: "12px 8px", color: "#333" }}>
                  <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 180 }}>
                    {q.question}
                  </div>
                </td>
                <td style={{ padding: "12px 8px" }}>
                  <StatusBadge status={q.status} />
                </td>
                <td style={{ padding: "12px 8px", color: "#666", maxWidth: 180 }}>
                  <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {q.reason}
                  </div>
                </td>
                <td style={{ padding: "12px 8px", color: "#666" }}>{q.userGroup}</td>
                <td style={{ padding: "12px 8px", color: "#888" }}>{q.subQuestion}</td>
                <td style={{ padding: "12px 8px", color: "#888" }}>{q.recommendQuestion}</td>
                <td style={{ padding: "12px 8px" }}>
                  <button
                    onClick={() => onOpenEvaluation(q)}
                    style={{
                      background: "none",
                      color: "#1677ff",
                      border: "none",
                      cursor: "pointer",
                      fontSize: 13,
                      padding: "0 4px",
                      marginRight: 8,
                    }}
                  >
                    测评
                  </button>
                  <button
                    style={{
                      background: "none",
                      color: "#1677ff",
                      border: "none",
                      cursor: "pointer",
                      fontSize: 13,
                      padding: "0 4px",
                    }}
                  >
                    推送
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div
        style={{
          background: "#fff",
          borderTop: "1px solid #f0f0f0",
          padding: "12px 24px",
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: 8,
          fontSize: 13,
          color: "#666",
        }}
      >
        <span>共 123363 条</span>
        <button style={{ border: "1px solid #d9d9d9", background: "#fff", borderRadius: 4, padding: "4px 10px", cursor: "pointer" }}>‹</button>
        {[1, 2, 3, "...", 100].map((p, i) => (
          <button
            key={i}
            style={{
              border: p === 1 ? "1px solid #1677ff" : "1px solid #d9d9d9",
              background: p === 1 ? "#1677ff" : "#fff",
              color: p === 1 ? "#fff" : "#333",
              borderRadius: 4,
              padding: "4px 10px",
              cursor: "pointer",
              minWidth: 32,
            }}
          >
            {p}
          </button>
        ))}
        <button style={{ border: "1px solid #d9d9d9", background: "#fff", borderRadius: 4, padding: "4px 10px", cursor: "pointer" }}>›</button>
        <span>10条/页</span>
      </div>
    </div>
  );
}
