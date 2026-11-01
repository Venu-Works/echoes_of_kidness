import test from "node:test";
import assert from "node:assert/strict";
import { decideGoogleSignIn, googleConfigured } from "../lib/googleAuth";
import { validateEnvironment } from "../scripts/environment.mjs";

const verified = { sub: "google-123", email: "priya@example.com", email_verified: true, name: "Priya" };

test("a new verified Google user gets a new account", () => {
  assert.equal(decideGoogleSignIn(verified, null), "create");
});

test("an existing email/password account is linked, so stories and roles carry over", () => {
  assert.equal(decideGoogleSignIn(verified, { google_id: null }), "link");
});

test("a returning Google user simply signs in", () => {
  assert.equal(decideGoogleSignIn(verified, { google_id: "google-123" }), "sign-in");
});

test("unverified Google emails are refused, so nobody can claim an address they don't own", () => {
  assert.equal(decideGoogleSignIn({ ...verified, email_verified: false }, null), "refuse");
  assert.equal(decideGoogleSignIn({ ...verified, email_verified: undefined }, { google_id: null }), "refuse");
});

test("an account already linked to a different Google account can't be taken over", () => {
  assert.equal(decideGoogleSignIn(verified, { google_id: "someone-else" }), "refuse");
});

test("profiles missing an ID or email are refused", () => {
  assert.equal(decideGoogleSignIn({ ...verified, sub: undefined }, null), "refuse");
  assert.equal(decideGoogleSignIn({ ...verified, email: null }, null), "refuse");
});

test("Google sign-in is offered only when both keys are set", () => {
  assert.equal(googleConfigured({}), false);
  assert.equal(googleConfigured({ GOOGLE_CLIENT_ID: "id" }), false);
  assert.equal(googleConfigured({ GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: " " }), false);
  assert.equal(googleConfigured({ GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "secret" }), true);
});

test("deployment check catches a half-configured Google sign-in", () => {
  const web = {
    MONGODB_URI: "mongodb://localhost:27017/test",
    SITE_URL: "https://stories.example.com",
    NEXTAUTH_URL: "https://stories.example.com",
    NEXTAUTH_SECRET: "a-generated-secret-with-more-than-32-characters",
    ADMIN_EMAILS: "admin@example.com",
  };
  assert.deepEqual(validateEnvironment(web, "web", true), []);
  assert.deepEqual(validateEnvironment({ ...web, GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "secret" }, "web", true), []);
  assert.ok(validateEnvironment({ ...web, GOOGLE_CLIENT_ID: "id" }, "web", true).some((e) => e.includes("GOOGLE_CLIENT_SECRET")));
});
