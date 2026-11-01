import test from "node:test";
import assert from "node:assert/strict";
import { authorActions } from "../lib/storyLifecycle";

test("authors can edit their story in every status", () => {
  for (const status of ["pending", "human_review", "approved", "rejected", "withdrawn"] as const) {
    assert.ok(authorActions(status).canEdit, status);
  }
});

test("waiting or published stories can be withdrawn", () => {
  for (const status of ["pending", "human_review", "approved"] as const) {
    assert.ok(authorActions(status).canWithdraw, status);
    assert.ok(!authorActions(status).canResubmit, status);
  }
});

test("rejected stories are already unpublished, so they're edited rather than withdrawn", () => {
  assert.deepEqual(authorActions("rejected"), { canEdit: true, canWithdraw: false, canResubmit: false });
});

test("withdrawn stories can be resubmitted but not withdrawn again", () => {
  assert.deepEqual(authorActions("withdrawn"), { canEdit: true, canWithdraw: false, canResubmit: true });
});
