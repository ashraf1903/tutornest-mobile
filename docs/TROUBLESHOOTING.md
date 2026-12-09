# Troubleshooting guide

Search this page (`Ctrl+F`) for the exact error text you see. Each entry says **what you see**, **why it happens** and **how to fix it**. Commands are for Windows PowerShell unless stated otherwise. For first-time setup, see [INSTALLATION.md](INSTALLATION.md).

## Quick index

| Area | Typical symptom |
| --- | --- |
| [Terminal and Windows](#terminal-and-windows) | "is not recognized", "was unexpected at this time", "missing the terminator" |
| [ZIP files and folders](#zip-files-and-folders) | "cannot find the path", "already exists", "being used by another process" |
| [npm install](#npm-install) | very slow install, vulnerabilities warning, missing package |
| [Expo and Metro bundler](#expo-and-metro-bundler) | "out of memory", slow first bundle, port in use, white screen |
| [Phone connection problems](#phone-connection-problems) | QR scanned but nothing happens, tunnel errors, firewall |
| [In-app messages](#in-app-messages) | old data, storage error, slot already booked |
| [Voice, sound and microphone](#voice-sound-and-microphone) | no sound, mic blocked, no mic button on Android |
| [Wikipedia answers](#wikipedia-answers-tutor-and-explore) | can't reach Wikipedia, too many requests |
| [Git and GitHub](#git-and-github) | 403, rejected push, author identity unknown |
| [Tests and tools](#tests-and-tools) | Playwright browser missing, ffmpeg filter missing |

---

## Terminal and Windows

### 'Set-Location' is not recognized as an internal or external command

Also: `'Expand-Archive' is not recognized as an internal or external command` or `'.\tutornest-mobile') was unexpected at this time.`

- **Why:** you typed PowerShell commands into **Command Prompt (cmd)**. The prompt looks like `C:\...>` instead of `PS C:\...>`.
- **Fix:** open **Windows PowerShell** from the Start menu (the prompt starts with `PS`) and run the commands there. If you must use cmd, the equivalents are `cd /d "C:\path"` instead of `Set-Location`, and `if exist folder ren folder newname` instead of `Test-Path` / `Rename-Item`.

### 'tar' is not recognized / The term 'powershell' is not recognized

- **Why:** `C:\Windows\System32` is missing from your `PATH`, so Windows can't find built-in tools.
- **Fix for the current window:**

```powershell
$env:Path = "C:\Windows\System32;C:\Windows;C:\Windows\System32\WindowsPowerShell\v1.0;" + $env:Path
```

- **Permanent fix:** Start → search **"Edit the system environment variables"** → **Environment Variables…** → select **Path** → **Edit** → add `C:\Windows\System32`, `C:\Windows` and `C:\Windows\System32\WindowsPowerShell\v1.0` → OK → close and reopen all terminals.
- **Alternative for unzipping:** in File Explorer, right-click the ZIP → **Extract All…**.

### The string is missing the terminator: ".

- **Why:** a PowerShell command was wrapped inside `powershell -Command "..."`, and the nested quotes broke.
- **Fix:** if your prompt already starts with `PS`, you're in PowerShell. Run the inner command directly without the `powershell -Command` wrapper.

### npm : File npm.ps1 cannot be loaded because running scripts is disabled

- **Why:** PowerShell's execution policy blocks `npm.ps1` / `npx.ps1`.
- **Fix:** use `npm.cmd` and `npx.cmd` (all guides do). Or allow local scripts for your user once:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

### The term 'git' (or 'node', 'npm') is not recognized

- **Why:** the tool isn't installed, or the terminal was opened before installing it.
- **Fix:** install it (see [INSTALLATION.md](INSTALLATION.md#1-what-you-need)), then **close and reopen** PowerShell. If it still fails, check the `PATH` fix above.

---

## ZIP files and folders

### The system cannot find the path specified (after cd tutornest-mobile)

- **Why:** the ZIP was never extracted, or it was extracted somewhere else.
- **Fix:** check that the ZIP is in Downloads and note its exact name. Browsers save repeat downloads as `tutornest-mobile-source (1).zip`:

```powershell
Get-ChildItem "$env:USERPROFILE\Downloads\tutornest-mobile-source*.zip" | Select-Object Name, Length, LastWriteTime
```

Then extract the right file and check that a `tutornest-mobile` folder appears with `Get-ChildItem`.

### ExpandArchiveHelper : Failed to create file … already exists. Use the -Force parameter

- **Why:** you extracted into a folder that already has the project. `Expand-Archive` won't overwrite files unless told to.
- **Fix:** add `-Force`. Your `node_modules` folder is kept, because it isn't in the ZIP:

```powershell
Expand-Archive -LiteralPath $zip.FullName -DestinationPath . -Force
```

### Rename-Item : The process cannot access the file because it is being used by another process

- **Why:** something still has the project folder open: the running Expo server, a PowerShell window whose current folder is inside the project, VS Code or File Explorer.
- **Fix:**
  1. In the Expo window, press `Ctrl+C`, then **close that window**.
  2. Close VS Code and File Explorer windows showing the folder.
  3. If it still fails, stop all Node.js processes. This stops every Node program on the laptop:

```powershell
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force
```

  You usually don't need to rename at all. Extract with `-Force` instead (see the previous entry).

### The app still looks old after updating (for example, Get Started does nothing)

- **Why:** an older ZIP was extracted. Repeat downloads get names like `(1)`, `(2)`, so the newest file may not be called `tutornest-mobile-source.zip`.
- **Fix:** pick the newest ZIP by date (see [INSTALLATION.md, step 5](INSTALLATION.md#5-update-to-a-new-version-from-a-zip)) and check that the update applied. This should print a line:

```powershell
Select-String -Path '.\src\data\seed.ts' -Pattern 'SNAPSHOT_VERSION'
```

---

## npm install

### npm install takes 15–20 minutes

- **Why:** the first install downloads about 830 packages.
- **Fix:** nothing is wrong, just wait. Later installs reuse the cache:

```powershell
npm.cmd install --prefer-offline --no-audit --no-fund
```

### 3 moderate severity vulnerabilities … npm audit fix --force

- **Why:** npm reports advisories in development tools. They don't affect the demo app.
- **Fix:** **do not** run `npm audit fix --force`. It installs versions that Expo SDK 58 doesn't support and breaks the app. Ignore the warning.

### npm warn deprecated eslint@9.39.5

- **Why:** an informational notice about the linter version used by Expo's lint config.
- **Fix:** ignore it.

### npm said "removed … changed …" but a new package seems missing

- **Fix:** check for the package. For example, the tutor voice package:

```powershell
Test-Path .\node_modules\expo-speech\package.json
```

If it prints `False`, install it:

```powershell
npm.cmd install expo-speech@~58.0.4 --no-audit --no-fund
```

### ENOSPC: no space left on device

- **Why:** the disk is full. `node_modules` needs about 500 MB, and the Metro cache needs more.
- **Fix:** free up disk space (empty Downloads and the Recycle Bin), then run `npm.cmd install` again.

---

## Expo and Metro bundler

### # Fatal process out of memory: Zone

- **Why:** Metro bundles with several parallel workers, and the laptop runs out of RAM.
- **Fix:** start with one worker and close heavy apps (Chrome tabs, Teams):

```powershell
npx.cmd expo start --go --max-workers 1
```

If it still crashes, turn off the React Compiler: open `app.json` (`notepad app.json`), change `"reactCompiler": true` to `"reactCompiler": false`, save, and start again.

### warning: Bundler cache is empty, rebuilding (the first bundle takes 10+ minutes)

- **Why:** `--clear` deletes Metro's cache, so every file is compiled again. On a slow laptop this took about 12 minutes ("Android Bundled 748416ms").
- **Fix:** use `--clear` only when something is genuinely stuck. Normal starts reuse the cache and are much faster.

### 1 package may need updating. Run npx expo install --check for details.

- **Why:** an informational check comparing installed versions with Expo's recommended ones.
- **Fix:** the app works as is. To see the details:

```powershell
npx.cmd expo install --check
```

### Unable to resolve module expo-speech (or another package)

- **Why:** a package listed in `package.json` isn't installed in `node_modules`, usually after updating from a new ZIP.
- **Fix:**

```powershell
npm.cmd install --prefer-offline --no-audit --no-fund
```

### Port 8081 is being used by another process

- **Why:** an earlier Expo server is still running.
- **Fix:** answer `Y` to use another port, or stop the old server (`Ctrl+C` in its window, or the `Stop-Process node` command above) and start again.

### White screen at http://localhost:8081

- **Why:** the web bundle is still building, or a build error happened.
- **Fix:** wait until PowerShell shows `Web Bundled …`, then reload the page. If PowerShell shows a red error, copy it into an issue or chat.

### expo-doctor: fetch failed / getaddrinfo ENOTFOUND exp.host

- **Why:** two expo-doctor checks need the Expo API and React Native Directory over the internet. A firewall or proxy can block them.
- **Fix:** run it on a network with normal internet access. The other checks are still valid.

---

## Phone connection problems

### QR code scanned, but the app doesn't load ("Could not connect to development server" / timed out)

- **Why:** the phone can't reach the laptop. They're on different networks, office Wi-Fi isolates devices from each other, or Windows Firewall blocks Node.js.
- **Fix, in this order:**
  1. Put both devices on the **same network**. A **phone hotspot** works best: turn on the hotspot, connect the laptop to it, then start Expo again and scan the new QR code.
  2. Allow Node.js through the firewall (next entries).
  3. In Expo Go, choose **Enter URL manually** and type the `exp://…:8081` address shown in PowerShell.
  4. Try a tunnel (next entries).

### CommandError: Couldn't create a signed tunnel URL for this project. You're not logged in to your Expo account

- **Why:** Expo's built-in tunnel needs an Expo account login.
- **Fix:** use the ngrok tunnel (no login), or log in with a free Expo account:

```powershell
npx.cmd expo start --go --tunnel ngrok
```

```powershell
npx.cmd expo login
```

### The package @expo/ngrok@^4.1.0 is required to use tunnels, would you like to install it globally? » (Y/n)

- **Fix:** press `Y`, then `Enter`. If the install fails with `EPERM` / `EACCES`, open **PowerShell as administrator** and run the command again.

### CommandError: ngrok tunnel took too long to connect.

- **Why:** the network (often office Wi-Fi) blocks ngrok.
- **Fix:** use the **phone hotspot** method above. It doesn't need a tunnel.

### Windows Defender Firewall has blocked some features of Node.js

- **Fix:** tick **Private networks** (and **Public networks** if you use a hotspot), then click **Allow access**. If you missed the popup, open **PowerShell as administrator** and run:

```powershell
New-NetFirewallRule -DisplayName "Expo Metro 8081" -Direction Inbound -Protocol TCP -LocalPort 8081 -Action Allow
```

### The bundle finished ("Android Bundled …"), but the app didn't open on the phone

- **Why:** Expo Go timed out while waiting for a very long first bundle.
- **Fix:** fully close Expo Go (swipe it away), reopen it and scan again, or tap the project under **Recently opened**. You can also press `r` in the PowerShell window to reload.

### Project is incompatible with this version of Expo Go

- **Why:** the project uses **Expo SDK 58**, and your Expo Go doesn't support that version.
- **Fix:** update Expo Go from Google Play. If the store version doesn't support SDK 58 yet, the project would need to be moved to the SDK your Expo Go supports.

---

## In-app messages

### Dashboard data looks old or new features are missing

- **Fix:** go to **Profile → Reset Demo Data → Reset**. After a data-format update (a new `SNAPSHOT_VERSION`), the app also resets automatically on first launch.

### We couldn't open your demo data (with a Try again button)

- **Why:** device storage couldn't be read.
- **Fix:** tap **Try again**. On web, if it keeps failing, clear the site data for `localhost:8081` (browser settings → Site settings). On Android, clear Expo Go's storage.

### That time slot was just booked. Please choose another time. / That time has already passed.

- **Why:** expected behaviour. The app re-checks every slot when you book or reschedule.
- **Fix:** pick another available time. When a reschedule fails, your original slot stays reserved.

### You have already reviewed this session.

- **Why:** each completed booking allows one review.
- **Fix:** none needed. The review is visible on the tutor's **Reviews** tab.

### Photo access was not allowed. / That image is too large for browser storage.

- **Fix:** allow photo access in the phone's app settings for Expo Go, or choose a smaller image (under 1 MB on web). The default avatar is used otherwise.

---

## Voice, sound and microphone

### No sound from the lesson video

- **Why:** browsers block autoplay with sound, so the lesson starts muted.
- **Fix:** tap **Tap for sound** on the top-left of the video and check the device volume. When you start talking with the tutor, the video pauses so two voices don't overlap.

### I can't hear the tutor / "Your browser blocked the tutor's voice."

- **Why:** the browser only allows speech after a tap, or the device has no voice installed.
- **Fix:** tap **Enable sound**. Check the volume and that the tab isn't muted. On Windows, voices come from **Settings → Time & language → Speech**. Replies are always shown as text too.

### Microphone access is blocked, so type your replies below.

- **Fix:** click the **lock / mic icon** in the browser's address bar → allow the microphone → reload the page. Or just type; the conversation continues the same way.

### Voice input isn't available in this browser

- **Why:** the browser has no Web Speech API. Firefox and some Edge or Chromium variants lack it.
- **Fix:** use **Chrome** or **Microsoft Edge**, or type your replies.

### On Android there is no mic button ("Type your replies below")

- **Why:** Expo Go doesn't include a speech-recognition module. The tutor still **speaks** on Android.
- **Fix:** type, or tap the **🎤 key on the Android keyboard** to dictate into the text box. Real voice input on Android needs a custom development build (planned in [ROADMAP.md](ROADMAP.md)).

### I didn't hear anything. Tap the mic and try again, or type.

- **Fix:** start speaking after the status shows **Listening… speak now**. Speak close to the mic, or type.

### Speech recognition needs an internet connection.

- **Why:** Chrome's speech recognition uses an online service.
- **Fix:** connect to the internet, or type.

### The tutor seems to hear its own voice

- **Why:** the mic only opens **after** the tutor finishes speaking, but loud speakers can still be picked up.
- **Fix:** lower the volume or use headphones. You can also turn **Hands-free** off and tap the mic yourself.

---

## Wikipedia answers (tutor and Explore)

### I couldn't reach Wikipedia. Please check the internet connection and try again.

- **Why:** no internet, or a firewall or proxy blocks `wikipedia.org`.
- **Fix:** check the connection (a phone hotspot works), then tap **Try again** or ask again. The tutor doesn't make up an answer when the source is unavailable.

### Wikipedia is receiving too many requests from this network right now.

- **Why:** Wikipedia rate-limits busy networks (HTTP 429), for example a shared office or cloud IP.
- **Fix:** wait a minute and try again, or switch to another network.

### No article was found for that topic. / That topic has several meanings.

- **Fix:** ask more specifically, for example "What is a fraction in maths?" instead of "What is a fraction?".

### No articles found for "…" (Explore search)

- **Fix:** check the spelling or try a simpler word.

---

## Git and GitHub

### remote: Permission to ashraf1903/tutornest-mobile.git denied … The requested URL returned error: 403

- **Why:** the GitHub account you're signed in with can't write to that repository.
- **Fix:** sign in with the owner's account, or ask the owner to add you under **Settings → Collaborators**. To switch accounts, open **Credential Manager → Windows Credentials**, remove the `git:https://github.com` entry, and push again (a sign-in window opens).

### Bundle clone fails: does not appear to be a git repository

What you see when cloning `tutornest-mobile.bundle`:

```text
fatal: 'C:\Users\…\Downloads\tutornest-mobile.bundle' does not appear to be a git repository
fatal: Could not read from remote repository.

Please make sure you have the correct access rights
and the repository exists.
```

Then `Set-Location : Cannot find path '…\tutornest-mobile-git'` and `fatal: not a git repository` for the next commands.

- **Why:** there is no bundle file at that path. It wasn't downloaded yet, it was deleted, it is still downloading, or the browser saved it under another name (for example `tutornest-mobile (1).bundle`). The later errors happen only because the clone didn't run.
- **Fix:** download the bundle again, then let PowerShell find the newest one and clone it:

```powershell
$bundle = Get-ChildItem "$env:USERPROFILE\Downloads\tutornest-mobile*.bundle" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
```

```powershell
git clone $bundle.FullName tutornest-mobile-git
```

  If the first command finds nothing, press `Ctrl+J` in the browser to see where the file was saved.

### ! [rejected] main -> main (fetch first) / Updates were rejected because the remote contains work that you do not have locally

- **Why:** the GitHub repository already has commits (for example, a README created on GitHub).
- **Fix:** merge the remote history once, then push:

```powershell
git pull origin main --allow-unrelated-histories --no-rebase
```

```powershell
git push -u origin main
```

### Author identity unknown *** Please tell me who you are.

- **Fix:** set your name and email once:

```powershell
git config --global user.name "Your Name"
```

```powershell
git config --global user.email "you@example.com"
```

### fatal: not a git repository

- **Fix:** run the command inside the project folder (`Set-Location` into it first), or follow [GITHUB.md](GITHUB.md) to create the repository.

### warning: in the working copy of '…', LF will be replaced by CRLF

- **Why:** Windows line-ending conversion.
- **Fix:** harmless, ignore it.

---

## Tests and tools

### browserType.launch: Executable doesn't exist at …

- **Fix:** install Playwright's browser:

```powershell
npx.cmd playwright install chromium
```

### index.html not found. Run: npx expo export -p web

- **Why:** tests and the board use the production web build in `dist/`.
- **Fix:**

```powershell
npx.cmd expo export -p web
```

### npm run assets fails: ffmpeg not found / No such filter: 'flite'

- **Why:** regenerating the lesson needs Python with Pillow and an ffmpeg build that includes the `flite` voice.
- **Fix:** install the full ffmpeg build (`winget install --id Gyan.FFmpeg --exact`) and Pillow (`pip install pillow`). You only need this to change the lesson video; the app already includes it.
