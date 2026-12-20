# APPLIFYR Roadmap

## Done
- [x] Supabase backend enabled and verified healthy
- [x] Database: apps / user_roles / admin_email_allowlist, RLS + grants on every table, has_role + claim_admin_access, admin email seeded, 3 approved+verified apps
- [x] Theme: midnight navy #0B1020, warm white, Indigo #4F46E5 CTAs, Aqua #22D3EE accents; Space Grotesk / Inter / JetBrains Mono
- [x] Home: hero "Discover apps worth using." + pillars DISCOVER • AMPLIFY • DISTRIBUTE, stats row, featured section, searchable grid
- [x] Directory pages: /explore, /categories, /category/$category, /app/$slug
- [x] Submit-app flow (inserts pending, never read back)
- [x] Google sign-in via the broker + claim_admin_access
- [x] Admin review area built: tabs, details dialog, approve / feature / reject / edit / sign out
- [x] Sitemap.xml + per-page SEO metadata
- [x] Tests: submission stays pending + routing

- [x] Submitter area: sign in, submit, My apps status page linking to public listings

## Open
- [ ] My apps page verified while signed in — needs a real Google sign-in
- [ ] Admin queue verified end-to-end in a browser — blocked: needs a real Google sign-in by the allowlisted account (email sign-ups are off, so no test reviewer can be created)
- [ ] Confirm the three seed apps' real names, links and blurbs with Michael (currently best-guess copy)

## Current request
- [x] Restore shared AI reviewer for public and signed-in submissions
- [x] Add review reason controls and submitter explanations
- [ ] Apply review reason column — waiting for permission to resume Lovable Cloud
- [ ] Check public listing and signed-in submission flow — waiting for Lovable Cloud to resume
- [ ] Verify and correct starter app details — waiting for official website addresses
