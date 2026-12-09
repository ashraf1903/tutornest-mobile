# Features

TutorNest — *Learn • Connect • Grow* — connects parents and students with tutors. This page lists every feature in the current version, grouped by area. For step-by-step journeys see [USER_FLOWS.md](USER_FLOWS.md); for the technology behind them see [TECH_STACK.md](TECH_STACK.md).

> All people, reviews, chats, bookings, payments and progress figures are **fictional demo data**. Payment, the classroom call, online status and the sample chat are clearly labelled as demo features.

## Feature map by role

| Feature | Parent | Student | Tutor |
| --- | :-: | :-: | :-: |
| Sign up with role + profile (photo, class/qualification, subjects, location) | ✅ | ✅ | ✅ |
| Role-specific dashboard | ✅ child overview | ✅ XP & goals | ✅ earnings & requests |
| Find a Tutor (search + Class and Mode filters) | ✅ | ✅ | ✅ (browse) |
| Tutor profile with About, Reviews, Slots | ✅ | ✅ | ✅ |
| Book a session + demo payment | ✅ | ✅ | — |
| Demo classroom + live voice tutor | ✅ | ✅ | — |
| Manage bookings (reschedule, cancel, history) | ✅ | ✅ (“My Classes”) | Teaching schedule |
| Rate & review after a session | ✅ | ✅ | — |
| Learning progress (score, chart, attendance, mastery) | ✅ | ✅ | — |
| Homework checklist | ✅ (view & tick) | ✅ | — |
| Goals, streak, XP, badges | 👀 streak | ✅ | — |
| Booking requests (accept / decline) | — | — | ✅ |
| Students list with progress | — | — | ✅ |
| In-app chat | ✅ | ✅ | ✅ |
| Explore More (subjects from Wikipedia, tutors) | ✅ | ✅ | ✅ |
| Reset Demo Data | ✅ | ✅ | ✅ |

## 1. Sign up and choose a role

- Welcome screen with the TutorNest logo and the tagline *Learn • Connect • Grow*.
- **Get Started** reveals the role choices (**Parent**, **Student**, **Tutor**), scrolls to them and moves keyboard focus to the first option, on phones and laptops alike.
- Role cards work as radio buttons. **Continue as …** opens profile creation for the chosen role.

## 2. Profile (create and edit)

- Changeable profile photo. On Android it is **copied into app storage** so it stays after a restart; on web it's stored as a small image (under 1 MB) with a safe default avatar.
- Fields: Name, **Class** (learners) or **Qualification** (tutors), Subjects (multi-select), Location.
- Inline validation errors for required fields. Demo values are pre-filled for a fast presentation.
- Editable later from **Profile → Edit Profile**.

## 3. Role dashboards (Home)

All three dashboards use two columns on laptops and one column on phones, with animated, staggered sections.

**Parent — "Hello, Parent!"**
- Child summary card: Kavin · Class 8, an animated **87%** performance ring, attendance, homework due, study streak.
- Next class card with **Join class** (online) and **My Bookings**.
- Count-up stats: classes this month, hours learned, demo spend, average tutor rating.
- Quick links: Find a Tutor, My Bookings, Messages, Progress.
- Weekly study-time bar chart; homework checklist (saved on the device); subject score bars; recent-activity timeline; top-rated tutors; **Explore More** banner.

**Student — "Hello, Student!"**
- Level and XP card with an animated progress bar and a day streak.
- Today's goals checklist with a progress bar (saved).
- Next class, quick links (Find a Tutor, My Classes, Messages, My Progress), homework.
- Badges grid (earned and locked), study-minutes chart, subject bars, Explore More.

**Tutor — "Hello, Tutor!"**
- Demo earnings this month, pending payout, rating, sessions, hours, students.
- Response-rate, repeat-student and payout stats.
- **Booking requests** with Accept / Decline. Accepted requests are added to the teaching schedule, and cards animate out when handled.
- Upcoming teaching sessions, weekly earnings chart, students with progress bars, quick links (Messages, My Profile, Schedule).

## 4. Find a Tutor

- Subject search (also matches tutor names), quick subject chips.
- **Class** filter (1–5, 6–8, 9–10, 11–12) and **Mode** filter (Online, Home Visit), combinable.
- Result count, **Reset filters** and an empty state.
- Tutor cards: photo, name, subjects, rating, review count, modes, distance, starting price.
- Six fictional tutors, including **Priya Sharma** and **Arjun Ravi**.

## 5. Tutor profile, reviews and slots

- Priya Sharma: **4.8 (120 reviews)**, **B.Sc Mathematics**, **Online and Home Visit**, **5 km away** (seeded demo data).
- Working **About**, **Reviews** and **Slots** tabs. Tapping a slot opens booking with that time selected.
- **Book Session** and **Chat** actions.

## 6. Book a session and pay (demo)

