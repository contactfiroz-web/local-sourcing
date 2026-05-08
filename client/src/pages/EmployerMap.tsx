import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import BottomNav from "@/components/BottomNav";
import { MapView } from "@/components/Map";
import { Loader2, X, User, Briefcase, GraduationCap, MessageCircle, SlidersHorizontal, Bookmark, LocateFixed } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663371688668/ADbR5ZMpmniHyrnLAdvKXN/LOCALSOURCINGLOGO_6a1eb6c1.jpg";

type Seeker = {
  id: number;
  userId: number;
  name: string | null;
  headline: string | null;
  skills: string | null;
  yearsExperience: number | null;
  education: string | null;
  bio?: string | null;
  lat: number | null;
  lng: number | null;
  locationLabel: string | null;
  languages?: string | null;
  avatarUrl?: string | null;
};

export default function EmployerMap() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const userMarkerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedSeeker, setSelectedSeeker] = useState<Seeker | null>(null);
  const [radiusKm, setRadiusKm] = useState(25);
  const [showRadiusSlider, setShowRadiusSlider] = useState(false);

  const { data: nearbySeekers = [], isLoading: seekersLoading } = trpc.seeker.getNearbySeekers.useQuery(
    { lat: userLocation?.lat ?? 35.2271, lng: userLocation?.lng ?? -80.8431, radiusKm },
    { enabled: true }
  );

  const { data: savedCandidateIds = [], refetch: refetchSaved } = trpc.saved.getIds.useQuery(
    { itemType: "seeker" },
    { enabled: !!user }
  );
  const toggleSave = trpc.saved.toggle.useMutation({ onSuccess: () => refetchSaved() });

  const sendMsg = trpc.messages.send.useMutation({
    onSuccess: (_, vars) => {
      toast.success("Message sent!");
      navigate(`/chat/${vars.receiverId}`);
    },
    onError: (e) => toast.error(e.message),
  });

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setUserLocation({ lat: 35.2271, lng: -80.8431 })
    );
  }, []);

  const handleMapReady = (map: google.maps.Map) => {
    mapRef.current = map;
    map.setOptions({
      styles: [
        { featureType: "poi", stylers: [{ visibility: "off" }] },
        { featureType: "transit", stylers: [{ visibility: "off" }] },
        { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
        { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#e8e8e8" }] },
        { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#f5f5f5" }] },
        { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#f8f9fa" }] },
        { featureType: "water", elementType: "geometry", stylers: [{ color: "#c8e6f5" }] },
        { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#d0d0d0" }] },
      ],
    });
  };

  useEffect(() => {
    if (!mapRef.current) return;
    markersRef.current.forEach((m) => (m.map = null));
    markersRef.current = [];

    nearbySeekers.forEach((seeker) => {
      if (!seeker.lat || !seeker.lng) return;
      const el = document.createElement("div");
      const seekerAny = seeker as any;
      el.innerHTML = `
        <div style="
          background: linear-gradient(135deg, oklch(0.74 0.18 75), oklch(0.62 0.20 25));
          color: white;
          border-radius: 20px;
          padding: 6px 12px;
          font-size: 11px;
          font-weight: 700;
          font-family: 'Plus Jakarta Sans', sans-serif;
          white-space: nowrap;
          box-shadow: 0 4px 12px oklch(0.74 0.18 75 / 0.35);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 5px;
          border: 2px solid white;
        ">
          👤 ${seekerAny.headline ?? "Job Seeker"}
        </div>
      `;

      const marker = new google.maps.marker.AdvancedMarkerElement({
        map: mapRef.current!,
        position: { lat: seeker.lat, lng: seeker.lng },
        content: el,
        title: seeker.headline ?? "Job Seeker",
      });

      marker.addListener("click", () => setSelectedSeeker(seeker as unknown as Seeker));
      markersRef.current.push(marker);
    });

    if (userLocation) {
      if (userMarkerRef.current) userMarkerRef.current.map = null;
      const userEl = document.createElement("div");
      userEl.innerHTML = `
        <div style="
          width: 18px; height: 18px;
          background: oklch(0.55 0.22 260);
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 0 0 5px oklch(0.55 0.22 260 / 0.25);
        "></div>
      `;
      userMarkerRef.current = new google.maps.marker.AdvancedMarkerElement({
        map: mapRef.current,
        position: userLocation,
        content: userEl,
        title: "Your Station",
      });
    }
  }, [nearbySeekers, userLocation, mapRef.current]);

  return (
    <div style={{ position: "relative", height: "100dvh", overflow: "hidden", background: "#f8f9fa" }}>
      <MapView
        className="absolute inset-0 w-full h-full"
        initialCenter={userLocation ?? { lat: 35.2271, lng: -80.8431 }}
        initialZoom={12}
        onMapReady={handleMapReady}
      />

      {/* ── Header ── */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, zIndex: 20,
        background: "white",
        borderBottom: "1px solid oklch(0.91 0.015 145)",
        padding: "0.625rem 1rem",
        display: "flex", alignItems: "center", gap: "0.75rem",
        boxShadow: "0 2px 12px oklch(0.10 0.015 260 / 0.08)",
      }}>
        <img src={LOGO_URL} alt="LOCAL SOURCING" style={{ height: 32, width: "auto", objectFit: "contain" }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "oklch(0.15 0.01 145)", lineHeight: 1.2 }}>
            Candidates Near You
          </div>
          <div style={{ fontSize: "0.72rem", color: "oklch(0.52 0.015 260)" }}>
            {seekersLoading ? "Searching..." : `${nearbySeekers.length} seekers within ${radiusKm} km`}
          </div>
        </div>
        <button
          onClick={() => setShowRadiusSlider((v) => !v)}
          style={{
            display: "flex", alignItems: "center", gap: "0.375rem",
            padding: "0.375rem 0.75rem", borderRadius: "9999px",
            border: `1.5px solid ${showRadiusSlider ? "oklch(0.74 0.18 75)" : "oklch(0.88 0.04 145)"}`,
            background: showRadiusSlider ? "oklch(0.74 0.18 75)" : "white",
            color: showRadiusSlider ? "white" : "oklch(0.40 0.10 75)",
            fontSize: "0.75rem", fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
          }}
        >
          <SlidersHorizontal size={13} />
          {radiusKm} km
        </button>
        {/* My Location button */}
        <button
          onClick={() => {
            if (!navigator.geolocation) { toast.error("Geolocation not supported"); return; }
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
                setUserLocation(loc);
                mapRef.current?.panTo(loc);
                mapRef.current?.setZoom(14);
                toast.success("Centered on your location");
              },
              () => toast.error("Could not get your location")
            );
          }}
          title="My Location"
          style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            width: 34, height: 34, borderRadius: "50%",
            border: "1.5px solid oklch(0.88 0.04 145)",
            background: "white",
            color: "oklch(0.40 0.15 195)",
            cursor: "pointer", flexShrink: 0, transition: "all 0.2s",
            boxShadow: "0 1px 4px rgba(0,0,0,0.10)",
          }}
        >
          <LocateFixed size={16} />
        </button>
        {seekersLoading && <Loader2 size={16} style={{ color: "oklch(0.74 0.18 75)", animation: "spin 1s linear infinite" }} />}
      </div>

      {/* ── Radius Slider Panel ── */}
      {showRadiusSlider && (
        <div style={{
          position: "absolute", top: 65, left: 12, right: 12, zIndex: 25,
          background: "white", borderRadius: "1rem", padding: "1rem 1.25rem",
          boxShadow: "0 8px 24px oklch(0.10 0.015 260 / 0.12)",
          border: "1px solid oklch(0.91 0.015 145)",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <span style={{ fontSize: "0.84rem", fontWeight: 700, color: "oklch(0.25 0.05 145)" }}>Search Radius</span>
            <span style={{
              background: "linear-gradient(135deg, oklch(0.74 0.18 75), oklch(0.62 0.20 25))",
              color: "white", borderRadius: "9999px", padding: "0.2rem 0.625rem",
              fontSize: "0.8rem", fontWeight: 700,
            }}>
              {radiusKm} km
            </span>
          </div>
          <input
            type="range" min={5} max={100} step={5} value={radiusKm}
            onChange={(e) => setRadiusKm(Number(e.target.value))}
            className="radius-slider"
            style={{ width: "100%", marginBottom: "0.5rem" }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "oklch(0.60 0.01 145)" }}>
            <span>5 km</span><span>50 km</span><span>100 km</span>
          </div>
        </div>
      )}

      {/* ── Seeker Detail Bottom Sheet ── */}
      {selectedSeeker && (
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, zIndex: 30, paddingBottom: "5rem" }}>
          <div style={{
            background: "white",
            borderRadius: "1.5rem 1.5rem 0 0",
            borderTop: "1px solid oklch(0.91 0.015 145)",
            boxShadow: "0 -8px 32px oklch(0.10 0.015 260 / 0.12)",
            animation: "slide-up 0.3s ease-out",
          }}>
            <div style={{ display: "flex", justifyContent: "center", padding: "0.75rem 0 0.25rem" }}>
              <div style={{ width: 36, height: 4, borderRadius: 9999, background: "oklch(0.88 0.04 145)" }} />
            </div>

            <div style={{ padding: "0 1.25rem 1.5rem" }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "0.875rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.875rem", flex: 1 }}>
                  <div style={{
                    width: 48, height: 48, borderRadius: "50%",
                    background: "linear-gradient(135deg, oklch(0.74 0.18 75), oklch(0.62 0.20 25))",
                    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                  }}>
                    <User size={22} color="white" />
                  </div>
                  <div>
                    <h2 style={{ fontWeight: 800, fontSize: "1.05rem", color: "oklch(0.15 0.01 145)", margin: "0 0 0.2rem", lineHeight: 1.2 }}>
                      {selectedSeeker.headline ?? "Job Seeker"}
                    </h2>
                    <p style={{ fontSize: "0.78rem", color: "oklch(0.52 0.015 260)", margin: 0 }}>
                      📍 {selectedSeeker.locationLabel ?? "Nearby"}
                      {selectedSeeker.yearsExperience ? ` · ${selectedSeeker.yearsExperience} yrs exp` : ""}
                    </p>
                  </div>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
                  <button
                    onClick={() => user && toggleSave.mutate({ itemType: "seeker", itemId: selectedSeeker.id })}
                    title={savedCandidateIds.includes(selectedSeeker.id) ? "Remove bookmark" : "Save candidate"}
                    style={{
                      width: 32, height: 32, borderRadius: "50%",
                      background: savedCandidateIds.includes(selectedSeeker.id) ? "oklch(0.90 0.12 75)" : "oklch(0.95 0.02 145)",
                      border: "none", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <Bookmark size={15}
                      fill={savedCandidateIds.includes(selectedSeeker.id) ? "oklch(0.65 0.18 75)" : "none"}
                      color={savedCandidateIds.includes(selectedSeeker.id) ? "oklch(0.65 0.18 75)" : "oklch(0.52 0.015 260)"}
                    />
                  </button>
                  <button
                    onClick={() => setSelectedSeeker(null)}
                    style={{
                      width: 32, height: 32, borderRadius: "50%",
                      background: "oklch(0.95 0.02 145)", border: "none", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <X size={16} color="oklch(0.52 0.015 260)" />
                  </button>
                </div>
              </div>

              {/* Skills */}
              {selectedSeeker.skills && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginBottom: "0.75rem" }}>
                  {selectedSeeker.skills.split(",").slice(0, 5).map((skill, i) => (
                    <span key={i} style={{
                      padding: "0.25rem 0.625rem", borderRadius: 9999,
                      background: "oklch(0.93 0.08 145)", color: "oklch(0.35 0.15 145)",
                      fontSize: "0.75rem", fontWeight: 600,
                    }}>
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              )}

              {/* Languages */}
              {selectedSeeker.languages && (
                <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
                  {selectedSeeker.languages.split(",").slice(0, 3).map((lang, i) => (
                    <span key={i} style={{
                      padding: "0.25rem 0.625rem", borderRadius: 9999,
                      background: "oklch(0.90 0.08 185)", color: "oklch(0.30 0.15 185)",
                      fontSize: "0.75rem", fontWeight: 600,
                    }}>
                      🌍 {lang.trim()}
                    </span>
                  ))}
                </div>
              )}

              {selectedSeeker.education && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                  <GraduationCap size={15} color="oklch(0.52 0.015 260)" />
                  <span style={{ fontSize: "0.82rem", color: "oklch(0.40 0.01 145)" }}>{selectedSeeker.education}</span>
                </div>
              )}

              {selectedSeeker.bio && (
                <p style={{ fontSize: "0.84rem", color: "oklch(0.40 0.01 145)", lineHeight: 1.6, marginBottom: "1rem", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {selectedSeeker.bio}
                </p>
              )}

              <button
                onClick={() => {
                  if (!user) { toast.error("Please sign in to message candidates"); return; }
                  sendMsg.mutate({
                    receiverId: selectedSeeker.userId,
                    content: "Hi! I saw your profile on LOCAL SOURCING and I'm interested in discussing job opportunities at our gas station.",
                  });
                }}
                disabled={sendMsg.isPending}
                style={{
                  width: "100%", padding: "0.9rem", borderRadius: "0.875rem", border: "none",
                  background: "linear-gradient(135deg, oklch(0.74 0.18 75), oklch(0.62 0.20 25))",
                  color: "white", fontWeight: 700, fontSize: "0.9rem", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                  boxShadow: "0 4px 12px oklch(0.74 0.18 75 / 0.35)",
                }}
              >
                <MessageCircle size={18} />
                {sendMsg.isPending ? "Connecting..." : "Message Candidate"}
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav role="employer" />

      <style>{`
        @keyframes slide-up {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
