# GitHub guide

How to put TutorNest on GitHub (`https://github.com/ashraf1903/tutornest-mobile`), what to write in the repository description, and how to push future changes. Errors are covered in [TROUBLESHOOTING.md](TROUBLESHOOTING.md#git-and-github).

You need [Git](INSTALLATION.md#1-what-you-need) and a GitHub account that can **write** to the repository (the owner, or a collaborator the owner has added).

## Option A — push with the full commit history (recommended)

Use the `tutornest-mobile.bundle` file. It contains every commit with its detailed description.

1. Download `tutornest-mobile.bundle` into your **Downloads** folder. Browsers may save repeat downloads as `tutornest-mobile (1).bundle`; that's fine, the commands below pick the newest one.
2. In PowerShell:

```powershell
Set-Location 'C:\Users\Finstein-Emp\Documents\ChatGPT\ai teacher'
```

```powershell
$bundle = Get-ChildItem "$env:USERPROFILE\Downloads\tutornest-mobile*.bundle" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
```

```powershell
$bundle | Select-Object Name, Length
```

If nothing is printed, the bundle isn't in Downloads yet. Press `Ctrl+J` in the browser to see where it was saved.

```powershell
git clone $bundle.FullName tutornest-mobile-git
```

```powershell
Set-Location '.\tutornest-mobile-git'
```

```powershell
git remote set-url origin https://github.com/ashraf1903/tutornest-mobile.git
```

```powershell
git push -u origin main
```

3. The first push opens a browser window to **sign in to GitHub** (Git Credential Manager). Sign in with the account that has write access.
4. Open the repository page and check that the files, the README and the commit history are there.

`tutornest-mobile-git` is a clean copy used for pushing. To run the app from this folder too, run `npm.cmd install` inside it once.

## Option B — push from your working folder (single commit)

Use this if you don't have the bundle. Run it inside the folder you extracted from the ZIP:

```powershell
Set-Location 'C:\Users\Finstein-Emp\Documents\ChatGPT\ai teacher\tutornest-mobile'
```

```powershell
git init -b main
```

```powershell
git add .
```

```powershell
git commit -m "TutorNest demo app" -m "Expo + React Native (TypeScript) tutoring demo for Android and web: role dashboards, tutor search and booking, demo classroom with a voice tutor answering from Wikipedia, chat, progress, reviews and docs."
```

```powershell
git remote add origin https://github.com/ashraf1903/tutornest-mobile.git
```

```powershell
git push -u origin main
```

If Git asks *"Please tell me who you are"*, set your name and email (see [TROUBLESHOOTING.md](TROUBLESHOOTING.md#author-identity-unknown--please-tell-me-who-you-are)) and run the `git commit` command again.

`node_modules`, `dist`, `.expo`, test output and the downloaded ZIP and bundle files are excluded by `.gitignore`, so they won't be uploaded.

## Repository description (the "About" box)

On the repository page, click the **⚙️ gear** next to **About** (top right), fill in the fields below, then click **Save changes**.

**Description** (copy and paste):

```text
TutorNest — Learn • Connect • Grow. Expo + React Native (TypeScript) tutoring demo for Android and web: role dashboards for parents, students and tutors, tutor search and booking, a demo classroom with a voice AI tutor that answers from Wikipedia, chat, progress and reviews. Local-first: no backend or API keys needed.
```

**Topics** (add each one):

```text
expo react-native expo-router typescript react-native-web reanimated edtech education tutoring android playwright wikipedia text-to-speech college-project
```

**Website:** leave empty for now. A hosted web build could be added later (`npx expo export -p web` creates a static site in `dist/`).

The **README** is the repository's front page. It links to every guide in `docs/`.

## Pushing future changes

After you change files:

```powershell
git status
```

```powershell
git add .
```

```powershell
git commit -m "Short summary of the change" -m "Longer description: what changed and why."
```

```powershell
git push
```

Good commit messages say **what** changed and **why**, for example: `Fix Get Started on laptop screens` with the description `The role cards were already visible, so the button seemed to do nothing. They now appear and get focus after the click.`
