import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Loader2, ChevronLeft, Send } from "lucide-react";
import { useLocation, useParams } from "wouter";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";
import { cn } from "@/lib/utils";

export default function Chat() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const params = useParams<{ partnerId: string }>();
  const partnerId = parseInt(params.partnerId ?? "0");
  const [message, setMessage] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const { data: messages = [], isLoading, refetch } = trpc.messages.getThread.useQuery(
    { partnerId },
    { refetchInterval: 5000 }
  );
  const { data: partnerInfo } = trpc.messages.getPartnerInfo.useQuery({ partnerId });
  const sendMsg = trpc.messages.send.useMutation({
    onSuccess: () => {
      setMessage("");
      refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  useEffect(() => {
  }, [user, loading]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!message.trim()) return;
    sendMsg.mutate({ receiverId: partnerId, content: message.trim() });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (loading || isLoading) {
    return (
      <div className="min-h-dvh bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const partnerName = partnerInfo?.name ?? "User";
  const partnerInitials = partnerName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="h-dvh bg-background flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 bg-background/95 backdrop-blur-xl border-b border-border px-5 pt-12 pb-4 flex items-center gap-3">
        <button onClick={() => navigate("/messages")} className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
          <ChevronLeft className="w-5 h-5 text-foreground" />
        </button>
        <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
          <span className="font-display font-bold text-primary text-xs">{partnerInitials}</span>
        </div>
        <div>
          <div className="font-display font-semibold text-foreground text-sm">{partnerName}</div>
          <div className="text-xs text-muted-foreground">{partnerInfo?.role === "seeker" ? "Job Seeker" : "Gas Station Owner"}</div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-10">
            <p className="text-sm text-muted-foreground">Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === user?.id;
            return (
              <div key={msg.id} className={cn("flex", isMe ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed",
                    isMe
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-card border border-border text-foreground rounded-bl-sm"
                  )}
                >
                  {msg.content}
                  <div className={cn("text-[10px] mt-1", isMe ? "text-primary-foreground/60" : "text-muted-foreground")}>
                    {new Date(msg.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex-shrink-0 bg-background/95 backdrop-blur-xl border-t border-border px-4 py-3"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom, 0px))" }}>
        <div className="flex items-end gap-2">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            rows={1}
            className="flex-1 bg-secondary border border-border rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/50 resize-none focus:outline-none focus:ring-1 focus:ring-primary max-h-32 overflow-y-auto"
            style={{ minHeight: "44px" }}
          />
          <button
            onClick={handleSend}
            disabled={!message.trim() || sendMsg.isPending}
            className="w-11 h-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center flex-shrink-0 disabled:opacity-50 active:scale-95 transition-transform glow-amber"
          >
            {sendMsg.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
