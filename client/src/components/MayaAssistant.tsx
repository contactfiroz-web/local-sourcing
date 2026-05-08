import { useState, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { X, Send, Mic, MicOff, ChevronDown } from "lucide-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function MayaAssistant() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm **MAYA** ✨ — your LOCAL SOURCING AI assistant.\n\nI can help you:\n- Find the right gas station jobs near you\n- Write a standout profile or job listing\n- Answer questions about the platform\n\nWhat can I help you with today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [pulse, setPulse] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  const assist = trpc.ai.assist.useMutation();

  useEffect(() => {
    if (open) {
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  }, [messages, open]);

  // Pulse the button when a new assistant message arrives
  useEffect(() => {
    if (messages[messages.length - 1]?.role === "assistant" && !open) {
      setPulse(true);
      const t = setTimeout(() => setPulse(false), 1500);
      return () => clearTimeout(t);
    }
  }, [messages, open]);

  const send = async () => {
    const text = input.trim();
    if (!text || assist.isPending) return;
    setInput("");
    const userMsg: Message = { role: "user", content: text };
    setMessages((prev) => [...prev, userMsg]);
    try {
      const res = await assist.mutateAsync({
        context: "general",
        userMessage: text,
      });
      const replyText = String(res.text);
      setMessages((prev) => [...prev, { role: "assistant" as const, content: replyText }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Sorry, I ran into an issue. Please try again!" },
      ]);
    }
  };

  const toggleVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert("Voice input is not supported in this browser. Please use Chrome.");
      return;
    }
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognitionRef.current = recognition;
    recognition.onstart = () => setIsListening(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const transcript = Array.from(event.results as any[])
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .map((r: any) => r[0].transcript as string)
        .join("");
      setInput(transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.start();
  };

  const renderMessage = (content: string) => {
    return content
      .split("\n")
      .map((line, i) => {
        const bold = line.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
        return <p key={i} dangerouslySetInnerHTML={{ __html: bold }} style={{ margin: "0.15rem 0" }} />;
      });
  };

  const quickPrompts = ["Find jobs near me", "Improve my profile", "How to apply?", "Post a job"];

  return (
    <>
      {/* ── MAYA Floating Button — Sharp Peacock ── */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Open MAYA AI Assistant"
        title="MAYA – AI Assistant"
        style={{
          position: "fixed",
          bottom: "calc(6.5rem + env(safe-area-inset-bottom, 0px))",
          right: "1rem",
          zIndex: 200,
          width: 62,
          height: 62,
          borderRadius: "50%",
          border: "none",
          cursor: "pointer",
          background: "linear-gradient(145deg, oklch(0.68 0.18 195), oklch(0.58 0.18 185), oklch(0.50 0.16 175))",
          boxShadow: pulse
            ? "0 0 0 8px oklch(0.60 0.16 195 / 0.25), 0 8px 24px oklch(0.60 0.16 195 / 0.60), 0 2px 6px oklch(0.60 0.16 195 / 0.35), inset 0 1.5px 0 rgba(255,255,255,0.4), inset 0 -2px 0 rgba(0,0,0,0.18)"
            : "0 8px 24px oklch(0.60 0.16 195 / 0.50), 0 2px 6px oklch(0.60 0.16 195 / 0.30), inset 0 1.5px 0 rgba(255,255,255,0.4), inset 0 -2px 0 rgba(0,0,0,0.18)",
          transform: open ? "scale(0.90) rotate(8deg)" : pulse ? "scale(1.1)" : "scale(1)",
          transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "visible",
        }}
      >
        {/* 3D gloss highlight */}
        <div style={{
          position: "absolute",
          top: 5, left: 9, right: 9, height: "38%",
          borderRadius: "50%",
          background: "rgba(255,255,255,0.30)",
          pointerEvents: "none",
        }} />
        {open
          ? <ChevronDown size={22} color="white" strokeWidth={2.5} />
          : <span style={{ fontSize: 26, lineHeight: 1, userSelect: "none" }}>✨</span>
        }
        {/* Pulse ring */}
        {!open && (
          <span style={{
            position: "absolute",
            inset: -5,
            borderRadius: "50%",
            border: "2px solid oklch(0.60 0.16 195 / 0.50)",
            animation: "maya-ring 2.4s ease-in-out infinite",
            pointerEvents: "none",
          }} />
        )}
        {/* MAYA label */}
        <span style={{
          position: "absolute",
          bottom: -22,
          left: "50%",
          transform: "translateX(-50%)",
          fontSize: "0.58rem",
          fontWeight: 800,
          letterSpacing: "0.12em",
          color: "oklch(0.72 0.18 195)",
          whiteSpace: "nowrap",
          fontFamily: "'Inter', sans-serif",
          textShadow: "0 1px 4px rgba(0,0,0,0.8)",
        }}>
          MAYA
        </span>
      </button>

      {/* ── Chat Panel ── */}
      {open && (
        <div style={{
          position: "fixed",
          bottom: "calc(10rem + env(safe-area-inset-bottom, 0px))",
          right: "1rem",
          zIndex: 199,
          width: "min(370px, calc(100vw - 2rem))",
          height: "min(520px, calc(100dvh - 220px))",
          borderRadius: "1.5rem",
          overflow: "hidden",
          boxShadow: "0 24px 64px oklch(0.05 0.01 220 / 0.60), 0 4px 16px oklch(0.05 0.01 220 / 0.40)",
          border: "1px solid oklch(0.30 0.025 220)",
          animation: "maya-panel-in 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)",
          background: "oklch(0.14 0.018 220)",
          display: "flex",
          flexDirection: "column",
        }}>
          {/* Header */}
          <div style={{
            background: "linear-gradient(135deg, oklch(0.55 0.18 195), oklch(0.48 0.18 185), oklch(0.42 0.16 175))",
            padding: "0.875rem 1rem",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            flexShrink: 0,
          }}>
            <div style={{
              width: 38, height: 38, borderRadius: "50%",
              background: "rgba(255,255,255,0.18)",
              display: "flex", alignItems: "center", justifyContent: "center",
              border: "2px solid rgba(255,255,255,0.35)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25)",
              fontSize: 18, flexShrink: 0,
            }}>✨</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, color: "white", fontSize: "0.95rem", fontFamily: "'Inter', sans-serif", letterSpacing: "0.03em" }}>
                MAYA
              </div>
              <div style={{ fontSize: "0.68rem", color: "rgba(255,255,255,0.82)", display: "flex", alignItems: "center", gap: "0.3rem" }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: "oklch(0.82 0.20 145)", display: "inline-block" }} />
                AI Career Assistant · LOCAL SOURCING
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{
                width: 28, height: 28, borderRadius: "50%",
                background: "rgba(255,255,255,0.18)",
                border: "none", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >
              <X size={14} color="white" />
            </button>
          </div>

          {/* Auth gate — shown when user is not logged in */}
          {!user && (
            <div style={{
              flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              padding: "1.5rem", gap: "1rem", background: "oklch(0.12 0.016 220)",
            }}>
              <div style={{ fontSize: 40 }}>🔒</div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontWeight: 700, color: "oklch(0.90 0.008 220)", fontSize: "0.95rem", marginBottom: "0.4rem" }}>Sign in to chat with MAYA</div>
                <div style={{ fontSize: "0.78rem", color: "oklch(0.62 0.012 220)", lineHeight: 1.5 }}>MAYA is your AI career assistant. Log in to get personalized help finding gas station jobs.</div>
              </div>
              <a
                href={getLoginUrl()}
                style={{
                  display: "inline-block", padding: "0.625rem 1.5rem", borderRadius: "9999px",
                  background: "linear-gradient(135deg, oklch(0.60 0.16 195), oklch(0.52 0.18 185))",
                  color: "white", fontWeight: 700, fontSize: "0.875rem", textDecoration: "none",
                  boxShadow: "0 3px 10px oklch(0.60 0.16 195 / 0.45)",
                }}
              >
                Sign In
              </a>
            </div>
          )}

          {/* Messages + input — only shown when logged in */}
          {user && (
          <>
          <div style={{
            flex: 1,
            overflowY: "auto",
            padding: "0.875rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
            background: "oklch(0.12 0.016 220)",
          }}>
            {messages.map((msg, i) => (
              <div key={i} style={{
                display: "flex",
                justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
                alignItems: "flex-end",
                gap: "0.5rem",
              }}>
                {msg.role === "assistant" && (
                  <div style={{
                    width: 26, height: 26, borderRadius: "50%", flexShrink: 0,
                    background: "linear-gradient(135deg, oklch(0.55 0.18 195), oklch(0.48 0.16 175))",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 12,
                  }}>✨</div>
                )}
                <div style={{
                  maxWidth: "78%",
                  padding: "0.625rem 0.875rem",
                  borderRadius: msg.role === "user"
                    ? "1rem 1rem 0.25rem 1rem"
                    : "1rem 1rem 1rem 0.25rem",
                  background: msg.role === "user"
                    ? "linear-gradient(135deg, oklch(0.60 0.16 195), oklch(0.52 0.18 185))"
                    : "oklch(0.20 0.022 220)",
                  color: msg.role === "user" ? "white" : "oklch(0.92 0.008 220)",
                  fontSize: "0.85rem",
                  fontWeight: 450,
                  lineHeight: 1.55,
                  boxShadow: msg.role === "user"
                    ? "0 2px 8px oklch(0.60 0.16 195 / 0.35)"
                    : "0 1px 4px oklch(0.10 0.01 220 / 0.07)",
                  border: msg.role === "assistant" ? "1px solid oklch(0.28 0.025 220)" : "none",
                }}>
                  {renderMessage(msg.content)}
                </div>
              </div>
            ))}
            {assist.isPending && (
              <div style={{ display: "flex", alignItems: "flex-end", gap: "0.5rem" }}>
                <div style={{
                  width: 26, height: 26, borderRadius: "50%",
                  background: "linear-gradient(135deg, oklch(0.55 0.18 195), oklch(0.48 0.16 175))",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12,
                }}>✨</div>
                <div style={{
                  padding: "0.625rem 0.875rem",
                  borderRadius: "1rem 1rem 1rem 0.25rem",
                  background: "oklch(0.20 0.022 220)",
                  border: "1px solid oklch(0.28 0.025 220)",
                  display: "flex", gap: "0.3rem", alignItems: "center",
                }}>
                  {[0, 1, 2].map((j) => (
                    <div key={j} style={{
                      width: 6, height: 6, borderRadius: "50%",
                      background: "oklch(0.65 0.18 195)",
                      animation: `maya-dot 1.2s ease-in-out ${j * 0.2}s infinite`,
                    }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick prompts */}
          <div style={{
            padding: "0.5rem 0.875rem",
            display: "flex",
            gap: "0.375rem",
            overflowX: "auto",
            borderTop: "1px solid oklch(0.26 0.022 220)",
            background: "oklch(0.16 0.018 220)",
            flexShrink: 0,
          }}>
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                onClick={() => setInput(prompt)}
                style={{
                  padding: "0.3rem 0.75rem",
                  borderRadius: 9999,
                  border: "1.5px solid oklch(0.32 0.025 220)",
                  background: "oklch(0.20 0.022 220)",
                  color: "oklch(0.68 0.18 195)",
                  fontSize: "0.70rem",
                  fontWeight: 600,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  flexShrink: 0,
                  transition: "all 0.15s",
                }}
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <div style={{
            padding: "0.75rem",
            display: "flex",
            gap: "0.5rem",
            alignItems: "flex-end",
            background: "oklch(0.16 0.018 220)",
            borderTop: "1px solid oklch(0.26 0.022 220)",
            flexShrink: 0,
          }}>
            <button
              onClick={toggleVoice}
              title={isListening ? "Stop listening" : "Voice input"}
              style={{
                width: 38, height: 38, borderRadius: "50%",
                border: `2px solid ${isListening ? "oklch(0.58 0.22 25)" : "oklch(0.32 0.025 220)"}`,
                background: isListening ? "oklch(0.58 0.22 25)" : "oklch(0.22 0.025 220)",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", flexShrink: 0, transition: "all 0.2s",
                animation: isListening ? "voice-pulse 1.2s ease-in-out infinite" : "none",
              }}
            >
              {isListening
                ? <MicOff size={16} color="white" />
                : <Mic size={16} color="oklch(0.65 0.18 195)" />
              }
            </button>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder={isListening ? "🎙 Listening..." : "Ask MAYA anything..."}
              rows={1}
              style={{
                flex: 1,
                resize: "none",
                border: "1.5px solid oklch(0.28 0.025 220)",
                borderRadius: "0.875rem",
                padding: "0.5rem 0.75rem",
                fontSize: "0.875rem",
                outline: "none",
                fontFamily: "inherit",
                lineHeight: 1.5,
                maxHeight: 80,
                overflowY: "auto",
                background: "oklch(0.20 0.022 220)",
                color: "oklch(0.92 0.008 220)",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.target.style.borderColor = "oklch(0.60 0.16 195)")}
              onBlur={(e) => (e.target.style.borderColor = "oklch(0.28 0.025 220)")}
            />
            <button
              onClick={send}
              disabled={!input.trim() || assist.isPending}
              style={{
                width: 38, height: 38, borderRadius: "50%", border: "none",
                background: !input.trim() || assist.isPending
                  ? "oklch(0.26 0.022 220)"
                  : "linear-gradient(135deg, oklch(0.60 0.16 195), oklch(0.52 0.18 185))",
                color: !input.trim() || assist.isPending ? "oklch(0.45 0.015 220)" : "white",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: !input.trim() || assist.isPending ? "not-allowed" : "pointer",
                flexShrink: 0, transition: "all 0.2s",
                boxShadow: input.trim() ? "0 3px 10px oklch(0.60 0.16 195 / 0.45)" : "none",
              }}
            >
              <Send size={16} />
            </button>
          </div>
          </>
          )}
        </div>
      )}

      <style>{`
        @keyframes maya-ring {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.18); opacity: 0; }
        }
        @keyframes maya-panel-in {
          from { opacity: 0; transform: scale(0.82) translateY(24px); transform-origin: bottom right; }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes maya-dot {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
        @keyframes voice-pulse {
          0%   { box-shadow: 0 0 0 0 oklch(0.55 0.22 25 / 0.5); }
          70%  { box-shadow: 0 0 0 10px oklch(0.55 0.22 25 / 0); }
          100% { box-shadow: 0 0 0 0 oklch(0.55 0.22 25 / 0); }
        }
      `}</style>
    </>
  );
}
