import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import StarRating from "./StarRating";
import { MessageSquare, Star, Loader2, Trash2, Edit2, LogIn, User } from "lucide-react";

interface ReviewSectionProps {
  animeId: number;
  animeTitle?: string;
}

export default function ReviewSection({ animeId, animeTitle }: ReviewSectionProps) {
  const { user, isAuthenticated } = useAuth();
  const [isWriting, setIsWriting] = useState(false);
  const [score, setScore] = useState(7);
  const [reviewText, setReviewText] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  const utils = trpc.useUtils();

  const reviewsQuery = trpc.reviews.getForAnime.useQuery({ animeId });
  const avgScoreQuery = trpc.reviews.getAverageScore.useQuery({ animeId });
  const myReviewQuery = trpc.reviews.getMyReview.useQuery(
    { animeId },
    { enabled: isAuthenticated }
  );

  const upsertMutation = trpc.reviews.upsert.useMutation({
    onSuccess: () => {
      toast.success("Review submitted!");
      utils.reviews.getForAnime.invalidate({ animeId });
      utils.reviews.getAverageScore.invalidate({ animeId });
      utils.reviews.getMyReview.invalidate({ animeId });
      setIsWriting(false);
      setIsEditing(false);
    },
    onError: (err: { message?: string }) => {
      toast.error(err.message || "Failed to submit review");
    },
  });

  const deleteMutation = trpc.reviews.delete.useMutation({
    onSuccess: () => {
      toast.success("Review deleted");
      utils.reviews.getForAnime.invalidate({ animeId });
      utils.reviews.getAverageScore.invalidate({ animeId });
      utils.reviews.getMyReview.invalidate({ animeId });
    },
    onError: () => toast.error("Failed to delete review"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    upsertMutation.mutate({
      animeId,
      animeTitle,
      score,
      reviewText: reviewText.trim() || undefined,
    });
  };

  const handleEdit = () => {
    if (myReviewQuery.data) {
      setScore(myReviewQuery.data.score);
      setReviewText(myReviewQuery.data.reviewText ?? "");
      setIsEditing(true);
      setIsWriting(true);
    }
  };

  const reviews = reviewsQuery.data ?? [];
  const avgScore = avgScoreQuery.data?.score;
  const myReview = myReviewQuery.data;

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-xl font-bold text-[oklch(95%_0.01_280)] flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[oklch(87%_0.19_92)]" />
          Community Reviews
          <span className="text-sm font-normal text-[oklch(60%_0.06_280)]">
            ({reviews.length})
          </span>
        </h2>

        {/* Average score */}
        {avgScore !== null && avgScore !== undefined && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[oklch(87%_0.19_92/0.1)] border border-[oklch(87%_0.19_92/0.3)]">
            <Star className="w-4 h-4 text-[oklch(87%_0.19_92)] fill-[oklch(87%_0.19_92)]" />
            <span className="font-bold text-[oklch(87%_0.19_92)]">{avgScore.toFixed(1)}</span>
            <span className="text-xs text-[oklch(60%_0.06_280)]">Community Score</span>
          </div>
        )}
      </div>

      {/* Write review */}
      {!isAuthenticated ? (
        <div className="p-5 rounded-xl bg-[oklch(14%_0.08_280)] border border-[oklch(22%_0.10_280)] flex items-center justify-between mb-6">
          <p className="text-sm text-[oklch(60%_0.06_280)]">Sign in to write a review</p>
          <a
            href={getLoginUrl()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[oklch(35%_0.22_280)] text-white text-sm font-medium hover:bg-[oklch(45%_0.22_280)] transition-colors"
          >
            <LogIn className="w-4 h-4" /> Sign In
          </a>
        </div>
      ) : myReview && !isWriting ? (
        /* My existing review */
        <div className="p-5 rounded-xl bg-[oklch(35%_0.22_280/0.1)] border border-[oklch(35%_0.22_280/0.4)] mb-6">
          <div className="flex items-start justify-between mb-3">
            <div>
              <p className="text-xs text-[oklch(87%_0.19_92)] font-medium mb-1">Your Review</p>
              <StarRating value={myReview.score} max={10} readonly size="sm" showValue />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleEdit}
                className="p-2 rounded-lg text-[oklch(60%_0.06_280)] hover:text-[oklch(87%_0.19_92)] hover:bg-[oklch(87%_0.19_92/0.1)] transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => deleteMutation.mutate({ animeId })}
                disabled={deleteMutation.isPending}
                className="p-2 rounded-lg text-[oklch(60%_0.06_280)] hover:text-red-400 hover:bg-red-400/10 transition-colors"
              >
                {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
          {myReview.reviewText && (
            <p className="text-sm text-[oklch(80%_0.04_280)] leading-relaxed">{myReview.reviewText}</p>
          )}
        </div>
      ) : isWriting ? (
        /* Review form */
        <form onSubmit={handleSubmit} className="p-5 rounded-xl bg-[oklch(14%_0.08_280)] border border-[oklch(22%_0.10_280)] mb-6">
          <h3 className="font-semibold text-[oklch(95%_0.01_280)] mb-4 text-sm">
            {isEditing ? "Edit Your Review" : "Write a Review"}
          </h3>
          <div className="mb-4">
            <label className="block text-xs text-[oklch(60%_0.06_280)] mb-2">Your Score</label>
            <StarRating value={score} onChange={setScore} max={10} size="lg" showValue />
          </div>
          <div className="mb-4">
            <label className="block text-xs text-[oklch(60%_0.06_280)] mb-2">
              Review (optional)
            </label>
            <textarea
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Share your thoughts about this anime..."
              maxLength={2000}
              rows={4}
              className="w-full px-4 py-3 rounded-lg bg-[oklch(19%_0.10_280)] border border-[oklch(25%_0.10_280)] text-[oklch(95%_0.01_280)] placeholder-[oklch(45%_0.06_280)] focus:outline-none focus:border-[oklch(35%_0.22_280)] text-sm resize-none"
            />
            <p className="text-xs text-[oklch(45%_0.06_280)] mt-1 text-right">{reviewText.length}/2000</p>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={upsertMutation.isPending}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[oklch(35%_0.22_280)] text-white text-sm font-medium hover:bg-[oklch(45%_0.22_280)] transition-colors disabled:opacity-60"
            >
              {upsertMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {isEditing ? "Update Review" : "Submit Review"}
            </button>
            <button
              type="button"
              onClick={() => { setIsWriting(false); setIsEditing(false); }}
              className="px-5 py-2.5 rounded-lg bg-[oklch(19%_0.10_280)] border border-[oklch(25%_0.10_280)] text-[oklch(70%_0.06_280)] text-sm font-medium hover:border-[oklch(35%_0.22_280)] transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        /* Write review button */
        <button
          onClick={() => setIsWriting(true)}
          className="w-full mb-6 p-4 rounded-xl border-2 border-dashed border-[oklch(35%_0.22_280/0.4)] text-[oklch(60%_0.06_280)] hover:border-[oklch(35%_0.22_280)] hover:text-[oklch(87%_0.19_92)] transition-colors text-sm font-medium flex items-center justify-center gap-2"
        >
          <Edit2 className="w-4 h-4" /> Write a Review
        </button>
      )}

      {/* Community reviews list */}
      {reviewsQuery.isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-24 skeleton rounded-xl" />)}
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-10 text-[oklch(50%_0.06_280)] text-sm">
          No reviews yet. Be the first to share your thoughts!
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div
              key={review.id}
              className={`p-5 rounded-xl border transition-colors ${
                review.userId === user?.id
                  ? "bg-[oklch(35%_0.22_280/0.08)] border-[oklch(35%_0.22_280/0.3)]"
                  : "bg-[oklch(14%_0.08_280)] border-[oklch(22%_0.10_280)]"
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[oklch(35%_0.22_280)] to-[oklch(87%_0.19_92)] flex items-center justify-center text-xs font-bold text-white shrink-0">
                    {review.userName?.[0]?.toUpperCase() ?? <User className="w-4 h-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[oklch(95%_0.01_280)]">
                      {review.userName ?? "Anonymous"}
                      {review.userId === user?.id && (
                        <span className="ml-2 text-xs text-[oklch(87%_0.19_92)]">(You)</span>
                      )}
                    </p>
                    <p className="text-xs text-[oklch(50%_0.06_280)]">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <StarRating value={review.score} max={10} readonly size="sm" showValue />
              </div>
              {review.reviewText && (
                <p className="text-sm text-[oklch(75%_0.04_280)] leading-relaxed">{review.reviewText}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
