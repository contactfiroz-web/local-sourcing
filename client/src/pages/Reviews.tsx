import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Star, MessageSquare, Building2, User, ChevronLeft, Plus, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useLocation } from "wouter";

const ASPECTS = [
  { key: "ratingOverall", label: "Overall Experience", color: "oklch(0.50 0.20 145)" },
  { key: "ratingManagement", label: "Management", color: "oklch(0.60 0.18 185)" },
  { key: "ratingWorkLifeBalance", label: "Work-Life Balance", color: "oklch(0.74 0.18 75)" },
  { key: "ratingPayBenefits", label: "Pay & Benefits", color: "oklch(0.62 0.20 25)" },
  { key: "ratingTeamCulture", label: "Team Culture", color: "oklch(0.62 0.20 290)" },
  { key: "ratingGrowth", label: "Growth Opportunities", color: "oklch(0.60 0.18 185)" },
] as const;

type AspectKey = (typeof ASPECTS)[number]["key"];

function StarRating({
  value,
  onChange,
  color = "oklch(0.74 0.18 75)",
  readonly = false,
  size = 24,
}: {
  value: number;
  onChange?: (v: number) => void;
  color?: string;
  readonly?: boolean;
  size?: number;
}) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: "flex", gap: "0.2rem" }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={readonly ? "" : "star-interactive"}
          style={{
            fontSize: size,
            color: star <= (hover || value) ? color : "oklch(0.85 0.02 145)",
            cursor: readonly ? "default" : "pointer",
            lineHeight: 1,
          }}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          onClick={() => !readonly && onChange?.(star)}
        >
          ★
        </span>
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: any }) {
  const avg = (
    (review.ratingOverall + review.ratingManagement + review.ratingWorkLifeBalance +
      review.ratingPayBenefits + review.ratingTeamCulture + review.ratingGrowth) / 6
  ).toFixed(1);

  return (
    <div
      style={{
        background: "white",
        borderRadius: "1rem",
        padding: "1.25rem",
        border: "1px solid oklch(0.91 0.015 145)",
        boxShadow: "0 2px 8px oklch(0.10 0.015 260 / 0.05)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
        <div>
          {review.workplaceName && (
            <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "oklch(0.15 0.01 145)", marginBottom: "0.2rem" }}>
              {review.workplaceName}
            </div>
          )}
          {review.title && (
            <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "oklch(0.35 0.10 145)" }}>
              "{review.title}"
            </div>
          )}
        </div>
        <div style={{
          background: "linear-gradient(135deg, oklch(0.50 0.20 145), oklch(0.60 0.18 185))",
          color: "white",
          borderRadius: "0.625rem",
          padding: "0.25rem 0.625rem",
          fontSize: "0.875rem",
          fontWeight: 700,
          display: "flex",
          alignItems: "center",
          gap: "0.2rem",
        }}>
          <span style={{ fontSize: "0.8rem" }}>★</span> {avg}
        </div>
      </div>

      {/* Aspect bars */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "0.875rem" }}>
        {ASPECTS.map((a) => (
          <div key={a.key} style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
            <span style={{ fontSize: "0.72rem", color: "oklch(0.52 0.015 260)", width: 120, flexShrink: 0 }}>
              {a.label}
            </span>
            <div style={{ flex: 1, height: 5, borderRadius: 9999, background: "oklch(0.91 0.015 145)", overflow: "hidden" }}>
              <div style={{
                height: "100%",
                width: `${(review[a.key] / 5) * 100}%`,
                borderRadius: 9999,
                background: a.color,
                transition: "width 0.6s ease",
              }} />
            </div>
            <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "oklch(0.35 0.10 145)", width: 16, textAlign: "right" }}>
              {review[a.key]}
            </span>
          </div>
        ))}
      </div>

      {review.body && (
        <p style={{ fontSize: "0.84rem", color: "oklch(0.40 0.01 145)", lineHeight: 1.6, marginBottom: "0.625rem" }}>
          {review.body}
        </p>
      )}

      <div style={{ fontSize: "0.72rem", color: "oklch(0.60 0.01 145)" }}>
        {review.isAnonymous ? "Anonymous reviewer" : "Verified reviewer"} •{" "}
        {new Date(review.createdAt).toLocaleDateString()}
      </div>
    </div>
  );
}

