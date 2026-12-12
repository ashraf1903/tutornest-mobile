# Asset Credits

Every bundled asset is original artwork created for TutorNest and can be regenerated from the scripts in `scripts/`. No third-party images, photos or video are bundled.

| Asset | Path | Source | License |
| --- | --- | --- | --- |
| TutorNest logo (house, graduation cap, open book) | `assets/brand/logo.png`, `assets/brand/logo.svg`, `presentation/logo.png` | Original SVG in `scripts/assets-svg.mjs` | Original work for this project (CC0 1.0) |
| App icon, adaptive icon, splash, favicon | `assets/images/*` | Rendered from the logo by `scripts/generate-assets.mjs` | Original work (CC0 1.0) |
| Tutor and family portraits (fictional illustrated people) | `assets/portraits/*.png` | Original flat SVG illustrations in `scripts/assets-svg.mjs` | Original work (CC0 1.0) |
| Whiteboard lesson clip "Adding Fractions" + poster | `assets/lessons/fractions-lesson.mp4`, `assets/lessons/fractions-poster.jpg` | Generated frame by frame by `scripts/generate-lesson.py` (Pillow + ffmpeg) | Original work (CC0 1.0) |
| Lesson narration (voice track in the lesson clip) | `assets/lessons/fractions-lesson.mp4` | Synthesised by `scripts/narrate-lesson.py` with ffmpeg's built-in CMU Flite voice (`slt`) | Flite is free software (BSD-style license); the narration script is original (CC0 1.0) |
| Recorded Science, Tamil, English, Computer Science, and Social Studies lessons | Videos and posters in `assets/lessons/` | Original slides and scripts rendered by `scripts/generate-subject-lessons.py` with Google Translate text-to-speech. The app credits the topic references alongside each recording. | Original lesson text and slides |
| Tutor speech at runtime | Device text-to-speech via `expo-speech` | Android / browser voices | Provided by the device |
| Tutor answers and Explore content | Fetched at runtime from Wikipedia and Simple English Wikipedia; never bundled | https://wikipedia.org | CC BY-SA 4.0, with source links shown in the app |
| Icons | `lucide-react-native` package | https://lucide.dev | ISC License |
| Fonts | System fonts (Inter / Segoe UI / Roboto fallback stack) | Device or OS | Not bundled |

The reference images `IMG-20261206-WA0013.jpg` (logo) and `IMG-20261206-WA0014.jpg` (two-row layout) were not available in the build environment, so the logo was drawn as an original house + graduation cap + open book mark. If you want to use the supplied logo instead, replace `assets/brand/logo.png` (1024 × 1024 PNG) and rerun `npm run presentation`.

All names, reviews, chats, bookings and progress figures are fictional demo data.
