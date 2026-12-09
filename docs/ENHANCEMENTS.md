# Enhancements

What has been improved in each release, and what is planned next. New role-specific flows (Parent, Student, Tutor, Admin) are planned in [ROADMAP.md](ROADMAP.md); this page covers improvements across the whole app.

## Release history

### v1.0 — College demo build

- 12 screens: Sign Up / Choose Role, Set Up Profile, Find a Tutor, Tutor Details & Reviews, Book & Pay (demo), Join & Learn (demo classroom), Home, Manage Bookings, Track Progress, In-App Chat, Rate & Review, Explore More.
- Seeded fictional data: 6 tutors, bookings, chats, reviews and progress, with slots relative to the demo start date in Asia/Kolkata time.
- Booking rules: slot validation, reschedule (keeps the original slot on failure), cancel (releases the slot), one review per completed booking, double-tap guards.
- Versioned local storage with serialized saves and a readable retry screen.
- Responsive layouts: bottom tabs on phones; sidebar and grids on laptops.
- Original artwork: logo, illustrated portraits, whiteboard lesson video.
- Presentation board (4800 × 3200, PNG + HTML) generated from real screenshots.
- 13 Playwright end-to-end tests.

### v1.1 — Live demo upgrade

- **Fixed:** **Get Started** looked like it did nothing on laptop screens. It now reveals the role choices and moves focus to them on every screen size.
- **Narrated lesson video** with a clear **Tap for sound** control (browsers block autoplay with sound).
- **Live voice tutor:** introduces itself by name, asks for and remembers the learner's name, handles follow-up questions, and only listens after it finishes speaking (no echo).
- **Answers from open sources:** Simple English and English Wikipedia, with clickable source links and honest errors when the source is unavailable.
- **Fallbacks:** **Enable sound** when audio is blocked; typing when the mic is denied or speech recognition is unavailable.
- **Explore More learning pages:** Wikipedia overview, starter topics, search, and loading, empty and error states.
- Bugs found by the new tests and fixed: a curly apostrophe ("I’m Arun") broke name detection; the learn page's search section overlapped its topic chips on phones.
- 31 tests, including fake speaker and microphone tests and mocked Wikipedia.

### v1.2 — UI/UX and dashboards

- **Animation system** (Reanimated 4): staggered reveals, press-scale feedback, count-up numbers, filling bars and rings, sliding tabs, chat bubble entrances, a pulsing mic, shimmer skeletons, pop-in success icons, tab transitions. Respects "Reduce motion".
- **Three role dashboards** with rich data:
  - Parent: child summary, stats, study chart, homework, subject scores, activity timeline.
  - Student: XP and level, streak, goals, badges, homework.
  - Tutor: earnings, booking requests (accept / decline), schedule, students' progress.
- Homework, goals and request decisions are saved on the device (data format version 2, which resets old data automatically).
- [ROADMAP.md](ROADMAP.md): which future flow fits which role, in Phase 2 and Phase 3.
- **Fixed:** a tutor's name was misspelled in the activity feed; stat tiles wrapped awkwardly on phones and laptops.
- 37 tests on phone and laptop sizes.

### v1.3 — Documentation

- Separate guides: [INSTALLATION.md](INSTALLATION.md), [TROUBLESHOOTING.md](TROUBLESHOOTING.md), [FEATURES.md](FEATURES.md), [USER_FLOWS.md](USER_FLOWS.md), [TECH_STACK.md](TECH_STACK.md), this page and [GITHUB.md](GITHUB.md).

## Planned enhancements

Priority: **High** = next release, **Medium** = soon, **Low** = later.

### User experience and design

| Enhancement | Why | Priority |
| --- | --- | --- |
| Tamil language option for the interface | Many families in Tamil Nadu prefer Tamil | High |
| Onboarding tips (first-time coach marks) | Helps new users find booking, chat and progress | Medium |
| Notifications centre (bell icon with unread count) | One place for class reminders, messages and request updates | Medium |
| Dark mode | Comfortable evening study | Low |
| Haptic feedback on Android for key actions | Makes taps feel responsive | Low |
| Month view in the booking calendar | Easier long-term planning | Low |

### Learning and the AI tutor

| Enhancement | Why | Priority |
| --- | --- | --- |
| Quiz mode after each explanation (score feeds XP) | Checks understanding, not just reading | High |
| Remember the learner's name across sessions | Feels more personal | High |
| Tamil Wikipedia (`ta.wikipedia.org`) and Tamil voice | Answers in the learner's language | Medium |
| Age-appropriate simplification by class level | Class 5 and Class 12 need different explanations | Medium |
| More lesson videos per subject | Richer classroom demo | Medium |
| Cache Wikipedia articles for offline reading | Works on poor connections | Low |

### Platform and engineering

| Enhancement | Why | Priority |
| --- | --- | --- |
| Continuous integration (GitHub Actions: typecheck, lint, tests on every push) | Catches problems before they reach the demo | High |
| Unit tests for the rules in `src/features/*/rules.ts` | Fast checks for booking and review logic | High |
| Remove unused template packages (`expo-device`, `expo-web-browser`) | Smaller install | Medium |
| Real voice input on Android via a development build | Expo Go has no speech-recognition module | Medium |
| Error monitoring and basic analytics | Find crashes and see which flows people use | Low |
| Real backend: accounts, database, payments, live video, push notifications | Needed beyond the demo (see [TECH_STACK.md](TECH_STACK.md#planned-real-backend-phase-3-not-built-yet)) | Phase 3 |

### Quality

| Enhancement | Why | Priority |
| --- | --- | --- |
| Screen-reader walkthrough on Android (TalkBack) | Confirms labels and focus order on a real device | High |
| Performance check on a low-end Android phone | The demo laptop and phones vary | Medium |
| Visual regression screenshots in CI | Detects unintended UI changes | Low |
