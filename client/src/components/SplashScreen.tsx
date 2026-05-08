import { useEffect, useState } from "react";

const LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663371688668/ADbR5ZMpmniHyrnLAdvKXN/LOCALSOURCINGLOGO_6a1eb6c1.jpg";

interface SplashScreenProps {
  onDone: () => void;
}

export default function SplashScreen({ onDone }: SplashScreenProps) {
  const [phase, setPhase] = useState<"show" | "fadeout">("show");

  useEffect(() => {
    // Start fade-out at 3.8s, call onDone at 4.5s
    const fadeTimer = setTimeout(() => setPhase("fadeout"), 3800);
    const doneTimer = setTimeout(() => onDone(), 4500);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div
      className="splash-fade"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "oklch(0.10 0.015 220)",
        transition: "opacity 0.7s ease",
        opacity: phase === "fadeout" ? 0 : 1,
        pointerEvents: phase === "fadeout" ? "none" : "all",
      }}
    >
      {/* Decorative glows */}
      <div style={{
        position: "absolute",
        width: 400, height: 400, borderRadius: "50%",
        background: "oklch(0.60 0.16 195 / 0.10)",
        top: "5%", right: "-15%",
        filter: "blur(80px)",
      }} />
      <div style={{
        position: "absolute",
        width: 300, height: 300, borderRadius: "50%",
        background: "oklch(0.45 0.18 220 / 0.12)",
        bottom: "10%", left: "-10%",
        filter: "blur(70px)",
      }} />

      {/* Logo */}
      <div
        className="splash-logo"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "1.5rem",
          position: "relative",
          zIndex: 1,
        }}
      >
        <img
          src={LOGO_URL}
          alt="LOCAL SOURCING"
          style={{
            width: 240,
            height: "auto",
            objectFit: "contain",
            filter: "drop-shadow(0 8px 32px oklch(0.60 0.16 195 / 0.30))",
          }}
        />
        <p style={{
          fontSize: "1rem",
          fontWeight: 600,
          color: "oklch(0.65 0.18 195)",
          letterSpacing: "0.05em",
          textTransform: "uppercase",
        }}>
          Gas Station Jobs Near You
        </p>
      </div>

      {/* Loading dots */}
      <div style={{
        position: "absolute",
        bottom: "12%",
        display: "flex",
        gap: "0.5rem",
        alignItems: "center",
      }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "oklch(0.65 0.18 195)",
              animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
