# Tech stack — frontend, "backend" and packages

## In one minute

- **Frontend:** one codebase built with **Expo SDK 58 + React Native 0.88 + TypeScript (strict)**. It runs on **Android** through Expo Go and in a **laptop browser** through React Native Web. Navigation uses **Expo Router** (file-based routes in `src/app/`), and animations use **Reanimated 4**.
- **Backend:** **there is no backend server yet.** TutorNest is a *local-first demo*:
  - All app data (profile, bookings, chat, reviews, dashboards) is stored **on the device** with **AsyncStorage**, as one versioned JSON snapshot.
  - The rules a server would normally enforce (slot availability, rescheduling, cancellation, one review per session) run **inside the app** in `src/features/*/rules.ts`.
  - The only online service is the public **Wikipedia API**, used for the live tutor's answers and the Explore learning pages. No API key, no login.
  - The tutor's voice uses the device's **text-to-speech**, and voice input uses the browser's **Web Speech API** (Chrome/Edge).
- **Why no backend:** the brief asked for an app that "starts with seeded data and requires zero service credentials" for a college demo. A real backend (accounts, payments, live video, real-time chat) is planned for Phase 3 (see the table at the end and [ROADMAP.md](ROADMAP.md)).

## Architecture

```mermaid
flowchart TB
    subgraph Device["Phone (Expo Go) or laptop browser"]
        UI["Screens - src/app<br/>Expo Router + React Native"]
        Comp["Shared UI - src/components<br/>theme tokens, animations"]
        Store["App store - src/features/store<br/>React Context, serialized updates"]
        Rules["Business rules - src/features/*/rules.ts<br/>booking, reschedule, cancel, reviews, chat"]
        Storage[("AsyncStorage<br/>tutornest:snapshot v2")]
        Voice["Device text-to-speech<br/>expo-speech"]
        Mic["Speech recognition<br/>Web Speech API in Chrome/Edge"]
        Media["Photo picker + file system<br/>lesson video player"]
    end
    Wiki[("Wikipedia REST and Action API<br/>Simple English first, then English")]

    UI --> Comp
    UI --> Store
    Store --> Rules
    Store <--> Storage
    UI --> Voice
    UI --> Mic
    UI --> Media
    UI -- "tutor answers, Explore pages" --> Wiki
```

## Frontend stack

| Layer | Technology | Version | Why we chose it |
| --- | --- | --- | --- |
| App platform | Expo (managed workflow) | SDK 58 | Runs on a real Android phone through Expo Go with no Android Studio or APK build, which suits a college demo |
| UI framework | React Native + React | 0.88.2 / 19.3 | One codebase for Android and web, with native performance on the phone |
| Web support | React Native Web + React DOM | 0.21 / 19.3 | The same screens run in a laptop browser for testing, demos and screenshots |
| Language | TypeScript (strict) | 6.0 | Catches mistakes at compile time; typed records for profiles, slots, bookings and more |
| Navigation | Expo Router | 58 | File-based routes in `src/app/`, deep links, a stack plus tabs (bottom bar on phones, left sidebar on laptops) |
| Styling | React Native `StyleSheet` + theme tokens (`src/theme`) | — | No extra CSS library; one place for colours, spacing, type and radii keeps the design consistent |
| Animations | React Native Reanimated + Worklets | 4.7 / 0.13 | Smooth 60 fps animations that run off the JS thread; supported in Expo Go; respects "Reduce motion" |
| Icons and charts | lucide-react-native + react-native-svg | 1.89 / 15.16 | Clean, consistent icons; SVG score rings |
| State | React Context store (`AppStoreProvider`) | — | Small app, so no Redux needed; a single queue serializes every update so writes never race |
| Compiler | React Compiler (enabled in `app.json`) | — | Automatic memoisation, so fewer manual `useMemo` / `useCallback` calls |
| JS engine on Android | Hermes | bundled | Fast startup on Android (default in Expo) |

## "Backend" today: data and services

