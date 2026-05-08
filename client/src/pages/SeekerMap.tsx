import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import BottomNav from "@/components/BottomNav";
import { MapView } from "@/components/Map";
import { Loader2, MapPin, X, DollarSign, Clock, Send, Zap, SlidersHorizontal, ChevronRight, Bookmark, Navigation, LocateFixed } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663371688668/ADbR5ZMpmniHyrnLAdvKXN/LOCALSOURCINGLOGO_6a1eb6c1.jpg";

type Job = {
  id: number;
  title: string;
  stationName: string | null;
  locationLabel: string | null;
  payMin: number | null;
  payMax: number | null;
  payType: string | null;
  jobType: string | null;
  description: string | null;
  requirements: string | null;
  lat: number | null;
  lng: number | null;
};

export default function SeekerMap() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const userMarkerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [coverMessage, setCoverMessage] = useState("");
  const [showApplySheet, setShowApplySheet] = useState(false);
  const [radiusKm, setRadiusKm] = useState(25);
  const [showRadiusSlider, setShowRadiusSlider] = useState(false);
  const [activeJobTypeFilter, setActiveJobTypeFilter] = useState<string | null>(null);

  const { data: nearbyJobsRaw = [], isLoading: jobsLoading } = trpc.jobs.getNearby.useQuery(
    { lat: userLocation?.lat ?? 35.2271, lng: userLocation?.lng ?? -80.8431, radiusKm },
    { enabled: true }
  );

  const nearbyJobs = activeJobTypeFilter
    ? nearbyJobsRaw.filter((j) => j.title.toLowerCase().includes(activeJobTypeFilter.toLowerCase()))
    : nearbyJobsRaw;

  const { data: seekerProfile } = trpc.seeker.getProfile.useQuery(undefined, { enabled: !!user });

  const { data: savedJobIds = [], refetch: refetchSaved } = trpc.saved.getIds.useQuery(
    { itemType: "job" },
    { enabled: !!user }
  );
  const toggleSave = trpc.saved.toggle.useMutation({
    onSuccess: () => { refetchSaved(); },
  });

  const submitApp = trpc.jobs.submitApplication.useMutation({
    onSuccess: () => {
      toast.success("Application sent! 🎉");
      setShowApplySheet(false);
      setCoverMessage("");
    },
    onError: (e) => toast.error(e.message),
  });

  // Quick apply — no cover message needed
  const quickApply = () => {
    if (!selectedJob) return;
    submitApp.mutate({ jobId: selectedJob.id, coverMessage: "" });
  };

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setUserLocation({ lat: 35.2271, lng: -80.8431 }) // Default: Charlotte, NC
    );
  }, []);

  const handleMapReady = (map: google.maps.Map) => {
    mapRef.current = map;
    // Bright, clean map style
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

  // Render markers whenever jobs or location changes
  useEffect(() => {
    if (!mapRef.current) return;
    markersRef.current.forEach((m) => (m.map = null));
    markersRef.current = [];

    nearbyJobs.forEach((job) => {
      if (!job.lat || !job.lng) return;
      const el = document.createElement("div");
      el.innerHTML = `
        <div style="
          background: linear-gradient(135deg, oklch(0.50 0.20 145), oklch(0.60 0.18 185));
          color: white;
          border-radius: 20px;
          padding: 6px 12px;
          font-size: 11px;
          font-weight: 700;
          font-family: 'Plus Jakarta Sans', sans-serif;
          white-space: nowrap;
          box-shadow: 0 4px 12px oklch(0.50 0.20 145 / 0.35);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 5px;
          border: 2px solid white;
        ">
          ⛽ ${job.title}
        </div>
      `;

      const marker = new google.maps.marker.AdvancedMarkerElement({
        map: mapRef.current!,
        position: { lat: job.lat, lng: job.lng },
        content: el,
        title: job.title,
      });

      marker.addListener("click", () => {
        setSelectedJob(job as Job);
        setShowApplySheet(false);
      });

      markersRef.current.push(marker);
    });

    // User location marker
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
        title: "You are here",
      });
    }
  }, [nearbyJobs, userLocation, mapRef.current]);

  const payLabel = (job: Job) => {
    if (!job.payMin && !job.payMax) return "Pay TBD";
    const min = job.payMin ? `$${job.payMin}` : "";
    const max = job.payMax ? `$${job.payMax}` : "";
    const range = min && max ? `${min}–${max}` : min || max;
    const type = job.payType === "hourly" ? "/hr" : job.payType === "salary" ? "/yr" : "/day";
    return `${range}${type}`;
  };

  const hasCompleteProfile = seekerProfile && seekerProfile.headline && seekerProfile.skills;

  return (
    <div style={{ position: "relative", height: "100dvh", overflow: "hidden", background: "#f8f9fa" }}>
      {/* ── Map ── */}
      <MapView
        className="absolute inset-0 w-full h-full"
        initialCenter={userLocation ?? { lat: 35.2271, lng: -80.8431 }}
        initialZoom={12}
        onMapReady={handleMapReady}
      />

      {/* ── Header ── */}
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 20,
        background: "white",
        borderBottom: "1px solid oklch(0.91 0.015 145)",
        padding: "0.625rem 1rem",
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        boxShadow: "0 2px 12px oklch(0.10 0.015 260 / 0.08)", paddingTop: '16px', paddingRight: '19px', paddingBottom: '12px', paddingLeft: '20px', marginTop: '11px', marginRight: '11px', marginLeft: '7px', width: '358px', height: '63px',
      }}>
        <img src={LOGO_URL} alt="LOCAL SOURCING" style={{ height: 32, width: "auto", objectFit: "contain" }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: "0.875rem", color: "oklch(0.15 0.01 145)", lineHeight: 1.2 }}>
            Jobs Near You
          </div>
          <div style={{ fontSize: "0.72rem", color: "oklch(0.52 0.015 260)" }}>
            {jobsLoading ? "Searching..." : `${nearbyJobs.length} jobs within ${radiusKm} km`}
          </div>
        </div>
        {/* Radius toggle */}
        <button
          onClick={() => setShowRadiusSlider((v) => !v)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.375rem",
            padding: "0.375rem 0.75rem",
            borderRadius: "9999px",
            border: `1.5px solid ${showRadiusSlider ? "oklch(0.50 0.20 145)" : "oklch(0.88 0.04 145)"}`,
            background: showRadiusSlider ? "oklch(0.50 0.20 145)" : "white",
            color: showRadiusSlider ? "white" : "oklch(0.40 0.10 145)",
            fontSize: "0.75rem",
            fontWeight: 700,
            cursor: "pointer",
            transition: "all 0.2s",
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
        {jobsLoading && <Loader2 size={16} style={{ color: "oklch(0.50 0.20 145)", animation: "spin 1s linear infinite" }} />}
      </div>

      {/* ── Job Type Filter Chips ── */}
      <div style={{
        position: "absolute",
        top: 72,
        left: 0,
        right: 0,
        zIndex: 19,
        overflowX: "auto",
        padding: "0.5rem 1rem",
        display: "flex",
        gap: "0.5rem",
        scrollbarWidth: "none",
        WebkitOverflowScrolling: "touch" as any,
        background: "linear-gradient(to bottom, rgba(255,255,255,0.95) 70%, transparent)",
      }}>
        {["All", "Cashier", "Attendant", "Manager", "Mechanic", "Supervisor", "Deli"].map((chip) => (
          <button
            key={chip}
            onClick={() => setActiveJobTypeFilter(chip === "All" ? null : chip)}
            style={{
              flexShrink: 0,
              padding: "0.375rem 0.875rem",
              borderRadius: "9999px",
              border: `1.5px solid ${
                (!activeJobTypeFilter && chip === "All") || activeJobTypeFilter === chip
                  ? "oklch(0.50 0.20 145)"
                  : "oklch(0.88 0.04 145)"
              }`,
              background: (!activeJobTypeFilter && chip === "All") || activeJobTypeFilter === chip
                ? "oklch(0.50 0.20 145)"
                : "white",
              color: (!activeJobTypeFilter && chip === "All") || activeJobTypeFilter === chip
                ? "white"
                : "oklch(0.35 0.08 145)",
              fontSize: "0.75rem",
              fontWeight: 700,
              cursor: "pointer",
              transition: "all 0.18s",
              boxShadow: "0 1px 4px oklch(0.10 0.015 260 / 0.07)",
              whiteSpace: "nowrap",
            }}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* ── Radius Slider Panel ── */}
      {showRadiusSlider && (
        <div style={{
          position: "absolute",
          top: 120,
          left: 12,
          right: 12,
          zIndex: 25,
          background: "white",
          borderRadius: "1rem",
          padding: "1rem 1.25rem",
          boxShadow: "0 8px 24px oklch(0.10 0.015 260 / 0.12)",
          border: "1px solid oklch(0.91 0.015 145)",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem" }}>
            <span style={{ fontSize: "0.84rem", fontWeight: 700, color: "oklch(0.25 0.05 145)" }}>
              Search Radius
            </span>
            <span style={{
              background: "linear-gradient(135deg, oklch(0.50 0.20 145), oklch(0.60 0.18 185))",
              color: "white",
              borderRadius: "9999px",
              padding: "0.2rem 0.625rem",
              fontSize: "0.8rem",
              fontWeight: 700,
            }}>
              {radiusKm} km
            </span>
          </div>
          <input
            type="range"
            min={5}
            max={100}
            step={5}
            value={radiusKm}
            onChange={(e) => setRadiusKm(Number(e.target.value))}
            className="radius-slider"
            style={{ width: "100%", marginBottom: "0.5rem" }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "oklch(0.60 0.01 145)" }}>
            <span>5 km</span>
            <span>50 km</span>
            <span>100 km</span>
          </div>
        </div>
      )}

      {/* ── Job Detail Bottom Sheet ── */}
      {selectedJob && (
        <div style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 30,
          paddingBottom: "5rem",
        }}>
          <div style={{
            background: "white",
            borderRadius: "1.5rem 1.5rem 0 0",
            borderTop: "1px solid oklch(0.91 0.015 145)",
            boxShadow: "0 -8px 32px oklch(0.10 0.015 260 / 0.12)",
            animation: "slide-up 0.3s ease-out",
          }}>
            {/* Handle */}
            <div style={{ display: "flex", justifyContent: "center", padding: "0.75rem 0 0.25rem" }}>
              <div style={{ width: 36, height: 4, borderRadius: 9999, background: "oklch(0.88 0.04 145)" }} />
            </div>

            <div style={{ padding: "0 1.25rem 1.5rem" }}>
              {/* Header row */}
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "0.875rem" }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h2 style={{ fontWeight: 800, fontSize: "1.15rem", color: "oklch(0.15 0.01 145)", margin: "0 0 0.25rem", lineHeight: 1.2 }}>
                    {selectedJob.title}
                  </h2>
                  <p style={{ fontSize: "0.82rem", color: "oklch(0.52 0.015 260)", margin: 0 }}>
                    ⛽ {selectedJob.stationName ?? "Gas Station"} · {selectedJob.locationLabel ?? "Nearby"}
                  </p>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0, marginLeft: "0.75rem" }}>
                  {/* Bookmark button */}
                  <button
                    onClick={() => user && toggleSave.mutate({ itemType: "job", itemId: selectedJob.id })}
                    title={savedJobIds.includes(selectedJob.id) ? "Remove bookmark" : "Save job"}
                    style={{
                      width: 32, height: 32, borderRadius: "50%",
                      background: savedJobIds.includes(selectedJob.id) ? "oklch(0.90 0.12 75)" : "oklch(0.95 0.02 145)",
                      border: "none", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <Bookmark size={15} fill={savedJobIds.includes(selectedJob.id) ? "oklch(0.65 0.18 75)" : "none"} color={savedJobIds.includes(selectedJob.id) ? "oklch(0.65 0.18 75)" : "oklch(0.52 0.015 260)"} />
                  </button>
                  <button
                    onClick={() => { setSelectedJob(null); setShowApplySheet(false); }}
                    style={{
                      width: 32, height: 32, borderRadius: "50%",
                      background: "oklch(0.95 0.02 145)",
                      border: "none", cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <X size={16} color="oklch(0.52 0.015 260)" />
                  </button>
                </div>
              </div>

              {/* Chips */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.875rem" }}>
                <span style={{
                  display: "flex", alignItems: "center", gap: "0.25rem",
                  padding: "0.3rem 0.75rem", borderRadius: 9999,
                  background: "oklch(0.93 0.08 145)", color: "oklch(0.35 0.15 145)",
                  fontSize: "0.78rem", fontWeight: 700,
                }}>
                  <DollarSign size={12} />{payLabel(selectedJob)}
                </span>
                <span style={{
                  display: "flex", alignItems: "center", gap: "0.25rem",
                  padding: "0.3rem 0.75rem", borderRadius: 9999,
                  background: "oklch(0.90 0.08 185)", color: "oklch(0.30 0.15 185)",
                  fontSize: "0.78rem", fontWeight: 700,
                }}>
                  <Clock size={12} />{selectedJob.jobType?.replace("_", " ") ?? "Full time"}
                </span>
              </div>

              {/* Description */}
              {selectedJob.description && (
                <p style={{ fontSize: "0.84rem", color: "oklch(0.40 0.01 145)", marginBottom: "0.75rem", lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                  {selectedJob.description}
                </p>
              )}
              {selectedJob.requirements && (
                <div style={{ marginBottom: "1rem", padding: "0.75rem", borderRadius: "0.875rem", background: "oklch(0.96 0.03 145)", border: "1px solid oklch(0.88 0.06 145)" }}>
                  <p style={{ fontSize: "0.72rem", fontWeight: 700, color: "oklch(0.45 0.10 145)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "0.375rem" }}>Requirements</p>
                  <p style={{ fontSize: "0.82rem", color: "oklch(0.30 0.05 145)", lineHeight: 1.5, margin: 0 }}>{selectedJob.requirements}</p>
                </div>
              )}

              {/* Get Directions */}
              {selectedJob.lat && selectedJob.lng && (
                <button
                  onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${selectedJob.lat},${selectedJob.lng}`, "_blank")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "0.5rem",
                    width: "100%",
                    padding: "0.75rem",
                    borderRadius: "0.875rem",
                    border: "1.5px solid oklch(0.55 0.22 260 / 0.35)",
                    background: "oklch(0.96 0.03 260)",
                    color: "oklch(0.35 0.18 260)",
                    fontWeight: 700,
                    fontSize: "0.84rem",
                    cursor: "pointer",
                    marginBottom: "0.625rem",
                    transition: "all 0.18s",
                  }}
                >
                  <Navigation size={15} />
                  Get Directions
                </button>
              )}

              {/* Apply section */}
              {showApplySheet ? (
                <div>
                  <textarea
                    placeholder="Add a short message to the employer (optional)..."
                    value={coverMessage}
                    onChange={(e) => setCoverMessage(e.target.value)}
                    rows={3}
                    style={{
                      width: "100%",
                      padding: "0.75rem",
                      borderRadius: "0.875rem",
                      border: "1.5px solid oklch(0.88 0.04 145)",
                      fontSize: "0.875rem",
                      resize: "none",
                      fontFamily: "inherit",
                      outline: "none",
                      background: "oklch(0.97 0.01 145)",
                      marginBottom: "0.75rem",
                      boxSizing: "border-box",
                    }}
                  />
                  <div style={{ display: "flex", gap: "0.625rem" }}>
                    <button
                      onClick={() => setShowApplySheet(false)}
                      style={{
                        flex: 1, padding: "0.875rem", borderRadius: "0.875rem",
                        border: "1.5px solid oklch(0.88 0.04 145)", background: "white",
                        color: "oklch(0.40 0.01 145)", fontWeight: 600, cursor: "pointer", fontSize: "0.875rem",
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => submitApp.mutate({ jobId: selectedJob.id, coverMessage })}
                      disabled={submitApp.isPending}
                      className="quick-apply-btn"
                      style={{ flex: 2, padding: "0.875rem", fontSize: "0.875rem" }}
                    >
                      {submitApp.isPending ? "Sending..." : "Send Application"}
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", gap: "0.625rem" }}>
                  {/* Quick Apply — one tap */}
                  {hasCompleteProfile && (
                    <button
                      onClick={quickApply}
                      disabled={submitApp.isPending}
                      style={{
                        flex: 1,
                        padding: "0.875rem",
                        borderRadius: "0.875rem",
                        border: "none",
                        background: "linear-gradient(135deg, oklch(0.74 0.18 75), oklch(0.62 0.20 25))",
                        color: "white",
                        fontWeight: 700,
                        fontSize: "0.875rem",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "0.375rem",
                        boxShadow: "0 4px 12px oklch(0.74 0.18 75 / 0.35)",
                      }}
                    >
                      <Zap size={16} fill="white" />
                      Quick Apply
                    </button>
                  )}
                  <button
                    onClick={() => setShowApplySheet(true)}
                    style={{
                      flex: hasCompleteProfile ? 1 : 2,
                      padding: "0.875rem",
                      borderRadius: "0.875rem",
                      border: "none",
                      background: "linear-gradient(135deg, oklch(0.50 0.20 145), oklch(0.60 0.18 185))",
                      color: "white",
                      fontWeight: 700,
                      fontSize: "0.875rem",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.375rem",
                      boxShadow: "0 4px 12px oklch(0.50 0.20 145 / 0.35)",
                    }}
                  >
                    <Send size={16} />
                    Apply
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Footer ── */}
      <BottomNav role="seeker" />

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
