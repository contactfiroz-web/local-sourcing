import { trpc } from "@/lib/trpc";
import { Bookmark, MapPin, Star, User, ArrowLeft, Loader2, Heart, MessageCircle } from "lucide-react";
import { Link, useLocation } from "wouter";
import BottomNav from "@/components/BottomNav";

export default function SavedCandidates() {
  const [, navigate] = useLocation();
  const { data: savedSeekers, isLoading, refetch } = trpc.saved.getSeekers.useQuery();
  const toggleSave = trpc.saved.toggle.useMutation({ onSuccess: () => refetch() });

  const handleUnsave = (seekerUserId: number) => {
    toggleSave.mutate({ itemType: "seeker", itemId: seekerUserId });
  };

  const skillList = (skills?: string | null) =>
    skills ? skills.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 4) : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-amber-50 pb-nav">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-violet-100 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate("/employer/map")} className="p-2 rounded-full hover:bg-violet-50 transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <Bookmark className="w-4 h-4 text-white fill-white" />
          </div>
          <div>
            <h1 className="font-heading text-lg font-bold text-gray-900">Saved Candidates</h1>
            <p className="text-xs text-gray-500">{savedSeekers?.length ?? 0} bookmarked</p>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 max-w-lg mx-auto">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
            <p className="text-gray-500 text-sm">Loading saved candidates…</p>
          </div>
        ) : !savedSeekers?.length ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center">
              <Heart className="w-10 h-10 text-violet-400" />
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold text-gray-800 mb-1">No saved candidates yet</h2>
              <p className="text-gray-500 text-sm max-w-xs">Tap the bookmark icon on any candidate profile on the map to save them here.</p>
            </div>
            <Link href="/employer/map">
              <button className="mt-2 px-6 py-2.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white font-semibold rounded-full text-sm shadow-lg hover:opacity-90 transition-opacity">
                Browse Candidates on Map
              </button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {savedSeekers.map((seeker) => (
              <div key={seeker.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 card-elevated">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-400 to-purple-500 flex items-center justify-center flex-shrink-0">
                      {seeker.avatarUrl ? (
                        <img src={seeker.avatarUrl} alt="" className="w-12 h-12 rounded-full object-cover" />
                      ) : (
                        <User className="w-6 h-6 text-white" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-heading font-bold text-gray-900 text-base leading-tight">
                        {seeker.headline ?? "Job Seeker"}
                      </h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        {seeker.yearsExperience != null && seeker.yearsExperience > 0 && (
                          <span className="flex items-center gap-1">
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                            {seeker.yearsExperience}yr exp
                          </span>
                        )}
                        {seeker.locationLabel && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" /> {seeker.locationLabel}
                          </span>
                        )}
                      </div>
                      {/* Skills chips */}
                      {skillList(seeker.skills).length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {skillList(seeker.skills).map((skill, i) => (
                            <span key={i} className={["chip-green", "chip-teal", "chip-violet", "chip-amber"][i % 4]}>
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleUnsave(seeker.userId)}
                    className="bookmark-btn saved flex-shrink-0"
                    title="Remove bookmark"
                  >
                    <Bookmark className="w-5 h-5 fill-amber-400 text-amber-400" />
                  </button>
                </div>

                {seeker.bio && (
                  <p className="text-xs text-gray-500 mt-3 line-clamp-2 leading-relaxed">{seeker.bio}</p>
                )}

                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-50">
                  <Link href="/employer/map" className="flex-1">
                    <button className="w-full py-2 text-xs font-semibold text-violet-600 border border-violet-200 rounded-xl hover:bg-violet-50 transition-colors flex items-center justify-center gap-1">
                      <MapPin className="w-3 h-3" /> View on Map
                    </button>
                  </Link>
                  <Link href={`/employer/messages`} className="flex-1">
                    <button className="w-full py-2 text-xs font-semibold text-white bg-gradient-to-r from-violet-500 to-purple-600 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-1">
                      <MessageCircle className="w-3 h-3" /> Message
                    </button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BottomNav role="employer" />
    </div>
  );
}
