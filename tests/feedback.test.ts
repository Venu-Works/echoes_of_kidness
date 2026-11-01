import test from "node:test";
import assert from "node:assert/strict";
import { FeedbackSchema } from "../lib/feedback";

const feedback = { type: "suggestion", message: "Please add more story filters." };

test("feedback accepts every category and optional contact details", () => {
  for (const type of ["suggestion", "problem", "other"]) {
    assert.equal(FeedbackSchema.safeParse({ ...feedback, type }).success, true);
  }
  const result = FeedbackSchema.parse({ ...feedback, email: "  reader@example.com  ", page: "/stories?theme=love" });
  assert.equal(result.email, "reader@example.com");
  assert.equal(FeedbackSchema.parse({ ...feedback, email: "   " }).email, "");
});

test("feedback rejects invalid categories, empty messages, excessive text and malformed email", () => {
  for (const change of [{ type: "invalid" }, { message: "          " }, { message: "x".repeat(2001) }, { email: "invalid" }]) {
    assert.equal(FeedbackSchema.safeParse({ ...feedback, ...change }).success, false);
  }
});

test("feedback source links must stay on this site", () => {
  for (const page of ["https://example.com", "//example.com", "/\\example.com", "javascript:alert(1)", "/\n/example.com"]) {
    assert.equal(FeedbackSchema.safeParse({ ...feedback, page }).success, false);
  }
});
