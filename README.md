# Proofly Pro (proofly.)

> **Proof of every small step.**
> One photo a day. One streak.

Social-style, premium visual progress tracking SaaS inspired by modern social apps (X, Threads) and minimalist developer tools.

---

## 🎨 Design System & Philosophy

- **Feed first**: Home is a rich chronological social feed of photo posts. Trackers behave like personal profiles with tabs.
- **Monochrome plus one accent**: Pure black (`#000000`) surfaces in dark mode, pure white (`#FFFFFF`) in light mode, hairline dividers (`1px`), mint accent (`#2DD4A7` dark / `#0B8F72` light) for progress, and warm amber (`#FFB020` / `#B45F00`) for streaks.
- **Quiet chrome**: Icon-only 54px bottom bar, floating 58px Capture button, sticky blurred headers (`--navbg`) with 1px hairlines.
- **Typography**: Geist (Google Fonts, weights 400 to 800) with tabular numbers for dates and metrics.
- **Honest capture**: Live viewfinder (`getUserMedia`) captures are stamped as `"Verified capture"`. Gallery uploads keep their original date and are marked `"Gallery upload"`.
- **Encouraging, never nagging**: No stressful "X to go" counters anywhere.

---

## 📱 Navigation & Screens

1. **Welcome (`/welcome`)**: Glowing 11x8 rounded square heatmap grid in mint with amber-outlined "today" cell, headline, and pill buttons.
2. **Sign Up / Log In (`/signup`, `/login`)**: Clean authentication with inline validation, password toggle, and demo account shortcut (`demo@proofly.app` / `proofly123`).
3. **Home (`/`)**:
   - Stories row with 66px circular tracker avatars (solid mint ring when done today, dashed when pending).
   - Underline tabs (X-style): `Feed` (social timeline of post cards) and `Today` (bento metrics and daily action list).
4. **Trackers (`/trackers`)**: Complete list of trackers with status, category badges, pause/resume, and edit controls.
5. **Tracker Profile (`/tracker/:id`)**:
   - Cover and overlapping 84px avatar with edit/pause pills.
   - Tabs: `Overview` (streak card, 2x2 stats, 8-week bars, badges), `Calendar` (7-col interactive month grid with thumbnails), and `Photos` (Grid vs. Timeline segmented control).
6. **Compare (`/tracker/:id/compare`)**: Interactive Before & After split slider with date chips and instant swap button.
7. **Share Streak (`/tracker/:id/share`)**: 350x540 card in Noir, Mint, and Paper styles with 12-week dot grid and PNG export.
8. **Capture (`/capture`)**: Dedicated darkroom viewfinder with live stream, shutter tap, fallback phone/gallery inputs, note entry, and celebratory flame pop.
9. **Activity (`/activity`)**: Pill search with tracker and date-range filter chips.
10. **Profile (`/profile`)**: Grid banner, stats line, settings list, theme toggle, and export.

---

## 🛠 Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS v4, React Router, Lucide React, Framer Motion, canvas-confetti, html-to-image.
- **Backend**: Node.js, Express, MongoDB (Mongoose), Cloudinary for media storage, JWT auth.

---

## 🚀 Getting Started

### 1. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 2. Backend
```bash
cd backend
npm install
npm run dev
```
