import { trpc } from "@/lib/trpc";
import { Map, User, MessageCircle, Briefcase, Star, Bookmark } from "lucide-react";
import { useLocation } from "wouter";

interface BottomNavProps {
  role: "seeker" | "employer";
}

export default function BottomNav({ role }: BottomNavProps) {
  const [location, navigate] = useLocation();
  const { data: unread = 0 } = trpc.messages.getUnreadCount.useQuery(undefined, {
    refetchInterval: 15000,
  });

  const PEACOCK = "oklch(0.65 0.18 195)";
  const seekerTabs = [
    { icon: Map, label: "Map", path: "/seeker/map", color: PEACOCK },
    { icon: User, label: "Profile", path: "/seeker/profile", color: PEACOCK },
    { icon: Bookmark, label: "Saved", path: "/seeker/saved", color: PEACOCK },
    { icon: MessageCircle, label: "Messages", path: "/seeker/messages", color: PEACOCK },
    { icon: Star, label: "Reviews", path: "/seeker/reviews", color: PEACOCK },
  ];

  const employerTabs = [
    { icon: Map, label: "Map", path: "/employer/map", color: PEACOCK },
    { icon: Briefcase, label: "Jobs", path: "/employer/jobs", color: PEACOCK },
    { icon: Bookmark, label: "Saved", path: "/employer/saved", color: PEACOCK },
    { icon: MessageCircle, label: "Messages", path: "/employer/messages", color: PEACOCK },
    { icon: Star, label: "Reviews", path: "/employer/reviews", color: PEACOCK },
  ];

  const tabs = role === "seeker" ? seekerTabs : employerTabs;

  return (
    <nav style={{
      position: "fixed",
      bottom: 0, left: 0, right: 0,
      zIndex: 50,
      background: "oklch(0.13 0.018 220 / 0.97)",
      backdropFilter: "blur(20px) saturate(140%)",
      borderTop: "1px solid oklch(0.28 0.022 220)",
      boxShadow: "0 -4px 20px oklch(0.05 0.01 220 / 0.40)", paddingBottom: '0px', width: '373px', height: '128px',
    }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-around", borderRadius: '87px', paddingTop: '14px', paddingRight: '13px', paddingBottom: '50px', paddingLeft: '13px', width: '314px', height: '138px' }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location === tab.path || location.startsWith(tab.path + "/");
          const isMessages = tab.label === "Messages";
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.2rem",
                padding: "0.4rem 0.875rem 0.5rem",
                borderRadius: "0.875rem",
                border: "none",
                background: isActive ? `${tab.color}18` : "transparent",
                cursor: "pointer",
                position: "relative",
                transition: "all 0.2s ease",
                minWidth: 56,
              }}
            >
              <div style={{ position: "relative" }}>
                <Icon
                  size={22}
                  style={{
                    color: isActive ? PEACOCK : "oklch(0.52 0.015 220)",
                    transition: "all 0.2s",
                    transform: isActive ? "scale(1.1)" : "scale(1)",
                  }}
                  strokeWidth={isActive ? 2.5 : 1.8}
                />
                {isMessages && unread > 0 && (
                  <span style={{
                    position: "absolute",
                    top: -4, right: -4,
                    width: 16, height: 16,
                    borderRadius: "50%",
                    background: "oklch(0.62 0.20 25)",
                    color: "white",
                    fontSize: "9px",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1.5px solid white",
                  }}>
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </div>
              <span style={{
                fontSize: "0.65rem",
                fontWeight: isActive ? 700 : 500,
                color: isActive ? PEACOCK : "oklch(0.52 0.015 220)",
                transition: "all 0.2s",
              }}>
                {tab.label}
              </span>
              {isActive && (
                <div style={{
                  position: "absolute",
                  bottom: -2,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 20,
                  height: 3,
                  borderRadius: 9999,
                  background: tab.color,
                }} />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
