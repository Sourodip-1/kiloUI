"use client";

import React, { useState } from "react";
import { MessageSquare, Trash2, Send } from "lucide-react";
import { cn } from "../lib/utils";

export interface CommunityReviewItem {
  id: string;
  author: string;
  rating: number;
  comment: string;
  createdAt?: string;
}

export interface ItemReviewsSectionProps {
  initialReviews?: CommunityReviewItem[];
  onSubmitReview?: (review: { rating: number; comment: string }) => void;
  className?: string;
}

const DEFAULT_REVIEWS: CommunityReviewItem[] = [
  {
    id: "rev_1",
    author: "maya-dev",
    rating: 5,
    comment: "Clean API ergonomics and zero layout shift across mobile viewports.",
    createdAt: "2 days ago",
  },
  {
    id: "rev_2",
    author: "kiran-sys",
    rating: 5,
    comment: "Drop-in TypeScript types worked immediately with strict mode enabled.",
    createdAt: "1 week ago",
  },
];

export function ItemReviewsSection({
  initialReviews = DEFAULT_REVIEWS,
  onSubmitReview,
  className,
}: ItemReviewsSectionProps) {
  const [reviews, setReviews] = useState<CommunityReviewItem[]>(initialReviews);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>("");

  const avg = reviews.length
    ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length
    : 5.0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: CommunityReviewItem = {
      id: `rev_${Date.now()}`,
      author: "you",
      rating,
      comment: comment.trim() || "Verified setup with great ergonomics.",
      createdAt: "Just now",
    };
    setReviews((prev) => [newItem, ...prev]);
    onSubmitReview?.({ rating, comment: newItem.comment });
    setComment("");
  };

  return (
    <div className={cn("w-full max-w-xl space-y-5 text-[var(--text-primary)]", className)}>
      <div className="flex items-center justify-between gap-4 p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]">
        <div className="flex items-center gap-4">
          <div>
            <div className="text-2xl font-mono font-bold">{avg.toFixed(1)}</div>
            <div className="text-[11px] font-mono text-[var(--text-muted)]">Rating / 5.0</div>
          </div>
          <div className="h-9 w-px bg-[var(--border)]" />
          <p className="text-xs font-mono text-[var(--text-secondary)]">
            Based on <strong className="text-[var(--text-primary)]">{reviews.length}</strong> reviews
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] space-y-3.5">
        <h4 className="font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-2">
          <MessageSquare className="w-3.5 h-3.5 text-[#E85D2A]" />
          <span>Write a Review</span>
        </h4>

        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4, 5].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setRating(s)}
              className={cn(
                "w-8 h-8 rounded-lg font-mono text-xs font-bold transition cursor-pointer border",
                s === rating
                  ? "bg-[#E85D2A] text-white border-[#E85D2A] shadow-xs"
                  : "bg-[var(--bg-main)] text-[var(--text-muted)] border-[var(--border)] hover:text-[var(--text-primary)]"
              )}
            >
              {s}
            </button>
          ))}
          <span className="text-xs font-mono text-[var(--text-muted)] ml-2">
            {rating === 5 ? "Excellent" : rating === 4 ? "Good" : rating === 3 ? "Average" : "Needs work"}
          </span>
        </div>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your experience integrating this primitive..."
          rows={2}
          className="w-full p-3 rounded-xl border border-[var(--border)] bg-[var(--bg-main)] text-xs font-sans text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[#E85D2A]/60 transition resize-none"
        />

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl border border-[#E85D2A] bg-[#E85D2A] text-white text-xs font-mono font-medium hover:bg-[#D24F1F] transition cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Post Review</span>
        </button>
      </form>

      <div className="space-y-2.5">
        {reviews.map((rev) => (
          <div key={rev.id} className="p-3.5 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold">@{rev.author}</span>
                <span className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--bg-main)] text-[10px] font-mono font-bold text-[#E85D2A]">
                  {rev.rating} / 5
                </span>
              </div>
              <div className="flex items-center gap-2 text-[10px] font-mono text-[var(--text-muted)]">
                <span>{rev.createdAt || "Recent"}</span>
                {rev.author === "you" && (
                  <button
                    type="button"
                    onClick={() => setReviews((prev) => prev.filter((r) => r.id !== rev.id))}
                    className="hover:text-red-500 transition cursor-pointer"
                    aria-label="Delete review"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
            <p className="font-sans text-xs text-[var(--text-secondary)] leading-relaxed">{rev.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ItemReviewsSection;

