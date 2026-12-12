# User flows

Step-by-step journeys for each role, the edge cases the app handles, and the best order to show them in a demo. Diagrams use Mermaid, which GitHub renders automatically. The feature list is in [FEATURES.md](FEATURES.md).

## App map

```mermaid
flowchart TD
    W["Welcome"] -->|Get Started| R["Choose role"]
    R -->|Parent / Student / Tutor| P["Create profile"]
    P -->|Save Profile| H["Home - role dashboard"]
    H --> FT["Find a Tutor"]
    H --> BK["Bookings tab"]
    H --> CH["Chat tab"]
    H --> PR["Profile tab"]
    H --> PG["Learning Progress"]
    H --> EX["Explore More"]
    FT --> TD["Tutor profile: About, Reviews, Slots"]
    TD --> BOOK["Book a Session and Pay - demo"]
    BOOK --> OK["Session Confirmed"]
    OK --> CLS["Demo classroom + live tutor"]
    OK --> BK
    BK --> CLS
    CLS -->|Finish class| RV["Rate and Review"]
    RV --> TD
    EX --> LRN["Subject learning page - Wikipedia"]
    LRN --> FT
    CH --> TH["Conversation"]
    PR -->|Reset Demo Data| W
```

## Parent flows

### P1. First-time sign up

