import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import BottomNav from "@/components/BottomNav";
import SmartInput from "@/components/SmartInput";
import { MapView } from "@/components/Map";
import PushNotificationSetup from "@/components/PushNotificationSetup";
import { Button } from "@/components/ui/button";
import {
  Loader2, MapPin, Globe, Sparkles,
  ChevronRight, LogOut, CheckCircle2, Send, X, Fuel, Plus, Briefcase
} from "lucide-react";
import { useLocation } from "wouter";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663371688668/ADbR5ZMpmniHyrnLAdvKXN/LOCALSOURCINGLOGO_6a1eb6c1.jpg";

const BRAND_SUGGESTIONS = [
  "Shell", "ExxonMobil", "BP", "Chevron", "Sunoco", "Marathon",
  "Valero", "Circle K", "Speedway", "Wawa", "Pilot Flying J",
  "Love's Travel Stop", "Casey's General Store", "Independent",
];

const DESCRIPTION_SUGGESTIONS = [
  "Busy 24/7 gas station and convenience store looking for reliable staff",
  "Family-owned gas station with a welcoming team environment",
  "High-volume highway station seeking experienced attendants",
  "Modern fuel station with car wash and deli — great tips",
  "Growing chain location with advancement opportunities",
];

const LANGUAGE_OPTIONS = [
  "English", "Spanish", "Arabic", "Hindi", "French", "Portuguese",
  "Mandarin", "Tagalog", "Vietnamese", "Korean", "Punjabi", "Urdu",
];

