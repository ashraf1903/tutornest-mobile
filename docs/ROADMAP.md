# TutorNest roadmap — role flows by phase

Phase 1 (done) is the college demo: 12 screens, three role dashboards (Parent, Student, Tutor), the live tutor with Wikipedia answers, and animations. The phases below add depth per role. Each flow is listed under the role it fits best, so nothing is built for a role that doesn't need it.

## Which flow fits which role

| Flow | Parent | Student | Tutor | Admin (phase 3) | Why it belongs there |
| --- | :-: | :-: | :-: | :-: | --- |
| Find & book a tutor | ✅ | ✅ | — | — | Parents pay and decide; older students book for themselves |
| Pay, invoices, refunds | ✅ | — | — | ✅ | Money is the parent's decision; admin handles disputes |
| Multiple children | ✅ | — | — | — | One parent account, several learners |
| Approve a student's booking | ✅ | — | — | — | Students request, parents approve and pay |
| Homework & goals | 👀 view | ✅ do | ✅ assign | — | Tutor assigns, student completes, parent sees |
| Streaks, XP, badges | 👀 view | ✅ | — | — | Motivation is for the learner |
| Live class & AI tutor practice | — | ✅ | ✅ host | — | Learner practises; tutor runs the real class |
| Progress reports | ✅ | ✅ | ✅ write | — | Tutor writes, parent and student read |
| Availability & calendar | — | — | ✅ | — | Only tutors publish slots |
| Accept/decline requests | — | — | ✅ | — | Tutor controls their schedule |
| Earnings & payouts | — | — | ✅ | ✅ | Tutor income; admin settles payouts |
| Tutor verification (ID, degree) | — | — | ✅ upload | ✅ approve | Trust for parents |
| Reviews | ✅ write | ✅ write | ✅ reply | ✅ moderate | Two-sided trust |
| Chat | ✅ | ✅ (safe mode) | ✅ | ✅ audit | Student chat stays visible to the parent |

## Phase 2 — deeper flows for the existing three roles

**Parent**
- Add more than one child; switch child on the dashboard.
- Approve or decline bookings a student requests; spending limit per month.
- Monthly progress report (PDF / share), invoices and demo refunds.

**Student**
- Homework submission (photo or text), with the tutor's feedback.
- AI tutor practice mode: quiz from the Wikipedia topic, then a score that feeds XP.
- Request a class (needs parent approval if under 18).

**Tutor**
- Weekly availability editor that feeds the booking calendar.
- Assign homework and write session notes after each class.
- Earnings history, payout requests, profile verification upload.

## Phase 3 — new roles and real services

- **Admin / Institute** role: verify tutors, moderate reviews, handle disputes, view platform analytics.
- Real backend and sign-in (replace the local snapshot), real payments (UPI / cards), push notifications.
- Live multi-device video calls, and on-device speech recognition for Android (needs a custom development build, not Expo Go).
- Tamil-language interface and Tamil text-to-speech for the AI tutor.

## How to add a role-specific flow

1. Add typed data to `src/data/types.ts` and seed it in `src/data/seed.ts` (bump `SNAPSHOT_VERSION`).
2. Put the rules in `src/features/<feature>/rules.ts` and expose an action from `AppStore`.
3. Add the screen under `src/app/` and gate it by `profile.role`.
4. Add a Playwright test in `tests/` for the role's happy path.
