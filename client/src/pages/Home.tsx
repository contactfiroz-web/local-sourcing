import { useLocation } from "wouter";
import { MapPin, Briefcase, Zap, Users, Star, ArrowRight, Fuel } from "lucide-react";

const LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663371688668/ADbR5ZMpmniHyrnLAdvKXN/LOCALSOURCINGLOGO_6a1eb6c1.jpg";

export default function Home() {
  const [, navigate] = useLocation();

  return (
    <div style={{
      minHeight: "100dvh",
      background: "oklch(0.10 0.015 255)",
      display: "flex",
      flexDirection: "column",
      overflowX: "hidden",
    }}>

      {/* ── Subtle grid / texture overlay ── */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: `radial-gradient(circle at 20% 20%, oklch(0.72 0.16 75 / 0.07) 0%, transparent 50%),
                          radial-gradient(circle at 80% 70%, oklch(0.45 0.18 255 / 0.08) 0%, transparent 50%)`,
      }} />

      {/* ── Main content ── */}
      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem 1.25rem 6rem",
        position: "relative",
        zIndex: 1,
        gap: "2rem",
      }}>

        {/* Logo */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.75rem",
          animation: "fade-up 0.6s ease-out both",
        }}>
          <div style={{
            padding: "1rem 1.5rem",
            borderRadius: "1.25rem",
            background: "oklch(0.98 0.005 255)",
            boxShadow: "0 8px 32px oklch(0.05 0.01 255 / 0.60), 0 2px 8px oklch(0.72 0.16 75 / 0.15)",
            border: "1px solid oklch(0.30 0.025 255)",
          }}>
            <img
              src={LOGO_URL}
              alt="LOCAL SOURCING"
              style={{
                width: "min(280px, 75vw)",
                height: "auto",
                objectFit: "contain",
                display: "block",
              }}
              onError={(e) => {
                const t = e.currentTarget;
                t.style.display = "none";
                const fallback = t.nextElementSibling as HTMLElement | null;
                if (fallback) fallback.style.display = "flex";
              }}
            />
            {/* Fallback */}
            <div style={{ display: "none", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}>
              <div style={{
                width: 64, height: 64, borderRadius: "50%",
                background: "linear-gradient(135deg, oklch(0.72 0.16 75), oklch(0.62 0.18 55))",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Fuel size={32} color="oklch(0.12 0.01 75)" />
              </div>
              <span style={{
                fontFamily: "'Inter', sans-serif",
                fontSize: "1.8rem", fontWeight: 900,
                letterSpacing: "-0.03em",
                color: "oklch(0.12 0.01 255)",
              }}>LOCAL SOURCING</span>
            </div>
          </div>

          {/* Tagline */}
          <p style={{
            fontSize: "0.85rem",
            fontWeight: 500,
            color: "oklch(0.72 0.16 75)",
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            textAlign: "center",
          }}>
            Gas Station Jobs Near You
          </p>
        </div>

        {/* Subtitle */}
        <div style={{
          textAlign: "center",
          animation: "fade-up 0.6s 0.1s ease-out both",
        }}>
          <p style={{
            fontSize: "clamp(0.9rem, 3vw, 1.05rem)",
            fontWeight: 400,
            color: "oklch(0.62 0.015 255)",
            lineHeight: 1.6,
            maxWidth: 320,
            margin: "0 auto",
          }}>
            Connect with local gas station employers — fast, simple, on the map.
          </p>
        </div>

        {/* Stats row */}
        <div style={{
          display: "flex",
          gap: "1.25rem",
          animation: "fade-up 0.6s 0.15s ease-out both",
        }}>
          {[
            { icon: Briefcase, value: "20+", label: "Jobs", color: "oklch(0.72 0.16 75)" },
            { icon: Users, value: "20+", label: "Seekers", color: "oklch(0.60 0.18 255)" },
            { icon: Star, value: "5★", label: "Reviews", color: "oklch(0.65 0.18 145)" },
          ].map(({ icon: Icon, value, label, color }) => (
            <div key={label} style={{
              display: "flex", flexDirection: "column", alignItems: "center", gap: "0.3rem",
              padding: "0.875rem 1rem",
              borderRadius: "1rem",
              background: "oklch(0.16 0.018 255)",
              border: "1px solid oklch(0.26 0.022 255)",
              minWidth: 72,
            }}>
              <Icon size={18} color={color} />
              <span style={{ fontWeight: 800, fontSize: "1rem", color: "oklch(0.92 0.008 255)" }}>{value}</span>
              <span style={{ fontSize: "0.65rem", color: "oklch(0.55 0.015 255)", fontWeight: 500, letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</span>
            </div>
          ))}
        </div>

        {/* ── Two main CTA cards ── */}
        <div style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.875rem",
          width: "100%",
          maxWidth: 420,
          animation: "fade-up 0.6s 0.2s ease-out both",
        }}>

          {/* Job Seeker card */}
          <button
            onClick={() => navigate("/seeker/map")}
            style={{
              width: "100%",
              padding: "1.375rem 1.5rem",
              borderRadius: "1.25rem",
              border: "1px solid oklch(0.72 0.16 75 / 0.30)",
              cursor: "pointer",
              background: "linear-gradient(135deg, oklch(0.20 0.025 255) 0%, oklch(0.17 0.022 255) 100%)",
              boxShadow: "0 4px 20px oklch(0.05 0.01 255 / 0.50), inset 0 1px 0 oklch(0.72 0.16 75 / 0.12)",
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              textAlign: "left",
              transition: "all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)",
              position: "relative",
              overflow: "hidden",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 28px oklch(0.05 0.01 255 / 0.60), inset 0 1px 0 oklch(0.72 0.16 75 / 0.20)";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "oklch(0.72 0.16 75 / 0.50)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 20px oklch(0.05 0.01 255 / 0.50), inset 0 1px 0 oklch(0.72 0.16 75 / 0.12)";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "oklch(0.72 0.16 75 / 0.30)";
            }}
          >
            <div style={{
              width: 50, height: 50, borderRadius: "0.875rem",
              background: "linear-gradient(135deg, oklch(0.72 0.16 75), oklch(0.62 0.18 55))",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
              boxShadow: "0 4px 12px oklch(0.72 0.16 75 / 0.40)",
            }}>
              <MapPin size={24} color="oklch(0.12 0.01 75)" strokeWidth={2.5} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontWeight: 700, fontSize: "1.05rem",
                color: "oklch(0.94 0.008 255)", marginBottom: "0.2rem",
                letterSpacing: "-0.02em",
              }}>
                I'm Looking for Work
              </div>
              <div style={{ fontSize: "0.78rem", color: "oklch(0.58 0.015 255)", lineHeight: 1.4 }}>
                Find gas station jobs on the map near you
              </div>
            </div>
            <ArrowRight size={18} color="oklch(0.72 0.16 75)" />
          </button>

          {/* Employer card */}
          <button
            onClick={() => navigate("/employer/map")}
            style={{
              width: "100%",
              padding: "1.375rem 1.5rem",
              borderRadius: "1.25rem",
              border: "1px solid oklch(0.60 0.18 255 / 0.30)",
              cursor: "pointer",
              background: "linear-gradient(135deg, oklch(0.20 0.025 255) 0%, oklch(0.17 0.022 255) 100%)",
              boxShadow: "0 4px 20px oklch(0.05 0.01 255 / 0.50), inset 0 1px 0 oklch(0.60 0.18 255 / 0.12)",
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              textAlign: "left",
              transition: "all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)",
              position: "relative",
              overflow: "hidden",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-2px)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 28px oklch(0.05 0.01 255 / 0.60), inset 0 1px 0 oklch(0.60 0.18 255 / 0.20)";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "oklch(0.60 0.18 255 / 0.50)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "";
              (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 4px 20px oklch(0.05 0.01 255 / 0.50), inset 0 1px 0 oklch(0.60 0.18 255 / 0.12)";
              (e.currentTarget as HTMLButtonElement).style.borderColor = "oklch(0.60 0.18 255 / 0.30)";
            }}
          >
            <div style={{
              width: 50, height: 50, borderRadius: "0.875rem",
              background: "linear-gradient(135deg, oklch(0.45 0.20 255), oklch(0.38 0.22 280))",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
              boxShadow: "0 4px 12px oklch(0.45 0.20 255 / 0.40)",
            }}>
              <Briefcase size={24} color="white" strokeWidth={2.5} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{
                fontWeight: 700, fontSize: "1.05rem",
                color: "oklch(0.94 0.008 255)", marginBottom: "0.2rem",
                letterSpacing: "-0.02em",
              }}>
                I'm Hiring
              </div>
              <div style={{ fontSize: "0.78rem", color: "oklch(0.58 0.015 255)", lineHeight: 1.4 }}>
                Find candidates on the map · Post jobs in seconds
              </div>
            </div>
            <ArrowRight size={18} color="oklch(0.60 0.18 255)" />
          </button>
        </div>

        {/* Feature pills */}
        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.5rem",
          justifyContent: "center",
          maxWidth: 380,
          animation: "fade-up 0.6s 0.25s ease-out both",
        }}>
          {[
            { icon: "📍", text: "Interactive Map" },
            { icon: "⚡", text: "Quick Apply" },
            { icon: "💬", text: "In-App Chat" },
            { icon: "🤖", text: "AI Assistant" },
            { icon: "⏰", text: "Shift Availability" },
            { icon: "🔔", text: "Push Alerts" },
          ].map(({ icon, text }) => (
            <div key={text} style={{
              display: "flex",
              alignItems: "center",
              gap: "0.375rem",
              padding: "0.375rem 0.875rem",
              borderRadius: "9999px",
              background: "oklch(0.18 0.020 255)",
              border: "1px solid oklch(0.28 0.025 255)",
              fontSize: "0.72rem",
              fontWeight: 600,
              color: "oklch(0.72 0.015 255)",
            }}>
              <span>{icon}</span>
              {text}
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes fade-up {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
