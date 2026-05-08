import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import BottomNav from "@/components/BottomNav";
import SmartInput from "@/components/SmartInput";
import PushNotificationSetup from "@/components/PushNotificationSetup";
import { Button } from "@/components/ui/button";
import {
  Loader2, User, MapPin, Briefcase, GraduationCap, Star, LogOut,
  ChevronRight, Eye, EyeOff, Phone, Mail, Globe, Sparkles,
  CheckCircle2, Send, X
} from "lucide-react";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663371688668/ADbR5ZMpmniHyrnLAdvKXN/LOCALSOURCINGLOGO_6a1eb6c1.jpg";

const HEADLINE_SUGGESTIONS = [
  "Experienced Cashier & Customer Service",
  "Fuel Attendant & Station Assistant",
  "Convenience Store Associate",
  "Night Shift Cashier",
  "Pump Attendant & Car Wash Operator",
  "Gas Station Manager",
  "Shift Supervisor",
  "Lube Technician",
  "Deli / Food Service Associate",
  "Multi-role Station Worker",
];

const SKILLS_SUGGESTIONS = [
  "Cash handling & POS systems",
  "Customer service",
  "Fuel dispensing",
  "Inventory management",
  "Food preparation",
  "Car wash operation",
  "Night shift availability",
  "Loss prevention",
  "Team leadership",
  "Forklift certified",
];

const EDUCATION_SUGGESTIONS = [
  "High School Diploma / GED",
  "Some College",
  "Associate Degree",
  "Bachelor's Degree",
  "Vocational / Trade Certificate",
  "Currently Enrolled",
];

const LANGUAGE_OPTIONS = [
  "English", "Spanish", "Arabic", "Hindi", "French", "Portuguese",
  "Mandarin", "Tagalog", "Vietnamese", "Korean", "Punjabi", "Urdu",
];

