import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import BottomNav from "@/components/BottomNav";
import SmartInput from "@/components/SmartInput";
import { Button } from "@/components/ui/button";
import { Loader2, ChevronLeft, Sparkles, Send, X, CheckCircle2 } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

const LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663371688668/ADbR5ZMpmniHyrnLAdvKXN/LOCALSOURCINGLOGO_dac378a1.jpg";

const JOB_TYPES = [
  { value: "full_time", label: "Full Time" },
  { value: "part_time", label: "Part Time" },
  { value: "temporary", label: "Temporary" },
];

const PAY_TYPES = [
  { value: "hourly", label: "Hourly" },
  { value: "salary", label: "Salary" },
  { value: "daily", label: "Daily" },
];

const COMMON_ROLES = [
  "Cashier / Attendant",
  "Fuel Pump Attendant",
  "Store Manager",
  "Assistant Manager",
  "Night Shift Attendant",
  "Car Wash Attendant",
  "Deli / Food Service",
  "Maintenance Technician",
  "Shift Supervisor",
  "Lube Technician",
];

const DESCRIPTION_SUGGESTIONS = [
  "Responsible for operating the cash register, assisting customers, and maintaining a clean store",
  "Greet customers, pump fuel, and ensure safe fueling procedures at all times",
  "Manage daily operations, supervise staff, and ensure excellent customer service",
  "Operate car wash equipment, assist customers, and keep the wash bay clean",
  "Prepare and serve deli items, maintain food safety standards, and assist customers",
];

const REQUIREMENTS_SUGGESTIONS = [
  "Must be 18+, reliable transportation, and available weekends",
  "Prior cash handling experience preferred, strong customer service skills",
  "High school diploma or GED required, 2+ years experience in retail or gas station",
  "Ability to stand for long periods, lift up to 30 lbs, work in all weather conditions",
  "Must pass background check, drug test, and have a valid ID",
];

export default function PostJob() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { data: profile } = trpc.employer.getProfile.useQuery(undefined, { enabled: !!user });
  const createJob = trpc.employer.postJob.useMutation({
    onSuccess: () => { toast.success("Job posted!"); navigate("/employer/jobs"); },
    onError: (e) => toast.error(e.message),
  });
  const aiAssist = trpc.ai.assist.useMutation();

  const [form, setForm] = useState({
    title: "",
    description: "",
    requirements: "",
    jobType: "full_time",
    payType: "hourly",
    payMin: "" as string | number,
    payMax: "" as string | number,
  });

  const [aiField, setAiField] = useState<string | null>(null);
  const [aiMessage, setAiMessage] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [showAiPanel, setShowAiPanel] = useState(false);

  const set = (field: string) => (val: string) => setForm((f) => ({ ...f, [field]: val }));

  const handleSubmit = () => {
    if (!form.title) { toast.error("Job title is required"); return; }
    if (!profile) { toast.error("Please set up your station profile first"); navigate("/employer/profile"); return; }
    createJob.mutate({
      title: form.title,
      description: form.description || undefined,
      requirements: form.requirements || undefined,
      jobType: form.jobType as "full_time" | "part_time" | "temporary",
      payType: form.payType as "hourly" | "salary" | "daily",
      payMin: form.payMin ? Number(form.payMin) : undefined,
      payMax: form.payMax ? Number(form.payMax) : undefined,
    });
  };

  const sendAi = () => {
    if (!aiMessage.trim()) return;
    aiAssist.mutate(
      {
        context: "job_posting",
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

  return (
    <div className="min-h-dvh bg-background pb-nav">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white/90 backdrop-blur-xl border-b border-border px-5 pt-12 pb-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/employer/jobs")} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
            <div>
              <h1 className="font-display font-bold text-base text-foreground leading-tight">Post a Job</h1>
              <p className="text-[0.65rem] text-muted-foreground">Visible to seekers on the map</p>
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
        {/* Job Title with quick chips */}
        <div className="space-y-2">
          <p className="section-label">Job Title *</p>
          <div className="flex flex-wrap gap-2 mb-2">
            {COMMON_ROLES.map((role) => (
              <button
                key={role}
                onClick={() => setForm((f) => ({ ...f, title: role }))}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  form.title === role
                    ? "bg-primary text-white border-primary"
                    : "bg-white text-foreground border-border hover:border-primary/40"
                }`}
              >
                {role}
              </button>
            ))}
          </div>
          <SmartInput
            value={form.title}
            onChange={set("title")}
            placeholder="Or type a custom title..."
            suggestions={COMMON_ROLES}
          />
        </div>

        {/* Job Type */}
        <div className="space-y-2">
          <p className="section-label">Job Type</p>
          <div className="flex gap-2 flex-wrap">
            {JOB_TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => setForm((f) => ({ ...f, jobType: t.value }))}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                  form.jobType === t.value
                    ? "bg-primary text-white border-primary"
                    : "bg-white text-foreground border-border hover:border-primary/40"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Pay */}
        <div className="space-y-2">
          <p className="section-label">Pay Rate</p>
          <div className="flex gap-2 mb-2 flex-wrap">
            {PAY_TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => setForm((f) => ({ ...f, payType: t.value }))}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  form.payType === t.value
                    ? "bg-primary text-white border-primary"
                    : "bg-white text-foreground border-border hover:border-primary/40"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex gap-3 items-center">
            <input
              type="number"
              placeholder="Min $"
              value={form.payMin}
              onChange={(e) => setForm((f) => ({ ...f, payMin: e.target.value }))}
              className="flex-1 h-12 px-4 rounded-xl bg-white border border-border text-foreground placeholder:text-muted-foreground/50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
            <span className="text-muted-foreground font-medium">–</span>
            <input
              type="number"
              placeholder="Max $"
              value={form.payMax}
              onChange={(e) => setForm((f) => ({ ...f, payMax: e.target.value }))}
              className="flex-1 h-12 px-4 rounded-xl bg-white border border-border text-foreground placeholder:text-muted-foreground/50 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>
        </div>

        {/* Description */}
        <SmartInput
          label="Job Description"
          value={form.description}
          onChange={set("description")}
          placeholder="Describe the role, responsibilities, and what a typical day looks like..."
          suggestions={DESCRIPTION_SUGGESTIONS}
          multiline
          rows={4}
        />

        {/* Requirements */}
        <SmartInput
          label="Requirements"
          value={form.requirements}
          onChange={set("requirements")}
          placeholder="e.g. Must be 18+, reliable transportation, cash handling experience..."
          suggestions={REQUIREMENTS_SUGGESTIONS}
          multiline
          rows={3}
        />

        <Button
          onClick={handleSubmit}
          disabled={createJob.isPending}
          className="w-full h-13 rounded-xl bg-primary text-white font-bold text-base glow-green"
        >
          {createJob.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Post Job Now"}
        </Button>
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
                  <h3 className="font-display font-bold text-foreground text-sm">AI Job Posting Assistant</h3>
                  <p className="text-[0.65rem] text-muted-foreground">Write better job postings instantly</p>
                </div>
              </div>
              <button onClick={() => setShowAiPanel(false)} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              {["description", "requirements"].map((f) => (
                <button
                  key={f}
                  onClick={() => { setAiField(f); setAiMessage(`Write a compelling ${f} for a ${form.title || "gas station"} job`); }}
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
                placeholder="Ask AI to write or improve your job posting..."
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
                    <CheckCircle2 className="w-3.5 h-3.5" /> Apply to {aiField} field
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
