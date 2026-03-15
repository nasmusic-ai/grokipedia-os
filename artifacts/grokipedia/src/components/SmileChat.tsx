import { useState, useRef, useEffect, useCallback } from "react";

interface Message {
  role: "user" | "bot";
  text: string;
}

export default function SmileChat() {
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "bot", text: "Hi! I'm Smile, your Grokipedia AI assistant. Ask me anything!" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const msgsRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef({ mx: 0, my: 0, ex: 0, ey: 0 });
  const conversationHistory = useRef<{ role: "user" | "assistant"; content: string }[]>([]);

  useEffect(() => {
    if (msgsRef.current) {
      msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim()) return;
    const userMsg = { role: "bot" as const, text };
    setMessages((m) => [...m, { role: "user" as const, text }]);
    setInput("");
    setLoading(true);

    conversationHistory.current.push({ role: "user", content: text });
    if (conversationHistory.current.length > 10) {
      conversationHistory.current = conversationHistory.current.slice(-10);
    }

    try {
      const res = await fetch("/api/grokipedia/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversationHistory.current }),
      });
      const data = await res.json();
      const reply = data.reply || "Sorry, I couldn't process that.";
      conversationHistory.current.push({ role: "assistant", content: reply });
      setMessages((m) => [...m, { role: "bot", text: reply }]);

      // TTS
      if (window.speechSynthesis) {
        const utt = new SpeechSynthesisUtterance(reply);
        utt.onend = () => setSpeaking(false);
        speechSynthesis.speak(utt);
        setSpeaking(true);
      }
    } catch {
      setMessages((m) => [...m, { role: "bot", text: "Connection issue. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  // Drag logic
  const onMouseDown = (e: React.MouseEvent) => {
    if (!wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    dragStart.current = { mx: e.clientX, my: e.clientY, ex: rect.right - rect.width / 2, ey: window.innerHeight - rect.bottom + rect.height / 2 };
    setDragging(true);
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - dragStart.current.mx;
      const dy = e.clientY - dragStart.current.my;
      setPos((p) => ({ x: p.x + dx, y: p.y - dy }));
      dragStart.current.mx = e.clientX;
      dragStart.current.my = e.clientY;
    };
    const onUp = () => setDragging(false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [dragging]);

  const wrapStyle: React.CSSProperties = {
    position: "fixed",
    bottom: 28 + pos.y,
    right: 28 - pos.x,
    zIndex: 200,
    cursor: dragging ? "grabbing" : "grab",
    userSelect: "none",
    touchAction: "none",
  };

  return (
    <>
      {/* Chat window */}
      <div style={{
        position: "fixed",
        bottom: 28 + pos.y + 90,
        right: 28 - pos.x,
        width: "clamp(280px,84vw,346px)",
        zIndex: 199,
        background: "var(--chatbg)",
        backdropFilter: "blur(20px)",
        border: "1px solid var(--border)",
        borderRadius: 18,
        overflow: "hidden",
        transform: chatOpen ? "scale(1) translateY(0)" : "scale(0) translateY(18px)",
        transformOrigin: "bottom right",
        transition: "transform .3s cubic-bezier(.4,0,.2,1), opacity .3s",
        opacity: chatOpen ? 1 : 0,
        pointerEvents: chatOpen ? "all" : "none",
      }}>
        {/* Header */}
        <div style={{ padding: "12px 15px", background: "rgba(167,139,250,.08)", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{ width: 29, height: 29, borderRadius: "50%", background: "linear-gradient(135deg,#a78bfa,#38bdf8,#34d399)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: ".82rem" }}>🤖</div>
          <div>
            <div style={{ fontWeight: 300, fontSize: ".84rem", letterSpacing: ".12em", color: "var(--txt)" }}>Smile</div>
            <div style={{ fontSize: ".64rem", color: "#34d399", letterSpacing: ".08em" }}>{loading ? "Thinking…" : speaking ? "Speaking…" : "Online"}</div>
          </div>
        </div>

        {/* Messages */}
        <div
          ref={msgsRef}
          style={{
            height: 185, overflowY: "auto", padding: "13px 13px 6px",
            display: "flex", flexDirection: "column", gap: 8,
            scrollbarWidth: "thin", scrollbarColor: "rgba(128,128,160,.1) transparent",
          }}
        >
          {messages.map((m, i) => (
            <div
              key={i}
              style={{
                maxWidth: "87%", padding: "8px 12px",
                fontSize: ".78rem", lineHeight: 1.55, fontWeight: 200,
                background: m.role === "bot" ? "rgba(167,139,250,.1)" : "rgba(56,189,248,.1)",
                border: m.role === "bot" ? "1px solid rgba(167,139,250,.15)" : "1px solid rgba(56,189,248,.15)",
                color: "var(--txt)",
                alignSelf: m.role === "bot" ? "flex-start" : "flex-end",
                borderRadius: m.role === "bot" ? "3px 12px 12px 12px" : "12px 3px 12px 12px",
              }}
            >
              {m.text}
            </div>
          ))}
          {loading && (
            <div style={{
              maxWidth: "87%", padding: "8px 12px",
              background: "rgba(167,139,250,.1)", border: "1px solid rgba(167,139,250,.15)",
              borderRadius: "3px 12px 12px 12px",
              display: "inline-flex", gap: 4, alignItems: "center",
            }}>
              {[0, 1, 2].map((i) => (
                <span key={i} style={{
                  width: 5, height: 5, borderRadius: "50%", background: "#a78bfa",
                  animation: `bk 1.2s infinite`,
                  animationDelay: `${i * 0.2}s`,
                }} />
              ))}
            </div>
          )}
        </div>

        {/* Input */}
        <div style={{ display: "flex", gap: 6, padding: "9px 11px", borderTop: "1px solid var(--border)" }}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
            placeholder="Ask Smile…"
            style={{
              flex: 1, background: "var(--chatib)",
              border: "1px solid var(--border)", borderRadius: 16,
              padding: "7px 12px", color: "var(--txt)",
              fontFamily: "'Jost', sans-serif", fontWeight: 200, fontSize: ".78rem",
              outline: "none",
            }}
          />
          <button
            onClick={() => sendMessage(input)}
            style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "rgba(167,139,250,.2)",
              border: "1px solid rgba(167,139,250,.3)",
              color: "#fff", cursor: "pointer", fontSize: ".82rem",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Smile button */}
      <div
        ref={wrapRef}
        style={wrapStyle}
        onMouseDown={onMouseDown}
        onClick={() => !dragging && setChatOpen((o) => !o)}
      >
        <div style={{ position: "absolute", top: -36, left: "50%", transform: "translateX(-50%)", background: "rgba(8,8,18,.88)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,.1)", borderRadius: 12, padding: "4px 10px", fontSize: ".62rem", letterSpacing: ".1em", color: "rgba(255,255,255,.7)", whiteSpace: "nowrap", fontFamily: "'Jost', sans-serif", fontWeight: 300 }}>
          {speaking ? "Speaking…" : loading ? "Thinking…" : "Ask Smile"}
        </div>
        <div style={{ position: "absolute", inset: -8, borderRadius: "50%", border: "2px solid rgba(52,211,153,0)", pointerEvents: "none" }} />
        <div style={{
          width: 82, height: 82,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "2.5rem",
          background: "linear-gradient(135deg, rgba(167,139,250,.2), rgba(56,189,248,.2))",
          borderRadius: "50%",
          border: "1px solid rgba(167,139,250,.3)",
          boxShadow: "0 4px 18px rgba(56,189,248,.45), 0 0 8px rgba(167,139,250,.3)",
          animation: dragging ? "none" : "smFloat 3.5s ease-in-out infinite",
          transition: "box-shadow .3s, transform .2s",
          userSelect: "none",
        }}>
          🤖
        </div>
      </div>
    </>
  );
}
