# TutorNest — Learn • Connect • Grow

TutorNest is a demo tutoring app built with **Expo SDK 58, React Native, Expo Router and strict TypeScript**. Android is the main target for the college demo. Expo Web is supported for browser testing and for the presentation screenshots. The layout adapts to phones and laptops: phones get a bottom tab bar, and wide screens (≥ 900 px) get a left sidebar and multi-column grids.

The app starts with seeded demo data and needs **no accounts, API keys or servers**. Everything is stored on the device in AsyncStorage.

**Try it in a browser:** https://tutornest.expo.app (phone or laptop). **Watch it:** [demo videos](#demo-videos).

![TutorNest workflow board](presentation/tutornest-workflow-board.png)

## Documentation

| Guide | What's inside |
| --- | --- |
| [Installation](docs/INSTALLATION.md) | What to install (Git, Node.js, Expo Go…), setup, running on a phone and a laptop, updating from a ZIP, tests |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Every known error message with its cause and fix (Windows, npm, Expo, phone connection, voice, Wikipedia, Git) |
| [Features](docs/FEATURES.md) | All features by area, with a feature-by-role table |
| [User flows](docs/USER_FLOWS.md) | Step-by-step journeys for Parent, Student and Tutor, edge cases, demo order (with diagrams) |
| [Tech stack](docs/TECH_STACK.md) | Frontend, the "backend" (local data + Wikipedia), every package and why it's used |
| [Enhancements](docs/ENHANCEMENTS.md) | What changed in each release and planned improvements |
| [Roadmap](docs/ROADMAP.md) | Phase 2 and 3 role flows: which flow fits which role |
| [GitHub](docs/GITHUB.md) | How to push, repository description and topics |

## Tech stack at a glance

- **Frontend:** Expo SDK 58, React Native 0.88, React 19, TypeScript (strict), Expo Router (file-based navigation), React Native Web (browser), Reanimated 4 (animations), react-native-svg and Lucide (charts and icons), Expo modules for video, speech, images and photos.
- **Backend:** none yet. This is a local-first demo: data is stored on the device with AsyncStorage, business rules run in the app (`src/features/*/rules.ts`), and the only online service is the public Wikipedia API for tutor answers and learning pages. A real backend (accounts, database, payments, live video) is planned for Phase 3.
- **Testing and tools:** Playwright end-to-end tests on phone and laptop sizes, ESLint, TypeScript, Node.js scripts, Python and ffmpeg for lesson videos.

Details and the full package list: [docs/TECH_STACK.md](docs/TECH_STACK.md).

## Deliverables

| File | What it is |
| --- | --- |
| `presentation/tutornest-workflow-board.png` | 4800 × 3200 board, 6 phones per row |
| `presentation/tutornest-workflow-board.html` | Same board as HTML (relative paths to `screens/` and `logo.png`) |
| `presentation/screens/*.png` | The 12 screens captured from Expo Web at 390 × 844, 2× density |
| `presentation/videos/*.mp4` | Silent demo videos with captions, one per flow, plus `00-full-demo.mp4` |

## Demo videos

Recorded from Expo Web with captions for each step (no sound). Phone videos are 780 × 1688; the laptop video is 1366 × 820.

