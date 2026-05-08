import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import BottomNav from "@/components/BottomNav";
import { Loader2, ChevronLeft, Briefcase, Clock, CheckCircle, XCircle, Eye } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { getLoginUrl } from "@/const";
import { cn } from "@/lib/utils";

const statusConfig = {
  pending: { label: "Pending", icon: Clock, color: "text-yellow-400", bg: "bg-yellow-400/10" },
  viewed: { label: "Viewed", icon: Eye, color: "text-blue-400", bg: "bg-blue-400/10" },
  accepted: { label: "Accepted", icon: CheckCircle, color: "text-green-400", bg: "bg-green-400/10" },
  rejected: { label: "Rejected", icon: XCircle, color: "text-red-400", bg: "bg-red-400/10" },
};

export default function SeekerApplications() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const { data: applications = [], isLoading } = trpc.seeker.getApplications.useQuery();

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
          <button onClick={() => navigate("/seeker/profile")} className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>
          <div>
            <h1 className="font-display font-bold text-xl text-foreground">My Applications</h1>
            <p className="text-xs text-muted-foreground">{applications.length} total</p>
          </div>
        </div>
      </div>

      <div className="px-5 py-4 space-y-3">
        {applications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-card flex items-center justify-center mb-4">
              <Briefcase className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-display font-semibold text-foreground mb-2">No applications yet</h3>
            <p className="text-sm text-muted-foreground max-w-xs">Browse the map to find gas station jobs near you and apply in seconds.</p>
            <button
              onClick={() => navigate("/seeker/map")}
              className="mt-6 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm"
            >
              Browse Jobs on Map
            </button>
          </div>
        ) : (
          applications.map((app) => {
            const status = statusConfig[app.status as keyof typeof statusConfig] ?? statusConfig.pending;
            const Icon = status.icon;
            return (
              <div key={app.id} className="p-4 rounded-2xl bg-card border border-border">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display font-semibold text-foreground leading-tight">{app.title}</h3>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      ⛽ {app.stationName ?? "Gas Station"} · {app.locationLabel ?? "Nearby"}
                    </p>
                    {(app.payMin || app.payMax) && (
                      <p className="text-xs text-primary mt-1 font-medium">
                        ${app.payMin ?? "?"} – ${app.payMax ?? "?"}
                        {app.payType === "hourly" ? "/hr" : app.payType === "salary" ? "/yr" : "/day"}
                      </p>
                    )}
                  </div>
                  <div className={cn("flex items-center gap-1.5 px-2.5 py-1 rounded-full flex-shrink-0", status.bg)}>
                    <Icon className={cn("w-3.5 h-3.5", status.color)} />
                    <span className={cn("text-xs font-medium", status.color)}>{status.label}</span>
                  </div>
                </div>
                {app.coverMessage && (
                  <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-border line-clamp-2">
                    "{app.coverMessage}"
                  </p>
                )}
                <p className="text-xs text-muted-foreground/50 mt-2">
                  Applied {new Date(app.createdAt).toLocaleDateString()}
                </p>
              </div>
            );
          })
        )}
      </div>

      <BottomNav role="seeker" />
    </div>
  );
}
