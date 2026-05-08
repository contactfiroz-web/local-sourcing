import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import BottomNav from "@/components/BottomNav";
import { Loader2, ChevronLeft, User, CheckCircle, XCircle, MessageCircle, Clock, Eye } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { useEffect } from "react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";
import { cn } from "@/lib/utils";

const statusConfig = {
  pending: { label: "Pending", icon: Clock, color: "text-yellow-400", bg: "bg-yellow-400/10" },
  viewed: { label: "Viewed", icon: Eye, color: "text-blue-400", bg: "bg-blue-400/10" },
  accepted: { label: "Accepted", icon: CheckCircle, color: "text-green-400", bg: "bg-green-400/10" },
  rejected: { label: "Rejected", icon: XCircle, color: "text-red-400", bg: "bg-red-400/10" },
};

export default function Applicants() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const params = useParams<{ jobId: string }>();
  const jobId = parseInt(params.jobId ?? "0");

  const { data: applicants = [], isLoading, refetch } = trpc.employer.getApplicants.useQuery({ jobId });
  const updateStatus = trpc.employer.updateApplicantStatus.useMutation({
    onSuccess: () => { toast.success("Status updated"); refetch(); },
    onError: (e) => toast.error(e.message),
  });
  const sendMsg = trpc.messages.send.useMutation({
    onSuccess: (_, vars) => navigate(`/messages/${vars.receiverId}`),
    onError: (e) => toast.error(e.message),
  });

  useEffect(() => {
  }, [user, loading]);

  if (loading || isLoading) {
    return (
      <div className="min-h-dvh bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background pb-nav">
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-xl border-b border-border px-5 pt-12 pb-4">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/employer/jobs")} className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
          <div>
            <h1 className="font-display font-bold text-xl text-foreground">Applicants</h1>
            <p className="text-xs text-muted-foreground">{applicants.length} total</p>
          </div>
        </div>
      </div>

      <div className="px-5 py-4 space-y-3">
        {applicants.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-card flex items-center justify-center mb-4">
              <User className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-display font-semibold text-foreground mb-2">No applicants yet</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              Job seekers will appear here when they apply. Make sure your job is active and visible on the map.
            </p>
          </div>
        ) : (
          applicants.map((app) => {
            const status = statusConfig[app.status as keyof typeof statusConfig] ?? statusConfig.pending;
            const Icon = status.icon;
                  const initials = (app.name ?? "?").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
            return (
              <div key={app.id} className="p-4 rounded-2xl bg-card border border-border">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-11 h-11 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <span className="font-display font-bold text-primary text-sm">{initials}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-semibold text-foreground leading-tight">{app.name ?? "Applicant"}</h3>
                      <div className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-full flex-shrink-0", status.bg)}>
                        <Icon className={cn("w-3.5 h-3.5", status.color)} />
                        <span className={cn("text-xs font-medium", status.color)}>{status.label}</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">{app.headline ?? "Job Seeker"}</p>
                    {app.yearsExperience !== null && app.yearsExperience !== undefined && (
                      <p className="text-xs text-muted-foreground/70 mt-0.5">{app.yearsExperience} yrs experience</p>
                    )}
                  </div>
                </div>

                {app.coverMessage && (
                  <div className="mb-3 p-3 rounded-xl bg-secondary">
                    <p className="text-sm text-muted-foreground italic line-clamp-3">"{app.coverMessage}"</p>
                  </div>
                )}

                {app.skills && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {app.skills.split(",").slice(0, 3).map((skill: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                        {skill.trim()}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex gap-2">
                  {app.status !== "accepted" && (
                    <button
                      onClick={() => updateStatus.mutate({ applicationId: app.id, status: "accepted" })}
                      disabled={updateStatus.isPending}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-green-400/10 text-green-400 text-xs font-semibold hover:bg-green-400/20 transition-colors"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Accept
                    </button>
                  )}
                  {app.status !== "rejected" && (
                    <button
                      onClick={() => updateStatus.mutate({ applicationId: app.id, status: "rejected" })}
                      disabled={updateStatus.isPending}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-red-400/10 text-red-400 text-xs font-semibold hover:bg-red-400/20 transition-colors"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Decline
                    </button>
                  )}
                  <button
                    onClick={() => sendMsg.mutate({ receiverId: app.seekerId, content: "Hi! I reviewed your application and would like to discuss further." })}
                    disabled={sendMsg.isPending}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-primary/15 text-primary text-xs font-semibold hover:bg-primary/25 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" /> Message
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      <BottomNav role="employer" />
    </div>
  );
}