export default function Reviews() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const userRole = (user as any)?.userRole as "seeker" | "employer" | null;
  const [showForm, setShowForm] = useState(false);
  const [ratings, setRatings] = useState<Record<AspectKey, number>>({
    ratingOverall: 0,
    ratingManagement: 0,
    ratingWorkLifeBalance: 0,
    ratingPayBenefits: 0,
    ratingTeamCulture: 0,
    ratingGrowth: 0,
  });
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [workplaceName, setWorkplaceName] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);

  const { data: myReviews, refetch } = trpc.reviews.getMyReviews.useQuery(undefined, {
    enabled: !!user,
  });

  const submitReview = trpc.reviews.submit.useMutation({
    onSuccess: () => {
      toast.success("Review submitted!");
      setShowForm(false);
      setRatings({ ratingOverall: 0, ratingManagement: 0, ratingWorkLifeBalance: 0, ratingPayBenefits: 0, ratingTeamCulture: 0, ratingGrowth: 0 });
      setTitle("");
      setBody("");
      setWorkplaceName("");
      refetch();
    },
    onError: (e) => toast.error(e.message),
  });

  const handleSubmit = () => {
    const missingRatings = ASPECTS.filter((a) => ratings[a.key] === 0);
    if (missingRatings.length > 0) {
      toast.error("Please rate all 6 aspects");
      return;
    }
    if (!user) { toast.error("Please sign in to submit a review"); return; }
    submitReview.mutate({
      targetId: user.id,
      targetType: userRole === "seeker" ? "employer" : "seeker",
      ...ratings,
      title: title || undefined,
      body: body || undefined,
      workplaceName: workplaceName || undefined,
      isAnonymous,
    });
  };

  const avgRating = myReviews && myReviews.length > 0
    ? (myReviews.reduce((sum, r) => sum + r.ratingOverall, 0) / myReviews.length).toFixed(1)
    : null;

  return (
    <div style={{ minHeight: "100dvh", background: "oklch(0.985 0.005 145)", paddingBottom: 80 }}>
      {/* Header */}
      <div style={{
        background: "white",
        borderBottom: "1px solid oklch(0.91 0.015 145)",
        padding: "1rem",
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}>
        <button onClick={() => navigate(-1 as any)} style={{ background: "none", border: "none", cursor: "pointer", padding: "0.25rem", display: "flex", alignItems: "center" }}>
          <ChevronLeft size={22} color="oklch(0.15 0.01 145)" />
        </button>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontWeight: 700, fontSize: "1.1rem", margin: 0, color: "oklch(0.15 0.01 145)" }}>
            {userRole === "seeker" ? "Workplace Reviews" : "Worker Reviews"}
          </h1>
          <p style={{ fontSize: "0.75rem", color: "oklch(0.52 0.015 260)", margin: 0 }}>
            {userRole === "seeker"
              ? "Share your experience at gas stations"
              : "Review workers you've worked with"}
          </p>
        </div>
        {avgRating && (
          <div style={{
            background: "linear-gradient(135deg, oklch(0.50 0.20 145), oklch(0.60 0.18 185))",
            color: "white",
            borderRadius: "0.75rem",
            padding: "0.375rem 0.75rem",
            fontSize: "0.875rem",
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            gap: "0.25rem",
          }}>
            <Star size={14} fill="white" /> {avgRating}
          </div>
        )}
      </div>

      <div style={{ padding: "1rem", maxWidth: 600, margin: "0 auto" }}>
        {/* Write a Review Button */}
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            style={{
              width: "100%",
              padding: "0.875rem",
              borderRadius: "1rem",
              border: "2px dashed oklch(0.50 0.20 145)",
              background: "oklch(0.97 0.03 145)",
              color: "oklch(0.40 0.18 145)",
              fontWeight: 600,
              fontSize: "0.9rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              marginBottom: "1.25rem",
              transition: "all 0.2s",
            }}
          >
            <Plus size={18} />
            {userRole === "seeker" ? "Write a Workplace Review" : "Review a Worker"}
          </button>
        )}

        {/* Review Form */}
        {showForm && (
          <div style={{
            background: "white",
            borderRadius: "1.25rem",
            padding: "1.25rem",
            border: "1px solid oklch(0.91 0.015 145)",
            marginBottom: "1.25rem",
            boxShadow: "0 4px 16px oklch(0.10 0.015 260 / 0.08)",
          }}>
            <h3 style={{ fontWeight: 700, fontSize: "1rem", margin: "0 0 1rem", color: "oklch(0.15 0.01 145)" }}>
              {userRole === "seeker" ? "Rate Your Workplace" : "Rate This Worker"}
            </h3>

            {userRole === "seeker" && (
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "oklch(0.52 0.015 260)", display: "block", marginBottom: "0.375rem" }}>
                  Workplace / Gas Station Name
                </label>
                <input
                  value={workplaceName}
                  onChange={(e) => setWorkplaceName(e.target.value)}
                  placeholder="e.g. Shell on Main St, Charlotte"
                  style={{
                    width: "100%",
                    padding: "0.625rem 0.875rem",
                    borderRadius: "0.75rem",
                    border: "1.5px solid oklch(0.88 0.04 145)",
                    fontSize: "0.875rem",
                    outline: "none",
                    boxSizing: "border-box",
                    background: "oklch(0.97 0.01 145)",
                  }}
                />
              </div>
            )}

            {/* Star ratings for each aspect */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem", marginBottom: "1rem" }}>
              {ASPECTS.map((a) => (
                <div key={a.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: "0.84rem", fontWeight: 500, color: "oklch(0.30 0.05 145)" }}>
                    {a.label}
                  </span>
                  <StarRating
                    value={ratings[a.key]}
                    onChange={(v) => setRatings((prev) => ({ ...prev, [a.key]: v }))}
                    color={a.color}
                    size={22}
                  />
                </div>
              ))}
            </div>

            <div style={{ marginBottom: "0.875rem" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "oklch(0.52 0.015 260)", display: "block", marginBottom: "0.375rem" }}>
                Review Title (optional)
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Great team, fair pay"
                style={{
                  width: "100%",
                  padding: "0.625rem 0.875rem",
                  borderRadius: "0.75rem",
                  border: "1.5px solid oklch(0.88 0.04 145)",
                  fontSize: "0.875rem",
                  outline: "none",
                  boxSizing: "border-box",
                  background: "oklch(0.97 0.01 145)",
                }}
              />
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "oklch(0.52 0.015 260)", display: "block", marginBottom: "0.375rem" }}>
                Your Experience (optional)
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Describe your experience in detail..."
                rows={3}
                style={{
                  width: "100%",
                  padding: "0.625rem 0.875rem",
                  borderRadius: "0.75rem",
                  border: "1.5px solid oklch(0.88 0.04 145)",
                  fontSize: "0.875rem",
                  outline: "none",
                  resize: "vertical",
                  fontFamily: "inherit",
                  boxSizing: "border-box",
                  background: "oklch(0.97 0.01 145)",
                }}
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
              <button
                onClick={() => setIsAnonymous((v) => !v)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                  fontSize: "0.84rem",
                  color: "oklch(0.40 0.10 145)",
                  fontWeight: 500,
                }}
              >
                {isAnonymous ? <EyeOff size={16} /> : <Eye size={16} />}
                {isAnonymous ? "Posting anonymously" : "Post with your name"}
              </button>
            </div>

            <div style={{ display: "flex", gap: "0.625rem" }}>
              <button
                onClick={() => setShowForm(false)}
                style={{
                  flex: 1,
                  padding: "0.75rem",
                  borderRadius: "0.875rem",
                  border: "1.5px solid oklch(0.88 0.04 145)",
                  background: "white",
                  color: "oklch(0.40 0.01 145)",
                  fontWeight: 600,
                  cursor: "pointer",
                  fontSize: "0.875rem",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitReview.isPending}
                className="quick-apply-btn"
                style={{ flex: 2, padding: "0.75rem", fontSize: "0.875rem" }}
              >
                {submitReview.isPending ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </div>
        )}

        {/* Reviews List */}
        {!myReviews ? (
          <div style={{ textAlign: "center", padding: "2rem", color: "oklch(0.52 0.015 260)" }}>
            Loading reviews...
          </div>
        ) : myReviews.length === 0 ? (
          <div style={{
            textAlign: "center",
            padding: "3rem 1rem",
            background: "white",
            borderRadius: "1.25rem",
            border: "1px solid oklch(0.91 0.015 145)",
          }}>
            <MessageSquare size={40} color="oklch(0.80 0.04 145)" style={{ margin: "0 auto 1rem" }} />
            <p style={{ fontWeight: 600, color: "oklch(0.40 0.05 145)", marginBottom: "0.5rem" }}>No reviews yet</p>
            <p style={{ fontSize: "0.84rem", color: "oklch(0.60 0.01 145)" }}>
              {userRole === "seeker"
                ? "Share your experience at gas stations to help others find great workplaces."
                : "Reviews from workers will appear here."}
            </p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
            <p style={{ fontSize: "0.8rem", color: "oklch(0.52 0.015 260)", fontWeight: 600 }}>
              {myReviews.length} review{myReviews.length !== 1 ? "s" : ""}
            </p>
            {myReviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
