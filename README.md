# ACTORVERSE

**Train your body. Master your voice. Become unforgettable.**

ACTORVERSE is a free acting-training web app for Abdul Samad Rind: guided,
timed sessions for every level — from the first warm-up to audition day.
It is plain static files (HTML, CSS, vanilla JavaScript). No build step,
no server, no API keys, no accounts. Your checklist and your recorded
videos stay on your own device; nothing is uploaded anywhere.

## Features

- **Home** — the five training areas: Physical Fitness, Breathing, Voice,
  Acting and the Precision Timer, with a Start Training entry point.
- **Exercise library** — 16 exercises, 4 per area (fitness, breathing,
  voice, acting). Each exercise has step-by-step instructions and runs as a
  timed session with sets, reps and rest periods. The precision timer
  auto-advances from work to rest to the next set, with a progress ring,
  a beep and a vibration at every change. Start, pause/resume and reset
  are built in.
- **Breathing trainer** — an animated circle that grows and shrinks with
  your breath:
  - Box breathing 4-4-4-4 (inhale, hold, exhale, hold)
  - Diaphragmatic breathing 4-2-6 (belly in, hold, slow out)
  - Round counter so you can see your progress.
- **Teleprompter camera studio** — the self-tape room:
  - Type or paste your script; it appears over the camera preview.
  - Text size and scroll speed controls, Start/Pause scrolling, and a
    Top button to jump back to the beginning.
  - Front camera preview (`getUserMedia`, mirrored like a selfie camera).
  - Record with `MediaRecorder`; recording restarts the script from the
    top and auto-scrolls it while you perform.
  - Stop, watch the take back, then **Save / Download Video** — this
    downloads the actual video file (MP4 where the browser supports it,
    otherwise WebM) to the phone's Downloads/gallery. The script text is
    never saved as the video.
  - Clear on-screen message if camera permission is denied or no camera
    is found.
- **Daily practice checklist** — a ready-made daily routine plus your own
  tasks. Ticks are stored in `localStorage` per day, with a progress bar.
  A new day starts with a fresh list.

## How to run

### Option 1: open the file

Open `index.html` in a modern browser (Chrome on Android, Safari on
iPhone, or any desktop browser). Everything works offline except the
optional Google Fonts.

Note: browsers only allow camera access on secure pages. If the camera
does not open from a local file, use Option 2.

### Option 2: GitHub Pages (recommended for the camera)

1. Push `index.html`, `styles.css`, `app.js` and this `README.md` to a
   GitHub repository (for example `actorverse-new`).
2. In the repository, open **Settings → Pages**.
3. Under "Build and deployment", choose **Deploy from a branch**, select
   the `main` branch and the `/ (root)` folder, then save.
4. After a minute the app is live at
   `https://<username>.github.io/<repository>/` over HTTPS, so the camera
   and recording work on phones.

Any other static host (Netlify, Vercel, Cloudflare Pages) works the same
way: upload the four files, no build command.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure: Home, Exercises, Breathing, Studio, Today |
| `styles.css` | Dark stage/spotlight design, mobile-first layout |
| `app.js` | Exercise data, precision timer, breathing trainer, teleprompter + camera recording, checklist |
| `README.md` | This file |

## Privacy

- Camera and microphone are used only after you tap **Open camera** and
  grant permission.
- Recorded takes exist only in the page until you download them.
- The daily checklist is stored only in your browser's local storage.