| Concern | How the demo handles it now | Where in the code |
| --- | --- | --- |
| Database | One JSON **snapshot** in AsyncStorage (key `tutornest:snapshot`, version 2). On web this is `localStorage`; on Android it's native storage | `src/storage/snapshot.ts` |
| Seed data | Fictional tutors, slots, bookings, chats, reviews, progress and dashboards, generated relative to the first-launch date (Asia/Kolkata) | `src/data/seed.ts` |
| API / business logic | Pure TypeScript functions: slot validation, booking, reschedule (keeps the old slot if the new one fails), cancel (releases the slot), one review per booking, chat, dashboard toggles | `src/features/*/rules.ts` |
| Consistency | Every change is computed, **saved first**, then shown. If the save fails, nothing changes and an error is shown. Duplicate taps are ignored | `src/features/store/AppStore.tsx` |
| Authentication | None. The role (Parent, Student or Tutor) is chosen on the device | `src/app/(onboarding)` |
| Payments | Demo only. No card or UPI details are collected | `src/app/book/[tutorId].tsx` |
| Live class | Bundled lesson video plus simulated mic and camera controls | `src/app/classroom/[bookingId].tsx` |
| AI tutor | Rule-based dialogue (name, memory, follow-ups) plus **Wikipedia** for facts, with source links | `src/features/tutor/*`, `src/features/learn/wikipedia.ts` |
| External API | Wikipedia REST (`/api/rest_v1/page/summary`, `/w/rest.php/v1/search/page`) and Action API (`/w/api.php`) | `src/features/learn/wikipedia.ts` |
| File storage | Profile photos are copied into the app's document folder (Android) or stored as a small data URI (web) | `src/features/profile/photo*.ts` |

## Packages and why we use them

### Used directly by our code

| Package | Version | What it does | Why we use it | Used in |
| --- | --- | --- | --- | --- |
| `expo` | ~58.1 | Expo SDK runtime and CLI | Base of the whole app; `npx expo start` runs it | everywhere |
| `expo-router` | ~58.0 | File-based navigation | Every file in `src/app/` is a screen; stack and tabs layouts | `src/app/**`, `AppHeader.tsx` |
| `react` | 19.3.0 | UI library | Components, hooks, context store | everywhere |
| `react-native` | 0.88.2 | Native UI primitives | `View`, `Text`, `Pressable`, `StyleSheet`, `Modal` and more | everywhere |
| `react-native-reanimated` | 4.7.1 | Animation engine | Staggered reveals, press-scale, sliding tabs, growing bars, pop-ins, chat bubble entrances | `src/components/motion.tsx`, dashboards, chat, tutor panel |
| `react-native-safe-area-context` | ~5.11 | Notch and status-bar safe areas | Keeps headers and footers clear of phone notches | `Screen.tsx`, `welcome.tsx`, chat |
| `react-native-svg` | 15.16.0 | SVG drawing | Animated performance and score rings | `progress.tsx`, `RoleHero.tsx` |
| `lucide-react-native` | ^1.89 | Icon set | Clear, consistent icons with labels (tabs, buttons, cards) | 27 files |
| `expo-linear-gradient` | ~58.0 | Gradient views | Purple hero cards, buttons and soft screen backgrounds | `Screen.tsx`, `Button.tsx`, dashboards |
| `expo-image` | ~58.0 | Fast, cached images | Tutor portraits, logo, Wikipedia thumbnails | `Avatar.tsx`, `Logo.tsx`, learn page |
| `@react-native-async-storage/async-storage` | 2.2.0 | Key-value storage | Saves the demo data snapshot so changes survive a restart | `src/storage/snapshot.ts` |
| `expo-image-picker` | ~58.0 | Choose a photo from the gallery | "Add photo" on the profile screen | `src/features/profile/photo*.ts` |
| `expo-file-system` | ~58.0 | Read and write files | Copies the chosen photo into app storage so it isn't lost after restart (Android) | `src/features/profile/photo.ts` |
| `expo-video` | ~58.0 | Video player | Plays the narrated lesson in the demo classroom | `src/app/classroom/[bookingId].tsx` |
| `expo-speech` | ~58.0 | Text-to-speech | The tutor speaks its replies (Android voice or browser voice) | `src/features/tutor/voice.ts` |
| `expo-splash-screen` | ~58.0 | Splash screen control | Keeps the splash visible until stored data has loaded | `src/app/_layout.tsx` |
| `expo-status-bar` | ~58.0 | Status bar style | Dark status-bar icons on the light purple background | `src/app/_layout.tsx` |