export default function SeekerProfile() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const { data: profile, isLoading: profileLoading } = trpc.seeker.getProfile.useQuery(
    undefined, { enabled: !!user }
  );
  const upsert = trpc.seeker.upsertProfile.useMutation({
    onSuccess: () => toast.success("Profile saved!", { description: "Employers can now find you on the map." }),
    onError: (e) => toast.error(e.message),
  });
  const logout = trpc.auth.logout.useMutation({ onSuccess: () => navigate("/") });
  const aiAssist = trpc.ai.assist.useMutation();

  const [form, setForm] = useState({
    headline: "",
    skills: "",
    yearsExperience: 0,
    education: "",
    bio: "",
    isVisible: true,
    phone: "",
    contactEmail: "",
    languages: "",
    shiftAvailability: "",
    lat: undefined as number | undefined,
    lng: undefined as number | undefined,
    locationLabel: "",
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
        headline: profile.headline ?? "",
        skills: profile.skills ?? "",
        yearsExperience: profile.yearsExperience ?? 0,
        education: profile.education ?? "",
        bio: profile.bio ?? "",
        isVisible: profile.isVisible ?? true,
        phone: (profile as any).phone ?? "",
        contactEmail: (profile as any).contactEmail ?? "",
        languages: (profile as any).languages ?? "",
        shiftAvailability: (profile as any).shiftAvailability ?? "",
        lat: profile.lat ?? undefined,
        lng: profile.lng ?? undefined,
        locationLabel: profile.locationLabel ?? "",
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
          locationLabel: `${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`,
        }));
        toast.success("Location captured!");
        setGpsLoading(false);
      },
      () => { toast.error("Could not get location. Please allow location access."); setGpsLoading(false); }
    );
  };

  const toggleLang = (lang: string) => {
    setSelectedLangs((prev) => {
      const next = prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang];
      setForm((f) => ({ ...f, languages: next.join(", ") }));
      return next;
    });
  };

  const SHIFT_OPTIONS = ["Morning", "Afternoon", "Evening", "Night", "Weekends", "Flexible"];
  const toggleShift = (shift: string) => {
    setSelectedShifts((prev) => {
      const next = prev.includes(shift) ? prev.filter((s) => s !== shift) : [...prev, shift];
      setForm((f) => ({ ...f, shiftAvailability: next.join(", ") }));
      return next;
    });
  };

  const handleSave = () => {
    upsert.mutate({ ...form, yearsExperience: Number(form.yearsExperience) || 0, shiftAvailability: selectedShifts.join(", ") || undefined });
  };

  const openAi = (field: string) => {
    setAiField(field);
    setAiMessage(`Help me improve my ${field.replace(/_/g, " ")}`);
    setAiResponse("");
    setShowAiPanel(true);
  };

  const sendAi = () => {
    if (!aiMessage.trim()) return;
    aiAssist.mutate(
      {
        context: "seeker_profile",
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
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white/90 backdrop-blur-xl border-b border-border px-5 pt-12 pb-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={LOGO_URL} alt="LOCAL SOURCING" className="h-7 w-auto object-contain" />
            <div>
              <h1 className="font-display font-bold text-base text-foreground leading-tight">My Profile</h1>
              <p className="text-[0.65rem] text-muted-foreground">Visible to gas station employers</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowAiPanel(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-semibold hover:bg-primary hover:text-white transition-all"
            >
              <Sparkles className="w-3 h-3" /> AI
            </button>
            <button
              onClick={() => upsert.mutate({ isVisible: !form.isVisible })}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                form.isVisible ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
              }`}
            >
              {form.isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              {form.isVisible ? "Visible" : "Hidden"}
            </button>
          </div>
        </div>
      </div>


      <div className="px-5 py-6 space-y-5">
        {/* Avatar & name */}
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-white border border-border card-elevated">
          <div className="w-14 h-14 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
            <User className="w-7 h-7 text-primary" />
          </div>
          <div>
            <div className="font-display font-bold text-foreground">{user?.name ?? "Your Name"}</div>
            <div className="text-sm text-muted-foreground">{form.headline || "Add a headline below"}</div>
          </div>
        </div>

        {/* Professional Headline */}
        <SmartInput
          label="Professional Headline"
          value={form.headline}
          onChange={set("headline")}
          placeholder="e.g. Experienced Cashier & Pump Attendant"
          suggestions={HEADLINE_SUGGESTIONS}
        />

        {/* Skills */}
        <SmartInput
          label="Skills"
          value={form.skills}
          onChange={set("skills")}
          placeholder="e.g. Cash handling, Customer service, Fuel dispensing"
          suggestions={SKILLS_SUGGESTIONS}
          multiline
          rows={3}
        />

        {/* Experience & Education */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="section-label block mb-1.5">Years Experience</label>
            <input
              type="number"
              min={0}
              max={50}
              placeholder="0"
              value={form.yearsExperience || ""}
              onChange={(e) => setForm((f) => ({ ...f, yearsExperience: parseInt(e.target.value) || 0 }))}
              className="w-full h-12 px-4 rounded-xl bg-white border border-border text-foreground placeholder:text-muted-foreground/50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
            />
          </div>
          <SmartInput
            label="Education"
            value={form.education}
            onChange={set("education")}
            placeholder="e.g. High School"
            suggestions={EDUCATION_SUGGESTIONS}
          />
        </div>

        {/* Bio */}
        <SmartInput
          label="About Me"
          value={form.bio}
          onChange={set("bio")}
          placeholder="Tell employers about yourself, work ethic, availability..."
          multiline
          rows={3}
        />

        {/* Location */}
        <SmartInput
          label="Your Location"
          value={form.locationLabel}
          onChange={set("locationLabel")}
          placeholder="City, State or use GPS"
          showGPS
          onGPS={handleGPS}
          gpsLoading={gpsLoading}
        />
        {form.lat && form.lng && (
          <p className="text-xs text-primary flex items-center gap-1 -mt-3">
            <CheckCircle2 className="w-3 h-3" /> GPS location set ({form.lat.toFixed(4)}, {form.lng.toFixed(4)})
          </p>
        )}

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
            placeholder="your@email.com"
            type="email"
          />
        </div>

        {/* Shift Availability */}
        <div className="space-y-2">
          <p className="section-label flex items-center gap-1.5">⏰ Shift Availability</p>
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
          <p className="section-label flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> Languages Spoken</p>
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

        {/* Save button */}
        <Button
          onClick={handleSave}
          disabled={upsert.isPending}
          className="w-full h-13 rounded-xl bg-primary text-white font-bold text-base glow-green"
        >
          {upsert.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Profile"}
        </Button>

        {/* Quick actions */}
        <div className="space-y-2">
          <button
            onClick={() => navigate("/seeker/applications")}
            className="w-full flex items-center justify-between p-4 rounded-xl bg-white border border-border hover:border-primary/30 transition-colors card-elevated"
          >
            <span className="text-sm font-semibold text-foreground">My Applications</span>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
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
                  <h3 className="font-display font-bold text-foreground text-sm">AI Career Assistant</h3>
                  <p className="text-[0.65rem] text-muted-foreground">Powered by advanced AI</p>
                </div>
              </div>
              <button onClick={() => setShowAiPanel(false)} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Quick field buttons */}
            <div className="flex flex-wrap gap-2 mb-4">
              {["headline", "skills", "bio"].map((f) => (
                <button
                  key={f}
                  onClick={() => { setAiField(f); setAiMessage(`Help me improve my ${f}`); }}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    aiField === f ? "bg-primary text-white border-primary" : "bg-white text-foreground border-border"
                  }`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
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
                className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center flex-shrink-0 hover:bg-primary/90 transition-colors"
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
                    <CheckCircle2 className="w-3.5 h-3.5" /> Apply to {aiField} field
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <BottomNav role="seeker" />
    </div>
  );
}
