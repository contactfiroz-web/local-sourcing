import { trpc } from "@/lib/trpc";
import BottomNav from "@/components/BottomNav";
import {
  Loader2, Plus, Briefcase, Users, CheckCircle, PauseCircle, XCircle,
  ToggleLeft, ToggleRight, Bookmark
} from "lucide-react";
import { useLocation, Link } from "wouter";
import { toast } from "sonner";

const statusConfig = {
  active: { label: "Hiring", icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" },
  paused: { label: "Paused", icon: PauseCircle, color: "text-amber-500", bg: "bg-amber-50 border-amber-200" },
  closed: { label: "Closed", icon: XCircle, color: "text-red-500", bg: "bg-red-50 border-red-200" },
};

export default function EmployerJobs() {
  const [, navigate] = useLocation();
  const { data: jobs = [], isLoading, refetch } = trpc.employer.getJobs.useQuery();
  const updateJob = trpc.employer.updateJob.useMutation({
    onSuccess: () => { toast.success("Job updated"); refetch(); },
    onError: (e) => toast.error(e.message),
  });
  const toggleJob = trpc.listingToggle.toggleJob.useMutation({
    onSuccess: (r) => { toast.success(r.status === "active" ? "Job is now live ✓" : "Job paused"); refetch(); },
    onError: (e) => toast.error(e.message),
  });

  if (isLoading) {
    return (
      <div className="min-h-dvh bg-gradient-to-br from-violet-50 via-white to-amber-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
      </div>
    );
  }

  const activeJobs = jobs.filter((j) => j.status === "active");

  return (
    <div className="min-h-dvh bg-gradient-to-br from-violet-50 via-white to-amber-50 pb-nav">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white/90 backdrop-blur-xl border-b border-violet-100 px-4 pt-10 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading font-bold text-xl text-gray-900">My Job Listings</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              <span className="text-emerald-600 font-semibold">{activeJobs.length} active</span>
              {" · "}{jobs.length} total
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/employer/saved">
              <button className="p-2 rounded-full bg-amber-50 border border-amber-200 hover:bg-amber-100 transition-colors" title="Saved Candidates">
                <Bookmark className="w-4 h-4 text-amber-500" />
              </button>
            </Link>
            <button
              onClick={() => navigate("/employer/jobs/new")}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white text-sm font-semibold shadow-md hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" /> Post Job
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 max-w-lg mx-auto space-y-3">
        {jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center gap-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center">
              <Briefcase className="w-10 h-10 text-violet-400" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-gray-800 text-xl mb-1">No jobs posted yet</h3>
              <p className="text-sm text-gray-500 max-w-xs">Post your first job to start finding candidates on the map.</p>
            </div>
            <button
              onClick={() => navigate("/employer/jobs/new")}
              className="mt-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold text-sm shadow-lg hover:opacity-90 transition-opacity"
            >
              Post Your First Job
            </button>
          </div>
        ) : (
          jobs.map((job) => {
            const cfg = statusConfig[job.status as keyof typeof statusConfig] ?? statusConfig.active;
            const Icon = cfg.icon;
            const isActive = job.status === "active";
            return (
              <div key={job.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 card-elevated">
                {/* Top row */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-heading font-bold text-gray-900 text-base leading-tight">{job.title}</h3>
                    <p className="text-sm text-gray-500 mt-0.5">{job.locationLabel ?? "Location not set"}</p>
                    {(job.payMin || job.payMax) && (
                      <p className="text-xs text-emerald-600 mt-1 font-semibold">
                        ${job.payMin ?? "?"} – ${job.payMax ?? "?"}
                        {job.payType === "hourly" ? "/hr" : job.payType === "salary" ? "/yr" : "/day"}
                      </p>
                    )}
                  </div>
                  {/* Status badge */}
                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold flex-shrink-0 ${cfg.bg} ${cfg.color}`}>
                    <Icon className="w-3.5 h-3.5" />
                    {cfg.label}
                  </div>
                </div>

                {/* Listing Toggle — prominent on/off switch */}
                <div className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-gray-50 border border-gray-100 mb-3">
                  <div className="flex items-center gap-2">
                    {isActive
                      ? <ToggleRight className="w-5 h-5 text-emerald-500" />
                      : <ToggleLeft className="w-5 h-5 text-gray-400" />
                    }
                    <span className="text-sm font-medium text-gray-700">
                      Listing {isActive ? "active — visible on map" : "paused — hidden from map"}
                    </span>
                  </div>
                  <button
                    onClick={() => toggleJob.mutate({ jobId: job.id })}
                    disabled={toggleJob.isPending}
                    className={`relative inline-flex items-center w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none ${
                      isActive ? "bg-gradient-to-r from-emerald-400 to-teal-500" : "bg-gray-300"
                    }`}
                  >
                    <span className={`absolute w-5 h-5 bg-white rounded-full shadow-md transition-transform duration-300 ${
                      isActive ? "translate-x-6" : "translate-x-0.5"
                    }`} />
                  </button>
                </div>

                {/* Action buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => navigate(`/employer/jobs/${job.id}/applicants`)}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-violet-50 text-violet-600 border border-violet-200 text-xs font-semibold hover:bg-violet-100 transition-colors"
                  >
                    <Users className="w-3.5 h-3.5" /> Applicants
                  </button>
                  {job.status !== "closed" && (
                    <button
                      onClick={() => updateJob.mutate({ id: job.id, status: "closed" })}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-500 border border-red-200 text-xs font-semibold hover:bg-red-100 transition-colors"
                    >
                      Close Listing
                    </button>
                  )}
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
