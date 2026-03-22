import { useState, useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import {
  BrainCircuit,
  TrendingUp,
  AlertTriangle,
  Target,
  Lightbulb,
  Send,
  RefreshCw,
  Sparkles,
} from "lucide-react";

const INR = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

const INSIGHT_ICONS = { warning: "⚠️", tip: "💡", goal: "🎯", alert: "🔔" };
const INSIGHT_COLORS = {
  warning: {
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.2)",
    text: "var(--accent-warning)",
  },
  tip: {
    bg: "rgba(0,212,170,0.08)",
    border: "rgba(0,212,170,0.2)",
    text: "var(--accent-primary)",
  },
  goal: {
    bg: "rgba(14,165,233,0.08)",
    border: "rgba(14,165,233,0.2)",
    text: "var(--accent-secondary)",
  },
  alert: {
    bg: "rgba(239,68,68,0.08)",
    border: "rgba(239,68,68,0.2)",
    text: "var(--accent-danger)",
  },
};

const QUICK_QUESTIONS = [
  "How can I save more this month?",
  "Best SIP to start with ₹2000?",
  "Should I prepay my loan or invest?",
  "How to build emergency fund fast?",
  "Tax saving options for my bracket?",
];

export default function InsightsPage() {
  const { API, user } = useAuth();
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      content: `Hi ${user?.name?.split(" ")[0]}! 👋 I'm your FinWise AI advisor. Ask me anything about your finances, investments, or how to reach your goals faster!`,
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    loadInsights();
  }, []);
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const loadInsights = async () => {
    setLoading(true);
    try {
      const { data: txnData } = await API.get("/plaid/transactions");
      const { data } = await API.post("/ai/insights", {
        transactions: txnData.transactions,
      });
      setInsights(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const sendChat = async (message) => {
    if (!message.trim()) return;
    const msg = message.trim();
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", content: msg }]);
    setChatLoading(true);
    try {
      const history = chatMessages.slice(-6);
      const { data } = await API.post("/ai/chat", { message: msg, history });
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.response },
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "I'm having trouble connecting right now. Please ensure your Gemini API key is configured.",
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const profile = user?.financialProfile || {};

  return (
    <div style={{ maxWidth: 1100 }}>
      <div style={{ marginBottom: 28 }}>
        <h1
          style={{
            fontFamily: "Syne",
            fontSize: 28,
            fontWeight: 800,
            marginBottom: 6,
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <BrainCircuit size={28} color="var(--accent-primary)" /> AI Financial
          Insights
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
          Powered by Gemini 2.0 Flash · Personalized to your profile
        </p>
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: 20 }}
      >
        {/* Left: Insights */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Health Score */}
          {loading ? (
            <div
              className="card"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 16,
                padding: 40,
              }}
            >
              <div className="loader" />
              <div>
                <div style={{ fontWeight: 600 }}>
                  Analyzing your finances...
                </div>
                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>
                  Gemini AI is reviewing your profile
                </div>
              </div>
            </div>
          ) : insights ? (
            <>
              {/* Score card */}
              <div
                className="card"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(0,212,170,0.08), rgba(14,165,233,0.06))",
                  borderColor: "rgba(0,212,170,0.2)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--text-muted)",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                        marginBottom: 8,
                      }}
                    >
                      Financial Health Score
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: 8,
                        marginBottom: 12,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "Syne",
                          fontSize: 52,
                          fontWeight: 800,
                          color:
                            insights.healthScore >= 70
                              ? "var(--accent-primary)"
                              : insights.healthScore >= 50
                                ? "var(--accent-warning)"
                                : "var(--accent-danger)",
                        }}
                      >
                        {insights.healthScore}
                      </span>
                      <span
                        style={{ color: "var(--text-muted)", fontSize: 20 }}
                      >
                        /100
                      </span>
                    </div>
                    <p
                      style={{
                        fontSize: 14,
                        color: "var(--text-secondary)",
                        lineHeight: 1.6,
                        maxWidth: 420,
                      }}
                    >
                      {insights.summary}
                    </p>
                  </div>
                  <div
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: "50%",
                      background: "rgba(0,212,170,0.1)",
                      border: "3px solid var(--accent-primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    <Sparkles size={32} color="var(--accent-primary)" />
                  </div>
                </div>
                <div
                  className="progress-bar"
                  style={{ marginTop: 16, height: 8 }}
                >
                  <div
                    className="progress-fill"
                    style={{
                      width: `${insights.healthScore}%`,
                      background:
                        insights.healthScore >= 70
                          ? "var(--gradient-primary)"
                          : insights.healthScore >= 50
                            ? "linear-gradient(to right, #f59e0b, #f97316)"
                            : "var(--gradient-danger)",
                    }}
                  />
                </div>
                <button
                  onClick={loadInsights}
                  style={{
                    marginTop: 16,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    background: "none",
                    border: "none",
                    color: "var(--accent-primary)",
                    cursor: "pointer",
                    fontSize: 13,
                    fontFamily: "DM Sans",
                  }}
                >
                  <RefreshCw size={13} /> Refresh Analysis
                </button>
              </div>

              {/* Insight cards */}
              {insights.insights?.map((ins, i) => {
                const colors = INSIGHT_COLORS[ins.type] || INSIGHT_COLORS.tip;
                return (
                  <div
                    key={i}
                    className="card"
                    style={{
                      background: colors.bg,
                      borderColor: colors.border,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: 14,
                        alignItems: "flex-start",
                      }}
                    >
                      <div style={{ fontSize: 22, flexShrink: 0 }}>
                        {INSIGHT_ICONS[ins.type]}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontFamily: "Syne",
                            fontSize: 15,
                            fontWeight: 700,
                            color: colors.text,
                            marginBottom: 6,
                          }}
                        >
                          {ins.title}
                        </div>
                        <p
                          style={{
                            fontSize: 14,
                            color: "var(--text-secondary)",
                            lineHeight: 1.6,
                            marginBottom: 10,
                          }}
                        >
                          {ins.detail}
                        </p>
                        <div
                          style={{
                            display: "flex",
                            gap: 8,
                            alignItems: "center",
                            padding: "8px 12px",
                            background: "rgba(0,0,0,0.2)",
                            borderRadius: 8,
                          }}
                        >
                          <Lightbulb size={13} color={colors.text} />
                          <span
                            style={{
                              fontSize: 13,
                              color: "var(--text-primary)",
                              fontWeight: 500,
                            }}
                          >
                            {ins.action}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Recommended funds */}
              {insights.recommendedFunds?.length > 0 && (
                <div className="card">
                  <h3
                    style={{
                      fontFamily: "Syne",
                      fontSize: 16,
                      fontWeight: 700,
                      marginBottom: 16,
                    }}
                  >
                    📊 Recommended Investments
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    {insights.recommendedFunds.map((fund, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "12px 16px",
                          background: "var(--bg-secondary)",
                          borderRadius: 10,
                          border: "1px solid var(--border)",
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>
                            {fund.name}
                          </div>
                          <div
                            style={{
                              fontSize: 12,
                              color: "var(--text-muted)",
                              marginTop: 2,
                            }}
                          >
                            {fund.type}
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: "var(--accent-primary)",
                            }}
                          >
                            {fund.returns}
                          </div>
                          <div
                            style={{ fontSize: 11, color: "var(--text-muted)" }}
                          >
                            {fund.risk} risk
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Monthly plan */}
              {insights.monthlyPlan && (
                <div className="card">
                  <h3
                    style={{
                      fontFamily: "Syne",
                      fontSize: 16,
                      fontWeight: 700,
                      marginBottom: 16,
                    }}
                  >
                    📅 Your Monthly Plan
                  </h3>
                  {Object.entries(insights.monthlyPlan).map(([key, val]) => (
                    <div
                      key={key}
                      style={{
                        padding: "10px 0",
                        borderBottom: "1px solid var(--border)",
                        display: "flex",
                        gap: 14,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 12,
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                          color: "var(--accent-primary)",
                          fontWeight: 600,
                          minWidth: 90,
                        }}
                      >
                        {key}
                      </span>
                      <span
                        style={{
                          fontSize: 13,
                          color: "var(--text-secondary)",
                          flex: 1,
                        }}
                      >
                        {val}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="card" style={{ textAlign: "center", padding: 48 }}>
              <BrainCircuit
                size={48}
                style={{ marginBottom: 16, opacity: 0.3 }}
              />
              <p style={{ color: "var(--text-muted)" }}>
                Click to load AI insights
              </p>
              <button
                className="btn-primary"
                onClick={loadInsights}
                style={{ marginTop: 16 }}
              >
                Generate Insights
              </button>
            </div>
          )}
        </div>

        {/* Right: Chat */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            height: "calc(100vh - 120px)",
            position: "sticky",
            top: 0,
          }}
        >
          <div
            className="card"
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              padding: 0,
              overflow: "hidden",
            }}
          >
            {/* Chat header */}
            <div
              style={{
                padding: "16px 20px",
                borderBottom: "1px solid var(--border)",
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <div
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: "var(--gradient-primary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <BrainCircuit size={16} color="#000" />
              </div>
              <div>
                <div
                  style={{ fontFamily: "Syne", fontWeight: 700, fontSize: 14 }}
                >
                  FinWise AI
                </div>
                <div style={{ fontSize: 11, color: "var(--accent-success)" }}>
                  ● Online · Gemini 1.5 Flash
                </div>
              </div>
            </div>

            {/* Messages */}
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {chatMessages.map((msg, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    justifyContent:
                      msg.role === "user" ? "flex-end" : "flex-start",
                  }}
                >
                  <div
                    style={{
                      maxWidth: "85%",
                      padding: "10px 14px",
                      borderRadius:
                        msg.role === "user"
                          ? "14px 14px 4px 14px"
                          : "14px 14px 14px 4px",
                      background:
                        msg.role === "user"
                          ? "var(--gradient-primary)"
                          : "var(--bg-secondary)",
                      color:
                        msg.role === "user" ? "#000" : "var(--text-primary)",
                      fontSize: 13,
                      lineHeight: 1.6,
                      border:
                        msg.role === "assistant"
                          ? "1px solid var(--border)"
                          : "none",
                      fontWeight: msg.role === "user" ? 500 : 400,
                    }}
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div style={{ display: "flex", gap: 6, padding: "10px 14px" }}>
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: "var(--accent-primary)",
                        animation: `pulse-glow 1.2s ${i * 0.2}s infinite`,
                      }}
                    />
                  ))}
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick questions */}
            <div
              style={{
                padding: "8px 16px",
                borderTop: "1px solid var(--border)",
                display: "flex",
                gap: 6,
                overflowX: "auto",
              }}
            >
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => sendChat(q)}
                  style={{
                    padding: "5px 12px",
                    borderRadius: 20,
                    border: "1px solid var(--border)",
                    background: "transparent",
                    color: "var(--text-secondary)",
                    fontSize: 11,
                    cursor: "pointer",
                    whiteSpace: "nowrap",
                    fontFamily: "DM Sans",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.borderColor = "var(--accent-primary)";
                    e.target.style.color = "var(--accent-primary)";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.borderColor = "var(--border)";
                    e.target.style.color = "var(--text-secondary)";
                  }}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Input */}
            <div
              style={{
                padding: "12px 16px",
                borderTop: "1px solid var(--border)",
                display: "flex",
                gap: 8,
              }}
            >
              <input
                className="input-field"
                placeholder="Ask about your finances..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendChat(chatInput)}
                style={{ flex: 1, fontSize: 13, padding: "10px 14px" }}
              />
              <button
                onClick={() => sendChat(chatInput)}
                disabled={!chatInput.trim() || chatLoading}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  border: "none",
                  background: chatInput.trim()
                    ? "var(--gradient-primary)"
                    : "var(--bg-secondary)",
                  cursor: chatInput.trim() ? "pointer" : "not-allowed",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                <Send
                  size={15}
                  color={chatInput.trim() ? "#000" : "var(--text-muted)"}
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