| Video | What it shows |
| --- | --- |
| [00-full-demo.mp4](presentation/videos/00-full-demo.mp4) | Videos 01–12 joined into one walkthrough |
| [01-parent-signup-dashboard.mp4](presentation/videos/01-parent-signup-dashboard.mp4) | Get Started, choose Parent, save the profile, Parent dashboard, tick homework |
| [02-find-and-book-tutor.mp4](presentation/videos/02-find-and-book-tutor.mp4) | Search and filters, Priya's About / Reviews / Slots, book and demo-pay, Session Confirmed |
| [03-classroom-voice-tutor.mp4](presentation/videos/03-classroom-voice-tutor.mp4) | Join class, Play lesson, talk with Priya (name, "What is a fraction?", follow-ups) with Wikipedia sources, Finish class |
| [04-subject-lessons.mp4](presentation/videos/04-subject-lessons.mp4) | Book Tamil with Divya Natarajan and play the narrated உயிரெழுத்துகள் (vowels) lesson |
| [05-rate-and-review.mp4](presentation/videos/05-rate-and-review.mp4) | Rate 5 stars, write a review, see it on Priya's profile (121 reviews) |
| [06-manage-bookings.mp4](presentation/videos/06-manage-bookings.mp4) | Reschedule, cancel with confirmation, complete a home visit, booking history |
| [07-chat.mp4](presentation/videos/07-chat.mp4) | Send a message to Priya; it is still there after a refresh |
| [08-progress.mp4](presentation/videos/08-progress.mp4) | 87% score, weekly chart, attendance, assignments, topic mastery |
| [09-explore-and-learn.mp4](presentation/videos/09-explore-and-learn.mp4) | Tamil Nadu curriculum by class and group, Class 7 Science from Wikipedia with practice topics, search, Find tutors |
| [10-student-dashboard.mp4](presentation/videos/10-student-dashboard.mp4) | Student sign-up, XP and streak, today's goals, badges, My Classes |
| [11-tutor-dashboard.mp4](presentation/videos/11-tutor-dashboard.mp4) | Tutor sign-up, earnings, accept and decline requests, students, teaching schedule |
| [12-profile-and-reset.mp4](presentation/videos/12-profile-and-reset.mp4) | Edit the profile, Reset Demo Data with confirmation |
| [13-laptop-layout.mp4](presentation/videos/13-laptop-layout.mp4) | Sidebar navigation and multi-column grids on a wide screen |

## Windows setup (PowerShell)

Install the tools once (skip any you already have), then open a new PowerShell window:

```powershell
winget install --id Git.Git --exact
winget install --id OpenJS.NodeJS.LTS --exact
```

Clone the project and install its dependencies:

```powershell
git clone https://github.com/ashraf1903/tutornest-mobile.git
Set-Location .\tutornest-mobile
npm.cmd install
```

## Run on Android (Expo Go)

1. Install or update **Expo Go** from Google Play. The phone and PC must be on the same Wi-Fi network.
2. Start the dev server:

   ```powershell
   npx.cmd expo start --go
   ```

3. In Expo Go, tap **Scan QR code** and scan the QR code shown in PowerShell.
4. If the phone can't connect, press `Ctrl+C` and use a tunnel:

   ```powershell
   npx.cmd expo start --go --tunnel
   ```

If you use an Android emulator (Android Studio), run `npx.cmd expo start --android` instead.

## Run in a browser (phone or laptop layout)

```powershell
npx.cmd expo start --web
```

This opens http://localhost:8081. Resize the window, or use the browser's device toolbar, to switch between the phone and laptop layouts.

## Checks

```powershell
npm.cmd run typecheck
npm.cmd run lint
npx.cmd expo-doctor@latest
npx.cmd playwright install chromium
npx.cmd expo export -p web
npm.cmd run test:e2e
```

The smoke tests run against the web export in `dist/` on port 8091. The live-tutor and Explore tests use a fake speaker, a fake microphone and mocked Wikipedia responses, so they run offline. They cover the Get Started reveal, the full name exchange and follow-up journey, the mic-denied and no-recognition typing fallbacks, the blocked-sound **Enable sound** button, Wikipedia outages and rate limits, and onboarding, profile validation, search and filters, booking (including a double-tap guard), the classroom, reviews, rescheduling, cancellation, home-visit completion, chat persistence after refresh, subject-linked search, progress, role dashboards, Reset Demo Data, and the phone and laptop layouts.

## Regenerate the presentation board

```powershell
npx.cmd expo export -p web
npm.cmd run presentation
```

`npm run presentation` serves `dist/`, walks the Parent flow in Playwright at 390 × 844 (2×), saves `presentation/screens/*.png`, then builds `presentation/tutornest-workflow-board.html` and renders `presentation/tutornest-workflow-board.png` (4800 × 3200). To capture from a running dev server instead, run `$env:APP_URL="http://localhost:8081"; npm.cmd run screenshots` and then `npm.cmd run board`.

