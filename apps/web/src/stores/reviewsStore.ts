import { create } from "zustand";

export interface Review {
  id: string;
  bookingId: string;
  targetName: string;
  targetInitials: string;
  reviewType: "professional" | "client";
  serviceTitle: string;
  criteria: { id: string; label: string; rating: number }[];
  comment: string;
  overall: number;
  createdAt: Date;
}

interface ReviewsState {
  reviews: Review[];
  addReview: (review: Omit<Review, "id" | "createdAt">) => void;
  hasReview: (bookingId: string) => boolean;
  getReview: (bookingId: string) => Review | undefined;
}

let nextId = 1;

export const useReviewsStore = create<ReviewsState>((set, get) => ({
  reviews: [],

  addReview: (review) => {
    const id = `REV-${String(++nextId).padStart(3, "0")}`;
    set((state) => ({
      reviews: [{ ...review, id, createdAt: new Date() }, ...state.reviews],
    }));
  },

  hasReview: (bookingId) => get().reviews.some((r) => r.bookingId === bookingId),

  getReview: (bookingId) => get().reviews.find((r) => r.bookingId === bookingId),
}));
