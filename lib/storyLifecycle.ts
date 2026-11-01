// What an author may do with their own story in each status.
//
// - Edit & resubmit: any status. The story goes back through moderation, so
//   an already-published story leaves the site until it's approved again.
// - Withdraw ("stop publishing"): while it's waiting for review or published.
// - Resubmit: bring a withdrawn story back for review, unchanged.
import type { StoryStatus } from "@/types";

export const EDITABLE_STATUSES: StoryStatus[] = ["pending", "human_review", "approved", "rejected", "withdrawn"];
export const WITHDRAWABLE_STATUSES: StoryStatus[] = ["pending", "human_review", "approved"];
export const RESUBMITTABLE_STATUSES: StoryStatus[] = ["withdrawn"];

export interface AuthorActions {
  canEdit: boolean;
  canWithdraw: boolean;
  canResubmit: boolean;
}

export function authorActions(status: StoryStatus): AuthorActions {
  return {
    canEdit: EDITABLE_STATUSES.includes(status),
    canWithdraw: WITHDRAWABLE_STATUSES.includes(status),
    canResubmit: RESUBMITTABLE_STATUSES.includes(status),
  };
}