1. Open the app. First run always shows the welcome screen.
2. Tap **Get Started**; the role choices appear.
3. Tap **I am a Parent**, then **Continue as Parent**.
4. Check the pre-filled profile (name, child's class, subjects, location). Optionally **Add photo**.
5. Tap **Save Profile**. The **Parent dashboard** opens with "Hello, Parent!".

### P2. Find and book a tutor

```mermaid
flowchart LR
    A["Home"] --> B["Find a Tutor"]
    B --> C["Search subject + Class and Mode filters"]
    C --> D["Tap Priya Sharma"]
    D --> E["About / Reviews / Slots"]
    E --> F["Book Session"]
    F --> G["Pick date and time"]
    G --> H["Pick Online or Home Visit"]
    H --> I["Pay and Confirm - demo"]
    I --> J{"Slot still free?"}
    J -->|Yes| K["Session Confirmed"]
    J -->|No| L["Message: pick another time"]
    L --> G
```

1. **Home → Find a Tutor**.
2. Type a subject (for example "Mathematics"), then combine **Class** and **Mode** filters. **Reset filters** clears them.
3. Open **Priya Sharma**: 4.8 (120 reviews), B.Sc Mathematics, Online and Home Visit, 5 km away.
4. Check **About**, **Reviews** and **Slots**.
5. Tap **Book Session**, choose a date and time, choose **Online**, check the INR price and the **Demo payment** label.
6. Tap **Pay & Confirm**. **Session Confirmed!** appears with **Go to My Bookings** and **Open demo classroom**.

### P3. Join the class and talk with the tutor

```mermaid
sequenceDiagram
    actor L as Learner
    participant A as TutorNest app
    participant W as Wikipedia
    L->>A: Tap Start talking with Priya
    A-->>L: Hi, I am Priya, your tutor. What should I call you? (spoken)
    Note over A: The mic opens only after the tutor stops speaking
    L->>A: I am Arun (voice or typed)
    A-->>L: Nice to meet you, Arun. What would you like to learn today?
    L->>A: What is a fraction?
    A->>W: Search Simple English Wikipedia
    W-->>A: Article summary
    A-->>L: Simple answer + source link
    L->>A: Tell me more
    A->>W: Article introduction
    W-->>A: More sentences
    A-->>L: Next part of the explanation, still using Arun
    L->>A: What is my name?
    A-->>L: You are Arun, of course!
```

1. From **Session Confirmed!**, **Bookings → Join class**, or **Home → Join class**, open the demo classroom.
2. Tap **Play lesson** to hear the recorded lesson for the booked subject.
3. Tap **Start talking with Priya**. The lesson pauses and Priya introduces herself.
4. Say your name, or type it if the mic isn't available.
5. Ask a lesson question, then follow-ups: *tell me more*, *give an example*, *say it more simply*.
6. Tap a **source link** to open the Wikipedia article.
7. Use the tutor’s microphone button to speak, or type in the conversation.

### P4. End the class and review

1. Tap **Finish class → End class**. The booking becomes **Completed**.
2. **Session Completed!** opens. Tap 1–5 stars, write an optional review, tap **Submit**.
3. Tap **See Priya's reviews**. Your review is at the top and the count is now 121.

### P5. Manage bookings: reschedule, cancel, complete

```mermaid
flowchart TD
    U["Upcoming booking"] --> RS["Reschedule"]
    U --> CN["Cancel"]
    U --> JN["Join class - online"]
    U --> HV["Mark home visit completed - home visit"]
    RS --> PICK["Pick a new open slot"]
    PICK --> CHK{"New slot free?"}
    CHK -->|Yes| MOVED["Booking moved, old slot released"]
    CHK -->|No| KEEP["Error shown, original slot kept"]
    CN --> CONF{"Confirm cancel?"}
    CONF -->|Yes| CANC["Cancelled, slot released, shown in history"]
    CONF -->|No| U
    JN --> DONE["Completed"]
    HV --> DONE
    DONE --> REV["Leave a review - once per booking"]
```

- **Reschedule:** Bookings → Upcoming → **Reschedule** → pick a date and time → **Confirm new time**.
- **Cancel:** **Cancel** → confirm. The booking moves to the **Completed** tab history with a *Cancelled* status.
- **Home visit:** tap the booking card to expand it → **Mark home visit completed** (demo) → review.
- **Review later:** Completed tab → **Leave a review**.

### P6. Chat with a tutor

1. **Chat** tab → open **Priya Sharma** (demo online status).
2. Type a message and send. It appears immediately.
3. Close and reopen the app (or refresh the browser). The message is still there.

### P7. Track progress and homework

1. **Home → Progress**: 87% score, weekly chart, attendance, assignments, topic mastery.
2. On the Parent dashboard, tick homework items. The "due" count updates and is saved.

### P8. Explore and learn

```mermaid
flowchart LR
    A["Explore More"] --> B["Subjects tab"]
    B --> C["Tap Mathematics"]
    C --> D{"Wikipedia reachable?"}
    D -->|Yes| E["Overview + source link"]
    D -->|No| F["Error message + Try again"]
    E --> G["Tap a starter topic or search"]
    G --> H["Topic summary + source link"]
    E --> I["Find Mathematics tutors"]
    I --> J["Find a Tutor with the subject filter"]
```

### P9. Profile and reset

- **Profile → Edit Profile** to change details or the photo.
- **Profile → Reset Demo Data → Reset** to restore the original demo and return to the welcome screen.

## Student flows

| # | Flow | Steps |
| --- | --- | --- |
| S1 | Sign up | Get Started → **I am a Student** → profile (class, subjects) → Save |
| S2 | Daily goals | Dashboard → **Today's goals** → tick goals → progress bar fills |
| S3 | XP, streak and badges | Dashboard hero shows Level 4, 1,240 XP and a 6-day streak; the **Badges** panel shows earned and locked badges |
| S4 | Homework | Dashboard → **Homework** → tick done items (saved) |
| S5 | Book and attend a class | Same as Parent flows P2 to P4 (the Bookings tab is called **My Classes**) |
| S6 | Practise with the tutor | Classroom → **Start talking with Priya** → ask questions and follow-ups |
| S7 | Progress | **My Progress** quick link → score, chart, mastery |

## Tutor flows

```mermaid
flowchart LR
    A["Tutor dashboard"] --> B["Booking requests"]
    B -->|Accept| C["Added to teaching schedule"]
    B -->|Decline| D["Request removed"]
    C --> E["Bookings tab: Teaching Schedule"]
    A --> F["My students: progress bars"]
    A --> G["Weekly earnings chart"]
    A --> H["Messages"]
    A --> I["My Profile"]
```

| # | Flow | Steps |
| --- | --- | --- |
| T1 | Sign up | Get Started → **I am a Tutor** → profile (qualification, subjects) → Save |
| T2 | Review the day | Dashboard: demo earnings, payout, rating, sessions, response rate, repeat students |
| T3 | Handle requests | **Booking requests** → **Accept** (joins the schedule) or **Decline** |
| T4 | Teaching schedule | **Bookings** tab → Teaching Schedule (seeded and accepted sessions) |
| T5 | Students | **My students** panel with progress and session counts |
| T6 | Messages and profile | Quick links **Messages** and **My Profile** |

## Edge and error flows

| Situation | What the app does |
| --- | --- |
| Microphone permission denied | Banner explains it; a text box lets the learner type; the conversation continues |
| Browser has no speech recognition (or Android Expo Go) | Typing mode with a tip to use the keyboard's 🎤 key |
| Browser blocks the tutor's voice | **Enable sound** button replays the last reply |
| Lesson video waits for playback | Tap **Play lesson** to start with sound |
| Wikipedia offline or rate-limited | Honest message ("I won't guess") and **Try again**; no source link shown |
| Topic not found or ambiguous | Tutor asks to rephrase; Explore shows "No articles found" |
| Slot booked or passed while choosing | Booking or reschedule is refused with a clear message; the original slot stays reserved |
| Double tap on Pay & Confirm or Submit | Only one booking or review is created |
| Second review for the same session | Not allowed; shows the existing rating |
| Storage can't be read | "We couldn't open your demo data" with **Try again** |
| Photo permission denied or image too large | Message shown; the default avatar is kept |

## Recommended presentation order (about 5 minutes)

1. **Welcome → Get Started → Parent → Save Profile** (show the logo, the role choice and the animated dashboard).
2. **Find a Tutor:** filter by Class and Mode → **Priya Sharma** → Reviews tab.
3. **Book a Session:** calendar → time → Online → **Pay & Confirm** (point out the Demo payment label) → **Session Confirmed!**
4. **Open demo classroom → Play lesson → Start talking with Priya**. Say your name, ask "What is a fraction?" and "Tell me more", then open the source link.
5. **Finish class → Rate & Review** → 5 stars → Submit → show the review on Priya's profile.
6. **Bookings:** Reschedule and Cancel (with confirmation).
7. **Chat:** send a message, refresh, it's still there.
8. **Progress:** 87% score, chart.
9. **Explore More → Mathematics:** Wikipedia summary with source link → **Find Mathematics tutors**.
10. **Profile → Reset Demo Data:** sign up as **Student**, then **Tutor**, to show the other dashboards (accept a booking request).