The original artwork can be regenerated with `npm.cmd run assets` (requires Python with Pillow, plus ffmpeg).

## Record the demo videos

```powershell
npx.cmd expo export -p web
npm.cmd run videos
```

`npm run videos` serves `dist/`, plays each flow in Playwright (a fake speaker and microphone stand in for the voice tutor; Wikipedia answers are live), and saves `presentation/videos/*.mp4`. It needs ffmpeg on `PATH`, or `$env:FFMPEG` set to `ffmpeg.exe`. Record only some videos with `npm.cmd run videos -- 03 08`. If Playwright's Chromium isn't installed, set `$env:CHROMIUM_PATH` to a Chromium-based browser such as `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`.

## Publish: web link and Android APK

The web app is hosted on EAS Hosting at https://tutornest.expo.app. To publish a new version (Expo account `ashraf.19`):

```powershell
npx.cmd expo export -p web
npx.cmd eas-cli@latest deploy --prod
```

To build an installable Android APK in the cloud (the `preview` profile in `eas.json`), then share the download link that EAS prints:

```powershell
npx.cmd eas-cli@latest build -p android --profile preview
```

## College demo walkthrough (about 5 minutes)

1. **Sign Up / Choose Role**: tap **Get Started**, choose **I am a Parent**, then **Continue as Parent**.
2. **Set Up Profile**: the demo details are pre-filled. Tap **Add photo** to pick a picture (on Android it is copied into app storage, so it survives a restart). Tap **Save Profile**.
3. **Home**: shows *Hello, Parent!*, the next class, quick links (Find a Tutor, My Bookings, Messages, Progress) and **Explore More**.
4. **Find a Tutor**: type a subject, then combine the Class and Mode filters. **Reset filters** clears them.
5. **Priya Sharma**: 4.8 (120 reviews), B.Sc Mathematics, Online and Home Visit, 5 km away. Show the About, Reviews and Slots tabs.
6. **Book Session**: choose a date and time, pick **Online**, then **Pay & Confirm** (a demo payment that collects no card details). You'll see *Session Confirmed!*
7. **Open demo classroom**: tap **Play lesson** to hear the recorded narration for the booked subject. Then tap **Start talking with Priya**, say or type your name, and ask “What is a fraction?”, followed by “Tell me more” and “Give me an example”. Open the Wikipedia source link, then tap **Finish class** and confirm.
8. **Rate & Review**: *Session Completed!* Tap 5 stars, write a review and tap **Submit**. Then **See Priya's reviews** to show it on her profile (121 reviews).
9. **Bookings**: on **Upcoming**, show **Reschedule** (calendar of open slots) and **Cancel** (asks for confirmation). On **Completed**, cancelled sessions show a *Cancelled* status, and completed ones offer **Leave a review**.
10. **Chat**: open Priya, send a message, refresh or restart the app, and the message is still there.
11. **Progress**: 87% performance score, a purple weekly bar chart, Attendance, Assignments and Topic Mastery.
12. **Explore More**: tap **Mathematics** to see the Wikipedia overview and source link, tap the **Fraction** topic, search a topic, then tap **Find Mathematics tutors** to open Find a Tutor with that filter applied.
13. **Profile → Reset Demo Data**: confirm, and the app returns to the welcome screen with the original demo data, ready to present again.

Optional: reset, then sign up as a **Student** (learner dashboard) or a **Tutor** (teaching dashboard with a seeded upcoming session).

## Role dashboards and animations