### Needed behind the scenes (not imported by our code, but required)

| Package | Why it's required |
| --- | --- |
| `react-dom`, `react-native-web` | Render the app in the browser (`w` / localhost:8081) |
| `react-native-screens` | Native screen containers used by Expo Router's stack and tabs |
| `react-native-gesture-handler` | Touch gestures for navigation (Expo Router peer dependency) |
| `react-native-worklets` | Required by Reanimated 4 to run animations off the JS thread |
| `expo-constants`, `expo-linking` | Required by Expo Router (app config, deep links) |
| `expo-font` | Font loading used by the Expo SDK |
| `expo-system-ui` | Applies `userInterfaceStyle` and the root background colour on Android |

### Came with the Expo template, not used yet

| Package | Note |
| --- | --- |
| `@expo/ui`, `expo-symbols`, `expo-glass-effect` | Optional Expo Router features (native tabs, SF Symbols, iOS glass). Not used because we use JS tabs that work the same on Android and web |
| `expo-device`, `expo-web-browser` | Template leftovers. Safe to remove in a later cleanup (`npm uninstall expo-device expo-web-browser`) |

### Development and testing packages

| Package | Why we use it |
| --- | --- |
| `typescript` ~6.0, `@types/react`, `@types/node` | Strict type checking (`npm run typecheck`); Node types for the Playwright config |
| `eslint` 9 + `eslint-config-expo` | Linting with Expo's rules, including React Hooks and React Compiler checks (`npm run lint`) |
| `@playwright/test` | 37 end-to-end tests on phone and laptop sizes, screenshot capture and the presentation board |

## Tools outside `package.json`

| Tool | Used for |
| --- | --- |
| Metro + Babel (`babel-preset-expo`) | Bundling the app for Android and web (comes with Expo) |
| Expo Go (Android) | Running the app on a phone without building an APK |
| Node.js scripts (`scripts/*.mjs`) | Generating artwork, capturing screenshots, building the board, serving the web build |
| Python + Pillow, ffmpeg (flite voice) | Generating the original whiteboard lesson video and its narration |
| Wikipedia (public API) | Facts for the tutor and Explore (CC BY-SA 4.0 text) |

## Where each layer lives

| Folder | Layer |
| --- | --- |
| `src/app/` | Screens and navigation (routes only) |
| `src/components/` | Reusable UI: buttons, cards, inputs, charts, dialogs, motion helpers |
| `src/features/` | Feature logic and feature UI: bookings, chat, profile, reviews, schedule, tutors, tutor (voice AI), learn (Wikipedia), dashboard, store |
| `src/data/` | Typed records, seed fixtures, asset registry |
| `src/storage/` | Versioned AsyncStorage snapshot |
| `src/theme/` | Colours, spacing, typography, radii, shadows |
| `tests/` | Playwright end-to-end tests and test fakes |
| `scripts/` | Asset generation, screenshots, board builder, static server |

## Planned real backend (Phase 3, not built yet)

| Need | Today | Suggested backend option |
| --- | --- | --- |
| Accounts and login | Role picked on the device | Supabase Auth or Firebase Auth (phone OTP suits India), or a custom JWT API |
| Database | AsyncStorage snapshot | PostgreSQL (Supabase or a Node.js API with Prisma) |
| Booking API | In-app rules | REST or GraphQL API with database transactions so two parents can't book the same slot |
| Payments | Demo label | Razorpay (UPI, cards) with server-side verification |
| Chat | Local messages | Realtime channels (Supabase Realtime, Firebase or WebSockets) |
| Live classes | Bundled video | WebRTC video service (for example LiveKit, Daily or Agora) |
| AI tutor | Rules + Wikipedia | A server-side LLM API with retrieval from Wikipedia and the lesson content (keeps API keys off the phone) |
| Notifications | None | Expo push notifications |
| File storage | Device files | Cloud object storage (Supabase Storage or S3) |
