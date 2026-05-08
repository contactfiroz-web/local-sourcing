import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import BottomNav from "@/components/BottomNav";
import { Loader2, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { getLoginUrl } from "@/const";
import { cn } from "@/lib/utils";

export default function Messages() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const { data: conversations = [], isLoading } = trpc.messages.getConversations.useQuery();

  useEffect(() => {
  }, [user, loading]);

  if (loading || isLoading) {
    return (
      <div className="min-h-dvh bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const role = user?.userRole as "seeker" | "employer" | undefined;

  return (
    <div className="min-h-dvh bg-background pb-nav">
      <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-xl border-b border-border px-5 pt-12 pb-4">
        <h1 className="font-display font-bold text-xl text-foreground">Messages</h1>
        <p className="text-xs text-muted-foreground mt-0.5">{conversations.length} conversation{conversations.length !== 1 ? "s" : ""}</p>
      </div>

      <div className="divide-y divide-border">
        {conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-5">
            <div className="w-16 h-16 rounded-2xl bg-card flex items-center justify-center mb-4">
              <MessageCircle className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-display font-semibold text-foreground mb-2">No messages yet</h3>
            <p className="text-sm text-muted-foreground max-w-xs">
              {role === "seeker"
                ? "Apply to jobs on the map and employers will reach out to you here."
                : "Browse candidates on the map and send them a message to get started."}
            </p>
          </div>
        ) : (
          conversations.map((conv) => {
            const initials = (conv.partnerName ?? "?").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
            const isUnread = conv.unread > 0;
            return (
              <button
                key={conv.partnerId}
                onClick={() => navigate(`/messages/${conv.partnerId}`)}
                className="w-full flex items-center gap-4 px-5 py-4 hover:bg-secondary/30 transition-colors text-left active:bg-secondary/50"
              >
                <div className="relative flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="font-display font-bold text-primary text-sm">{initials}</span>
                  </div>
                  {isUnread && (
                    <div className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-primary border-2 border-background" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className={cn("font-display font-semibold text-sm truncate", isUnread ? "text-foreground" : "text-foreground/80")}>
                      {conv.partnerName ?? "Unknown"}
                    </span>
                    <span className="text-xs text-muted-foreground flex-shrink-0">
                      {new Date(conv.lastAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                    </span>
                  </div>
                  <p className={cn("text-sm truncate", isUnread ? "text-foreground font-medium" : "text-muted-foreground")}>
                    {conv.lastMessage ?? "Start a conversation"}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </div>

      {role && <BottomNav role={role} />}
    </div>
  );
}