- Two-week calendar of future dates in **Asia/Kolkata** time. Only dates with open slots are selectable.
- Available time chips, subject choice, delivery mode (Online or Home Visit) and INR price.
- A **Demo payment** label. No card or UPI details are collected.
- **Pay & Confirm** re-checks the slot, then shows **Session Confirmed!** with links to **My Bookings** and the classroom.
- Double taps can't create duplicate bookings.

## 7. Demo classroom and live voice tutor

- Narrated whiteboard lesson video ("Adding Fractions"). It starts muted because browsers block autoplay; **Tap for sound** turns the sound on.
- Participant preview, mic and camera toggles, play/pause lesson, live timer, participants list, **End Call** (with confirmation). Ending the class marks the booking completed and opens the review screen.
- **Talk with the tutor** (Live demo):
  - The tutor introduces themself by name ("Hi, I'm Priya, your tutor. What should I call you?"), waits for the learner's name and **remembers it** for the session.
  - Answers lesson questions using **Wikipedia** (Simple English first), explained in simple language with **clickable source links**.
  - Follow-ups without restarting: *tell me more*, *give an example*, *say it more simply*, *what's my name?*, *call me …*, thanks and bye.
  - **Turn-taking:** the mic opens only after the tutor finishes speaking (hands-free mode), so it doesn't pick up its own voice. Tap the mic to interrupt; tap Stop to silence the tutor.
  - **Fallbacks:** if the browser blocks sound, an **Enable sound** button appears. If the mic is denied or the browser has no speech recognition, a banner explains this and you type instead. If Wikipedia is down or rate-limited, the tutor says so honestly instead of guessing.
  - On Android (Expo Go) the tutor speaks; replies are typed, or dictated with the keyboard's 🎤 key.
- Home-visit bookings can be marked completed from the booking details (a labelled demo action).

## 8. Manage bookings

- **Upcoming** and **Completed** tabs with counts and a sliding indicator.
- Booking cards: tutor, subject, date and time (IST), mode, price, status. Tap to expand the details.
- **Join class** (online), **Reschedule** (calendar of open slots; the original slot stays reserved if the new one fails) and **Cancel** (with confirmation; releases the slot).
- History shows completed and **cancelled** bookings with a clear status. Completed sessions offer **Leave a review**.
- Tutors see a **Teaching Schedule** here instead.

## 9. Track progress

- Performance score ring (seeded **87%**) with a count-up.
- Purple weekly bar chart (bars grow in) with a text alternative for screen readers.
- Attendance, Assignments and Topic Mastery cards; per-topic progress bars.

## 10. In-app chat

- Conversation list with avatars, demo online status, last message and time.
- Conversation view with message bubbles, day separators and timestamps; new bubbles slide in.
- Sending a non-blank message updates the chat immediately and **persists after a restart**.

## 11. Rate & review

- **Session Completed!** with an animated success icon.
- Five interactive stars with labels (Poor → Excellent), an optional review text box (500 characters) and **Submit**.
- One review per completed booking. The review appears on the tutor's **Reviews** tab, and the rating and count update.

## 12. Explore More and learning pages

- **Subjects** tab: Mathematics, Science, English, Tamil, Social Studies, Computer Science.
- Each subject opens a **learning page**: Wikipedia overview (summary and source link), starter topics, topic search, and **Find {subject} tutors** (opens Find a Tutor with that filter).
- Loading skeletons, "no articles found" empty state, and error messages with **Try again**.
- **Tutors** tab: all tutor profiles.

## 13. Profile and demo controls

- Profile card with role, class or qualification, subjects and location; **Edit Profile**.
- Links to Learning Progress and Explore More.
- **Reset Demo Data** (with confirmation) restores the original demo and returns to the welcome screen, ready to present again.

## 14. Design, motion and accessibility

- Purple `#6D28D9`, deep purple `#4C1D95`, lavender `#EDE9FE`, white and dark text `#211735`; soft gradients and rounded cards; shared design tokens in `src/theme`.
- **Responsive:** bottom tab bar on phones; left sidebar, multi-column grids and side-by-side panels on laptops (900 px and wider).
- **Motion:** staggered reveals, press-scale feedback, count-up numbers, filling bars and rings, sliding tabs, chat bubble entrances, a pulsing mic, shimmer skeletons, pop-in success icons, tab "shift" transitions. Motion follows the device's **Reduce motion** setting.
- **Accessibility:** touch targets of at least 48 px, labelled icons and buttons, screen-reader text for charts, live regions for status messages, keyboard-safe forms.

## 15. Data and reliability

- Seeded first-run demo: 6 tutors, one upcoming and one completed booking, two chat threads, progress, dashboards and teaching sessions.
- Slots generated for three weeks relative to the demo start date, in Asia/Kolkata time.
- One versioned snapshot in device storage. Updates are serialized and saved before the screen changes. A readable **Try again** screen appears if storage fails.
- No service credentials needed. Only the tutor answers and Explore pages need internet (Wikipedia).
