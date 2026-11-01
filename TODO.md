# Heart Witness — TODO

Use this file to track concrete upcoming work. Check off a task only after it is implemented and verified. Keep broader product ideas in [PROJECT_PLAN.md](PROJECT_PLAN.md).

## 1. Map the domain name

- [ ] Choose and confirm ownership of the production domain.
- [ ] Add the domain to Vercel, configure DNS, and verify HTTPS.
- [ ] Choose the canonical address (root or www) and redirect the alternate address.
- [ ] Update `SITE_URL` on web and worker and `NEXTAUTH_URL` on web to the canonical HTTPS origin.
- [ ] Verify story links, social previews, sign-in, and redirects on the new domain.
- [ ] Use the final domain for social-login callback URLs when configuring providers.

## 2. Add social sign-in

Email/password login already exists. Keep it available alongside social providers.

- [ ] Add Google sign-in (including Gmail accounts): configure OAuth credentials, consent screen, and callback URLs.
- [ ] Add Facebook sign-in: configure the Meta application, permissions, review requirements, and callback URLs.
- [ ] Investigate current Instagram authentication support and account eligibility before committing to implementation; document whether general visitor sign-in is supported.
- [ ] Implement Instagram sign-in if supported for the intended audience; otherwise document the limitation and decide on an alternative.
- [ ] Define safe account linking for existing email/password users and handle providers that do not supply a verified email.
- [ ] Persist social accounts and verify author ownership and staff permissions across sign-in methods.
- [ ] Document provider environment variables for local development and deployment; store credentials in host dashboards.
- [ ] Test sign-in, cancellation, sign-out, duplicate accounts, and provider errors on the production domain.

## 3. Explain cookies and data collected

- [ ] Audit actual cookies and browser storage, including authentication, anonymous reactions, and read-count session tracking.
- [ ] Document each item's purpose, duration, and whether it is essential or optional.
- [ ] Add a clear cookie/privacy page covering collected data and relevant third-party services.
- [ ] Add an accessible notice and footer links so visitors can find the information.
- [ ] Determine consent requirements for the intended audience and any optional tracking; add preferences and prevent optional tracking before consent where required.
- [ ] Verify notice behaviour, saved preferences, and the accuracy of the published information.

## 4. Explain the vision and motto

- [ ] Draft and review a Vision & Motto / About page.
- [ ] Include the motto: **Some moments deserve to be remembered.**
- [ ] Explain the vision: a home for real stories of kindness, gratitude, love, and respect, shared by the people who experienced them.
- [ ] Clarify what belongs on Heart Witness, community expectations, and the role of AI moderation and generated illustrations.
- [ ] Add navigation/footer access and page metadata; verify readability on mobile.

## Deployment follow-up

- [ ] Verify that production web and worker both use the MongoDB queue backend after deployment.
- [ ] Check pending-job recovery and manual approval through to image generation on the deployed application.
