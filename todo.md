# LOCAL SOURCING - Gas Station Job Marketplace

## Phase 1 — Core Platform
- [x] Landing page with LOCAL SOURCING branding and logo
- [x] Role selection (Job Seeker / Employer)
- [x] Manus OAuth authentication
- [x] Job Seeker profile setup
- [x] Employer / Gas Station profile setup
- [x] Google Maps integration — seeker sees gas station job pins
- [x] Google Maps integration — employer sees job seeker pins
- [x] Tap-to-view detail bottom sheet on map pins
- [x] Job application system (apply from map)
- [x] Employer applicant management (accept/reject)
- [x] In-app messaging between seeker and employer
- [x] Bottom navigation (Map / Profile / Messages)
- [x] Fix duplicate Google Maps script loading

## Phase 2 — Upgrades
- [x] Rebrand to LOCAL SOURCING with uploaded logo
- [x] Bright elegant green/white theme redesign
- [x] GPS "Use my current location" button on both profile pages
- [x] SmartInput component — voice input on all form fields
- [x] SmartInput component — dropdown suggestions on all fields
- [x] AI Assist agent on SeekerProfile, EmployerProfile, PostJob
- [x] Languages spoken option on both seeker and employer profiles
- [x] Phone and email fields on both seeker and employer profiles
- [x] 10 dummy job listings seeded across US cities
- [x] 10 dummy job seekers seeded across US cities
- [x] Removed all login/auth redirect restrictions (open access for testing)
- [x] PostJob page upgraded with SmartInput, AI assist, and dropdowns
- [x] Light theme applied consistently across all pages
- [x] All 15 vitest tests passing

## Phase 3 — Feature Expansion
- [x] Seed 10 NC dummy employers with profiles and job listings
- [x] Seed 10 NC dummy job seekers with profiles
- [x] Add radius filter slider to SeekerMap (5–200 km)
- [x] Add radius filter slider to EmployerMap (5–200 km)
- [x] Quick Apply button for seekers with complete profiles
- [x] Review section for job seekers (rate previous workplaces, 5 aspects)
- [x] Review section for employers (rate previous employees, 5 aspects)
- [x] Add header and footer to map pages
- [x] Splash screen with logo (4–5 seconds) before landing page
- [x] Redesign landing page: centered logo, triple enlarged
- [x] Colorful, vibrant theme (not just white)
- [x] Push notifications for employers (new application alert)
- [x] Push notifications for job seekers (application status update)
- [x] MAYA AI: renamed AI assistant to MAYA with floating bottom-right button
- [x] MAYA AI: floating button fixed to bottom-right corner of all screens
- [x] Fix voice input (activated Web Speech API with interim results)

## Phase 4 — Design & Feature Polish

- [x] Fix logo crash (re-upload to CDN, update all references)
- [x] Upgrade fonts (Syne + Plus Jakarta Sans + JetBrains Mono)
- [x] More dynamic, colorful design (gradients, vibrant accents, blobs)
- [x] 3D colorful MAYA floating button with pulse ring and gloss highlight
- [x] Saved Jobs feature for job seekers (bookmark listings from map)
- [x] Saved Candidates feature for employers (bookmark seeker profiles)
- [x] Listing toggle button on employer dashboard (pause/activate job listings)
- [x] Remove all auth/login gates for open test run

## Phase 5 — New Feature Requests

- [x] Add shift_availability column to seeker_profiles and employer_profiles in schema.ts
- [x] Generate and apply DB migration for shift_availability
- [x] Update server/db.ts upsert helpers to include shift_availability
- [x] Update server/routers.ts procedures to accept/return shift_availability
- [x] Add shift time availability chip selector to SeekerProfile.tsx (Morning/Afternoon/Evening/Night/Weekends/Flexible)
- [x] Add shift time availability chip selector to EmployerProfile.tsx
- [x] Add "Get Directions" button to job detail bottom sheet in SeekerMap.tsx
- [x] Add filter chip row (job type) below SeekerMap header
- [x] Revert to previous design style: dark premium theme, clean typography, refined color palette
- [x] Update fonts back to Inter/system stack (remove Syne/Plus Jakarta Sans from colorful era)
- [x] TypeScript check passes (0 errors)
- [x] All tests pass

## Phase 6 — Pre-Launch Polish

- [x] Apply Sharp Peacock color palette (darker teal/cyan) to index.css CSS variables
- [x] Update BottomNav, SplashScreen, MayaAssistant button to Sharp Peacock accent
- [x] Improve text readability: enlarge and/or bold key text across app
- [x] Fix MAYA AI interactability (ensure ai.assist tRPC procedure works end-to-end)
- [x] Activate voice input in MayaAssistant (Web Speech API)
- [x] Add My Location button to SeekerMap
- [x] Add My Location button to EmployerMap
- [x] Run TypeScript check (0 errors)
- [x] Run full test suite (all pass)
- [x] Check browser console for runtime errors
- [x] Verify MAYA shows login prompt when unauthenticated (auth-gate UI added)
