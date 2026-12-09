# Installation guide

This guide lists everything TutorNest needs, how to install it on Windows, and how to run the app on an Android phone and in a laptop browser. If a step fails, look up the exact error message in [TROUBLESHOOTING.md](TROUBLESHOOTING.md).

## 1. What you need

### Required

| Tool | Version | Why it's needed | How to install (PowerShell) |
| --- | --- | --- | --- |
| Windows 10 or 11 | — | The commands in this guide are for Windows PowerShell | — |
| Git | Any recent version | Clone the project and push to GitHub | `winget install --id Git.Git --exact` |
| Node.js (includes npm) | LTS. Built and tested with Node 22 | Runs Expo, Metro (the bundler) and npm | `winget install --id OpenJS.NodeJS.LTS --exact` |
| Expo Go (Android phone) | A version that supports **Expo SDK 58** | Opens the app on the phone without building an APK | Google Play → "Expo Go" |
| Chrome or Edge | Recent | Runs the web version; voice input (speech recognition) works only in these browsers | Usually already installed |

After installing, close PowerShell and open a new window so the tools are on `PATH`. Check them:

```powershell
git --version
```

```powershell
node --version
```

```powershell
npm.cmd --version
```

> Use `npm.cmd` and `npx.cmd` in PowerShell. Plain `npm` can be blocked by PowerShell's script policy (see [TROUBLESHOOTING.md](TROUBLESHOOTING.md#npm--file-npmps1-cannot-be-loaded-because-running-scripts-is-disabled)).

### Optional (only for some tasks)

| Tool | Needed for | How to install |
| --- | --- | --- |
| Android Studio + emulator | Running on an emulator instead of a phone | https://developer.android.com/studio |
| Playwright Chromium | Running the automated tests, capturing screenshots, rebuilding the presentation board | `npx.cmd playwright install chromium` (inside the project) |
| Python 3 + Pillow | Regenerating the lesson video frames (`npm run assets`) | `winget install --id Python.Python.3.12 --exact`, then `pip install pillow` |
| ffmpeg (with libflite) | Regenerating the lesson video and its narration (`npm run assets`) | `winget install --id Gyan.FFmpeg --exact` |
| An Expo account | `--tunnel` mode without ngrok | https://expo.dev/signup (free) |

You don't need Python or ffmpeg to run the app. The generated video and images are already in `assets/`.

## 2. Get the project

**Option A: from GitHub**

```powershell
Set-Location 'C:\Users\<you>\Documents'
```

```powershell
git clone https://github.com/ashraf1903/tutornest-mobile.git
```

```powershell
Set-Location '.\tutornest-mobile'
```

**Option B: from the ZIP** (`tutornest-mobile-source.zip` in Downloads)

```powershell
Set-Location 'C:\Users\<you>\Documents\ChatGPT\ai teacher'
```

```powershell
Expand-Archive -LiteralPath "$env:USERPROFILE\Downloads\tutornest-mobile-source.zip" -DestinationPath . -Force
```

```powershell
Set-Location '.\tutornest-mobile'
```

## 3. Install the project packages

```powershell
npm.cmd install
```

The first install downloads about 830 packages and can take 5–20 minutes on a slow connection. Later installs reuse npm's cache:

```powershell
npm.cmd install --prefer-offline --no-audit --no-fund
```

Do **not** run `npm audit fix --force`. It upgrades packages beyond the versions Expo SDK 58 supports and breaks the app.

### What gets installed (from `package.json`)

| Package | Used for |
| --- | --- |
| `expo` ~58, `expo-router` | App platform and file-based navigation (`src/app/`) |
| `react` 19.3, `react-native` 0.88, `react-native-web` | UI on Android and in the browser |
| `react-native-reanimated` 4.7, `react-native-worklets` | All animations |
| `react-native-svg`, `lucide-react-native` | Charts, score rings and icons |
| `expo-linear-gradient`, `expo-image` | Gradient backgrounds and fast images |
| `@react-native-async-storage/async-storage` | Saving demo data on the device |
| `expo-image-picker`, `expo-file-system` | Choosing a profile photo and keeping it after restart |
| `expo-video` | Lesson video in the demo classroom |
| `expo-speech` | Tutor voice (text-to-speech) |
| `react-native-safe-area-context`, `react-native-screens`, `react-native-gesture-handler` | Navigation and safe screen edges |
| `typescript`, `eslint`, `eslint-config-expo` (dev) | Type checking and linting |
| `@playwright/test` (dev) | End-to-end tests, screenshots and the board |

All Expo packages are versions that Expo Go supports, so no custom build is needed.

## 4. Run the app

Start the development server and keep this PowerShell window open:

```powershell
npx.cmd expo start --go --max-workers 1
```

`--max-workers 1` keeps memory use low on laptops with limited RAM. It prevents the *"Fatal process out of memory"* crash.

### On a laptop (browser)

Press `w` in the PowerShell window, or open http://localhost:8081 in Chrome or Edge.

- Maximise the window to see the laptop layout (left sidebar, multi-column dashboards).
- Make the window narrow, or press `F12` then `Ctrl+Shift+M`, to see the phone layout.

### On an Android phone (Expo Go)

1. Connect the phone and laptop to the **same network**. Office Wi-Fi often blocks this, so a **phone hotspot** is the most reliable option: turn on the hotspot and connect the laptop to it.
2. Open Expo Go → **Scan QR code** → scan the QR code shown in PowerShell.
3. The first load bundles the whole app and can take several minutes on a slow laptop. Later loads are much faster.
4. If Windows Firewall asks about Node.js, click **Allow access**.

If the phone still can't connect, see [Phone connection](TROUBLESHOOTING.md#phone-connection-problems).

## 5. Update to a new version from a ZIP

1. Stop the server (`Ctrl+C`), then close that PowerShell window and any VS Code or File Explorer window open inside the project folder.
2. Find the newest ZIP and check its size against the one you were sent:

```powershell
$zip = Get-ChildItem "$env:USERPROFILE\Downloads\tutornest-mobile-source*.zip" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
```

```powershell
$zip | Select-Object Name, Length
```

3. Extract over the existing folder. `node_modules` is kept, so no full reinstall is needed:

```powershell
Expand-Archive -LiteralPath $zip.FullName -DestinationPath . -Force
```

4. Install any new packages and start again:

```powershell
npm.cmd install --prefer-offline --no-audit --no-fund
```

```powershell
npx.cmd expo start --go --max-workers 1
```

When the data format changes (a new `SNAPSHOT_VERSION`), the app resets its demo data automatically on first launch.

## 6. Quality checks and tests (optional)

```powershell
npm.cmd run typecheck
```

```powershell
npm.cmd run lint
```

```powershell
npx.cmd expo-doctor@latest
```

End-to-end tests run against the production web build:

```powershell
npx.cmd playwright install chromium
```

```powershell
npx.cmd expo export -p web
```

```powershell
npm.cmd run test:e2e
```

The tests use a fake speaker, a fake microphone and mocked Wikipedia responses, so they don't need a mic or internet access to Wikipedia.

## 7. Rebuild the presentation board (optional)

```powershell
npx.cmd expo export -p web
```

```powershell
npm.cmd run presentation
```

This captures the 12 screens and writes `presentation/tutornest-workflow-board.png` and `.html`.

## 8. Regenerate the artwork and lesson video (optional)

Needs Python with Pillow and ffmpeg built with libflite:

```powershell
npm.cmd run assets
```
