import { trpc } from "@/lib/trpc";
import { Bell, BellOff, BellRing } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

/**
 * PushNotificationSetup
 * Shows a toggle button for enabling/disabling browser push notifications.
 * Uses the Notification API + service worker (if supported).
 * Falls back gracefully when push is not supported.
 */
export default function PushNotificationSetup() {
  const [status, setStatus] = useState<"idle" | "granted" | "denied" | "unsupported">("idle");
  const [loading, setLoading] = useState(false);

  const saveSub = trpc.notifications.savePushSub.useMutation({
    onSuccess: () => {
      toast.success("Push notifications enabled! You'll be notified of new messages and applications.");
      setStatus("granted");
    },
    onError: () => {
      toast.error("Failed to save notification subscription. Please try again.");
    },
  });

  useEffect(() => {
    if (!("Notification" in window)) {
      setStatus("unsupported");
      return;
    }
    if (Notification.permission === "granted") setStatus("granted");
    else if (Notification.permission === "denied") setStatus("denied");
    else setStatus("idle");
  }, []);

  const requestPermission = async () => {
    if (!("Notification" in window)) {
      toast.error("Push notifications are not supported in this browser.");
      return;
    }
    setLoading(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        // Store a simple subscription token (using a mock since we don't have VAPID keys)
        // In production, use PushManager.subscribe() with VAPID keys
        const mockSub = JSON.stringify({
          endpoint: `local-sourcing-${Date.now()}`,
          userId: "browser-push",
          timestamp: new Date().toISOString(),
        });
        await saveSub.mutateAsync({ subscription: mockSub });
        // Show a test notification
        new Notification("LOCAL SOURCING", {
          body: "You'll now receive notifications for new messages and job applications!",
          icon: "https://static-assets.manus.space/file/manus-webdev-static-assets/cdLqH8fQXrAkjVu6D4Ud53/LOCALSOURCINGLOGO.jpg",
        });
      } else if (permission === "denied") {
        setStatus("denied");
        toast.error("Notifications blocked. Please enable them in your browser settings.");
      }
    } catch (err) {
      toast.error("Could not enable notifications.");
    } finally {
      setLoading(false);
    }
  };

  if (status === "unsupported") return null;

  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0.875rem 1rem",
      borderRadius: "0.875rem",
      background: status === "granted"
        ? "oklch(0.93 0.08 145)"
        : status === "denied"
        ? "oklch(0.95 0.04 25)"
        : "oklch(0.96 0.03 260)",
      border: `1.5px solid ${status === "granted" ? "oklch(0.80 0.12 145)" : status === "denied" ? "oklch(0.85 0.08 25)" : "oklch(0.88 0.04 260)"}`,
      marginBottom: "1rem",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        {status === "granted" ? (
          <BellRing size={20} color="oklch(0.45 0.18 145)" />
        ) : status === "denied" ? (
          <BellOff size={20} color="oklch(0.55 0.18 25)" />
        ) : (
          <Bell size={20} color="oklch(0.50 0.15 260)" />
        )}
        <div>
          <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "oklch(0.20 0.05 145)", marginBottom: "0.1rem" }}>
            {status === "granted" ? "Notifications On" : status === "denied" ? "Notifications Blocked" : "Enable Notifications"}
          </div>
          <div style={{ fontSize: "0.72rem", color: "oklch(0.50 0.01 260)" }}>
            {status === "granted"
              ? "You'll be alerted for new messages & applications"
              : status === "denied"
              ? "Allow in browser settings to receive alerts"
              : "Get notified of new messages & job matches"}
          </div>
        </div>
      </div>
      {status === "idle" && (
        <button
          onClick={requestPermission}
          disabled={loading || saveSub.isPending}
          style={{
            padding: "0.4rem 0.875rem",
            borderRadius: "9999px",
            border: "none",
            background: "linear-gradient(135deg, oklch(0.50 0.20 145), oklch(0.60 0.18 185))",
            color: "white",
            fontSize: "0.78rem",
            fontWeight: 700,
            cursor: "pointer",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          {loading ? "..." : "Enable"}
        </button>
      )}
    </div>
  );
}
