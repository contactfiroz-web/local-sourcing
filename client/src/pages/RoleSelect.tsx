import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { MapPin, Briefcase, ArrowRight, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";

const LOGO_URL = "https://d2xsxph8kpxj0f.cloudfront.net/310519663371688668/ADbR5ZMpmniHyrnLAdvKXN/LOCALSOURCINGLOGO_dac378a1.jpg";

export default function RoleSelect() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();

  const setRole = trpc.auth.setRole.useMutation({
    onSuccess: (_, vars) => {
      if (vars.userRole === "seeker") navigate("/seeker/profile");
      else navigate("/employer/profile");
    },
  });

  useEffect(() => {
    if (!loading && user) {
      if (user.userRole === "seeker") navigate("/seeker/map");
      else if (user.userRole === "employer") navigate("/employer/map");
    }
  }, [user, loading]);

  const handleSelect = (role: "seeker" | "employer") => {
    if (user) {
      setRole.mutate({ userRole: role });
    } else {
      // Open access — go directly without login
      if (role === "seeker") navigate("/seeker/profile");
      else navigate("/employer/profile");
    }
  };

  if (loading) {
    return (
      <div className="min-h-dvh bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background flex flex-col overflow-hidden relative">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-80 h-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full bg-primary/6 blur-3xl" />
      </div>

      <header className="relative z-10 flex items-center gap-2 px-5 pt-12 pb-4">
        <img src={LOGO_URL} alt="LOCAL SOURCING" className="h-9 w-auto object-contain" />
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-8">
        <div className="mb-2 text-center">
          {user ? (
            <p className="text-muted-foreground text-sm">Welcome, {user.name?.split(" ")[0] ?? "there"} 👋</p>
          ) : (
            <p className="text-muted-foreground text-sm">Welcome 👋</p>
          )}
        </div>
        <h1 className="font-display text-3xl font-black text-center text-foreground mb-2 tracking-tight">
          What brings you here?
        </h1>
        <p className="text-muted-foreground text-sm text-center mb-10">
          Choose your role to get started
        </p>

        <div className="w-full max-w-sm space-y-3">
          <button
            onClick={() => handleSelect("seeker")}
            disabled={setRole.isPending}
            className="w-full group relative overflow-hidden rounded-2xl bg-white border-2 border-border hover:border-primary/40 transition-all duration-300 active:scale-[0.98] p-5 text-left disabled:opacity-60 card-elevated"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-primary/4 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-display font-bold text-foreground text-base">I'm Looking for Work</div>
                <div className="text-sm text-muted-foreground mt-0.5">Find gas station jobs near you on the map</div>
              </div>
              {setRole.isPending ? (
                <Loader2 className="w-5 h-5 text-muted-foreground animate-spin flex-shrink-0" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary transition-all">
                  <ArrowRight className="w-4 h-4 text-primary group-hover:text-white transition-colors" />
                </div>
              )}
            </div>
          </button>

          <button
            onClick={() => handleSelect("employer")}
            disabled={setRole.isPending}
            className="w-full group relative overflow-hidden rounded-2xl bg-primary hover:bg-primary/90 transition-all duration-300 active:scale-[0.98] p-5 text-left glow-green disabled:opacity-60"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center flex-shrink-0">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-display font-bold text-white text-base">I'm Hiring</div>
                <div className="text-sm text-white/75 mt-0.5">Gas station owner — find staff near you</div>
              </div>
              {setRole.isPending ? (
                <Loader2 className="w-5 h-5 text-white/75 animate-spin flex-shrink-0" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <ArrowRight className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          </button>
        </div>
      </main>
    </div>
  );
}
