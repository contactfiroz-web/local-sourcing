import { trpc } from "@/lib/trpc";
import { Bookmark, MapPin, DollarSign, Briefcase, ArrowLeft, Loader2, Heart } from "lucide-react";
import { Link, useLocation } from "wouter";
import BottomNav from "@/components/BottomNav";

export default function SavedJobs() {
  const [, navigate] = useLocation();
  const { data: savedJobs, isLoading, refetch } = trpc.saved.getJobs.useQuery();
  const toggleSave = trpc.saved.toggle.useMutation({ onSuccess: () => refetch() });

  const handleUnsave = (jobId: number) => {
    toggleSave.mutate({ itemType: "job", itemId: jobId });
  };

  const formatPay = (min?: number | null, max?: number | null, type?: string | null) => {
    if (!min && !max) return "Pay not specified";
    const range = min && max ? `$${min}–$${max}` : min ? `$${min}+` : `Up to $${max}`;
    return `${range}/${type === "salary" ? "yr" : type === "daily" ? "day" : "hr"}`;
  };

  const formatJobType = (t?: string | null) => {
    if (!t) return "";
    return { full_time: "Full-time", part_time: "Part-time", temporary: "Temporary" }[t] ?? t;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50 pb-nav">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-emerald-100 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate("/seeker/map")} className="p-2 rounded-full hover:bg-emerald-50 transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
            <Bookmark className="w-4 h-4 text-white fill-white" />
          </div>
          <div>
            <h1 className="font-heading text-lg font-bold text-gray-900">Saved Jobs</h1>
            <p className="text-xs text-gray-500">{savedJobs?.length ?? 0} bookmarked</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 max-w-lg mx-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
            <p className="text-gray-500 text-sm">Loading saved jobs…</p>
          </div>
        ) : !savedJobs?.length ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-100 to-orange-100 flex items-center justify-center">
              <Heart className="w-10 h-10 text-amber-400" />
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold text-gray-800 mb-1">No saved jobs yet</h2>
              <p className="text-gray-500 text-sm max-w-xs">Tap the bookmark icon on any job listing to save it here for later.</p>
            </div>
            <Link href="/seeker/map">
              <button className="quick-apply-btn mt-2">Browse Jobs on Map</button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {savedJobs.map((job) => (
              <div key={job.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 card-elevated">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        job.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"
                      }`}>
                        {job.status === "active" ? "● Hiring" : "Paused"}
                      </span>
                      <span className="text-xs text-gray-400">{formatJobType(job.jobType)}</span>
                    </div>
                    <h3 className="font-heading font-bold text-gray-900 text-base leading-tight mb-1">{job.title}</h3>
                    {job.stationName && (
                      <p className="text-sm text-emerald-600 font-medium mb-1">{job.stationName}</p>
                    )}
                    <div className="flex flex-wrap gap-3 text-xs text-gray-500 mt-2">
                      {job.locationLabel && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {job.locationLabel}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <DollarSign className="w-3 h-3" /> {formatPay(job.payMin, job.payMax, job.payType)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleUnsave(job.id)}
                    className="bookmark-btn saved flex-shrink-0"
                    title="Remove bookmark"
                  >
                    <Bookmark className="w-5 h-5 fill-amber-400 text-amber-400" />
                  </button>
                </div>
                {job.description && (
                  <p className="text-xs text-gray-500 mt-3 line-clamp-2 leading-relaxed">{job.description}</p>
                )}
                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-50">
                  <Link href="/seeker/map" className="flex-1">
                    <button className="w-full py-2 text-xs font-semibold text-emerald-600 border border-emerald-200 rounded-xl hover:bg-emerald-50 transition-colors flex items-center justify-center gap-1">
                      <MapPin className="w-3 h-3" /> View on Map
                    </button>
                  </Link>
                  <Link href={`/seeker/applications`} className="flex-1">
                    <button className="w-full py-2 text-xs font-semibold text-white bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-1">
                      <Briefcase className="w-3 h-3" /> Apply Now
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav role="seeker" />
    </div>
  );
}