export default function EmployerProfile() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const mapsReadyRef = useRef(false);

  const { data: profile, isLoading: profileLoading } = trpc.employer.getProfile.useQuery(
    undefined, { enabled: !!user }
  );
  const upsert = trpc.employer.upsertProfile.useMutation({
    onSuccess: () => toast.success("Station profile saved!", { description: "Job seekers can now find your station on the map." }),
    onError: (e) => toast.error(e.message),
  });
  const logout = trpc.auth.logout.useMutation({ onSuccess: () => navigate("/") });
  const aiAssist = trpc.ai.assist.useMutation();

  const [form, setForm] = useState({
    stationName: "",
    brand: "",
    address: "",
    description: "",
    phone: "",
    contactEmail: "",
    languages: "",
    shiftAvailability: "",
    lat: undefined as number | undefined,
    lng: undefined as number | undefined,
  });

  const [gpsLoading, setGpsLoading] = useState(false);
  const [selectedLangs, setSelectedLangs] = useState<string[]>([]);
  const [selectedShifts, setSelectedShifts] = useState<string[]>([]);
  const [aiField, setAiField] = useState<string | null>(null);
  const [aiMessage, setAiMessage] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [showAiPanel, setShowAiPanel] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({
        stationName: profile.stationName ?? "",
        brand: profile.brand ?? "",
        address: profile.address ?? "",
        description: profile.description ?? "",
        phone: profile.phone ?? "",
        contactEmail: (profile as any).contactEmail ?? "",
        languages: (profile as any).languages ?? "",
        shiftAvailability: (profile as any).shiftAvailability ?? "",
        lat: profile.lat ?? undefined,
        lng: profile.lng ?? undefined,
      });
      if ((profile as any).languages) {
        setSelectedLangs(((profile as any).languages as string).split(",").map((l: string) => l.trim()).filter(Boolean));
      }
      if ((profile as any).shiftAvailability) {
        setSelectedShifts(((profile as any).shiftAvailability as string).split(",").map((s: string) => s.trim()).filter(Boolean));
      }
    }
  }, [profile]);

  const set = (field: string) => (val: string) => setForm((f) => ({ ...f, [field]: val }));

  const handleGPS = () => {
    if (!navigator.geolocation) { toast.error("Geolocation not supported."); return; }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          address: f.address || `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`,
        }));
        toast.success("Station location set!");
        setGpsLoading(false);
      },
      () => { toast.error("Could not get location. Please allow location access."); setGpsLoading(false); }
    );
  };

  const geocodeAddress = () => {
    if (!form.address) { toast.error("Enter an address first."); return; }
    if (!mapsReadyRef.current || typeof google === "undefined") {
      toast.error("Maps not loaded yet, please wait a moment.");
      return;
    }
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address: form.address }, (results, status) => {
      if (status === "OK" && results?.[0]) {
        const loc = results[0].geometry.location;
        setForm((f) => ({ ...f, lat: loc.lat(), lng: loc.lng() }));
        toast.success("Address located on map!");
      } else {
        toast.error("Could not find that address. Try being more specific.");
      }
    });
  };

  const toggleLang = (lang: string) => {
    setSelectedLangs((prev) => {
      const next = prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang];
      setForm((f) => ({ ...f, languages: next.join(", ") }));
      return next;
    });
  };

  const toggleShift = (shift: string) => {
    setSelectedShifts((prev) => {
      const next = prev.includes(shift) ? prev.filter((s) => s !== shift) : [...prev, shift];
      setForm((f) => ({ ...f, shiftAvailability: next.join(", ") }));
      return next;
    });
  };

  const handleSave = () => {
    if (!form.stationName.trim()) { toast.error("Station name is required."); return; }
    upsert.mutate({ ...form, shiftAvailability: selectedShifts.join(", ") || undefined });
  };

  const sendAi = () => {
    if (!aiMessage.trim()) return;
    aiAssist.mutate(
      {
        context: "employer_profile",
        field: aiField ?? undefined,
        currentValue: aiField ? String((form as any)[aiField] ?? "") : undefined,
        userMessage: aiMessage,
      },
      {
        onSuccess: (data) => setAiResponse(typeof data.text === "string" ? data.text : ""),
        onError: (e) => toast.error(e.message),
      }
    );
  };

  const applyAi = () => {
    if (aiField && aiResponse) {
      setForm((f) => ({ ...f, [aiField]: aiResponse }));
      toast.success("Applied to field!");
      setShowAiPanel(false);
    }
  };

  if (loading || profileLoading) {
    return (
      <div className="min-h-dvh bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background pb-nav">
      {/* Hidden MapView to load Google Maps for geocoding */}
      <div className="hidden">
        <MapView onMapReady={() => { mapsReadyRef.current = true; }} />
      </div>

      {/* Header */}
      <div className="sticky top-0 z-20 bg-white/90 backdrop-blur-xl border-b border-border px-5 pt-12 pb-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={LOGO_URL} alt="LOCAL SOURCING" className="h-7 w-auto object-contain" />
            <div>
              <h1 className="font-display font-bold text-base text-foreground leading-tight">Station Profile</h1>
              <p className="text-[0.65rem] text-muted-foreground">Visible to job seekers on the map</p>
            </div>
          </div>
          <button
            onClick={() => setShowAiPanel(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold hover:bg-primary hover:text-white transition-all"
          >
            <Sparkles className="w-3 h-3" /> AI Assist
          </button>
        </div>
      </div>

      <div className="px-5 py-6 space-y-5">
        {/* Station icon */}
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-border card-elevated">
          <div className="w-14 h-14 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
            <Fuel className="w-7 h-7 text-primary" />
          </div>
          <div>
            <div className="font-display font-bold text-foreground">{form.stationName || "Your Station Name"}</div>
            <div className="text-sm text-muted-foreground">{form.brand || "Add brand below"}</div>
          </div>
        </div>

        {/* Station Name */}
        <SmartInput
          label="Station Name *"
          value={form.stationName}
          onChange={set("stationName")}
          placeholder="e.g. Main St Shell Station"
        />

        {/* Brand */}
        <SmartInput
          label="Brand / Chain"
          value={form.brand}
          onChange={set("brand")}
          placeholder="e.g. Shell, BP, Independent"
          suggestions={BRAND_SUGGESTIONS}
        />

        {/* Address */}
        <div>
          <SmartInput
            label="Station Address"
            value={form.address}
            onChange={set("address")}
            placeholder="123 Main St, City, State"
            showGPS
            onGPS={handleGPS}
            gpsLoading={gpsLoading}
          />
          {form.address && !form.lat && (
            <button
              onClick={geocodeAddress}
              className="mt-1.5 text-xs font-semibold text-primary flex items-center gap-1 hover:text-primary/80"
            >
              <MapPin className="w-3 h-3" /> Find on map
            </button>
          )}
          {form.lat && form.lng && (
            <p className="mt-1.5 text-xs text-primary flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Location set ({form.lat.toFixed(4)}, {form.lng.toFixed(4)})
            </p>
          )}
        </div>

        {/* Description */}
        <SmartInput
          label="About Your Station"
          value={form.description}
          onChange={set("description")}
          placeholder="Describe your station, team culture, and what makes it a great place to work"
          suggestions={DESCRIPTION_SUGGESTIONS}
          multiline
          rows={3}
        />

        {/* Contact Info */}
        <div className="space-y-3">
          <p className="section-label">Contact Information</p>
          <SmartInput
            label="Phone Number"
            value={form.phone}
            onChange={set("phone")}
            placeholder="+1 (555) 000-0000"
            type="tel"
          />
          <SmartInput
            label="Contact Email"
            value={form.contactEmail}
            onChange={set("contactEmail")}
            placeholder="hiring@yourstation.com"
            type="email"
          />
        </div>

        {/* Shift Availability */}
        <div className="space-y-2">
          <p className="section-label flex items-center gap-1.5">⏰ Shifts Needed</p>
          <div className="flex flex-wrap gap-2">
            {["Morning", "Afternoon", "Evening", "Night", "Weekends", "Flexible"].map((shift) => (
              <button
                key={shift}
                type="button"
                onClick={() => toggleShift(shift)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  selectedShifts.includes(shift)
                    ? "bg-primary text-white border-primary"
                    : "bg-white text-foreground border-border hover:border-primary/40"
                }`}
              >
                {shift}
              </button>
            ))}
          </div>
        </div>

        {/* Languages */}
        <div className="space-y-2">
          <p className="section-label flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> Languages Spoken at Station</p>
          <div className="flex flex-wrap gap-2">
            {LANGUAGE_OPTIONS.map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => toggleLang(lang)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  selectedLangs.includes(lang)
                    ? "bg-primary text-white border-primary"
                    : "bg-white text-foreground border-border hover:border-primary/40"
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Push notifications */}
        <PushNotificationSetup />

        {/* Save */}
        <Button
          onClick={handleSave}
          disabled={upsert.isPending}
          className="w-full h-13 rounded-xl bg-primary text-white font-bold text-base glow-green"
        >
          {upsert.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Station Profile"}
        </Button>

        {/* Quick actions */}
        <div className="space-y-2">
          <button
            onClick={() => navigate("/employer/jobs")}
            className="w-full flex items-center justify-between p-4 rounded-xl bg-white border border-border hover:border-primary/30 transition-colors card-elevated"
          >
            <span className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-primary" /> My Job Listings
            </span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
          <button
            onClick={() => navigate("/employer/post-job")}
            className="w-full flex items-center justify-between p-4 rounded-xl bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-colors"
          >
            <span className="text-sm font-semibold text-primary flex items-center gap-2">
              <Plus className="w-4 h-4" /> Post a New Job
            </span>
            <ChevronRight className="w-4 h-4 text-primary/60" />
          </button>
          {user && (
            <button
              onClick={() => logout.mutate()}
              className="w-full flex items-center justify-between p-4 rounded-xl bg-white border border-border hover:border-destructive/30 transition-colors"
            >
              <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <LogOut className="w-4 h-4" /> Sign Out
              </span>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>
      </div>

      {/* AI Assist Panel */}
      {showAiPanel && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowAiPanel(false)} />
          <div className="relative w-full max-w-lg bg-white rounded-t-3xl p-6 animate-slide-up shadow-2xl">
            <div className="sheet-handle" />
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-foreground text-sm">AI Hiring Assistant</h3>
                  <p className="text-[0.65rem] text-muted-foreground">Powered by advanced AI</p>
                </div>
              </div>
              <button onClick={() => setShowAiPanel(false)} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {["stationName", "description"].map((f) => (
                <button
                  key={f}
                  onClick={() => { setAiField(f); setAiMessage(`Help me improve my ${f === "stationName" ? "station name" : f}`); }}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    aiField === f ? "bg-primary text-white border-primary" : "bg-white text-foreground border-border"
                  }`}
                >
                  {f === "stationName" ? "Station Name" : "Description"}
                </button>
              ))}
            </div>

            <div className="flex gap-2 mb-4">
              <input
                value={aiMessage}
                onChange={(e) => setAiMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendAi()}
                placeholder="Ask AI for help with your profile..."
                className="flex-1 h-11 px-4 rounded-xl bg-muted border border-border text-foreground placeholder:text-muted-foreground/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
              <button
                onClick={sendAi}
                disabled={aiAssist.isPending}
                className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center flex-shrink-0"
              >
                {aiAssist.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>

            {aiResponse && (
              <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 mb-4">
                <p className="text-sm text-foreground leading-relaxed">{aiResponse}</p>
                {aiField && (
                  <button
                    onClick={applyAi}
                    className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Apply to {aiField === "stationName" ? "station name" : aiField} field
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <BottomNav role="employer" />
    </div>
  );
}