- **Parent dashboard:** child summary with an animated 87% score ring, attendance, homework due and streak; the next class; count-up stats (classes, hours, demo spend, rating); a weekly study-time chart; a homework checklist; subject scores; a recent-activity timeline; and top tutors.
- **Student dashboard:** XP level with an animated progress bar, a day streak, today's goals checklist, homework, badges (earned and locked), study minutes and subject bars.
- **Tutor dashboard:** demo earnings and payout, response and repeat-student rates, booking requests to accept or decline (accepted ones join the teaching schedule), upcoming sessions, weekly earnings and a student progress list.
- Homework, goals and request decisions are saved on the device and survive a restart.
- **Motion:** sections and list items stagger in, buttons and cards shrink slightly when pressed, numbers count up, bars and rings fill, segmented tabs slide, chat bubbles slide in, the mic pulses while listening, loading uses shimmer skeletons, and success screens pop in. Animations follow the device's *Reduce motion* setting.
- Planned role flows for Phase 2 and 3 are in [docs/ROADMAP.md](docs/ROADMAP.md).

## Live tutor (classroom) and open-source answers

- **Lesson video sound:** tap **Play lesson** to begin the recording with narration. If you muted it, tap **Unmute**.
- **Talk with the tutor:** tap **Start talking with Priya** (the tap is what allows the browser to play the voice). The tutor introduces herself, asks your name, remembers it for the session, and answers follow-ups such as *tell me more*, *give an example*, *say it more simply* or *what's my name?* without restarting.
- **Turn-taking:** the mic only opens after the tutor finishes speaking (hands-free mode), so it doesn't pick up its own voice. Tap the mic to interrupt, or turn hands-free off.
- **Voice input:** works in Chrome and Edge on a laptop (Web Speech API). If mic access is denied or the browser has no speech recognition, a banner explains this and you type instead. **On Android (Expo Go)** the tutor speaks aloud, but Expo Go has no speech-recognition module, so you type your reply. Tap the 🎤 key on the Android keyboard to dictate.
- **Answers come from Wikipedia:** Simple English Wikipedia first (easier language), then English Wikipedia. Each answer shows a clickable source link. If Wikipedia can't be reached or is rate-limited, the tutor says so honestly instead of guessing.
- **Explore More:** each subject card opens a learning page with a Wikipedia summary, starter topics, a topic search (with loading, no-results and error states plus **Try again**) and a **Find tutors** button.
- An internet connection is needed for the Wikipedia answers and for speech recognition in Chrome. Wikipedia text is licensed CC BY-SA 4.0.

## Demo data behaviour

- **First run**: onboarding is shown first. Saving the profile opens the role's dashboard.
- **Seeded data** (fictional): 6 tutors (including Priya Sharma and Arjun Ravi), one upcoming online booking with Priya (in 2 days), one completed home-visit booking with Arjun (3 days ago, not yet reviewed), two chat threads, progress data, and two teaching sessions for the Tutor role.
- **Availability** is generated relative to the date the demo data was created, in **Asia/Kolkata** time, for 3 weeks ahead. Only future, open slots can be selected. Resetting regenerates slots from today.
- **Storage**: one versioned snapshot under the AsyncStorage key `tutornest:snapshot` (version 1). Updates are serialized, and each change is saved before the screen updates, so a failed write leaves the previous state intact. The app waits for storage to load before routing, and shows a **Try again** screen if storage can't be read.
- **Rules**: slot availability is checked on both booking and rescheduling. A failed reschedule keeps the original slot reserved. Cancelling releases the slot. Repeated taps cannot create duplicate bookings or reviews. Each completed booking allows one review.
- **Labelled as demo**: payment, classroom, online status and sample chat.
- **Future integrations** (not included): hosted backend and accounts, real payments, live multi-device video calls.

## Project structure

```
src/app/          Expo Router screens only (onboarding, tabs, tutors, book, classroom, chat, review, progress, explore)
src/components/   Shared UI (Screen, Button, Card, SlotPicker, BarChart, ConfirmDialog, …)
src/features/     Business rules and feature UI: bookings, chat, profile (photo storage), reviews, schedule (IST), tutors, store
src/data/         Typed records, seed fixtures, asset registry
src/storage/      Versioned AsyncStorage snapshot
src/theme/        Colours, spacing, typography, radii, shadows
tests/            Playwright web smoke tests
scripts/          Asset generation, screenshot capture, board builder, static server
presentation/     Generated board (PNG + HTML), screens and demo videos
```
