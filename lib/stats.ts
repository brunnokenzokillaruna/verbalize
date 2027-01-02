import type { UserDocument } from '@/types';

/** Whole calendar days since the learner last finished a lesson. 0 when it was today or never. */
export function daysSinceLastLesson(profile: UserDocument): number {
  const last = profile.lastLessonDate;
  if (!last) return 0;
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const lastDate = last.toDate ? last.toDate() : new Date(last as unknown as string);
  return Math.max(0, Math.round((midnight(new Date()) - midnight(lastDate)) / 86_400_000));
}
