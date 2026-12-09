import type { Review, Snapshot } from '@/data/types';
import { DemoRuleError } from '@/features/bookings/rules';
import { nowIso } from '@/features/schedule/time';

export interface ReviewInput {
  bookingId: string;
  rating: number;
  text: string;
  author: string;
}

/** One review per completed booking; also updates the tutor's aggregate rating. */
export function submitReview(s: Snapshot, input: ReviewInput, reviewId: string): Snapshot {
  const booking = s.bookings.find((b) => b.id === input.bookingId);
  if (!booking) throw new DemoRuleError('Booking not found.');
  if (booking.status !== 'completed') throw new DemoRuleError('You can review a session after it is completed.');
  if (booking.reviewId || s.reviews.some((r) => r.bookingId === booking.id)) {
    throw new DemoRuleError('You have already reviewed this session.');
  }
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) throw new DemoRuleError('Please choose a rating from 1 to 5 stars.');
  const review: Review = {
    id: reviewId,
    tutorId: booking.tutorId,
    bookingId: booking.id,
    author: input.author,
    rating: input.rating,
    text: input.text.trim(),
    createdAt: nowIso(),
  };
  return {
    ...s,
    reviews: [review, ...s.reviews],
    bookings: s.bookings.map((b) => (b.id === booking.id ? { ...b, reviewId } : b)),
    tutors: s.tutors.map((t) => {
      if (t.id !== booking.tutorId) return t;
      const count = t.reviewCount + 1;
      return { ...t, reviewCount: count, rating: Math.round(((t.rating * t.reviewCount + input.rating) / count) * 10) / 10 };
    }),
  };
}
